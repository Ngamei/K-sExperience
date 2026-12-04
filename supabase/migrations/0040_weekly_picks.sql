-- 0040 · PROMO-06 (D200): "Gợi ý tuần này / Suggested this week" — the businesses holding a weekly slot for the current
-- week, shown as one labelled block further down Nearby and the category lists (beyond the single top slot of
-- get_sponsored, D190). The map pins for ads are UI only (they reuse the picks already returned; no new view is counted).
--
-- Same eligibility as get_sponsored (promotion on, real listing, active owner, published and not hidden page), same
-- area rule (within 3 km of the point when one is given), at most `max_weekly_slots_per_area` picks, and `exclude` lets
-- the app leave out the business already shown in the top slot. Records one view per viewer, slot and day, so a tap on
-- a block card or pin is counted by the existing record_ad_tap (it needs a view first). Never charges: a weekly slot is
-- paid once when bought (buy_weekly_slot). Nothing personal is read or stored; the viewer id is the random browser id.
create or replace function get_weekly_picks(placement text, exp text, lat double precision default null, lon double precision default null,
  viewer text default null, exclude text default null) returns jsonb
language plpgsql volatile security definer set search_path = public, extensions as $$
declare s promotion_settings; pt extensions.geography; wk date; picks jsonb;
begin
  select * into s from promotion_settings;
  if placement not in ('nearby', 'category_list') or not coalesce(s.enabled, false) then return '[]'::jsonb; end if;
  if viewer is not null and viewer !~ '^[A-Za-z0-9-]{8,64}$' then viewer := null; end if;
  if lat is not null and lon is not null then pt := extensions.st_setsrid(extensions.st_makepoint(lon, lat), 4326)::extensions.geography; end if;
  wk := promotion_today() - (extract(isodow from promotion_today())::integer - 1);   -- this week's Monday, Vietnam time

  with chosen as materialized (
    select x.id as slot_id, x.establishment_id as est_id
    from promotion_weekly_slots x join restaurants r on r.id = x.establishment_id
    where x.experience_id = exp and x.week_start = wk
      and (exclude is null or x.establishment_id <> exclude)
      and promotion_listing_ok(x.establishment_id)
      and (pt is null or extensions.st_dwithin(r.location, pt, 3000))
    order by random()
    limit greatest(coalesce(s.max_weekly_slots_per_area, 0), 0)
  ), seen as (
    insert into promotion_events (slot_id, establishment_id, kind, placement, viewer)
    select c.slot_id, c.est_id, 'view', get_weekly_picks.placement, get_weekly_picks.viewer from chosen c where get_weekly_picks.viewer is not null
    on conflict do nothing   -- a data-modifying WITH always runs to completion, whether or not it is read
  )
  select coalesce(jsonb_agg(jsonb_build_object('campaign_id', null, 'slot_id', c.slot_id, 'kind', 'weekly',
           'establishment_id', r.id, 'name', coalesce(p.content->>'name', r.name), 'neighbourhood', r.neighbourhood, 'venue_type', r.venue_type,
           'lat', r.lat, 'lon', r.lon, 'offer', null, 'experience', exp, 'radius_km', null) order by r.name), '[]'::jsonb)
    into picks
  from chosen c join restaurants r on r.id = c.est_id left join partner_publications p on p.establishment_id = r.id;
  return picks;
end $$;
revoke execute on function get_weekly_picks(text, text, double precision, double precision, text, text) from public;
grant execute on function get_weekly_picks(text, text, double precision, double precision, text, text) to anon, authenticated;
