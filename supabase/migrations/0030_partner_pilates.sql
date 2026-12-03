-- 0030 · Pilates studios in the Partner Portal (D184, PO "Build" 02/12/2026 after the O3c / L8 mockups).
--   • Studio facts: languages, equipment, who the classes are for, amenities (preset lists + the owner's own "Khác"
--     values) and what to bring. Nothing is filled in by K's: an empty fact shows "Not published" (rule 1).
--   • Up to 6 studio photos (the first is the banner) in the public `partner-media` bucket, under the branch's own
--     folder; up to 6 video links to the studio's own YouTube / TikTok / Facebook / Instagram posts (no uploads).
--   • Trial / class / package rows gain: format (+ max people), equipment, weekly class times ("tue-18:00") or
--     "by appointment", package sessions and validity, the classes a package covers, and an optional photo.
--   • Publish rule for a Pilates studio: every trial and class needs a format and a time (weekly slots, by appointment,
--     or an older schedule text); packages need no schedule (they use their classes' times); everyone still needs a
--     booking or enquiry link. Other sport venues keep the 0020 rule. Photos must sit in the branch's own folder.
-- Same rules as PartnerContentSchema / pageMissing() in src/lib/partner/content.ts.
set search_path = public, extensions;

-- A JSON array of up to n short, non-blank strings.
create or replace function partner_text_list_ok(v jsonb, n integer, len integer) returns boolean
language sql immutable set search_path = public as $$
  select v is null or (jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= n
    and not exists (select 1 from jsonb_array_elements(v) x where jsonb_typeof(x) <> 'string' or char_length(btrim(x #>> '{}')) not between 1 and len))
$$;

create or replace function partner_content_valid(c jsonb) returns boolean
language sql immutable set search_path = public as $$
  select jsonb_typeof(c) = 'object'
    and pg_column_size(c) <= 32768
    and not exists (select 1 from jsonb_object_keys(c) k where k not in ('name','address','lat','lon','phone','website','booking_url','description','hours','offers','walk_in','zalo','studio','photos','videos'))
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
    -- D184 studio facts
    and (c->'studio' is null or (jsonb_typeof(c->'studio') = 'object'
      and not exists (select 1 from jsonb_object_keys(c->'studio') k where k not in ('languages','equipment','audience','amenities','bring'))
      and partner_text_list_ok(c->'studio'->'languages', 12, 40) and partner_text_list_ok(c->'studio'->'equipment', 12, 40)
      and partner_text_list_ok(c->'studio'->'audience', 12, 40) and partner_text_list_ok(c->'studio'->'amenities', 12, 40)
      and (c->'studio'->'bring' is null or (jsonb_typeof(c->'studio'->'bring') = 'string' and char_length(btrim(c->'studio'->>'bring')) between 1 and 200))))
    and (c->'photos' is null or (jsonb_typeof(c->'photos') = 'array' and jsonb_array_length(c->'photos') <= 6
      and not exists (select 1 from jsonb_array_elements(c->'photos') x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^[a-z0-9][a-z0-9-]{1,119}/[a-z0-9-]{8,64}\.(jpg|png|webp)$')))
    and (c->'videos' is null or (jsonb_typeof(c->'videos') = 'array' and jsonb_array_length(c->'videos') <= 6
      and not exists (select 1 from jsonb_array_elements(c->'videos') v where jsonb_typeof(v) <> 'object'
        or exists (select 1 from jsonb_object_keys(v) k where k not in ('url', 'title'))
        or jsonb_typeof(v->'url') is distinct from 'string' or char_length(v->>'url') > 500
        or (v->>'url') !~* '^https://(www\.|m\.)?(youtube\.com|youtu\.be|tiktok\.com|vt\.tiktok\.com|facebook\.com|fb\.watch|instagram\.com)/[^\s]+$'
        or (v->'title' is not null and (jsonb_typeof(v->'title') <> 'string' or char_length(btrim(v->>'title')) not between 1 and 80)))))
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
        -- D184 Pilates fields
        or (o->'format' is not null and (jsonb_typeof(o->'format') <> 'string' or char_length(btrim(o->>'format')) not between 1 and 40))
        or (o->'max_people' is not null and (jsonb_typeof(o->'max_people') <> 'number' or (o->>'max_people')::numeric not between 1 and 100))
        or (o->'equipment' is not null and (jsonb_typeof(o->'equipment') <> 'string' or char_length(btrim(o->>'equipment')) not between 1 and 40))
        or (o->'slots' is not null and (jsonb_typeof(o->'slots') <> 'array' or jsonb_array_length(o->'slots') > 50
            or exists (select 1 from jsonb_array_elements(o->'slots') x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^(mon|tue|wed|thu|fri|sat|sun)-([01][0-9]|2[0-3]):[0-5][0-9]$')))
        or (o->'by_appointment' is not null and jsonb_typeof(o->'by_appointment') <> 'boolean')
        or (o->'sessions' is not null and (jsonb_typeof(o->'sessions') <> 'number' or (o->>'sessions')::numeric not between 0 and 200))
        or (o->'valid_months' is not null and (jsonb_typeof(o->'valid_months') <> 'number' or (o->>'valid_months')::numeric not between 1 and 24))
        or (o->'covers' is not null and (jsonb_typeof(o->'covers') <> 'string' or char_length(o->>'covers') > 120))
        or (o->'photo' is not null and (jsonb_typeof(o->'photo') <> 'string' or (o->>'photo') !~ '^[a-z0-9][a-z0-9-]{1,119}/[a-z0-9-]{8,64}\.(jpg|png|webp)$'))
      )))
$$;

-- Page complete for this business type. Same rule as pageMissing() in src/lib/partner/content.ts.
create or replace function partner_page_missing(est text, c jsonb) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare r restaurants; missing text[] := '{}'; sport boolean; nail boolean; pilates boolean; o jsonb;
begin
  select * into r from restaurants where id = est;
  if coalesce(nullif(btrim(c->>'address'), ''), r.address) is null then missing := missing || 'address'::text; end if;
  if coalesce(c->'hours', r.opening_hours) is null or coalesce(c->'hours', r.opening_hours) = '{}'::jsonb then missing := missing || 'hours'::text; end if;
  sport := exists (select 1 from establishment_experiences e where e.establishment_id = est and e.experience_id = 'sport');
  pilates := sport and coalesce(r.venue_type, '') ilike '%pilates%';
  nail := exists (select 1 from establishment_experiences e where e.establishment_id = est and e.experience_id = 'beauty')
          or coalesce(r.venue_type, '') ilike '%nail%';
  if sport and c->'offers' is not null then
    for o in select * from jsonb_array_elements(c->'offers') loop
      if coalesce(o->>'kind', '') in ('trial', 'class', 'package') then
        -- D184: a Pilates trial / class needs a format; a Pilates package needs no schedule of its own.
        if pilates and o->>'kind' <> 'package' and nullif(btrim(coalesce(o->>'format', '')), '') is null then missing := missing || 'offer_format'::text; end if;
        if not (pilates and o->>'kind' = 'package')
           and nullif(btrim(coalesce(o->>'schedule', '')), '') is null
           and coalesce(jsonb_array_length(case when jsonb_typeof(o->'slots') = 'array' then o->'slots' end), 0) = 0
           and coalesce((o->>'by_appointment')::boolean, false) is false then
          missing := missing || 'offer_schedule'::text;
        end if;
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
  -- D184: photos must be this branch's own uploads (its folder in partner-media).
  if exists (select 1 from jsonb_array_elements_text(case when jsonb_typeof(c->'photos') = 'array' then c->'photos' else '[]'::jsonb end) p where split_part(p, '/', 1) <> est)
     or exists (select 1 from jsonb_array_elements(coalesce(c->'offers', '[]'::jsonb)) x(v) where x.v->>'photo' is not null and split_part(x.v->>'photo', '/', 1) <> est) then
    missing := missing || 'foreign_photo'::text;
  end if;
  return (select coalesce(array_agg(distinct m), '{}') from unnest(missing) m);
end $$;
revoke execute on function partner_page_missing(text, jsonb) from public, anon;
grant execute on function partner_page_missing(text, jsonb) to authenticated;

-- Partner photos: public read; only the branch's own owners / managers (or K's staff) write in `<branch id>/…`.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partner-media', 'partner-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
drop policy if exists "partner media public read" on storage.objects;
create policy "partner media public read" on storage.objects for select using (bucket_id = 'partner-media');
drop policy if exists "partner media own folder insert" on storage.objects;
create policy "partner media own folder insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'partner-media' and (public.is_partner_of(split_part(name, '/', 1)) or public.is_staff()));
drop policy if exists "partner media own folder update" on storage.objects;
create policy "partner media own folder update" on storage.objects for update to authenticated
  using (bucket_id = 'partner-media' and (public.is_partner_of(split_part(name, '/', 1)) or public.is_staff()));
drop policy if exists "partner media own folder delete" on storage.objects;
create policy "partner media own folder delete" on storage.objects for delete to authenticated
  using (bucket_id = 'partner-media' and (public.is_partner_of(split_part(name, '/', 1)) or public.is_staff()));
