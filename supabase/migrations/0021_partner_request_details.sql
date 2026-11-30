-- 0021 · Partner invitation request form (D100, PO 2026-11-30: "a form so they can fill in as much info as they can,
-- then a contact via phone/mail so we can contact them back"; "no uploads, 2 days").
--
-- The requester gives a name and a contact phone (required) and whatever else they have: contact email, a good time to
-- call, MST, the name on the business licence, a link to the shop's own page, a note. K's Admin calls or emails them back
-- and records which checks were done. No files and no ID numbers are stored. The invitation itself still goes only to
-- the signed-in account's email (accept_partner_invitation checks it), whatever contact email is typed here.
set search_path = public, extensions;

alter table partner_invitation_requests
  add column if not exists full_name text,
  add column if not exists contact_phone text,
  add column if not exists contact_email text,
  add column if not exists call_time text,
  add column if not exists mst text,
  add column if not exists licence_name text,
  add column if not exists shop_link text,
  add column if not exists note text,
  add column if not exists checks text[] not null default '{}';

alter table partner_invitation_requests drop constraint if exists partner_requests_details_check;
alter table partner_invitation_requests add constraint partner_requests_details_check check (
  (full_name is null or char_length(full_name) between 2 and 120)
  and (contact_phone is null or contact_phone ~ '^\+?[0-9][0-9 .()-]{7,19}$')
  and (contact_email is null or (char_length(contact_email) <= 254 and contact_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'))
  and (call_time is null or char_length(call_time) <= 120)
  and (mst is null or mst ~ '^[0-9]{10}(-[0-9]{3})?$')
  and (licence_name is null or char_length(licence_name) <= 200)
  and (shop_link is null or (char_length(shop_link) <= 500 and shop_link ~ '^https?://'))
  and (note is null or char_length(note) <= 1000)
  and checks <@ array['contacted', 'mst_match', 'own_channel', 'name_match']::text[]
);

-- Old two-argument version: replaced, so no client can create a request without contact details.
drop function if exists request_partner_invitation(text, text);

create or replace function request_partner_invitation(est text, req_role text, details jsonb) returns uuid
language plpgsql volatile security definer set search_path = public as $$
declare
  uid uuid := partner_require_contact(); rid uuid; n integer;
  nm text := nullif(btrim(details->>'full_name'), '');
  ph text := nullif(btrim(details->>'contact_phone'), '');
  em text := lower(nullif(btrim(details->>'contact_email'), ''));
  ct text := nullif(btrim(details->>'call_time'), '');
  tx text := nullif(regexp_replace(coalesce(details->>'mst', ''), '\s', '', 'g'), '');
  ln text := nullif(btrim(details->>'licence_name'), '');
  sl text := nullif(btrim(details->>'shop_link'), '');
  nt text := nullif(btrim(details->>'note'), '');
begin
  if not exists (select 1 from restaurants r where r.id = est and not r.is_sample) then raise exception 'partner_refused:unknown_listing' using errcode = 'P0001'; end if;
  if req_role not in ('owner', 'manager') then raise exception 'partner_refused:bad_role' using errcode = 'P0001'; end if;
  if listing_has_owner(est) then raise exception 'partner_refused:listing_has_owner' using errcode = 'P0001'; end if;
  if jsonb_typeof(coalesce(details, 'null'::jsonb)) <> 'object' then raise exception 'partner_refused:bad_details' using errcode = 'P0001'; end if;
  if nm is null or ph is null then raise exception 'partner_refused:contact_required' using errcode = 'P0001'; end if;
  select id into rid from partner_invitation_requests where establishment_id = est and requester_id = uid and status = 'new';
  if rid is null then
    select count(*) into n from partner_invitation_requests where requester_id = uid and status = 'new';
    if n >= 5 then raise exception 'partner_refused:too_many_requests' using errcode = 'P0001'; end if;
  end if;
  begin
    if rid is null then
      insert into partner_invitation_requests (establishment_id, requester_id, role, full_name, contact_phone, contact_email, call_time, mst, licence_name, shop_link, note)
        values (est, uid, req_role, nm, ph, em, ct, tx, ln, sl, nt) returning id into rid;
    else
      -- Filling in more later (e.g. a request sent before this form existed) updates the open request.
      update partner_invitation_requests set role = req_role, full_name = nm, contact_phone = ph, contact_email = em, call_time = ct,
        mst = tx, licence_name = ln, shop_link = sl, note = nt where id = rid;
    end if;
  exception when check_violation then
    raise exception 'partner_refused:bad_details' using errcode = 'P0001';
  end;
  return rid;
end $$;
revoke execute on function request_partner_invitation(text, text, jsonb) from public, anon;
grant execute on function request_partner_invitation(text, text, jsonb) to authenticated;

-- Admin records which checks were done before inviting (contacted back, MST matches, confirmed via the shop's own
-- number or page, name matches). Staff only; audited by the existing row trigger.
create or replace function set_partner_request_checks(req text, done text[]) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if not (coalesce(done, '{}') <@ array['contacted', 'mst_match', 'own_channel', 'name_match']::text[]) then raise exception 'partner_refused:bad_checks' using errcode = 'P0001'; end if;
  update partner_invitation_requests set checks = coalesce(done, '{}') where id = req::uuid and status = 'new';
  if not found then raise exception 'partner_refused:request_not_open' using errcode = 'P0001'; end if;
end $$;
revoke execute on function set_partner_request_checks(text, text[]) from public, anon;
grant execute on function set_partner_request_checks(text, text[]) to authenticated;
