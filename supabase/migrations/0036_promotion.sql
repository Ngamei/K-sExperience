-- 0036 · Promotion: self-serve prepaid balance (D190, build-order step 4; mockups B3 owner tab + B4 sponsored slot).
--
-- PO rules (03/12/2026): listing is always free; K's earns only from promotion. A business tops up a prepaid balance
-- (VietQR transfer to K's own account, staff confirm the money arrived), then spends it per booking (default) or per
-- tap, or on a weekly slot. Every ad is labelled "Quảng cáo"; at most 1 ad per 5 results; ads never change rankings,
-- ratings or stamps; samples are never promoted; no personal targeting (area + experience type only, Decree 13).
--
--   • promotion_settings — one row; everything that costs money or names K's bank account is NULL until the PO fills
--     it in (rule 1: never invent prices or bank details). enabled = false by default: nothing is shown or charged.
--   • promotion_ledger — append-only money log per business (+ top-up / − spend / + refund / ± adjustment). The balance
--     is its sum; an insert trigger serialises per business and refuses anything that would make it negative, so
--     spending stops at 0.
--   • promotion_topups — the owner's transfer request with a unique reference ("KSAD XXXXX"); an admin confirms the
--     money arrived → ledger credit. Auto-credit from a bank-notification service is a "needs PO" seam (no provider).
--   • promotion_campaigns — one per business: pay model, placements, area (the listing's own point + radius), daily cap,
--     the offer it promotes; active / paused / stopped_auto (too many no-shows or open reports).
--   • promotion_weekly_slots — "Gợi ý tuần này": per (area, experience, week) at most max_weekly_slots_per_area
--     businesses; paid from the balance.
--   • promotion_events — views and taps, deduplicated per (campaign, viewer, day). The viewer id is a random id the
--     browser makes for this purpose only; nothing links it to an account or to other sites.
--   • promotion_charge_booking / promotion_refund_booking — the seam the booking flow (D189) calls once a booking is
--     confirmed / marked no-show. Not callable from the API: only from other definer functions, or by an admin through
--     staff_promotion_booking.
-- Partners and the public never write these tables: every change goes through a caller-bound SECURITY DEFINER function.
set search_path = public, extensions;

-- New in-app notification kinds, added to whatever kinds earlier migrations allow (so parallel migrations both keep theirs).
do $$
declare kinds text[];
begin
  select array_agg(distinct k order by k) into kinds from (
    select (regexp_matches(pg_get_constraintdef(c.oid), '''([a-z0-9-]+)''', 'g'))[1] k from pg_constraint c
    where c.conrelid = 'public.partner_notifications'::regclass and c.conname = 'partner_notifications_kind_check'
    union all select unnest(array['promotion-topup-credited', 'promotion-paused', 'promotion-stopped'])) x;
  alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
  execute format('alter table partner_notifications add constraint partner_notifications_kind_check check (kind = any (%L::text[]))', kinds);
end $$;

-- ---------------------------------------------------------------- settings (PO fills in prices + K's bank account)
create table if not exists promotion_settings (
  id boolean primary key default true check (id),
  enabled boolean not null default false,
  price_per_booking integer check (price_per_booking is null or price_per_booking between 1000 and 10000000),
  price_per_tap integer check (price_per_tap is null or price_per_tap between 100 and 1000000),
  weekly_slot_price integer check (weekly_slot_price is null or weekly_slot_price between 1000 and 100000000),
  max_weekly_slots_per_area integer not null default 2 check (max_weekly_slots_per_area between 1 and 10),
  topup_amounts integer[] not null default '{}' check (cardinality(topup_amounts) <= 6 and 10000 <= all(topup_amounts) and 100000000 >= all(topup_amounts)),
  bank_bin text check (bank_bin is null or bank_bin ~ '^[0-9]{6}$'),
  bank_account_no text check (bank_account_no is null or bank_account_no ~ '^[0-9A-Za-z]{4,19}$'),
  bank_account_name text check (bank_account_name is null or bank_account_name ~ '^[A-Z0-9 .,&()-]{2,70}$'),
  updated_by uuid,
  updated_at timestamptz not null default now()
);
insert into promotion_settings (id) values (true) on conflict do nothing;
alter table promotion_settings enable row level security;
drop policy if exists "signed-in read promotion settings" on promotion_settings;
create policy "signed-in read promotion settings" on promotion_settings for select using ((select auth.uid()) is not null);
-- No write policy: staff_save_promotion_settings (admins only).

create or replace function promotion_unit_price(model text) returns integer
language sql stable security definer set search_path = public as $$
  select case model when 'per_booking' then s.price_per_booking when 'per_tap' then s.price_per_tap end from promotion_settings s
$$;
revoke execute on function promotion_unit_price(text) from public, anon, authenticated;

create or replace function promotion_today() returns date language sql stable as $$ select (now() at time zone 'Asia/Ho_Chi_Minh')::date $$;

-- ---------------------------------------------------------------- campaigns
create table if not exists promotion_campaigns (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null unique references restaurants(id) on delete restrict,
  pay_model text not null default 'per_booking' check (pay_model in ('per_booking', 'per_tap')),
  placements text[] not null default '{nearby,category_list}' check (cardinality(placements) between 1 and 2 and placements <@ array['nearby', 'category_list']::text[]),
  neighbourhood text not null check (char_length(neighbourhood) between 1 and 120),
  radius_km numeric(4,1) not null default 3 check (radius_km between 0.5 and 20),
  daily_cap integer not null check (daily_cap between 1000 and 100000000),
  offer_key text check (offer_key is null or char_length(btrim(offer_key)) between 2 and 120),
  status text not null default 'active' check (status in ('active', 'paused', 'stopped_auto')),
  stop_reason text check (stop_reason is null or stop_reason in ('owner', 'staff', 'no_shows', 'reports')),
  stop_note text check (stop_note is null or char_length(stop_note) <= 500),
  created_by uuid, created_at timestamptz not null default now(),
  updated_by uuid, updated_at timestamptz not null default now(),
  constraint campaign_stop_reason check ((status = 'active') = (stop_reason is null))
);
alter table promotion_campaigns enable row level security;
drop policy if exists "partners or staff read campaigns" on promotion_campaigns;
create policy "partners or staff read campaigns" on promotion_campaigns for select using ((select is_partner_of(establishment_id)) or (select is_staff()));

-- ---------------------------------------------------------------- ledger (append-only)
create table if not exists promotion_ledger (
  id bigint generated always as identity primary key,
  establishment_id text not null references restaurants(id) on delete restrict,
  amount bigint not null check (amount <> 0),
  kind text not null check (kind in ('topup', 'booking', 'tap', 'weekly_slot', 'refund', 'adjustment')),
  campaign_id uuid references promotion_campaigns(id) on delete restrict,
  ref text check (ref is null or char_length(ref) between 1 and 120),
  note text check (note is null or char_length(note) <= 500),
  created_by uuid,
  created_at timestamptz not null default now(),
  constraint ledger_sign check (case kind when 'topup' then amount > 0 when 'refund' then amount > 0 when 'adjustment' then true else amount < 0 end)
);
create index if not exists promotion_ledger_est_idx on promotion_ledger (establishment_id, created_at desc);
-- Idempotency: one top-up credit per transfer, one charge and one refund per booking, one charge per tap / slot.
create unique index if not exists promotion_ledger_once_idx on promotion_ledger (establishment_id, kind, ref) where ref is not null and kind <> 'adjustment';
alter table promotion_ledger enable row level security;
drop policy if exists "partners or staff read ledger" on promotion_ledger;
create policy "partners or staff read ledger" on promotion_ledger for select using ((select is_partner_of(establishment_id)) or (select is_staff()));

create or replace function promotion_balance(est text) returns bigint
language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount), 0)::bigint from promotion_ledger where establishment_id = est
$$;
revoke execute on function promotion_balance(text) from public, anon, authenticated;

-- Balance never below 0: serialise inserts per business, then check the sum including the new row.
create or replace function promotion_ledger_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op <> 'INSERT' then raise exception 'promotion_refused:ledger_is_append_only' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('promotion:' || new.establishment_id));
  if promotion_balance(new.establishment_id) + new.amount < 0 then
    raise exception 'promotion_refused:insufficient_balance' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists promotion_ledger_guard on promotion_ledger;
create trigger promotion_ledger_guard before insert or update or delete on promotion_ledger for each row execute function promotion_ledger_guard();
revoke execute on function promotion_ledger_guard() from public, anon, authenticated;

-- Owners see their balance; staff any.
create or replace function promotion_my_balance(est text) returns bigint
language plpgsql stable security definer set search_path = public as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  return promotion_balance(est);
end $$;
revoke execute on function promotion_my_balance(text) from public, anon;
grant execute on function promotion_my_balance(text) to authenticated;

-- ---------------------------------------------------------------- top-ups
create table if not exists promotion_topups (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete restrict,
  amount integer not null check (amount between 10000 and 100000000),
  reference text not null unique check (reference ~ '^KSAD [A-HJ-NP-Z2-9]{5}$'),
  status text not null default 'pending' check (status in ('pending', 'credited', 'cancelled')),
  created_by uuid not null, created_at timestamptz not null default now(),
  decided_by uuid, decided_at timestamptz,
  note text check (note is null or char_length(note) <= 500)
);
create index if not exists promotion_topups_pending_idx on promotion_topups (status, created_at);
alter table promotion_topups enable row level security;
drop policy if exists "partners or staff read topups" on promotion_topups;
create policy "partners or staff read topups" on promotion_topups for select using ((select is_partner_of(establishment_id)) or (select is_staff()));

-- The owner asks to top up: a unique transfer reference the VietQR code carries. Open only when the PO has set K's
-- bank account and switched promotion on. At most 3 open requests per business.
create or replace function create_topup(est text, amt integer) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare s promotion_settings; refc text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; b bytea; i integer; tid uuid;
begin
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  select * into s from promotion_settings;
  if not s.enabled or s.bank_bin is null or s.bank_account_no is null or s.bank_account_name is null then
    raise exception 'promotion_refused:topup_not_open' using errcode = 'P0001';
  end if;
  if amt is null or amt not between 10000 and 100000000 then raise exception 'promotion_refused:bad_amount' using errcode = 'P0001'; end if;
  if (select count(*) from promotion_topups where establishment_id = est and status = 'pending') >= 3 then
    raise exception 'promotion_refused:too_many_topups' using errcode = 'P0001';
  end if;
  loop
    b := gen_random_bytes(5); refc := 'KSAD ';
    for i in 0..4 loop refc := refc || substr(alphabet, (get_byte(b, i) % 32) + 1, 1); end loop;
    exit when not exists (select 1 from promotion_topups where reference = refc);
  end loop;
  insert into promotion_topups (establishment_id, amount, reference, created_by) values (est, amt, refc, auth.uid()) returning id into tid;
  return jsonb_build_object('id', tid, 'reference', refc, 'amount', amt);
end $$;
revoke execute on function create_topup(text, integer) from public, anon;
grant execute on function create_topup(text, integer) to authenticated;

create or replace function cancel_topup(tid text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare t promotion_topups;
begin
  select * into t from promotion_topups where id::text = tid;
  if t.id is null or not (is_partner_of(t.establishment_id) or is_admin()) then raise exception 'not_partner' using errcode = '42501'; end if;
  if t.status <> 'pending' then raise exception 'promotion_refused:topup_not_pending' using errcode = 'P0001'; end if;
  update promotion_topups set status = 'cancelled', decided_by = auth.uid(), decided_at = now() where id = t.id;
end $$;
revoke execute on function cancel_topup(text) from public, anon;
grant execute on function cancel_topup(text) to authenticated;

-- An admin saw the money arrive in K's account → credit the balance. Never by a partner of that business.
create or replace function staff_credit_topup(tid text, credit_note text default null) returns bigint
language plpgsql volatile security definer set search_path = public as $$
declare t promotion_topups;
begin
  if not is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  select * into t from promotion_topups where id::text = tid for update;
  if t.id is null or t.status <> 'pending' then raise exception 'promotion_refused:topup_not_pending' using errcode = 'P0001'; end if;
  if is_partner_of(t.establishment_id) then raise exception 'promotion_refused:own_business' using errcode = 'P0001'; end if;
  update promotion_topups set status = 'credited', decided_by = auth.uid(), decided_at = now(), note = nullif(btrim(coalesce(credit_note, '')), '') where id = t.id;
  insert into promotion_ledger (establishment_id, amount, kind, ref, note, created_by) values (t.establishment_id, t.amount, 'topup', t.reference, 'VietQR', auth.uid());
  perform partner_notify_all(t.establishment_id, 'promotion-topup-credited', jsonb_build_object('amount', t.amount, 'reference', t.reference));
  return promotion_balance(t.establishment_id);
end $$;
revoke execute on function staff_credit_topup(text, text) from public, anon;
grant execute on function staff_credit_topup(text, text) to authenticated;

-- Admin correction (± amount, reason required); still never below 0.
create or replace function staff_adjust_balance(est text, amt bigint, reason text) returns bigint
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if is_partner_of(est) then raise exception 'promotion_refused:own_business' using errcode = 'P0001'; end if;
  if char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'promotion_refused:reason_required' using errcode = 'P0001'; end if;
  if amt is null or amt = 0 or abs(amt) > 100000000 then raise exception 'promotion_refused:bad_amount' using errcode = 'P0001'; end if;
  if not exists (select 1 from restaurants where id = est) then raise exception 'promotion_refused:unknown_listing' using errcode = 'P0001'; end if;
  insert into promotion_ledger (establishment_id, amount, kind, note, created_by) values (est, amt, 'adjustment', btrim(reason), auth.uid());
  return promotion_balance(est);
end $$;
revoke execute on function staff_adjust_balance(text, bigint, text) from public, anon;
grant execute on function staff_adjust_balance(text, bigint, text) to authenticated;

create or replace function staff_save_promotion_settings(v jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if jsonb_typeof(coalesce(v, 'null'::jsonb)) <> 'object' then raise exception 'promotion_refused:bad_settings' using errcode = 'P0001'; end if;
  update promotion_settings set
    enabled = coalesce((v->>'enabled')::boolean, false),
    price_per_booking = (v->>'price_per_booking')::integer,
    price_per_tap = (v->>'price_per_tap')::integer,
    weekly_slot_price = (v->>'weekly_slot_price')::integer,
    max_weekly_slots_per_area = coalesce((v->>'max_weekly_slots_per_area')::integer, 2),
    topup_amounts = coalesce((select array_agg(x::integer order by x::integer) from jsonb_array_elements_text(case when jsonb_typeof(v->'topup_amounts') = 'array' then v->'topup_amounts' else '[]' end) x), '{}'),
    bank_bin = nullif(btrim(coalesce(v->>'bank_bin', '')), ''),
    bank_account_no = nullif(btrim(coalesce(v->>'bank_account_no', '')), ''),
    bank_account_name = nullif(upper(btrim(coalesce(v->>'bank_account_name', ''))), ''),
    updated_by = auth.uid(), updated_at = now();
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
  raise exception 'promotion_refused:bad_settings' using errcode = 'P0001';
end $$;
revoke execute on function staff_save_promotion_settings(jsonb) from public, anon;
grant execute on function staff_save_promotion_settings(jsonb) to authenticated;

-- ---------------------------------------------------------------- campaigns: save / pause
create or replace function save_campaign(est text, details jsonb) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare r restaurants; s promotion_settings; model text := coalesce(details->>'pay_model', 'per_booking'); pl text[]; cap integer; rad numeric;
        offer text := nullif(btrim(coalesce(details->>'offer_key', '')), ''); cid uuid;
begin
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  select * into s from promotion_settings;
  if not s.enabled then raise exception 'promotion_refused:promotion_off' using errcode = 'P0001'; end if;
  if model not in ('per_booking', 'per_tap') then raise exception 'promotion_refused:bad_campaign' using errcode = 'P0001'; end if;
  if promotion_unit_price(model) is null then raise exception 'promotion_refused:price_not_set' using errcode = 'P0001'; end if;
  select coalesce(array_agg(distinct x), '{}') into pl from jsonb_array_elements_text(case when jsonb_typeof(details->'placements') = 'array' then details->'placements' else '[]' end) x;
  begin
    cap := (details->>'daily_cap')::integer; rad := coalesce((details->>'radius_km')::numeric, 3);
  exception when others then raise exception 'promotion_refused:bad_campaign' using errcode = 'P0001'; end;
  if cardinality(pl) = 0 or not pl <@ array['nearby', 'category_list'] or cap is null or cap < promotion_unit_price(model) or cap > 100000000
     or rad not between 0.5 and 20 or (offer is not null and char_length(offer) > 120) then
    raise exception 'promotion_refused:bad_campaign' using errcode = 'P0001';
  end if;
  select * into r from restaurants where id = est;
  insert into promotion_campaigns (establishment_id, pay_model, placements, neighbourhood, radius_km, daily_cap, offer_key, created_by, updated_by)
  values (est, model, pl, r.neighbourhood, rad, cap, offer, auth.uid(), auth.uid())
  on conflict (establishment_id) do update set pay_model = excluded.pay_model, placements = excluded.placements, neighbourhood = excluded.neighbourhood,
    radius_km = excluded.radius_km, daily_cap = excluded.daily_cap, offer_key = excluded.offer_key, updated_by = auth.uid(), updated_at = now()
  returning id into cid;
  return cid;
end $$;
revoke execute on function save_campaign(text, jsonb) from public, anon;
grant execute on function save_campaign(text, jsonb) to authenticated;

-- pause = true: the owner (or staff, with a note) pauses. pause = false: resume — owners resume only their own pause;
-- a staff pause or an automatic stop is lifted by staff only.
create or replace function pause_campaign(est text, pause boolean, note text default null) returns text
language plpgsql volatile security definer set search_path = public as $$
declare c promotion_campaigns; staff boolean := is_staff(); partner boolean := is_partner_of(est);
begin
  if not (partner or staff) then raise exception 'not_partner' using errcode = '42501'; end if;
  select * into c from promotion_campaigns where establishment_id = est for update;
  if c.id is null then raise exception 'promotion_refused:no_campaign' using errcode = 'P0001'; end if;
  if pause then
    if c.status <> 'active' then return c.status; end if;
    if not partner and char_length(btrim(coalesce(note, ''))) < 5 then raise exception 'promotion_refused:reason_required' using errcode = 'P0001'; end if;
    update promotion_campaigns set status = 'paused', stop_reason = case when partner then 'owner' else 'staff' end,
      stop_note = nullif(btrim(coalesce(note, '')), ''), updated_by = auth.uid(), updated_at = now() where id = c.id;
    if not partner then perform partner_notify_all(est, 'promotion-paused', jsonb_build_object('reason', btrim(note))); end if;
    return 'paused';
  end if;
  if c.status = 'active' then return 'active'; end if;
  if not staff and c.stop_reason <> 'owner' then raise exception 'promotion_refused:staff_must_resume' using errcode = 'P0001'; end if;
  update promotion_campaigns set status = 'active', stop_reason = null, stop_note = null, updated_by = auth.uid(), updated_at = now() where id = c.id;
  return 'active';
end $$;
revoke execute on function pause_campaign(text, boolean, text) from public, anon;
grant execute on function pause_campaign(text, boolean, text) to authenticated;

-- Automatic stop: 3+ open reports about the business (status new / reviewing) or 3+ no-show refunds in 30 days.
create or replace function promotion_auto_stop(est text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare why text;
begin
  if (select count(*) from info_reports where establishment_id = est and status in ('new', 'reviewing')) >= 3 then why := 'reports';
  elsif (select count(*) from promotion_ledger where establishment_id = est and kind = 'refund' and created_at > now() - interval '30 days') >= 3 then why := 'no_shows';
  end if;
  if why is not null then
    update promotion_campaigns set status = 'stopped_auto', stop_reason = why, updated_at = now() where establishment_id = est and status <> 'stopped_auto';
    if found then perform partner_notify_all(est, 'promotion-stopped', jsonb_build_object('reason', why)); end if;
  end if;
end $$;
revoke execute on function promotion_auto_stop(text) from public, anon, authenticated;

create or replace function promotion_report_check() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from promotion_campaigns where establishment_id = new.establishment_id) then perform promotion_auto_stop(new.establishment_id); end if;
  return new;
end $$;
drop trigger if exists promotion_report_check on info_reports;
create trigger promotion_report_check after insert on info_reports for each row execute function promotion_report_check();
revoke execute on function promotion_report_check() from public, anon, authenticated;

-- ---------------------------------------------------------------- eligibility (shared by get_sponsored and charges)
-- A business may be promoted only if: real (never a sample), it has a verified owner (an active partner owner), its
-- partner page is published and not hidden by K's, and promotion is switched on.
create or replace function promotion_listing_ok(est text) returns boolean
language sql stable security definer set search_path = public as $$
  select (select enabled from promotion_settings)
    and exists (select 1 from restaurants r where r.id = est and not r.is_sample)
    and exists (select 1 from partner_access a where a.establishment_id = est and a.role = 'owner' and a.revoked_at is null)
    and exists (select 1 from partner_publications p where p.establishment_id = est and not p.hidden)
$$;
revoke execute on function promotion_listing_ok(text) from public, anon, authenticated;

create or replace function promotion_spent_today(cid uuid) returns bigint
language sql stable security definer set search_path = public as $$
  select coalesce(-sum(amount), 0)::bigint from promotion_ledger
  where campaign_id = cid and kind in ('booking', 'tap', 'refund') and (created_at at time zone 'Asia/Ho_Chi_Minh')::date = promotion_today()
$$;
revoke execute on function promotion_spent_today(uuid) from public, anon, authenticated;

-- An active campaign that can pay for one more unit today (spent today = charges minus no-show refunds).
create or replace function promotion_campaign_ok(c promotion_campaigns) returns boolean
language sql stable security definer set search_path = public as $$
  select c.status = 'active' and promotion_listing_ok(c.establishment_id)
    and promotion_unit_price(c.pay_model) is not null
    and promotion_balance(c.establishment_id) >= promotion_unit_price(c.pay_model)
    and promotion_spent_today(c.id) + promotion_unit_price(c.pay_model) <= c.daily_cap
$$;
revoke execute on function promotion_campaign_ok(promotion_campaigns) from public, anon, authenticated;

-- ---------------------------------------------------------------- weekly slots
create table if not exists promotion_weekly_slots (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete restrict,
  area text not null check (char_length(area) between 1 and 120),
  experience_id text not null references experience_modules(id),
  week_start date not null check (extract(isodow from week_start) = 1),
  price integer not null check (price > 0),
  created_by uuid, created_at timestamptz not null default now(),
  unique (area, week_start, establishment_id)
);
create index if not exists promotion_weekly_slots_area_idx on promotion_weekly_slots (area, experience_id, week_start);
alter table promotion_weekly_slots enable row level security;
drop policy if exists "partners or staff read weekly slots" on promotion_weekly_slots;
create policy "partners or staff read weekly slots" on promotion_weekly_slots for select using ((select is_partner_of(establishment_id)) or (select is_staff()));

create or replace function promotion_next_monday() returns date language sql stable as $$
  select promotion_today() + (8 - extract(isodow from promotion_today())::integer)
$$;

-- The 4 upcoming weeks for this business's area + experience: capacity, taken, mine. Other businesses stay anonymous.
create or replace function promotion_weekly_grid(est text, exp text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r restaurants; s promotion_settings;
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  select * into r from restaurants where id = est; select * into s from promotion_settings;
  return (select coalesce(jsonb_agg(jsonb_build_object('week_start', w, 'capacity', s.max_weekly_slots_per_area, 'price', s.weekly_slot_price,
      'taken', (select count(*) from promotion_weekly_slots x where x.area = r.neighbourhood and x.experience_id = exp and x.week_start = w),
      'mine', exists (select 1 from promotion_weekly_slots x where x.area = r.neighbourhood and x.establishment_id = est and x.week_start = w)) order by w), '[]')
    from (select (promotion_next_monday() + 7 * k) as w from generate_series(0, 3) k) d);
end $$;
revoke execute on function promotion_weekly_grid(text, text) from public, anon;
grant execute on function promotion_weekly_grid(text, text) to authenticated;

create or replace function buy_weekly_slot(est text, exp text, week date) returns bigint
language plpgsql volatile security definer set search_path = public as $$
declare r restaurants; s promotion_settings; sid uuid;
begin
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  select * into s from promotion_settings;
  if not s.enabled then raise exception 'promotion_refused:promotion_off' using errcode = 'P0001'; end if;
  if s.weekly_slot_price is null then raise exception 'promotion_refused:price_not_set' using errcode = 'P0001'; end if;
  select * into r from restaurants where id = est;
  if r.is_sample then raise exception 'promotion_refused:sample_never_promoted' using errcode = 'P0001'; end if;
  if not exists (select 1 from establishment_experiences e where e.establishment_id = est and e.experience_id = exp) then raise exception 'promotion_refused:bad_experience' using errcode = 'P0001'; end if;
  if week is null or extract(isodow from week) <> 1 or week < promotion_next_monday() or week > promotion_next_monday() + 21 then
    raise exception 'promotion_refused:bad_week' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext('promotion-slot:' || r.neighbourhood || ':' || exp || ':' || week));
  if exists (select 1 from promotion_weekly_slots where area = r.neighbourhood and week_start = week and establishment_id = est) then
    raise exception 'promotion_refused:already_bought' using errcode = 'P0001';
  end if;
  if (select count(*) from promotion_weekly_slots where area = r.neighbourhood and experience_id = exp and week_start = week) >= s.max_weekly_slots_per_area then
    raise exception 'promotion_refused:week_full' using errcode = 'P0001';
  end if;
  insert into promotion_weekly_slots (establishment_id, area, experience_id, week_start, price, created_by)
  values (est, r.neighbourhood, exp, week, s.weekly_slot_price, auth.uid()) returning id into sid;
  insert into promotion_ledger (establishment_id, amount, kind, ref, note, created_by)
  values (est, -s.weekly_slot_price, 'weekly_slot', sid::text, exp || ' · ' || r.neighbourhood || ' · ' || week, auth.uid()); -- refuses (and rolls back the slot) when the balance is short
  return promotion_balance(est);
end $$;
revoke execute on function buy_weekly_slot(text, text, date) from public, anon;
grant execute on function buy_weekly_slot(text, text, date) to authenticated;

-- ---------------------------------------------------------------- events (views / taps)
create table if not exists promotion_events (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references promotion_campaigns(id) on delete cascade,
  slot_id uuid references promotion_weekly_slots(id) on delete cascade,
  establishment_id text not null,
  kind text not null check (kind in ('view', 'tap')),
  placement text not null check (placement in ('nearby', 'category_list')),
  viewer text not null check (viewer ~ '^[A-Za-z0-9-]{8,64}$'),
  day date not null default promotion_today(),
  created_at timestamptz not null default now(),
  check ((campaign_id is null) <> (slot_id is null))
);
create unique index if not exists promotion_events_once_idx on promotion_events (coalesce(campaign_id, slot_id), viewer, day, kind);
create index if not exists promotion_events_est_idx on promotion_events (establishment_id, day);
alter table promotion_events enable row level security;
drop policy if exists "staff read promotion events" on promotion_events;
create policy "staff read promotion events" on promotion_events for select using ((select is_staff()));

-- At most one eligible ad for this placement, experience and (optional) point. A weekly-slot holder for this week
-- comes first; otherwise a campaign that can still pay. Records one view per viewer per day.
create or replace function get_sponsored(placement text, exp text, lat double precision default null, lon double precision default null, viewer text default null) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare pt extensions.geography; pick jsonb; cid uuid; sid uuid; est text;
begin
  if placement not in ('nearby', 'category_list') or not coalesce((select enabled from promotion_settings), false) then return null; end if;
  if viewer is not null and viewer !~ '^[A-Za-z0-9-]{8,64}$' then viewer := null; end if;
  if lat is not null and lon is not null then pt := extensions.st_setsrid(extensions.st_makepoint(lon, lat), 4326)::extensions.geography; end if;
  -- weekly slot for the current week (Monday in Vietnam time), within 3 km of the point when one is given
  select x.id, x.establishment_id into sid, est from promotion_weekly_slots x join restaurants r on r.id = x.establishment_id
  where x.experience_id = exp and x.week_start = promotion_today() - (extract(isodow from promotion_today())::integer - 1)
    and promotion_listing_ok(x.establishment_id)
    and (pt is null or extensions.st_dwithin(r.location, pt, 3000))
  order by random() limit 1;
  if sid is null then
    select c.id, c.establishment_id into cid, est from promotion_campaigns c join restaurants r on r.id = c.establishment_id
    where placement = any(c.placements)
      and exists (select 1 from establishment_experiences e where e.establishment_id = c.establishment_id and e.experience_id = exp)
      and (pt is null or extensions.st_dwithin(r.location, pt, c.radius_km * 1000))
      and promotion_campaign_ok(c)
    order by random() limit 1;
  end if;
  if est is null then return null; end if;
  select jsonb_build_object('campaign_id', cid, 'slot_id', sid, 'kind', case when sid is null then 'campaign' else 'weekly' end,
           'establishment_id', r.id, 'name', coalesce(p.content->>'name', r.name), 'neighbourhood', r.neighbourhood, 'venue_type', r.venue_type,
           'lat', r.lat, 'lon', r.lon, 'offer', (select c.offer_key from promotion_campaigns c where c.id = cid), 'experience', exp,
           'radius_km', (select c.radius_km from promotion_campaigns c where c.id = cid))
    into pick
  from restaurants r left join partner_publications p on p.establishment_id = r.id where r.id = est;
  if viewer is not null then
    insert into promotion_events (campaign_id, slot_id, establishment_id, kind, placement, viewer) values (cid, sid, est, 'view', placement, viewer)
    on conflict do nothing;
  end if;
  return pick;
end $$;
revoke execute on function get_sponsored(text, text, double precision, double precision, text) from public;
grant execute on function get_sponsored(text, text, double precision, double precision, text) to anon, authenticated;

-- A tap on an ad. Counted once per viewer, campaign / slot and day, and only after that viewer was shown it today.
-- A per-tap campaign pays for a counted tap if it still can (balance + daily cap); otherwise the tap is free.
create or replace function record_ad_tap(target text, viewer text, placement text default 'nearby') returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare c promotion_campaigns; x promotion_weekly_slots; eid uuid; charged boolean := false; price integer;
begin
  if viewer is null or viewer !~ '^[A-Za-z0-9-]{8,64}$' or placement not in ('nearby', 'category_list') then raise exception 'promotion_refused:bad_viewer' using errcode = 'P0001'; end if;
  select * into c from promotion_campaigns where id::text = target;
  if c.id is null then select * into x from promotion_weekly_slots where id::text = target; end if;
  if c.id is null and x.id is null then return jsonb_build_object('counted', false, 'charged', false); end if;
  if not exists (select 1 from promotion_events e where coalesce(e.campaign_id, e.slot_id) = coalesce(c.id, x.id) and e.viewer = record_ad_tap.viewer and e.day = promotion_today() and e.kind = 'view') then
    return jsonb_build_object('counted', false, 'charged', false);
  end if;
  insert into promotion_events (campaign_id, slot_id, establishment_id, kind, placement, viewer)
  values (c.id, x.id, coalesce(c.establishment_id, x.establishment_id), 'tap', placement, viewer)
  on conflict do nothing returning id into eid;
  if eid is null then return jsonb_build_object('counted', false, 'charged', false); end if;
  if c.id is not null and c.pay_model = 'per_tap' then
    perform pg_advisory_xact_lock(hashtext('promotion:' || c.establishment_id));
    if promotion_campaign_ok(c) then
      price := promotion_unit_price('per_tap');
      insert into promotion_ledger (establishment_id, amount, kind, campaign_id, ref) values (c.establishment_id, -price, 'tap', c.id, eid::text);
      charged := true;
    end if;
  end if;
  return jsonb_build_object('counted', true, 'charged', charged);
end $$;
revoke execute on function record_ad_tap(text, text, text) from public;
grant execute on function record_ad_tap(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- booking seam (D189 wires these after it merges)
-- Charge price_per_booking for a confirmed booking when the business runs an active per-booking campaign that can pay.
-- Idempotent per booking ref. Returns 'charged' | 'already' | 'no_campaign' | 'not_eligible'.
create or replace function promotion_charge_booking(est text, booking_ref text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare c promotion_campaigns;
begin
  if booking_ref is null or char_length(booking_ref) not between 1 and 120 then raise exception 'promotion_refused:bad_ref' using errcode = 'P0001'; end if;
  perform pg_advisory_xact_lock(hashtext('promotion:' || est));
  if exists (select 1 from promotion_ledger where establishment_id = est and kind = 'booking' and ref = booking_ref) then return 'already'; end if;
  select * into c from promotion_campaigns where establishment_id = est and pay_model = 'per_booking';
  if c.id is null then return 'no_campaign'; end if;
  if not promotion_campaign_ok(c) then return 'not_eligible'; end if;
  insert into promotion_ledger (establishment_id, amount, kind, campaign_id, ref) values (est, -promotion_unit_price('per_booking'), 'booking', c.id, booking_ref);
  return 'charged';
end $$;
revoke execute on function promotion_charge_booking(text, text) from public, anon, authenticated;

-- A no-show: give back what that booking cost (once). Returns 'refunded' | 'already' | 'not_charged'.
create or replace function promotion_refund_booking(est text, booking_ref text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare spent bigint; cid uuid;
begin
  perform pg_advisory_xact_lock(hashtext('promotion:' || est));
  select -amount, campaign_id into spent, cid from promotion_ledger where establishment_id = est and kind = 'booking' and ref = booking_ref;
  if spent is null then return 'not_charged'; end if;
  if exists (select 1 from promotion_ledger where establishment_id = est and kind = 'refund' and ref = booking_ref) then return 'already'; end if;
  insert into promotion_ledger (establishment_id, amount, kind, campaign_id, ref, note) values (est, spent, 'refund', cid, booking_ref, 'no-show');
  perform promotion_auto_stop(est);
  return 'refunded';
end $$;
revoke execute on function promotion_refund_booking(text, text) from public, anon, authenticated;

-- Until the booking flow calls the seam itself, an admin can run it by hand (e.g. a no-show reported by phone).
create or replace function staff_promotion_booking(est text, booking_ref text, action text) returns text
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if action = 'charge' then return promotion_charge_booking(est, booking_ref); end if;
  if action = 'refund' then return promotion_refund_booking(est, booking_ref); end if;
  raise exception 'promotion_refused:bad_action' using errcode = 'P0001';
end $$;
revoke execute on function staff_promotion_booking(text, text, text) from public, anon;
grant execute on function staff_promotion_booking(text, text, text) to authenticated;

-- ---------------------------------------------------------------- owner stats (last 7 days)
create or replace function promotion_stats(est text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  return jsonb_build_object(
    'views', (select count(*) from promotion_events where establishment_id = est and kind = 'view' and day > promotion_today() - 7),
    'taps', (select count(*) from promotion_events where establishment_id = est and kind = 'tap' and day > promotion_today() - 7),
    'bookings', (select count(*) from promotion_ledger l where l.establishment_id = est and l.kind = 'booking' and l.created_at > now() - interval '7 days'
                   and not exists (select 1 from promotion_ledger f where f.establishment_id = est and f.kind = 'refund' and f.ref = l.ref)),
    'spent', (select coalesce(-sum(amount), 0) from promotion_ledger where establishment_id = est and kind in ('booking', 'tap', 'weekly_slot', 'refund') and created_at > now() - interval '7 days'),
    'balance', promotion_balance(est));
end $$;
revoke execute on function promotion_stats(text) from public, anon;
grant execute on function promotion_stats(text) to authenticated;

-- ---------------------------------------------------------------- booking seam wired (D189 bookings, migration 0035)
-- Attribution (orchestrator, 03/12/2026; final rule needs PO): a confirmed booking is charged only if that customer,
-- signed in, tapped this business's ad in the 7 days before requesting it. For this, a tap by a signed-in customer keeps
-- their account id (never used for targeting; cleared if the account is deleted); anonymous taps stay anonymous.
alter table promotion_events add column if not exists customer_id uuid references auth.users on delete set null;
create index if not exists promotion_events_attr_idx on promotion_events (establishment_id, customer_id, created_at) where kind = 'tap' and customer_id is not null;

create or replace function record_ad_tap(target text, viewer text, placement text default 'nearby') returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare c promotion_campaigns; x promotion_weekly_slots; eid uuid; charged boolean := false; price integer;
begin
  if viewer is null or viewer !~ '^[A-Za-z0-9-]{8,64}$' or placement not in ('nearby', 'category_list') then raise exception 'promotion_refused:bad_viewer' using errcode = 'P0001'; end if;
  select * into c from promotion_campaigns where id::text = target;
  if c.id is null then select * into x from promotion_weekly_slots where id::text = target; end if;
  if c.id is null and x.id is null then return jsonb_build_object('counted', false, 'charged', false); end if;
  if not exists (select 1 from promotion_events e where coalesce(e.campaign_id, e.slot_id) = coalesce(c.id, x.id) and e.viewer = record_ad_tap.viewer and e.day = promotion_today() and e.kind = 'view') then
    return jsonb_build_object('counted', false, 'charged', false);
  end if;
  insert into promotion_events (campaign_id, slot_id, establishment_id, kind, placement, viewer, customer_id)
  values (c.id, x.id, coalesce(c.establishment_id, x.establishment_id), 'tap', placement, viewer, auth.uid())
  on conflict do nothing returning id into eid;
  if eid is null then return jsonb_build_object('counted', false, 'charged', false); end if;
  if c.id is not null and c.pay_model = 'per_tap' then
    perform pg_advisory_xact_lock(hashtext('promotion:' || c.establishment_id));
    if promotion_campaign_ok(c) then
      price := promotion_unit_price('per_tap');
      insert into promotion_ledger (establishment_id, amount, kind, campaign_id, ref) values (c.establishment_id, -price, 'tap', c.id, eid::text);
      charged := true;
    end if;
  end if;
  return jsonb_build_object('counted', true, 'charged', charged);
end $$;
revoke execute on function record_ad_tap(text, text, text) from public;
grant execute on function record_ad_tap(text, text, text) to anon, authenticated;

create or replace function promotion_booking_attributed(b bookings) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from promotion_events e where e.kind = 'tap' and e.establishment_id = b.establishment_id and e.customer_id = b.customer_id
                 and e.created_at <= b.created_at and e.created_at > b.created_at - interval '7 days')
$$;
revoke execute on function promotion_booking_attributed(bookings) from public, anon, authenticated;

-- Never blocks or fails the booking: any problem with the charge is swallowed (the booking is the customer's and the studio's).
create or replace function promotion_booking_confirmed(b bookings) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if promotion_booking_attributed(b) then perform promotion_charge_booking(b.establishment_id, b.code); end if;
exception when others then null;
end $$;
revoke execute on function promotion_booking_confirmed(bookings) from public, anon, authenticated;

create or replace function promotion_booking_no_show(b bookings) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  perform promotion_refund_booking(b.establishment_id, b.code);
exception when others then null;
end $$;
revoke execute on function promotion_booking_no_show(bookings) from public, anon, authenticated;

-- 0035's functions, unchanged except for the marked promotion calls.
create or replace function accept_suggestion(bid text, accept boolean) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; s booking_settings;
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
  update bookings set status = 'confirmed', slot_start = b.suggested_start, slot_end = b.suggested_end, suggested_start = null, suggested_end = null, updated_at = now()
  where id = b.id;
  perform promotion_booking_confirmed(b);  -- D190 seam
  perform partner_notify_all(b.establishment_id, 'booking-accepted', jsonb_build_object('booking', b.id, 'code', b.code));
  return 'confirmed';
end $$;
revoke execute on function accept_suggestion(text, boolean) from public, anon;
grant execute on function accept_suggestion(text, boolean) to authenticated;

create or replace function respond_booking(bid text, action text, suggested timestamptz default null, message text default null) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; s booking_settings; o jsonb; msg text := nullif(btrim(coalesce(message, '')), '');
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or not is_partner_of(b.establishment_id) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if b.status <> 'requested' then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if msg is not null and char_length(msg) > 500 then raise exception 'booking_refused:message_too_long' using errcode = 'P0001'; end if;
  if action = 'confirm' then
    update bookings set status = 'confirmed', studio_message = msg, updated_at = now(), decided_at = now() where id = b.id;
    perform promotion_booking_confirmed(b);  -- D190 seam
    return 'confirmed';
  elsif action = 'decline' then
    update bookings set status = 'declined', studio_message = msg, updated_at = now(), decided_at = now() where id = b.id;
    return 'declined';
  elsif action = 'suggest' then
    select * into s from booking_settings where establishment_id = b.establishment_id and offer_key = b.offer_key;
    if suggested is null or suggested <= now() + make_interval(hours => coalesce(s.cutoff_hours, 0)) or suggested > now() + interval '30 days'
       or suggested = b.slot_start then
      raise exception 'booking_refused:bad_suggestion' using errcode = 'P0001';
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

create or replace function mark_attendance(bid text, attended boolean) returns text
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); b bookings; exp text;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  select * into b from bookings where id = booking_id(bid) for update;
  if b is null or not is_partner_of(b.establishment_id) then raise exception 'booking_refused:not_found' using errcode = 'P0001'; end if;
  if not (b.status = 'confirmed' or (b.status = 'no_show' and attended)) then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  if now() < b.slot_start - interval '1 hour' then raise exception 'booking_refused:not_yet' using errcode = 'P0001'; end if;
  update bookings set status = case when attended then 'attended' else 'no_show' end, updated_at = now() where id = b.id;
  if not attended then perform promotion_booking_no_show(b); end if;  -- D190 seam
  if attended and not (select r.is_sample from restaurants r where r.id = b.establishment_id) then
    select e.experience_id into exp from establishment_experiences e where e.establishment_id = b.establishment_id
      order by (e.experience_id = 'sport') desc, e.experience_id limit 1;
    if exp is not null then
      insert into experience_history (user_id, experience_id, item_type, item_id, action, occurred_on)
      values (b.customer_id, exp, 'establishment', b.establishment_id, 'visited', (b.slot_start at time zone 'Asia/Ho_Chi_Minh')::date)
      on conflict do nothing;
    end if;
  end if;
  return case when attended then 'attended' else 'no_show' end;
end $$;
revoke execute on function mark_attendance(text, boolean) from public, anon;
grant execute on function mark_attendance(text, boolean) to authenticated;

