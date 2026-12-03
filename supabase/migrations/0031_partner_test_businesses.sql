-- 0031 · Partner Portal test businesses (D187, PO 03/12/2026: "make sample businesses for testing").
-- One clearly labelled, fictional sample business per page type, so the PO / QA can take one over and try every editor
-- without touching a real listing. They are SAMPLES (AGENTS.md rule 2): is_sample = true, "[SAMPLE] … · K's test"
-- names, an address that says it does not exist, no hours, contact or sources (nothing invented, rule 1).
--   • Customers never see them: the 0001 RLS hides sample rows from the public, every list/map read filters samples,
--     and they are never recommended (rule 3). Only K's editors and the sample's own test owner/manager can read one.
--   • Staff may invite to a sample (create_partner_invitation); the public "request an invitation" route still refuses
--     samples (request_partner_invitation unchanged).
--   • Their page opens at /partner/sample/?id=… for the people who manage them (the app's sample preview page).
set search_path = public, extensions;

-- Inserted by a function so it also works on a database whose HCMC boundary (seed) is not loaded yet: every
-- establishment must lie inside the boundary (0001 trigger). Production has it; a fresh test database calls this after
-- its seed (scripts/test-db.sh). Idempotent.
create or replace function partner_ensure_test_businesses() returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
begin
  if not exists (select 1 from service_areas where id = 'ho-chi-minh') then return; end if;
  insert into restaurants (id, name, is_sample, address, neighbourhood, location, coordinate_precision, venue_type, last_verified) values
    ('sample-restaurant', '[SAMPLE] Quán ăn thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'restaurant', null),
    ('sample-bar', '[SAMPLE] Quầy bar thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'cocktail bar', null),
    ('sample-spa', '[SAMPLE] Spa thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'spa', null),
    ('sample-head-spa', '[SAMPLE] Gội đầu dưỡng sinh thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'head spa', null),
    ('sample-nail-salon', '[SAMPLE] Tiệm nail thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'nail salon', null),
    ('sample-boutique', '[SAMPLE] Cửa hàng thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'boutique', null),
    ('sample-pilates-studio', '[SAMPLE] Studio Pilates thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'pilates studio', null),
    ('sample-pickleball', '[SAMPLE] Sân pickleball thử nghiệm · K''s test', true, 'Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh', 'Phường Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.7009, 10.7769), 4326)::extensions.geography, 'street', 'pickleball club', null)
  on conflict (id) do nothing;

  insert into establishment_experiences (establishment_id, experience_id) values
    ('sample-restaurant', 'food'), ('sample-bar', 'bars'), ('sample-spa', 'spa'), ('sample-head-spa', 'spa'),
    ('sample-nail-salon', 'beauty'), ('sample-boutique', 'shopping'), ('sample-pilates-studio', 'sport'), ('sample-pickleball', 'sport')
  on conflict do nothing;
end $$;
revoke execute on function partner_ensure_test_businesses() from public, anon, authenticated;
select partner_ensure_test_businesses();

-- The test owner / managers of a sample (and editors, 0001) can read its row; nobody else.
drop policy if exists "partners read their sample listing" on restaurants;
create policy "partners read their sample listing" on restaurants for select using (is_sample and (select is_partner_of(id)));

-- Staff may invite to a sample business (for testing). Everything else as in 0020.
create or replace function create_partner_invitation(est text, invite_email text, note text, inv_role text default 'owner',
                                                     from_request text default null, from_transfer text default null) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare tok text; days integer;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if not exists (select 1 from restaurants r where r.id = est and (not r.is_sample or r.id like 'sample-%')) then raise exception 'partner_refused:unknown_listing' using errcode = 'P0001'; end if;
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
