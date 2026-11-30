-- 0020 · Partner Portal foundation (D99). Business owners manage the public page of an existing listing.
--
-- Flows (mockup canvas "K's Experience Partner Portal mockups", Flows 1, 2, 4, 5):
--  * Flow 1 Join: an Admin-verified invitation grants access to one listing. A signed-in owner can ask for an
--    invitation for a K's-managed listing that has no owner yet (request_partner_invitation); Admin verifies the
--    person and sends the invitation. Listings that already have an owner go to Flow 5 (dispute) instead.
--  * Flow 2/4 Publish/edit: owners edit a private draft and publish it directly (no Admin approval). The published
--    content is an overlay on the researched listing, kept separate from K's data. Admin can afterwards remove the
--    latest update (restore the previous publication) or hide the overlay.
--  * Flow 4 transfer: an owner asks to hand the listing to someone else; Admin verifies the new owner and the
--    transfer completes when the new owner accepts the invitation.
--  * Flow 5 dispute: someone who says they own a listing that already has an owner sends evidence; Admin decides.
--
-- Security model (RLS is the boundary, D73): partners never write tables directly. Every change goes through a
-- caller-bound SECURITY DEFINER function that checks the caller's active partner_access row. Staff powers use
-- is_staff()/is_admin(). Invitation tokens are stored only as SHA-256 hashes. Emails are not sent from here:
-- partner_notifications is an in-app outbox (an email provider is a paid service and needs PO approval).
-- Phone (SMS) verification is required only when partner_settings.require_phone_verification is on; it stays off
-- until the PO approves an SMS provider (rule 8). New-business creation and K's Partner (KYB + plan) are phase 2.
set search_path = public, extensions;
create extension if not exists pgcrypto with schema extensions;  -- digest() / gen_random_bytes(); already on in Supabase

-- ---------------------------------------------------------------- settings
create table if not exists partner_settings (
  id boolean primary key default true check (id),
  require_phone_verification boolean not null default false,
  invitation_days integer not null default 7 check (invitation_days between 1 and 30)
);
insert into partner_settings (id) values (true) on conflict do nothing;
alter table partner_settings enable row level security;
drop policy if exists "anyone reads partner settings" on partner_settings;
drop policy if exists "admin edits partner settings" on partner_settings;
create policy "anyone reads partner settings" on partner_settings for select using (true);
create policy "admin edits partner settings" on partner_settings for update using ((select is_admin())) with check ((select is_admin()));

-- ---------------------------------------------------------------- access
create table if not exists partner_access (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  source text not null check (source in ('invitation', 'dispute', 'transfer')),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_reason text check (revoked_reason is null or char_length(revoked_reason) <= 500)
);
create unique index if not exists partner_access_active_idx on partner_access (establishment_id, user_id) where revoked_at is null;
create index if not exists partner_access_user_idx on partner_access (user_id) where revoked_at is null;
alter table partner_access enable row level security;
drop policy if exists "own access or staff read" on partner_access;
create policy "own access or staff read" on partner_access for select using (user_id = (select auth.uid()) or (select is_staff()));
-- No insert/update/delete policies: access changes only through the functions below.

create or replace function is_partner_of(est text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from partner_access a where a.establishment_id = est and a.user_id = auth.uid() and a.revoked_at is null)
$$;
revoke execute on function is_partner_of(text) from public;
grant execute on function is_partner_of(text) to anon, authenticated;

create or replace function listing_has_owner(est text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from partner_access a where a.establishment_id = est and a.revoked_at is null)
$$;
revoke execute on function listing_has_owner(text) from public;
grant execute on function listing_has_owner(text) to anon, authenticated;

-- Contact verified = the caller's account email is confirmed, and (when the setting is on) the phone too.
create or replace function my_contact_status() returns jsonb
language sql stable security definer set search_path = public, auth as $$
  select jsonb_build_object(
    'email_confirmed', coalesce((select u.email_confirmed_at is not null from auth.users u where u.id = auth.uid()), false),
    'phone_confirmed', coalesce((select u.phone_confirmed_at is not null from auth.users u where u.id = auth.uid()), false),
    'phone_required', (select require_phone_verification from partner_settings),
    'verified', coalesce((select u.email_confirmed_at is not null
                          and (u.phone_confirmed_at is not null or not (select require_phone_verification from partner_settings))
                          from auth.users u where u.id = auth.uid()), false))
$$;
revoke execute on function my_contact_status() from public, anon;
grant execute on function my_contact_status() to authenticated;

create or replace function partner_require_contact() returns uuid
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated' using errcode = '28000'; end if;
  if not (my_contact_status()->>'verified')::boolean then raise exception 'partner_refused:contact_not_verified' using errcode = 'P0001'; end if;
  return uid;
end $$;
revoke execute on function partner_require_contact() from public, anon, authenticated;

-- ---------------------------------------------------------------- notifications (in-app outbox)
create table if not exists partner_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users on delete cascade,
  establishment_id text references restaurants(id) on delete cascade,
  kind text not null check (kind in ('name-address-changed', 'update-removed', 'page-hidden', 'page-unhidden',
    'invitation-request-declined', 'dispute-opened', 'dispute-more-evidence', 'dispute-access-moved', 'dispute-owner-kept',
    'transfer-declined', 'transfer-completed', 'access-granted')),
  payload jsonb not null default '{}',
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists partner_notifications_recipient_idx on partner_notifications (recipient_id, created_at desc);
alter table partner_notifications enable row level security;
drop policy if exists "recipient or staff read notifications" on partner_notifications;
drop policy if exists "recipient marks read" on partner_notifications;
create policy "recipient or staff read notifications" on partner_notifications for select using (recipient_id = (select auth.uid()) or (select is_staff()));
create policy "recipient marks read" on partner_notifications for update using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));
create or replace function partner_notification_before_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (new.id, new.recipient_id, new.establishment_id, new.kind, new.payload, new.created_at)
     is distinct from (old.id, old.recipient_id, old.establishment_id, old.kind, old.payload, old.created_at) then
    raise exception 'notification_immutable' using errcode = '42501';
  end if;
  return new;
end $$;
revoke execute on function partner_notification_before_update() from public, anon, authenticated;
drop trigger if exists partner_notifications_before_update on partner_notifications;
create trigger partner_notifications_before_update before update on partner_notifications for each row execute function partner_notification_before_update();

create or replace function partner_notify(est text, recipient uuid, k text, body jsonb) returns void
language sql security definer set search_path = public as $$
  insert into partner_notifications (recipient_id, establishment_id, kind, payload) values (recipient, est, k, coalesce(body, '{}'))
$$;
revoke execute on function partner_notify(text, uuid, text, jsonb) from public, anon, authenticated;

create or replace function partner_notify_all(est text, k text, body jsonb) returns void
language sql security definer set search_path = public as $$
  insert into partner_notifications (recipient_id, establishment_id, kind, payload)
  select a.user_id, est, k, coalesce(body, '{}') from partner_access a where a.establishment_id = est and a.revoked_at is null
$$;
revoke execute on function partner_notify_all(text, text, jsonb) from public, anon, authenticated;

-- Generic audit for the partner tables (row key = id or establishment id).
create or replace function audit_partner_row() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into content_audit (table_name, row_key, action, changed_by, old_row, new_row)
  values (tg_table_name, coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id', to_jsonb(new)->>'establishment_id', to_jsonb(old)->>'establishment_id'),
          tg_op, auth.uid(), case when tg_op <> 'INSERT' then to_jsonb(old) end, case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return coalesce(new, old);
end $$;
revoke execute on function audit_partner_row() from public, anon, authenticated;
drop trigger if exists audit_partner_access on partner_access;
create trigger audit_partner_access after insert or update or delete on partner_access for each row execute function audit_partner_row();

-- ---------------------------------------------------------------- invitations (Flow 1 steps 0, 8–11; transfer T4–T5)
create table if not exists partner_invitations (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete cascade,
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  role text not null default 'owner' check (role in ('owner', 'manager')),
  token_hash text not null unique check (char_length(token_hash) = 64),
  verification_note text not null check (char_length(btrim(verification_note)) between 5 and 1000),
  request_id uuid,
  transfer_id uuid,
  created_by uuid not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  accepted_by uuid,
  revoked_at timestamptz
);
create index if not exists partner_invitations_est_idx on partner_invitations (establishment_id, created_at desc);
alter table partner_invitations enable row level security;
drop policy if exists "staff read invitations" on partner_invitations;
create policy "staff read invitations" on partner_invitations for select using ((select is_staff()));
drop trigger if exists audit_partner_invitations on partner_invitations;
create trigger audit_partner_invitations after insert or update or delete on partner_invitations for each row execute function audit_partner_row();

create table if not exists partner_invitation_requests (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete cascade,
  requester_id uuid not null references auth.users on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  status text not null default 'new' check (status in ('new', 'invited', 'declined', 'cancelled')),
  decline_reason text check (decline_reason is null or char_length(decline_reason) <= 1000),
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists partner_requests_open_idx on partner_invitation_requests (establishment_id, requester_id) where status = 'new';
alter table partner_invitation_requests enable row level security;
drop policy if exists "requester or staff read requests" on partner_invitation_requests;
create policy "requester or staff read requests" on partner_invitation_requests for select using (requester_id = (select auth.uid()) or (select is_staff()));
drop trigger if exists audit_partner_requests on partner_invitation_requests;
create trigger audit_partner_requests after insert or update on partner_invitation_requests for each row execute function audit_partner_row();

-- Owner side: ask K's for an invitation (Flow 1 steps 7 → 11). Only for listings without an owner.
create or replace function request_partner_invitation(est text, req_role text default 'owner') returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := partner_require_contact(); rid uuid; n integer;
begin
  if not exists (select 1 from restaurants r where r.id = est and not r.is_sample) then raise exception 'partner_refused:unknown_listing' using errcode = 'P0001'; end if;
  if req_role not in ('owner', 'manager') then raise exception 'partner_refused:bad_role' using errcode = 'P0001'; end if;
  if listing_has_owner(est) then raise exception 'partner_refused:listing_has_owner' using errcode = 'P0001'; end if;
  select count(*) into n from partner_invitation_requests where requester_id = uid and status = 'new';
  if n >= 5 then raise exception 'partner_refused:too_many_requests' using errcode = 'P0001'; end if;
  select id into rid from partner_invitation_requests where establishment_id = est and requester_id = uid and status = 'new';
  if rid is not null then return rid; end if;
  insert into partner_invitation_requests (establishment_id, requester_id, role) values (est, uid, req_role) returning id into rid;
  return rid;
end $$;
revoke execute on function request_partner_invitation(text, text) from public, anon;
grant execute on function request_partner_invitation(text, text) to authenticated;

create or replace function decline_partner_invitation_request(req text, reason text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare r partner_invitation_requests;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  update partner_invitation_requests set status = 'declined', decline_reason = btrim(reason), decided_by = auth.uid(), decided_at = now()
    where id = req::uuid and status = 'new' returning * into r;
  if r.id is null then raise exception 'partner_refused:request_not_open' using errcode = 'P0001'; end if;
  perform partner_notify(r.establishment_id, r.requester_id, 'invitation-request-declined', jsonb_build_object('reason', btrim(reason)));
end $$;
revoke execute on function decline_partner_invitation_request(text, text) from public, anon;
grant execute on function decline_partner_invitation_request(text, text) to authenticated;

-- Admin side: create an invitation (A2 → A3). Returns the plain token exactly once.
create or replace function create_partner_invitation(est text, invite_email text, note text, inv_role text default 'owner',
                                                     from_request text default null, from_transfer text default null) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare tok text; days integer;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if not exists (select 1 from restaurants r where r.id = est and not r.is_sample) then raise exception 'partner_refused:unknown_listing' using errcode = 'P0001'; end if;
  if from_transfer is null and listing_has_owner(est) and inv_role = 'owner' then raise exception 'partner_refused:listing_has_owner' using errcode = 'P0001'; end if;
  select invitation_days into days from partner_settings;
  tok := encode(gen_random_bytes(24), 'hex');
  insert into partner_invitations (establishment_id, email, role, token_hash, verification_note, request_id, transfer_id, created_by, expires_at)
  values (est, lower(btrim(invite_email)), inv_role, encode(digest(tok, 'sha256'), 'hex'), btrim(note), from_request::uuid, from_transfer::uuid, auth.uid(), now() + make_interval(days => days));
  if from_request is not null then
    update partner_invitation_requests set status = 'invited', decided_by = auth.uid(), decided_at = now() where id = from_request::uuid and status = 'new';
  end if;
  return tok;
end $$;
revoke execute on function create_partner_invitation(text, text, text, text, text, text) from public, anon;
grant execute on function create_partner_invitation(text, text, text, text, text, text) to authenticated;

create or replace function revoke_partner_invitation(inv text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  update partner_invitations set revoked_at = now() where id = inv::uuid and accepted_at is null and revoked_at is null;
end $$;
revoke execute on function revoke_partner_invitation(text) from public, anon;
grant execute on function revoke_partner_invitation(text) to authenticated;

-- Invite screen (P1): what is this link for? Never reveals the full email to someone else.
create or replace function peek_partner_invitation(token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions, auth as $$
declare i partner_invitations; nm text; me text;
begin
  select * into i from partner_invitations where token_hash = encode(digest(coalesce(token, ''), 'sha256'), 'hex');
  if i.id is null then return jsonb_build_object('status', 'invalid'); end if;
  select name into nm from restaurants where id = i.establishment_id;
  select lower(email) into me from auth.users where id = auth.uid();
  return jsonb_build_object(
    'status', case when i.revoked_at is not null then 'revoked' when i.accepted_at is not null then 'used'
                   when i.expires_at < now() then 'expired' else 'valid' end,
    'establishment_id', i.establishment_id, 'establishment_name', nm, 'role', i.role, 'expires_at', i.expires_at,
    'email_matches', me is not null and me = i.email,
    'email_hint', regexp_replace(i.email, '^(.).*(@.*)$', '\1•••\2'));
end $$;
revoke execute on function peek_partner_invitation(text) from public;
grant execute on function peek_partner_invitation(text) to anon, authenticated;

-- Accept (Flow 1 steps 9–10; transfer T5). The signed-in, contact-verified account must own the invited email.
create or replace function accept_partner_invitation(token text) returns text
language plpgsql volatile security definer set search_path = public, extensions, auth as $$
declare uid uuid := partner_require_contact(); i partner_invitations; me text; t record;
begin
  select * into i from partner_invitations where token_hash = encode(digest(coalesce(token, ''), 'sha256'), 'hex') for update;
  if i.id is null then raise exception 'partner_refused:invalid_invitation' using errcode = 'P0001'; end if;
  if i.revoked_at is not null or i.accepted_at is not null or i.expires_at < now() then raise exception 'partner_refused:invitation_not_valid' using errcode = 'P0001'; end if;
  select lower(email) into me from auth.users where id = uid;
  if me is distinct from i.email then raise exception 'partner_refused:email_mismatch' using errcode = 'P0001'; end if;
  update partner_invitations set accepted_at = now(), accepted_by = uid where id = i.id;
  if i.transfer_id is not null then
    select * into t from partner_transfers where id = i.transfer_id;
    update partner_access set revoked_at = now(), revoked_reason = 'transferred' where establishment_id = i.establishment_id and user_id = t.from_user and revoked_at is null;
    update partner_transfers set status = 'completed', completed_at = now() where id = i.transfer_id;
    perform partner_notify(i.establishment_id, t.from_user, 'transfer-completed', '{}');
  end if;
  if not exists (select 1 from partner_access where establishment_id = i.establishment_id and user_id = uid and revoked_at is null) then
    insert into partner_access (establishment_id, user_id, role, source)
    values (i.establishment_id, uid, i.role, case when i.transfer_id is not null then 'transfer' else 'invitation' end);
  end if;
  return i.establishment_id;
end $$;
revoke execute on function accept_partner_invitation(text) from public, anon;
grant execute on function accept_partner_invitation(text) to authenticated;

-- ---------------------------------------------------------------- page content (Flows 2 and 4)
-- Content shape (validated below): name, address, lat, lon, phone, website, booking_url, description,
-- hours {mon..sun: [["06:30","20:30"], ...]}, offers [{kind, title, price_vnd, unit, schedule, booking_url, note}].
create or replace function partner_content_valid(c jsonb) returns boolean
language sql immutable set search_path = public as $$
  select jsonb_typeof(c) = 'object'
    and pg_column_size(c) <= 32768
    and not exists (select 1 from jsonb_object_keys(c) k where k not in ('name','address','lat','lon','phone','website','booking_url','description','hours','offers'))
    and (c->'name' is null or (jsonb_typeof(c->'name') = 'string' and char_length(btrim(c->>'name')) between 2 and 120))
    and (c->'address' is null or (jsonb_typeof(c->'address') = 'string' and char_length(btrim(c->>'address')) between 5 and 300))
    and ((c->'lat' is null and c->'lon' is null) or (jsonb_typeof(c->'lat') = 'number' and jsonb_typeof(c->'lon') = 'number'))
    and (c->'phone' is null or (jsonb_typeof(c->'phone') = 'string' and c->>'phone' ~ '^\+?[0-9 .-]{8,20}$'))
    and (c->'website' is null or (jsonb_typeof(c->'website') = 'string' and c->>'website' ~* '^https?://[^\s]+$' and char_length(c->>'website') <= 500))
    and (c->'booking_url' is null or (jsonb_typeof(c->'booking_url') = 'string' and c->>'booking_url' ~* '^https?://[^\s]+$' and char_length(c->>'booking_url') <= 500))
    and (c->'description' is null or (jsonb_typeof(c->'description') = 'string' and char_length(c->>'description') <= 2000))
    and (c->'hours' is null or jsonb_typeof(c->'hours') = 'object')
    and (c->'offers' is null or (jsonb_typeof(c->'offers') = 'array' and jsonb_array_length(c->'offers') <= 50))
$$;

create table if not exists partner_drafts (
  establishment_id text primary key references restaurants(id) on delete cascade,
  content jsonb not null default '{}' check (partner_content_valid(content)),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table partner_drafts enable row level security;
drop policy if exists "partners read draft" on partner_drafts;
drop policy if exists "partners write draft" on partner_drafts;
drop policy if exists "partners update draft" on partner_drafts;
create policy "partners read draft" on partner_drafts for select using ((select is_partner_of(establishment_id)) or (select is_staff()));
create policy "partners write draft" on partner_drafts for insert to authenticated with check ((select is_partner_of(establishment_id)));
create policy "partners update draft" on partner_drafts for update to authenticated using ((select is_partner_of(establishment_id))) with check ((select is_partner_of(establishment_id)));
create or replace function partner_draft_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
revoke execute on function partner_draft_stamp() from public, anon, authenticated;
drop trigger if exists partner_drafts_stamp on partner_drafts;
create trigger partner_drafts_stamp before insert or update on partner_drafts for each row execute function partner_draft_stamp();

-- Published overlay: public unless hidden by Admin. Who published is kept in the (non-public) history.
create table if not exists partner_publications (
  establishment_id text primary key references restaurants(id) on delete cascade,
  content jsonb not null check (partner_content_valid(content)),
  published_at timestamptz not null default now(),
  hidden boolean not null default false
);
alter table partner_publications enable row level security;
drop policy if exists "public reads visible publications" on partner_publications;
create policy "public reads visible publications" on partner_publications for select using (
  not hidden or (select is_partner_of(establishment_id)) or (select is_staff()));

create table if not exists partner_publication_history (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete cascade,
  action text not null check (action in ('publish', 'remove-update', 'hide', 'unhide')),
  content jsonb,
  actor uuid,
  reason text check (reason is null or char_length(reason) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists partner_history_est_idx on partner_publication_history (establishment_id, created_at desc);
alter table partner_publication_history enable row level security;
drop policy if exists "partners or staff read history" on partner_publication_history;
create policy "partners or staff read history" on partner_publication_history for select using ((select is_partner_of(establishment_id)) or (select is_staff()));

-- Page complete for its business type (Flow 2 step 7 / Flow 4 step 6). Returns the missing items (empty = ready).
create or replace function partner_page_missing(est text, c jsonb) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare r restaurants; missing text[] := '{}'; sport boolean; o jsonb;
begin
  select * into r from restaurants where id = est;
  if coalesce(nullif(btrim(c->>'address'), ''), r.address) is null then missing := missing || 'address'; end if;
  if coalesce(c->'hours', r.opening_hours) is null or coalesce(c->'hours', r.opening_hours) = '{}'::jsonb then missing := missing || 'hours'; end if;
  sport := exists (select 1 from establishment_experiences e where e.establishment_id = est and e.experience_id = 'sport');
  if sport and c->'offers' is not null then
    for o in select * from jsonb_array_elements(c->'offers') loop
      if coalesce(o->>'kind', '') in ('trial', 'class', 'package') then
        if nullif(btrim(coalesce(o->>'schedule', '')), '') is null then missing := missing || 'offer_schedule'; end if;
        if nullif(btrim(coalesce(o->>'booking_url', c->>'booking_url', '')), '') is null then missing := missing || 'offer_booking'; end if;
      end if;
    end loop;
  end if;
  return (select coalesce(array_agg(distinct m), '{}') from unnest(missing) m);
end $$;
revoke execute on function partner_page_missing(text, jsonb) from public, anon;
grant execute on function partner_page_missing(text, jsonb) to authenticated;

-- Publish the caller's draft (Flow 2 step 9 / Flow 4 step 10). No Admin approval.
create or replace function publish_partner_page(est text) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare uid uuid := partner_require_contact(); d jsonb; prev jsonb; r restaurants; miss text[]; changed boolean; pt extensions.geography;
begin
  if not is_partner_of(est) then raise exception 'not_partner' using errcode = '42501'; end if;
  select content into d from partner_drafts where establishment_id = est;
  if d is null then raise exception 'partner_refused:no_draft' using errcode = 'P0001'; end if;
  miss := partner_page_missing(est, d);
  if array_length(miss, 1) > 0 then raise exception 'partner_refused:page_incomplete:%', array_to_string(miss, ',') using errcode = 'P0001'; end if;
  if d->'lat' is not null then
    pt := extensions.st_setsrid(extensions.st_makepoint((d->>'lon')::double precision, (d->>'lat')::double precision), 4326)::extensions.geography;
    if not exists (select 1 from service_areas s where s.id = 'ho-chi-minh' and extensions.st_covers(s.boundary, pt)) then
      raise exception 'partner_refused:outside_hcmc' using errcode = 'P0001';
    end if;
  end if;
  select * into r from restaurants where id = est;
  select content into prev from partner_publications where establishment_id = est;
  changed := coalesce(d->>'name', r.name) is distinct from coalesce(prev->>'name', r.name)
          or coalesce(d->>'address', r.address) is distinct from coalesce(prev->>'address', r.address)
          or (d->'lat') is distinct from (prev->'lat') or (d->'lon') is distinct from (prev->'lon');
  insert into partner_publications (establishment_id, content, published_at, hidden) values (est, d, now(), false)
  on conflict (establishment_id) do update set content = excluded.content, published_at = now();
  insert into partner_publication_history (establishment_id, action, content, actor) values (est, 'publish', d, uid);
  if changed then
    perform partner_notify_all(est, 'name-address-changed', jsonb_build_object(
      'before', jsonb_build_object('name', coalesce(prev->>'name', r.name), 'address', coalesce(prev->>'address', r.address)),
      'after', jsonb_build_object('name', coalesce(d->>'name', r.name), 'address', coalesce(d->>'address', r.address)),
      'by', uid));
  end if;
  return jsonb_build_object('published_at', now(), 'name_or_address_changed', changed);
end $$;
revoke execute on function publish_partner_page(text) from public, anon;
grant execute on function publish_partner_page(text) to authenticated;

-- Admin (Flow 4 steps 15–18): remove the latest update (restore the previous publication) or hide/unhide.
create or replace function remove_partner_update(est text, reason text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare prev jsonb;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  select content into prev from partner_publication_history where establishment_id = est and action = 'publish'
    order by created_at desc offset 1 limit 1;
  if prev is null then delete from partner_publications where establishment_id = est;
  else update partner_publications set content = prev, published_at = now() where establishment_id = est; end if;
  insert into partner_publication_history (establishment_id, action, content, actor, reason) values (est, 'remove-update', prev, auth.uid(), btrim(reason));
  perform partner_notify_all(est, 'update-removed', jsonb_build_object('reason', btrim(reason)));
end $$;
revoke execute on function remove_partner_update(text, text) from public, anon;
grant execute on function remove_partner_update(text, text) to authenticated;

create or replace function set_partner_page_hidden(est text, hide boolean, reason text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if hide and char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  update partner_publications set hidden = hide where establishment_id = est;
  if not found then raise exception 'partner_refused:nothing_published' using errcode = 'P0001'; end if;
  insert into partner_publication_history (establishment_id, action, actor, reason) values (est, case when hide then 'hide' else 'unhide' end, auth.uid(), nullif(btrim(coalesce(reason, '')), ''));
  perform partner_notify_all(est, case when hide then 'page-hidden' else 'page-unhidden' end, jsonb_build_object('reason', btrim(coalesce(reason, ''))));
end $$;
revoke execute on function set_partner_page_hidden(text, boolean, text) from public, anon;
grant execute on function set_partner_page_hidden(text, boolean, text) to authenticated;

-- ---------------------------------------------------------------- ownership transfer (Flow 4 T1–T6)
create table if not exists partner_transfers (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete cascade,
  from_user uuid not null references auth.users on delete cascade,
  new_owner_email text not null check (char_length(new_owner_email) <= 254 and new_owner_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  reason text check (reason is null or char_length(reason) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'invited', 'declined', 'cancelled', 'completed')),
  decision_reason text check (decision_reason is null or char_length(decision_reason) <= 1000),
  decided_by uuid,
  decided_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists partner_transfers_open_idx on partner_transfers (establishment_id) where status in ('pending', 'invited');
alter table partner_transfers enable row level security;
drop policy if exists "requester partners or staff read transfers" on partner_transfers;
create policy "requester partners or staff read transfers" on partner_transfers for select using (
  from_user = (select auth.uid()) or (select is_partner_of(establishment_id)) or (select is_staff()));
drop trigger if exists audit_partner_transfers on partner_transfers;
create trigger audit_partner_transfers after insert or update on partner_transfers for each row execute function audit_partner_row();

create or replace function request_partner_transfer(est text, new_email text, why text) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := partner_require_contact(); tid uuid;
begin
  if not exists (select 1 from partner_access where establishment_id = est and user_id = uid and role = 'owner' and revoked_at is null) then
    raise exception 'not_owner' using errcode = '42501';
  end if;
  insert into partner_transfers (establishment_id, from_user, new_owner_email, reason)
  values (est, uid, lower(btrim(new_email)), nullif(btrim(coalesce(why, '')), '')) returning id into tid;
  return tid;
exception when unique_violation then raise exception 'partner_refused:transfer_already_open' using errcode = 'P0001';
end $$;
revoke execute on function request_partner_transfer(text, text, text) from public, anon;
grant execute on function request_partner_transfer(text, text, text) to authenticated;

create or replace function cancel_partner_transfer(tid text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update partner_transfers set status = 'cancelled' where id = tid::uuid and from_user = auth.uid() and status = 'pending';
  if not found then raise exception 'partner_refused:transfer_not_pending' using errcode = 'P0001'; end if;
end $$;
revoke execute on function cancel_partner_transfer(text) from public, anon;
grant execute on function cancel_partner_transfer(text) to authenticated;

-- Admin decision (T3): approve → returns the invitation token for the new owner (T4); decline → reason to the owner (T6).
create or replace function decide_partner_transfer(tid text, approve boolean, note text) returns text
language plpgsql volatile security definer set search_path = public as $$
declare t partner_transfers; tok text;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(note, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  select * into t from partner_transfers where id = tid::uuid and status = 'pending' for update;
  if t.id is null then raise exception 'partner_refused:transfer_not_pending' using errcode = 'P0001'; end if;
  if approve then
    tok := create_partner_invitation(t.establishment_id, t.new_owner_email, note, 'owner', null, tid);
    update partner_transfers set status = 'invited', decided_by = auth.uid(), decided_at = now() where id = t.id;
    return tok;
  end if;
  update partner_transfers set status = 'declined', decision_reason = btrim(note), decided_by = auth.uid(), decided_at = now() where id = t.id;
  perform partner_notify(t.establishment_id, t.from_user, 'transfer-declined', jsonb_build_object('reason', btrim(note)));
  return null;
end $$;
revoke execute on function decide_partner_transfer(text, boolean, text) from public, anon;
grant execute on function decide_partner_transfer(text, boolean, text) to authenticated;

-- ---------------------------------------------------------------- ownership disputes (Flow 5)
create table if not exists partner_disputes (
  id uuid primary key default gen_random_uuid(),
  establishment_id text not null references restaurants(id) on delete cascade,
  claimant_id uuid not null references auth.users on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  evidence text not null check (char_length(btrim(evidence)) between 10 and 2000),
  status text not null default 'open' check (status in ('open', 'more-evidence', 'claimant', 'current-owner')),
  decision_reason text check (decision_reason is null or char_length(decision_reason) <= 1000),
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists partner_disputes_open_idx on partner_disputes (establishment_id, claimant_id) where status in ('open', 'more-evidence');
alter table partner_disputes enable row level security;
drop policy if exists "claimant or staff read disputes" on partner_disputes;
create policy "claimant or staff read disputes" on partner_disputes for select using (claimant_id = (select auth.uid()) or (select is_staff()));
drop trigger if exists audit_partner_disputes on partner_disputes;
create trigger audit_partner_disputes after insert or update on partner_disputes for each row execute function audit_partner_row();

create or replace function open_partner_dispute(est text, claim_role text, evidence_text text) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := partner_require_contact(); did uuid;
begin
  if not listing_has_owner(est) then raise exception 'partner_refused:listing_has_no_owner' using errcode = 'P0001'; end if;
  if is_partner_of(est) then raise exception 'partner_refused:already_partner' using errcode = 'P0001'; end if;
  insert into partner_disputes (establishment_id, claimant_id, role, evidence) values (est, uid, coalesce(claim_role, 'owner'), btrim(evidence_text)) returning id into did;
  perform partner_notify_all(est, 'dispute-opened', '{}');
  return did;
exception when unique_violation then raise exception 'partner_refused:dispute_already_open' using errcode = 'P0001';
end $$;
revoke execute on function open_partner_dispute(text, text, text) from public, anon;
grant execute on function open_partner_dispute(text, text, text) to authenticated;

create or replace function add_partner_dispute_evidence(did text, evidence_text text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update partner_disputes set evidence = btrim(evidence || E'\n---\n' || btrim(evidence_text)), status = 'open'
    where id = did::uuid and claimant_id = auth.uid() and status = 'more-evidence' and char_length(btrim(evidence_text)) >= 10;
  if not found then raise exception 'partner_refused:evidence_not_requested' using errcode = 'P0001'; end if;
end $$;
revoke execute on function add_partner_dispute_evidence(text, text) from public, anon;
grant execute on function add_partner_dispute_evidence(text, text) to authenticated;

create or replace function decide_partner_dispute(did text, outcome text, reason text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare d partner_disputes;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if outcome not in ('claimant', 'more-evidence', 'current-owner') then raise exception 'partner_refused:bad_outcome' using errcode = 'P0001'; end if;
  if char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  select * into d from partner_disputes where id = did::uuid and status = 'open' for update;
  if d.id is null then raise exception 'partner_refused:dispute_not_open' using errcode = 'P0001'; end if;
  update partner_disputes set status = outcome, decision_reason = btrim(reason), decided_by = auth.uid(), decided_at = now() where id = d.id;
  if outcome = 'claimant' then
    perform partner_notify_all(d.establishment_id, 'dispute-access-moved', jsonb_build_object('reason', btrim(reason)));
    update partner_access set revoked_at = now(), revoked_reason = 'dispute' where establishment_id = d.establishment_id and revoked_at is null;
    insert into partner_access (establishment_id, user_id, role, source) values (d.establishment_id, d.claimant_id, d.role, 'dispute');
    perform partner_notify(d.establishment_id, d.claimant_id, 'access-granted', jsonb_build_object('reason', btrim(reason)));
  elsif outcome = 'more-evidence' then
    perform partner_notify(d.establishment_id, d.claimant_id, 'dispute-more-evidence', jsonb_build_object('reason', btrim(reason)));
  else
    perform partner_notify(d.establishment_id, d.claimant_id, 'dispute-owner-kept', jsonb_build_object('reason', btrim(reason)));
  end if;
end $$;
revoke execute on function decide_partner_dispute(text, text, text) from public, anon;
grant execute on function decide_partner_dispute(text, text, text) to authenticated;

-- Partner-facing listing of their branches with names (the restaurants table is public anyway).
create or replace function my_partner_listings() returns table (establishment_id text, name text, address text, role text, has_draft boolean, published_at timestamptz, hidden boolean, experiences text[])
language sql stable security definer set search_path = public as $$
  select a.establishment_id, r.name, r.address, a.role,
         exists (select 1 from partner_drafts d where d.establishment_id = a.establishment_id),
         p.published_at, coalesce(p.hidden, false),
         coalesce((select array_agg(e.experience_id order by e.experience_id) from establishment_experiences e where e.establishment_id = a.establishment_id), '{}')
  from partner_access a join restaurants r on r.id = a.establishment_id
  left join partner_publications p on p.establishment_id = a.establishment_id
  where a.user_id = auth.uid() and a.revoked_at is null
  order by r.name
$$;
revoke execute on function my_partner_listings() from public, anon;
grant execute on function my_partner_listings() to authenticated;

-- Admin: emails of partners/requesters for the queues (auth.users is not readable by the API roles).
create or replace function staff_user_emails(ids uuid[]) returns table (id uuid, email text)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  return query select u.id, u.email::text from auth.users u where u.id = any(ids);
end $$;
revoke execute on function staff_user_emails(uuid[]) from public, anon;
grant execute on function staff_user_emails(uuid[]) to authenticated;

-- Direct table grants: reads go through RLS; writes only where a policy exists (drafts, notification read flag).
grant select on partner_settings, partner_publications to anon;
grant select on partner_settings, partner_access, partner_invitations, partner_invitation_requests, partner_drafts,
  partner_publications, partner_publication_history, partner_transfers, partner_disputes, partner_notifications to authenticated;
grant insert, update on partner_drafts to authenticated;
grant update on partner_notifications, partner_settings to authenticated;
revoke insert, update, delete on partner_access, partner_invitations, partner_invitation_requests, partner_publications,
  partner_publication_history, partner_transfers, partner_disputes from anon, authenticated;
revoke insert, delete on partner_notifications, partner_settings from anon, authenticated;
revoke delete on partner_drafts from anon, authenticated;
