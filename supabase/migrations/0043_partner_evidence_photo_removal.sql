-- 0043 · D206 — PO "3-4-2" step 4 (04/12/2026): partner portal gaps.
--
--   PARTNER-06 · Evidence files for ownership disputes (Flow 5). Until now a claimant could only type evidence (D104
--   kept uploads "not built"). A private bucket `partner-evidence` now takes up to 6 files per dispute (JPG / PNG /
--   WebP / PDF, ≤ 5 MB each) under `<dispute id>/…`. Only the claimant of that dispute may add or remove files, and
--   only while it is open or waiting for more evidence; the claimant and K's staff may read them; nobody else — not
--   the current owner, not the public. Files are never shown on a public page.
--
--   PARTNER-15 (Admin part) · Remove one partner photo. Before, staff could only remove a whole update or hide the
--   page (A6). `staff_remove_partner_photo(est, photo, reason)` takes one photo out of the published page and the
--   draft, records it in the page history ('remove-photo', with the reason) and tells the branch's partners
--   ('photo-removed'). The app then deletes the file from `partner-media` (staff may, 0030 policy).
set search_path = public, extensions;

-- ---------------------------------------------------------------- PARTNER-06: dispute evidence files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partner-evidence', 'partner-evidence', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- The dispute a file path belongs to (its first folder), or null when the folder is not a dispute id.
create or replace function partner_evidence_dispute(path text) returns uuid
language sql immutable as $$
  select case when split_part(coalesce(path, ''), '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(path, '/', 1)::uuid end
$$;

-- The signed-in claimant may still change the evidence of this dispute (open or more evidence asked).
create or replace function partner_evidence_writable(path text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from partner_disputes d where d.id = partner_evidence_dispute(path) and d.claimant_id = auth.uid()
                 and d.status in ('open', 'more-evidence'))
$$;

-- ... and has room for one more file (≤ 6 per dispute; counted before the new row exists).
create or replace function partner_evidence_upload_ok(path text) returns boolean
language sql stable security definer set search_path = public, storage as $$
  select partner_evidence_writable(path)
    and split_part(path, '/', 2) <> '' and position('/' in substr(path, 38)) = 0          -- exactly <dispute id>/<file>
    and (select count(*) from storage.objects o where o.bucket_id = 'partner-evidence' and partner_evidence_dispute(o.name) = partner_evidence_dispute(path)) < 6
$$;

-- The claimant (any status: they may look back at what they sent) or K's staff.
create or replace function partner_evidence_readable(path text) returns boolean
language sql stable security definer set search_path = public as $$
  select is_staff() or exists (select 1 from partner_disputes d where d.id = partner_evidence_dispute(path) and d.claimant_id = auth.uid())
$$;
revoke execute on function partner_evidence_writable(text), partner_evidence_upload_ok(text), partner_evidence_readable(text) from public, anon;
grant execute on function partner_evidence_writable(text), partner_evidence_upload_ok(text), partner_evidence_readable(text) to authenticated;

drop policy if exists "partner evidence claimant upload" on storage.objects;
drop policy if exists "partner evidence claimant or staff read" on storage.objects;
drop policy if exists "partner evidence claimant or staff delete" on storage.objects;
create policy "partner evidence claimant upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'partner-evidence' and (select auth.uid()) is not null and public.partner_evidence_upload_ok(name));
create policy "partner evidence claimant or staff read" on storage.objects for select to authenticated
  using (bucket_id = 'partner-evidence' and public.partner_evidence_readable(name));
create policy "partner evidence claimant or staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'partner-evidence' and (public.partner_evidence_writable(name) or (select public.is_staff())));

-- No trigger on storage.objects (on hosted Supabase that table belongs to the storage admin role): the claimant's
-- page and Admin list the dispute's folder through the Storage API, which these policies already scope.

-- ---------------------------------------------------------------- PARTNER-15: Admin removes one partner photo
alter table partner_publication_history drop constraint if exists partner_publication_history_action_check;
alter table partner_publication_history add constraint partner_publication_history_action_check
  check (action in ('publish', 'remove-update', 'hide', 'unhide', 'remove-photo'));

do $$
declare kinds text[];
begin
  select array_agg(distinct k order by k) into kinds from (
    select (regexp_matches(pg_get_constraintdef(c.oid), '([a-z0-9]+(?:-[a-z0-9]+)+)', 'g'))[1] k from pg_constraint c
    where c.conrelid = 'public.partner_notifications'::regclass and c.conname = 'partner_notifications_kind_check'
    union all select unnest(array['photo-removed'])) x;
  alter table partner_notifications drop constraint if exists partner_notifications_kind_check;
  execute format('alter table partner_notifications add constraint partner_notifications_kind_check check (kind = any (%L::text[]))', kinds);
end $$;

create or replace function staff_remove_partner_photo(est text, photo text, reason text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare pub partner_publications; next_photos jsonb;
begin
  if not is_staff() then raise exception 'not_staff' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(reason, ''))) < 5 then raise exception 'partner_refused:reason_required' using errcode = 'P0001'; end if;
  select * into pub from partner_publications where establishment_id = est for update;
  if pub.establishment_id is null then raise exception 'partner_refused:nothing_published' using errcode = 'P0001'; end if;
  if not coalesce(pub.content->'photos', '[]'::jsonb) ? photo then raise exception 'partner_refused:photo_not_found' using errcode = 'P0001'; end if;
  select coalesce(jsonb_agg(x order by i), '[]'::jsonb) into next_photos
  from jsonb_array_elements_text(pub.content->'photos') with ordinality t(x, i) where x <> photo;
  update partner_publications set content = case when jsonb_array_length(next_photos) = 0 then content - 'photos' else jsonb_set(content, '{photos}', next_photos) end
    where establishment_id = est;
  -- the draft must not bring the photo back at the next publish
  update partner_drafts set content = case when jsonb_array_length(coalesce((select jsonb_agg(x order by i) from jsonb_array_elements_text(content->'photos') with ordinality t(x, i) where x <> photo), '[]'::jsonb)) = 0
      then content - 'photos'
      else jsonb_set(content, '{photos}', (select jsonb_agg(x order by i) from jsonb_array_elements_text(content->'photos') with ordinality t(x, i) where x <> photo)) end
    where establishment_id = est and coalesce(content->'photos', '[]'::jsonb) ? photo;
  insert into partner_publication_history (establishment_id, action, content, actor, reason)
  values (est, 'remove-photo', jsonb_build_object('photo', photo), auth.uid(), btrim(reason));
  perform partner_notify_all(est, 'photo-removed', jsonb_build_object('reason', btrim(reason)));
  return next_photos;
end $$;
revoke execute on function staff_remove_partner_photo(text, text, text) from public, anon;
grant execute on function staff_remove_partner_photo(text, text, text) to authenticated;
