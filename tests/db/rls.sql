-- Database security tests (run by scripts/test-db.sh against a local PostgreSQL + PostGIS).
\set ON_ERROR_STOP 1
set search_path = public, extensions;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'), ('00000000-0000-0000-0000-000000000002');
insert into user_roles values ('00000000-0000-0000-0000-000000000001', 'editor');
-- a candidate link (admin only)
insert into dish_restaurant_links (dish_id, restaurant_id, status, menu_evidence) values ('thang-co', 'pho-hoa-pasteur', 'candidate', '{"type":"search-result","note":"test"}');

create temp table results (name text, ok boolean);
grant all on results to anon, authenticated;
-- seeded catalogue size (as owner), so the anon check does not hard-code a count that changes with each import
create temp table seeded as select count(*) as dishes from dishes;
grant select on seeded to anon, authenticated;

-- 1. anonymous read: catalogue visible, candidate hidden, writes refused
set role anon;
insert into results select 'anon reads every seeded dish', count(*) = (select dishes from seeded) and count(*) >= 138 from dishes;
insert into results select 'seven experience modules (D103 beauty coming soon), sport pilot-planned last', (select count(*) from experience_modules) = 7 and (select status from experience_modules where id = 'beauty') = 'coming-soon' and (select status from experience_modules where id = 'sport') = 'pilot-planned' and (select max(sort_order) from experience_modules) = (select sort_order from experience_modules where id = 'sport');
insert into results select 'every establishment has an experience tag', not exists (select 1 from restaurants r where not exists (select 1 from establishment_experiences e where e.establishment_id = r.id));
insert into results select 'anon cannot see candidate links', count(*) = 0 from dish_restaurant_links where status = 'candidate';
do $$ begin
  begin update dishes set name_en = 'x' where id = 'mi-quang'; exception when others then null; end;
end $$;
reset role;
insert into results select 'anon update had no effect', name_en <> 'x' from dishes where id = 'mi-quang';

-- 2. signed-in non-editor: still read-only, but owns saved dishes
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
update dishes set name_en = 'y' where id = 'mi-quang';
insert into saved_experiences (user_id, experience_id, item_type, item_id) values ('00000000-0000-0000-0000-000000000002', 'food', 'dish', 'mi-quang');
insert into results select 'user sees own saved row', count(*) = 1 from saved_experiences;
-- 0005: the same account can hold Sport passport rows next to Food ones
insert into experience_history (user_id, experience_id, item_type, item_id, action, occurred_on) values ('00000000-0000-0000-0000-000000000002', 'sport', 'item', 'reformer-pilates', 'attended', '2026-11-27');
insert into results select 'sport history row stored for same account', count(*) = 1 from experience_history where experience_id = 'sport';
reset role;
insert into results select 'non-editor update had no effect', name_en <> 'y' from dishes where id = 'mi-quang';

-- 3. editor: can see candidates and edit content
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into results select 'editor sees candidate links', count(*) = 1 from dish_restaurant_links where status = 'candidate';
update dishes set name_en = 'Quảng noodles (edited)' where id = 'mi-quang';
insert into results select 'editor cannot see other user saved rows', count(*) = 0 from saved_experiences;
reset role;
-- link photos (0004): incomplete photo rejected, complete photo accepted
do $$ begin
  begin update dish_restaurant_links set primary_photo_url = 'https://x.test/a.jpg' where dish_id = 'thang-co' and restaurant_id = 'pho-hoa-pasteur'; insert into results values ('incomplete link photo rejected', false);
  exception when check_violation then insert into results values ('incomplete link photo rejected', true); end;
end $$;
update dish_restaurant_links set primary_photo_url = 'https://x.test/a.jpg', photo_kind = 'venue-specific', photo_source_url = 'https://x.test/post', photo_attribution = 'Venue', photo_license = 'Permission', photo_last_checked_at = '2026-11-27' where dish_id = 'thang-co' and restaurant_id = 'pho-hoa-pasteur';
insert into results select 'complete link photo accepted', count(*) = 1 from dish_restaurant_links where primary_photo_url = 'https://x.test/a.jpg';
-- 0006: shared engine items + offerings (editor writes; mode + evidence rules enforced; anon reads public)
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into experience_items (id, experience_id, name_vi, name_en, category) values ('test-ca-phe-muoi', 'coffee', 'Cà phê muối', 'Salt coffee', 'vietnamese-coffee');
do $$ begin
  begin insert into offerings (item_id, establishment_id, status, menu_evidence, last_verified) values ('test-ca-phe-muoi', 'pho-hoa-pasteur', 'source-listed', '{"type":"published-source","note":"t"}', '2026-11-27'); insert into results values ('offering needs establishment tagged with the mode', false);
  exception when others then insert into results values ('offering needs establishment tagged with the mode', true); end;
end $$;
insert into establishment_experiences values ('pho-hoa-pasteur', 'coffee');
do $$ begin
  begin insert into offerings (item_id, establishment_id, status, menu_evidence, last_verified) values ('test-ca-phe-muoi', 'pho-hoa-pasteur', 'menu-confirmed', '{"type":"published-source","note":"t"}', '2026-11-27'); insert into results values ('offering evidence must match level', false);
  exception when check_violation then insert into results values ('offering evidence must match level', true); end;
end $$;
insert into offerings (item_id, establishment_id, status, menu_evidence, last_verified) values ('test-ca-phe-muoi', 'pho-hoa-pasteur', 'source-listed', '{"type":"published-source","note":"t"}', '2026-11-27');
insert into results select 'editor offering audited', count(*) = 1 from content_audit where table_name = 'offerings' and row_key = 'test-ca-phe-muoi@pho-hoa-pasteur';
reset role;
set role anon;
insert into results select 'anon reads public offerings', count(*) = 1 from offerings where item_id = 'test-ca-phe-muoi';
insert into results select 'seeded coffee offerings readable', count(*) >= 5 from offerings where item_id <> 'test-ca-phe-muoi';
do $$ begin
  begin insert into experience_items (id, experience_id, name_vi, name_en, category) values ('x', 'coffee', 'x', 'x', 'tea'); exception when others then null; end;
end $$;
reset role;
insert into results select 'anon cannot add items', count(*) = 0 from experience_items where id = 'x';
insert into results select 'editor update persisted', name_en = 'Quảng noodles (edited)' from dishes where id = 'mi-quang';

-- 3b. storage + audit
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into storage.objects (bucket_id, name) values ('dish-photos', 'mi-quang/1.jpg');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('dish-photos', 'x.jpg'); exception when others then null; end;
end $$;
reset role;
insert into results select 'only editors upload photos', count(*) = 1 from storage.objects;
insert into results select 'editor edit recorded in audit with editor id', count(*) >= 1 from content_audit
  where table_name = 'dishes' and row_key = 'mi-quang' and action = 'UPDATE' and changed_by = '00000000-0000-0000-0000-000000000001';
set role anon;
insert into results select 'anon cannot read audit', count(*) = 0 from content_audit;
reset role;

-- 3c. accounts & passport isolation
reset role;
insert into results select 'profile auto-created for new users', count(*) = 2 from user_profiles;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';  -- user B
insert into experience_history (user_id, experience_id, item_type, item_id, action, occurred_on) values ('00000000-0000-0000-0000-000000000002', 'food', 'dish', 'bun-bo-hue', 'tried', '2026-11-01');
insert into experience_history values ('00000000-0000-0000-0000-000000000002', 'food', 'dish', 'bun-bo-hue', 'tried', '2026-10-01') on conflict (user_id, experience_id, item_type, item_id, action) do update set occurred_on = least(experience_history.occurred_on, excluded.occurred_on);
insert into results select 'guest merge upsert keeps one row with earliest date', count(*) = 1 and min(occurred_on) = '2026-10-01' from experience_history where experience_id = 'food';
insert into tasting_notes (user_id, experience_id, item_type, item_id, rating, note) values ('00000000-0000-0000-0000-000000000002', 'food', 'dish', 'bun-bo-hue', 5, 'cay quá!');
do $$ begin
  begin insert into tasting_notes (user_id, experience_id, item_type, item_id, rating) values ('00000000-0000-0000-0000-000000000001', 'food', 'dish', 'x', 1);
  insert into results values ('user cannot write rows for another user', false);
  exception when others then insert into results values ('user cannot write rows for another user', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';  -- user A (an editor) reads
insert into results select 'user A cannot read user B passport', (select count(*) from experience_history) = 0 and (select count(*) from tasting_notes) = 0 and (select count(*) from user_profiles) = 1;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
insert into storage.objects (bucket_id, name) values ('user-media', '00000000-0000-0000-0000-000000000002/bun.jpg');
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('user-media', '00000000-0000-0000-0000-000000000001/x.jpg');
  insert into results values ('user photos only in own folder', false);
  exception when others then insert into results values ('user photos only in own folder', true); end;
end $$;
select delete_my_account();
reset role;
insert into results select 'account deletion removes the user and all personal rows',
  (select count(*) from auth.users where id = '00000000-0000-0000-0000-000000000002') = 0
  and (select count(*) from experience_history) = 0 and (select count(*) from tasting_notes) = 0 and (select count(*) from saved_experiences) = 0;
set role anon;
do $$ begin
  begin perform delete_my_account(); insert into results values ('anon cannot call delete_my_account', false);
  exception when others then insert into results values ('anon cannot call delete_my_account', true); end;
end $$;
reset role;

-- 4. integrity rules
do $$ begin
  begin
    insert into restaurants (id, name, address, neighbourhood, location, venue_type, last_verified)
    values ('hanoi-test', 'Hà Nội test', 'x', 'x', extensions.st_setsrid(extensions.st_makepoint(105.85, 21.03), 4326)::extensions.geography, 'eatery', '2026-11-27');
    insert into results values ('venue outside HCMC rejected', false);
  exception when others then insert into results values ('venue outside HCMC rejected', true); end;
  begin
    insert into dish_restaurant_links (dish_id, restaurant_id, status, menu_evidence, last_verified) values ('mi-quang', 'pho-hoa-pasteur', 'menu-confirmed', '{"type":"published-source","note":"x"}', '2026-11-27');
    insert into results values ('published source cannot menu-confirm', false);
  exception when check_violation then insert into results values ('published source cannot menu-confirm', true); end;
  begin
    insert into dish_restaurant_links (dish_id, restaurant_id, status, menu_evidence) values ('mi-quang', 'pho-hoa-pasteur', 'source-listed', '{"type":"published-source","note":"x"}');
    insert into results values ('public status requires last-checked date', false);
  exception when check_violation then insert into results values ('public status requires last-checked date', true); end;
end $$;

-- 0007: establishment attributes; new establishments are not implicitly tagged Food
insert into restaurants (id, name, address, neighbourhood, location, venue_type, last_verified, attributes)
values ('test-cafe', 'Test Café', '1 Lê Lợi', 'Bến Thành', extensions.st_setsrid(extensions.st_makepoint(106.70, 10.775), 4326)::extensions.geography, 'café', '2026-11-27', '{"wifi": true, "cafeTypes": ["working"]}');
insert into results select 'establishment attributes stored', (attributes->>'wifi')::boolean from restaurants where id = 'test-cafe';
insert into results select 'new establishment not tagged Food implicitly', count(*) = 0 from establishment_experiences where establishment_id = 'test-cafe';
insert into establishment_experiences values ('test-cafe', 'coffee');
insert into results select 'mode tag audited', count(*) = 1 from content_audit where table_name = 'establishment_experiences' and row_key = 'test-cafe@coffee';
insert into results select 'seed tagged every Food establishment', (select count(*) from establishment_experiences where experience_id = 'food') >= 113;

-- 0008: optional eating/dining attributes; nutrition must name its source
insert into results select 'dishes.eating defaults to unknown (null)', bool_and(eating is null) from dishes where dataset = 'seed'; -- master imports may record eating attributes
update dishes set eating = '{"cookingMethods": ["simmered"], "allergensComplete": false}' where id = (select id from dishes order by id limit 1);
insert into results select 'dish eating stored', count(*) = 1 from dishes where eating->'cookingMethods' ? 'simmered';
do $$ begin
  update dishes set eating = '{"nutrition": {"kcal": 500, "confidence": "estimate"}}' where id = (select id from dishes order by id limit 1);
  insert into results values ('nutrition without source rejected', false);
exception when check_violation then insert into results values ('nutrition without source rejected', true); end $$;
update restaurants set dining = '{"atmosphere": ["quiet"]}' where id = 'test-cafe';
insert into results select 'restaurant dining stored', count(*) = 1 from restaurants where dining->'atmosphere' ? 'quiet';

-- 0009 (KEX-IMPORT-01): unknown spice is NULL, never defaulted to 0; the 0–3 check still applies
insert into dishes (id, name_vi, name_en, category, dish_type, ingredients, taste, dietary, meal_times, description_vi, description_en, prominence, dataset, verification_status)
values ('kex-unknown-spice', 'Món thử', 'Test dish', 'savory', 'rice', '{}', '{}', '{}', '{}', '', '', 3, 'master', 'pending-review');
insert into results select 'omitted spice stored as NULL (not 0)', spice_level is null from dishes where id = 'kex-unknown-spice';
insert into results select 'unknown spice excluded by a strict no-spice query', count(*) = 0 from dishes where id = 'kex-unknown-spice' and spice_level <= 0;
do $$ begin
  update dishes set spice_level = 5 where id = 'kex-unknown-spice';
  insert into results values ('spice outside 0–3 rejected', false);
exception when check_violation then insert into results values ('spice outside 0–3 rejected', true); end $$;
insert into results select 'seeded legacy spice levels unchanged (all recorded)', count(*) = 0 from dishes where dataset = 'seed' and spice_level is null; -- master imports may leave spice unknown (NULL)

-- 0010 (KEX-QA-03): building-level pins allowed; other precision values rejected
update restaurants set coordinate_precision = 'building' where id = 'test-cafe';
insert into results select 'building precision stored', coordinate_precision = 'building' from restaurants where id = 'test-cafe';
do $$ begin
  update restaurants set coordinate_precision = 'unit' where id = 'test-cafe';
  insert into results values ('unknown precision rejected', false);
exception when check_violation then insert into results values ('unknown precision rejected', true); end $$;

-- KEX-SEC-01: privileged writes are refused by the database for anon and signed-in non-editors,
-- whatever the UI shows (direct REST calls with the public anon key hit exactly these policies).
reset role;
insert into auth.users values ('00000000-0000-0000-0000-000000000003');
create temp table sec_before as select
  (select count(*) from dishes) d, (select count(*) from restaurants) r, (select count(*) from dish_restaurant_links) l,
  (select count(*) from offerings) o, (select count(*) from experience_items) i, (select count(*) from establishment_experiences) e,
  (select count(*) from dish_origins) dorig, (select count(*) from user_roles) ur, (select count(*) from content_audit where table_name <> 'user_roles') a;
grant select on sec_before to anon, authenticated;
create or replace function pg_temp.sec_attack() returns void language plpgsql as $f$ begin
  begin insert into dishes (id, name_vi, name_en, category, dish_type, ingredients, taste, dietary, meal_times, description_vi, description_en, prominence, dataset, verification_status) values ('sec-x', 'x', 'x', 'savory', 'rice', '{}', '{}', '{}', '{}', '', '', 3, 'master', 'pending-review'); exception when others then null; end;
  begin delete from dishes where id = 'pho-bo-ha-noi'; exception when others then null; end;
  begin insert into restaurants (id, name, address, neighbourhood, location, venue_type, last_verified) values ('sec-r', 'x', 'x', 'x', extensions.st_setsrid(extensions.st_makepoint(106.70, 10.775), 4326)::extensions.geography, 'eatery', '2026-11-28'); exception when others then null; end;
  begin update restaurants set name = 'hacked' where id = 'pho-hoa-pasteur'; exception when others then null; end;
  begin delete from restaurants where id = 'pho-hoa-pasteur'; exception when others then null; end;
  begin insert into dish_restaurant_links (dish_id, restaurant_id, status, menu_evidence) values ('mi-quang', 'pho-hoa-pasteur', 'candidate', '{"type":"search-result","note":"x"}'); exception when others then null; end;
  begin update dish_restaurant_links set status = 'source-listed' where status = 'candidate'; exception when others then null; end;
  begin delete from dish_restaurant_links; exception when others then null; end;
  begin delete from offerings; exception when others then null; end;
  begin update offerings set status = 'menu-confirmed'; exception when others then null; end;
  begin insert into experience_items (id, experience_id, name_vi, name_en, category) values ('sec-i', 'coffee', 'x', 'x', 'tea'); exception when others then null; end;
  begin delete from experience_items; exception when others then null; end;
  begin insert into establishment_experiences values ('pho-hoa-pasteur', 'bars'); exception when others then null; end;
  begin delete from establishment_experiences; exception when others then null; end;
  begin delete from dish_origins; exception when others then null; end;
  begin insert into user_roles values ('00000000-0000-0000-0000-000000000003', 'admin'); exception when others then null; end;
  begin update user_roles set user_id = '00000000-0000-0000-0000-000000000003'; exception when others then null; end;
  begin insert into content_audit (table_name, row_key, action) values ('dishes', 'x', 'UPDATE'); exception when others then null; end;
  begin delete from content_audit; exception when others then null; end;
end $f$;
grant execute on function pg_temp.sec_attack() to anon, authenticated;
set role anon;
select pg_temp.sec_attack();
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000003';  -- signed in, no role
select pg_temp.sec_attack();
insert into results select 'non-editor sees no candidate links', count(*) = 0 from dish_restaurant_links where status = 'candidate';
insert into results select 'non-editor is_editor() is false', not is_editor();
reset role;
insert into results select 'anon + non-editor content writes all refused (counts unchanged)',
  (select count(*) from dishes) = d and (select count(*) from restaurants) = r and (select count(*) from dish_restaurant_links) = l
  and (select count(*) from offerings) = o and (select count(*) from experience_items) = i and (select count(*) from establishment_experiences) = e
  and (select count(*) from dish_origins) = dorig from sec_before;
insert into results select 'anon + non-editor updates had no effect', (select name from restaurants where id = 'pho-hoa-pasteur') <> 'hacked'
  and (select count(*) from dish_restaurant_links where status = 'candidate') = 1 and not exists (select 1 from offerings where status = 'menu-confirmed' and menu_evidence->>'type' = 'published-source');
insert into results select 'no self-escalation into user_roles', (select count(*) from user_roles) = ur and not exists (select 1 from user_roles where user_id = '00000000-0000-0000-0000-000000000003') from sec_before;
insert into results select 'audit trail cannot be forged or erased', (select count(*) from content_audit where table_name <> 'user_roles') = a from sec_before;
-- the same writes succeed for an authorized editor (role granted by an admin with the service role)
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into experience_items (id, experience_id, name_vi, name_en, category) values ('sec-editor-item', 'coffee', 'x', 'x', 'tea');
update restaurants set name = name where id = 'pho-hoa-pasteur';
reset role;
insert into results select 'authorized editor write succeeds and is audited', count(*) = 1 from content_audit where table_name = 'experience_items' and row_key = 'sec-editor-item' and changed_by = '00000000-0000-0000-0000-000000000001';

-- 0011: advisor hardening — trigger functions and account deletion are not callable by anon; no FOR ALL editor policy left
insert into results select 'trigger functions + delete_my_account not executable by anon',
  not has_function_privilege('anon', 'audit_content()', 'execute') and not has_function_privilege('anon', 'handle_new_user()', 'execute')
  and not has_function_privilege('anon', 'delete_my_account()', 'execute') and has_function_privilege('authenticated', 'delete_my_account()', 'execute')
  and has_function_privilege('anon', 'is_editor()', 'execute');
insert into results select 'editor policies split (no FOR ALL "editors write")', count(*) = 0 from pg_policies where policyname = 'editors write';

-- 0012 (D67): closure is optional, but must name status, date and source
insert into results select 'seeded closures stored', count(*) = 3 from restaurants where closure->>'status' = 'permanently-closed';
do $$ begin
  update restaurants set closure = '{"status": "gone"}' where id = 'test-cafe';
  insert into results values ('invalid closure rejected', false);
exception when check_violation then insert into results values ('invalid closure rejected', true); end $$;

-- 0013 (KEX-SEC-02): membership tiers are entitlements, never permissions; nobody self-grants a role or a tier.
reset role;
insert into auth.users values ('00000000-0000-0000-0000-000000000006'), ('00000000-0000-0000-0000-000000000007'), ('00000000-0000-0000-0000-000000000008'), ('00000000-0000-0000-0000-000000000009');
insert into user_roles values ('00000000-0000-0000-0000-000000000007', 'admin'), ('00000000-0000-0000-0000-000000000008', 'reviewer');
-- (a) a customer cannot grant themselves Premium or a staff role
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000006';
do $$ begin
  begin insert into user_memberships (user_id, tier) values ('00000000-0000-0000-0000-000000000006', 'premium'); exception when others then null; end;
  begin insert into user_roles values ('00000000-0000-0000-0000-000000000006', 'admin'); exception when others then null; end;
end $$;
reset role;
insert into results select 'customer cannot self-assign a membership', count(*) = 0 from user_memberships where user_id = '00000000-0000-0000-0000-000000000006';
insert into results select 'customer cannot self-assign a staff role', count(*) = 0 from user_roles where user_id = '00000000-0000-0000-0000-000000000006';
-- (b) an admin grants a test entitlement (audited)
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000007';
insert into user_memberships (user_id, tier, source, updated_by) values ('00000000-0000-0000-0000-000000000006', 'premium', 'test', '00000000-0000-0000-0000-000000000007');
insert into user_memberships (user_id, tier, source) values ('00000000-0000-0000-0000-000000000009', 'plus', 'test');
reset role;
insert into results select 'admin grants a test membership', tier = 'premium' from user_memberships where user_id = '00000000-0000-0000-0000-000000000006';
insert into results select 'membership change audited with the admin', count(*) = 1 from content_audit where table_name = 'user_memberships' and row_key = '00000000-0000-0000-0000-000000000006' and changed_by = '00000000-0000-0000-0000-000000000007';
-- (c) a Premium customer is still not staff: no catalogue writes, no audit, no other users' memberships, cannot upgrade/extend
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000006';
insert into results select 'premium customer is not an editor', not is_editor();
insert into results select 'premium customer is not staff', not is_staff();
insert into results select 'premium customer reads own membership only', count(*) = 1 and bool_and(user_id = '00000000-0000-0000-0000-000000000006') from user_memberships;
insert into results select 'premium customer cannot read the audit trail', count(*) = 0 from content_audit;
update dishes set name_en = 'premium-edit' where id = 'mi-quang';
update user_memberships set tier = 'premium', valid_until = '2099-01-01' where user_id = '00000000-0000-0000-0000-000000000009';
update user_memberships set valid_until = '2099-01-01' where user_id = '00000000-0000-0000-0000-000000000006';
reset role;
insert into results select 'premium customer catalogue update had no effect', name_en <> 'premium-edit' from dishes where id = 'mi-quang';
insert into results select 'customer cannot change memberships (own or others)', (select tier from user_memberships where user_id = '00000000-0000-0000-0000-000000000009') = 'plus' and (select valid_until from user_memberships where user_id = '00000000-0000-0000-0000-000000000006') is null;
-- (d) a reviewer is read-only staff: reads the audit trail, cannot write the catalogue or memberships
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000008';
insert into results select 'reviewer is staff but not an editor', is_staff() and not is_editor();
insert into results select 'reviewer reads the audit trail', count(*) > 0 from content_audit;
insert into results select 'reviewer cannot read customer memberships', count(*) = 0 from user_memberships;
update dishes set name_en = 'reviewer-edit' where id = 'mi-quang';
reset role;
insert into results select 'reviewer catalogue update had no effect', name_en <> 'reviewer-edit' from dishes where id = 'mi-quang';
do $$ begin
  insert into user_roles values ('00000000-0000-0000-0000-000000000006', 'superuser');
  insert into results values ('unknown staff role rejected', false);
exception when check_violation then insert into results values ('unknown staff role rejected', true); end $$;

-- 0014 (KEX-MEM-04): membership quotas enforced in the database, off by default.
reset role;
-- 0016 makes Plus the default tier during development; these tests exercise the Free quotas, so pin Free
-- (restored to the migration default in the 0016 section below).
update membership_settings set default_tier = 'free';
insert into auth.users values ('00000000-0000-0000-0000-000000000010'), ('00000000-0000-0000-0000-000000000011');
-- (a) enforcement off: a Free member may save more than 20 references
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000010';
insert into saved_experiences (user_id, experience_id, item_type, item_id) select '00000000-0000-0000-0000-000000000010', 'food', 'dish', 'q-' || g from generate_series(1, 22) g;
reset role;
insert into results select 'quotas off by default (Free saved 22)', count(*) = 22 from saved_experiences where user_id = '00000000-0000-0000-0000-000000000010';
insert into results select 'proposed limits seeded (free 20 / plus 150 / premium unlimited)', (select value from membership_limits where tier = 'free' and limit_key = 'saved_references') = 20 and (select value from membership_limits where tier = 'plus' and limit_key = 'saved_references') = 150 and (select value from membership_limits where tier = 'premium' and limit_key = 'saved_references') is null;
-- (b) a customer cannot switch enforcement or change quotas
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000010';
update membership_settings set enforce_limits = true;
update membership_limits set value = 9999 where tier = 'free';
reset role;
insert into results select 'customer cannot change quota settings', not enforce_limits from membership_settings;
insert into results select 'customer cannot change quota values', (select value from membership_limits where tier = 'free' and limit_key = 'saved_references') = 20;
-- (c) admin switches enforcement on
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000007';
update membership_settings set enforce_limits = true;
reset role;
insert into results select 'admin can switch enforcement on', enforce_limits from membership_settings;
-- (d) Free member over quota: new reference refused; existing saves kept (downgrade retention); re-save into a collection allowed
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000010';
do $$ begin
  insert into saved_experiences (user_id, experience_id, item_type, item_id) values ('00000000-0000-0000-0000-000000000010', 'food', 'dish', 'q-new');
  insert into results values ('new reference above Free quota refused', false);
exception when others then insert into results values ('new reference above Free quota refused', sqlerrm like 'quota_exceeded:saved_references:20%'); end $$;
insert into saved_experiences (user_id, experience_id, item_type, item_id, collection) values ('00000000-0000-0000-0000-000000000010', 'food', 'dish', 'q-1', 'Weekend');
insert into results select 'existing reference can go into a collection (not counted twice)', count(*) = 1 from saved_experiences where item_id = 'q-1' and collection = 'Weekend';
insert into saved_experiences (user_id, experience_id, item_type, item_id, collection) values ('00000000-0000-0000-0000-000000000010', 'food', 'dish', 'q-2', 'Office');
do $$ begin
  insert into saved_experiences (user_id, experience_id, item_type, item_id, collection) values ('00000000-0000-0000-0000-000000000010', 'food', 'dish', 'q-3', 'Third');
  insert into results values ('third collection above Free quota refused', false);
exception when others then insert into results values ('third collection above Free quota refused', sqlerrm like 'quota_exceeded:collections:2%'); end $$;
-- quotas are per experience: Coffee still has room
insert into saved_experiences (user_id, experience_id, item_type, item_id) values ('00000000-0000-0000-0000-000000000010', 'coffee', 'item', 'ca-phe-sua-da');
insert into results select 'quota is per experience', count(*) = 1 from saved_experiences where user_id = '00000000-0000-0000-0000-000000000010' and experience_id = 'coffee';
-- Passport history is never limited
insert into experience_history (user_id, experience_id, item_type, item_id, action) select '00000000-0000-0000-0000-000000000010', 'food', 'dish', 'h-' || g, 'tried' from generate_series(1, 40) g;
reset role;
insert into results select 'Passport history unlimited with quotas on', count(*) = 40 from experience_history where user_id = '00000000-0000-0000-0000-000000000010';
insert into results select 'over-quota saves retained (downgrade retention)', count(distinct item_id) = 22 from saved_experiences where user_id = '00000000-0000-0000-0000-000000000010' and experience_id = 'food';
-- (e) Premium (admin-granted test tier): unlimited; expired Premium falls back to Free
insert into user_memberships (user_id, tier, source) values ('00000000-0000-0000-0000-000000000011', 'premium', 'test');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000011';
insert into saved_experiences (user_id, experience_id, item_type, item_id) select '00000000-0000-0000-0000-000000000011', 'food', 'dish', 'p-' || g from generate_series(1, 200) g;
reset role;
insert into results select 'Premium saves beyond the Plus quota', count(*) = 200 from saved_experiences where user_id = '00000000-0000-0000-0000-000000000011';
update user_memberships set valid_until = now() - interval '1 day' where user_id = '00000000-0000-0000-0000-000000000011';
insert into results select 'expired Premium is Free', member_tier('00000000-0000-0000-0000-000000000011') = 'free';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000011';
do $$ begin
  insert into saved_experiences (user_id, experience_id, item_type, item_id) values ('00000000-0000-0000-0000-000000000011', 'food', 'dish', 'p-new');
  insert into results values ('after downgrade: no new saves above quota', false);
exception when others then insert into results values ('after downgrade: no new saves above quota', true); end $$;
reset role;
insert into results select 'after downgrade: all 200 saves kept', count(*) = 200 from saved_experiences where user_id = '00000000-0000-0000-0000-000000000011';
update membership_settings set enforce_limits = false;

-- 0015 (KEX-BIZ-03): venue photos — public read, editors write, constraints, audit.
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000001';
insert into venue_photos (establishment_id, url, kind, source_url, attribution, license, last_checked_at) values ('pho-hoa-pasteur', 'https://upload.wikimedia.org/x.jpg', 'exterior', 'https://commons.wikimedia.org/wiki/File:X.jpg', 'Author', 'CC BY-SA 4.0', '2026-11-28');
reset role;
insert into results select 'editor adds a venue photo (audited)', count(*) = 1 from content_audit where table_name = 'venue_photos' and row_key = 'pho-hoa-pasteur';
set role anon;
insert into results select 'anon reads venue photos', count(*) >= 1 from venue_photos where establishment_id = 'pho-hoa-pasteur';
do $$ begin
  begin insert into venue_photos (establishment_id, url, kind, source_url, attribution, license, last_checked_at) values ('pho-hoa-pasteur', 'https://x.test/a.jpg', 'exterior', 'https://x.test', 'A', 'CC0', '2026-11-28'); exception when others then null; end;
end $$;
reset role;
insert into results select 'anon cannot add venue photos', count(*) = 0 from venue_photos where url = 'https://x.test/a.jpg';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000006';
do $$ begin
  begin insert into venue_photos (establishment_id, url, kind, source_url, attribution, license, last_checked_at) values ('pho-hoa-pasteur', 'https://x.test/b.jpg', 'exterior', 'https://x.test', 'A', 'CC0', '2026-11-28'); exception when others then null; end;
end $$;
reset role;
insert into results select 'customer (even Premium) cannot add venue photos', count(*) = 0 from venue_photos where url = 'https://x.test/b.jpg';
do $$ begin
  insert into venue_photos (establishment_id, url, kind, source_url, attribution, license, last_checked_at) values ('pho-hoa-pasteur', 'http://insecure.test/c.jpg', 'exterior', 'https://x.test', 'A', 'CC0', '2026-11-28');
  insert into results values ('non-https / uncredited venue photo rejected', false);
exception when check_violation then insert into results values ('non-https / uncredited venue photo rejected', true); end $$;
do $$ begin
  insert into venue_photos (establishment_id, url, kind, source_url, attribution, license, last_checked_at) values ('pho-hoa-pasteur', 'https://x.test/d.jpg', 'stock', 'https://x.test', 'A', 'CC0', '2026-11-28');
  insert into results values ('unknown photo kind rejected', false);
exception when check_violation then insert into results values ('unknown photo kind rejected', true); end $$;
delete from venue_photos where url = 'https://upload.wikimedia.org/x.jpg';

-- ============================================================================================
-- 0016 menu unlocks + founding
-- ===================================================================================================
reset role;
insert into auth.users values ('00000000-0000-0000-0000-000000000020'), ('00000000-0000-0000-0000-000000000021'), ('00000000-0000-0000-0000-000000000022'),
  ('00000000-0000-0000-0000-000000000023'), ('00000000-0000-0000-0000-000000000024'), ('00000000-0000-0000-0000-000000000025'), ('00000000-0000-0000-0000-000000000026');
insert into results select 'quota key renamed menu_views → menu_unlocks (5 / 30 / unlimited)',
  not exists (select 1 from membership_limits where limit_key = 'menu_views')
  and (select value from membership_limits where tier = 'free' and limit_key = 'menu_unlocks') = 5
  and (select value from membership_limits where tier = 'plus' and limit_key = 'menu_unlocks') = 30
  and (select value from membership_limits where tier = 'premium' and limit_key = 'menu_unlocks') is null;
insert into results select 'billing period = calendar month in Asia/Ho_Chi_Minh', menu_unlock_period_start() = date_trunc('month', now() at time zone 'Asia/Ho_Chi_Minh')::date;
insert into results select 'enforcement is off going into 0016 tests', not enforce_limits from membership_settings;
create temp table r16 (k text, v jsonb);
grant all on r16 to anon, authenticated;
-- (a) idempotent unlock: reopening the same menu returns the existing unlock and never counts twice
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000020';
insert into r16 select 'first', unlock_menu('pho-hoa-pasteur', 'food');
insert into r16 select 'again', unlock_menu('pho-hoa-pasteur', 'food');
insert into r16 select 'usage', menu_unlock_usage();
insert into results select 'first unlock consumes one', (v->>'unlocked')::boolean and not (v->>'already')::boolean and (v->>'used')::int = 1 and (v->>'limit')::int = 5 from r16 where k = 'first';
insert into results select 'reopening the same menu is idempotent (already, still 1 used)', (v->>'unlocked')::boolean and (v->>'already')::boolean and (v->>'used')::int = 1 from r16 where k = 'again';
insert into results select 'usage meter: 1 used of 5, not enforced', (v->>'used')::int = 1 and (v->>'limit')::int = 5 and not (v->>'enforced')::boolean from r16 where k = 'usage';
insert into results select 'one unlock row stored (no double count)', count(*) = 1 from menu_unlocks where establishment_id = 'pho-hoa-pasteur';
-- (b) no direct client writes
do $$ begin
  begin insert into menu_unlocks (user_id, establishment_id, experience, period_start) values ('00000000-0000-0000-0000-000000000020', 'pho-hoa-pasteur', 'food', '2020-01-01'); exception when others then null; end;
  begin update menu_unlocks set period_start = '2020-01-01'; exception when others then null; end;
  begin delete from menu_unlocks; exception when others then null; end;
end $$;
reset role;
insert into results select 'client cannot insert/update/delete menu_unlocks directly', count(*) = 1 and bool_and(period_start = menu_unlock_period_start()) from menu_unlocks where user_id = '00000000-0000-0000-0000-000000000020';
-- (c) read-own isolation
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000021';
insert into results select 'another member cannot read my unlocks', count(*) = 0 from menu_unlocks;
do $$ begin
  perform unlock_menu('no-such-place', 'food');
  insert into results values ('unknown establishment refused', false);
exception when others then insert into results values ('unknown establishment refused', sqlerrm = 'unknown_establishment'); end $$;
-- (d) enforcement off: a Free member may unlock more than 5 menus
do $$ declare e text; r jsonb; ok boolean := true; begin
  for e in select establishment_id from establishment_experiences where experience_id = 'food' order by 1 limit 7 loop
    r := unlock_menu(e, 'food'); ok := ok and (r->>'unlocked')::boolean;
  end loop;
  insert into results values ('limits off: Free unlocks 7 menus', ok and (menu_unlock_usage()->>'used')::int = 7);
end $$;
reset role;
set role anon;
do $$ begin
  perform unlock_menu('pho-hoa-pasteur', 'food');
  insert into results values ('guest cannot unlock', false);
exception when others then insert into results values ('guest cannot unlock', true); end $$;
reset role;
-- (e) enforcement on: Free refused above 5, re-opening an unlocked menu still allowed; Premium unlimited
update membership_settings set enforce_limits = true;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000022';
do $$ declare e text; r jsonb; n int := 0; refused jsonb; again jsonb; begin
  for e in select establishment_id from establishment_experiences where experience_id = 'food' order by 1 limit 6 loop
    r := unlock_menu(e, 'food');
    if (r->>'unlocked')::boolean then n := n + 1; else refused := r; end if;
  end loop;
  insert into results values ('enforced: Free unlocks exactly 5 menus', n = 5);
  insert into results values ('enforced: 6th unlock refused (unlocked=false, used 5, limit 5)', refused is not null and (refused->>'used')::int = 5 and (refused->>'limit')::int = 5);
  again := unlock_menu((select establishment_id from establishment_experiences where experience_id = 'food' order by 1 limit 1), 'food');
  insert into results values ('enforced: reopening an unlocked menu never consumes quota', (again->>'unlocked')::boolean and (again->>'already')::boolean and (again->>'used')::int = 5);
end $$;
reset role;
insert into results select 'refused unlock not stored', count(*) = 5 from menu_unlocks where user_id = '00000000-0000-0000-0000-000000000022';
insert into user_memberships (user_id, tier, source) values ('00000000-0000-0000-0000-000000000023', 'premium', 'test');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000023';
do $$ declare e text; ok boolean := true; begin
  for e in select establishment_id from establishment_experiences where experience_id = 'food' order by 1 limit 8 loop
    ok := ok and (unlock_menu(e, 'food')->>'unlocked')::boolean;
  end loop;
  insert into results values ('enforced: Premium unlocks are unlimited (limit null)', ok and menu_unlock_usage()->'limit' = 'null'::jsonb);
end $$;
reset role;
update membership_settings set enforce_limits = false;

-- (f) Founding Member programme (PO-approved): on by default; admin can switch it off; cap, single claim, paid refused
insert into results select 'founding programme on by default (cap 100, 90 days)', enabled and cap = 100 and duration_days = 90 from founding_programme;
set role anon;
insert into results select 'anon reads remaining founding places (count only)', founding_places_left() = 100;
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000007';
update founding_programme set enabled = false;
reset role;
insert into results select 'admin switches the founding programme off', not enabled from founding_programme;
insert into results select 'no remaining places shown while off', founding_places_left() is null;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000024';
do $$ begin
  perform claim_founding_membership();
  insert into results values ('founding claim refused while disabled', false);
exception when others then insert into results values ('founding claim refused while disabled', sqlerrm = 'founding_refused:disabled'); end $$;
update founding_programme set enabled = true;
reset role;
insert into results select 'customer cannot switch the founding programme on', not enabled from founding_programme;
insert into results select 'disabled refusal granted nothing', count(*) = 0 from user_memberships where user_id = '00000000-0000-0000-0000-000000000024';
-- admin enables it with a cap of 2 for the test
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000007';
update founding_programme set enabled = true, cap = 2;
reset role;
insert into results select 'admin enables the founding programme', enabled and cap = 2 from founding_programme;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000024';
insert into r16 select 'claim', claim_founding_membership();
insert into results select 'founding claim grants Premium', (v->>'claimed')::boolean and v->>'tier' = 'premium' from r16 where k = 'claim';
do $$ begin
  perform claim_founding_membership();
  insert into results values ('no double founding claim', false);
exception when others then insert into results values ('no double founding claim', sqlerrm = 'founding_refused:already_claimed'); end $$;
reset role;
insert into results select 'founding membership: premium, source founding, valid ~90 days', tier = 'premium' and source = 'founding' and valid_until between now() + interval '89 days' and now() + interval '91 days' from user_memberships where user_id = '00000000-0000-0000-0000-000000000024';
insert into results select 'founding grant audited', count(*) >= 1 from content_audit where table_name = 'user_memberships' and row_key = '00000000-0000-0000-0000-000000000024';
insert into results select 'founding member is Premium now', member_tier('00000000-0000-0000-0000-000000000024') = 'premium';
-- billing-tier member refused; an active (test) Premium member refused
insert into user_memberships (user_id, tier, source) values ('00000000-0000-0000-0000-000000000025', 'plus', 'billing');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000025';
do $$ begin
  perform claim_founding_membership();
  insert into results values ('billing-tier member refused', false);
exception when others then insert into results values ('billing-tier member refused', sqlerrm = 'founding_refused:already_member'); end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000023';
do $$ begin
  perform claim_founding_membership();
  insert into results values ('active Premium member refused', false);
exception when others then insert into results values ('active Premium member refused', sqlerrm = 'founding_refused:already_member'); end $$;
-- a second Free member takes the last place; the third is refused (cap 2)
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000021';
insert into r16 select 'claim2', claim_founding_membership();
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000026';
do $$ begin
  perform claim_founding_membership();
  insert into results values ('founding cap refusal', false);
exception when others then insert into results values ('founding cap refusal', sqlerrm = 'founding_refused:cap_reached'); end $$;
insert into results select 'member reads only own founding claim', count(*) = 0 from founding_claims;
do $$ begin
  begin insert into founding_claims (user_id, valid_until) values ('00000000-0000-0000-0000-000000000026', now()); exception when others then null; end;
end $$;
reset role;
insert into results select 'client cannot write founding_claims directly', count(*) = 2 from founding_claims;
-- expiry: the founding membership simply reverts to the default tier (no billing; Free pinned here); the place is not freed
update user_memberships set valid_until = now() - interval '1 second' where user_id = '00000000-0000-0000-0000-000000000024';
insert into results select 'expired founding membership reverts to the default tier (Free pinned)', member_tier('00000000-0000-0000-0000-000000000024') = 'free';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000026';
do $$ begin
  perform claim_founding_membership();
  insert into results values ('expiry does not free a founding place', false);
exception when others then insert into results values ('expiry does not free a founding place', sqlerrm = 'founding_refused:cap_reached'); end $$;
reset role;
update founding_programme set enabled = true, cap = 100;  -- migration default (on)

-- (g) Default member tier: Plus during development (migration default), Free when the PO flips it; grants win
reset role;
update membership_settings set default_tier = 'plus';  -- back to the migration default (pinned to Free for the 0014 tests)
insert into results select 'default member tier is Plus during development', default_tier = 'plus' from membership_settings;
insert into auth.users values ('00000000-0000-0000-0000-000000000030');
insert into results select 'no membership row → Plus (default tier)', member_tier('00000000-0000-0000-0000-000000000030') = 'plus'
  and member_limit('00000000-0000-0000-0000-000000000030', 'saved_references') = 150 and member_limit('00000000-0000-0000-0000-000000000030', 'menu_unlocks') = 30;
insert into results select 'expired grant → default tier (founding expiry reverts to Plus now)', member_tier('00000000-0000-0000-0000-000000000024') = 'plus';
insert into results select 'active founding Premium beats the default tier', member_tier('00000000-0000-0000-0000-000000000021') = 'premium';
insert into results select 'active test grant beats the default tier', member_tier('00000000-0000-0000-0000-000000000009') = 'plus' and member_tier('00000000-0000-0000-0000-000000000006') = 'premium';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000030';
insert into r16 select 'usage-default', menu_unlock_usage();
update membership_settings set default_tier = 'premium';
reset role;
insert into results select 'unlock meter uses the default tier quota (30)', (v->>'limit')::int = 30 from r16 where k = 'usage-default';
insert into results select 'customer cannot change the default tier', default_tier = 'plus' from membership_settings;
-- the PO flips the default back to Free (admin data change)
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000007';
update membership_settings set default_tier = 'free';
reset role;
insert into results select 'default_tier flipped to free → no-row member is Free', member_tier('00000000-0000-0000-0000-000000000030') = 'free' and member_limit('00000000-0000-0000-0000-000000000030', 'menu_unlocks') = 5;
insert into results select 'flip: expired grant → Free', member_tier('00000000-0000-0000-0000-000000000024') = 'free';
do $$ begin
  update membership_settings set default_tier = 'gold';
  insert into results values ('unknown default tier rejected', false);
exception when check_violation then insert into results values ('unknown default tier rejected', true); end $$;
update membership_settings set default_tier = 'plus';
-- 0017 info reports ---------------------------------------------------------------------------------------
-- "Report incorrect information": anyone files a NEW report; only staff read all and triage; no client deletes.
reset role;
insert into auth.users values ('00000000-0000-0000-0000-000000000017');
create temp table r17_before as select (select name from restaurants where id = 'pho-hoa-pasteur') as name, (select address from restaurants where id = 'pho-hoa-pasteur') as address;
grant select on r17_before to anon, authenticated;
-- (a) guest: insert allowed (return=minimal), cannot set status / reviewer / reporter / photo, cannot read back
set role anon;
set request.jwt.claim.sub = '';
insert into info_reports (establishment_id, experience, category, details, evidence_url, contact_email)
  values ('pho-hoa-pasteur', 'food', 'incorrect-hours', 'Closes at 21:00 now, not 22:00.', 'https://example.com/post', 'guest@example.com');
do $$ begin
  begin insert into info_reports (establishment_id, experience, category, details, status) values ('pho-hoa-pasteur', 'food', 'other', 'forced resolved status', 'resolved');
  insert into results values ('guest cannot file a report as resolved', false);
  exception when others then insert into results values ('guest cannot file a report as resolved', true); end;
  begin insert into info_reports (establishment_id, experience, category, details, reviewed_by, reviewed_at, resolution_note) values ('pho-hoa-pasteur', 'food', 'other', 'forged reviewer fields', '00000000-0000-0000-0000-000000000007', now(), 'ok');
  insert into results values ('guest cannot set reviewer fields', false);
  exception when others then insert into results values ('guest cannot set reviewer fields', true); end;
  begin insert into info_reports (establishment_id, experience, category, details, reporter_id) values ('pho-hoa-pasteur', 'food', 'other', 'impersonating a user', '00000000-0000-0000-0000-000000000006');
  insert into results values ('guest cannot attribute a report to a user', false);
  exception when others then insert into results values ('guest cannot attribute a report to a user', true); end;
  begin insert into info_reports (establishment_id, experience, category, details, evidence_photo_path) values ('pho-hoa-pasteur', 'food', 'incorrect-photo', 'photo without account', '00000000-0000-0000-0000-000000000006/x.jpg');
  insert into results values ('guest cannot attach a photo path', false);
  exception when others then insert into results values ('guest cannot attach a photo path', true); end;
  begin insert into info_reports (establishment_id, experience, category, details) values ('pho-hoa-pasteur', 'food', 'hacked', 'unknown category here');
  insert into results values ('unknown report category rejected', false);
  exception when check_violation then insert into results values ('unknown report category rejected', true); end;
  begin insert into info_reports (establishment_id, experience, category, details) values ('pho-hoa-pasteur', 'food', 'other', 'x');
  insert into results values ('too-short details rejected', false);
  exception when check_violation then insert into results values ('too-short details rejected', true); end;
  begin insert into info_reports (establishment_id, experience, category, details) values ('pho-hoa-pasteur', 'food', 'other', repeat('x', 2001));
  insert into results values ('too-long details rejected', false);
  exception when check_violation then insert into results values ('too-long details rejected', true); end;
  begin insert into info_reports (establishment_id, experience, category, details, evidence_url) values ('pho-hoa-pasteur', 'food', 'other', 'javascript evidence', 'javascript:alert(1)');
  insert into results values ('non-http evidence URL rejected', false);
  exception when check_violation then insert into results values ('non-http evidence URL rejected', true); end;
  begin insert into info_reports (establishment_id, experience, category, details) values ('no-such-venue', 'food', 'other', 'venue does not exist');
  insert into results values ('report on unknown establishment rejected', false);
  exception when others then insert into results values ('report on unknown establishment rejected', true); end;
end $$;
insert into results select 'guest cannot read reports (not even their own)', count(*) = 0 from info_reports;
do $$ begin
  begin update info_reports set status = 'resolved'; exception when others then null; end;
  begin delete from info_reports; exception when others then null; end;
end $$;
reset role;
insert into results select 'guest report stored as new, unattributed, unreviewed', count(*) = 1 and bool_and(status = 'new' and reporter_id is null and reviewed_by is null and reviewed_at is null)
  from info_reports where establishment_id = 'pho-hoa-pasteur' and category = 'incorrect-hours';
insert into results select 'guest update/delete had no effect', count(*) = 1 and bool_and(status = 'new') from info_reports;
-- (b) signed-in customer: report attributed to them, photo only from own folder, reads own reports only
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000017';
insert into storage.objects (bucket_id, name) values ('report-evidence', '00000000-0000-0000-0000-000000000017/r1.jpg');
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('report-evidence', '00000000-0000-0000-0000-000000000006/r1.jpg');
  insert into results values ('report evidence upload only into own folder', false);
  exception when others then insert into results values ('report evidence upload only into own folder', true); end;
end $$;
insert into results select 'reporter cannot read evidence (staff only)', count(*) = 0 from storage.objects where bucket_id = 'report-evidence';
insert into info_reports (establishment_id, establishment_name, experience, category, details, evidence_photo_path)
  values ('pho-hoa-pasteur', 'Phở Hòa Pasteur', 'food', 'incorrect-photo', 'The header photo is another shop.', '00000000-0000-0000-0000-000000000017/r1.jpg');
insert into info_reports (establishment_id, experience, category, details) values ('pickoland-thao-dien', 'sport', 'incorrect-phone', 'Phone number rings a different business.');
do $$ begin
  begin insert into info_reports (establishment_id, experience, category, details, evidence_photo_path) values ('pho-hoa-pasteur', 'food', 'incorrect-photo', 'someone else folder photo', '00000000-0000-0000-0000-000000000006/r1.jpg');
  insert into results values ('reporter cannot attach a photo from another folder', false);
  exception when others then insert into results values ('reporter cannot attach a photo from another folder', true); end;
end $$;
insert into results select 'signed-in report attributed to the caller', count(*) = 2 and bool_and(reporter_id = '00000000-0000-0000-0000-000000000017') from info_reports;
insert into results select 'reporter reads own reports only', count(*) = 2 from info_reports;
update info_reports set status = 'resolved', resolution_note = 'self-resolved';
reset role;
insert into results select 'reporter cannot triage own report', count(*) = 0 from info_reports where status <> 'new';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000006';  -- another customer (Premium)
insert into results select 'other customer (even Premium) cannot read reports', count(*) = 0 from info_reports;
update info_reports set status = 'rejected';
reset role;
insert into results select 'non-staff update had no effect', count(*) = 0 from info_reports where status <> 'new';
-- (c) abuse guard: 10 per signed-in reporter / 24 h; 5 guest reports per establishment / hour
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000017';
insert into info_reports (establishment_id, experience, category, details) select 'pho-hoa-pasteur', 'food', 'other', 'burst report ' || g from generate_series(1, 8) g;
do $$ begin
  insert into info_reports (establishment_id, experience, category, details) values ('pho-hoa-pasteur', 'food', 'other', 'eleventh report today');
  insert into results values ('11th report in 24 h refused', false);
exception when others then insert into results values ('11th report in 24 h refused', sqlerrm like 'report_rate_limited:reporter%'); end $$;
reset role;
set role anon;
set request.jwt.claim.sub = '';
insert into info_reports (establishment_id, experience, category, details) select 'banh-mi-huynh-hoa', 'food', 'other', 'guest burst ' || g from generate_series(1, 5) g;
do $$ begin
  insert into info_reports (establishment_id, experience, category, details) values ('banh-mi-huynh-hoa', 'food', 'other', 'sixth guest report');
  insert into results values ('6th guest report per establishment per hour refused', false);
exception when others then insert into results values ('6th guest report per establishment per hour refused', sqlerrm like 'report_rate_limited:establishment%'); end $$;
insert into info_reports (establishment_id, experience, category, details) values ('pho-hoa-pasteur', 'food', 'other', 'another venue still accepted');
reset role;
insert into results select 'guest limit is per establishment', count(*) = 2 from info_reports where reporter_id is null and establishment_id = 'pho-hoa-pasteur';
-- (d) staff: a reviewer reads all + evidence and triages (stamped + audited); report body immutable; no delete
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000008';  -- reviewer
insert into results select 'staff reads every report', count(*) = 17 from info_reports;
insert into results select 'staff reads report evidence', count(*) = 1 from storage.objects where bucket_id = 'report-evidence';
update info_reports set status = 'reviewing', resolution_note = 'Checking the venue page.' where category = 'incorrect-photo';
do $$ begin
  update info_reports set details = 'rewritten by staff' where category = 'incorrect-photo';
  insert into results values ('report body cannot be rewritten', false);
exception when others then insert into results values ('report body cannot be rewritten', true); end $$;
do $$ begin
  update info_reports set status = 'archived' where category = 'incorrect-photo';
  insert into results values ('unknown report status rejected', false);
exception when check_violation then insert into results values ('unknown report status rejected', true); end $$;
delete from info_reports;
reset role;
insert into results select 'staff triage stamped with reviewer + time', status = 'reviewing' and reviewed_by = '00000000-0000-0000-0000-000000000008' and reviewed_at is not null and resolution_note = 'Checking the venue page.'
  from info_reports where category = 'incorrect-photo';
insert into results select 'staff status change audited', count(*) = 1 from content_audit c join info_reports r on c.row_key = r.id::text
  where c.table_name = 'info_reports' and r.category = 'incorrect-photo' and c.action = 'UPDATE' and c.changed_by = '00000000-0000-0000-0000-000000000008' and c.new_row->>'status' = 'reviewing';
insert into results select 'no client can delete reports', count(*) = 17 from info_reports;
insert into results select 'reports never change the listing', r.name = b.name and r.address = b.address from restaurants r, r17_before b where r.id = 'pho-hoa-pasteur';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000007';  -- admin resolves
update info_reports set status = 'resolved', resolution_note = 'Photo removed by editor.' where category = 'incorrect-photo';
reset role;
insert into results select 'admin resolves a report', status = 'resolved' and reviewed_by = '00000000-0000-0000-0000-000000000007' from info_reports where category = 'incorrect-photo';
insert into results select 'info_reports trigger functions not executable by API roles', not has_function_privilege('anon', 'info_report_before_insert()', 'execute')
  and not has_function_privilege('anon', 'audit_info_report()', 'execute') and not has_function_privilege('anon', 'info_report_before_update()', 'execute');
-- end 0017 info reports -----------------------------------------------------------------------------------

-- 0018 KEX-01: membership lookups bound to the caller -----------------------------------------------------
reset role;
insert into results select 'KEX-01: uid-taking membership lookups not executable by API roles',
  not has_function_privilege('authenticated', 'member_tier(uuid)', 'execute') and not has_function_privilege('anon', 'member_tier(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'member_limit(uuid, text)', 'execute') and not has_function_privilege('anon', 'member_limit(uuid, text)', 'execute')
  and not has_function_privilege('authenticated', 'member_stored_tier(uuid)', 'execute') and not has_function_privilege('anon', 'member_stored_tier(uuid)', 'execute');
insert into results select 'KEX-01: no SECURITY DEFINER function taking a uuid is executable by API roles',
  not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
              where n.nspname = 'public' and p.prosecdef and 'uuid'::regtype = any (p.proargtypes::regtype[])
                and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute')));
create temp table r18 (k text, v text);
grant all on r18 to anon, authenticated;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000030';
do $$ begin
  perform member_tier('00000000-0000-0000-0000-000000000006');
  insert into r18 values ('other-tier', 'leaked');
exception when insufficient_privilege then insert into r18 values ('other-tier', 'denied'); end $$;
do $$ begin
  perform member_limit('00000000-0000-0000-0000-000000000006', 'saved_references');
  insert into r18 values ('other-limit', 'leaked');
exception when insufficient_privilege then insert into r18 values ('other-limit', 'denied'); end $$;
do $$ begin
  perform member_stored_tier('00000000-0000-0000-0000-000000000006');
  insert into r18 values ('other-stored', 'leaked');
exception when insufficient_privilege then insert into r18 values ('other-stored', 'denied'); end $$;
insert into r18 select 'my-tier', my_member_tier();
insert into r18 select 'my-limit', my_member_limit('saved_references')::text;
reset role;
set role anon;
set request.jwt.claim.sub = '';
do $$ begin
  perform my_member_tier();
  insert into r18 values ('anon-my-tier', 'allowed');
exception when others then insert into r18 values ('anon-my-tier', 'denied'); end $$;
reset role;
insert into results select 'KEX-01: member cannot look up another member''s tier, limit or stored tier',
  (select count(*) from r18 where k in ('other-tier', 'other-limit', 'other-stored') and v = 'denied') = 3;
insert into results select 'KEX-01: my_member_tier()/my_member_limit() answer for the caller',
  (select v from r18 where k = 'my-tier') = member_tier('00000000-0000-0000-0000-000000000030')
  and (select v from r18 where k = 'my-limit') is not distinct from member_limit('00000000-0000-0000-0000-000000000030', 'saved_references')::text;
insert into results select 'KEX-01: guests cannot call my_member_tier()', v = 'denied' from r18 where k = 'anon-my-tier';
-- end 0018 ------------------------------------------------------------------------------------------------
-- 0019 D94: link price unit --------------------------------------------------------------------------------
reset role;
do $$ begin
  update dish_restaurant_links set price_unit = 'bowl' where price_min_vnd is null and dish_id = (select dish_id from dish_restaurant_links where price_min_vnd is null limit 1)
    and restaurant_id = (select restaurant_id from dish_restaurant_links where price_min_vnd is null limit 1);
  insert into results values ('D94: a price unit without a price is rejected', false);
exception when check_violation then insert into results values ('D94: a price unit without a price is rejected', true); end $$;
do $$ declare d text; r text; begin
  select dish_id, restaurant_id into d, r from dish_restaurant_links where price_min_vnd is not null limit 1;
  update dish_restaurant_links set price_unit = 'bowl' where dish_id = d and restaurant_id = r;
  insert into results select 'D94: a price unit with a price is stored', price_unit = 'bowl' from dish_restaurant_links where dish_id = d and restaurant_id = r;
  update dish_restaurant_links set price_unit = null where dish_id = d and restaurant_id = r;
end $$;
set role anon;
insert into results select 'D94: anon can read price_unit', count(price_unit) >= 0 from dish_restaurant_links;
reset role;
-- end 0019 ------------------------------------------------------------------------------------------------
-- 0020 D99: Partner Portal --------------------------------------------------------------------------------------
reset role;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000101', 'owner@example.com', now()),
  ('00000000-0000-0000-0000-000000000102', 'claimant@example.com', now()),
  ('00000000-0000-0000-0000-000000000103', 'unverified@example.com', null),
  ('00000000-0000-0000-0000-000000000104', 'newowner@example.com', now()),
  ('00000000-0000-0000-0000-000000000105', 'partneradmin@example.com', now());
insert into user_roles values ('00000000-0000-0000-0000-000000000105', 'admin');
create temp table ptok (k text primary key, v text);
grant all on ptok to anon, authenticated;
-- (a) anon: nothing private is readable; an unknown token is just "invalid"
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'P: anon cannot read partner access', count(*) = 0 from partner_access;
insert into results select 'P: anon cannot read invitations', count(*) = 0 from partner_invitations;
insert into results select 'P: unknown invitation token is invalid', peek_partner_invitation('nope')->>'status' = 'invalid';
do $$ begin
  begin perform request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567"}'::jsonb); insert into results values ('P: anon cannot request an invitation', false);
  exception when others then insert into results values ('P: anon cannot request an invitation', true); end;
end $$;
reset role;
-- (b) Flow 1: an unverified account is refused; a verified owner asks for an invitation
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000103';
do $$ begin
  begin perform request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567"}'::jsonb); insert into results values ('P: unverified contact cannot request', false);
  exception when others then insert into results values ('P: unverified contact cannot request', sqlerrm like '%contact_not_verified%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
insert into ptok select 'req', request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567"}'::jsonb)::text;
insert into results select 'P: owner sees own request', count(*) = 1 from partner_invitation_requests;
insert into results select 'P: request keeps the contact details', contact_phone = '0901 234 567' and full_name = 'Nguyễn Văn A' and checks = '{}' from partner_invitation_requests;
do $$ begin
  begin perform request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A"}'::jsonb); insert into results values ('P: a contact phone is required', false);
  exception when others then insert into results values ('P: a contact phone is required', sqlerrm like '%contact_required%'); end;
  begin perform request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567","mst":"12AB"}'::jsonb); insert into results values ('P: a malformed MST is refused', false);
  exception when others then insert into results values ('P: a malformed MST is refused', sqlerrm like '%bad_details%'); end;
  begin perform request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567","shop_link":"javascript:alert(1)"}'::jsonb); insert into results values ('P: a non-http shop link is refused', false);
  exception when others then insert into results values ('P: a non-http shop link is refused', sqlerrm like '%bad_details%'); end;
  begin perform set_partner_request_checks((select v from ptok where k = 'req'), array['contacted']); insert into results values ('P: non-staff cannot tick request checks', false);
  exception when others then insert into results values ('P: non-staff cannot tick request checks', true); end;
end $$;
insert into results select 'P: sending again fills in the open request', request_partner_invitation('pho-hoa-pasteur', 'owner',
  '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567","mst":"0312345678","contact_email":"Shop@Example.com"}'::jsonb)::text = (select v from ptok where k = 'req');
insert into results select 'P: details updated, one open request', count(*) = 1 and bool_and(mst = '0312345678' and contact_email = 'shop@example.com') from partner_invitation_requests where status = 'new';
do $$ begin
  begin insert into partner_access (establishment_id, user_id, source) values ('pho-hoa-pasteur', '00000000-0000-0000-0000-000000000101', 'invitation');
    insert into results values ('P: partner cannot grant themselves access', false);
  exception when others then insert into results values ('P: partner cannot grant themselves access', true); end;
end $$;
do $$ begin
  begin perform create_partner_invitation('pho-hoa-pasteur', 'owner@example.com', 'self-invite attempt'); insert into results values ('P: non-staff cannot create invitations', false);
  exception when others then insert into results values ('P: non-staff cannot create invitations', true); end;
end $$;
-- (c) Admin verifies and invites from the request; the token works once, only for the invited email
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'P: staff see the request queue', count(*) = 1 from partner_invitation_requests where status = 'new';
select set_partner_request_checks((select v from ptok where k = 'req'), array['contacted', 'own_channel']);
insert into results select 'P: staff record the checks done', checks = array['contacted', 'own_channel'] from partner_invitation_requests where id = (select v::uuid from ptok where k = 'req');
do $$ begin
  begin perform set_partner_request_checks((select v from ptok where k = 'req'), array['made_up']); insert into results values ('P: unknown check names are refused', false);
  exception when others then insert into results values ('P: unknown check names are refused', sqlerrm like '%bad_checks%'); end;
end $$;
insert into ptok select 'tok', create_partner_invitation('pho-hoa-pasteur', 'Owner@Example.com', 'Called the published number on 4 Dec.', 'owner', (select v from ptok where k = 'req'));
insert into results select 'P: request marked invited', status = 'invited' from partner_invitation_requests where id = (select v::uuid from ptok where k = 'req');
insert into results select 'P: only the token hash is stored', count(*) = 1 from partner_invitations where token_hash <> (select v from ptok where k = 'tok') and char_length(token_hash) = 64;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
insert into results select 'P: peek shows a valid invite but not the email', (peek_partner_invitation((select v from ptok where k = 'tok'))->>'status') = 'valid'
  and (peek_partner_invitation((select v from ptok where k = 'tok'))->>'email_matches')::boolean = false
  and peek_partner_invitation((select v from ptok where k = 'tok'))->>'email_hint' = 'o•••@example.com';
do $$ begin
  begin perform accept_partner_invitation((select v from ptok where k = 'tok')); insert into results values ('P: another account cannot accept', false);
  exception when others then insert into results values ('P: another account cannot accept', sqlerrm like '%email_mismatch%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
insert into results select 'P: invited owner accepts', accept_partner_invitation((select v from ptok where k = 'tok')) = 'pho-hoa-pasteur';
insert into results select 'P: owner is now a partner', is_partner_of('pho-hoa-pasteur') and not is_partner_of('banh-mi-huynh-hoa');
do $$ begin
  begin perform accept_partner_invitation((select v from ptok where k = 'tok')); insert into results values ('P: invitation works once', false);
  exception when others then insert into results values ('P: invitation works once', true); end;
end $$;
insert into results select 'P: owner lists own listing', count(*) = 1 from my_partner_listings();
insert into results select 'P: listing shows the draft save time (0022)', count(*) = 1 from my_partner_listings() where (has_draft and draft_updated_at is not null) or (not has_draft and draft_updated_at is null);
-- (d) Flow 2: draft (validated), page-complete check, publish directly, notification on name change
do $$ begin
  begin insert into partner_drafts (establishment_id, content) values ('pho-hoa-pasteur', '{"menu_secret":"x"}'); insert into results values ('P: unknown draft keys rejected', false);
  exception when check_violation then insert into results values ('P: unknown draft keys rejected', true); end;
end $$;
insert into partner_drafts (establishment_id, content) values ('pho-hoa-pasteur', '{"name":"Phở Hòa Pasteur (test)","phone":"028 3829 7943","hours":{"mon":[["06:00","22:00"]]}}');
insert into results select 'P: draft stamped with the editor', updated_by = '00000000-0000-0000-0000-000000000101' from partner_drafts where establishment_id = 'pho-hoa-pasteur';
insert into results select 'P: publish succeeds', (publish_partner_page('pho-hoa-pasteur')->>'name_or_address_changed')::boolean;
insert into results select 'P: name change emails every partner (outbox)', count(*) = 1 from partner_notifications where kind = 'name-address-changed';
update partner_drafts set content = '{"name":"Phở Hòa Pasteur (test)","phone":"028 3829 7943","hours":{"mon":[["06:00","23:00"]]},"lat":21.03,"lon":105.85}' where establishment_id = 'pho-hoa-pasteur';
do $$ begin
  begin perform publish_partner_page('pho-hoa-pasteur'); insert into results values ('P: a pin outside HCMC is refused', false);
  exception when others then insert into results values ('P: a pin outside HCMC is refused', sqlerrm like '%outside_hcmc%'); end;
end $$;
update partner_drafts set content = '{"name":"Phở Hòa Pasteur (test)","phone":"028 3829 7943","hours":{"mon":[["06:00","23:00"]]}}' where establishment_id = 'pho-hoa-pasteur';
insert into results select 'P: second publish without name change sends no email', not (publish_partner_page('pho-hoa-pasteur')->>'name_or_address_changed')::boolean
  and (select count(*) from partner_notifications where kind = 'name-address-changed') = 1;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000103';
do $$ begin
  begin update partner_drafts set content = '{}' where establishment_id = 'pho-hoa-pasteur'; exception when others then null; end;
  begin perform publish_partner_page('pho-hoa-pasteur'); insert into results values ('P: non-partner cannot publish', false);
  exception when others then insert into results values ('P: non-partner cannot publish', true); end;
end $$;
insert into results select 'P: non-partner cannot read the draft', count(*) = 0 from partner_drafts;
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'P: anon reads the published overlay', content->'hours'->'mon'->0->>1 = '23:00' from partner_publications where establishment_id = 'pho-hoa-pasteur';
insert into results select 'P: anon cannot read publication history', count(*) = 0 from partner_publication_history;
reset role;
-- (e) Admin removes the latest update (previous version back), hides and unhides; partners are told why
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select remove_partner_update('pho-hoa-pasteur', 'Hours do not match the venue sign.');
insert into results select 'P: removing an update restores the previous version', content->'hours'->'mon'->0->>1 = '22:00' from partner_publications where establishment_id = 'pho-hoa-pasteur';
select set_partner_page_hidden('pho-hoa-pasteur', true, 'Reported closed; checking.');
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'P: hidden overlay is not public', count(*) = 0 from partner_publications where establishment_id = 'pho-hoa-pasteur';
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
insert into results select 'P: owner still sees own hidden page', count(*) = 1 from partner_publications;
insert into results select 'P: owner told about removal and hiding', count(*) = 2 from partner_notifications where kind in ('update-removed', 'page-hidden');
do $$ begin
  begin perform set_partner_page_hidden('pho-hoa-pasteur', false, ''); insert into results values ('P: partner cannot unhide', false);
  exception when others then insert into results values ('P: partner cannot unhide', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select set_partner_page_hidden('pho-hoa-pasteur', false, null);
-- (f) Flow 5: a listing with an owner cannot be requested; the claimant opens a dispute; Admin moves access
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
do $$ begin
  begin perform request_partner_invitation('pho-hoa-pasteur', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567"}'::jsonb); insert into results values ('P: owned listing goes to dispute, not request', false);
  exception when others then insert into results values ('P: owned listing goes to dispute, not request', sqlerrm like '%listing_has_owner%'); end;
end $$;
insert into ptok select 'disp', open_partner_dispute('pho-hoa-pasteur', 'owner', 'I opened this restaurant in 1968; licence attached.')::text;
insert into results select 'P: claimant reads own dispute only', count(*) = 1 from partner_disputes;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
insert into results select 'P: current owner cannot read the dispute evidence', count(*) = 0 from partner_disputes;
insert into results select 'P: current owner notified of the dispute', count(*) = 1 from partner_notifications where kind = 'dispute-opened';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select decide_partner_dispute((select v from ptok where k = 'disp'), 'claimant', 'Licence and phone call confirm the claimant.');
insert into results select 'P: dispute moves access to the claimant', (select count(*) from partner_access where establishment_id = 'pho-hoa-pasteur' and revoked_at is null) = 1
  and (select user_id from partner_access where establishment_id = 'pho-hoa-pasteur' and revoked_at is null) = '00000000-0000-0000-0000-000000000102';
-- (g) Flow 4 transfer: owner asks, Admin approves (invite), new owner accepts, old access ends
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
do $$ begin
  begin perform request_partner_transfer('pho-hoa-pasteur', 'newowner@example.com', 'sold'); insert into results values ('P: former owner cannot transfer', false);
  exception when others then insert into results values ('P: former owner cannot transfer', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
insert into ptok select 'tr', request_partner_transfer('pho-hoa-pasteur', 'NewOwner@example.com', 'Selling the shop.')::text;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into ptok select 'trtok', decide_partner_transfer((select v from ptok where k = 'tr'), true, 'Called both owners; sale confirmed.');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
select accept_partner_invitation((select v from ptok where k = 'trtok'));
insert into results select 'P: transfer completes on acceptance', (select status from partner_transfers where id = (select v::uuid from ptok where k = 'tr')) = 'completed'
  and (select user_id from partner_access where establishment_id = 'pho-hoa-pasteur' and revoked_at is null) = '00000000-0000-0000-0000-000000000104'
  and (select count(*) from partner_access where establishment_id = 'pho-hoa-pasteur' and revoked_at is null) = 1;
-- (h) phone verification switch (off until an SMS provider is approved)
reset role;
update partner_settings set require_phone_verification = true;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
do $$ begin
  begin perform request_partner_invitation('banh-mi-huynh-hoa', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567"}'::jsonb); insert into results values ('P: phone required when the setting is on', false);
  exception when others then insert into results values ('P: phone required when the setting is on', sqlerrm like '%contact_not_verified%'); end;
end $$;
reset role;
update partner_settings set require_phone_verification = false;
insert into results select 'P: access changes are audited', count(*) >= 3 from content_audit where table_name = 'partner_access';
insert into results select 'P: partner trigger functions not executable by API roles', not has_function_privilege('authenticated', 'audit_partner_row()', 'execute')
  and not has_function_privilege('authenticated', 'partner_require_contact()', 'execute') and not has_function_privilege('anon', 'partner_notify(text, uuid, text, jsonb)', 'execute');
-- 0023 D102: team — the owner (now 104 on pho-hoa-pasteur) invites a manager; managers edit but cannot run the team
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
insert into ptok select 'mgr', invite_partner_manager('pho-hoa-pasteur', 'Owner@Example.com');
insert into results select 'T: owner sees the pending manager invite', count(*) = 1 from jsonb_array_elements(partner_team('pho-hoa-pasteur')->'invites') i where i->>'email' = 'owner@example.com';
do $$ begin
  begin perform invite_partner_manager('pho-hoa-pasteur', 'newowner@example.com'); insert into results values ('T: cannot invite an existing member', false);
  exception when others then insert into results values ('T: cannot invite an existing member', sqlerrm like '%already_member%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
do $$ begin
  begin perform invite_partner_manager('pho-hoa-pasteur', 'x@example.com'); insert into results values ('T: non-owner cannot invite', false);
  exception when others then insert into results values ('T: non-owner cannot invite', true); end;
  begin perform partner_team('pho-hoa-pasteur'); insert into results values ('T: outsiders cannot read the team', false);
  exception when others then insert into results values ('T: outsiders cannot read the team', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
select accept_partner_invitation((select v from ptok where k = 'mgr'));
insert into results select 'T: invited manager gets manager access', count(*) = 1 from partner_access where establishment_id = 'pho-hoa-pasteur' and user_id = '00000000-0000-0000-0000-000000000101' and role = 'manager' and revoked_at is null;
insert into results select 'T: manager sees the team', jsonb_array_length(partner_team('pho-hoa-pasteur')->'members') = 2;
do $$ begin
  begin perform invite_partner_manager('pho-hoa-pasteur', 'y@example.com'); insert into results values ('T: manager cannot invite', false);
  exception when others then insert into results values ('T: manager cannot invite', sqlerrm like '%not_owner%'); end;
  begin perform remove_partner_manager('pho-hoa-pasteur', '00000000-0000-0000-0000-000000000104'); insert into results values ('T: manager cannot remove the owner', false);
  exception when others then insert into results values ('T: manager cannot remove the owner', true); end;
  begin perform request_partner_transfer('pho-hoa-pasteur', 'z@example.com', 'x'); insert into results values ('T: manager cannot transfer ownership', false);
  exception when others then insert into results values ('T: manager cannot transfer ownership', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
insert into ptok select 'mgr2', invite_partner_manager('pho-hoa-pasteur', 'later@example.com');
select revoke_partner_manager_invite((select (i->>'id') from jsonb_array_elements(partner_team('pho-hoa-pasteur')->'invites') i where i->>'email' = 'later@example.com'));
insert into results select 'T: owner cancels a pending invite', peek_partner_invitation((select v from ptok where k = 'mgr2'))->>'status' = 'revoked';
select remove_partner_manager('pho-hoa-pasteur', '00000000-0000-0000-0000-000000000101');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000101';
insert into results select 'T: removed manager loses access and is told', not is_partner_of('pho-hoa-pasteur')
  and exists (select 1 from partner_notifications where kind = 'manager-removed');
reset role;
-- 0025 D107/D108: structured menus (nail services, dish catalogue links)
reset role;
insert into results select 'S: content accepts nail service fields and booking methods', partner_content_valid('{"walk_in":true,"zalo":"0901 234 567","offers":[{"kind":"service","title":"Sơn gel tay","group":"Tay","duration_min":45,"price_type":"from","price_vnd":150000},{"kind":"service","title":"Đính đá","addon_of":"Sơn gel tay","price_type":"per_nail","price_vnd":10000}]}'::jsonb);
insert into results select 'S: price range must go up', not partner_content_valid('{"offers":[{"kind":"service","title":"Đắp gel","price_type":"range","price_vnd":300000,"price_max_vnd":200000}]}'::jsonb);
insert into results select 'S: odd Zalo values and walk_in types refused', not partner_content_valid('{"zalo":"javascript:alert(1)"}'::jsonb) and not partner_content_valid('{"walk_in":"yes"}'::jsonb);
insert into results select 'S: bad catalogue id format refused', not partner_content_valid('{"offers":[{"kind":"dish","title":"Phở","catalogue_id":"Pho Bo!"}]}'::jsonb);
update restaurants set venue_type = 'nail salon' where id = 'banh-mi-huynh-hoa';
insert into results select 'S: nail page needs a main service with a duration', 'service_duration' = any(partner_page_missing('banh-mi-huynh-hoa', '{"walk_in":true}'::jsonb));
insert into results select 'S: nail page complete with a timed service and walk-in', not ('service_duration' = any(m) or 'booking_method' = any(m))
  from (select partner_page_missing('banh-mi-huynh-hoa', '{"walk_in":true,"offers":[{"kind":"service","title":"Sơn gel tay","duration_min":45}]}'::jsonb) m) x;
insert into results select 'S: an add-on alone does not count as a service', 'service_duration' = any(partner_page_missing('banh-mi-huynh-hoa', '{"walk_in":true,"offers":[{"kind":"service","title":"Đính đá","addon_of":"Sơn gel","duration_min":10}]}'::jsonb));
update restaurants set venue_type = 'restaurant' where id = 'banh-mi-huynh-hoa';
insert into results select 'S: restaurant page has no nail rule', not ('service_duration' = any(partner_page_missing('banh-mi-huynh-hoa', '{}'::jsonb)));
insert into results select 'S: dish link must name a real catalogue dish', 'unknown_dish' = any(partner_page_missing('banh-mi-huynh-hoa', '{"offers":[{"kind":"dish","title":"Phở","catalogue_id":"not-a-dish"}]}'::jsonb))
  and not ('unknown_dish' = any(partner_page_missing('banh-mi-huynh-hoa', '{"offers":[{"kind":"dish","title":"Phở bò tái","catalogue_id":"pho-sai-gon","variant":"Tái"}]}'::jsonb)));
-- 0026 S6-04: "My business isn't listed" — submit, duplicate check, Admin links (invite) or declines
reset role;
insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-000000000106', 'newbiz@example.com', now());
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'N: anon cannot read submissions', count(*) = 0 from partner_business_submissions;
do $$ begin
  begin perform submit_partner_business('{"business_name":"Cơm Tấm Mới","address":"12 Lê Lợi, Bến Nghé","full_name":"Trần B","contact_phone":"0902 222 333"}'::jsonb); insert into results values ('N: anon cannot submit', false);
  exception when others then insert into results values ('N: anon cannot submit', true); end;
end $$;
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000103';
do $$ begin
  begin perform submit_partner_business('{"business_name":"Cơm Tấm Mới","address":"12 Lê Lợi, Bến Nghé","full_name":"Trần B","contact_phone":"0902 222 333"}'::jsonb); insert into results values ('N: unverified contact cannot submit', false);
  exception when others then insert into results values ('N: unverified contact cannot submit', sqlerrm like '%contact_not_verified%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000106';
do $$ begin
  begin perform submit_partner_business('{"business_name":"Cơm Tấm Mới","address":"12 Lê Lợi, Bến Nghé","full_name":"Trần B"}'::jsonb); insert into results values ('N: contact phone required', false);
  exception when others then insert into results values ('N: contact phone required', sqlerrm like '%contact_required%'); end;
  begin perform submit_partner_business('{"address":"12 Lê Lợi, Bến Nghé","full_name":"Trần B","contact_phone":"0902 222 333"}'::jsonb); insert into results values ('N: business name required', false);
  exception when others then insert into results values ('N: business name required', sqlerrm like '%business_required%'); end;
  begin perform submit_partner_business('{"business_name":"Cơm Tấm Mới","address":"12 Lê Lợi, Bến Nghé","full_name":"Trần B","contact_phone":"0902 222 333","maps_link":"javascript:alert(1)"}'::jsonb); insert into results values ('N: non-https maps link refused', false);
  exception when others then insert into results values ('N: non-https maps link refused', sqlerrm like '%bad_details%'); end;
end $$;
-- a business with the same name as a listing is flagged as a possible duplicate (submitting is still allowed)
insert into ptok select 'dup', submit_partner_business('{"business_name":"cơm tấm ba ghiền","address":"84 Đặng Văn Ngữ","full_name":"Trần B","contact_phone":"0902 222 333","experience_id":"food"}'::jsonb)::text;
insert into results select 'N: same name flagged as a possible duplicate', (select v::jsonb from ptok where k = 'dup')->'possible_duplicates' @> '[{"id":"com-tam-ba-ghien"}]'::jsonb
  and 'com-tam-ba-ghien' = any(possible_duplicates) from partner_business_submissions where id = ((select v::jsonb from ptok where k = 'dup')->>'id')::uuid;
insert into ptok select 'new', (submit_partner_business('{"business_name":"Tiệm Nail Hoa Mai Thử Nghiệm","address":"999 Đường Thử Nghiệm, Thảo Điền","full_name":"Trần B","contact_phone":"0902 222 333","experience_id":"beauty","mst":"0312345678"}'::jsonb))->>'id';
insert into results select 'N: a new name has no duplicates', possible_duplicates = '{}' and experience_id = 'beauty' from partner_business_submissions where id = (select v::uuid from ptok where k = 'new');
insert into results select 'N: requester sees only own submissions', count(*) = 2 from partner_business_submissions;
do $$ begin
  begin perform link_partner_business((select v from ptok where k = 'new'), 'com-tam-ba-ghien', 'self-link attempt'); insert into results values ('N: non-staff cannot link', false);
  exception when others then insert into results values ('N: non-staff cannot link', true); end;
  begin perform set_partner_business_checks((select v from ptok where k = 'new'), array['contacted']); insert into results values ('N: non-staff cannot tick checks', false);
  exception when others then insert into results values ('N: non-staff cannot tick checks', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
insert into results select 'N: another account cannot see them', count(*) = 0 from partner_business_submissions;
-- Admin: checks, decline with reason (person told), link to a listing → owner invitation for the requester's email
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'N: staff see the queue', count(*) = 2 from partner_business_submissions where status = 'new';
select set_partner_business_checks((select v::jsonb->>'id' from ptok where k = 'dup'), array['contacted', 'own_channel']);
insert into results select 'N: staff record checks', checks = array['contacted', 'own_channel'] from partner_business_submissions where id = ((select v::jsonb from ptok where k = 'dup')->>'id')::uuid;
do $$ begin
  begin perform link_partner_business((select v::jsonb->>'id' from ptok where k = 'dup'), 'com-tam-ba-ghien', 'x'); insert into results values ('N: linking needs a note', false);
  exception when others then insert into results values ('N: linking needs a note', sqlerrm like '%reason_required%'); end;
  begin perform link_partner_business((select v::jsonb->>'id' from ptok where k = 'dup'), 'no-such-listing', 'Called the shop number on 1 Dec.'); insert into results values ('N: unknown listing refused', false);
  exception when others then insert into results values ('N: unknown listing refused', sqlerrm like '%unknown_listing%'); end;
end $$;
insert into ptok select 'ntok', link_partner_business((select v::jsonb->>'id' from ptok where k = 'dup'), 'com-tam-ba-ghien', 'Duplicate of the listing; called the published number on 1 Dec.');
insert into results select 'N: linked submission records the listing', status = 'listed' and establishment_id = 'com-tam-ba-ghien' from partner_business_submissions where id = ((select v::jsonb from ptok where k = 'dup')->>'id')::uuid;
insert into results select 'N: invitation goes to the requester''s account email', count(*) = 1 from partner_invitations where establishment_id = 'com-tam-ba-ghien' and email = 'newbiz@example.com' and accepted_at is null;
do $$ begin
  begin perform decline_partner_business((select v from ptok where k = 'new'), 'no'); insert into results values ('N: declining needs a reason', false);
  exception when others then insert into results values ('N: declining needs a reason', sqlerrm like '%reason_required%'); end;
end $$;
select decline_partner_business((select v from ptok where k = 'new'), 'We could not reach the shop on its own number yet.');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000106';
insert into results select 'N: requester is told of the decline with the reason', exists (select 1 from partner_notifications where kind = 'new-business-declined' and payload->>'reason' like 'We could not reach%')
  and exists (select 1 from partner_notifications where kind = 'new-business-listed' and establishment_id = 'com-tam-ba-ghien');
insert into results select 'N: requester accepts the invitation', accept_partner_invitation((select v from ptok where k = 'ntok')) = 'com-tam-ba-ghien';
insert into results select 'N: verified business: they now own the listing', is_partner_of('com-tam-ba-ghien') and exists (select 1 from my_partner_listings() where establishment_id = 'com-tam-ba-ghien' and role = 'owner');
insert into ptok select 'c', (submit_partner_business('{"business_name":"Quán Thử Hủy","address":"1 Đường Thử Hủy, Quận 1","full_name":"Trần B","contact_phone":"0902 222 333"}'::jsonb))->>'id';
select cancel_partner_business((select v from ptok where k = 'c'));
insert into results select 'N: requester can withdraw an open submission', status = 'cancelled' from partner_business_submissions where id = (select v::uuid from ptok where k = 'c');
reset role;
insert into results select 'N: a short generic listing name ("Quán") does not flag every new name', partner_possible_duplicates('Quán Thử Nghiệm Hai', '1 Đường Không Có') = '{}'::text[];
insert into results select 'N: submissions are audited', count(*) >= 3 from content_audit where table_name = 'partner_business_submissions';
insert into results select 'N: duplicate helpers not executable by API roles', not has_function_privilege('authenticated', 'partner_possible_duplicates(text, text)', 'execute')
  and not has_function_privilege('anon', 'partner_norm(text)', 'execute');
-- 0030 D184: Pilates studios (studio facts, photos, videos, class format / weekly slots / packages)
reset role;
insert into results select 'P: content accepts Pilates studio facts, photos, videos and class fields', partner_content_valid('{"studio":{"languages":["Tiếng Việt","English"],"equipment":["Reformer","Spine Corrector"],"bring":"Tất chống trượt"},"photos":["ufitu-pilates-thao-dien-3-38-quoc-huong/0a1b2c3d4e.jpg"],"videos":[{"url":"https://www.youtube.com/watch?v=abc","title":"Một buổi Reformer"}],"offers":[{"kind":"trial","title":"Buổi tập thử · Reformer","format":"Nhóm nhỏ","max_people":6,"equipment":"Reformer","duration_min":50,"slots":["tue-18:00","sat-09:00"],"price_vnd":350000},{"kind":"package","title":"Gói 10 buổi","sessions":10,"valid_months":3,"covers":"Reformer nhóm nhỏ","price_vnd":4000000}]}'::jsonb);
insert into results select 'P: bad slots, unknown studio keys, foreign video hosts and odd photo paths refused',
  not partner_content_valid('{"offers":[{"kind":"class","title":"Mat","slots":["monday-7"]}]}'::jsonb)
  and not partner_content_valid('{"studio":{"secret":"x"}}'::jsonb)
  and not partner_content_valid('{"videos":[{"url":"https://evil.example.com/v"}]}'::jsonb)
  and not partner_content_valid('{"photos":["../etc/passwd"]}'::jsonb)
  and not partner_content_valid('{"photos":["a/b.jpg","a/c.jpg","a/d.jpg","a/e.jpg","a/f.jpg","a/g.jpg","a/h.jpg"]}'::jsonb)
  and not partner_content_valid('{"offers":[{"kind":"class","title":"Mat","max_people":0}]}'::jsonb);
insert into results select 'P: Pilates trial/class needs a format; a package needs no schedule',
  'offer_format' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"booking_url":"https://b.example.com","offers":[{"kind":"class","title":"Mat","slots":["sat-08:00"]}]}'::jsonb))
  and not ('offer_schedule' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"booking_url":"https://b.example.com","offers":[{"kind":"package","title":"Gói 10","sessions":10,"price_vnd":4000000}]}'::jsonb)))
  and not ('offer_schedule' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"booking_url":"https://b.example.com","offers":[{"kind":"class","title":"1 kèm 1","format":"1 kèm 1","by_appointment":true}]}'::jsonb)))
  and 'offer_schedule' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"booking_url":"https://b.example.com","offers":[{"kind":"class","title":"Mat","format":"Nhóm"}]}'::jsonb));
insert into results select 'P: a complete Pilates class passes (slots count as its schedule)', not ('offer_format' = any(m) or 'offer_schedule' = any(m) or 'offer_booking' = any(m))
  from (select partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"booking_url":"https://b.example.com","offers":[{"kind":"trial","title":"Thử","format":"Nhóm nhỏ","slots":["tue-18:00"]}]}'::jsonb) m) x;
insert into results select 'P: pickleball keeps the 0020 rule (no format needed, packages need a schedule)',
  not ('offer_format' = any(m)) and 'offer_schedule' = any(m)
  from (select partner_page_missing('pickoland-thao-dien', '{"booking_url":"https://b.example.com","offers":[{"kind":"package","title":"10 giờ sân"}]}'::jsonb) m) x;
insert into results select 'P: photos from another branch''s folder are refused at publish',
  'foreign_photo' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"photos":["pho-hoa-pasteur/0a1b2c3d4e.jpg"]}'::jsonb))
  and not ('foreign_photo' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"photos":["ufitu-pilates-thao-dien-3-38-quoc-huong/0a1b2c3d4e.jpg"]}'::jsonb)));
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
insert into storage.objects (bucket_id, name) values ('partner-media', 'pho-hoa-pasteur/0a1b2c3d4e.jpg');
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('partner-media', 'banh-mi-huynh-hoa/0a1b2c3d4e.jpg'); exception when others then null; end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000002';
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('partner-media', 'pho-hoa-pasteur/ffffffffff.jpg'); exception when others then null; end;
end $$;
reset role;
insert into results select 'P: partner photos only go into a branch the user manages', count(*) = 1 from storage.objects where bucket_id = 'partner-media';
-- 0031 D187: labelled test businesses — hidden from customers, invitable by staff, readable by their test owner
reset role;
insert into results select 'X: 8 test businesses, all samples labelled [SAMPLE], one per page type', count(*) = 8
  from restaurants where id like 'sample-%' and is_sample and name like '[SAMPLE]%' and last_verified is null;
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'X: customers never read a test business', count(*) = 0 from restaurants where id like 'sample-%';
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
do $$ begin
  begin perform request_partner_invitation('sample-pilates-studio', 'owner', '{"full_name":"Nguyễn Văn A","contact_phone":"0901 234 567"}'::jsonb); insert into results values ('X: the public request route still refuses samples', false);
  exception when others then insert into results values ('X: the public request route still refuses samples', sqlerrm like '%unknown_listing%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into ptok select 'xtok', create_partner_invitation('sample-pilates-studio', 'newowner@example.com', 'PO test account.');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
insert into results select 'X: before accepting, the tester cannot read the sample', count(*) = 0 from restaurants where id = 'sample-pilates-studio';
select accept_partner_invitation((select v from ptok where k = 'xtok'));
insert into results select 'X: the test owner reads their sample and nothing else', (select count(*) from restaurants where id = 'sample-pilates-studio') = 1
  and (select count(*) from restaurants where id like 'sample-%') = 1;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
insert into results select 'X: another signed-in user cannot read it', count(*) = 0 from restaurants where id like 'sample-%';
reset role;
-- 0036 D190: promotion — prepaid balance, campaigns, weekly slots, sponsored slot, booking-charge seam ------------
reset role;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000301', 'promo-a@example.com', now()),
  ('00000000-0000-0000-0000-000000000302', 'promo-b@example.com', now());
-- A owns pho-bo-nam-dinh-725-tan-son, B owns goi-cuon-chi-lien-67-bui-quang-la (same neighbourhood); both pages published.
insert into partner_access (establishment_id, user_id, role, source) values
  ('pho-bo-nam-dinh-725-tan-son', '00000000-0000-0000-0000-000000000301', 'owner', 'invitation'),
  ('goi-cuon-chi-lien-67-bui-quang-la', '00000000-0000-0000-0000-000000000302', 'owner', 'invitation');
insert into partner_publications (establishment_id, content) values ('pho-bo-nam-dinh-725-tan-son', '{}'), ('goi-cuon-chi-lien-67-bui-quang-la', '{}'), ('sample-pilates-studio', '{}');
create temp table promo (k text primary key, v text);
grant all on promo to anon, authenticated;
insert into promo select 'lat', lat::text from restaurants where id = 'pho-bo-nam-dinh-725-tan-son';
insert into promo select 'lon', lon::text from restaurants where id = 'pho-bo-nam-dinh-725-tan-son';
insert into results select 'AD: off by default — disabled, no prices, no bank account (the PO sets them)', s.enabled = false and s.price_per_booking is null and s.price_per_tap is null
  and s.weekly_slot_price is null and s.bank_bin is null and s.bank_account_no is null and s.bank_account_name is null and s.max_weekly_slots_per_area = 2 from promotion_settings s;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
do $$ begin
  begin perform create_topup('pho-bo-nam-dinh-725-tan-son', 500000); insert into results values ('AD: top-up closed until K''s bank account is set', false);
  exception when others then insert into results values ('AD: top-up closed until K''s bank account is set', sqlerrm like '%topup_not_open%'); end;
  begin perform staff_save_promotion_settings('{"enabled":true,"price_per_booking":1000}'); insert into results values ('AD: an owner cannot change promotion settings', false);
  exception when others then insert into results values ('AD: an owner cannot change promotion settings', sqlerrm like '%not_admin%'); end;
end $$;
-- Test values only (not real prices): the admin switches promotion on.
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_save_promotion_settings('{"enabled":true,"price_per_booking":50000,"price_per_tap":2000,"weekly_slot_price":300000,"max_weekly_slots_per_area":1,"topup_amounts":[500000,200000],"bank_bin":"970436","bank_account_no":"0123456789","bank_account_name":"cong ty test"}');
insert into results select 'AD: admin saves settings (account name upper-cased, amounts sorted)', enabled and bank_account_name = 'CONG TY TEST' and topup_amounts = '{200000,500000}' from promotion_settings;
do $$ begin
  begin perform staff_save_promotion_settings('{"enabled":true,"bank_bin":"12"}'); insert into results values ('AD: a bad bank BIN is refused', false);
  exception when others then insert into results values ('AD: a bad bank BIN is refused', sqlerrm like '%bad_settings%'); end;
end $$;
-- D204 (0041): the daily cap a campaign preset starts from is a staff setting; null until set (the owner then chooses).
insert into results select 'D204: no preset default daily cap until staff set one', default_daily_cap is null from promotion_settings;
select staff_save_promotion_settings('{"enabled":true,"price_per_booking":50000,"price_per_tap":2000,"weekly_slot_price":300000,"max_weekly_slots_per_area":1,"topup_amounts":[500000,200000],"bank_bin":"970436","bank_account_no":"0123456789","bank_account_name":"cong ty test","default_daily_cap":200000}');
insert into results select 'D204: admin sets the preset default daily cap (other settings kept)', default_daily_cap = 200000 and price_per_booking = 50000 and bank_account_name = 'CONG TY TEST' from promotion_settings;
do $$ begin
  begin perform staff_save_promotion_settings('{"enabled":true,"price_per_booking":50000,"default_daily_cap":500}'); insert into results values ('D204: a default daily cap below 1.000₫ is refused', false);
  exception when others then insert into results values ('D204: a default daily cap below 1.000₫ is refused', sqlerrm like '%bad_settings%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
do $$ begin
  begin perform staff_save_promotion_settings('{"enabled":true,"default_daily_cap":100000000}'); insert into results values ('D204: an owner cannot set the preset default daily cap', false);
  exception when others then insert into results values ('D204: an owner cannot set the preset default daily cap', sqlerrm like '%not_admin%'); end;
end $$;
insert into results select 'D204: owners read the preset default daily cap', (select default_daily_cap from promotion_settings) = 200000;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
insert into promo select 'topup', (create_topup('pho-bo-nam-dinh-725-tan-son', 100000))->>'id';
insert into results select 'AD: the owner gets a unique "KSAD XXXXX" transfer reference', reference ~ '^KSAD [A-HJ-NP-Z2-9]{5}$' and status = 'pending' from promotion_topups where id = (select v::uuid from promo where k = 'topup');
do $$ begin
  begin perform staff_credit_topup((select v from promo where k = 'topup')); insert into results values ('AD: an owner cannot credit their own top-up', false);
  exception when others then insert into results values ('AD: an owner cannot credit their own top-up', sqlerrm like '%not_admin%'); end;
  begin insert into promotion_ledger (establishment_id, amount, kind) values ('pho-bo-nam-dinh-725-tan-son', 1000000, 'topup'); exception when others then null; end;
  begin perform promotion_charge_booking('pho-bo-nam-dinh-725-tan-son', 'BK-X'); insert into results values ('AD: the booking-charge seam is not callable from the API', false);
  exception when insufficient_privilege then insert into results values ('AD: the booking-charge seam is not callable from the API', true); end;
end $$;
insert into results select 'AD: an owner cannot write the ledger directly', count(*) = 0 from promotion_ledger;
insert into results select 'AD: an owner sees no other business''s top-ups', count(*) = 0 from promotion_topups where establishment_id <> 'pho-bo-nam-dinh-725-tan-son';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'AD: admin credits the top-up → balance', staff_credit_topup((select v from promo where k = 'topup')) = 100000;
do $$ begin
  begin perform staff_credit_topup((select v from promo where k = 'topup')); insert into results values ('AD: a top-up is credited once', false);
  exception when others then insert into results values ('AD: a top-up is credited once', sqlerrm like '%topup_not_pending%'); end;
  begin perform staff_adjust_balance('pho-bo-nam-dinh-725-tan-son', -100001, 'Test correction'); insert into results values ('AD: the balance never goes below 0', false);
  exception when others then insert into results values ('AD: the balance never goes below 0', sqlerrm like '%insufficient_balance%'); end;
  begin update promotion_ledger set amount = 999999; exception when others then null; end;
end $$;
reset role;
insert into results select 'AD: the ledger is append-only', (select sum(amount) from promotion_ledger) = 100000;
do $$ begin
  begin delete from promotion_ledger; insert into results values ('AD: ledger rows cannot be deleted', false);
  exception when others then insert into results values ('AD: ledger rows cannot be deleted', sqlerrm like '%append_only%'); end;
end $$;
-- campaign: per booking, Nearby, 3 km, daily cap = one booking
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
select save_campaign('pho-bo-nam-dinh-725-tan-son', '{"pay_model":"per_booking","placements":["nearby"],"radius_km":3,"daily_cap":50000}');
do $$ begin
  begin perform save_campaign('pho-bo-nam-dinh-725-tan-son', '{"pay_model":"per_booking","placements":["passport"],"daily_cap":50000}'); insert into results values ('AD: ads only in Nearby / category lists (never passport, dishes, reviews)', false);
  exception when others then insert into results values ('AD: ads only in Nearby / category lists (never passport, dishes, reviews)', sqlerrm like '%bad_campaign%'); end;
end $$;
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'AD: the public sees the eligible ad near its area', (get_sponsored('nearby', 'food', (select v::float8 from promo where k = 'lat'), (select v::float8 from promo where k = 'lon'), 'viewer-aaaa1111'))->>'establishment_id' = 'pho-bo-nam-dinh-725-tan-son';
insert into results select 'AD: not in a placement it did not choose, nor far away', get_sponsored('category_list', 'food') is null
  and get_sponsored('nearby', 'food', (select v::float8 + 0.2 from promo where k = 'lat'), (select v::float8 from promo where k = 'lon')) is null;
insert into results select 'AD: anon cannot read campaigns, ledger, events or settings', (select count(*) from promotion_campaigns) + (select count(*) from promotion_ledger) + (select count(*) from promotion_events) + (select count(*) from promotion_settings) = 0;
reset role;
-- the seam: charge once per booking ref; then the daily cap is reached and the ad stops for today
-- (one call per statement: a statement does not see what a function called in it wrote)
insert into promo select 'c1', promotion_charge_booking('pho-bo-nam-dinh-725-tan-son', 'BK-1');
insert into promo select 'c2', promotion_charge_booking('pho-bo-nam-dinh-725-tan-son', 'BK-1');
insert into results select 'AD: booking charge is idempotent per booking', (select v from promo where k = 'c1') = 'charged'
  and (select v from promo where k = 'c2') = 'already' and promotion_balance('pho-bo-nam-dinh-725-tan-son') = 50000;
insert into results select 'AD: the daily cap stops the ad and further charges', get_sponsored('nearby', 'food') is null and promotion_charge_booking('pho-bo-nam-dinh-725-tan-son', 'BK-2') = 'not_eligible';
insert into promo select 'r1', promotion_refund_booking('pho-bo-nam-dinh-725-tan-son', 'BK-1');
insert into promo select 'r2', promotion_refund_booking('pho-bo-nam-dinh-725-tan-son', 'BK-1');
insert into results select 'AD: a no-show refunds that booking once', (select v from promo where k = 'r1') = 'refunded'
  and (select v from promo where k = 'r2') = 'already' and promotion_refund_booking('pho-bo-nam-dinh-725-tan-son', 'BK-9') = 'not_charged'
  and promotion_balance('pho-bo-nam-dinh-725-tan-son') = 100000;
-- per tap: counted once per viewer per day, only after a view; charged while the balance + cap allow
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
insert into promo select 'cid', save_campaign('pho-bo-nam-dinh-725-tan-son', '{"pay_model":"per_tap","placements":["nearby","category_list"],"radius_km":3,"daily_cap":4000}')::text;
set role anon;
set request.jwt.claim.sub = '';
select get_sponsored('category_list', 'food', null, null, 'viewer-bbbb2222');
insert into promo select 't1', record_ad_tap((select v from promo where k = 'cid'), 'viewer-bbbb2222', 'category_list');
insert into promo select 't2', record_ad_tap((select v from promo where k = 'cid'), 'viewer-bbbb2222', 'category_list');
insert into results select 'AD: a tap is counted and charged once per viewer per day', (select v::jsonb->>'charged' from promo where k = 't1') = 'true'
  and (select v::jsonb->>'counted' from promo where k = 't2') = 'false';
insert into results select 'AD: a tap without a view is not counted', (record_ad_tap((select v from promo where k = 'cid'), 'viewer-cccc3333'))->>'counted' = 'false';
reset role;
insert into results select 'AD: one tap charge in the ledger', (select count(*) from promotion_ledger where kind = 'tap') = 1 and promotion_balance('pho-bo-nam-dinh-725-tan-son') = 98000;
-- the owner pauses; an automatic stop (3 open reports) can only be lifted by staff
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
insert into results select 'AD: owner pauses → no ad', pause_campaign('pho-bo-nam-dinh-725-tan-son', true) = 'paused' and get_sponsored('category_list', 'food') is null;
insert into results select 'AD: owner resumes their own pause', pause_campaign('pho-bo-nam-dinh-725-tan-son', false) = 'active';
reset role;
insert into info_reports (establishment_id, experience, category, details) select 'pho-bo-nam-dinh-725-tan-son', 'food', 'other', 'Test report ' || g from generate_series(1, 3) g;
insert into results select 'AD: 3 open reports stop the campaign automatically', status = 'stopped_auto' and stop_reason = 'reports' from promotion_campaigns where establishment_id = 'pho-bo-nam-dinh-725-tan-son';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
do $$ begin
  begin perform pause_campaign('pho-bo-nam-dinh-725-tan-son', false); insert into results values ('AD: only staff lift an automatic stop', false);
  exception when others then insert into results values ('AD: only staff lift an automatic stop', sqlerrm like '%staff_must_resume%'); end;
end $$;
-- weekly slots: capacity per area / experience / week (test max = 1), paid from the balance
insert into results select 'AD: weekly grid shows 4 upcoming Mondays', jsonb_array_length(g) = 4 and (g->0->>'capacity')::int = 1 and extract(isodow from (g->0->>'week_start')::date) = 1
  from (select promotion_weekly_grid('pho-bo-nam-dinh-725-tan-son', 'food') g) x;
do $$ begin
  begin perform buy_weekly_slot('pho-bo-nam-dinh-725-tan-son', 'food', promotion_next_monday()); insert into results values ('AD: a slot needs enough balance (nothing bought)', false);
  exception when others then insert into results values ('AD: a slot needs enough balance (nothing bought)', sqlerrm like '%insufficient_balance%'); end;
end $$;
insert into results select 'AD: the refused purchase left no slot', count(*) = 0 from promotion_weekly_slots;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_adjust_balance('pho-bo-nam-dinh-725-tan-son', 300000, 'Test credit for a slot'), staff_adjust_balance('goi-cuon-chi-lien-67-bui-quang-la', 300000, 'Test credit for a slot');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
insert into results select 'AD: A buys next week''s slot from the balance', buy_weekly_slot('pho-bo-nam-dinh-725-tan-son', 'food', promotion_next_monday()) = 98000;
insert into results select 'AD: the grid shows it as mine', (promotion_weekly_grid('pho-bo-nam-dinh-725-tan-son', 'food')->0->>'mine')::boolean;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000302';
do $$ begin
  begin perform buy_weekly_slot('goi-cuon-chi-lien-67-bui-quang-la', 'food', promotion_next_monday()); insert into results values ('AD: weekly capacity per area is enforced', false);
  exception when others then insert into results values ('AD: weekly capacity per area is enforced', sqlerrm like '%week_full%'); end;
  begin perform buy_weekly_slot('goi-cuon-chi-lien-67-bui-quang-la', 'food', promotion_next_monday() + 1); insert into results values ('AD: a week starts on Monday', false);
  exception when others then insert into results values ('AD: a week starts on Monday', sqlerrm like '%bad_week%'); end;
  begin perform pause_campaign('pho-bo-nam-dinh-725-tan-son', true); insert into results values ('AD: another owner cannot touch my campaign', false);
  exception when others then insert into results values ('AD: another owner cannot touch my campaign', sqlerrm like '%not_partner%'); end;
end $$;
insert into results select 'AD: the next week is still free for B', buy_weekly_slot('goi-cuon-chi-lien-67-bui-quang-la', 'food', promotion_next_monday() + 7) = 0;
insert into results select 'AD: B sees taken / capacity but not who', (g->0->>'taken')::int = 1 and not (g->0->>'mine')::boolean and (select count(*) from promotion_weekly_slots where establishment_id <> 'goi-cuon-chi-lien-67-bui-quang-la') = 0
  from (select promotion_weekly_grid('goi-cuon-chi-lien-67-bui-quang-la', 'food') g) x;
-- samples are never promoted: the test owner (104) of sample-pilates-studio can try the tab, but nothing is shown or sold
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
select save_campaign('sample-pilates-studio', '{"pay_model":"per_booking","placements":["nearby","category_list"],"radius_km":20,"daily_cap":500000}');
do $$ begin
  begin perform buy_weekly_slot('sample-pilates-studio', 'sport', promotion_next_monday()); insert into results values ('AD: a sample cannot buy a weekly slot', false);
  exception when others then insert into results values ('AD: a sample cannot buy a weekly slot', sqlerrm like '%sample_never_promoted%'); end;
end $$;
reset role;
insert into promotion_ledger (establishment_id, amount, kind, note) values ('sample-pilates-studio', 1000000, 'adjustment', 'test');
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'AD: a sample with a campaign and balance is never sponsored', get_sponsored('category_list', 'sport') is null and get_sponsored('nearby', 'sport', 10.7769, 106.7009) is null;
-- 0040 PROMO-06 (D203): "Gợi ý tuần này" — this week's weekly-slot holders (test values; slots inserted directly for
-- THIS week, since buy_weekly_slot only sells upcoming weeks). Max per area is 1 in this run until raised below.
reset role;
insert into promotion_weekly_slots (establishment_id, area, experience_id, week_start, price)
select r.id, r.neighbourhood, e.exp, promotion_today() - (extract(isodow from promotion_today())::integer - 1), 1
from restaurants r join (values ('pho-bo-nam-dinh-725-tan-son', 'food'), ('goi-cuon-chi-lien-67-bui-quang-la', 'food'), ('sample-pilates-studio', 'sport')) e(id, exp) on e.id = r.id;
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'WP: at most max_weekly_slots_per_area picks (test max = 1)', jsonb_array_length(get_weekly_picks('nearby', 'food', (select v::float8 from promo where k = 'lat'), (select v::float8 from promo where k = 'lon'), 'viewer-dddd4444')) = 1;
insert into results select 'WP: anon cannot read the events it caused', (select count(*) from promotion_events) = 0;
reset role;
insert into results select 'WP: one view recorded for the shown slot', count(*) = 1 from promotion_events where viewer = 'viewer-dddd4444' and kind = 'view' and slot_id is not null and campaign_id is null;
update promotion_settings set max_weekly_slots_per_area = 2;
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'WP: both eligible weekly places near the point, labelled weekly, no campaign', jsonb_array_length(w) = 2
  and (select bool_and(x->>'kind' = 'weekly' and x->>'campaign_id' is null and x->>'slot_id' is not null and x->>'experience' = 'food') from jsonb_array_elements(w) x)
  and (select array_agg(x->>'establishment_id' order by x->>'establishment_id') from jsonb_array_elements(w) x) = array['goi-cuon-chi-lien-67-bui-quang-la', 'pho-bo-nam-dinh-725-tan-son']
  from (select get_weekly_picks('nearby', 'food', (select v::float8 from promo where k = 'lat'), (select v::float8 from promo where k = 'lon'), 'viewer-eeee5555') w) q;
insert into results select 'WP: the place already in the top slot is left out', (get_weekly_picks('category_list', 'food', null, null, null, 'pho-bo-nam-dinh-725-tan-son'))->0->>'establishment_id' = 'goi-cuon-chi-lien-67-bui-quang-la'
  and jsonb_array_length(get_weekly_picks('category_list', 'food', null, null, null, 'pho-bo-nam-dinh-725-tan-son')) = 1;
insert into results select 'WP: nothing far from the point, nothing in another placement', get_weekly_picks('nearby', 'food', (select v::float8 + 0.2 from promo where k = 'lat'), (select v::float8 from promo where k = 'lon')) = '[]'::jsonb
  and get_weekly_picks('passport', 'food') = '[]'::jsonb;
insert into results select 'WP: a sample with a weekly slot is never shown', get_weekly_picks('category_list', 'sport') = '[]'::jsonb;
-- (one call per statement: the tap must see the view the earlier statement recorded)
insert into promo select 'wslot', x->>'slot_id' from jsonb_array_elements(get_weekly_picks('category_list', 'food', null, null, 'viewer-ffff6666')) x where x->>'establishment_id' = 'goi-cuon-chi-lien-67-bui-quang-la';
insert into promo select 'wtap', record_ad_tap((select v from promo where k = 'wslot'), 'viewer-ffff6666', 'category_list')::text;
reset role;
insert into results select 'WP: a tap on a weekly pick is counted once, never charged', (select v::jsonb->>'counted' from promo where k = 'wtap') = 'true' and (select v::jsonb->>'charged' from promo where k = 'wtap') = 'false'
  and not exists (select 1 from promotion_ledger where kind = 'tap' and establishment_id = 'goi-cuon-chi-lien-67-bui-quang-la');
update partner_publications set hidden = true where establishment_id = 'goi-cuon-chi-lien-67-bui-quang-la';
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'WP: a page hidden by K''s drops out of the block', (select array_agg(x->>'establishment_id') from jsonb_array_elements(get_weekly_picks('category_list', 'food')) x) = array['pho-bo-nam-dinh-725-tan-son'];
reset role;
update partner_publications set hidden = false where establishment_id = 'goi-cuon-chi-lien-67-bui-quang-la';
insert into results select 'WP: get_weekly_picks is callable by the public, internal helpers are not', has_function_privilege('anon', 'get_weekly_picks(text, text, double precision, double precision, text, text)', 'execute')
  and has_function_privilege('authenticated', 'get_weekly_picks(text, text, double precision, double precision, text, text)', 'execute');
reset role;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_save_promotion_settings('{"enabled":false}');
reset role;
insert into results select 'AD: internal promotion functions are not executable by API roles', not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname in ('promotion_ledger_guard', 'promotion_report_check', 'promotion_balance', 'promotion_unit_price', 'promotion_auto_stop', 'promotion_listing_ok', 'promotion_campaign_ok', 'promotion_spent_today', 'promotion_charge_booking', 'promotion_refund_booking')
    and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')));
insert into results select 'AD: switched off → nothing is shown', get_sponsored('category_list', 'food') is null;
insert into results select 'WP: switched off → no weekly block', get_weekly_picks('category_list', 'food') = '[]'::jsonb;
-- 0035 D189: booking requests + pay at the studio -----------------------------------------------------------
reset role;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000201', 'studio@example.com', now()), ('00000000-0000-0000-0000-000000000202', 'custa@example.com', now()),
  ('00000000-0000-0000-0000-000000000203', 'custb@example.com', now()), ('00000000-0000-0000-0000-000000000204', 'custc@example.com', now());
insert into user_profiles (user_id, display_name) values ('00000000-0000-0000-0000-000000000202', 'Minh Anh')
  on conflict (user_id) do update set display_name = excluded.display_name;
insert into partner_access (establishment_id, user_id, source) values ('ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000201', 'invitation');
insert into partner_publications (establishment_id, content) values ('ufitu-pilates-dang-thi-nhu', '{"offers":[
  {"kind":"class","title":"Reformer nhóm nhỏ","price_vnd":450000,"unit":"buổi","duration_min":50,"format":"Nhóm nhỏ","max_people":6,
   "slots":["mon-18:00","tue-18:00","wed-18:00","thu-18:00","fri-18:00","sat-18:00","sun-18:00","mon-07:00","tue-07:00","wed-07:00","thu-07:00","fri-07:00","sat-07:00","sun-07:00"]},
  {"kind":"trial","title":"Buổi tập thử","by_appointment":true},
  {"kind":"package","title":"Gói 10 buổi","price_vnd":4000000,"sessions":10}]}'::jsonb);
insert into partner_publications (establishment_id, content) values ('sample-pilates-studio', '{"offers":[
  {"kind":"class","title":"Lớp mẫu","slots":["mon-18:00","tue-18:00","wed-18:00","thu-18:00","fri-18:00","sat-18:00","sun-18:00"]}]}'::jsonb)
  on conflict (establishment_id) do update set content = excluded.content;
insert into booking_settings (establishment_id, offer_key, mode, spots) values ('sample-pilates-studio', booking_offer_key('Lớp mẫu'), 'request', 5);
create temp table bk (k text primary key, v text);
grant all on bk to anon, authenticated;
-- T = the day after tomorrow, 18:00 in HCMC; T2 = one day later; Y = yesterday 18:00
insert into bk values
  ('T', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 2 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('T2', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 3 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('Y', (((now() at time zone 'Asia/Ho_Chi_Minh')::date - 1 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('key', booking_offer_key('Reformer nhóm nhỏ')), ('skey', booking_offer_key('Lớp mẫu')), ('tkey', booking_offer_key('Buổi tập thử')), ('pkey', booking_offer_key('Gói 10 buổi'));
-- (a) guests: settings are public, nothing else
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'B: guests read bookable offers (trial + class, booking off by default; packages never)',
  jsonb_array_length(booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'offers') = 2
  and (select bool_and(o->>'mode' = 'off') from jsonb_array_elements(booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'offers') o)
  and (booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'offers'->0->>'spots')::int = 6;
insert into results select 'B: guests learn nothing about a sample''s booking', jsonb_array_length(booking_offer_settings('sample-pilates-studio')->'offers') = 0;
insert into results select 'B: guests read no bookings', count(*) = 0 from bookings;
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz); insert into results values ('B: guests cannot request', false);
  exception when others then insert into results values ('B: guests cannot request', true); end;
end $$;
-- (b) booking is off until the studio turns it on; only the studio can
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz); insert into results values ('B: no request while booking is off', false);
  exception when others then insert into results values ('B: no request while booking is off', sqlerrm like '%booking_off%'); end;
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2}'); insert into results values ('B: a customer cannot change booking settings', false);
  exception when others then insert into results values ('B: a customer cannot change booking settings', sqlerrm like '%not_partner%'); end;
  begin insert into booking_settings (establishment_id, offer_key, mode) values ('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), 'request'); insert into results values ('B: settings are never written directly', false);
  exception when others then insert into results values ('B: settings are never written directly', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'tkey'), '{"mode":"request"}'); insert into results values ('B: an offer without class times cannot take requests', false);
  exception when others then insert into results values ('B: an offer without class times cannot take requests', sqlerrm like '%offer_has_no_times%'); end;
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'pkey'), '{"mode":"request"}'); insert into results values ('B: packages are not bookable', false);
  exception when others then insert into results values ('B: packages are not bookable', sqlerrm like '%offer_not_published%'); end;
end $$;
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2,"free_cancel_hours":12,"reply_hours":12,"cutoff_hours":2}');
insert into results select 'B: the studio turns booking on for one class', (select mode from booking_settings where establishment_id = 'ufitu-pilates-dang-thi-nhu') = 'request';
-- (c) requests: class times only, not too late / far, capacity, one per slot, phone only when shared
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
insert into bk select 'A', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz, 1, true, 'Lần đầu, hơi đau lưng', false, null)->>'id';
insert into results select 'B: a request is stored with a KS- code, the studio''s own price and reply deadline', status = 'requested' and code ~ '^KS-[2-9A-HJ-NP-Z]{5}$'
  and price_vnd = 450000 and price_unit = 'buổi' and customer_name = 'Minh Anh' and slot_end - slot_start = interval '50 minutes'
  and reply_deadline <= now() + interval '12 hours' and payment_mode = 'at_studio' and customer_phone is null
  from bookings where id = (select v from bk where k = 'A')::uuid;
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz + interval '30 minutes'); insert into results values ('B: only the studio''s weekly class times', false);
  exception when others then insert into results values ('B: only the studio''s weekly class times', sqlerrm like '%not_a_class_time%'); end;
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'Y')::timestamptz); insert into results values ('B: no booking in the past', false);
  exception when others then insert into results values ('B: no booking in the past', sqlerrm like '%too_late%'); end;
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz + interval '21 days'); insert into results values ('B: no booking beyond 2 weeks', false);
  exception when others then insert into results values ('B: no booking beyond 2 weeks', sqlerrm like '%too_far%'); end;
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz); insert into results values ('B: one open booking per class time', false);
  exception when others then insert into results values ('B: one open booking per class time', sqlerrm like '%already_booked%'); end;
  begin perform request_booking('sample-pilates-studio', (select v from bk where k = 'skey'), (select v from bk where k = 'T')::timestamptz); insert into results values ('B: customers cannot book a sample', false);
  exception when others then insert into results values ('B: customers cannot book a sample', sqlerrm like '%unknown_listing%'); end;
  begin insert into bookings (code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, free_cancel_hours, reply_deadline)
    values ('KS-AAAAA', 'ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000202', 'x', 'k', 't', 'class', now() + interval '1 day', now() + interval '25 hours', 1, 1, now() + interval '1 hour');
    insert into results values ('B: bookings are never written directly', false);
  exception when others then insert into results values ('B: bookings are never written directly', true); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz, 2); insert into results values ('B: capacity counts requested places', false);
  exception when others then insert into results values ('B: capacity counts requested places', sqlerrm like '%full%'); end;
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz, 1, false, null, true, 'abc'); insert into results values ('B: a shared phone must be a phone number', false);
  exception when others then insert into results values ('B: a shared phone must be a phone number', sqlerrm like '%phone%'); end;
end $$;
insert into bk select 'B', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz, 1, false, null, true, '0901 234 567')->>'id';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000204';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz); insert into results values ('B: a full class time refuses more requests', false);
  exception when others then insert into results values ('B: a full class time refuses more requests', sqlerrm like '%full%'); end;
end $$;
-- (d) who sees what
insert into results select 'B: another customer sees no one else''s bookings', count(*) = 0 from bookings;
do $$ begin
  begin perform partner_bookings('ufitu-pilates-dang-thi-nhu'); insert into results values ('B: a customer cannot open the studio''s list', false);
  exception when others then insert into results values ('B: a customer cannot open the studio''s list', sqlerrm like '%not_partner%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
insert into results select 'B: a customer sees only their own bookings', count(*) = 1 and bool_and(customer_id = '00000000-0000-0000-0000-000000000202') from bookings;
insert into results select 'B: my_bookings lists the caller''s bookings with the place name', jsonb_array_length(my_bookings()) = 1 and my_bookings()->0->>'establishment_name' is not null;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'B: the studio sees its bookings (name + note), never the account id; the phone only when shared',
  jsonb_array_length(j) = 2 and not (j->0 ? 'customer_id') and not (j->1 ? 'customer_id')
  and (select count(*) from jsonb_array_elements(j) e where e->>'customer_phone' is not null) = 1
  and (select e->>'customer_phone' from jsonb_array_elements(j) e where e->>'customer_name' = 'Minh Anh') is null
  and (select e->>'note' from jsonb_array_elements(j) e where e->>'customer_name' = 'Minh Anh') = 'Lần đầu, hơi đau lưng'
  from (select partner_bookings('ufitu-pilates-dang-thi-nhu') j) x;
insert into results select 'B: the studio''s badge counts new requests', new_requests = 2 from partner_booking_badges() where establishment_id = 'ufitu-pilates-dang-thi-nhu';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'B: K''s staff can read bookings to help', count(*) >= 2 from bookings where establishment_id = 'ufitu-pilates-dang-thi-nhu';
do $$ begin
  begin perform respond_booking((select v from bk where k = 'A'), 'confirm'); insert into results values ('B: K''s staff cannot answer for the studio', false);
  exception when others then insert into results values ('B: K''s staff cannot answer for the studio', sqlerrm like '%not_found%'); end;
end $$;
update bookings set status = 'confirmed' where id = (select v from bk where k = 'A')::uuid;
reset role;
insert into results select 'B: staff updates have no effect', status = 'requested' from bookings where id = (select v from bk where k = 'A')::uuid;
-- (e) transitions: confirm / suggest → accept / decline; cancel; attendance
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform respond_booking((select v from bk where k = 'A'), 'confirm'); insert into results values ('B: a customer cannot confirm their own request', false);
  exception when others then insert into results values ('B: a customer cannot confirm their own request', sqlerrm like '%not_found%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'B: the studio confirms a request', respond_booking((select v from bk where k = 'A'), 'confirm', null, 'Hẹn gặp bạn') = 'confirmed';
do $$ begin
  begin perform respond_booking((select v from bk where k = 'A'), 'decline'); insert into results values ('B: a confirmed booking cannot be answered again', false);
  exception when others then insert into results values ('B: a confirmed booking cannot be answered again', sqlerrm like '%bad_transition%'); end;
  begin perform respond_booking((select v from bk where k = 'B'), 'suggest', (select v from bk where k = 'Y')::timestamptz); insert into results values ('B: a suggestion must be in the future', false);
  exception when others then insert into results values ('B: a suggestion must be in the future', sqlerrm like '%bad_suggestion%'); end;
  begin perform mark_attendance((select v from bk where k = 'A'), true); insert into results values ('B: attendance only once the class is near', false);
  exception when others then insert into results values ('B: attendance only once the class is near', sqlerrm like '%not_yet%'); end;
end $$;
insert into results select 'B: the studio suggests another time', respond_booking((select v from bk where k = 'B'), 'suggest', (select v from bk where k = 'T2')::timestamptz, 'Thứ Năm còn chỗ ạ') = 'suggested';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform accept_suggestion((select v from bk where k = 'B'), true); insert into results values ('B: only the customer answers a suggestion', false);
  exception when others then insert into results values ('B: only the customer answers a suggestion', sqlerrm like '%not_found%'); end;
  begin perform accept_suggestion((select v from bk where k = 'A'), true); insert into results values ('B: a confirmed booking has no suggestion to accept', false);
  exception when others then insert into results values ('B: a confirmed booking has no suggestion to accept', sqlerrm like '%bad_transition%'); end;
  begin perform cancel_booking((select v from bk where k = 'B')); insert into results values ('B: a customer cannot cancel someone else''s booking', false);
  exception when others then insert into results values ('B: a customer cannot cancel someone else''s booking', sqlerrm like '%not_found%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
insert into results select 'B: the customer accepts → confirmed', accept_suggestion((select v from bk where k = 'B'), true) = 'confirmed';
insert into results select 'B: an accepted suggestion moves the booking to the new time', slot_start = (select v from bk where k = 'T2')::timestamptz and suggested_start is null
  from bookings where id = (select v from bk where k = 'B')::uuid;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000204';
insert into bk select 'C', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz)->>'id';
insert into results select 'B: a moved booking frees its place', (select v from bk where k = 'C') is not null;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'B: the studio declines with a message', respond_booking((select v from bk where k = 'C'), 'decline', null, 'Xin lỗi, lớp đã kín') = 'declined';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000204';
do $$ begin
  begin perform cancel_booking((select v from bk where k = 'C')); insert into results values ('B: a declined booking cannot be cancelled', false);
  exception when others then insert into results values ('B: a declined booking cannot be cancelled', sqlerrm like '%bad_transition%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
insert into results select 'B: the customer cancels a confirmed booking in the free window', cancel_booking((select v from bk where k = 'A')) = 'cancelled_by_customer'
  and not (select late_cancel from bookings where id = (select v from bk where k = 'A')::uuid);
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'B: the studio cancels a confirmed booking', cancel_booking((select v from bk where k = 'B'), 'Giáo viên ốm') = 'cancelled_by_studio';
-- attendance on a class that has happened (inserted as the owner of the database: the past cannot be requested)
reset role;
insert into bookings (id, code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, status, free_cancel_hours, reply_deadline) values
  ('00000000-0000-0000-0000-00000000b001', 'KS-PAST2', 'ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000202', 'Minh Anh', (select v from bk where k = 'key'), 'Reformer nhóm nhỏ', 'class',
   (select v from bk where k = 'Y')::timestamptz, (select v from bk where k = 'Y')::timestamptz + interval '50 minutes', 1, 'confirmed', 12, (select v from bk where k = 'Y')::timestamptz),
  ('00000000-0000-0000-0000-00000000b002', 'KS-PAST3', 'ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000203', 'B', (select v from bk where k = 'key'), 'Reformer nhóm nhỏ', 'class',
   (select v from bk where k = 'Y')::timestamptz, (select v from bk where k = 'Y')::timestamptz + interval '50 minutes', 1, 'confirmed', 12, (select v from bk where k = 'Y')::timestamptz),
  ('00000000-0000-0000-0000-00000000b003', 'KS-STAL4', 'ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000204', 'C', (select v from bk where k = 'key'), 'Reformer nhóm nhỏ', 'class',
   (select v from bk where k = 'T2')::timestamptz, (select v from bk where k = 'T2')::timestamptz + interval '50 minutes', 1, 'requested', 12, now() - interval '1 minute');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform mark_attendance('00000000-0000-0000-0000-00000000b001', true); insert into results values ('B: a customer cannot mark their own attendance', false);
  exception when others then insert into results values ('B: a customer cannot mark their own attendance', sqlerrm like '%not_found%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'B: Attended stamps the customer''s Passport (visited place)', mark_attendance('00000000-0000-0000-0000-00000000b001', true) = 'attended';
insert into results select 'B: No-show is recorded and can be corrected to attended', mark_attendance('00000000-0000-0000-0000-00000000b002', false) = 'no_show'
  and mark_attendance('00000000-0000-0000-0000-00000000b002', true) = 'attended';
do $$ begin
  begin perform mark_attendance('00000000-0000-0000-0000-00000000b001', false); insert into results values ('B: attended is final', false);
  exception when others then insert into results values ('B: attended is final', sqlerrm like '%bad_transition%'); end;
end $$;
insert into results select 'B: an unanswered request expires on the next read', (select e->>'status' from jsonb_array_elements(partner_bookings('ufitu-pilates-dang-thi-nhu')) e where e->>'code' = 'KS-STAL4') = 'expired';
reset role;
insert into results select 'B: the stamp is the Passport''s visited row for that place', count(*) = 1 from experience_history
  where user_id = '00000000-0000-0000-0000-000000000202' and item_type = 'establishment' and item_id = 'ufitu-pilates-dang-thi-nhu' and action = 'visited' and experience_id = 'sport';
-- (f) samples: only the sample's own test team (0104 took over sample-pilates-studio above) and K's staff
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
insert into results select 'B: the sample''s test owner can try booking it', request_booking('sample-pilates-studio', (select v from bk where k = 'skey'), (select v from bk where k = 'T')::timestamptz)->>'code' like 'KS-%';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'B: K''s staff can try booking a sample', request_booking('sample-pilates-studio', (select v from bk where k = 'skey'), (select v from bk where k = 'T')::timestamptz)->>'code' like 'KS-%';
reset role;
insert into results select 'B: API functions never take a uuid; internal helpers are not callable',
  not has_function_privilege('authenticated', 'booking_expire()', 'execute') and not has_function_privilege('authenticated', 'booking_published_offer(text, text)', 'execute')
  and not has_function_privilege('anon', 'my_bookings()', 'execute');
-- end 0035 ------------------------------------------------------------------------------------------------
-- 0036 D190 × 0035: the booking seam — a confirmed booking is charged only when that customer tapped the ad first; a no-show refunds
reset role;
update promotion_settings set enabled = true, price_per_booking = 50000;
insert into promotion_ledger (establishment_id, amount, kind, note) values ('ufitu-pilates-dang-thi-nhu', 200000, 'adjustment', 'test');
insert into promotion_campaigns (establishment_id, pay_model, placements, neighbourhood, daily_cap)
  select 'ufitu-pilates-dang-thi-nhu', 'per_booking', '{category_list}', neighbourhood, 1000000 from restaurants where id = 'ufitu-pilates-dang-thi-nhu';
insert into bk select 'cid', id::text from promotion_campaigns where establishment_id = 'ufitu-pilates-dang-thi-nhu';
-- customer 203 (signed in) sees and taps the ad, then requests; customer 204 requests without tapping
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
insert into results select 'SEAM: the funded studio is the sponsored pick for Sport lists', (get_sponsored('category_list', 'sport', null, null, 'viewer-seam00203'))->>'establishment_id' = 'ufitu-pilates-dang-thi-nhu';
insert into results select 'SEAM: a signed-in tap is counted', (record_ad_tap((select v from bk where k = 'cid'), 'viewer-seam00203', 'category_list'))->>'counted' = 'true';
insert into bk select 'S1', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz)->>'id';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000204';
insert into bk select 'S2', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T')::timestamptz)->>'id';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'SEAM: the studio confirms both', respond_booking((select v from bk where k = 'S1'), 'confirm') = 'confirmed' and respond_booking((select v from bk where k = 'S2'), 'confirm') = 'confirmed';
reset role;
insert into results select 'SEAM: only the ad-attributed booking is charged, once', (select count(*) from promotion_ledger where kind = 'booking' and establishment_id = 'ufitu-pilates-dang-thi-nhu') = 1
  and exists (select 1 from promotion_ledger l join bookings b on b.code = l.ref where l.kind = 'booking' and b.id = (select v from bk where k = 'S1')::uuid)
  and promotion_balance('ufitu-pilates-dang-thi-nhu') = 150000;
-- a charge that cannot happen never blocks the booking (balance below one charge)
insert into promotion_ledger (establishment_id, amount, kind, note) values ('ufitu-pilates-dang-thi-nhu', -150000, 'adjustment', 'test: empty');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
insert into bk select 'S3', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T2')::timestamptz)->>'id';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'SEAM: with no balance the booking is still confirmed, free', respond_booking((select v from bk where k = 'S3'), 'confirm') = 'confirmed';
reset role;
insert into results select 'SEAM: … and nothing was charged', (select count(*) from promotion_ledger where kind = 'booking') = 1 + (select count(*) from promotion_ledger where kind = 'booking' and establishment_id <> 'ufitu-pilates-dang-thi-nhu');
-- no-show: a charged past booking is refunded when the studio marks it
insert into promotion_ledger (establishment_id, amount, kind, note) values ('ufitu-pilates-dang-thi-nhu', 100000, 'adjustment', 'test: refill');
insert into bookings (id, code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, status, free_cancel_hours, reply_deadline) values
  ('00000000-0000-0000-0000-00000000b004', 'KS-PAST5', 'ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000203', 'B', (select v from bk where k = 'key'), 'Reformer nhóm nhỏ', 'class',
   (select v from bk where k = 'Y')::timestamptz, (select v from bk where k = 'Y')::timestamptz + interval '50 minutes', 1, 'confirmed', 12, (select v from bk where k = 'Y')::timestamptz);
select promotion_charge_booking('ufitu-pilates-dang-thi-nhu', 'KS-PAST5');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'SEAM: the studio marks a no-show', mark_attendance('00000000-0000-0000-0000-00000000b004', false) = 'no_show';
reset role;
insert into results select 'SEAM: the no-show booking is refunded to the balance', exists (select 1 from promotion_ledger where kind = 'refund' and ref = 'KS-PAST5' and amount = 50000);
insert into results select 'SEAM: seam helpers are not callable over the API', not has_function_privilege('authenticated', 'promotion_booking_confirmed(bookings)', 'execute')
  and not has_function_privilege('authenticated', 'promotion_booking_no_show(bookings)', 'execute') and not has_function_privilege('anon', 'promotion_booking_attributed(bookings)', 'execute');
update promotion_settings set enabled = false, price_per_booking = null;
-- 0038 D199: prepaid bookings (VietQR to the studio, Received), payout account, first-visit offer -------------
reset role;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000205', 'studiomgr@example.com', now()), ('00000000-0000-0000-0000-000000000206', 'custd@example.com', now()),
  ('00000000-0000-0000-0000-000000000207', 'custe@example.com', now());
insert into partner_access (establishment_id, user_id, source, role) values ('ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000205', 'invitation', 'manager');
-- T3 = in 4 days 18:00 HCMC; T4 = in 5 days 18:00; T5 = in 5 days 07:00 (same week as T4 unless T4 is a Monday 07:00 split — both are the same date)
insert into bk values
  ('T3', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 4 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('T4', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 5 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('T5', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 5 + time '07:00') at time zone 'Asia/Ho_Chi_Minh')::text);
set role authenticated;
-- (a) payment modes need a published price and a payout account
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2,"payment_mode":"full"}');
    insert into results values ('P2: no prepayment without a payout account', false);
  exception when others then insert into results values ('P2: no prepayment without a payout account', sqlerrm like '%no_payout_account%'); end;
  begin perform set_payout_account('ufitu-pilates-dang-thi-nhu', '97043', '0123456789', 'NGUYEN VAN A'); insert into results values ('P2: a bank BIN has 6 digits', false);
  exception when others then insert into results values ('P2: a bank BIN has 6 digits', sqlerrm like '%bad_bank%'); end;
  begin perform set_payout_account('ufitu-pilates-dang-thi-nhu', '970436', '01-23', 'NGUYEN VAN A'); insert into results values ('P2: an account number is 4–19 letters/digits', false);
  exception when others then insert into results values ('P2: an account number is 4–19 letters/digits', sqlerrm like '%bad_account%'); end;
  begin perform set_payout_account('ufitu-pilates-dang-thi-nhu', '970436', '0123456789', 'Nguyễn Văn A'); insert into results values ('P2: account names are upper-case ASCII', false);
  exception when others then insert into results values ('P2: account names are upper-case ASCII', sqlerrm like '%bad_account_name%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000205';
do $$ begin
  begin perform set_payout_account('ufitu-pilates-dang-thi-nhu', '970436', '0123456789', 'NGUYEN VAN A'); insert into results values ('P2: a manager cannot set the payout account', false);
  exception when others then insert into results values ('P2: a manager cannot set the payout account', sqlerrm like '%not_owner%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_payout_account('ufitu-pilates-dang-thi-nhu', '970436', '0123456789', 'nguyen van a');
insert into results select 'P2: the owner sets the payout account (name upper-cased)', payout_account('ufitu-pilates-dang-thi-nhu')->>'account_name' = 'NGUYEN VAN A'
  and not (payout_account('ufitu-pilates-dang-thi-nhu') ? 'verified_by_ks');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000205';
insert into results select 'P2: a manager reads it (without the staff flag)', payout_account('ufitu-pilates-dang-thi-nhu')->>'account_no' = '0123456789'
  and not (payout_account('ufitu-pilates-dang-thi-nhu') ? 'verified_by_ks');
insert into results select 'P2: partners never read the table directly', count(*) = 0 from partner_payout_accounts;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000206';
insert into results select 'P2: a customer cannot read payout accounts', count(*) = 0 from partner_payout_accounts;
do $$ begin
  begin perform payout_account('ufitu-pilates-dang-thi-nhu'); insert into results values ('P2: a customer cannot call payout_account', false);
  exception when others then insert into results values ('P2: a customer cannot call payout_account', sqlerrm like '%not_partner%'); end;
  begin insert into partner_payout_accounts (establishment_id, bank_bin, account_no, account_name) values ('pickoland-thao-dien', '970436', '9999999999', 'THIEF');
    insert into results values ('P2: payout accounts are never written directly', false);
  exception when others then insert into results values ('P2: payout accounts are never written directly', true); end;
  begin perform staff_verify_payout_account('ufitu-pilates-dang-thi-nhu', true); insert into results values ('P2: only staff verify an account', false);
  exception when others then insert into results values ('P2: only staff verify an account', sqlerrm like '%not_staff%'); end;
end $$;
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'P2: guests cannot read payout accounts', count(*) = 0 from partner_payout_accounts;
insert into results select 'P2: guests cannot call payout_account', not has_function_privilege('anon', 'payout_account(text)', 'execute');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_verify_payout_account('ufitu-pilates-dang-thi-nhu', true);
insert into results select 'P2: K''s staff read accounts with the verified flag', (payout_account('ufitu-pilates-dang-thi-nhu')->>'verified_by_ks')::boolean
  and (select count(*) from partner_payout_accounts where establishment_id = 'ufitu-pilates-dang-thi-nhu') = 1;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_payout_account('ufitu-pilates-dang-thi-nhu', '970436', '0123456789', 'NGUYEN VAN A');   -- same account: stays verified
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'P2: re-saving the same account keeps the check', (payout_account('ufitu-pilates-dang-thi-nhu')->>'verified_by_ks')::boolean;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_payout_account('ufitu-pilates-dang-thi-nhu', '970436', '0987654321', 'NGUYEN VAN A');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'P2: a changed account must be checked again', not (payout_account('ufitu-pilates-dang-thi-nhu')->>'verified_by_ks')::boolean;
-- (b) deposit settings
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
do $$ begin
  begin perform set_booking_settings('sample-pilates-studio', (select v from bk where k = 'skey'), '{"mode":"request","spots":5,"payment_mode":"full"}');
    insert into results values ('P2: no prepayment for a class without a published price', false);
  exception when others then insert into results values ('P2: no prepayment for a class without a published price', sqlerrm like '%price_unpublished%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2,"payment_mode":"deposit","deposit_type":"percent","deposit_value":5}');
    insert into results values ('P2: a % deposit is 10–100', false);
  exception when others then insert into results values ('P2: a % deposit is 10–100', sqlerrm like '%bad_settings%'); end;
end $$;
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2,"payment_mode":"deposit","deposit_type":"percent","deposit_value":30,"pay_window_min":30}');
insert into results select 'P2: guests see the deposit rule of a class', o->>'payment_mode' = 'deposit' and (o->>'deposit_value')::int = 30 and (o->>'price_vnd')::int = 450000
  from jsonb_array_elements(booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'offers') o where o->>'offer_key' = (select v from bk where k = 'key');
-- (c) request → confirm → awaiting_payment → "I've paid" → Received → confirmed (paid)
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000206';
insert into bk select 'D', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T3')::timestamptz)->>'id';
insert into results select 'P2: a 30% deposit of 450.000₫ is 135.000₫, snapshotted on the request', amount_due_vnd = 135000 and payment_mode = 'deposit' and status = 'requested' and pay_deadline is null
  from bookings where id = (select v from bk where k = 'D')::uuid;
do $$ begin
  begin perform booking_payment((select v from bk where k = 'D')); insert into results values ('P2: nothing to pay before the studio says yes', false);
  exception when others then insert into results values ('P2: nothing to pay before the studio says yes', sqlerrm like '%bad_transition%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'P2: the studio confirms a paid class → awaiting payment', respond_booking((select v from bk where k = 'D'), 'confirm') = 'awaiting_payment';
insert into results select 'P2: the payment deadline is the studio''s window (30 min)', pay_deadline between now() + interval '29 minutes' and now() + interval '31 minutes'
  from bookings where id = (select v from bk where k = 'D')::uuid;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000207';
do $$ begin
  begin perform booking_payment((select v from bk where k = 'D')); insert into results values ('P2: another customer never sees the studio''s account', false);
  exception when others then insert into results values ('P2: another customer never sees the studio''s account', sqlerrm like '%not_found%'); end;
  begin perform mark_booking_paid((select v from bk where k = 'D')); insert into results values ('P2: only the studio marks Received', false);
  exception when others then insert into results values ('P2: only the studio marks Received', sqlerrm like '%not_found%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000206';
insert into results select 'P2: the customer reads what to pay: the studio''s own account, amount, code as message',
  j->>'bank_bin' = '970436' and j->>'account_no' = '0987654321' and (j->>'amount_vnd')::int = 135000 and j->>'message' = replace((select code from bookings where id = (select v from bk where k = 'D')::uuid), '-', '')
  from (select booking_payment((select v from bk where k = 'D')) j) x;
insert into results select 'P2: the customer still cannot read the account table', count(*) = 0 from partner_payout_accounts;
do $$ begin
  begin perform mark_booking_paid((select v from bk where k = 'D')); insert into results values ('P2: a customer cannot mark their own booking paid', false);
  exception when others then insert into results values ('P2: a customer cannot mark their own booking paid', sqlerrm like '%not_found%'); end;
end $$;
select booking_customer_paid((select v from bk where k = 'D'));
insert into results select 'P2: "I''ve paid" only informs the studio', status = 'awaiting_payment' and customer_paid_at is not null and paid_at is null
  from bookings where id = (select v from bk where k = 'D')::uuid;
reset role;
insert into results select 'P2: the studio gets an in-app "booking-paid" notice', count(*) >= 1 from partner_notifications where kind = 'booking-paid' and establishment_id = 'ufitu-pilates-dang-thi-nhu';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'P2: the badge counts payments due', payments_due = 1 from partner_booking_badges() where establishment_id = 'ufitu-pilates-dang-thi-nhu';
do $$ begin
  begin perform set_payout_account('ufitu-pilates-dang-thi-nhu', null, null, null); insert into results values ('P2: the account cannot be removed while in use', false);
  exception when others then insert into results values ('P2: the account cannot be removed while in use', sqlerrm like '%payout_in_use%'); end;
end $$;
insert into results select 'P2: "Received" confirms the booking (paid)', mark_booking_paid((select v from bk where k = 'D')) = 'confirmed';
insert into results select 'P2: a paid booking records when and by whom', paid_at is not null and paid_marked_by = '00000000-0000-0000-0000-000000000201' and status = 'confirmed'
  from bookings where id = (select v from bk where k = 'D')::uuid;
do $$ begin
  begin perform mark_booking_paid((select v from bk where k = 'D')); insert into results values ('P2: Received only once', false);
  exception when others then insert into results values ('P2: Received only once', sqlerrm like '%bad_transition%'); end;
end $$;
-- (d) unpaid in time → expired, the place is released; a late transfer can still be accepted while there is room
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
insert into bk select 'E', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T3')::timestamptz)->>'id';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select respond_booking((select v from bk where k = 'E'), 'confirm');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T3')::timestamptz);
    insert into results values ('P2: a booking waiting for payment holds its place', false);
  exception when others then insert into results values ('P2: a booking waiting for payment holds its place', sqlerrm like '%full%'); end;
end $$;
reset role;
update bookings set pay_deadline = now() - interval '1 minute' where id = (select v from bk where k = 'E')::uuid;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
insert into results select 'P2: unpaid in time → expired', (select e->>'status' from jsonb_array_elements(my_bookings()) e where e->>'id' = (select v from bk where k = 'E')) = 'expired';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
insert into bk select 'F', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T3')::timestamptz)->>'id';
insert into results select 'P2: an expired unpaid booking releases its place', (select v from bk where k = 'F') is not null;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform mark_booking_paid((select v from bk where k = 'E')); insert into results values ('P2: a late payment cannot overfill the class', false);
  exception when others then insert into results values ('P2: a late payment cannot overfill the class', sqlerrm like '%full%'); end;
  begin perform mark_booking_paid((select v from bk where k = 'F')); insert into results values ('P2: an unconfirmed request cannot be marked paid', false);
  exception when others then insert into results values ('P2: an unconfirmed request cannot be marked paid', sqlerrm like '%bad_transition%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
select cancel_booking((select v from bk where k = 'F'));
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'P2: a late transfer is accepted while the class has room', mark_booking_paid((select v from bk where k = 'E')) = 'confirmed';
-- (e) first-visit offer
do $$ begin
  begin perform set_first_visit_offer('ufitu-pilates-dang-thi-nhu', jsonb_build_object('offer_key', (select v from bk where k = 'key'), 'price_vnd', 450000, 'spots_per_week', 1,
      'starts_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'ends_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date + 20));
    insert into results values ('P2: the offer price must be below the published price (rule 1)', false);
  exception when others then insert into results values ('P2: the offer price must be below the published price (rule 1)', sqlerrm like '%offer_not_below_price%'); end;
  begin perform set_first_visit_offer('ufitu-pilates-dang-thi-nhu', jsonb_build_object('offer_key', (select v from bk where k = 'pkey'), 'price_vnd', 35000, 'spots_per_week', 1,
      'starts_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'ends_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date + 20));
    insert into results values ('P2: an offer is on a bookable class', false);
  exception when others then insert into results values ('P2: an offer is on a bookable class', sqlerrm like '%offer_not_published%'); end;
  begin perform staff_set_booking_admin('{"max_first_visit_discount_pct":50}'); insert into results values ('P2: only K''s admins set the discount cap', false);
  exception when others then insert into results values ('P2: only K''s admins set the discount cap', sqlerrm like '%not_admin%'); end;
end $$;
-- D204 (0041): the PO capped the first-visit discount at 90 % — 91 % is refused, 90 % exactly is allowed.
insert into results select 'D204: the first-visit discount cap is 90 % (PO)', max_first_visit_discount_pct = 90 from booking_admin_settings;
do $$ begin
  begin perform set_first_visit_offer('ufitu-pilates-dang-thi-nhu', jsonb_build_object('offer_key', (select v from bk where k = 'key'), 'price_vnd', 40500, 'spots_per_week', 1,
      'starts_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'ends_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date + 20));
    insert into results values ('D204: a 91 % first-visit discount is refused', false);
  exception when others then insert into results values ('D204: a 91 % first-visit discount is refused', sqlerrm like '%discount_over_cap%'); end;
end $$;
select set_first_visit_offer('ufitu-pilates-dang-thi-nhu', jsonb_build_object('offer_key', (select v from bk where k = 'key'), 'price_vnd', 45000, 'spots_per_week', 1,
  'starts_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'ends_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date + 20));
insert into results select 'D204: a 90 % first-visit discount is allowed', active and price_vnd = 45000 from first_visit_offers where establishment_id = 'ufitu-pilates-dang-thi-nhu';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_set_booking_admin('{"max_first_visit_discount_pct":50}');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform set_first_visit_offer('ufitu-pilates-dang-thi-nhu', jsonb_build_object('offer_key', (select v from bk where k = 'key'), 'price_vnd', 35000, 'spots_per_week', 1,
      'starts_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'ends_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date + 20));
    insert into results values ('P2: a staff cap on the discount is enforced', false);
  exception when others then insert into results values ('P2: a staff cap on the discount is enforced', sqlerrm like '%discount_over_cap%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_set_booking_admin('{"max_first_visit_discount_pct":null}');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_first_visit_offer('ufitu-pilates-dang-thi-nhu', jsonb_build_object('offer_key', (select v from bk where k = 'key'), 'price_vnd', 35000, 'spots_per_week', 1,
  'starts_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date, 'ends_on', (now() at time zone 'Asia/Ho_Chi_Minh')::date + 20));
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'P2: guests see the offer against the real published price (−92%)', (f->>'price_vnd')::int = 35000 and (f->>'published_price_vnd')::int = 450000
  and (f->>'discount_pct')::int = 92 and (f->>'spots_per_week')::int = 1 and not (f->>'mine_used')::boolean
  from (select booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'first_visit' f) x;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000207';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T4')::timestamptz, 2, false, null, false, null, true);
    insert into results values ('P2: the first-visit offer is for one person', false);
  exception when others then insert into results values ('P2: the first-visit offer is for one person', sqlerrm like '%offer_one_person%'); end;
end $$;
insert into bk select 'G', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T4')::timestamptz, 1, false, null, false, null, true)->>'id';
insert into results select 'P2: a first-visit booking is always prepaid in full at the offer price', first_visit_offer and payment_mode = 'full' and amount_due_vnd = 35000
  and price_vnd = 35000 and published_price_vnd = 450000 from bookings where id = (select v from bk where k = 'G')::uuid;
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T5')::timestamptz, 1, false, null, false, null, true);
    insert into results values ('P2: one first-visit offer per customer per business', false);
  exception when others then insert into results values ('P2: one first-visit offer per customer per business', sqlerrm like '%offer_used%'); end;
end $$;
insert into results select 'P2: the customer sees they used the offer', (booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'first_visit'->>'mine_used')::boolean;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000204';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T5')::timestamptz, 1, false, null, false, null, true);
    insert into results values ('P2: offer places per week are enforced', false);
  exception when others then insert into results values ('P2: offer places per week are enforced', sqlerrm like '%offer_full%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T4')::timestamptz + interval '7 days', 1, false, null, false, null, true);
    insert into results values ('P2: someone who already attended is not a first visit', false);
  exception when others then insert into results values ('P2: someone who already attended is not a first visit', sqlerrm like '%not_first_visit%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'P2: the studio accepts the offer booking → awaiting payment', respond_booking((select v from bk where k = 'G'), 'confirm') = 'awaiting_payment';
reset role;
do $$ begin
  begin insert into bookings (code, establishment_id, customer_id, customer_name, offer_key, offer_title, offer_kind, slot_start, slot_end, party_size, free_cancel_hours, reply_deadline,
                              payment_mode, price_vnd, published_price_vnd, amount_due_vnd, first_visit_offer)
    values ('KS-DUPL2', 'ufitu-pilates-dang-thi-nhu', '00000000-0000-0000-0000-000000000207', 'E', (select v from bk where k = 'key'), 'Reformer nhóm nhỏ', 'class',
            (select v from bk where k = 'T5')::timestamptz, (select v from bk where k = 'T5')::timestamptz + interval '50 minutes', 1, 12, now() + interval '1 hour', 'full', 35000, 450000, 35000, true);
    insert into results values ('P2: the database itself allows one open first-visit booking per customer', false);
  exception when unique_violation then insert into results values ('P2: the database itself allows one open first-visit booking per customer', true); end;
  begin update bookings set price_vnd = 450000 where id = (select v from bk where k = 'G')::uuid;
    insert into results values ('P2: a first-visit price is always below the published price (check)', false);
  exception when check_violation then insert into results values ('P2: a first-visit price is always below the published price (check)', true); end;
end $$;
insert into results select 'P2: payment helpers are internal',
  not has_function_privilege('authenticated', 'booking_confirm_paid(bookings, uuid)', 'execute') and not has_function_privilege('authenticated', 'booking_first_visit(text)', 'execute')
  and not has_function_privilege('authenticated', 'booking_after_yes(bookings)', 'execute') and not has_function_privilege('anon', 'booking_payment(text)', 'execute');
insert into results select 'P2: amount rule in SQL matches the app (30% of 333.333 → 100.000; 10% of 355.000 → 36.000; floor 1.000)',
  booking_amount_due('deposit', 'percent', 30, 333333, 1) = 100000 and booking_amount_due('deposit', 'percent', 10, 355000, 1) = 36000
  and booking_amount_due('deposit', 'percent', 10, 2000, 1) = 1000 and booking_amount_due('deposit', 'amount', 100000, 80000, 1) = 80000
  and booking_amount_due('full', null, null, 450000, 2) = 900000 and booking_amount_due('at_studio', null, null, 450000, 2) is null;
-- D190 seam × prepay: an ad-attributed paid booking is charged at "Received", never while it waits for payment
reset role;
update promotion_settings set enabled = true, price_per_booking = 50000;
update promotion_campaigns set status = 'active', stop_reason = null where establishment_id = 'ufitu-pilates-dang-thi-nhu' and status <> 'active';
insert into promotion_ledger (establishment_id, amount, kind, note) values ('ufitu-pilates-dang-thi-nhu', 200000, 'adjustment', 'test: prepay seam');
insert into promotion_events (campaign_id, establishment_id, kind, placement, viewer, customer_id, created_at)
  values ((select v from bk where k = 'cid')::uuid, 'ufitu-pilates-dang-thi-nhu', 'tap', 'category_list', 'viewer-prepay00207', '00000000-0000-0000-0000-000000000207',
          (select created_at from bookings where id = (select v from bk where k = 'G')::uuid) - interval '1 minute');
insert into results select 'P2×SEAM: nothing is charged while the booking waits for payment',
  not exists (select 1 from promotion_ledger l join bookings b on b.code = l.ref where l.kind = 'booking' and b.id = (select v from bk where k = 'G')::uuid);
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select mark_booking_paid((select v from bk where k = 'G'));
reset role;
insert into results select 'P2×SEAM: "Received" confirms and charges the ad-attributed booking once',
  (select count(*) from promotion_ledger l join bookings b on b.code = l.ref where l.kind = 'booking' and b.id = (select v from bk where k = 'G')::uuid) = 1;
update promotion_settings set enabled = false, price_per_booking = null;
insert into results select 'P2: notification kinds keep every earlier kind (0020–0036) and add booking-paid',
  d like '%name-address-changed%' and d like '%booking-requested%' and d like '%promotion-topup-credited%' and d like '%booking-paid%'
  from (select pg_get_constraintdef(oid) d from pg_constraint where conname = 'partner_notifications_kind_check') x;
-- end 0038 ------------------------------------------------------------------------------------------------
-- 0039 D197: Book now (instant booking with spot holds) -------------------------------------------------------
reset role;
insert into bk values
  ('T6', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 6 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('T7', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 7 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text);
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"instant","spots":2,"payment_mode":"at_studio","hold_min":90}');
    insert into results values ('B3: a hold is 5–60 minutes', false);
  exception when others then insert into results values ('B3: a hold is 5–60 minutes', sqlerrm like '%bad_settings%'); end;
  begin perform set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'tkey'), '{"mode":"instant"}');
    insert into results values ('B3: Book now needs weekly class times', false);
  exception when others then insert into results values ('B3: Book now needs weekly class times', sqlerrm like '%offer_has_no_times%'); end;
end $$;
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"instant","spots":2,"payment_mode":"at_studio"}');
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'B3: guests see Book now with the default 15-min hold', o->>'mode' = 'instant' and (o->>'hold_min')::int = 15
  from jsonb_array_elements(booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'offers') o where o->>'offer_key' = (select v from bk where k = 'key');
-- (a) at the studio: confirmed at once, the place counted; the promotion seam runs on → confirmed
reset role;
update promotion_settings set enabled = true, price_per_booking = 50000;
insert into promotion_ledger (establishment_id, amount, kind, note) values ('ufitu-pilates-dang-thi-nhu', 200000, 'adjustment', 'test: instant seam');
insert into promotion_events (campaign_id, establishment_id, kind, placement, viewer, customer_id, created_at)
  values ((select v from bk where k = 'cid')::uuid, 'ufitu-pilates-dang-thi-nhu', 'tap', 'category_list', 'viewer-instant0203', '00000000-0000-0000-0000-000000000203', now() - interval '1 minute');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000206';
insert into bk select 'I1', j->>'id' from (select request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T6')::timestamptz) j) x;
insert into results select 'B3: Book now at the studio is confirmed at once (no studio answer)', status = 'confirmed' and instant and amount_due_vnd is null and decided_at is not null and pay_deadline is null
  from bookings where id = (select v from bk where k = 'I1')::uuid;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000203';
insert into bk select 'I2', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T6')::timestamptz)->>'id';
reset role;
insert into results select 'B3: an ad-attributed Book now is charged once when confirmed',
  (select count(*) from promotion_ledger l join bookings b on b.code = l.ref where l.kind = 'booking' and b.id = (select v from bk where k = 'I2')::uuid) = 1
  and not exists (select 1 from promotion_ledger l join bookings b on b.code = l.ref where l.kind = 'booking' and b.id = (select v from bk where k = 'I1')::uuid);
update promotion_settings set enabled = false, price_per_booking = null;
insert into results select 'B3: the studio gets an in-app "booking-instant" notice', count(*) >= 2 from partner_notifications where kind = 'booking-instant';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T6')::timestamptz);
    insert into results values ('B3: Book now never overfills the owner''s places', false);
  exception when others then insert into results values ('B3: Book now never overfills the owner''s places', sqlerrm like '%full%'); end;
end $$;
insert into results select 'B3: the page shows the places taken from real bookings only', (t->>'taken')::int = 2
  from jsonb_array_elements(booking_offer_settings('ufitu-pilates-dang-thi-nhu')->'taken') t
  where t->>'offer_key' = (select v from bk where k = 'key') and (t->>'slot_start')::timestamptz = (select v from bk where k = 'T6')::timestamptz;
-- (b) paid in full: held for 15 minutes while paying, then Received → confirmed; unpaid → expired, the place is released
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"instant","spots":1,"payment_mode":"full","hold_min":15}');
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000204';
insert into bk select 'H1', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T7')::timestamptz)->>'id';
insert into results select 'B3: Book now with payment holds the place for 15 minutes', status = 'held' and amount_due_vnd = 450000
  and pay_deadline between now() + interval '14 minutes' and now() + interval '16 minutes' from bookings where id = (select v from bk where k = 'H1')::uuid;
insert into results select 'B3: the customer reads what to pay for a held place', (booking_payment((select v from bk where k = 'H1'))->>'amount_vnd')::int = 450000;
select booking_customer_paid((select v from bk where k = 'H1'));
insert into results select 'B3: "I''ve paid" keeps the place held (the studio still confirms)', status = 'held' and customer_paid_at is not null from bookings where id = (select v from bk where k = 'H1')::uuid;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
do $$ begin
  begin perform request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T7')::timestamptz);
    insert into results values ('B3: a held place counts', false);
  exception when others then insert into results values ('B3: a held place counts', sqlerrm like '%full%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'B3: held places are payments due on the badge', payments_due >= 1 from partner_booking_badges() where establishment_id = 'ufitu-pilates-dang-thi-nhu';
reset role;
update bookings set pay_deadline = now() - interval '1 minute' where id = (select v from bk where k = 'H1')::uuid;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
insert into bk select 'H2', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T7')::timestamptz)->>'id';
reset role;
insert into results select 'B3: an unpaid hold expires and releases the place', (select status from bookings where id = (select v from bk where k = 'H1')::uuid) = 'expired'
  and (select status from bookings where id = (select v from bk where k = 'H2')::uuid) = 'held';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
do $$ begin
  begin perform mark_booking_paid((select v from bk where k = 'H1')); insert into results values ('B3: a late payment cannot take a place someone else holds', false);
  exception when others then insert into results values ('B3: a late payment cannot take a place someone else holds', sqlerrm like '%full%'); end;
end $$;
insert into results select 'B3: Received confirms a held place', mark_booking_paid((select v from bk where k = 'H2')) = 'confirmed';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000202';
insert into results select 'B3: the customer can cancel a confirmed Book now', cancel_booking((select v from bk where k = 'H2')) = 'cancelled_by_customer';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000207';
insert into bk select 'H3', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T7')::timestamptz)->>'id';
insert into results select 'B3: a held place can be cancelled by the customer', cancel_booking((select v from bk where k = 'H3')) = 'cancelled_by_customer';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2,"payment_mode":"at_studio"}');
reset role;
-- end 0039 ------------------------------------------------------------------------------------------------
-- 0034 D191: Q&A (suggested + own questions) goes through the same draft → publish flow
insert into results select 'Q: content accepts suggested and own questions, answered or not yet',
  partner_content_valid('{"qa":[{"key":"beginners","a":"Có, lớp nhóm nhỏ có huấn luyện viên kèm."},{"key":"parking"},{"q":"Có phòng tắm không?","a":"Có."}]}'::jsonb);
insert into results select 'Q: both/neither, short/long text, unknown fields, bad keys, duplicates and too many refused',
  not partner_content_valid('{"qa":[{"key":"parking","q":"Có chỗ gửi xe không?"}]}'::jsonb)
  and not partner_content_valid('{"qa":[{"a":"Có."}]}'::jsonb)
  and not partner_content_valid('{"qa":[{"q":"Hả?"}]}'::jsonb)
  and not partner_content_valid(jsonb_build_object('qa', jsonb_build_array(jsonb_build_object('key', 'parking', 'a', repeat('x', 1001)))))
  and not partner_content_valid('{"qa":[{"key":"parking","a":"   "}]}'::jsonb)
  and not partner_content_valid('{"qa":[{"key":"Bad Key!"}]}'::jsonb)
  and not partner_content_valid('{"qa":[{"key":null,"q":"Có phòng tắm không?"}]}'::jsonb)
  and not partner_content_valid('{"qa":[{"key":"parking","secret":"x"}]}'::jsonb)
  and not partner_content_valid('{"qa":[{"key":"parking"},{"key":"parking"}]}'::jsonb)
  and not partner_content_valid(jsonb_build_object('qa', (select jsonb_agg(jsonb_build_object('q', 'Câu hỏi số ' || i || '?')) from generate_series(1, 9) i)))
  and not partner_content_valid(jsonb_build_object('qa', (select jsonb_agg(jsonb_build_object('key', 'k' || i || 'x')) from generate_series(1, 21) i)))
  and not partner_content_valid('{"qa":{"key":"parking"}}'::jsonb);
insert into results select 'Q: eight own questions and twenty long answers fit',
  partner_content_valid(jsonb_build_object('qa', (select jsonb_agg(case when i <= 8 then jsonb_build_object('q', 'Câu hỏi riêng số ' || i || '?', 'a', repeat('Trả lời ', 125))
    else jsonb_build_object('key', 'k' || i || 'x', 'a', repeat('Trả lời ', 125)) end) from generate_series(1, 20) i)));
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
insert into partner_drafts (establishment_id, content) values ('sample-pilates-studio', '{"hours":{"mon":[["07:00","20:00"]]},"qa":[{"key":"beginners","a":"Có, mọi lớp đều có người mới."},{"key":"parking"}]}')
  on conflict (establishment_id) do update set content = excluded.content;
do $$ begin
  begin update partner_drafts set content = '{"qa":[{"key":"parking","q":"Có chỗ gửi xe không?"}]}' where establishment_id = 'sample-pilates-studio';
    insert into results values ('Q: an invalid Q&A draft is refused', false);
  exception when others then insert into results values ('Q: an invalid Q&A draft is refused', sqlerrm like '%check%'); end;
end $$;
select publish_partner_page('sample-pilates-studio');
insert into results select 'Q: the owner publishes Q&A; the publication keeps it (unanswered stays unanswered)',
  content->'qa' = '[{"key":"beginners","a":"Có, mọi lớp đều có người mới."},{"key":"parking"}]'::jsonb from partner_publications where establishment_id = 'sample-pilates-studio';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000102';
do $$ begin
  begin insert into partner_drafts (establishment_id, content) values ('sample-pilates-studio', '{"qa":[{"key":"parking","a":"Không."}]}');
    insert into results values ('Q: a non-partner cannot write Q&A', false);
  exception when others then insert into results values ('Q: a non-partner cannot write Q&A', true); end;
end $$;
reset role;
-- 0037 D198: "customers book on K's" counts as the booking method --------------------------------------------
insert into results select 'K: content accepts ks_booking (boolean only)',
  partner_content_valid('{"offers":[{"kind":"class","title":"Mat","ks_booking":true}]}'::jsonb)
  and not partner_content_valid('{"offers":[{"kind":"class","title":"Mat","ks_booking":"yes"}]}'::jsonb);
insert into results select 'K: ks_booking + weekly times needs no outside link; without either, or by appointment, or with no times it does',
  not ('offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"Mat","format":"Nhóm","slots":["sat-08:00"],"ks_booking":true}]}'::jsonb)))
  and 'offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"Mat","format":"Nhóm","slots":["sat-08:00"]}]}'::jsonb))
  and 'offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"1 kèm 1","format":"1 kèm 1","by_appointment":true,"ks_booking":true}]}'::jsonb))
  and 'offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"trial","title":"Thử","format":"Nhóm","ks_booking":true}]}'::jsonb))
  and 'offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"package","title":"Gói 10","sessions":10,"ks_booking":true}]}'::jsonb));
-- D204 (0041) package rule: packages need no link once the page has a trial / class booked on K's.
insert into results select 'D204: a package without a link is refused when no class is booked on K''s',
  'offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"Mat","format":"Nhóm","slots":["sat-08:00"],"booking_url":"https://example.com/book"},{"kind":"package","title":"Gói 10","sessions":10}]}'::jsonb))
  and 'offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"1 kèm 1","format":"1 kèm 1","by_appointment":true,"ks_booking":true},{"kind":"package","title":"Gói 10","sessions":10}]}'::jsonb));
insert into results select 'D204: a package without a link is allowed when a class is booked on K''s',
  not ('offer_booking' = any(partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"Mat","format":"Nhóm","slots":["sat-08:00"],"ks_booking":true},{"kind":"package","title":"Gói 10","sessions":10}]}'::jsonb)));
insert into bk values ('kskey', booking_offer_key('Lớp đặt trên K''s'));
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
update partner_drafts set content = '{"hours":{"mon":[["07:00","20:00"]]},"offers":[{"kind":"class","title":"Lớp đặt trên K''s","format":"Nhóm nhỏ","max_people":4,"slots":["mon-18:00","thu-18:00"]}]}'
  where establishment_id = 'sample-pilates-studio';
do $$ begin
  begin perform publish_partner_page('sample-pilates-studio'); insert into results values ('K: without a link or K''s booking, publish is refused', false);
  exception when others then insert into results values ('K: without a link or K''s booking, publish is refused', sqlerrm like '%page_incomplete%offer_booking%'); end;
end $$;
update partner_drafts set content = jsonb_set(content, '{offers,0,ks_booking}', 'true') where establishment_id = 'sample-pilates-studio';
insert into results select 'K: with K''s booking + weekly times, publish succeeds without a link', publish_partner_page('sample-pilates-studio') ? 'published_at';
insert into results select 'K: publishing turns booking requests on (spots = max people)', count(*) = 1 and bool_and(mode = 'request' and spots = 4 and updated_by = '00000000-0000-0000-0000-000000000104')
  from booking_settings where establishment_id = 'sample-pilates-studio' and offer_key = (select v from bk where k = 'kskey');
select set_booking_settings('sample-pilates-studio', (select v from bk where k = 'kskey'), '{"mode":"off"}');
select publish_partner_page('sample-pilates-studio');
reset role;
insert into results select 'K: republishing keeps the owner''s choice (booking stays off)', count(*) = 1 and bool_and(mode = 'off')
  from booking_settings where establishment_id = 'sample-pilates-studio' and offer_key = (select v from bk where k = 'kskey');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000104';
update partner_drafts set content = jsonb_set(content, '{offers}', (content->'offers') || '[{"kind":"package","title":"Gói 10 buổi","sessions":10,"price_vnd":4000000}]'::jsonb)
  where establishment_id = 'sample-pilates-studio';
select publish_partner_page('sample-pilates-studio');
reset role;
insert into results select 'D204: a page with a K''s-booked class publishes a package without a link',
  exists (select 1 from partner_publications p, jsonb_array_elements(p.content->'offers') o
          where p.establishment_id = 'sample-pilates-studio' and o->>'kind' = 'package' and o->>'booking_url' is null and p.content->>'booking_url' is null);
-- end 0037 ------------------------------------------------------------------------------------------------
-- end 0020 ------------------------------------------------------------------------------------------------
-- 0042 D205: auto-confirm from the studio's SePay webhook + booking e-mail outbox ---------------------------------
reset role;
insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-000000000208', 'custf@example.com', now());
insert into bk values
  ('T8', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 8 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text),
  ('T9', (((now() at time zone 'Asia/Ho_Chi_Minh')::date + 9 + time '18:00') at time zone 'Asia/Ho_Chi_Minh')::text);
set role authenticated;
-- (a) the studio setting: off by default, owner-only, needs a key + payout account
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into results select 'AC: auto-confirm is off by default (no key)', not (j->>'enabled')::boolean and not (j->>'has_key')::boolean and j->>'provider' = 'sepay'
  from (select payment_autoconfirm_settings('ufitu-pilates-dang-thi-nhu') j) x;
do $$ begin
  begin perform set_payment_autoconfirm('ufitu-pilates-dang-thi-nhu', true); insert into results values ('AC: cannot turn on without a webhook key', false);
  exception when others then insert into results values ('AC: cannot turn on without a webhook key', sqlerrm like '%no_webhook_key%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000205';
do $$ begin
  begin perform new_payment_webhook_key('ufitu-pilates-dang-thi-nhu'); insert into results values ('AC: a manager cannot create the webhook key', false);
  exception when others then insert into results values ('AC: a manager cannot create the webhook key', sqlerrm like '%not_owner%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000206';
do $$ begin
  begin perform payment_autoconfirm_settings('ufitu-pilates-dang-thi-nhu'); insert into results values ('AC: a customer cannot read the setting', false);
  exception when others then insert into results values ('AC: a customer cannot read the setting', sqlerrm like '%not_partner%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
insert into bk select 'wk0', new_payment_webhook_key('ufitu-pilates-dang-thi-nhu');
insert into bk select 'wk', new_payment_webhook_key('ufitu-pilates-dang-thi-nhu');   -- a new key replaces the old one
select set_payment_autoconfirm('ufitu-pilates-dang-thi-nhu', true);
insert into results select 'AC: the owner gets a letters+digits key once; only a hint is readable', (select v from bk where k = 'wk') ~ '^ks[0-9a-f]{40}$'
  and (j->>'enabled')::boolean and (j->>'has_key')::boolean and j->>'key_hint' = right((select v from bk where k = 'wk'), 4) and not (j::text like '%' || (select v from bk where k = 'wk') || '%')
  from (select payment_autoconfirm_settings('ufitu-pilates-dang-thi-nhu') j) x;
insert into results select 'AC: partners never read the setting table or the event log directly', (select count(*) from payment_autoconfirm) = 0 and (select count(*) from payment_events) = 0;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'AC: K''s staff read the setting (hash only)', count(*) = 1 and bool_and(key_hash ~ '^[0-9a-f]{64}$') from payment_autoconfirm where establishment_id = 'ufitu-pilates-dang-thi-nhu';
-- (b) only the server (service_role) calls the seams
insert into results select 'AC: guests and signed-in users cannot call booking_auto_confirm / the e-mail seams',
  not has_function_privilege('anon', 'booking_auto_confirm(text, text, text, text, integer, text, jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'booking_auto_confirm(text, text, text, text, integer, text, jsonb)', 'execute')
  and has_function_privilege('service_role', 'booking_auto_confirm(text, text, text, text, integer, text, jsonb)', 'execute')
  and not has_function_privilege('authenticated', 'email_outbox_claim(uuid)', 'execute') and not has_function_privilege('anon', 'email_outbox_done(uuid, boolean, text)', 'execute');
do $$ begin
  begin perform booking_auto_confirm('sepay', 'x', 'k', 'KSAAAAA', 1000, '1', '{}'); insert into results values ('AC: a signed-in caller is refused', false);
  exception when insufficient_privilege then insert into results values ('AC: a signed-in caller is refused', true); end;
end $$;
-- (c) an ad-attributed Book now, paid in full → held; the money arrives
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"instant","spots":3,"payment_mode":"full","hold_min":15}');
reset role;
update promotion_settings set enabled = true, price_per_booking = 50000;
insert into promotion_ledger (establishment_id, amount, kind, note) values ('ufitu-pilates-dang-thi-nhu', 200000, 'adjustment', 'test: auto-confirm seam');
insert into promotion_events (campaign_id, establishment_id, kind, placement, viewer, customer_id, created_at)
  values ((select v from bk where k = 'cid')::uuid, 'ufitu-pilates-dang-thi-nhu', 'tap', 'category_list', 'viewer-auto0208', '00000000-0000-0000-0000-000000000208', now() - interval '1 minute');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000208';
insert into bk select 'A1', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T8')::timestamptz)->>'id';
reset role;
insert into bk select 'A1c', replace(code, '-', '') from bookings where id = (select v from bk where k = 'A1')::uuid;
create temp table ac (k text primary key, j jsonb);
grant all on ac to service_role;
grant select on bk, results to service_role; grant insert on results to service_role;
set role service_role;
insert into ac select 'badkey', booking_auto_confirm('sepay', 'tx-0', 'ks-not-a-key', (select v from bk where k = 'A1c'), 450000, '0987654321', '{}');
insert into ac select 'oldkey', booking_auto_confirm('sepay', 'tx-0', (select v from bk where k = 'wk0'), (select v from bk where k = 'A1c'), 450000, '0987654321', '{}');
insert into ac select 'amount', booking_auto_confirm('sepay', 'tx-1', (select v from bk where k = 'wk'), (select v from bk where k = 'A1c'), 440000, '0987654321', '{}');
insert into ac select 'account', booking_auto_confirm('sepay', 'tx-2', (select v from bk where k = 'wk'), (select v from bk where k = 'A1c'), 450000, '0123456789', '{}');
insert into ac select 'nocode', booking_auto_confirm('sepay', 'tx-3', (select v from bk where k = 'wk'), 'KSZZZZZ', 450000, '0987654321', '{}');
reset role;
insert into results select 'AC: an unknown or replaced key is refused and not logged', (select j->>'outcome' from ac where k = 'badkey') = 'bad_key'
  and (select j->>'outcome' from ac where k = 'oldkey') = 'bad_key' and not exists (select 1 from payment_events where provider_ref = 'tx-0');
insert into results select 'AC: a wrong amount is logged, never confirmed', (select j->>'outcome' from ac where k = 'amount') = 'amount_mismatch';
insert into results select 'AC: a transfer to another account is logged, never confirmed', (select j->>'outcome' from ac where k = 'account') = 'account_mismatch';
insert into results select 'AC: a code that is not this studio''s booking is logged, never confirmed', (select j->>'outcome' from ac where k = 'nocode') = 'no_booking';
insert into results select 'AC: after the mismatches the place is still held, nothing charged', status = 'held' and paid_at is null
  and not exists (select 1 from promotion_ledger l where l.kind = 'booking' and l.ref = b.code) from bookings b where id = (select v from bk where k = 'A1')::uuid;
set role service_role;
-- the bank shows the code with the dash removed and odd spacing / case; the account number with spaces
insert into ac select 'ok', booking_auto_confirm('sepay', 'tx-4', (select v from bk where k = 'wk'), lower((select v from bk where k = 'A1c')), 450000, '0987 654 321', '{"id":4}');
insert into ac select 'dup', booking_auto_confirm('sepay', 'tx-4', (select v from bk where k = 'wk'), (select v from bk where k = 'A1c'), 450000, '0987654321', '{"id":4}');
insert into ac select 'again', booking_auto_confirm('sepay', 'tx-5', (select v from bk where k = 'wk'), (select v from bk where k = 'A1c'), 450000, '0987654321', '{"id":5}');
reset role;
insert into results select 'AC: right code + amount + account → confirmed (paid), no studio user recorded', (select j->>'outcome' from ac where k = 'ok') = 'confirmed'
  and status = 'confirmed' and paid_at is not null and paid_marked_by is null from bookings where id = (select v from bk where k = 'A1')::uuid;
insert into results select 'AC: the same transaction again is a duplicate; a second transfer is "already paid"',
  (select j->>'outcome' from ac where k = 'dup') = 'duplicate' and (select j->>'outcome' from ac where k = 'again') = 'already_paid';
insert into results select 'AC: the ad-attributed booking is charged exactly once', count(*) = 1
  from promotion_ledger l join bookings b on b.code = l.ref where l.kind = 'booking' and b.id = (select v from bk where k = 'A1')::uuid;
update promotion_settings set enabled = false, price_per_booking = null;
insert into results select 'AC: the studio gets an in-app "booking-auto-paid" notice (owner + manager)', count(*) = 2
  from partner_notifications where kind = 'booking-auto-paid' and payload->>'booking' = (select v from bk where k = 'A1');
insert into results select 'AC: every delivery with the studio''s key is logged once', count(*) = 5 and count(distinct provider_ref) = 5
  from payment_events where establishment_id = 'ufitu-pilates-dang-thi-nhu';
-- (d) a late transfer (hold expired, class still has room) is still accepted; a turned-off setting confirms nothing
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000207';
insert into bk select 'A2', request_booking('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), (select v from bk where k = 'T9')::timestamptz)->>'id';
reset role;
update bookings set pay_deadline = now() - interval '1 minute' where id = (select v from bk where k = 'A2')::uuid;
insert into bk select 'A2c', replace(code, '-', '') from bookings where id = (select v from bk where k = 'A2')::uuid;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_payment_autoconfirm('ufitu-pilates-dang-thi-nhu', false);
set role service_role;
insert into ac select 'off', booking_auto_confirm('sepay', 'tx-6', (select v from bk where k = 'wk'), (select v from bk where k = 'A2c'), 450000, '0987654321', '{}');
reset role;
insert into results select 'AC: turned off → logged, nothing confirmed', (select j->>'outcome' from ac where k = 'off') = 'disabled'
  and (select status from bookings where id = (select v from bk where k = 'A2')::uuid) = 'expired';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_payment_autoconfirm('ufitu-pilates-dang-thi-nhu', true);
set role service_role;
insert into ac select 'late', booking_auto_confirm('sepay', 'tx-7', (select v from bk where k = 'wk'), (select v from bk where k = 'A2c'), 450000, '0987654321', '{}');
reset role;
insert into results select 'AC: a late transfer is confirmed while the class has room', (select j->>'outcome' from ac where k = 'late') = 'confirmed'
  and (select status from bookings where id = (select v from bk where k = 'A2')::uuid) = 'confirmed';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000205';
insert into results select 'AC: the portal shows the last delivery to owners / managers', (payment_autoconfirm_settings('ufitu-pilates-dang-thi-nhu')->'last_event'->>'outcome') = 'confirmed';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000201';
select set_booking_settings('ufitu-pilates-dang-thi-nhu', (select v from bk where k = 'key'), '{"mode":"request","spots":2,"payment_mode":"at_studio"}');
-- (e) e-mail outbox: studio notices + customer status changes; staff-only; opt-out; claim / done
reset role;
insert into results select 'EM: a studio e-mail per owner/manager for the auto-paid notice', count(*) = 2
  from email_outbox where kind = 'studio-auto-paid' and audience = 'studio' and booking_id = (select v from bk where k = 'A1')::uuid;
insert into results select 'EM: the customer gets a "confirmed" e-mail when the money arrived', count(*) = 1
  from email_outbox where kind = 'customer-confirmed' and recipient_id = '00000000-0000-0000-0000-000000000208' and booking_id = (select v from bk where k = 'A1')::uuid;
insert into results select 'EM: earlier flows queued requested / instant / awaiting-payment / expired e-mails',
  exists (select 1 from email_outbox where kind = 'studio-requested') and exists (select 1 from email_outbox where kind = 'customer-awaiting-payment')
  and exists (select 1 from email_outbox where kind = 'customer-expired') and exists (select 1 from email_outbox where kind = 'studio-instant');
insert into results select 'EM: a held place (the customer is paying now) queues no customer e-mail', not exists (select 1 from email_outbox where audience = 'customer'
  and booking_id = (select v from bk where k = 'A1')::uuid and kind <> 'customer-confirmed');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000208';
insert into results select 'EM: customers never read the outbox', count(*) = 0 from email_outbox;
update user_profiles set email_notifications = false where user_id = '00000000-0000-0000-0000-000000000208';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'EM: K''s staff read the outbox', count(*) > 0 from email_outbox;
reset role;
insert into user_profiles (user_id, email_notifications) values ('00000000-0000-0000-0000-000000000208', false) on conflict (user_id) do nothing;
insert into bk select 'eo_cust', id::text from email_outbox where kind = 'customer-confirmed' and booking_id = (select v from bk where k = 'A1')::uuid;
insert into bk select 'eo_owner', id::text from email_outbox where kind = 'studio-auto-paid' and recipient_id = '00000000-0000-0000-0000-000000000201' and booking_id = (select v from bk where k = 'A1')::uuid;
set role service_role;
insert into ac select 'claim_cust', email_outbox_claim((select v from bk where k = 'eo_cust')::uuid);
insert into ac select 'claim_owner', email_outbox_claim((select v from bk where k = 'eo_owner')::uuid);
select email_outbox_done((select v from bk where k = 'eo_owner')::uuid, true, null);
insert into ac select 'claim_again', coalesce(email_outbox_claim((select v from bk where k = 'eo_owner')::uuid), 'null'::jsonb);
reset role;
insert into results select 'EM: an opted-out customer is skipped (recorded)', (select j->>'skip' from ac where k = 'claim_cust') = 'opted_out'
  and (select status from email_outbox where id = (select v from bk where k = 'eo_cust')::uuid) = 'skipped';
insert into results select 'EM: the claim gives the studio''s e-mail, locale and booking facts', j->>'to' = 'studio@example.com' and j->>'kind' = 'studio-auto-paid'
  and j->'booking'->>'code' = (select code from bookings where id = (select v from bk where k = 'A1')::uuid) and (j->'booking'->>'amount_due_vnd')::int = 450000
  and j->'booking'->>'establishment_name' is not null from ac where k = 'claim_owner';
insert into results select 'EM: a sent e-mail is never claimed again', (select j from ac where k = 'claim_again') = 'null'::jsonb
  and (select status from email_outbox where id = (select v from bk where k = 'eo_owner')::uuid) = 'sent';
-- end 0042 ------------------------------------------------------------------------------------------------
-- 0043 D206: dispute evidence files (PARTNER-06) + Admin removes one partner photo (PARTNER-15) -------------------
reset role;
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-000000000501', 'ev-owner@example.com', now()),
  ('00000000-0000-0000-0000-000000000502', 'ev-claimant@example.com', now()),
  ('00000000-0000-0000-0000-000000000503', 'ev-other@example.com', now());
insert into partner_access (establishment_id, user_id, role, source) values ('banh-mi-huynh-hoa', '00000000-0000-0000-0000-000000000501', 'owner', 'invitation');
create temp table ev (k text primary key, v text);
grant all on ev to anon, authenticated;
with d as (insert into partner_disputes (establishment_id, claimant_id, role, evidence)
  values ('banh-mi-huynh-hoa', '00000000-0000-0000-0000-000000000502', 'owner', 'I run this shop; licence and tax registration attached.') returning id)
insert into ev select 'did', id::text from d;
insert into results select 'E: the evidence bucket is private (5 MB, images + PDF)', not public and file_size_limit = 5242880 and 'application/pdf' = any(allowed_mime_types)
  from storage.buckets where id = 'partner-evidence';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000502';
do $$ declare i int; n int := 0; did text := (select v from ev where k = 'did'); begin
  for i in 1..7 loop
    begin insert into storage.objects (bucket_id, name) values ('partner-evidence', did || '/f' || i || '.jpg'); n := n + 1; exception when others then null; end;
  end loop;
  insert into results values ('E: the claimant adds up to 6 files to their open dispute, not a 7th', n = 6);
  begin insert into storage.objects (bucket_id, name) values ('partner-evidence', did || '/sub/x.jpg'); insert into results values ('E: only <dispute id>/<file> paths', false);
  exception when others then insert into results values ('E: only <dispute id>/<file> paths', true); end;
  begin insert into storage.objects (bucket_id, name) values ('partner-evidence', 'banh-mi-huynh-hoa/x.jpg'); insert into results values ('E: a folder that is not a dispute is refused', false);
  exception when others then insert into results values ('E: a folder that is not a dispute is refused', true); end;
end $$;
insert into results select 'E: the claimant reads their files', count(*) = 6 from storage.objects where bucket_id = 'partner-evidence';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000503';
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('partner-evidence', (select v from ev where k = 'did') || '/intruder.jpg'); insert into results values ('E: someone else cannot add to the dispute', false);
  exception when others then insert into results values ('E: someone else cannot add to the dispute', true); end;
end $$;
delete from storage.objects where bucket_id = 'partner-evidence';
insert into results select 'E: someone else reads nothing', count(*) = 0 from storage.objects where bucket_id = 'partner-evidence';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000501';
delete from storage.objects where bucket_id = 'partner-evidence';
insert into results select 'E: the current owner never reads the evidence', count(*) = 0 from storage.objects where bucket_id = 'partner-evidence';
set role anon;
set request.jwt.claim.sub = '';
insert into results select 'E: the public reads nothing', count(*) = 0 from storage.objects where bucket_id = 'partner-evidence';
reset role;
insert into results select 'E: nobody else could delete the claimant''s files', count(*) = 6 from storage.objects where bucket_id = 'partner-evidence';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'E: K''s staff read the files', count(*) = 6 from storage.objects where bucket_id = 'partner-evidence';
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000502';
delete from storage.objects where bucket_id = 'partner-evidence' and name like '%/f6.jpg';
reset role;
insert into results select 'E: the claimant removes a file while the dispute is open', count(*) = 5 from storage.objects where bucket_id = 'partner-evidence';
update partner_disputes set status = 'current-owner', decision_reason = 'Test decision.', decided_at = now() where id = (select v::uuid from ev where k = 'did');
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000502';
do $$ begin
  begin insert into storage.objects (bucket_id, name) values ('partner-evidence', (select v from ev where k = 'did') || '/late.jpg'); insert into results values ('E: no new files once the dispute is decided', false);
  exception when others then insert into results values ('E: no new files once the dispute is decided', true); end;
end $$;
delete from storage.objects where bucket_id = 'partner-evidence';
insert into results select 'E: decided → the claimant can still read but not delete', count(*) = 5 from storage.objects where bucket_id = 'partner-evidence';
reset role;
insert into results select 'E: evidence helpers are not callable by the public', not has_function_privilege('anon', 'partner_evidence_upload_ok(text)', 'execute')
  and not has_function_privilege('anon', 'partner_evidence_readable(text)', 'execute');
-- PARTNER-15: one photo off the published page and the draft
insert into partner_publications (establishment_id, content) values ('banh-mi-huynh-hoa', '{"photos":["banh-mi-huynh-hoa/aaaaaaaa11.jpg","banh-mi-huynh-hoa/bbbbbbbb22.jpg","banh-mi-huynh-hoa/cccccccc33.jpg"]}')
  on conflict (establishment_id) do update set content = excluded.content, hidden = false;
insert into partner_drafts (establishment_id, content) values ('banh-mi-huynh-hoa', '{"photos":["banh-mi-huynh-hoa/aaaaaaaa11.jpg","banh-mi-huynh-hoa/bbbbbbbb22.jpg","banh-mi-huynh-hoa/cccccccc33.jpg"]}')
  on conflict (establishment_id) do update set content = excluded.content;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000501';
do $$ begin
  begin perform staff_remove_partner_photo('banh-mi-huynh-hoa', 'banh-mi-huynh-hoa/bbbbbbbb22.jpg', 'Not this shop.'); insert into results values ('E: only staff remove a single photo', false);
  exception when others then insert into results values ('E: only staff remove a single photo', sqlerrm like '%not_staff%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
do $$ begin
  begin perform staff_remove_partner_photo('banh-mi-huynh-hoa', 'banh-mi-huynh-hoa/bbbbbbbb22.jpg', 'no'); insert into results values ('E: a reason is required', false);
  exception when others then insert into results values ('E: a reason is required', sqlerrm like '%reason_required%'); end;
  begin perform staff_remove_partner_photo('banh-mi-huynh-hoa', 'banh-mi-huynh-hoa/zzzzzzzz99.jpg', 'Not this shop.'); insert into results values ('E: a photo not on the page is refused', false);
  exception when others then insert into results values ('E: a photo not on the page is refused', sqlerrm like '%photo_not_found%'); end;
end $$;
insert into ev select 'left', staff_remove_partner_photo('banh-mi-huynh-hoa', 'banh-mi-huynh-hoa/bbbbbbbb22.jpg', 'This photo shows another shop''s sign.')::text;
reset role;
insert into results select 'E: the photo leaves the page and the draft, the order of the rest is kept',
  (select v from ev where k = 'left')::jsonb = '["banh-mi-huynh-hoa/aaaaaaaa11.jpg","banh-mi-huynh-hoa/cccccccc33.jpg"]'::jsonb
  and (select content->'photos' from partner_publications where establishment_id = 'banh-mi-huynh-hoa') = '["banh-mi-huynh-hoa/aaaaaaaa11.jpg","banh-mi-huynh-hoa/cccccccc33.jpg"]'::jsonb
  and (select content->'photos' from partner_drafts where establishment_id = 'banh-mi-huynh-hoa') = '["banh-mi-huynh-hoa/aaaaaaaa11.jpg","banh-mi-huynh-hoa/cccccccc33.jpg"]'::jsonb;
insert into results select 'E: the history keeps the removal and its reason', count(*) = 1 from partner_publication_history
  where establishment_id = 'banh-mi-huynh-hoa' and action = 'remove-photo' and content->>'photo' = 'banh-mi-huynh-hoa/bbbbbbbb22.jpg' and reason = 'This photo shows another shop''s sign.';
insert into results select 'E: the owner is told why', count(*) = 1 from partner_notifications
  where establishment_id = 'banh-mi-huynh-hoa' and recipient_id = '00000000-0000-0000-0000-000000000501' and kind = 'photo-removed' and payload->>'reason' = 'This photo shows another shop''s sign.';
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
select staff_remove_partner_photo('banh-mi-huynh-hoa', 'banh-mi-huynh-hoa/aaaaaaaa11.jpg', 'Removed for the test.');
select staff_remove_partner_photo('banh-mi-huynh-hoa', 'banh-mi-huynh-hoa/cccccccc33.jpg', 'Removed for the test.');
reset role;
insert into results select 'E: the last photo removed → no photos key left', not (content ? 'photos') from partner_publications where establishment_id = 'banh-mi-huynh-hoa';
insert into results select 'E: staff_remove_partner_photo is not callable by anon', not has_function_privilege('anon', 'staff_remove_partner_photo(text, text, text)', 'execute');
-- end 0043 ------------------------------------------------------------------------------------------------
-- 0044 · D207 sample test content ------------------------------------------------------------------------------
-- The seed writes ONLY the 8 D187 sample rows, skips a sample that already has the PO's own draft / page, is
-- idempotent, and its content never reaches customers (lists, booking facts, ads).
reset role;
create temp table s44 (k text primary key, v text);
grant all on s44 to anon, authenticated;
create or replace function pg_temp.s44_fp(samples boolean) returns text language sql as $f$
  select md5(concat_ws('|',
    (select string_agg(establishment_id || content::text, ',' order by establishment_id) from partner_drafts where (establishment_id like 'sample-%') = samples),
    (select string_agg(establishment_id || content::text || hidden::text, ',' order by establishment_id) from partner_publications where (establishment_id like 'sample-%') = samples),
    (select count(*)::text from partner_publication_history where (establishment_id like 'sample-%') = samples),
    (select string_agg(establishment_id || offer_key || mode || spots || payment_mode, ',' order by establishment_id, offer_key) from booking_settings where (establishment_id like 'sample-%') = samples),
    (select string_agg(establishment_id || offer_key || price_vnd || active::text, ',' order by establishment_id) from first_visit_offers where (establishment_id like 'sample-%') = samples),
    (select string_agg(establishment_id || bank_bin || account_no || account_name, ',' order by establishment_id) from partner_payout_accounts where (establishment_id like 'sample-%') = samples)))
$f$;
insert into s44 values ('real_before', pg_temp.s44_fp(false));
insert into s44 select 'promo_before', md5(to_jsonb(s)::text) from promotion_settings s;
insert into s44 select 'campaigns_before', count(*)::text from promotion_campaigns;
-- start from samples with no content (earlier sections used sample-pilates-studio); the PO already edited sample-bar
delete from bookings where establishment_id like 'sample-%';
delete from first_visit_offers where establishment_id like 'sample-%';
delete from booking_settings where establishment_id like 'sample-%';
delete from partner_payout_accounts where establishment_id like 'sample-%';
delete from partner_publication_history where establishment_id like 'sample-%';
delete from partner_publications where establishment_id like 'sample-%';
delete from partner_drafts where establishment_id like 'sample-%';
insert into partner_drafts (establishment_id, content) values ('sample-bar', '{"description":"PO test edit"}');
select partner_ensure_sample_content();
insert into results select 'S44: the seed publishes the 7 samples without content, all is_sample', count(*) = 7 and bool_and(r.is_sample and r.id like 'sample-%')
  from partner_publications p join restaurants r on r.id = p.establishment_id where p.establishment_id like 'sample-%';
insert into results select 'S44: a sample with the PO''s own draft is left alone', (select content from partner_drafts where establishment_id = 'sample-bar') = '{"description":"PO test edit"}'
  and not exists (select 1 from partner_publications where establishment_id = 'sample-bar');
insert into results select 'S44: real listings are untouched', pg_temp.s44_fp(false) = (select v from s44 where k = 'real_before');
insert into results select 'S44: every offer title and Q&A answer says [MẪU]; the description says Dữ liệu mẫu',
  bool_and(p.content->>'description' like '%Dữ liệu mẫu%')
  and bool_and(not exists (select 1 from jsonb_array_elements(p.content->'offers') o where o->>'title' not like '[MẪU]%'))
  and bool_and(not exists (select 1 from jsonb_array_elements(p.content->'qa') q where q->>'a' not like '[MẪU]%'))
  and bool_and(jsonb_array_length(p.content->'qa') >= 2) and bool_and(p.content->'photos' is null)
  from partner_publications p where p.establishment_id like 'sample-%';
insert into results select 'S44: draft = published page, and every seeded page is complete (re-publishable as is)',
  bool_and(d.content = p.content) and bool_and(partner_page_missing(p.establishment_id, p.content) = '{}')
  from partner_publications p join partner_drafts d using (establishment_id) where p.establishment_id like 'sample-%';
insert into results select 'S44: Pilates — 3 classes + trial + package (no link, bought at the studio), studio facts, 6 Q&A',
  jsonb_array_length(content->'offers') = 5
  and (select count(*) from jsonb_array_elements(content->'offers') o where o->>'kind' = 'class' and (o->>'ks_booking')::boolean and jsonb_array_length(o->'slots') = 3) = 3
  and (select count(*) from jsonb_array_elements(content->'offers') o where o->>'kind' = 'trial' and (o->>'ks_booking')::boolean) = 1
  and (select count(*) from jsonb_array_elements(content->'offers') o where o->>'kind' = 'package' and o->'booking_url' is null and o->>'note' like '%Mua tại studio%') = 1
  and content->'studio'->'equipment' = '["Reformer","Mat"]' and jsonb_array_length(content->'qa') = 6
  from partner_publications where establishment_id = 'sample-pilates-studio';
insert into results select 'S44: Pilates booking — request at studio, Book now at studio, Book now full prepay, trial request',
  string_agg(mode || ':' || payment_mode || ':' || spots, ',' order by mode, payment_mode, spots) = 'instant:at_studio:4,instant:full:4,request:at_studio:1,request:at_studio:8'
  from booking_settings where establishment_id = 'sample-pilates-studio';
insert into results select 'S44: obviously fake payout account (NAPAS BIN, all-zero number, MAU KHONG CO THAT), not verified',
  bank_bin = '970436' and account_no = '000000000000' and account_name = 'MAU KHONG CO THAT' and not verified_by_ks
  from partner_payout_accounts where establishment_id = 'sample-pilates-studio';
insert into results select 'S44: first-visit offer 45.000₫ instead of 450.000₫ (−90 %) on the prepaid Book now class, live',
  (booking_first_visit('sample-pilates-studio')->>'price_vnd')::integer = 45000
  and (booking_first_visit('sample-pilates-studio')->>'published_price_vnd')::integer = 450000
  and (booking_first_visit('sample-pilates-studio')->>'discount_pct')::integer = 90
  and booking_first_visit('sample-pilates-studio')->>'title' = '[MẪU] Reformer trả trước · Đặt ngay';
insert into results select 'S44: only the Pilates sample gets booking / payout / offer rows',
  not exists (select 1 from booking_settings where establishment_id like 'sample-%' and establishment_id <> 'sample-pilates-studio')
  and not exists (select 1 from partner_payout_accounts where establishment_id like 'sample-%' and establishment_id <> 'sample-pilates-studio')
  and not exists (select 1 from first_visit_offers where establishment_id like 'sample-%' and establishment_id <> 'sample-pilates-studio');
insert into results select 'S44: promotion settings / campaigns are not changed by the seed', md5((select to_jsonb(s)::text from promotion_settings s)) = (select v from s44 where k = 'promo_before')
  and (select count(*) from promotion_campaigns)::text = (select v from s44 where k = 'campaigns_before');
insert into s44 values ('samples_once', pg_temp.s44_fp(true));
select partner_ensure_sample_content();
insert into results select 'S44: running the seed again changes nothing (idempotent)', pg_temp.s44_fp(true) = (select v from s44 where k = 'samples_once')
  and pg_temp.s44_fp(false) = (select v from s44 where k = 'real_before');
insert into s44 select 'lat', st_y(location::geometry)::text from restaurants where id = 'sample-pilates-studio';
insert into s44 select 'lon', st_x(location::geometry)::text from restaurants where id = 'sample-pilates-studio';
set request.jwt.claim.sub = '';
set role anon;
insert into results select 'S44: guests see no sample listing nor its published page', (select count(*) from restaurants where id like 'sample-%') = 0
  and (select count(*) from partner_publications where establishment_id like 'sample-%') = 0
  and (select count(*) from partner_publications where establishment_id = 'pho-bo-nam-dinh-725-tan-son') = 1;
insert into results select 'S44: guests learn nothing about the sample''s booking or first-visit offer',
  jsonb_array_length(booking_offer_settings('sample-pilates-studio')->'offers') = 0 and booking_offer_settings('sample-pilates-studio')->'first_visit' = 'null'::jsonb;
insert into results select 'S44: a sample is never the sponsored pick (nearby / list, at the sample''s own spot)',
  coalesce(get_sponsored('nearby', 'sport', (select v::float8 from s44 where k = 'lat'), (select v::float8 from s44 where k = 'lon'), 'viewer-s44aaaa1')->>'establishment_id', '') not like 'sample-%'
  and coalesce(get_sponsored('category_list', 'sport', null, null, 'viewer-s44aaaa1')->>'establishment_id', '') not like 'sample-%'
  and not exists (select 1 from jsonb_array_elements(get_weekly_picks('nearby', 'sport', (select v::float8 from s44 where k = 'lat'), (select v::float8 from s44 where k = 'lon'), 'viewer-s44aaaa1')) w
                  where w->>'establishment_id' like 'sample-%');
do $$ begin
  begin perform partner_ensure_sample_content(); insert into results values ('S44: guests cannot run the seed', false);
  exception when others then insert into results values ('S44: guests cannot run the seed', sqlerrm like '%permission denied%'); end;
end $$;
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000301';
insert into results select 'S44: a signed-in customer sees no sample content either', (select count(*) from partner_publications where establishment_id like 'sample-%') = 0
  and jsonb_array_length(booking_offer_settings('sample-pilates-studio')->'offers') = 0;
do $$ begin
  begin perform partner_ensure_sample_content(); insert into results values ('S44: signed-in users cannot run the seed', false);
  exception when others then insert into results values ('S44: signed-in users cannot run the seed', sqlerrm like '%permission denied%'); end;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-000000000105';
insert into results select 'S44: K''s staff see the sample''s 4 bookable classes and its first-visit offer',
  jsonb_array_length(booking_offer_settings('sample-pilates-studio')->'offers') = 4
  and (booking_offer_settings('sample-pilates-studio')->'first_visit'->>'price_vnd')::integer = 45000;
reset role;
-- end 0044 ------------------------------------------------------------------------------------------------
select (case when ok then 'PASS ' else 'FAIL ' end) || name from results;
select case when bool_and(coalesce(ok, false)) then 'ALL DB TESTS PASSED' else 'DB TESTS FAILED' end from results;  -- a NULL check (e.g. a row RLS hid) is a failure
