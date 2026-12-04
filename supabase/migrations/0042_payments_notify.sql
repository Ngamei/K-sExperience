-- 0042 · Auto-confirm a prepaid booking when the transfer reaches the STUDIO's bank account (SePay webhook), and
-- booking emails (outbox → Edge Function notify-email → Resend) (D205; PO approved "the easiest setup", 04/12/2026).
--
--   * K's never holds booking money (D199). Each studio links ITS OWN bank account to its own SePay account and adds a
--     webhook in my.sepay.vn → K's Edge Function payment-webhook, with "API Key" auth and a key K's generates for that
--     studio (shown once; only its SHA-256 is stored here). Off by default; the owner turns it on in the portal.
--   * booking_auto_confirm() (service_role only, called by the Edge Function) confirms ONLY when the key belongs to a
--     studio with auto-confirm on, the receiving account is that studio's payout account, the transfer message holds the
--     code of one of ITS bookings (KS-8F3K2 / KS8F3K2), and the amount is exactly amount_due_vnd. It then calls 0039's
--     booking_confirm_paid() (held / awaiting_payment, or expired-but-unpaid while the class has room) — the promotion
--     charge (D190) runs there exactly once. Everything else is logged in payment_events and never confirmed.
--     Idempotent per (provider, studio, provider transaction id). The manual "Đã nhận tiền" button stays.
--   * email_outbox: one row per e-mail to send — booking notices for the studio (from partner_notifications) and status
--     changes for the customer. A Supabase Database Webhook on INSERT calls notify-email; nothing is sent until the PO
--     sets the secrets. Opt-out: user_profiles.email_notifications.
-- Same security model as 0035: tables have RLS with staff-only reads; every write goes through SECURITY DEFINER code.
set search_path = public, extensions;

-- New in-app notification kind: the money arrived and the booking confirmed itself (kept with every earlier kind).
do $$
declare kinds text[];
begin
  select array_agg(distinct k order by k) into kinds from (
    select (regexp_matches(pg_get_constraintdef(c.oid), '([a-z0-9]+(?:-[a-z0-9]+)+)', 'g'))[1] k from pg_constraint c
    where c.conrelid = 'public.partner_notifications'::regclass and c.conname = 'partner_notifications_kind_check'
    union all select unnest(array['booking-auto-paid'])) x;
  alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
  execute format('alter table partner_notifications add constraint partner_notifications_kind_check check (kind = any (%L::text[]))', kinds);
end $$;

-- ---------------------------------------------------------------- per-studio auto-confirm setting (private)
create table if not exists payment_autoconfirm (
  establishment_id text primary key references restaurants(id) on delete cascade,
  provider text not null default 'sepay' check (provider in ('sepay')),
  enabled boolean not null default false,
  key_hash text check (key_hash ~ '^[0-9a-f]{64}$'),      -- sha256 of the studio's webhook key; the key itself is never stored
  key_hint text check (char_length(key_hint) <= 8),       -- last characters, so the owner recognises it
  key_created_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  constraint payment_autoconfirm_key check (not enabled or key_hash is not null)
);
create unique index if not exists payment_autoconfirm_key_idx on payment_autoconfirm (key_hash) where key_hash is not null;
alter table payment_autoconfirm enable row level security;
drop policy if exists "staff read auto-confirm" on payment_autoconfirm;
create policy "staff read auto-confirm" on payment_autoconfirm for select using ((select is_staff()));

-- ---------------------------------------------------------------- every webhook delivery that named a studio
create table if not exists payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_ref text not null,                    -- SePay transaction id (the same on every retry)
  establishment_id text references restaurants(id) on delete cascade,
  booking_id uuid references bookings(id) on delete set null,
  code text, amount integer, account_no text,
  outcome text not null default 'received',      -- confirmed | duplicate-free outcomes below; never secret
  detail text,
  payload jsonb not null default '{}',
  received_at timestamptz not null default now()
);
create unique index if not exists payment_events_once_idx on payment_events (provider, establishment_id, provider_ref);
create index if not exists payment_events_est_idx on payment_events (establishment_id, received_at desc);
alter table payment_events enable row level security;
drop policy if exists "staff read payment events" on payment_events;
create policy "staff read payment events" on payment_events for select using ((select is_staff()));

-- ---------------------------------------------------------------- owner / partner RPCs
-- Owners and managers read the setting (never the key); K's staff too.
create or replace function payment_autoconfirm_settings(est text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  return jsonb_build_object(
    'provider', coalesce((select provider from payment_autoconfirm where establishment_id = est), 'sepay'),
    'enabled', coalesce((select enabled from payment_autoconfirm where establishment_id = est), false),
    'has_key', coalesce((select key_hash is not null from payment_autoconfirm where establishment_id = est), false),
    'key_hint', (select key_hint from payment_autoconfirm where establishment_id = est),
    'key_created_at', (select key_created_at from payment_autoconfirm where establishment_id = est),
    'last_event', (select jsonb_build_object('at', e.received_at, 'outcome', e.outcome, 'code', e.code, 'amount', e.amount)
                   from payment_events e where e.establishment_id = est order by e.received_at desc limit 1));
end $$;
revoke execute on function payment_autoconfirm_settings(text) from public, anon;
grant execute on function payment_autoconfirm_settings(text) to authenticated;

-- Owner: a new webhook key (replaces the old one). Returned ONCE; only its hash is kept.
create or replace function new_payment_webhook_key(est text) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare uid uuid := auth.uid(); k text;
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  k := 'ks' || encode(extensions.gen_random_bytes(20), 'hex');   -- letters + digits only (SePay's API Key field)
  insert into payment_autoconfirm (establishment_id, key_hash, key_hint, key_created_at, updated_at, updated_by)
  values (est, encode(extensions.digest(k, 'sha256'), 'hex'), right(k, 4), now(), now(), uid)
  on conflict (establishment_id) do update set key_hash = excluded.key_hash, key_hint = excluded.key_hint,
    key_created_at = now(), updated_at = now(), updated_by = uid;
  return k;
end $$;
revoke execute on function new_payment_webhook_key(text) from public, anon;
grant execute on function new_payment_webhook_key(text) to authenticated;

-- Owner: turn auto-confirm on / off. On needs the studio's payout account (what SePay must report) and a key.
create or replace function set_payment_autoconfirm(est text, turn_on boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not partner_is_owner(est) then raise exception 'not_owner' using errcode = '42501'; end if;
  if coalesce(turn_on, false) then
    if not exists (select 1 from partner_payout_accounts a where a.establishment_id = est) then
      raise exception 'booking_refused:no_payout_account' using errcode = 'P0001';
    end if;
    if not exists (select 1 from payment_autoconfirm p where p.establishment_id = est and p.key_hash is not null) then
      raise exception 'booking_refused:no_webhook_key' using errcode = 'P0001';
    end if;
  end if;
  insert into payment_autoconfirm (establishment_id, enabled, updated_at, updated_by) values (est, false, now(), uid)
  on conflict (establishment_id) do nothing;
  update payment_autoconfirm set enabled = coalesce(turn_on, false), updated_at = now(), updated_by = uid
  where establishment_id = est;
end $$;
revoke execute on function set_payment_autoconfirm(text, boolean) from public, anon;
grant execute on function set_payment_autoconfirm(text, boolean) to authenticated;

-- ---------------------------------------------------------------- the webhook seam (service_role only)
-- Called by the Edge Function payment-webhook with what the provider sent. Returns {outcome, code?}. Never raises for a
-- bad payment (the provider would only retry it); an unknown key returns 'bad_key' and is NOT stored (nobody can fill
-- the log or pre-claim a transaction id without a studio's key).
create or replace function booking_auto_confirm(prov text, ref text, webhook_key text, transfer_code text, amount_vnd integer,
                                                account text, payload jsonb default '{}') returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare s payment_autoconfirm; a partner_payout_accounts; b bookings; ev uuid; res text; c text;
        acct text := regexp_replace(coalesce(account, ''), '[^0-9A-Za-z]', '', 'g');
begin
  if coalesce(webhook_key, '') = '' then return jsonb_build_object('outcome', 'bad_key'); end if;
  select * into s from payment_autoconfirm p where p.key_hash = encode(extensions.digest(webhook_key, 'sha256'), 'hex');
  if s is null or s.provider <> prov then return jsonb_build_object('outcome', 'bad_key'); end if;
  if coalesce(ref, '') = '' then return jsonb_build_object('outcome', 'bad_payload'); end if;
  c := upper(regexp_replace(coalesce(transfer_code, ''), '[^0-9A-Za-z]', '', 'g'));
  insert into payment_events (provider, provider_ref, establishment_id, code, amount, account_no, payload)
  values (s.provider, ref, s.establishment_id, nullif(c, ''), amount_vnd, nullif(acct, ''), coalesce(booking_auto_confirm.payload, '{}'))
  on conflict (provider, establishment_id, provider_ref) do nothing
  returning id into ev;
  if ev is null then return jsonb_build_object('outcome', 'duplicate'); end if;

  perform booking_expire();
  select * into a from partner_payout_accounts where establishment_id = s.establishment_id;
  if not s.enabled then res := 'disabled';
  elsif a is null or upper(a.account_no) <> upper(acct) then res := 'account_mismatch';
  elsif c !~ '^KS[0-9A-Z]{5}$' then res := 'no_code';
  else
    select * into b from bookings x where x.establishment_id = s.establishment_id and replace(x.code, '-', '') = c for update;
    if b is null then res := 'no_booking';
    elsif b.amount_due_vnd is null then res := 'nothing_to_pay';
    elsif amount_vnd is distinct from b.amount_due_vnd then res := 'amount_mismatch';
    elsif b.paid_at is not null or b.status = 'confirmed' then res := 'already_paid';
    else
      begin
        perform booking_confirm_paid(b, null);   -- 0039: held / awaiting_payment / late payment with room; promotion seam once
        perform partner_notify_all(b.establishment_id, 'booking-auto-paid', jsonb_build_object('booking', b.id, 'code', b.code, 'amount', amount_vnd));
        res := 'confirmed';
      exception when others then
        res := 'refused:' || coalesce(substring(sqlerrm from 'booking_refused:([a-z_]+)'), 'error');
      end;
    end if;
  end if;
  update payment_events set outcome = res, booking_id = b.id where id = ev;
  return jsonb_build_object('outcome', res, 'code', b.code);
end $$;
revoke execute on function booking_auto_confirm(text, text, text, text, integer, text, jsonb) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function booking_auto_confirm(text, text, text, text, integer, text, jsonb) to service_role;
  end if;
end $$;

-- ---------------------------------------------------------------- e-mail: opt-out + outbox
alter table user_profiles add column if not exists email_notifications boolean not null default true;

create table if not exists email_outbox (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users on delete cascade,
  audience text not null check (audience in ('studio', 'customer')),
  kind text not null check (kind ~ '^[a-z]+(-[a-z]+)+$'),
  booking_id uuid references bookings(id) on delete cascade,
  establishment_id text references restaurants(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'skipped', 'failed')),
  attempts integer not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists email_outbox_pending_idx on email_outbox (created_at) where status in ('pending', 'sending');
alter table email_outbox enable row level security;
drop policy if exists "staff read email outbox" on email_outbox;
create policy "staff read email outbox" on email_outbox for select using ((select is_staff()));

-- Studio side: every booking notice the studio gets in the app is also e-mailed (to each owner / manager).
create or replace function email_outbox_from_notification() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind in ('booking-requested', 'booking-accepted', 'booking-cancelled', 'booking-paid', 'booking-instant', 'booking-auto-paid') then
    insert into email_outbox (recipient_id, audience, kind, booking_id, establishment_id)
    select new.recipient_id, 'studio', 'studio-' || substr(new.kind, 9), b.id, new.establishment_id
    from bookings b where b.id = (case when new.payload->>'booking' ~ '^[0-9a-f-]{36}$' then (new.payload->>'booking')::uuid end);
  end if;
  return new;
end $$;
revoke execute on function email_outbox_from_notification() from public, anon, authenticated;
drop trigger if exists partner_notifications_email on partner_notifications;
create trigger partner_notifications_email after insert on partner_notifications for each row execute function email_outbox_from_notification();

-- Customer side: the status changes a customer must hear about.
create or replace function email_outbox_from_booking() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text; o text := case when tg_op = 'UPDATE' then old.status end;
begin
  if o is not distinct from new.status then return new; end if;
  k := case
    when new.status = 'confirmed' then 'customer-confirmed'
    when new.status = 'suggested' then 'customer-suggested'
    when new.status = 'declined' then 'customer-declined'
    when new.status = 'awaiting_payment' then 'customer-awaiting-payment'
    when new.status = 'expired' and o in ('requested', 'suggested', 'held', 'awaiting_payment') then 'customer-expired'
    when new.status = 'cancelled_by_studio' then 'customer-cancelled'
  end;
  if k is not null then
    insert into email_outbox (recipient_id, audience, kind, booking_id, establishment_id) values (new.customer_id, 'customer', k, new.id, new.establishment_id);
  end if;
  return new;
end $$;
revoke execute on function email_outbox_from_booking() from public, anon, authenticated;
drop trigger if exists bookings_email on bookings;
create trigger bookings_email after insert or update of status on bookings for each row execute function email_outbox_from_booking();

-- notify-email (service_role): take a pending row and get what the e-mail needs. Skips (and records why) when the
-- recipient opted out or has no e-mail address. Returns null when the row is not pending (already handled).
create or replace function email_outbox_claim(outbox_id uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare e email_outbox; em text; pr user_profiles; b bookings; r restaurants; why text;
begin
  select * into e from email_outbox where id = outbox_id and status = 'pending' for update skip locked;
  if e is null then return null; end if;
  select u.email into em from auth.users u where u.id = e.recipient_id;
  select * into pr from user_profiles where user_id = e.recipient_id;
  select * into b from bookings where id = e.booking_id;
  select * into r from restaurants where id = e.establishment_id;
  why := case when coalesce(btrim(em), '') = '' then 'no_email' when pr.email_notifications is false then 'opted_out' when b.id is null then 'no_booking' end;
  if why is not null then
    update email_outbox set status = 'skipped', last_error = why, attempts = attempts + 1 where id = e.id;
    return jsonb_build_object('skip', why);
  end if;
  update email_outbox set status = 'sending', attempts = attempts + 1 where id = e.id;
  return jsonb_build_object('id', e.id, 'kind', e.kind, 'audience', e.audience, 'to', em, 'locale', coalesce(pr.locale, 'vi'),
    'booking', jsonb_build_object('id', b.id, 'code', b.code, 'status', b.status, 'offer_title', b.offer_title, 'customer_name', b.customer_name,
      'slot_start', b.slot_start, 'slot_end', b.slot_end, 'suggested_start', b.suggested_start, 'party_size', b.party_size,
      'amount_due_vnd', b.amount_due_vnd, 'pay_deadline', b.pay_deadline, 'studio_message', b.studio_message,
      'establishment_id', b.establishment_id, 'establishment_name', r.name, 'establishment_address', r.address));
end $$;
revoke execute on function email_outbox_claim(uuid) from public, anon, authenticated;

-- notify-email (service_role): record the result. reason 'not_configured' = the PO has not set the e-mail secrets yet.
create or replace function email_outbox_done(outbox_id uuid, ok boolean, reason text default null) returns void
language sql volatile security definer set search_path = public as $$
  update email_outbox set status = case when ok then 'sent' when reason = 'not_configured' then 'skipped' else 'failed' end,
    sent_at = case when ok then now() end, last_error = case when ok then null else left(reason, 300) end
  where id = outbox_id and status in ('pending', 'sending')
$$;
revoke execute on function email_outbox_done(uuid, boolean, text) from public, anon, authenticated;

do $$ begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant execute on function email_outbox_claim(uuid) to service_role;
    grant execute on function email_outbox_done(uuid, boolean, text) to service_role;
  end if;
end $$;
