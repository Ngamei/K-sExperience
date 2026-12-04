-- 0041 · Promotion presets + first-visit discount cap (D201, PO 04/12/2026).
--
--   • Ready-made campaign presets ("Khách mới · Lên đầu Gần đây", "Lớp thử · Danh sách Pilates", "Tăng lượt xem",
--     "Tự chọn") live in code (src/lib/promotion/presets.ts): each preset only fills the same save_campaign payload,
--     which 0036 keeps validating field by field. The one thing a preset needs from the database is a staff-set
--     default for the daily cap: promotion_settings.default_daily_cap (null = the owner types one in; never invented).
--   • First-visit offer: the PO capped the discount at 90 %. booking_admin_settings.max_first_visit_discount_pct
--     (0038, null = no cap) is set to 90; staff can still change it with staff_set_booking_admin. set_first_visit_offer
--     (0038) already refuses a discount above the cap (discount_over_cap) — 90 % exactly is allowed.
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
