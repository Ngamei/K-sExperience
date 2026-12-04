-- 0041 · Promotion presets + first-visit discount cap (D204, PO 04/12/2026).
--
--   • Ready-made campaign presets ("Khách mới · Lên đầu Gần đây", "Lớp thử · Danh sách Pilates", "Tăng lượt xem",
--     "Tự chọn") live in code (src/lib/promotion/presets.ts): each preset only fills the same save_campaign payload,
--     which 0036 keeps validating field by field. The one thing a preset needs from the database is a staff-set
--     default for the daily cap: promotion_settings.default_daily_cap (null = the owner types one in; never invented).
--   • First-visit offer: the PO capped the discount at 90 %. booking_admin_settings.max_first_visit_discount_pct
--     (0038, null = no cap) is set to 90; staff can still change it with staff_set_booking_admin. set_first_visit_offer
--     (0038) already refuses a discount above the cap (discount_over_cap) — 90 % exactly is allowed.
--   • Package rule: a page with a trial / class booked on K's no longer needs a booking link for its packages
--     (partner_page_missing re-defined from 0037).
set search_path = public, extensions;

-- ---------------------------------------------------------------- B. first-visit cap = 90 % (staff-editable)
update booking_admin_settings set max_first_visit_discount_pct = 90, updated_at = now()
where max_first_visit_discount_pct is null;
comment on column booking_admin_settings.max_first_visit_discount_pct is
  'Highest first-visit discount in percent (PO 04/12/2026: 90). Staff-editable via staff_set_booking_admin; null = no cap.';

-- ---------------------------------------------------------------- A. staff default daily cap for presets
alter table promotion_settings add column if not exists default_daily_cap integer
  check (default_daily_cap is null or default_daily_cap between 1000 and 100000000);
comment on column promotion_settings.default_daily_cap is
  'Daily cap a campaign preset starts from (₫). Null = the owner must choose one. Set by K''s admins only.';

-- 0036's function, unchanged except for the marked default_daily_cap line.
create or replace function staff_save_promotion_settings(v jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if jsonb_typeof(coalesce(v, 'null'::jsonb)) <> 'object' then raise exception 'promotion_refused:bad_settings' using errcode = 'P0001'; end if;
  update promotion_settings set
    enabled = coalesce((v->>'enabled')::boolean, false),
    price_per_booking = (v->>'price_per_booking')::integer,
    price_per_tap = (v->>'price_per_tap')::integer,
    weekly_slot_price = (v->>'weekly_slot_price')::integer,
    max_weekly_slots_per_area = coalesce((v->>'max_weekly_slots_per_area')::integer, 2),
    default_daily_cap = (v->>'default_daily_cap')::integer,  -- 0041
    topup_amounts = coalesce((select array_agg(x::integer order by x::integer) from jsonb_array_elements_text(case when jsonb_typeof(v->'topup_amounts') = 'array' then v->'topup_amounts' else '[]' end) x), '{}'),
    bank_bin = nullif(btrim(coalesce(v->>'bank_bin', '')), ''),
    bank_account_no = nullif(btrim(coalesce(v->>'bank_account_no', '')), ''),
    bank_account_name = nullif(upper(btrim(coalesce(v->>'bank_account_name', ''))), ''),
    updated_by = auth.uid(), updated_at = now();
exception when check_violation or invalid_text_representation or numeric_value_out_of_range then
  raise exception 'promotion_refused:bad_settings' using errcode = 'P0001';
end $$;
revoke execute on function staff_save_promotion_settings(jsonb) from public, anon;
grant execute on function staff_save_promotion_settings(jsonb) to authenticated;

-- ---------------------------------------------------------------- C. package rule (PO 04/12/2026)
-- A studio that takes bookings on K's (at least one trial / class with ks_booking + weekly times) sells its packages
-- at the studio: a package no longer needs a booking link. The public page shows "Mua tại studio" instead (a link the
-- owner set is kept). Same rule client-side: offerMissing() / pageBooksOnKs() in src/lib/partner/content.ts.
create or replace function partner_offer_books_on_ks(o jsonb) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(o->>'kind', '') in ('trial', 'class') and coalesce((o->>'ks_booking')::boolean, false)
    and coalesce((o->>'by_appointment')::boolean, false) is false
    and coalesce(jsonb_array_length(case when jsonb_typeof(o->'slots') = 'array' then o->'slots' end), 0) > 0
$$;

-- Page complete for this business type — 0037's function, unchanged except for the marked D204 lines.
create or replace function partner_page_missing(est text, c jsonb) returns text[]
language plpgsql stable security definer set search_path = public as $$
declare r restaurants; missing text[] := '{}'; sport boolean; nail boolean; pilates boolean; o jsonb;
        ks_page boolean := exists (select 1 from jsonb_array_elements(case when jsonb_typeof(c->'offers') = 'array' then c->'offers' else '[]'::jsonb end) x(v)
                                   where coalesce(x.v->>'kind', '') in ('trial', 'class') and partner_offer_books_on_ks(x.v));  -- 0041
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
        -- D198: "customers book on K's" counts as the booking method for a trial / class with weekly times.
        -- D204 (0041): a package needs no link when the page has at least one such trial / class (sold at the studio).
        if nullif(btrim(coalesce(o->>'booking_url', c->>'booking_url', '')), '') is null
           and not (coalesce(o->>'kind', '') in ('trial', 'class') and partner_offer_books_on_ks(o))
           and not (o->>'kind' = 'package' and ks_page) then
          missing := missing || 'offer_booking'::text;
        end if;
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
