-- 0026 · "My business isn't listed" (S6-04, audit 30 Nov §3): the second merchant onboarding route.
--
-- A signed-in, contact-verified person who cannot find their business submits it: the business (name, address, area,
-- experience, optional Google Maps link and public phone) and how K's can reach them (same contact fields as the D100
-- invitation request). The database records which existing listings look like the same place (possible duplicates)
-- so Admin never creates a second copy. K's Admin then calls back, ticks the same checks as D100, and either
--   • links the submission to a listing — an existing one (it was a duplicate) or one Admin has just added through the
--     admin hub with its own evidence (D112) — which creates the owner's single-use invitation (0020), or
--   • declines it with a reason the person sees.
-- Accepting the invitation makes them the branch's verified owner ("Verified business"): they publish routine updates
-- directly (D99). K's Partner (KYB + paid plan) stays a separate, optional step. Nothing here creates a listing: a
-- submission is the owner's claim, not researched data (AGENTS.md rule 1); a listing is added by K's.
set search_path = public, extensions;

alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
alter table partner_notifications add constraint partner_notifications_kind_check check (kind in ('name-address-changed', 'update-removed',
  'page-hidden', 'page-unhidden', 'invitation-request-declined', 'dispute-opened', 'dispute-more-evidence', 'dispute-access-moved',
  'dispute-owner-kept', 'transfer-declined', 'transfer-completed', 'access-granted', 'manager-removed',
  'new-business-listed', 'new-business-declined'));

create table if not exists partner_business_submissions (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'manager')),
  status text not null default 'new' check (status in ('new', 'listed', 'declined', 'cancelled')),
  -- the business, as the person describes it
  business_name text not null check (char_length(business_name) between 2 and 160),
  address text not null check (char_length(address) between 5 and 300),
  area text check (area is null or char_length(area) <= 80),
  experience_id text not null default 'food' references experience_modules(id),
  maps_link text check (maps_link is null or (char_length(maps_link) <= 500 and maps_link ~ '^https://')),
  business_phone text check (business_phone is null or business_phone ~ '^\+?[0-9][0-9 .()-]{7,19}$'),
  -- how K's reaches them (D100 fields)
  full_name text not null check (char_length(full_name) between 2 and 120),
  contact_phone text not null check (contact_phone ~ '^\+?[0-9][0-9 .()-]{7,19}$'),
  contact_email text check (contact_email is null or (char_length(contact_email) <= 254 and contact_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  call_time text check (call_time is null or char_length(call_time) <= 120),
  mst text check (mst is null or mst ~ '^[0-9]{10}(-[0-9]{3})?$'),
  licence_name text check (licence_name is null or char_length(licence_name) <= 200),
  shop_link text check (shop_link is null or (char_length(shop_link) <= 500 and shop_link ~ '^https?://')),
  note text check (note is null or char_length(note) <= 1000),
  -- review
  possible_duplicates text[] not null default '{}',
  checks text[] not null default '{}' check (checks <@ array['contacted', 'mst_match', 'own_channel', 'name_match']::text[]),
  establishment_id text references restaurants(id) on delete set null,
  decline_reason text check (decline_reason is null or char_length(decline_reason) <= 1000),
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists partner_business_submissions_requester_idx on partner_business_submissions (requester_id, created_at desc);
create index if not exists partner_business_submissions_status_idx on partner_business_submissions (status, created_at);
alter table partner_business_submissions enable row level security;
drop policy if exists "requester or staff read submissions" on partner_business_submissions;
create policy "requester or staff read submissions" on partner_business_submissions for select using (requester_id = (select auth.uid()) or (select is_staff()));
drop trigger if exists audit_partner_business_submissions on partner_business_submissions;
create trigger audit_partner_business_submissions after insert or update on partner_business_submissions for each row execute function audit_partner_row();

-- Internal: letters and digits only, lower case (Vietnamese letters kept), for name/address comparison.
create or replace function partner_norm(t text) returns text
language sql immutable set search_path = public as $$
  select regexp_replace(lower(coalesce(t, '')), '[^[:alnum:]]', '', 'g')
$$;
revoke execute on function partner_norm(text) from public, anon, authenticated;

-- Listings that look like the same place: the listing's name contains the new name, the new name contains a listing's
-- name of 6+ letters (a short generic name such as "Quán" would match almost anything), or the address is the same.
-- Real listings only.
create or replace function partner_possible_duplicates(nm text, addr text) returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id order by id), '{}') from (
    select r.id from restaurants r
    where not r.is_sample and (
      (char_length(partner_norm(nm)) >= 3 and (partner_norm(r.name) like '%' || partner_norm(nm) || '%' or (char_length(partner_norm(r.name)) >= 6 and partner_norm(nm) like '%' || partner_norm(r.name) || '%')))
      or (char_length(partner_norm(addr)) >= 8 and partner_norm(r.address) = partner_norm(addr)))
    order by r.id limit 8) x
$$;
revoke execute on function partner_possible_duplicates(text, text) from public, anon, authenticated;

-- Owner side: submit a business that is not listed. Returns the submission id and the possible duplicates (id, name,
-- address) so the form can say "Is it one of these?" — submitting anyway is allowed; Admin decides.
create or replace function submit_partner_business(details jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  uid uuid := partner_require_contact(); sid uuid; n integer; dups text[];
  v_role text := coalesce(nullif(btrim(details->>'role'), ''), 'owner');
  bn text := nullif(btrim(details->>'business_name'), '');
  ad text := nullif(btrim(details->>'address'), '');
  ar text := nullif(btrim(details->>'area'), '');
  ex text := coalesce(nullif(btrim(details->>'experience_id'), ''), 'food');
  ml text := nullif(btrim(details->>'maps_link'), '');
  bp text := nullif(btrim(details->>'business_phone'), '');
  nm text := nullif(btrim(details->>'full_name'), '');
  ph text := nullif(btrim(details->>'contact_phone'), '');
  em text := lower(nullif(btrim(details->>'contact_email'), ''));
  ct text := nullif(btrim(details->>'call_time'), '');
  tx text := nullif(regexp_replace(coalesce(details->>'mst', ''), '\s', '', 'g'), '');
  ln text := nullif(btrim(details->>'licence_name'), '');
  sl text := nullif(btrim(details->>'shop_link'), '');
  nt text := nullif(btrim(details->>'note'), '');
begin
  if jsonb_typeof(coalesce(details, 'null'::jsonb)) <> 'object' then raise exception 'partner_refused:bad_details' using errcode = 'P0001'; end if;
  if v_role not in ('owner', 'manager') then raise exception 'partner_refused:bad_role' using errcode = 'P0001'; end if;
  if bn is null or ad is null then raise exception 'partner_refused:business_required' using errcode = 'P0001'; end if;
  if nm is null or ph is null then raise exception 'partner_refused:contact_required' using errcode = 'P0001'; end if;
  if not exists (select 1 from experience_modules where id = ex) then raise exception 'partner_refused:bad_details' using errcode = 'P0001'; end if;
  select count(*) into n from partner_business_submissions where requester_id = uid and status = 'new';
  if n >= 3 then raise exception 'partner_refused:too_many_requests' using errcode = 'P0001'; end if;
  dups := partner_possible_duplicates(bn, ad);
  begin
    insert into partner_business_submissions (requester_id, role, business_name, address, area, experience_id, maps_link, business_phone,
      full_name, contact_phone, contact_email, call_time, mst, licence_name, shop_link, note, possible_duplicates)
    values (uid, v_role, bn, ad, ar, ex, ml, bp, nm, ph, em, ct, tx, ln, sl, nt, dups) returning id into sid;
  exception when check_violation then
    raise exception 'partner_refused:bad_details' using errcode = 'P0001';
  end;
  return jsonb_build_object('id', sid, 'possible_duplicates',
    coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'address', r.address) order by r.id) from restaurants r where r.id = any(dups)), '[]'::jsonb));
end $$;
revoke execute on function submit_partner_business(jsonb) from public, anon;
grant execute on function submit_partner_business(jsonb) to authenticated;

-- The person withdraws an open submission (e.g. they found their listing after all).
create or replace function cancel_partner_business(sub text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update partner_business_submissions set status = 'cancelled' where id = sub::uuid and requester_id = auth.uid() and status = 'new';
  if not found then raise exception 'partner_refused:request_not_open' using errcode = 'P0001'; end if;
end $$;
revoke execute on function cancel_partner_business(text) from public, anon;
grant execute on function cancel_partner_business(text) to authenticated;

-- Admin: the same checks as D100 (contacted back, own channel, MST, name). Staff only; audited.
create or replace function set_partner_business_checks(sub text, done text[]) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if not (coalesce(done, '{}') <@ array['contacted', 'mst_match', 'own_channel', 'name_match']::text[]) then raise exception 'partner_refused:bad_checks' using errcode = 'P0001'; end if;
  update partner_business_submissions set checks = coalesce(done, '{}') where id = sub::uuid and status = 'new';
  if not found then raise exception 'partner_refused:request_not_open' using errcode = 'P0001'; end if;
end $$;
revoke execute on function set_partner_business_checks(text, text[]) from public, anon;
grant execute on function set_partner_business_checks(text, text[]) to authenticated;

-- Admin: link the submission to a listing (an existing one, or one just added through the admin hub) and create the
-- owner's invitation for the requester's account email. Returns the plain token once (shown to Admin only).
create or replace function link_partner_business(sub text, est text, note text) returns text
language plpgsql volatile security definer set search_path = public, auth as $$
declare s partner_business_submissions; em text; tok text;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(note, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  select * into s from partner_business_submissions where id = sub::uuid for update;
  if s.id is null or s.status <> 'new' then raise exception 'partner_refused:request_not_open' using errcode = 'P0001'; end if;
  select lower(email) into em from auth.users where id = s.requester_id;
  if em is null then raise exception 'partner_refused:bad_details' using errcode = 'P0001'; end if;
  tok := create_partner_invitation(est, em, note, s.role);  -- checks the listing exists, is real, and has no owner
  update partner_business_submissions set status = 'listed', establishment_id = est, decided_by = auth.uid(), decided_at = now() where id = s.id;
  perform partner_notify(est, s.requester_id, 'new-business-listed', jsonb_build_object('submission', s.id));
  return tok;
end $$;
revoke execute on function link_partner_business(text, text, text) from public, anon;
grant execute on function link_partner_business(text, text, text) to authenticated;

create or replace function decline_partner_business(sub text, reason text) returns void
language plpgsql volatile security definer set search_path = public as $$
declare s partner_business_submissions;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  update partner_business_submissions set status = 'declined', decline_reason = btrim(reason), decided_by = auth.uid(), decided_at = now()
    where id = sub::uuid and status = 'new' returning * into s;
  if s.id is null then raise exception 'partner_refused:request_not_open' using errcode = 'P0001'; end if;
  perform partner_notify(null, s.requester_id, 'new-business-declined', jsonb_build_object('reason', btrim(reason), 'business', s.business_name));
end $$;
revoke execute on function decline_partner_business(text, text) from public, anon;
grant execute on function decline_partner_business(text, text) to authenticated;
