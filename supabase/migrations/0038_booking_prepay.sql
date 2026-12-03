-- 0038 · Prepaid bookings: deposit / full payment by VietQR straight to the studio, manual "Đã nhận tiền / Received",
-- and the first-visit offer (D199, WS2 of the booking plan; PO approved 03/12/2026).
--
--   * Money goes from the customer to the studio's own bank account (VietQR). K's never holds booking money, takes no
--     cut and runs no payment-webhook service (payOS / SePay / Casso need PO approval, rule 8). Seam: "auto-confirm when
--     the money arrives" would call booking_confirm_paid() below from such a service; until then the owner taps
--     "Đã nhận tiền" in the portal.
--   * Studio payout account (bank BIN from the NAPAS list, account number, account name): private. Only the branch's
--     owners / managers (through payout_account()) and K's staff (RLS) read it; the customer of a booking that is
--     waiting for payment reads it through booking_payment() — never anyone else, never the public. Owners write it.
--     verified_by_ks is a K's staff flag for a later check (like D100); only staff see it.
--   * Payment per class: at_studio (0035) / deposit (fixed amount or % per person) / full. "Not paid = not guaranteed":
--     a request for a paid class → the studio confirms → 'awaiting_payment' with a deadline (pay_window_min, default 30
--     — needs PO confirmation) → the studio marks Received → 'confirmed' (paid). Unpaid in time → 'expired' (the place
--     is released). The customer pays only after the studio confirms, so a declined request never needs a refund. A
--     late payment can still be marked Received while the class has room.
--   * First-visit offer: one per business; the owner picks the class, the offer price (below the class's own published
--     price — rule 1, no fake "before" prices), spots per week and dates. Always prepaid (full), one person, one per
--     customer per business (unique index), never for someone who already attended there. Optional staff cap on the
--     discount (booking_admin_settings, none by default — needs PO decision).
--   * Promotion (0036, D190): promotion_booking_confirmed() is called exactly when a booking becomes 'confirmed' — the
--     studio's confirm for a class paid at the studio, "Received" (booking_confirm_paid) for a paid one; never at
--     'awaiting_payment'. respond_booking / accept_suggestion below start from 0036's definitions; mark_attendance
--     (0036's no-show refund) is not redefined. 0037's ks_booking rules are untouched.
-- Every rule is re-checked here; the client only explains. Same security model as 0035.
set search_path = public, extensions;

-- New in-app notification kind, added to whatever kinds earlier migrations allow (as in 0036). Every kind is
-- hyphenated, so this reads them from either form of the constraint: IN ('a', …) or = ANY ('{a,…}'::text[]).
do $$
declare kinds text[];
begin
  select array_agg(distinct k order by k) into kinds from (
    select (regexp_matches(pg_get_constraintdef(c.oid), '([a-z0-9]+(?:-[a-z0-9]+)+)', 'g'))[1] k from pg_constraint c
    where c.conrelid = 'public.partner_notifications'::regclass and c.conname = 'partner_notifications_kind_check'
    union all select unnest(array['booking-paid'])) x;
  alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
  execute format('alter table partner_notifications add constraint partner_notifications_kind_check check (kind = any (%L::text[]))', kinds);
end $$;

-- ---------------------------------------------------------------- studio payout account (private)
create table if not exists partner_payout_accounts (
  establishment_id text primary key references restaurants(id) on delete cascade,
  bank_bin text not null check (bank_bin ~ '^[0-9]{6}$'),
  account_no text not null check (account_no ~ '^[0-9A-Za-z]{4,19}$'),
  account_name text not null check (account_name ~ '^[A-Z0-9 .-]{2,50}$'),
  verified_by_ks boolean not null default false,   -- K's staff check, a later step; only staff read it
  verified_at timestamptz,
  verified_by uuid,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table partner_payout_accounts enable row level security;
drop policy if exists "staff read payout accounts" on partner_payout_accounts;
create policy "staff read payout accounts" on partner_payout_accounts for select using ((select is_staff()));
-- No insert/update/delete policies; owners and managers read their own through payout_account().

-- ---------------------------------------------------------------- staff settings (first-visit discount cap)
create table if not exists booking_admin_settings (
  id boolean primary key default true check (id),
  max_first_visit_discount_pct integer check (max_first_visit_discount_pct between 1 and 99),  -- null = no cap (PO undecided)
  updated_at timestamptz not null default now(),
  updated_by uuid
);
insert into booking_admin_settings (id) values (true) on conflict (id) do nothing;
alter table booking_admin_settings enable row level security;
drop policy if exists "anyone reads booking admin settings" on booking_admin_settings;
create policy "anyone reads booking admin settings" on booking_admin_settings for select using (true);

-- ---------------------------------------------------------------- per-class payment settings
alter table booking_settings drop constraint if exists booking_settings_payment_mode_check;
alter table booking_settings add constraint booking_settings_payment_mode_check check (payment_mode in ('at_studio', 'deposit', 'full'));
alter table booking_settings add column if not exists deposit_type text check (deposit_type in ('amount', 'percent'));
alter table booking_settings add column if not exists deposit_value integer;
alter table booking_settings add column if not exists pay_window_min integer not null default 30 check (pay_window_min between 10 and 1440);
alter table booking_settings drop constraint if exists booking_settings_deposit_check;
alter table booking_settings add constraint booking_settings_deposit_check check (
  (payment_mode <> 'deposit' and deposit_type is null and deposit_value is null)
  or (payment_mode = 'deposit' and ((deposit_type = 'percent' and deposit_value between 10 and 100) or (deposit_type = 'amount' and deposit_value between 1000 and 100000000))));

-- ---------------------------------------------------------------- bookings: payment columns + statuses
alter table bookings drop constraint if exists bookings_payment_mode_check;
alter table bookings add constraint bookings_payment_mode_check check (payment_mode in ('at_studio', 'deposit', 'full'));
alter table bookings drop constraint if exists bookings_status_check;
alter table bookings add constraint bookings_status_check check (status in ('requested', 'suggested', 'awaiting_payment', 'confirmed', 'declined', 'expired',
  'cancelled_by_customer', 'cancelled_by_studio', 'attended', 'no_show'));
alter table bookings add column if not exists amount_due_vnd integer check (amount_due_vnd > 0);   -- what the customer pays the studio up front
alter table bookings add column if not exists published_price_vnd integer check (published_price_vnd >= 0);  -- the class's own price (first-visit "before")
alter table bookings add column if not exists first_visit_offer boolean not null default false;
alter table bookings add column if not exists pay_deadline timestamptz;
alter table bookings add column if not exists customer_paid_at timestamptz;   -- "I've paid": informs the studio, changes nothing
alter table bookings add column if not exists paid_at timestamptz;            -- the studio marked Received
alter table bookings add column if not exists paid_marked_by uuid;
alter table bookings drop constraint if exists bookings_amount_due_check;
alter table bookings add constraint bookings_amount_due_check check ((payment_mode = 'at_studio') = (amount_due_vnd is null));
alter table bookings drop constraint if exists bookings_first_visit_check;
alter table bookings add constraint bookings_first_visit_check check (not first_visit_offer or (payment_mode = 'full' and party_size = 1 and published_price_vnd > price_vnd));

drop index if exists bookings_slot_idx;
create index if not exists bookings_slot_idx on bookings (establishment_id, offer_key, slot_start) where status in ('requested', 'awaiting_payment', 'confirmed');
drop index if exists bookings_one_per_slot_idx;
create unique index if not exists bookings_one_per_slot_idx on bookings (customer_id, establishment_id, offer_key, slot_start)
  where status in ('requested', 'suggested', 'awaiting_payment', 'confirmed');
-- One first-visit offer per customer per business (a cancelled / declined / expired one does not count).
create unique index if not exists bookings_first_visit_once_idx on bookings (customer_id, establishment_id)
  where first_visit_offer and status not in ('declined', 'expired', 'cancelled_by_customer', 'cancelled_by_studio');

-- ---------------------------------------------------------------- first-visit offer (one per business)
create table if not exists first_visit_offers (
  establishment_id text primary key references restaurants(id) on delete cascade,
  offer_key text not null check (offer_key ~ '^[0-9a-f]{12}$'),
  price_vnd integer not null check (price_vnd between 1000 and 100000000),
  spots_per_week integer not null check (spots_per_week between 1 and 50),
  starts_on date not null,
  ends_on date not null,
  active boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint first_visit_offers_dates check (ends_on >= starts_on and ends_on <= starts_on + 366)
);
alter table first_visit_offers enable row level security;
drop policy if exists "read offers of visible establishments" on first_visit_offers;
create policy "read offers of visible establishments" on first_visit_offers for select
  using (exists (select 1 from restaurants r where r.id = establishment_id));

-- ---------------------------------------------------------------- helpers
-- What the customer pays up front for a class (per person price × party), or null when paid at the studio.
-- Same rule as amountDue() in src/lib/booking/payment.ts: % deposits round to the nearest 1.000₫, at least 1.000₫,
-- never more than the full price.
create or replace function booking_amount_due(mode text, dtype text, dvalue integer, price integer, party integer) returns integer
language sql immutable set search_path = public as $$
  select case
    when mode = 'full' then price * party
    when mode = 'deposit' and dtype = 'amount' then least(dvalue * party, price * party)
    when mode = 'deposit' and dtype = 'percent' then least(price * party, greatest(1000, (round(price * party * dvalue / 100.0 / 1000) * 1000)::integer))
  end
$$;

-- Monday of the HCMC week a class falls in (first-visit spots are per week).
create or replace function booking_week_of(at timestamptz) returns date
language sql stable set search_path = public as $$
  select date_trunc('week', at at time zone 'Asia/Ho_Chi_Minh')::date
$$;

-- First-visit places used in a week (every booking that still counts: open, confirmed, attended or no-show).
create or replace function booking_first_visit_used(est text, week date) returns integer
language sql stable security definer set search_path = public as $$
  select count(*)::integer from bookings
  where establishment_id = est and first_visit_offer and booking_week_of(slot_start) = week
    and status not in ('declined', 'expired', 'cancelled_by_customer', 'cancelled_by_studio')
$$;

-- The current first-visit offer of a business when it can be booked now: active, not over, the class still published
-- with a price above the offer price (and within the staff cap), booking on for that class, a payout account set.
create or replace function booking_first_visit(est text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('offer_key', f.offer_key, 'title', o->>'title', 'price_vnd', f.price_vnd,
      'published_price_vnd', (o->>'price_vnd')::integer, 'unit', o->>'unit',
      'discount_pct', round(100 - f.price_vnd * 100.0 / (o->>'price_vnd')::integer)::integer,
      'spots_per_week', f.spots_per_week, 'starts_on', f.starts_on, 'ends_on', f.ends_on)
  from first_visit_offers f
  cross join lateral (select booking_published_offer(f.establishment_id, f.offer_key) o) x
  join booking_settings s on s.establishment_id = f.establishment_id and s.offer_key = f.offer_key
  where f.establishment_id = est and f.active and f.ends_on >= (now() at time zone 'Asia/Ho_Chi_Minh')::date
    and o is not null and jsonb_typeof(o->'price_vnd') = 'number' and (o->>'price_vnd')::numeric > f.price_vnd
    and s.mode <> 'off'
    and exists (select 1 from partner_payout_accounts a where a.establishment_id = est)
    and coalesce(100 - f.price_vnd * 100.0 / (o->>'price_vnd')::numeric <= (select max_first_visit_discount_pct from booking_admin_settings), true)
$$;

-- Re-define 0035's expiry: unpaid bookings expire at their payment deadline (the place is released).
create or replace function booking_expire() returns void
language sql volatile security definer set search_path = public as $$
  update bookings set status = 'expired', updated_at = now()
  where (status = 'requested' and (reply_deadline <= now() or slot_start <= now()))
     or (status = 'awaiting_payment' and (pay_deadline <= now() or slot_start <= now()))
     or (status = 'suggested' and suggested_start <= now() + make_interval(hours => coalesce(
          (select s.cutoff_hours from booking_settings s where s.establishment_id = bookings.establishment_id and s.offer_key = bookings.offer_key), 0)))
$$;
revoke execute on function booking_expire() from public, anon, authenticated;

-- Places already held at a class time: requested + waiting for payment + confirmed, plus suggestions pending for it.
create or replace function booking_taken(est text, okey text, at timestamptz, except_id uuid default null) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(sum(party_size), 0)::integer from bookings
  where establishment_id = est and offer_key = okey and id is distinct from except_id
    and ((status in ('requested', 'awaiting_payment', 'confirmed') and slot_start = at) or (status = 'suggested' and suggested_start = at))
$$;
revoke execute on function booking_taken(text, text, timestamptz, uuid) from public, anon, authenticated;

-- The studio said yes (or the customer accepted a suggested time): a paid class waits for the money, others are confirmed.
create or replace function booking_after_yes(b bookings) returns text
language plpgsql volatile security definer set search_path = public as $$
declare w integer;
begin
  if b.amount_due_vnd is null then return 'confirmed'; end if;
  if not exists (select 1 from partner_payout_accounts a where a.establishment_id = b.establishment_id) then
    raise exception 'booking_refused:no_payout_account' using errcode = 'P0001';
  end if;
  select coalesce(s.pay_window_min, 30) into w from booking_settings s where s.establishment_id = b.establishment_id and s.offer_key = b.offer_key;
  update bookings set pay_deadline = least(now() + make_interval(mins => coalesce(w, 30)), coalesce(suggested_start, slot_start)) where id = b.id;
  return 'awaiting_payment';
end $$;
revoke execute on function booking_after_yes(bookings) from public, anon, authenticated;

-- ---------------------------------------------------------------- payout account: owner writes, partners / staff read
create or replace function set_payout_account(est text, bin text, account text, holder text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text := upper(btrim(coalesce(holder, '')));
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  if bin is null and account is null and holder is null then
    if exists (select 1 from booking_settings s where s.establishment_id = est and s.payment_mode <> 'at_studio')
       or exists (select 1 from first_visit_offers f where f.establishment_id = est and f.active)
       or exists (select 1 from bookings b where b.establishment_id = est and b.status = 'awaiting_payment') then
      raise exception 'booking_refused:payout_in_use' using errcode = 'P0001';
    end if;
    delete from partner_payout_accounts where establishment_id = est;
    return;
  end if;
  if coalesce(bin, '') !~ '^[0-9]{6}$' then raise exception 'booking_refused:bad_bank' using errcode = 'P0001'; end if;
  if coalesce(btrim(account), '') !~ '^[0-9A-Za-z]{4,19}$' then raise exception 'booking_refused:bad_account' using errcode = 'P0001'; end if;
  if nm !~ '^[A-Z0-9 .-]{2,50}$' then raise exception 'booking_refused:bad_account_name' using errcode = 'P0001'; end if;
  insert into partner_payout_accounts (establishment_id, bank_bin, account_no, account_name, updated_at, updated_by)
  values (est, bin, btrim(account), nm, now(), uid)
  on conflict (establishment_id) do update set bank_bin = excluded.bank_bin, account_no = excluded.account_no, account_name = excluded.account_name,
    -- a changed account must be checked again
    verified_by_ks = partner_payout_accounts.verified_by_ks and partner_payout_accounts.bank_bin = excluded.bank_bin and partner_payout_accounts.account_no = excluded.account_no,
    updated_at = now(), updated_by = uid;
end $$;
revoke execute on function set_payout_account(text, text, text, text) from public, anon;
grant execute on function set_payout_account(text, text, text, text) to authenticated;

-- The branch's payout account for its owners / managers (no staff flag) and K's staff (with it), or null.
create or replace function payout_account(est text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  return (select jsonb_build_object('bank_bin', a.bank_bin, 'account_no', a.account_no, 'account_name', a.account_name, 'updated_at', a.updated_at)
           || case when is_staff() then jsonb_build_object('verified_by_ks', a.verified_by_ks, 'verified_at', a.verified_at) else '{}'::jsonb end
          from partner_payout_accounts a where a.establishment_id = est);
end $$;
revoke execute on function payout_account(text) from public, anon;
grant execute on function payout_account(text) to authenticated;

-- K's staff mark an account as checked (a later step; customers never see this flag).
create or replace function staff_verify_payout_account(est text, verified boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  update partner_payout_accounts set verified_by_ks = coalesce(verified, false), verified_at = case when verified then now() end,
    verified_by = case when verified then auth.uid() end where establishment_id = est;
  if not found then raise exception 'booking_refused:no_payout_account' using errcode = 'P0001'; end if;
end $$;
revoke execute on function staff_verify_payout_account(text, boolean) from public, anon;
grant execute on function staff_verify_payout_account(text, boolean) to authenticated;

create or replace function staff_set_booking_admin(v jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  update booking_admin_settings set max_first_visit_discount_pct = (v->>'max_first_visit_discount_pct')::integer, updated_at = now(), updated_by = auth.uid();
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
  raise exception 'booking_refused:bad_settings' using errcode = 'P0001';
end $$;
revoke execute on function staff_set_booking_admin(jsonb) from public, anon;
grant execute on function staff_set_booking_admin(jsonb) to authenticated;

-- ---------------------------------------------------------------- studio settings: payment modes
create or replace function set_booking_settings(est text, okey text, settings jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); o jsonb; pm text := coalesce(settings->>'payment_mode', 'at_studio');
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  o := booking_published_offer(est, okey);
  if o is null then raise exception 'booking_refused:offer_not_published' using errcode = 'P0001'; end if;
  if coalesce(settings->>'mode', 'off') <> 'off' and jsonb_array_length(coalesce(o->'slots', '[]')) = 0 then
    raise exception 'booking_refused:offer_has_no_times' using errcode = 'P0001';
  end if;
  if pm <> 'at_studio' then
    if jsonb_typeof(o->'price_vnd') is distinct from 'number' or (o->>'price_vnd')::numeric <= 0 then
      raise exception 'booking_refused:price_unpublished' using errcode = 'P0001';
    end if;
    if not exists (select 1 from partner_payout_accounts a where a.establishment_id = est) then
      raise exception 'booking_refused:no_payout_account' using errcode = 'P0001';
    end if;
  end if;
  insert into booking_settings (establishment_id, offer_key, mode, spots, free_cancel_hours, reply_hours, cutoff_hours, payment_mode,
                                deposit_type, deposit_value, pay_window_min, updated_at, updated_by)
  values (est, okey, coalesce(settings->>'mode', 'off'), coalesce((settings->>'spots')::integer, 1), coalesce((settings->>'free_cancel_hours')::integer, 12),
          coalesce((settings->>'reply_hours')::integer, 12), coalesce((settings->>'cutoff_hours')::integer, 2), pm,
          case when pm = 'deposit' then settings->>'deposit_type' end, case when pm = 'deposit' then (settings->>'deposit_value')::integer end,
          coalesce((settings->>'pay_window_min')::integer, 30), now(), uid)
  on conflict (establishment_id, offer_key) do update set mode = excluded.mode, spots = excluded.spots, free_cancel_hours = excluded.free_cancel_hours,
    reply_hours = excluded.reply_hours, cutoff_hours = excluded.cutoff_hours, payment_mode = excluded.payment_mode,
    deposit_type = excluded.deposit_type, deposit_value = excluded.deposit_value, pay_window_min = excluded.pay_window_min, updated_at = now(), updated_by = uid;
  if coalesce(settings->>'mode', 'off') = 'off' then update first_visit_offers set active = false where establishment_id = est and offer_key = okey; end if;
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
  raise exception 'booking_refused:bad_settings' using errcode = 'P0001';
end $$;
revoke execute on function set_booking_settings(text, text, jsonb) from public, anon;
grant execute on function set_booking_settings(text, text, jsonb) to authenticated;

-- ---------------------------------------------------------------- first-visit offer: studio editor
-- details: {offer_key, price_vnd, spots_per_week, starts_on, ends_on} or null to switch the offer off.
create or replace function set_first_visit_offer(est text, details jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); okey text; o jsonb; s booking_settings; p integer; pub numeric; cap integer; st date; en date;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  if details is null or jsonb_typeof(details) <> 'object' then
    update first_visit_offers set active = false, updated_at = now(), updated_by = uid where establishment_id = est;
    return;
  end if;
  okey := details->>'offer_key';
  o := booking_published_offer(est, okey);
  if o is null then raise exception 'booking_refused:offer_not_published' using errcode = 'P0001'; end if;
  select * into s from booking_settings where establishment_id = est and offer_key = okey;
  if s is null or s.mode = 'off' then raise exception 'booking_refused:booking_off' using errcode = 'P0001'; end if;
  if not exists (select 1 from partner_payout_accounts a where a.establishment_id = est) then
    raise exception 'booking_refused:no_payout_account' using errcode = 'P0001';
  end if;
  p := (details->>'price_vnd')::integer;
  pub := case when jsonb_typeof(o->'price_vnd') = 'number' then (o->>'price_vnd')::numeric end;
  if pub is null or pub <= 0 then raise exception 'booking_refused:price_unpublished' using errcode = 'P0001'; end if;
  -- rule 1: the "before" price is the studio's own published price, and the offer must really be lower
  if p is null or p < 1000 or p >= pub then raise exception 'booking_refused:offer_not_below_price' using errcode = 'P0001'; end if;
  select max_first_visit_discount_pct into cap from booking_admin_settings;
  if cap is not null and 100 - p * 100.0 / pub > cap then raise exception 'booking_refused:discount_over_cap' using errcode = 'P0001'; end if;
  st := (details->>'starts_on')::date; en := (details->>'ends_on')::date;
  if st is null or en is null or en < st or en > st + 366 or en < (now() at time zone 'Asia/Ho_Chi_Minh')::date then
    raise exception 'booking_refused:bad_dates' using errcode = 'P0001';
  end if;
  insert into first_visit_offers (establishment_id, offer_key, price_vnd, spots_per_week, starts_on, ends_on, active, updated_at, updated_by)
  values (est, okey, p, (details->>'spots_per_week')::integer, st, en, true, now(), uid)
  on conflict (establishment_id) do update set offer_key = excluded.offer_key, price_vnd = excluded.price_vnd, spots_per_week = excluded.spots_per_week,
    starts_on = excluded.starts_on, ends_on = excluded.ends_on, active = true, updated_at = now(), updated_by = uid;
exception when check_violation or invalid_text_representation or numeric_value_out_of_range or not_null_violation then
  raise exception 'booking_refused:bad_offer' using errcode = 'P0001';
end $$;
revoke execute on function set_first_visit_offer(text, jsonb) from public, anon;
grant execute on function set_first_visit_offer(text, jsonb) to authenticated;

-- The studio's own first-visit offer as saved (active or not), for the editor.
create or replace function my_first_visit_offer(est text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  return (select to_jsonb(f) - 'updated_by' || jsonb_build_object('live', booking_first_visit(est) is not null) from first_visit_offers f where f.establishment_id = est);
end $$;
revoke execute on function my_first_visit_offer(text) from public, anon;
grant execute on function my_first_visit_offer(text) to authenticated;

-- ---------------------------------------------------------------- public booking facts (re-defined: payment + offer)
create or replace function booking_offer_settings(est text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare fv jsonb; uid uuid := auth.uid();
begin
  perform booking_expire();
  if not exists (select 1 from restaurants r where r.id = est and (not r.is_sample or is_partner_of(est) or is_staff())) then
    return jsonb_build_object('offers', '[]'::jsonb, 'taken', '[]'::jsonb, 'first_visit', null);
  end if;
  fv := booking_first_visit(est);
  if fv is not null then
    fv := fv || jsonb_build_object(
      'used', coalesce((select jsonb_agg(jsonb_build_object('week', w.week, 'n', booking_first_visit_used(est, w.week)))
                        from (select distinct booking_week_of(now() + make_interval(days => d)) week from generate_series(0, 15) d) w), '[]'::jsonb),
      -- has the signed-in caller already had (or booked) this business's offer, or been here before?
      'mine_used', uid is not null and (exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.first_visit_offer
                                                  and b.status not in ('declined', 'expired', 'cancelled_by_customer', 'cancelled_by_studio'))
                                        or exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.status = 'attended')));
  end if;
  return jsonb_build_object(
    'offers', coalesce((select jsonb_agg(jsonb_build_object('offer_key', k.okey, 'title', k.o->>'title', 'kind', k.o->>'kind',
        'max_people', k.o->'max_people', 'has_times', jsonb_array_length(coalesce(k.o->'slots', '[]')) > 0,
        'price_vnd', case when jsonb_typeof(k.o->'price_vnd') = 'number' then (k.o->>'price_vnd')::integer end,
        'mode', coalesce(s.mode, 'off'), 'spots', coalesce(s.spots, (k.o->>'max_people')::integer, 1),
        'free_cancel_hours', coalesce(s.free_cancel_hours, 12), 'reply_hours', coalesce(s.reply_hours, 12),
        'cutoff_hours', coalesce(s.cutoff_hours, 2), 'payment_mode', coalesce(s.payment_mode, 'at_studio'),
        'deposit_type', s.deposit_type, 'deposit_value', s.deposit_value, 'pay_window_min', coalesce(s.pay_window_min, 30)) order by k.n)
      from (select o, n, booking_offer_key(o->>'title') okey from partner_publications p, jsonb_array_elements(coalesce(p.content->'offers', '[]')) with ordinality x(o, n)
            where p.establishment_id = est and not p.hidden and coalesce(o->>'kind', '') in ('trial', 'class')) k
      left join booking_settings s on s.establishment_id = est and s.offer_key = k.okey), '[]'::jsonb),
    'taken', coalesce((select jsonb_agg(jsonb_build_object('offer_key', t.offer_key, 'slot_start', t.at, 'taken', t.n))
      from (select b.offer_key, coalesce(b.suggested_start, b.slot_start) as at, sum(b.party_size)::integer as n from bookings b
            where b.establishment_id = est and b.status in ('requested', 'awaiting_payment', 'confirmed', 'suggested')
              and coalesce(b.suggested_start, b.slot_start) between now() and now() + interval '15 days'
            group by 1, 2) t), '[]'::jsonb),
    'first_visit', fv);
end $$;
revoke execute on function booking_offer_settings(text) from public;
grant execute on function booking_offer_settings(text) to anon, authenticated;

-- ---------------------------------------------------------------- customer: request (re-defined: payment + first-visit)
drop function if exists request_booking(text, text, timestamptz, integer, boolean, text, boolean, text);
create or replace function request_booking(est text, okey text, slot timestamptz, party integer default 1, first boolean default false,
                                           customer_note text default null, share boolean default false, phone text default null,
                                           first_visit boolean default false) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); o jsonb; s booking_settings; fv jsonb; nm text; dl timestamptz; c text; bid uuid;
        price integer; pub integer; due integer; pm text; d date := (slot at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  if not booking_can_book(est) then raise exception 'booking_refused:unknown_listing' using errcode = 'P0001'; end if;
  o := booking_published_offer(est, okey);
  select * into s from booking_settings where establishment_id = est and offer_key = okey;
  if o is null or s is null or s.mode <> 'request' then raise exception 'booking_refused:booking_off' using errcode = 'P0001'; end if;
  if slot is null or not (booking_slot_of(slot) in (select jsonb_array_elements_text(coalesce(o->'slots', '[]')))) then
    raise exception 'booking_refused:not_a_class_time' using errcode = 'P0001';
  end if;
  if slot <= now() + make_interval(hours => s.cutoff_hours) then raise exception 'booking_refused:too_late' using errcode = 'P0001'; end if;
  if slot > now() + interval '15 days' then raise exception 'booking_refused:too_far' using errcode = 'P0001'; end if;
  if party is null or party < 1 or party > 20 then raise exception 'booking_refused:party_size' using errcode = 'P0001'; end if;
  if share and (phone is null or phone !~ '^\+?[0-9 .-]{8,20}$') then raise exception 'booking_refused:phone' using errcode = 'P0001'; end if;
  if (select count(*) from bookings where customer_id = uid and status in ('requested', 'suggested', 'awaiting_payment')) >= 10 then
    raise exception 'booking_refused:too_many_open' using errcode = 'P0001';
  end if;
  if exists (select 1 from bookings where customer_id = uid and establishment_id = est and offer_key = okey and slot_start = slot and status in ('requested', 'suggested', 'awaiting_payment', 'confirmed')) then
    raise exception 'booking_refused:already_booked' using errcode = 'P0001';
  end if;
  pub := case when jsonb_typeof(o->'price_vnd') = 'number' then (o->>'price_vnd')::integer end;
  price := pub; pm := s.payment_mode;
  if coalesce(first_visit, false) then
    fv := booking_first_visit(est);
    if fv is null or fv->>'offer_key' <> okey then raise exception 'booking_refused:offer_unavailable' using errcode = 'P0001'; end if;
    if d < (fv->>'starts_on')::date or d > (fv->>'ends_on')::date then raise exception 'booking_refused:offer_dates' using errcode = 'P0001'; end if;
    if party <> 1 then raise exception 'booking_refused:offer_one_person' using errcode = 'P0001'; end if;
    if exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.status = 'attended') then
      raise exception 'booking_refused:not_first_visit' using errcode = 'P0001';
    end if;
    if exists (select 1 from bookings b where b.customer_id = uid and b.establishment_id = est and b.first_visit_offer
               and b.status not in ('declined', 'expired', 'cancelled_by_customer', 'cancelled_by_studio')) then
      raise exception 'booking_refused:offer_used' using errcode = 'P0001';
    end if;
    perform pg_advisory_xact_lock(hashtext('first-visit|' || est || '|' || booking_week_of(slot)::text));
    if booking_first_visit_used(est, booking_week_of(slot)) >= (fv->>'spots_per_week')::integer then
      raise exception 'booking_refused:offer_full' using errcode = 'P0001';
    end if;
    price := (fv->>'price_vnd')::integer; pm := 'full';   -- always prepaid
  elsif pm <> 'at_studio' and coalesce(pub, 0) <= 0 then
    raise exception 'booking_refused:price_unpublished' using errcode = 'P0001';
  end if;
  due := booking_amount_due(pm, s.deposit_type, s.deposit_value, price, party);
  perform pg_advisory_xact_lock(hashtext(est || '|' || okey || '|' || slot::text));
  if booking_taken(est, okey, slot) + party > s.spots then raise exception 'booking_refused:full' using errcode = 'P0001'; end if;
  nm := coalesce(nullif(btrim((select display_name from user_profiles where user_id = uid)), ''), 'Khách');
  dl := least(now() + make_interval(hours => s.reply_hours), slot - make_interval(hours => s.cutoff_hours));
  c := booking_new_code();
  insert into bookings (code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, first_time,
                        note, share_phone, customer_phone, payment_mode, price_vnd, published_price_vnd, price_unit, free_cancel_hours, reply_deadline,
                        amount_due_vnd, first_visit_offer)
  values (c, est, uid, left(nm, 80), okey, o->>'title', o->>'kind', slot, slot + make_interval(mins => coalesce((o->>'duration_min')::integer, 60)), party,
          coalesce(first, false) or coalesce(first_visit, false),
          nullif(btrim(coalesce(customer_note, '')), ''), coalesce(share, false), case when share then btrim(phone) end, pm,
          price, pub, o->>'unit', s.free_cancel_hours, dl, due, coalesce(first_visit, false))
  returning id into bid;
  perform partner_notify_all(est, 'booking-requested', jsonb_build_object('booking', bid, 'code', c));
  return jsonb_build_object('id', bid, 'code', c, 'reply_deadline', dl, 'amount_due_vnd', due, 'pay_window_min', s.pay_window_min);
end $$;
revoke execute on function request_booking(text, text, timestamptz, integer, boolean, text, boolean, text, boolean) from public, anon;
grant execute on function request_booking(text, text, timestamptz, integer, boolean, text, boolean, text, boolean) to authenticated;

-- ---------------------------------------------------------------- customer: accept a suggestion (re-defined)
create or replace function accept_suggestion(bid text, accept boolean) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; s booking_settings; nxt text;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or b.customer_id <> uid then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status <> 'suggested' then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if not accept then
    update bookings set status = 'cancelled_by_customer', updated_at = now() where id = b.id;
    return 'cancelled_by_customer';
  end if;
  select * into s from booking_settings where establishment_id = b.establishment_id and offer_key = b.offer_key;
  perform pg_advisory_xact_lock(hashtext(b.establishment_id || '|' || b.offer_key || '|' || b.suggested_start::text));
  if booking_taken(b.establishment_id, b.offer_key, b.suggested_start, b.id) + b.party_size > coalesce(s.spots, 1) then
    raise exception 'booking_refused:full' using errcode = 'P0001';
  end if;
  nxt := booking_after_yes(b);
  update bookings set status = nxt, slot_start = b.suggested_start, slot_end = b.suggested_end, suggested_start = null, suggested_end = null, updated_at = now()
  where id = b.id;
  if nxt = 'confirmed' then perform promotion_booking_confirmed(b); end if;  -- D190 seam: charged only once confirmed
  perform partner_notify_all(b.establishment_id, 'booking-accepted', jsonb_build_object('booking', b.id, 'code', b.code));
  return nxt;
end $$;
revoke execute on function accept_suggestion(text, boolean) from public, anon;
grant execute on function accept_suggestion(text, boolean) to authenticated;

-- ---------------------------------------------------------------- cancel (re-defined: awaiting_payment can be cancelled)
create or replace function cancel_booking(bid text, message text default null) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or not (b.customer_id = uid or is_partner_of(b.establishment_id)) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.slot_start <= now() then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if b.customer_id = uid then
    if b.status not in ('requested', 'suggested', 'awaiting_payment', 'confirmed') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
    update bookings set status = 'cancelled_by_customer', updated_at = now(),
      late_cancel = (b.status = 'confirmed' and now() > b.slot_start - make_interval(hours => b.free_cancel_hours)) where id = b.id;
    if b.status in ('confirmed', 'awaiting_payment') then perform partner_notify_all(b.establishment_id, 'booking-cancelled', jsonb_build_object('booking', b.id, 'code', b.code)); end if;
    return 'cancelled_by_customer';
  end if;
  if b.status not in ('confirmed', 'suggested', 'awaiting_payment') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  update bookings set status = 'cancelled_by_studio', studio_message = coalesce(nullif(btrim(coalesce(message, '')), ''), studio_message), updated_at = now(), decided_at = now() where id = b.id;
  return 'cancelled_by_studio';
end $$;
revoke execute on function cancel_booking(text, text) from public, anon;
grant execute on function cancel_booking(text, text) to authenticated;

-- ---------------------------------------------------------------- studio: answer (re-defined: confirm → awaiting_payment)
create or replace function respond_booking(bid text, action text, suggested timestamptz default null, message text default null) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; s booking_settings; msg text := nullif(btrim(coalesce(message, '')), ''); nxt text;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or not is_partner_of(b.establishment_id) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status <> 'requested' then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if msg is not null and char_length(msg) > 500 then raise exception 'booking_refused:message_too_long' using errcode = 'P0001'; end if;
  if action = 'confirm' then
    nxt := booking_after_yes(b);
    update bookings set status = nxt, studio_message = msg, updated_at = now(), decided_at = now() where id = b.id;
    if nxt = 'confirmed' then perform promotion_booking_confirmed(b); end if;  -- D190 seam: a paid class is charged at Received
    return nxt;
  elsif action = 'decline' then
    update bookings set status = 'declined', studio_message = msg, updated_at = now(), decided_at = now() where id = b.id;
    return 'declined';
  elsif action = 'suggest' then
    select * into s from booking_settings where establishment_id = b.establishment_id and offer_key = b.offer_key;
    if suggested is null or suggested <= now() + make_interval(hours => coalesce(s.cutoff_hours, 0)) or suggested > now() + interval '30 days'
       or suggested = b.slot_start then
      raise exception 'booking_refused:bad_suggestion' using errcode = 'P0001';
    end if;
    -- a first-visit offer stays inside its dates
    if b.first_visit_offer and not exists (select 1 from first_visit_offers f where f.establishment_id = b.establishment_id
         and (suggested at time zone 'Asia/Ho_Chi_Minh')::date between f.starts_on and f.ends_on) then
      raise exception 'booking_refused:offer_dates' using errcode = 'P0001';
    end if;
    perform pg_advisory_xact_lock(hashtext(b.establishment_id || '|' || b.offer_key || '|' || suggested::text));
    if booking_taken(b.establishment_id, b.offer_key, suggested, b.id) + b.party_size > coalesce(s.spots, 1) then
      raise exception 'booking_refused:full' using errcode = 'P0001';
    end if;
    update bookings set status = 'suggested', suggested_start = suggested, suggested_end = suggested + (b.slot_end - b.slot_start),
      studio_message = msg, updated_at = now(), decided_at = now() where id = b.id;
    return 'suggested';
  end if;
  raise exception 'booking_refused:bad_action' using errcode = 'P0001';
end $$;
revoke execute on function respond_booking(text, text, timestamptz, text) from public, anon;
grant execute on function respond_booking(text, text, timestamptz, text) to authenticated;

-- ---------------------------------------------------------------- payment
-- Internal: the money for a booking arrived → confirmed (paid). The seam an approved payment-webhook service would call
-- (matching code + amount); today only mark_booking_paid() calls it. A late payment (expired while waiting) is still
-- accepted while the class has not started and has room.
create or replace function booking_confirm_paid(b bookings, by_user uuid) returns text
language plpgsql volatile security definer set search_path = public as $$
declare s booking_settings;
begin
  if b.amount_due_vnd is null then raise exception 'booking_refused:nothing_to_pay' using errcode = 'P0001'; end if;
  if not (b.status = 'awaiting_payment' or (b.status = 'expired' and b.pay_deadline is not null and b.paid_at is null)) then
    raise exception 'booking_refused:bad_transition' using errcode = 'P0001';
  end if;
  if b.status = 'expired' then
    if b.slot_start <= now() then raise exception 'booking_refused:too_late' using errcode = 'P0001'; end if;
    select * into s from booking_settings where establishment_id = b.establishment_id and offer_key = b.offer_key;
    perform pg_advisory_xact_lock(hashtext(b.establishment_id || '|' || b.offer_key || '|' || b.slot_start::text));
    if booking_taken(b.establishment_id, b.offer_key, b.slot_start, b.id) + b.party_size > coalesce(s.spots, 1) then
      raise exception 'booking_refused:full' using errcode = 'P0001';
    end if;
  end if;
  update bookings set status = 'confirmed', paid_at = now(), paid_marked_by = by_user, updated_at = now() where id = b.id;
  perform promotion_booking_confirmed(b);  -- D190 seam: never before the money arrived (an unpaid booking can still expire)
  return 'confirmed';
end $$;
revoke execute on function booking_confirm_paid(bookings, uuid) from public, anon, authenticated;

-- "Đã nhận tiền / Received": the studio saw the transfer in its own bank app.
create or replace function mark_booking_paid(bid text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or not is_partner_of(b.establishment_id) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  return booking_confirm_paid(b, uid);
end $$;
revoke execute on function mark_booking_paid(text) from public, anon;
grant execute on function mark_booking_paid(text) to authenticated;

-- "I've paid": tells the studio to check its bank app. Changes nothing else (the studio still confirms).
create or replace function booking_customer_paid(bid text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or b.customer_id <> uid then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status <> 'awaiting_payment' then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if b.customer_paid_at is null then
    update bookings set customer_paid_at = now(), updated_at = now() where id = b.id;
    perform partner_notify_all(b.establishment_id, 'booking-paid', jsonb_build_object('booking', b.id, 'code', b.code));
  end if;
end $$;
revoke execute on function booking_customer_paid(text) from public, anon;
grant execute on function booking_customer_paid(text) to authenticated;

-- What to pay and to whom, for the customer of a booking that waits for payment (and the studio itself): the studio's
-- own account + amount + transfer message (the booking code without the dash, e.g. "KS8F3K2"). Nobody else.
create or replace function booking_payment(bid text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; a partner_payout_accounts;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid);
  if b is null or not (b.customer_id = uid or is_partner_of(b.establishment_id)) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status <> 'awaiting_payment' then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  select * into a from partner_payout_accounts where establishment_id = b.establishment_id;
  if a is null then raise exception 'booking_refused:no_payout_account' using errcode = 'P0001'; end if;
  return jsonb_build_object('bank_bin', a.bank_bin, 'account_no', a.account_no, 'account_name', a.account_name,
    'amount_vnd', b.amount_due_vnd, 'message', replace(b.code, '-', ''), 'pay_deadline', b.pay_deadline);
end $$;
revoke execute on function booking_payment(text) from public, anon;
grant execute on function booking_payment(text) to authenticated;

-- ---------------------------------------------------------------- badges (re-defined: + payments due)
drop function if exists partner_booking_badges();
create or replace function partner_booking_badges() returns table (establishment_id text, new_requests integer, payments_due integer)
language plpgsql volatile security definer set search_path = public as $$
begin
  perform booking_expire();
  return query select a.establishment_id,
      (select count(*)::integer from bookings b where b.establishment_id = a.establishment_id and b.status = 'requested'),
      (select count(*)::integer from bookings b where b.establishment_id = a.establishment_id and b.status = 'awaiting_payment')
    from partner_access a where a.user_id = auth.uid() and a.revoked_at is null;
end $$;
revoke execute on function partner_booking_badges() from public, anon;
grant execute on function partner_booking_badges() to authenticated;

-- Internal helpers are never callable over the API.
revoke execute on function booking_amount_due(text, text, integer, integer, integer) from public, anon, authenticated;
revoke execute on function booking_week_of(timestamptz) from public, anon, authenticated;
revoke execute on function booking_first_visit_used(text, date) from public, anon, authenticated;
revoke execute on function booking_first_visit(text) from public, anon, authenticated;
