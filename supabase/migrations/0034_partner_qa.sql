-- 0034 · Partner Q&A ("Hỏi đáp", D191 — PO 03/12/2026: "Q&A with pre-answered questions first, chat later").
--   • Owners answer suggested questions for their business type (`key`, the wording lives in src/lib/partner/qa.ts)
--     and up to 8 questions of their own (`q`), stored in the partner content as `qa`, so Q&A goes through the same
--     draft → preview → publish flow (partner_drafts / partner_publications) and the same audit as every other field.
--   • Rules: up to 20 items; each is EITHER a suggested key OR an own question (5–200 chars), never both; a key at most
--     once; at most 8 own questions; the answer `a` (1–1000 chars) is optional while drafting. The public page only
--     shows answered items (rule 1: nothing invented). Customers asking new questions / chat: later (seam in qa.ts).
-- Same rules as PartnerContentSchema / qaProblems() in src/lib/partner/content.ts and qa.ts.
set search_path = public, extensions;

create or replace function partner_qa_ok(v jsonb) returns boolean
language sql immutable set search_path = public as $$
  select v is null or (jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= 20
    and not exists (select 1 from jsonb_array_elements(v) x where
      jsonb_typeof(x) <> 'object'
      or exists (select 1 from jsonb_object_keys(x) k where k not in ('key', 'q', 'a'))
      or ((x->'key') is null) = ((x->'q') is null)
      or (x->'key' is not null and (jsonb_typeof(x->'key') <> 'string' or (x->>'key') !~ '^[a-z][a-z0-9_]{1,39}$'))
      or (x->'q' is not null and (jsonb_typeof(x->'q') <> 'string' or char_length(btrim(x->>'q')) not between 5 and 200))
      or (x->'a' is not null and (jsonb_typeof(x->'a') <> 'string' or char_length(btrim(x->>'a')) not between 1 and 1000)))
    and (select count(*) from jsonb_array_elements(v) x where x ? 'q') <= 8
    and (select count(*) = count(distinct x->>'key') from jsonb_array_elements(v) x where x ? 'key'))
$$;

create or replace function partner_content_valid(c jsonb) returns boolean
language sql immutable set search_path = public as $$
  select jsonb_typeof(c) = 'object'
    and pg_column_size(c) <= 65536 -- D191: room for up to 20 answers of 1000 chars
    and not exists (select 1 from jsonb_object_keys(c) k where k not in ('name','address','lat','lon','phone','website','booking_url','description','hours','offers','walk_in','zalo','studio','photos','videos','qa'))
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
    -- D191 Q&A
    and partner_qa_ok(c->'qa')
$$;
