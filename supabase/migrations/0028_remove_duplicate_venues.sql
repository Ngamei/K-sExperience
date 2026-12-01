-- 2026-12-01 (D122): duplicate venues found by a scan of all establishments (same address, same or containing name).
--   * "Bánh Mì Hội An Nàng Út - 55 Nguyễn Văn Công" = "Bánh Mì Hội An Nàng Út" (55 Nguyễn Văn Công, Gò Vấp)
--   * "Hủ tiếu Nam Vang Hồng Phát" (391 Võ Văn Tần) = "Hủ Tiếu Hồng Phát" (389–391 Võ Văn Tần, Q3; Michelin Bib)
-- The kept records carry both records' sources and the mia.vn price (seed). The duplicate rows are removed; their
-- sources, dish links and experience links go with them (on delete cascade). Checked beforehand: no partner,
-- photo, report or user data referenced them. Idempotent.
delete from restaurants where id in (
  'banh-mi-hoi-an-nang-ut-55-nguyen-van-cong-55-nguyen-van-cong',
  'hu-tieu-nam-vang-hong-phat-391-vo-van-tan'
);
