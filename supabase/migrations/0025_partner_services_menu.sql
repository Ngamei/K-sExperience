-- 0025 · Structured menus in the Partner Portal (PO 2026-11-30: "1 + 2 + 3").
--   D107 · Nail salons: service groups, duration, price type (fixed / from / range / per nail), add-ons attached to a
--          main service, how to book (walk-in, phone, Zalo, link) and the nail page-complete rule: at least one main
--          service with a duration, and at least one way to book.
--   D108 · Restaurants: an owner dish can link to K's dish catalogue (catalogue_id = dishes.id) with a shop variant
--          (Tái, Chín…). Unknown or rejected catalogue ids are refused at publish. The owner's dish never changes
--          K's catalogue entry and never becomes "verified-available" (rule 5): it stays "From the business".
set search_path = public, extensions;

create or replace function partner_content_valid(c jsonb) returns boolean
language sql immutable set search_path = public as $$
  select jsonb_typeof(c) = 'object'
    and pg_column_size(c) <= 32768
    and not exists (select 1 from jsonb_object_keys(c) k where k not in ('name','address','lat','lon','phone','website','booking_url','description','hours','offers','walk_in','zalo'))
    and (c->'name' is null or (jsonb_typeof(c->'name') = 'string' and char_length(btrim(c->>'name')) between 2 and 120))
    and (c->'address' is null or (jsonb_typeof(c->'address') = 'string' and char_length(btrim(c->>'address')) between 5 and 300))
    and ((c->'lat' is null and c->'lon' is null) or (jsonb_typeof(c->'lat') = 'number' and jsonb_typeof(c->'lon') = 'number'))
    and (c->'phone' is null or (jsonb_typeof(c->'phone') = 'string' and c->>'phone' ~ '^\+?[0-9 .-]{8,20}$'))
    and (c->'website' is null or (jsonb_typeof(c->'website') = 'string' and c->>'website' ~* '^https?://[^\s]+$' and char_length(c->>'website') <= 500))
    and (c->'booking_url' is null or (jsonb_typeof(c->'booking_url') = 'string' and c->>'booking_url' ~* '^https?://[^\s]+$' and char_length(c->>'booking_url') <= 500))
    and (c->'description' is null or (jsonb_typeof(c->'description') = 'string' and char_length(c->>'description') <= 2000))
    and (c->'hours' is null or jsonb_typeof(c->'hours') = 'object')
    and (c->'walk_in' is null or jsonb_typeof(c->'walk_in') = 'boolean')
    and (c->'zalo' is null or (jsonb_typeof(c->'zalo') = 'string' and (c->>'zalo' ~ '^\+?[0-9 .-]{8,20}$' or (c->>'zalo' ~* '^https://(zalo\.me|oa\.zalo\.me)/[^\s]+$' and char_length(c->>'zalo') <= 200))))
    and (c->'offers' is null or (jsonb_typeof(c->'offers') = 'array' and jsonb_array_length(c->'offers') <= 80
      and not exists (select 1 from jsonb_array_elements(c->'offers') o where
        jsonb_typeof(o) <> 'object'
        or (o->'catalogue_id' is not null and (jsonb_typeof(o->'catalogue_id') <> 'string' or o->>'catalogue_id' !~ '^[a-z0-9][a-z0-9-]{1,119}$'))
        or (o->'variant' is not null and (jsonb_typeof(o->'variant') <> 'string' or char_length(o->>'variant') > 60))
        or (o->'group' is not null and (jsonb_typeof(o->'group') <> 'string' or char_length(o->>'group') > 40))
        or (o->'addon_of' is not null and (jsonb_typeof(o->'addon_of') <> 'string' or char_length(o->>'addon_of') > 120))
        or (o->'duration_min' is not null and (jsonb_typeof(o->'duration_min') <> 'number' or (o->>'duration_min')::numeric not between 5 and 600))
        or (o->'price_type' is not null and coalesce(o->>'price_type', '') not in ('fixed', 'from', 'range', 'per_nail'))
        or (o->'price_max_vnd' is not null and (jsonb_typeof(o->'price_max_vnd') <> 'number' or o->'price_vnd' is null
                                                or (o->>'price_max_vnd')::numeric <= (o->>'price_vnd')::numeric))
      )))
$$;

-- Page complete for this business type. Same rule as pageMissing() in src/lib/partner/content.ts.
create or replace function partner_page_missing(est text, c jsonb) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare r restaurants; missing text[] := '{}'; sport boolean; nail boolean; o jsonb;
begin
  select * into r from restaurants where id = est;
  if coalesce(nullif(btrim(c->>'address'), ''), r.address) is null then missing := missing || 'address'::text; end if;
  if coalesce(c->'hours', r.opening_hours) is null or coalesce(c->'hours', r.opening_hours) = '{}'::jsonb then missing := missing || 'hours'::text; end if;
  sport := exists (select 1 from establishment_experiences e where e.establishment_id = est and e.experience_id = 'sport');
  nail := exists (select 1 from establishment_experiences e where e.establishment_id = est and e.experience_id = 'beauty')
          or coalesce(r.venue_type, '') ilike '%nail%';
  if sport and c->'offers' is not null then
    for o in select * from jsonb_array_elements(c->'offers') loop
      if coalesce(o->>'kind', '') in ('trial', 'class', 'package') then
        if nullif(btrim(coalesce(o->>'schedule', '')), '') is null then missing := missing || 'offer_schedule'::text; end if;
        if nullif(btrim(coalesce(o->>'booking_url', c->>'booking_url', '')), '') is null then missing := missing || 'offer_booking'::text; end if;
      end if;
    end loop;
  end if;
  if nail then
    if not exists (select 1 from jsonb_array_elements(coalesce(c->'offers', '[]'::jsonb)) x(v)
                   where x.v->>'kind' = 'service' and x.v->'addon_of' is null and x.v->'duration_min' is not null) then
      missing := missing || 'service_duration'::text;
    end if;
    if not (coalesce((c->>'walk_in')::boolean, false) or nullif(btrim(coalesce(c->>'phone', r.contact->>'phone', '')), '') is not null
            or c->'zalo' is not null or c->'booking_url' is not null) then
      missing := missing || 'booking_method'::text;
    end if;
  end if;
  -- D108: a catalogue link must name a real dish in K's catalogue.
  if exists (select 1 from jsonb_array_elements(coalesce(c->'offers', '[]'::jsonb)) x(v)
             where x.v->'catalogue_id' is not null
               and not exists (select 1 from dishes d where d.id = x.v->>'catalogue_id' and d.verification_status <> 'rejected')) then
    missing := missing || 'unknown_dish'::text;
  end if;
  return (select coalesce(array_agg(distinct m), '{}') from unnest(missing) m);
end $$;
revoke execute on function partner_page_missing(text, jsonb) from public, anon;
grant execute on function partner_page_missing(text, jsonb) to authenticated;
