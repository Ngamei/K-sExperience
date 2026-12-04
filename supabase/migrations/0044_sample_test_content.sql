-- 0044 · Ready-made demo content on the 8 [SAMPLE] test businesses (D207, PO 04/12/2026: "create samples tests for me").
-- The PO tests every new feature on the D187 samples (0031) without touching a real listing, following
-- docs/PO_TEST_GUIDE.md. This publishes clearly labelled demo content on them so every editor and page has something
-- to look at, and the sample Pilates studio can run every booking flow at once:
--   • every text is marked "[MẪU]" / "Dữ liệu mẫu" (AGENTS.md rule 2); nothing describes a real business (rule 1);
--   • ONLY rows whose restaurants.is_sample is true and whose id is one of the 8 D187 ids are written; real listings
--     are never touched. Samples stay invisible to customers (0001 RLS, list filters, booking_offer_settings,
--     request_booking, get_sponsored) and are never recommended or promoted (rule 3);
--   • a sample that already has a draft or a published page is SKIPPED as a whole (the PO's own test edits win), so the
--     function is idempotent and safe to re-run (scripts/test-db.sh runs it after the seed, like 0031);
--   • sample Pilates studio: hours, 3 classes with weekly times (Gửi yêu cầu · at studio / Đặt ngay · at studio /
--     Đặt ngay · full prepay), a trial, a package bought at the studio (no link), K's booking on with booking_settings
--     rows, a first-visit offer (45.000₫ instead of the class's own 450.000₫ = −90 %, the PO's cap in 0041), Q&A and
--     studio facts; and a payout account that is obviously not real: holder "MAU KHONG CO THAT", account 000000000000
--     at a NAPAS BIN (Vietcombank 970436, src/lib/payments/banks.ts). The 0038 checks only allow A–Z/0–9 in the holder
--     name, so it cannot carry "[MẪU]"; the all-zero number is the sample marker. A transfer to it fails at the bank.
--   • Promotion is NOT switched on (prices / K's bank are the PO's decision); samples can never be sponsored anyway.
--   • Photos: none (the default illustration shows); the PO uploads test photos in the editor.
-- Also: anon could read a sample's published overlay by id (0020 policy checked only `hidden`). Now the public reads a
-- publication only when it can read the listing itself (as booking_settings / first_visit_offers already do).
set search_path = public, extensions;

drop policy if exists "public reads visible publications" on partner_publications;
create policy "public reads visible publications" on partner_publications for select using (
  (not hidden and exists (select 1 from restaurants r where r.id = establishment_id))
  or (select is_partner_of(establishment_id)) or (select is_staff()));

create or replace function partner_ensure_sample_content() returns void
language plpgsql volatile security definer set search_path = public, extensions as $$
declare
  rec record;
  okey text;
  today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  week_hours jsonb := '{"mon":[["07:00","20:00"]],"tue":[["07:00","20:00"]],"wed":[["07:00","20:00"]],"thu":[["07:00","20:00"]],"fri":[["07:00","20:00"]],"sat":[["08:00","18:00"]],"sun":[["08:00","12:00"]]}';
  shop_hours jsonb := '{"mon":[["10:00","22:00"]],"tue":[["10:00","22:00"]],"wed":[["10:00","22:00"]],"thu":[["10:00","22:00"]],"fri":[["10:00","22:00"]],"sat":[["10:00","22:00"]],"sun":[["10:00","22:00"]]}';
  sample_desc text := '[MẪU] Dữ liệu mẫu để thử nghiệm — doanh nghiệp này không có thật. Giá, giờ mở cửa và câu trả lời đều là ví dụ. · [SAMPLE] Test data — this business does not exist.';
begin
  for rec in
    select * from (values
      ('sample-pilates-studio', jsonb_build_object(
        'description', sample_desc,
        'hours', week_hours,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'class', 'title', '[MẪU] Mat Pilates nhóm · Gửi yêu cầu', 'price_vnd', 250000, 'unit', 'buổi',
            'format', 'Nhóm', 'max_people', 8, 'equipment', 'Mat', 'duration_min', 55,
            'slots', jsonb_build_array('mon-18:00', 'wed-18:00', 'sat-09:00'), 'ks_booking', true,
            'note', '[MẪU] Gửi yêu cầu, studio xác nhận · trả tại studio'),
          jsonb_build_object('kind', 'class', 'title', '[MẪU] Reformer nhóm nhỏ · Đặt ngay', 'price_vnd', 450000, 'unit', 'buổi',
            'format', 'Nhóm nhỏ', 'max_people', 4, 'equipment', 'Reformer', 'duration_min', 55,
            'slots', jsonb_build_array('tue-07:00', 'thu-07:00', 'sat-10:00'), 'ks_booking', true,
            'note', '[MẪU] Đặt ngay · trả tại studio'),
          jsonb_build_object('kind', 'class', 'title', '[MẪU] Reformer trả trước · Đặt ngay', 'price_vnd', 450000, 'unit', 'buổi',
            'format', 'Nhóm nhỏ', 'max_people', 4, 'equipment', 'Reformer', 'duration_min', 55,
            'slots', jsonb_build_array('tue-18:30', 'fri-18:30', 'sun-09:00'), 'ks_booking', true,
            'note', '[MẪU] Đặt ngay · chuyển khoản trước (VietQR)'),
          jsonb_build_object('kind', 'trial', 'title', '[MẪU] Buổi tập thử Reformer', 'price_vnd', 200000, 'unit', 'buổi',
            'format', '1 kèm 1', 'max_people', 1, 'equipment', 'Reformer', 'duration_min', 50,
            'slots', jsonb_build_array('wed-10:00', 'sat-14:00'), 'ks_booking', true,
            'note', '[MẪU] Gửi yêu cầu · trả tại studio'),
          jsonb_build_object('kind', 'package', 'title', '[MẪU] Gói 10 buổi Reformer', 'price_vnd', 4000000,
            'sessions', 10, 'valid_months', 3, 'covers', '[MẪU] Các lớp Reformer nhóm nhỏ',
            'note', '[MẪU] Mua tại studio')),
        'studio', jsonb_build_object('languages', jsonb_build_array('Tiếng Việt', 'English'), 'equipment', jsonb_build_array('Reformer', 'Mat'),
          'audience', jsonb_build_array('Người mới'), 'amenities', jsonb_build_array('Tủ đồ', 'Nước uống'),
          'bring', '[MẪU] Tất chống trượt và khăn nhỏ'),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'beginners', 'a', '[MẪU] Có. Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'bring', 'a', '[MẪU] Tất chống trượt và khăn. Câu trả lời mẫu.'),
          jsonb_build_object('key', 'cancellation', 'a', '[MẪU] Hủy trên K''s trước giờ học. Câu trả lời mẫu.'),
          jsonb_build_object('key', 'trial_class', 'a', '[MẪU] Có buổi tập thử. Câu trả lời mẫu.'),
          jsonb_build_object('key', 'payment', 'a', '[MẪU] Trả tại studio hoặc chuyển khoản trước. Câu trả lời mẫu.'),
          jsonb_build_object('q', '[MẪU] Đây là studio thật không?', 'a', '[MẪU] Không. Đây là dữ liệu mẫu để thử nghiệm.')))),
      ('sample-restaurant', jsonb_build_object('description', sample_desc, 'hours', shop_hours,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'dish', 'title', '[MẪU] Món mẫu số 1', 'price_vnd', 50000, 'unit', 'tô', 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'dish', 'title', '[MẪU] Món mẫu số 2', 'price_vnd', 65000, 'unit', 'phần', 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'drink', 'title', '[MẪU] Đồ uống mẫu', 'price_vnd', 20000, 'unit', 'ly', 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'vegetarian', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'payment', 'a', '[MẪU] Tiền mặt hoặc chuyển khoản. Câu trả lời mẫu.')))),
      ('sample-bar', jsonb_build_object('description', sample_desc,
        'hours', '{"mon":[],"tue":[["17:00","23:30"]],"wed":[["17:00","23:30"]],"thu":[["17:00","23:30"]],"fri":[["17:00","23:30"]],"sat":[["17:00","23:30"]],"sun":[["17:00","23:00"]]}'::jsonb,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'drink', 'title', '[MẪU] Cocktail mẫu số 1', 'price_vnd', 150000, 'unit', 'ly', 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'drink', 'title', '[MẪU] Cocktail mẫu số 2', 'price_vnd', 180000, 'unit', 'ly', 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'dish', 'title', '[MẪU] Đồ nhắm mẫu', 'price_vnd', 90000, 'unit', 'phần', 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'booking_ahead', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'english_menu', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.')))),
      ('sample-spa', jsonb_build_object('description', sample_desc, 'hours', shop_hours,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Massage body mẫu', 'price_vnd', 400000, 'duration_min', 60, 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Massage chân mẫu', 'price_vnd', 250000, 'duration_min', 45, 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Chăm sóc da mặt mẫu', 'price_vnd', 350000, 'price_type', 'from', 'duration_min', 60, 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'booking_ahead', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'duration', 'a', '[MẪU] Khoảng 45–60 phút. Câu trả lời mẫu.')))),
      ('sample-head-spa', jsonb_build_object('description', sample_desc, 'hours', shop_hours,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Gội đầu dưỡng sinh mẫu', 'price_vnd', 150000, 'duration_min', 45, 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Gội đầu + massage cổ vai gáy mẫu', 'price_vnd', 220000, 'duration_min', 70, 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'booking_ahead', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'duration', 'a', '[MẪU] Khoảng 45–70 phút. Câu trả lời mẫu.')))),
      ('sample-nail-salon', jsonb_build_object('description', sample_desc, 'hours', shop_hours, 'walk_in', true,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Sơn gel tay', 'group', 'Tay', 'price_vnd', 150000, 'duration_min', 45, 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Chăm sóc móng chân', 'group', 'Chân', 'price_vnd', 120000, 'duration_min', 40, 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'service', 'title', '[MẪU] Vẽ móng', 'group', 'Vẽ móng', 'price_vnd', 10000, 'price_type', 'per_nail', 'duration_min', 5,
            'addon_of', '[MẪU] Sơn gel tay', 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'duration', 'a', '[MẪU] Khoảng 40–60 phút. Câu trả lời mẫu.'),
          jsonb_build_object('key', 'booking_ahead', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.')))),
      ('sample-boutique', jsonb_build_object('description', sample_desc, 'hours', shop_hours,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'other', 'title', '[MẪU] Áo mẫu', 'price_vnd', 350000, 'price_type', 'from', 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'other', 'title', '[MẪU] Túi vải mẫu', 'price_vnd', 120000, 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'parking', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'payment', 'a', '[MẪU] Tiền mặt hoặc chuyển khoản. Câu trả lời mẫu.')))),
      ('sample-pickleball', jsonb_build_object('description', sample_desc,
        'hours', '{"mon":[["06:00","22:00"]],"tue":[["06:00","22:00"]],"wed":[["06:00","22:00"]],"thu":[["06:00","22:00"]],"fri":[["06:00","22:00"]],"sat":[["06:00","22:00"]],"sun":[["06:00","22:00"]]}'::jsonb,
        'offers', jsonb_build_array(
          jsonb_build_object('kind', 'other', 'title', '[MẪU] Thuê sân 1 giờ', 'price_vnd', 200000, 'unit', 'giờ', 'note', '[MẪU] Giá mẫu'),
          jsonb_build_object('kind', 'other', 'title', '[MẪU] Thuê vợt', 'price_vnd', 30000, 'unit', 'lượt', 'note', '[MẪU] Giá mẫu')),
        'qa', jsonb_build_array(
          jsonb_build_object('key', 'beginners', 'a', '[MẪU] Câu trả lời mẫu để thử nghiệm.'),
          jsonb_build_object('key', 'equipment_rental', 'a', '[MẪU] Có cho thuê vợt. Câu trả lời mẫu.'))))
    ) v(est, content)
  loop
    -- only the D187 sample rows; never a real listing; never over the PO's own draft / page
    continue when not exists (select 1 from restaurants r where r.id = rec.est and r.is_sample and r.id like 'sample-%');
    continue when exists (select 1 from partner_drafts d where d.establishment_id = rec.est)
               or exists (select 1 from partner_publications p where p.establishment_id = rec.est);
    insert into partner_drafts (establishment_id, content) values (rec.est, rec.content);
    insert into partner_publications (establishment_id, content, published_at, hidden) values (rec.est, rec.content, now(), false);
    insert into partner_publication_history (establishment_id, action, content, actor, reason)
    values (rec.est, 'publish', rec.content, null, '[MẪU] Dữ liệu mẫu tạo sẵn để thử nghiệm (migration 0044, D207)');

    if rec.est = 'sample-pilates-studio' then
      -- obviously fake payout account (kept if the PO already typed their own test details)
      insert into partner_payout_accounts (establishment_id, bank_bin, account_no, account_name)
      values (rec.est, '970436', '000000000000', 'MAU KHONG CO THAT')
      on conflict (establishment_id) do nothing;
      insert into booking_settings (establishment_id, offer_key, mode, spots, free_cancel_hours, reply_hours, cutoff_hours, payment_mode, pay_window_min, hold_min)
      values
        (rec.est, booking_offer_key('[MẪU] Mat Pilates nhóm · Gửi yêu cầu'), 'request', 8, 12, 12, 2, 'at_studio', 30, 15),
        (rec.est, booking_offer_key('[MẪU] Reformer nhóm nhỏ · Đặt ngay'), 'instant', 4, 12, 12, 2, 'at_studio', 30, 15),
        (rec.est, booking_offer_key('[MẪU] Reformer trả trước · Đặt ngay'), 'instant', 4, 12, 12, 2, 'full', 30, 15),
        (rec.est, booking_offer_key('[MẪU] Buổi tập thử Reformer'), 'request', 1, 12, 12, 2, 'at_studio', 30, 15)
      on conflict (establishment_id, offer_key) do nothing;
      okey := booking_offer_key('[MẪU] Reformer trả trước · Đặt ngay');
      insert into first_visit_offers (establishment_id, offer_key, price_vnd, spots_per_week, starts_on, ends_on, active)
      values (rec.est, okey, 45000, 3, today, today + 180, true)
      on conflict (establishment_id) do nothing;
    end if;
  end loop;
end $$;
revoke execute on function partner_ensure_sample_content() from public, anon, authenticated;
select partner_ensure_sample_content();
