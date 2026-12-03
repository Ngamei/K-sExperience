-- 0035 · Booking requests + pay at the studio (D189, build-order step 1; mockups B1 customer / B2 owner).
--
-- Generic model: an establishment + one of its *published* offers (partner_publications.content->offers). Only the
-- Pilates page is wired in the app for now; any business type with weekly slots can reuse it.
--   * The customer picks a weekly slot of a published trial/class on a date in the coming 2 weeks and sends a request.
--     Nothing is paid online: payment_mode 'at_studio' (WS2 adds 'deposit' / 'full'; WS3 adds the 'instant' mode).
--     K's never holds booking money and takes no cut (PO 03/12/2026).
--   * The studio (owners + managers, is_partner_of) confirms, suggests another time, or declines; later marks
--     Attended / No-show. "Attended" stamps the customer's Passport (experience_history 'visited', the same row the
--     Passport already reads for places). K's staff can read bookings to help, never change them.
--   * Requests the studio does not answer in time expire; so do suggestions the customer does not accept before the
--     suggested class. No cron: booking_expire() runs at the start of every booking read/write function.
--   * Personal data (Decree 13): the studio sees the customer's display name + note; the phone only when the
--     customer opted in (customer_phone is stored only then).
--   * Samples (rule 3): nobody can book a sample establishment except its own test owner/managers and K's staff,
--     so QA can try the flow on sample-pilates-studio (D187).
-- Security model as in 0020: no insert/update/delete policies; every change goes through a caller-bound
-- SECURITY DEFINER function with an explicit transition check. Notifications are in-app (badge) only; email/Zalo
-- needs a provider and PO approval (rule 8) — seam: the 'booking-*' rows below are the outbox such a sender would read.
set search_path = public, extensions;

-- ---------------------------------------------------------------- offer key
-- A published offer is addressed by a stable key derived from its title (offers live in a JSON array, by position).
create or replace function booking_offer_key(title text) returns text
language sql immutable set search_path = public, extensions as $$
  select left(encode(extensions.digest(lower(btrim(coalesce(title, ''))), 'sha256'), 'hex'), 12)
$$;

-- The published, bookable offer (trial / class with weekly slots) of an establishment, or null.
create or replace function booking_published_offer(est text, okey text) returns jsonb
language sql stable security definer set search_path = public, extensions as $$
  select o from partner_publications p, jsonb_array_elements(coalesce(p.content->'offers', '[]')) o
  where p.establishment_id = est and not p.hidden and coalesce(o->>'kind', '') in ('trial', 'class')
    and booking_offer_key(o->>'title') = okey
  limit 1
$$;
revoke execute on function booking_published_offer(text, text) from public, anon, authenticated;

-- ---------------------------------------------------------------- per-offer settings
create table if not exists booking_settings (
  establishment_id text not null references restaurants(id) on delete cascade,
  offer_key text not null check (offer_key ~ '^[0-9a-f]{12}$'),
  mode text not null default 'off' constraint booking_settings_mode_check check (mode in ('off', 'request')),  -- WS3 adds 'instant'
  spots integer not null default 1 check (spots between 1 and 100),
  free_cancel_hours integer not null default 12 check (free_cancel_hours between 0 and 168),
  reply_hours integer not null default 12 check (reply_hours in (2, 12, 24)),
  cutoff_hours integer not null default 2 check (cutoff_hours between 0 and 72),
  payment_mode text not null default 'at_studio' constraint booking_settings_payment_mode_check check (payment_mode in ('at_studio')),  -- WS2: 'deposit', 'full'
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (establishment_id, offer_key)
);
alter table booking_settings enable row level security;
drop policy if exists "read settings of visible establishments" on booking_settings;
-- Visible exactly when the establishment row is visible to the caller (restaurants RLS hides samples from customers).
create policy "read settings of visible establishments" on booking_settings for select
  using (exists (select 1 from restaurants r where r.id = establishment_id));

-- ---------------------------------------------------------------- bookings
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^KS-[2-9A-HJ-NP-Z]{5}$'),
  establishment_id text not null references restaurants(id) on delete cascade,
  customer_id uuid not null references auth.users on delete cascade,
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  offer_key text not null,
  offer_title text not null check (char_length(offer_title) <= 120),
  offer_kind text not null check (offer_kind in ('trial', 'class')),
  slot_start timestamptz not null,
  slot_end timestamptz not null check (slot_end > slot_start),
  party_size integer not null check (party_size between 1 and 20),
  first_time boolean not null default false,
  note text check (char_length(note) <= 500),
  share_phone boolean not null default false,
  customer_phone text check (customer_phone ~ '^\+?[0-9 .-]{8,20}$'),
  status text not null default 'requested' check (status in ('requested', 'suggested', 'confirmed', 'declined', 'expired',
    'cancelled_by_customer', 'cancelled_by_studio', 'attended', 'no_show')),
  suggested_start timestamptz,
  suggested_end timestamptz,
  studio_message text check (char_length(studio_message) <= 500),
  payment_mode text not null default 'at_studio' constraint bookings_payment_mode_check check (payment_mode in ('at_studio')),  -- WS2: 'deposit', 'full'
  price_vnd integer check (price_vnd >= 0),   -- snapshot of the studio's own published price; null when none published
  price_unit text check (char_length(price_unit) <= 30),
  free_cancel_hours integer not null,
  reply_deadline timestamptz not null,
  late_cancel boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  decided_at timestamptz,
  constraint bookings_phone_only_if_shared check ((share_phone and customer_phone is not null) or (not share_phone and customer_phone is null)),
  constraint bookings_suggestion_pair check ((suggested_start is null) = (suggested_end is null))
);
create index if not exists bookings_customer_idx on bookings (customer_id, slot_start desc);
create index if not exists bookings_est_idx on bookings (establishment_id, slot_start);
create index if not exists bookings_slot_idx on bookings (establishment_id, offer_key, slot_start) where status in ('requested', 'confirmed');
-- One open booking per customer per class time.
create unique index if not exists bookings_one_per_slot_idx on bookings (customer_id, establishment_id, offer_key, slot_start)
  where status in ('requested', 'suggested', 'confirmed');
alter table bookings enable row level security;
drop policy if exists "customer, studio or staff read bookings" on bookings;
create policy "customer, studio or staff read bookings" on bookings for select
  using (customer_id = (select auth.uid()) or (select is_partner_of(establishment_id)) or (select is_staff()));
-- No insert/update/delete policies: every change goes through the functions below.

-- 0020's in-app outbox learns the booking kinds (seam for email / Zalo, needs PO approval).
alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
alter table partner_notifications add constraint partner_notifications_kind_check check (kind in ('name-address-changed', 'update-removed',
  'page-hidden', 'page-unhidden', 'invitation-request-declined', 'dispute-opened', 'dispute-more-evidence', 'dispute-access-moved',
  'dispute-owner-kept', 'transfer-declined', 'transfer-completed', 'access-granted', 'manager-removed', 'new-business-listed',
  'new-business-declined', 'booking-requested', 'booking-cancelled', 'booking-accepted'));

-- ---------------------------------------------------------------- helpers
-- Expire stale requests / suggestions (run on read; no cron).
create or replace function booking_expire() returns void
language sql volatile security definer set search_path = public as $$
  update bookings set status = 'expired', updated_at = now()
  where (status = 'requested' and (reply_deadline <= now() or slot_start <= now()))
     or (status = 'suggested' and suggested_start <= now() + make_interval(hours => coalesce(
          (select s.cutoff_hours from booking_settings s where s.establishment_id = bookings.establishment_id and s.offer_key = bookings.offer_key), 0)))
$$;
revoke execute on function booking_expire() from public, anon, authenticated;

-- Places already held at a class time: requested + confirmed at that time, plus suggestions pending for it.
create or replace function booking_taken(est text, okey text, at timestamptz, except_id uuid default null) returns integer
language sql stable security definer set search_path = public as $$
  select coalesce(sum(party_size), 0)::integer from bookings
  where establishment_id = est and offer_key = okey and id is distinct from except_id
    and ((status in ('requested', 'confirmed') and slot_start = at) or (status = 'suggested' and suggested_start = at))
$$;
revoke execute on function booking_taken(text, text, timestamptz, uuid) from public, anon, authenticated;

-- "tue-18:00" for a moment, in HCMC time (UTC+7, no daylight saving).
create or replace function booking_slot_of(at timestamptz) returns text
language sql stable set search_path = public as $$
  select lower(to_char(at at time zone 'Asia/Ho_Chi_Minh', 'dy')) || '-' || to_char(at at time zone 'Asia/Ho_Chi_Minh', 'HH24:MI')
$$;

create or replace function booking_new_code() returns text
language plpgsql volatile set search_path = public, extensions as $$
declare alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; b bytea; c text; i integer;
begin
  loop
    b := extensions.gen_random_bytes(5); c := 'KS-';
    for i in 0..4 loop c := c || substr(alphabet, (get_byte(b, i) % 32) + 1, 1); end loop;
    exit when not exists (select 1 from bookings where code = c);
  end loop;
  return c;
end $$;
revoke execute on function booking_new_code() from public, anon, authenticated;

-- Who may book here: anyone signed in for a real listing; for a sample only its own test team and K's staff.
create or replace function booking_can_book(est text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from restaurants r where r.id = est and (not r.is_sample or is_partner_of(est) or is_staff()))
$$;
revoke execute on function booking_can_book(text) from public, anon, authenticated;

create or replace function booking_row(b bookings, for_studio boolean) returns jsonb
language sql stable security definer set search_path = public as $$
  select (to_jsonb(b) - case when for_studio then 'customer_id' else '' end) || jsonb_build_object(
    'establishment_name', coalesce((select p.content->>'name' from partner_publications p where p.establishment_id = b.establishment_id), r.name),
    'establishment_address', coalesce((select p.content->>'address' from partner_publications p where p.establishment_id = b.establishment_id), r.address),
    'lat', r.lat, 'lon', r.lon,
    'is_sample', r.is_sample)
  from restaurants r where r.id = b.establishment_id
$$;
revoke execute on function booking_row(bookings, boolean) from public, anon, authenticated;

-- Booking ids arrive as text (API functions never take uuid arguments, KEX-01); a malformed id is just "not found".
create or replace function booking_id(t text) returns uuid
language plpgsql immutable set search_path = public as $$
begin return t::uuid; exception when others then return null; end $$;

-- ---------------------------------------------------------------- reads
-- Public booking facts of an establishment: every bookable published offer (trial / class with weekly times) with its
-- key and settings (defaults when the studio has not set any: off), plus places taken in the next 15 days.
create or replace function booking_offer_settings(est text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  perform booking_expire();
  if not exists (select 1 from restaurants r where r.id = est and (not r.is_sample or is_partner_of(est) or is_staff())) then
    return jsonb_build_object('offers', '[]'::jsonb, 'taken', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'offers', coalesce((select jsonb_agg(jsonb_build_object('offer_key', k.okey, 'title', k.o->>'title', 'kind', k.o->>'kind',
        'max_people', k.o->'max_people', 'has_times', jsonb_array_length(coalesce(k.o->'slots', '[]')) > 0,
        'mode', coalesce(s.mode, 'off'), 'spots', coalesce(s.spots, (k.o->>'max_people')::integer, 1),
        'free_cancel_hours', coalesce(s.free_cancel_hours, 12), 'reply_hours', coalesce(s.reply_hours, 12),
        'cutoff_hours', coalesce(s.cutoff_hours, 2), 'payment_mode', coalesce(s.payment_mode, 'at_studio')) order by k.n)
      from (select o, n, booking_offer_key(o->>'title') okey from partner_publications p, jsonb_array_elements(coalesce(p.content->'offers', '[]')) with ordinality x(o, n)
            where p.establishment_id = est and not p.hidden and coalesce(o->>'kind', '') in ('trial', 'class')) k
      left join booking_settings s on s.establishment_id = est and s.offer_key = k.okey), '[]'::jsonb),
    'taken', coalesce((select jsonb_agg(jsonb_build_object('offer_key', t.offer_key, 'slot_start', t.at, 'taken', t.n))
      from (select b.offer_key, coalesce(b.suggested_start, b.slot_start) as at, sum(b.party_size)::integer as n from bookings b
            where b.establishment_id = est and b.status in ('requested', 'confirmed', 'suggested')
              and coalesce(b.suggested_start, b.slot_start) between now() and now() + interval '15 days'
            group by 1, 2) t), '[]'::jsonb));
end $$;
revoke execute on function booking_offer_settings(text) from public;
grant execute on function booking_offer_settings(text) to anon, authenticated;

create or replace function my_bookings() returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  perform booking_expire();
  return coalesce((select jsonb_agg(booking_row(b, false) order by b.slot_start desc) from bookings b where b.customer_id = uid), '[]'::jsonb);
end $$;
revoke execute on function my_bookings() from public, anon;
grant execute on function my_bookings() to authenticated;

-- The studio's bookings (owners/managers; K's staff read-only), newest class first. Never the customer's account id.
create or replace function partner_bookings(est text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if not (is_partner_of(est) or is_staff()) then raise exception 'not_partner' using errcode = '42501'; end if;
  perform booking_expire();
  return coalesce((select jsonb_agg(booking_row(b, true) order by b.slot_start) from bookings b
                   where b.establishment_id = est and b.slot_start > now() - interval '30 days'), '[]'::jsonb);
end $$;
revoke execute on function partner_bookings(text) from public, anon;
grant execute on function partner_bookings(text) to authenticated;

-- Count badge: new requests waiting for an answer, per branch the caller manages.
create or replace function partner_booking_badges() returns table (establishment_id text, new_requests integer)
language plpgsql volatile security definer set search_path = public as $$
begin
  perform booking_expire();
  return query select a.establishment_id, (select count(*)::integer from bookings b where b.establishment_id = a.establishment_id and b.status = 'requested')
    from partner_access a where a.user_id = auth.uid() and a.revoked_at is null;
end $$;
revoke execute on function partner_booking_badges() from public, anon;
grant execute on function partner_booking_badges() to authenticated;

-- ---------------------------------------------------------------- writes: studio settings
create or replace function set_booking_settings(est text, okey text, settings jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  if booking_published_offer(est, okey) is null then raise exception 'booking_refused:offer_not_published' using errcode = 'P0001'; end if;
  if coalesce(settings->>'mode', 'off') = 'request' and jsonb_array_length(coalesce(booking_published_offer(est, okey)->'slots', '[]')) = 0 then
    raise exception 'booking_refused:offer_has_no_times' using errcode = 'P0001';
  end if;
  insert into booking_settings (establishment_id, offer_key, mode, spots, free_cancel_hours, reply_hours, cutoff_hours, payment_mode, updated_at, updated_by)
  values (est, okey, coalesce(settings->>'mode', 'off'), coalesce((settings->>'spots')::integer, 1), coalesce((settings->>'free_cancel_hours')::integer, 12),
          coalesce((settings->>'reply_hours')::integer, 12), coalesce((settings->>'cutoff_hours')::integer, 2), coalesce(settings->>'payment_mode', 'at_studio'), now(), uid)
  on conflict (establishment_id, offer_key) do update set mode = excluded.mode, spots = excluded.spots, free_cancel_hours = excluded.free_cancel_hours,
    reply_hours = excluded.reply_hours, cutoff_hours = excluded.cutoff_hours, payment_mode = excluded.payment_mode, updated_at = now(), updated_by = uid;
end $$;
revoke execute on function set_booking_settings(text, text, jsonb) from public, anon;
grant execute on function set_booking_settings(text, text, jsonb) to authenticated;

-- ---------------------------------------------------------------- writes: customer
create or replace function request_booking(est text, okey text, slot timestamptz, party integer default 1, first boolean default false,
                                           customer_note text default null, share boolean default false, phone text default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); o jsonb; s booking_settings; nm text; dl timestamptz; c text; bid uuid;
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
  if (select count(*) from bookings where customer_id = uid and status in ('requested', 'suggested')) >= 10 then
    raise exception 'booking_refused:too_many_open' using errcode = 'P0001';
  end if;
  if exists (select 1 from bookings where customer_id = uid and establishment_id = est and offer_key = okey and slot_start = slot and status in ('requested', 'suggested', 'confirmed')) then
    raise exception 'booking_refused:already_booked' using errcode = 'P0001';
  end if;
  perform pg_advisory_xact_lock(hashtext(est || '|' || okey || '|' || slot::text));
  if booking_taken(est, okey, slot) + party > s.spots then raise exception 'booking_refused:full' using errcode = 'P0001'; end if;
  nm := coalesce(nullif(btrim((select display_name from user_profiles where user_id = uid)), ''), 'Khách');
  dl := least(now() + make_interval(hours => s.reply_hours), slot - make_interval(hours => s.cutoff_hours));
  c := booking_new_code();
  insert into bookings (code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, first_time,
                        note, share_phone, customer_phone, payment_mode, price_vnd, price_unit, free_cancel_hours, reply_deadline)
  values (c, est, uid, left(nm, 80), okey, o->>'title', o->>'kind', slot, slot + make_interval(mins => coalesce((o->>'duration_min')::integer, 60)), party, coalesce(first, false),
          nullif(btrim(coalesce(customer_note, '')), ''), coalesce(share, false), case when share then btrim(phone) end, s.payment_mode,
          (o->>'price_vnd')::integer, o->>'unit', s.free_cancel_hours, dl)
  returning id into bid;
  perform partner_notify_all(est, 'booking-requested', jsonb_build_object('booking', bid, 'code', c));
  return jsonb_build_object('id', bid, 'code', c, 'reply_deadline', dl);
end $$;
revoke execute on function request_booking(text, text, timestamptz, integer, boolean, text, boolean, text) from public, anon;
grant execute on function request_booking(text, text, timestamptz, integer, boolean, text, boolean, text) to authenticated;

-- The customer accepts (→ confirmed at the new time) or turns down (→ cancelled_by_customer) the studio's suggestion.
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
  perform partner_notify_all(b.establishment_id, 'booking-accepted', jsonb_build_object('booking', b.id, 'code', b.code));
  return 'confirmed';
end $$;
revoke execute on function accept_suggestion(text, boolean) from public, anon;
grant execute on function accept_suggestion(text, boolean) to authenticated;

-- Cancel: the customer (requested / suggested / confirmed, before the class) or the studio (confirmed / suggested).
-- A customer cancelling a confirmed place inside the free-cancel window is recorded as late (the studio's own rule).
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
    if b.status not in ('requested', 'suggested', 'confirmed') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
    update bookings set status = 'cancelled_by_customer', updated_at = now(),
      late_cancel = (b.status = 'confirmed' and now() > b.slot_start - make_interval(hours => b.free_cancel_hours)) where id = b.id;
    if b.status = 'confirmed' then perform partner_notify_all(b.establishment_id, 'booking-cancelled', jsonb_build_object('booking', b.id, 'code', b.code)); end if;
    return 'cancelled_by_customer';
  end if;
  if b.status not in ('confirmed', 'suggested') then raise exception 'booking_refused:bad_transition' using errcode = 'P0001'; end if;
  update bookings set status = 'cancelled_by_studio', studio_message = coalesce(nullif(btrim(coalesce(message, '')), ''), studio_message), updated_at = now(), decided_at = now() where id = b.id;
  return 'cancelled_by_studio';
end $$;
revoke execute on function cancel_booking(text, text) from public, anon;
grant execute on function cancel_booking(text, text) to authenticated;

-- ---------------------------------------------------------------- writes: studio
-- Answer a new request: 'confirm' | 'suggest' (another time, with suggested start) | 'decline'. Optional message.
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

-- After the class has started (from 1 hour before): Attended / No-show. A no-show can still be corrected to
-- attended; attended is final. Attended stamps the customer's Passport (a 'visited' place, never on samples).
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

-- Internal helpers are never callable over the API.
revoke execute on function booking_offer_key(text) from public, anon, authenticated;
revoke execute on function booking_slot_of(timestamptz) from public, anon, authenticated;
