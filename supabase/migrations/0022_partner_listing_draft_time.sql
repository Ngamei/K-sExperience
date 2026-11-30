-- 0022 · Owner view (D101, PO 2026-11-30): the page stays view-only; owners edit from Settings → Your business,
-- one draft per branch. Settings shows "Draft saved HH:MM · not published" per branch, so my_partner_listings()
-- also returns when the draft was last saved and whether that was by the caller. Read-only change: same access rules
-- as 0020 (caller's own active partner access only).
set search_path = public, extensions;

drop function if exists my_partner_listings();
create function my_partner_listings() returns table (establishment_id text, name text, address text, role text, has_draft boolean,
  published_at timestamptz, hidden boolean, experiences text[], draft_updated_at timestamptz, draft_by_me boolean)
language sql stable security definer set search_path = public as $$
  select a.establishment_id, r.name, r.address, a.role,
         d.establishment_id is not null,
         p.published_at, coalesce(p.hidden, false),
         coalesce((select array_agg(e.experience_id order by e.experience_id) from establishment_experiences e where e.establishment_id = a.establishment_id), '{}'),
         d.updated_at, coalesce(d.updated_by = auth.uid(), false)
  from partner_access a join restaurants r on r.id = a.establishment_id
  left join partner_publications p on p.establishment_id = a.establishment_id
  left join partner_drafts d on d.establishment_id = a.establishment_id
  where a.user_id = auth.uid() and a.revoked_at is null
  order by r.name
$$;
revoke execute on function my_partner_listings() from public, anon;
grant execute on function my_partner_listings() to authenticated;
