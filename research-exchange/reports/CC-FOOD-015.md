# Intake CC-FOOD-015 — applied

- Experience: food · kind: venues · agent: claude-code · researched 2026-12-01
- Method: PO request (2026-12-01): enrich vegetarian (chay) venues and dishes. toplist.vn HCMC vegetarian lists (quán chay / nhà hàng chay / buffet chay / cơm chay, city-wide and per former district, plus Bình Dương and Vũng Tàu; robots.txt allows crawling; <= 1 request / 1.5 s). A venue is linked to a chay dish only when its entry names that dish (phở chay, bún riêu chay, bánh mì chay, hủ tiếu chay, cơm tấm chay, gỏi cuốn chay, bánh xèo chay, lẩu nấm, cơm chay) or, for cơm chay, when the list itself is a cơm chay list. Venues described only as 'món chay' with no named dish are left out (no dish to link). Multi-branch addresses and addresses without a house number + street are skipped, never guessed. Hours only for one same-day range. No prices, phones or photos. Dietary claims stay at dish level ('vegetarian'); no venue is labelled vegan unless its own name says so. Status: source-listed — not yet verified on site.
- Result: **32 accepted, 20 rejected, 1 warnings** (2026-12-01T15:22:02.434Z)

## Warnings

- pins reused from the dry run of 2026-12-01T15:21:56.782Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Cơm Chay Ngọc Ý | `com-chay-ngoc-y-117-dien-bien-phu` | ✅ accept | new | 1 | 0 | street · geocoder 10.8010910,106.7146440 | Điện Biên Phủ, Khu phố 37, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam | — |
| Cơm Chay Thiện Tâm 2 | `com-chay-thien-tam-2-180-ung-van-khiem` | ❌ reject | none | 1 | 0 | street · geocoder 10.8007940,106.7233760 | Ung Văn Khiêm, Khu phố 31, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Bình Thạnh — exact location unconfirmed |
| Cơm chay An Nhiên | `com-chay-an-nhien-673-xo-viet-nghe-tinh` | ✅ accept | new | 2 | 0 | street · geocoder 10.7924690,106.7069900 | Xô Viết Nghệ Tĩnh, Khu phố 55, Phường Gia Định, Thành phố Hồ Chí Minh, 72330, Việt Nam | — |
| Chay Viên Dung | `chay-vien-dung-14-dang-van-bi` | ✅ accept | new | 2 | 0 | street · geocoder 10.8493780,106.7587930 | Đặng Văn Bi, Khu phố 18, Phường Thủ Đức, Thành phố Hồ Chí Minh, 71319, Việt Nam | — |
| Phương Mai Chay Quán | `phuong-mai-chay-quan-86f-vo-thi-sau` | ❌ reject | none | 1 | 0 | street · geocoder 10.7820040,106.6861290 | Võ Thị Sáu, Khu phố 6, Phường Xuân Hòa, Thành phố Hồ Chí Minh, 72421, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed |
| Nhà Hàng Chay Bếp Xanh An Duyên | `nha-hang-chay-bep-xanh-an-duyen-10-nguyen-tri-phuong` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7512810,106.6695990 | An Duyên, 10-12, Nguyễn Tri Phương, Khu phố 2, Phường An Đông, Thành phố Hồ Chí Minh, 7272 | — |
| Veggie Saigon | `veggie-saigon-35-nguyen-van-trang` | ✅ accept | new | 1 | 0 | street · geocoder 10.7708610,106.6916990 | Nguyễn Văn Tráng, Khu phố 5, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Cơm chay Hương Trần | `com-chay-huong-tran-266-le-hong-phong` | ✅ accept | new | 1 | 0 | exact · geocoder 10.3557370,107.0833430 | Auto Care 266, 266, Lê Hồng Phong, Khu phố 28, Phường Vũng Tàu, Thành phố Hồ Chí Minh, 788 | — |
| Ẩm Thực Chay Bát Nhã | `am-thuc-chay-bat-nha-113-dao-duy-tu` | ❌ reject | none | 1 | 0 | street · geocoder 10.7596910,106.6633290 | Đào Duy Từ, Khu phố 18, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed |
| Nhà Hàng Chay Sân Mây | `nha-hang-chay-san-may-771-le-hong-phong` | ❌ reject | none | 1 | 0 | street · geocoder 10.7559770,106.6785380 | Lê Hồng Phong, Khu phố 12, Phường Chợ Quán, Thành phố Hồ Chí Minh, 72722, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed |
| Quán Chay Diệu Lan | `quan-chay-dieu-lan-11a-hoa-hung` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7799130,106.6766720 | Hừng Hoa Beer & Cinema, 11a, Hòa Hưng, Khu phố 4, Phường Hòa Hưng, Thành phố Hồ Chí Minh,  | — |
| Quán Chay Tuệ Tâm | `quan-chay-tue-tam-40-duong-46` | ❌ reject | none | 1 | 0 | street · geocoder 10.7362210,106.7100280 | Đường Số 46, Khu phố 28, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 7 than Quận 4 — exact location unconfirmed |
| Cơm Chay Nhân Tâm | `com-chay-nhan-tam-65-ton-dan` | ✅ accept | new | 1 | 0 | street · geocoder 10.7617950,106.7078900 | Tôn Đản, Khu phố 6, Phường Xóm Chiếu, Thành phố Hồ Chí Minh, 72823, Việt Nam | shares an identical street-level point with Gỏi Cá Trích Cuốn - Cô Tư Đặc Sản Phú Quốc (food) — location approximate (house number not mapped) |
| Cơm chay Nguyên Hậu | `com-chay-nguyen-hau-322-doan-van-bo` | ✅ accept | new | 1 | 0 | street · geocoder 10.7568770,106.7144320 | Đoàn Văn Bơ, Phường Xóm Chiếu, Thành phố Hồ Chí Minh, 72823, Việt Nam | — |
| Cơm Chay Minh Lộc | `com-chay-minh-loc-31b-ton-that-thuyet` | ✅ accept | new | 1 | 0 | street · geocoder 10.7532830,106.7065750 | Tôn Thất Thuyết, Khu phố 16, Phường Khánh Hội, Thành phố Hồ Chí Minh, 72822, Việt Nam | shares an identical street-level point with Bánh Canh Chả Cá Phan Thiết - Tôn Thất Thuyết (food) — location approximate (house number not mapped) |
| Bongensai Vegetarian and Tea | `bongensai-vegetarian-and-tea-49-nguyen-dang-giai` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Cơm chay Thanh Trai | `com-chay-thanh-trai-479-nguyen-thi-dinh` | ❌ reject | none | 4 | 0 | street · geocoder 10.8167120,106.7770510 | Nguyễn Đình Thi, Khu phố 48, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam | coordinates: geocoder matched "Nguyễn Đình Thi, Khu phố 48, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam", which is not on 479 Nguyễn Thị Định |
| Cơm chay Diệu Giác | `com-chay-dieu-giac-177-tran-nao` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Cơm Chay Tịnh Độ | `com-chay-tinh-do-140-vo-duy-ninh` | ✅ accept | new | 1 | 0 | street · geocoder 10.7919030,106.7163560 | Võ Duy Ninh, Khu phố 18, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam | — |
| Nhà hàng Chay An Nhiên | `nha-hang-chay-an-nhien-126-nguyen-van-thu` | ✅ accept | new | 1 | 0 | street · geocoder 10.7920890,106.7010320 | Nguyễn Văn Thủ, Khu phố 13, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam | shares an identical street-level point with Quán Ốc Chú Lùn (food), Vị Sài Gòn (food), Góc Hà Nội (coffee) — location approximate (house number not mapped) |
| Lẩu chay Tâm Diệu | `lau-chay-tam-dieu-76-duong-16` | ✅ accept | new | 1 | 0 | street · geocoder 10.8171010,106.7817220 | Đường 16, KDC KHANG ĐIỀN, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam | — |
| Chay Kỳ Duyên | `chay-ky-duyen-120-to-ngoc-van` | ✅ accept | new | 1 | 0 | street · geocoder 10.8627780,106.7431490 | Tô Ngọc Vân, Khu phố 34, Phường Tam Bình, Thành phố Hồ Chí Minh, 71312, Việt Nam | — |
| Quán chay Tiên Xuân | `quan-chay-tien-xuan-36-duong-so-16` | ✅ accept | new | 2 | 0 | street · geocoder 10.8611140,106.7821990 | Đường số 16, Khu phố 12, Phường Linh Xuân, Thành phố Hồ Chí Minh, 71309, Việt Nam | — |
| Cơm Chay Minh Thiện - 504 Tô Ký | `com-chay-minh-thien-504-to-ky-504-to-ky` | ✅ accept | new | 1 | 0 | street · geocoder 10.8620190,106.6184450 | Hẻm 470 Tô Ký, Khu phố 13, Phường Trung Mỹ Tây, Thành phố Hồ Chí Minh, 71716, Việt Nam | — |
| Cơm Chay Thiện Nhẫn | `com-chay-thien-nhan-63-duong-thi-muoi` | ✅ accept | new | 1 | 0 | street · geocoder 10.8658030,106.6346750 | Dương Thị Mười, Khu phố 6, Phường Tân Thới Hiệp, Thành phố Hồ Chí Minh, 71507, Việt Nam | — |
| Quán Cơm Chay Thiên Nhiên 13000 | `quan-com-chay-thien-nhien-13000-169-nguyen-thi-kieu` | ✅ accept | new | 1 | 0 | street · geocoder 10.8671500,106.6461250 | Nguyễn Thị Kiểu, Khu phố 9, Phường Tân Thới Hiệp, Thành phố Hồ Chí Minh, 71511, Việt Nam | — |
| Quán cơm chay Cư Sĩ | `quan-com-chay-cu-si-2797-ql1a` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Cơm tấm chay An Đông | `com-tam-chay-an-dong-228-hau-giang` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7499690,106.6410270 | Chùa Phước Long, 228, Hậu Giang, Khu phố 10, Phường Bình Tây, Thành phố Hồ Chí Minh, 73121 | — |
| Quán chay Số 12 | `quan-chay-so-12-12-binh-tien` | ✅ accept | new | 1 | 0 | street · geocoder 10.7415660,106.6434600 | Bình Tiên, Khu phố 10, Phường Bình Tiên, Thành phố Hồ Chí Minh, 73120, Việt Nam | — |
| Quán Chay Thảo | `quan-chay-thao-30-11-nguyen-dinh-chi` | ✅ accept | new | 1 | 0 | street · geocoder 10.7508680,106.6414980 | Hẻm 30 Nguyễn Đình Chi, Khu phố 10, Phường Bình Tây, Thành phố Hồ Chí Minh, 73121, Việt Na | — |
| Quán Cơm Chay Hòa Hảo | `quan-com-chay-hoa-hao-154-pham-hung` | ✅ accept | new | 2 | 0 | street · geocoder 10.7370840,106.6710760 | Phạm Hùng, Khu phố 46, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam | — |
| Cơm Chay Diệu Hiền | `com-chay-dieu-hien-133-bong-sao` | ✅ accept | new | 2 | 0 | street · geocoder 10.7370690,106.6630100 | Bông Sao, Khu phố 3, Phường Bình Đông, Thành phố Hồ Chí Minh, 73024, Việt Nam | — |
| Quán chay Sen Vàng | `quan-chay-sen-vang-397-hung-phu` | ❌ reject | none | 2 | 0 | street · geocoder 10.7500410,106.6788140 | Đường Hưng Phú, Khu phố 3, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed |
| Quán Cơm Chay Hoan Hỷ | `quan-com-chay-hoan-hy-1605-pham-the-hien` | ❌ reject | none | 2 | 0 | street · geocoder 10.7053660,106.6219230 | Phạm Thế Hiển, Khu phố 25, Phường Bình Đông, Thành phố Hồ Chí Minh, 71959, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Bình Chánh than Quận 8 — exact location unconfirmed |
| Quán chay Thiền Định | `quan-chay-thien-dinh-204-an-duong-vuong` | ❌ reject | none | 2 | 0 | street · geocoder 10.7269800,106.6202290 | An Dương Vương, Khu phố 42, Phường An Lạc, Thành phố Hồ Chí Minh, 71906, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 6 than Quận 8 — exact location unconfirmed |
| Quán Cơm Chay Thiện Duyên | `quan-com-chay-thien-duyen-9-man-thien` | ✅ accept | new | 1 | 0 | exact · geocoder 10.8512940,106.7942360 | 202/9, Man Thiện, Khu phố 26, Phường Tăng Nhơn Phú, Thành phố Hồ Chí Minh, 71300, Việt Nam | — |
| Lẩu Chay Hằng Thiện | `lau-chay-hang-thien-102-duong-11` | ✅ accept | new | 1 | 0 | street · geocoder 10.8622910,106.7335030 | Đường số 11, Depot Hiệp Bình Phước, Phường Tam Bình, Thành phố Hồ Chí Minh, 71312, Việt Na | — |
| Quán Chay Diệu Tâm | `quan-chay-dieu-tam-14-219-la-xuan-oai` | ✅ accept | new | 1 | 0 | street · geocoder 10.8398790,106.7945820 | Lã Xuân Oai, Khu phố 71, Phường Tăng Nhơn Phú, Thành phố Hồ Chí Minh, 71320, Việt Nam | — |
| Tiệm Cơm Chay Tâm Đức | `tiem-com-chay-tam-duc-25-nguyen-van-tang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Tiệm chay Chế Mai | `tiem-chay-che-mai-2-duong-so-8a` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7538530,106.6183360 | 2, Đường số 8A, Khu phố 10, Phường An Lạc, Thành phố Hồ Chí Minh, 73118, Việt Nam | — |
| Quán Cơm Chay Việt 8 4357 | `quan-com-chay-viet-8-4357-4357-nguyen-cuu-phu` | ❌ reject | none | 1 | 0 | street · geocoder 10.7422340,106.5834750 | Nguyễn Cửu Phú, Khu phố 26, Phường Tân Tạo, Thành phố Hồ Chí Minh, 71915, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Bình Chánh than Bình Tân — exact location unconfirmed |
| Nhà Hàng Chay Rôu Trần Hưng Đạo | `nha-hang-chay-rou-tran-hung-dao-567a-tran-hung-dao` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7566920,106.6857090 | Rôu Vegetarian, 567A, Trần Hưng Đạo, Khu phố 9, Phường Cầu Ông Lãnh, Thành phố Hồ Chí Minh | — |
| Tàu Hủ Phố | `tau-hu-pho-2-ly-thuong-kiet` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7623330,106.6598710 | Trường Trung học cơ sở Nguyễn Minh Hoàng, 185/2, Lý Thường Kiệt, Khu phố 1, Phường Minh Ph | — |
| Ẩm Thực Chay Gia Đình Đậu - Bean Family | `am-thuc-chay-gia-dinh-dau-bean-family-38-duong-d1` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |
| Quán Cơm Chay Khai Tâm | `quan-com-chay-khai-tam-98-thich-quang-duc` | ✅ accept | new | 1 | 0 | street · geocoder 10.8048160,106.6829520 | Thích Quảng Đức, Phường Đức Nhuận, Thành phố Hồ Chí Minh, 72223, Việt Nam | shares an identical street-level point with Cơm chay Tây Tạng, Quán Chay Bồ Đề, Phở 86 - Phở Bò & Bò Kho (food), Bánh Canh Cua 270 (food) — location approximate (house number not mapped) |
| Thuần Chay Quán | `thuan-chay-quan-779-cach-mang-thang-tam` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |
| Cơm chay Tây Tạng | `com-chay-tay-tang-151-thich-quang-duc` | ✅ accept | new | 1 | 0 | street · geocoder 10.8048160,106.6829520 | Thích Quảng Đức, Phường Đức Nhuận, Thành phố Hồ Chí Minh, 72223, Việt Nam | shares an identical street-level point with Quán Cơm Chay Khai Tâm, Quán Chay Bồ Đề, Phở 86 - Phở Bò & Bò Kho (food), Bánh Canh Cua 270 (food) — location approximate (house number not mapped) |
| Quán Chay Bồ Đề | `quan-chay-bo-de-200-thich-quang-duc` | ✅ accept | new | 1 | 0 | street · geocoder 10.8048160,106.6829520 | Thích Quảng Đức, Phường Đức Nhuận, Thành phố Hồ Chí Minh, 72223, Việt Nam | shares an identical street-level point with Quán Cơm Chay Khai Tâm, Cơm chay Tây Tạng, Phở 86 - Phở Bò & Bò Kho (food), Bánh Canh Cua 270 (food) — location approximate (house number not mapped) |
| Cơm Chay Quốc Tế | `com-chay-quoc-te-9-tran-tu-binh` | ❌ reject | none | 3 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |
| Nhà Hàng Chay Tuệ Nguyên | `nha-hang-chay-tue-nguyen-152-bau-bang` | ❌ reject | none | 2 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |
| Nhà Hàng Chay An | `nha-hang-chay-an-17-duong-chua-hoi-khanh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Quán Chay Di Lặc | `quan-chay-di-lac-54-tran-tu-binh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |

## Importer output

```
· skipped Bún Bò Huế Bến Ngự (585 Huỳnh Tấn Phát) — ambiguous street name, no district in source
· skipped Bún Bò Gia Hội (622 Tô Ngọc Vân) — ambiguous street name, no district in source
· skipped Bún Riêu Yến (1348 Trường Sa) — ambiguous street name, no district in source
· skipped Bánh Khọt & Bánh Xèo Ban Mê (78 Bình Giã) — ambiguous street name, no district in source
· skipped Bánh Cuốn Bắc (21A Bùi Thị Xuân) — ambiguous street name, no district in source
· skipped Lẩu Mắm Cô Út (41/6B Phan Văn Hớn) — ambiguous street name, no district in source
· skipped Chè Thanh Tâm (98 Bùi Hữu Nghĩa) — ambiguous street name, no district in source
· skipped Bún Chả Cá Đà Nẵng (8 Phan Xích Long) — ambiguous street name, no district in source
· skipped Chè Hiển Khánh (718 Nguyễn Đình Chiểu) — Geocoder placed No. 718 at the Quận 1 end of Nguyễn Đình Chiểu (street-level match, ~2 km off); not published until the exact location is confirmed.
· skipped Cơm tấm G.Gala (10 Bà Lê Chân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Dì Út (55/8 Bis Trần Đình Xu) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Cơm tấm Đỗ Phủ Đại Hàn (113A Đặng Dung) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Ba Há (389 Hưng Phú) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Cơm tấm Kiều Giang (192E Trần Quang Khải) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Ốc Hòa Trường Sa (1446 Trường Sa) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Tân Bình — exact location unconfirmed
· skipped Ốc Tuyết (432A/43B Dương Bá Trạc) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán ốc 235A (235A Mai Xuân Thưởng) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 8 than Quận 6 — exact location unconfirmed
· skipped Ốc Bà Cô Lốc Cốc (40a Trần Cao Vân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Bánh tráng trộn Cô Thảo (90 Nguyễn Thượng Hiền) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Bánh tráng trộn Long (34 Nguyễn Thượng Hiền) — intake CC-FOOD-010: possible duplicate of existing establishment banh-trang-long-34-34-nguyen-thuong-hien (Bánh Tráng Long 34, 34 Nguyễn Thượng Hiền, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bánh mì Kim Dung (118A Lý Thường Kiệt) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Bánh mì Út Kiêm (148 QL13) — intake CC-FOOD-010: coordinates: geocoder matched "Hẻm 148 Trần Thị Nghĩ, Khu phố 6, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam", which is not on 148 QL13
· skipped Bánh mì Cô Lành (6 Hồ Xuân Hương) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Bình Thạnh — exact location unconfirmed
· skipped Quán Ốc Vũ (37 Vĩnh Khánh) — intake CC-FOOD-010: possible duplicate of existing establishment oc-vu-37-vinh-khanh (Ốc Vũ, 37 Vĩnh Khánh, Quận 4, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán ốc Thảo (383 Vĩnh Khánh) — intake CC-FOOD-010: possible duplicate of existing establishment oc-thao-383-vinh-khanh (Ốc Thảo, 383 Vĩnh Khánh, Quận 4, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán ốc Khánh (25/5 Nguyễn Bỉnh Khiêm) — intake CC-FOOD-010: possible duplicate of existing establishment duong-sinh-co-ba-nguyen-binh-khiem (Dưỡng Sinh Cô Ba (Nguyễn Bỉnh Khiêm), 25/65 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán Sáu Ốc (5 Hồ Hảo Hớn) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 1 — exact location unconfirmed
· skipped Quán ốc Cô Thắm 30K (450/28C Dương Bá Trạc) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán ốc Ngon (290B/71 Dương Bá Trạc) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Làng Ốc (43 Dương Bá Trạc) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Ốc Cô Năm (432/42 Dương Bá Trạc) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán Ốc Anh (39/34 Dạ Nam) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Quán ốc Hội Ngộ (432A/27 Dương Bá Trạc) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán Ốc An (242/48 Nguyễn Thiện Thuật) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Quán Ốc Chị Hồng (210/15 Cách Mạng Tháng 8) — intake CC-FOOD-010: possible duplicate of existing establishment oc-chi-hong-210-15-cach-mang-thang-8 (Ốc Chị Hồng, 210/15 Cách Mạng Tháng 8, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán Ốc Liễu (611/59 Điện Biên Phủ) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Quán Ốc Béo Hà Nội (10 Bàn Cờ) — intake CC-FOOD-010: possible duplicate of existing establishment oc-beo-ha-noi-10-ban-co (Ốc Béo Hà Nội, 10 Bàn Cờ, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán Ốc Diễm (136 Nguyễn Thiện Thuật) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Ốc tự nhiên Sài Gòn (536 Nguyễn Xiển) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Quán Ốc Quý (2H Đường số 10) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Thủ Thiêm than Quận 7 — exact location unconfirmed
· skipped Hủ tiếu Nam Vang Thanh Xuân (62 Tôn Thất Thiệp) — intake CC-FOOD-010: possible duplicate of existing establishment hu-tieu-my-tho-thanh-xuan-62-ton-that-thiep (Hủ Tiếu Mỹ Tho Thanh Xuân, 62 Tôn Thất Thiệp, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bánh xèo 335 Điện Biên Phủ (335/2 Điện Biên Phủ) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Quận 3 — exact location unconfirmed
· skipped Bánh xèo Dì Tuyết (2S A1-6 Mỹ Viên) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bánh xèo 46A Đinh Công Tráng (46A Đinh Công Tráng) — intake CC-FOOD-010: possible duplicate of existing establishment banh-xeo-46a (Bánh Xèo 46A, 46A Đinh Công Tráng, Phường Tân Định (District 1), TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bánh xèo Hẹn Hò (34L Đường số 7L) — intake CC-FOOD-010: coordinates: geocoder matched "Đường số 7, Khu phố 13, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam", which is not on 34L Đường số 7L
· skipped Bánh xèo Mười Xiềm (204 Nguyễn Trãi) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 1 — exact location unconfirmed
· skipped Bánh xèo Thanh Phương (31 Hoàng Hoa Thám) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Tân Bình — exact location unconfirmed
· skipped Bún đậu mắm tôm Mạc Văn Khoa (176 QL13) — intake CC-FOOD-010: coordinates: geocoder matched "Hẻm 176 Nguyễn Văn Thương, Khu phố 32, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam", which is not on 176 QL13
· skipped Bún bò Huế 14B (14B Đường 46) — intake CC-FOOD-010: coordinates: geocoder matched "Đường Số 14B, Khu phố 22, Phường An Khánh, Thành phố Hồ Chí Minh, 71108, Việt Nam", which is not on 14B Đường 46
· skipped Phở quận 1 Cao Vân (25 Mạc Đĩnh Chi) — intake CC-FOOD-010: possible duplicate of existing establishment pho-cao-van-25-mac-dinh-chi (Phở Cao Vân, 25 Mạc Đĩnh Chi, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Phở Lộc 74 (74 Điện Biên Phủ) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 1 — exact location unconfirmed
· skipped T.A.T CORNER (8-1B Hà Huy Tập) — intake CC-FOOD-010: coordinates: geocoder matched "Bảo tàng Mỹ thuật Thành phố Hồ Chí Minh, 97A, Phó Đức Chính, Khu phố 16, Phường Bến Thành, Thành phố Hồ Chí Minh, 71010, Việt Nam", which is not on 8-1B Hà Huy Tập
· skipped Hà Nội Quán (86 Trương Định) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bún chả cô Hiên (100 Trần Khắc Chân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
· skipped Bún bò Kim Hương (17 Rạch Bùng Binh) — intake CC-FOOD-010: possible duplicate of existing establishment bun-bo-hue-kim-huong-rach-bung-binh-17-rach-bung-binh (Bún Bò Huế Kim Hương – Rạch Bùng Binh, 17 Rạch Bùng Binh, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bún bò Cô Như (274/29 Võ Văn Tần) — intake CC-FOOD-010: possible duplicate of existing establishment bun-bo-mo-noi-co-nhu-274-29-vo-van-tan (Bún Bò Mỡ Nổi Cô Như, 274/29 Võ Văn Tần, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bún sườn bò bà Mai (71 Lô C2 đường số 45) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bún bò Huế 14B (14B Đường số 46) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 7 than Quận 4 — exact location unconfirmed
· skipped Phở Hòa (260C Pasteur) — intake CC-FOOD-010: possible duplicate of existing establishment pho-hoa-pasteur (Phở Hòa Pasteur, 260C Pasteur, Phường Xuân Hòa (formerly Ward 8, District 3), TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Phở lòng bò (251/5 Nguyễn Thiện Thuật) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Phở Lễ (146 Bàn Cờ vào 20m) — intake CC-FOOD-010: coordinates: geocoder matched "Trụ sở Ủy ban nhân dân Thành phố Hồ Chí Minh, 86, Lê Thánh Tôn, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71006, Việt Nam", which is not on 146 Bàn Cờ vào 20m
· skipped Quán cơm tấm Bà Tám Tiền (88 Nguyễn Thượng Hiền) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Tiệm cơm tấm Loan Nguyễn Thái Sơn (340A Nguyễn Thái Sơn) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Cơm Tấm 333 (26/10 Phạm Văn Đồng) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Gò Vấp — exact location unconfirmed
· skipped Bún đậu Mạc Văn Khoa (90 Trần Quang Khải) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bún Đậu Xoài (96 Trần Quang Khải) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Phúc Lộc Thọ (538 Nguyễn Thị Minh Khai) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Quán Số 1 (01 Nguyễn Thượng Hiền) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Quán Cơm Tí Nị (184A Nguyễn Thượng Hiền) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Cơm tấm Ni Mập (132B Cách Mạng Tháng 8) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 10 than Quận 3 — exact location unconfirmed
· skipped Bún bò Góc Huế An Dương Vương (400 An Dương Vương) — intake CC-FOOD-010: possible duplicate of existing establishment goc-hue-an-duong-vuong-400-an-duong-vuong (Góc Huế – An Dương Vương, 400 An Dương Vương, Quận 5, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bún bò Ngọc Dung (504 – 506 Hoàng Hữu Nam) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bún bò Huế 170B (170B Trần Nhân Tôn) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Bún Bò Huế Kim Hương (275 Nguyễn Duy Trinh) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bún Bò Thương Nhớ (98 Nguyễn Thị Nhung) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bún riêu Gánh chợ Bến Thành (04 Phan Bội Châu) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 1 — exact location unconfirmed
· skipped Bún riêu B'lao (478 Võ Văn Kiệt) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 1 — exact location unconfirmed
· skipped Bún riêu đường Nguyễn Cảnh Chân (18/5 Nguyễn Cảnh Chân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 1 — exact location unconfirmed
· skipped Quán bún riêu Đà Lạt (113bis Đặng Dung) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bún riêu ốc Nguyễn Thái Bình (66 Nguyễn Thái Bình) — intake CC-FOOD-010: possible duplicate of existing establishment bun-rieu-cua-oc-phan-rang-66-nguyen-thai-binh (Bún Riêu Cua Ốc Phan Rang, 66 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bún đậu H-Famil Phan Văn Trị (673 Đ. Phan Văn Trị) — intake CC-FOOD-010: coordinates: geocoder matched "Đường Phan Văn Trị, Khu phố 4, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam", which is not on 673 Đ. Phan Văn Trị
· skipped Bún đậu mắm tôm Xồm (6 Lê Lợi) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Cơm tấm Khang (3 Bis Cửu Long) — intake CC-FOOD-010: coordinates: geocoder matched "Cửu Long, Khu phố 15, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 3 Bis Cửu Long
· skipped Cơm tấm Xí Muội (1090 Lạc Long Quân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 11 than Tân Bình — exact location unconfirmed
· skipped Canh Bún & Bún Riêu Bạch Tuộc Chị Thủy (22F Nguyễn Thị Tần) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Quán phở cuốn Bato (86 Nguyễn Thị Minh Khai) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Quán Huế Bích Liên (351/49B Lê Văn Sỹ) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Quán bánh cuốn Tây Hồ 127 (127 Đinh Tiên Hoàng) — intake CC-FOOD-010: possible duplicate of existing establishment banh-cuon-tay-ho-127-dinh-tien-hoang (Bánh Cuốn Tây Hồ, 127 Đinh Tiên Hoàng, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bánh cuốn Trứng (55/19 Vạn Kiếp) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed
· skipped Bánh cuốn Nhớ (353 Lê Văn Sỹ) — intake CC-FOOD-010: possible duplicate of existing establishment banh-cuon-hong-hanh-353-le-van-sy (Bánh Cuốn Hồng Hạnh, 353 Lê Văn Sỹ, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán bánh cuốn chợ Bàn Cờ (174/28 Nguyễn Thiện Thuật) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Bánh cuốn Bắc (21A Bùi Thị Xuân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 1 — exact location unconfirmed
· skipped Lẩu mắm Sài Gòn Phong Lan (26 Long Thuận) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bún thang Chị Ba (177 ter đường Cách Mạng Tháng 8) — intake CC-FOOD-010: coordinates: geocoder matched "Hẻm 656 Đường Cách Mạng Tháng 8, Khu phố 10, Phường Nhiêu Lộc, Thành phố Hồ Chí Minh, 72422, Việt Nam", which is not on 177 ter đường Cách Mạng Tháng 8
· skipped Bún thang cô Ngọc (443/63 Điện Biên Phủ) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Quận 3 — exact location unconfirmed
· skipped Quán Bún Hùng Mập (39 Đường 152 Cao Lỗ) — intake CC-FOOD-010: coordinates: geocoder matched "Phạm Thị Tánh, Khu phố 44, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam", which is not on 39 Đường 152 Cao Lỗ
· skipped Ốc Cẩm (162 Trần Nhân Tôn) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Bánh khọt Thùy Lê (606/187 Đường 3/2) — intake CC-FOOD-010: coordinates: geocoder matched "3 Tháng 2, Khu phố 24, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 606/187 Đường 3/2
· skipped Bánh khọt Hidden House (55/3 Lê Thị Hồng Gấm) — intake CC-FOOD-010: possible duplicate of existing establishment hidden-house-55-3-le-thi-hong-gam (Hidden House, 55/3 Lê Thị Hồng Gấm, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bánh khọt miền Tây Thanh Phương (31/6 Hoàng Hoa Thám) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Tân Bình — exact location unconfirmed
· skipped Bánh khọt Dì Năm (150/18 Nguyễn Trãi) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 1 — exact location unconfirmed
· skipped Bánh khọt Cô Ba Vũng Tàu (40B Trần Cao Vân) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Bánh khọt & Bánh xèo Cô Út Gạo (311 Đ. Bình Đông) — intake CC-FOOD-010: coordinates: geocoder matched "Bình Đông, Khu phố 11, Phường Phú Định, Thành phố Hồ Chí Minh, 73022, Việt Nam", which is not on 311 Đ. Bình Đông
· skipped Bánh xèo rau rừng Bé Diệp (257 Phạm Văn Đồng) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Gò Vấp — exact location unconfirmed
· skipped Bánh Khọt 267 (606/42 Đường 3/2) — intake CC-FOOD-010: coordinates: geocoder matched "3 Tháng 2, Khu phố 24, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 606/42 Đường 3/2
· skipped Bánh khọt Phương Nga (32/11 Đặng Dung) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bánh Xèo Gỏi Cuốn Cô Tuyên (152 Long Phước) — intake CC-FOOD-010: coordinates: geocoder matched "Trường Trung học phổ thông Phước Long, 18D, Dương Đình Hội, Khu phố 48, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam", which is not on 152 Long Phước
· skipped Bánh xèo Quảng 7B/99 (1C/100 Hẻm 100 căn Nguyễn Tri Phương Tổ 63 Khu P) — intake CC-FOOD-010: coordinates: not geocoded: not found
· skipped Bánh xèo Thảo Vy (300 Sư Vạn Hạnh) — intake CC-FOOD-010: possible duplicate of existing establishment banh-xeo-tom-nhay-thanh-dieu-300-su-van-hanh (Bánh Xèo Tôm Nhảy Thanh Diệu, 300 Sư Vạn Hạnh, Quận 10, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bò bía cô Lý (120E Lê Văn Duyệt) — intake CC-FOOD-010: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
· skipped Quán Hương Bắc (1102 Đ. Phạm Văn Đồng) — intake CC-FOOD-010: coordinates: geocoder matched "Đường Phạm Văn Đồng, Khu phố 17, Phường Linh Xuân, Thành phố Hồ Chí Minh, 71309, Việt Nam", which is not on 1102 Đ. Phạm Văn Đồng
· skipped Cơm tấm G.Gala (10 Bà Lê Chân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Dì Út (55/8 Bis Trần Đình Xu) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh tráng trộn Cô Thảo (90 Nguyễn Thượng Hiền) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Bò bía cô Lý (120E Lê Văn Duyệt) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
· skipped Quán ốc Khánh (25/5 Nguyễn Bỉnh Khiêm) — intake CC-FOOD-011: possible duplicate of existing establishment duong-sinh-co-ba-nguyen-binh-khiem (Dưỡng Sinh Cô Ba (Nguyễn Bỉnh Khiêm), 25/65 Nguyễn Bỉnh Khiêm, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Quán Sáu Ốc (5 Hồ Hảo Hớn) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 1 — exact location unconfirmed
· skipped Bún bò Huế 14B (14B Đường 46) — intake CC-FOOD-011: coordinates: geocoder matched "Đường Số 14B, Khu phố 22, Phường An Khánh, Thành phố Hồ Chí Minh, 71108, Việt Nam", which is not on 14B Đường 46
· skipped Bún chả cô Hiên (100 Trần Khắc Chân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
· skipped Bún đậu H-Famil Phan Văn Trị (673 Đ. Phan Văn Trị) — intake CC-FOOD-011: coordinates: geocoder matched "Đường Phan Văn Trị, Khu phố 4, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam", which is not on 673 Đ. Phan Văn Trị
· skipped Bún đậu mắm tôm Xồm (6 Lê Lợi) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Bún đậu mắm tôm Mạc Văn Khoa (176 QL13) — intake CC-FOOD-011: coordinates: geocoder matched "Hẻm 176 Nguyễn Văn Thương, Khu phố 32, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam", which is not on 176 QL13
· skipped Quán cơm tấm Bà Tám Tiền (88 Nguyễn Thượng Hiền) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Tiệm cơm tấm Loan Nguyễn Thái Sơn (340A Nguyễn Thái Sơn) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Cơm Tấm 333 (26/10 Phạm Văn Đồng) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Gò Vấp — exact location unconfirmed
· skipped Cơm tấm Đỗ Phủ Đại Hàn (113A Đặng Dung) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Kiều Giang (192E Trần Quang Khải) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Khang (3 Bis Cửu Long) — intake CC-FOOD-011: coordinates: geocoder matched "Cửu Long, Khu phố 15, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 3 Bis Cửu Long
· skipped Cơm tấm Xí Muội (1090 Lạc Long Quân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 11 than Tân Bình — exact location unconfirmed
· skipped Quán Ốc An (242/48 Nguyễn Thiện Thuật) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Quán Ốc Liễu (611/59 Điện Biên Phủ) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Quán Ốc Diễm (136 Nguyễn Thiện Thuật) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Quán ốc Bà Cô Lốc Cốc (40a Trần Cao Vân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Quán ốc Cô Thắm 30K (450/28C Dương Bá Trạc) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán ốc Ngon (290B/71 Dương Bá Trạc) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Làng Ốc (43 Dương Bá Trạc) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Ốc Cô Năm (432/42 Dương Bá Trạc) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán ốc Tuyết quận 8 (432A/43B Dương Bá Trạc) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Quán Ốc Anh (39/34 Dạ Nam) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Quán ốc Hội Ngộ (432A/27 Dương Bá Trạc) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Bánh cuốn Trứng (55/19 Vạn Kiếp) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed
· skipped Quán bánh cuốn chợ Bàn Cờ (174/28 Nguyễn Thiện Thuật) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Bánh cuốn Bắc (21A Bùi Thị Xuân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 1 — exact location unconfirmed
· skipped Cơm tấm Ba Đạt (01 Quốc Hương) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh cuốn bà Năm (93 Trần Não) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh xèo Quảng 7B/99 (1C/100 Hẻm 100 căn Nguyễn Tri Phương Tổ 63 Khu P) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh Xèo Gỏi Cuốn Cô Tuyên (152 Long Phước) — intake CC-FOOD-011: coordinates: geocoder matched "Trường Trung học phổ thông Phước Long, 18D, Dương Đình Hội, Khu phố 48, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam", which is not on 152 Long Phước
· skipped Bún Bò Huế Kim Hương (275 Nguyễn Duy Trinh) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bún Bò Thương Nhớ (98 Nguyễn Thị Nhung) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bún đậu Mạc Văn Khoa (90 Trần Quang Khải) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bún Đậu Xoài (96 Trần Quang Khải) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bún thang Chị Ba (177 ter đường Cách Mạng Tháng 8) — intake CC-FOOD-011: coordinates: geocoder matched "Hẻm 656 Đường Cách Mạng Tháng 8, Khu phố 10, Phường Nhiêu Lộc, Thành phố Hồ Chí Minh, 72422, Việt Nam", which is not on 177 ter đường Cách Mạng Tháng 8
· skipped Bún thang cô Ngọc (443/63 Điện Biên Phủ) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Quận 3 — exact location unconfirmed
· skipped Quán Bún Hùng Mập (39 Đường 152 Cao Lỗ) — intake CC-FOOD-011: coordinates: geocoder matched "Phạm Thị Tánh, Khu phố 44, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam", which is not on 39 Đường 152 Cao Lỗ
· skipped Cơm tấm Phúc Lộc Thọ (538 Nguyễn Thị Minh Khai) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Cơm tấm Ni Mập (132B Cách Mạng Tháng 8) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 10 than Quận 3 — exact location unconfirmed
· skipped Lẩu A7 (14/5B Kỳ Đồng) — intake CC-FOOD-011: possible duplicate of existing establishment bun-oc-thanh-hai-14-12-ky-dong (Bún ốc Thanh Hải, 14/12 Kỳ Đồng, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Lẩu gà lá é Anh Bảy (04 Đường 46) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Thủ Đức — exact location unconfirmed
· skipped Lẩu mắm Sài Gòn Phong Lan (26 Long Thuận) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Ốc Hòa Trường Sa (1432 Trường Sa) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Tân Bình — exact location unconfirmed
· skipped Ốc Cẩm (162 Trần Nhân Tôn) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Quán ốc 235A (235A Mai Xuân Thưởng) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 8 than Quận 6 — exact location unconfirmed
· skipped Quán phở cuốn Bato (86 Nguyễn Thị Minh Khai) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Quán Huế Bích Liên (351/49B Lê Văn Sỹ) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Bún đậu mắm tôm Tiến Hải (409 Nguyễn Tri Phương) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Nem nướng Ninh Hòa Hoàng Phương (92/2 Đường số 15) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Thủ Thiêm than Quận 7 — exact location unconfirmed
· skipped Bánh khọt Thùy Lê (606/187 Đường 3/2) — intake CC-FOOD-011: coordinates: geocoder matched "3 Tháng 2, Khu phố 24, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 606/187 Đường 3/2
· skipped Bánh khọt miền Tây Thanh Phương (31/6 Hoàng Hoa Thám) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Tân Bình — exact location unconfirmed
· skipped Bánh khọt Dì Năm (150/18 Nguyễn Trãi) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 1 — exact location unconfirmed
· skipped Bánh khọt Cô Ba Vũng Tàu (40B Trần Cao Vân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Quận 3 — exact location unconfirmed
· skipped Bánh khọt & Bánh xèo Cô Út Gạo (311 Đ. Bình Đông) — intake CC-FOOD-011: coordinates: geocoder matched "Bình Đông, Khu phố 11, Phường Phú Định, Thành phố Hồ Chí Minh, 73022, Việt Nam", which is not on 311 Đ. Bình Đông
· skipped Bánh xèo rau rừng Bé Diệp (257 Phạm Văn Đồng) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Gò Vấp — exact location unconfirmed
· skipped Bánh Khọt 267 (606/42 Đường 3/2) — intake CC-FOOD-011: coordinates: geocoder matched "3 Tháng 2, Khu phố 24, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 606/42 Đường 3/2
· skipped Bánh khọt Phương Nga (32/11 Đặng Dung) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Bánh xèo Hẹn Hò Miền Tây (34L Đường số 7L) — intake CC-FOOD-011: coordinates: geocoder matched "Đường số 9, Khu phố 27, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam", which is not on 34L Đường số 7L
· skipped Bánh xèo 335 Điện Biên Phủ (335/2 Điện Biên Phủ) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Quận 3 — exact location unconfirmed
· skipped Bánh xèo Dì Tuyết (2S A1-6 Mỹ Viên) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh xèo Mười Xiềm (204 Nguyễn Trãi) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 1 — exact location unconfirmed
· skipped Bánh xèo Thanh Phương (31 Hoàng Hoa Thám) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Tân Bình — exact location unconfirmed
· skipped Quán Bánh Xèo Hương Lúa (361 Nguyễn Duy Trinh) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Quán Bánh Xèo Miền Trung (432 Nguyễn Duy Trinh) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh Xèo Ba Híu (12/46/9 Trần Não) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bánh Xèo Cô Ba (304 Thân Văn Nhiếp) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bún bò Ngọc Dung (504 – 506 Hoàng Hữu Nam) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Bún bò Huế 14B (14B Đường số 46) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 7 than Quận 4 — exact location unconfirmed
· skipped Bún riêu Gánh chợ Bến Thành (04 Phan Bội Châu) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 1 — exact location unconfirmed
· skipped Bún riêu B'lao (478 Võ Văn Kiệt) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 1 — exact location unconfirmed
· skipped Bún riêu đường Nguyễn Cảnh Chân (18/5 Nguyễn Cảnh Chân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 1 — exact location unconfirmed
· skipped Quán bún riêu Đà Lạt (113bis Đặng Dung) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Canh Bún & Bún Riêu Bạch Tuộc Chị Thủy (22F Nguyễn Thị Tần) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Mai Quán Bún riêu (287/31 Nguyễn Đình Chiểu) — intake CC-FOOD-011: possible duplicate of existing establishment bun-rieu-cua-oc-co-thuy-287-66-nguyen-dinh-chieu (Bún riêu cua ốc Cô Thủy, 287/66 Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Canh bún & Bún riêu bạch tuộc Chị Thủy (25F Nguyễn Thị Tần) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Cơm tấm Mộc (85 Lý Tự Trọng. P. Bến Thành) — intake CC-FOOD-011: coordinates: geocoder matched "Lý Tự Trọng, Khu phố 2, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam", which is not on 85 Lý Tự Trọng. P. Bến Thành
· skipped Hủ tiếu Sa Đéc & Bánh tằm Dì Năm (166 Bùi Thị Xuân) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 1 — exact location unconfirmed
· skipped Hủ tiếu Nam Vang Đạt Thành (607C Cách Mạng Tháng 8) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 10 — exact location unconfirmed
· skipped Bếp Ốc (74/7E Hai Bà Trưng) — intake CC-FOOD-011: possible duplicate of existing establishment banh-xeo-bep-me-in-74-7-hai-ba-trung (Bánh Xèo Bếp Mẹ Ỉn, 74/7 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Ốc Nho 88 (178-180-182-190 Lê Quốc Hưng) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Ốc tự nhiên (536 Nguyễn Xiển) — intake CC-FOOD-011: coordinates: not geocoded: not found
· skipped Quán Ốc Quý (2H Đường số 10) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Thủ Thiêm than Quận 7 — exact location unconfirmed
· skipped Ốc Hòa Trường Sa (1446 Trường Sa) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Tân Bình — exact location unconfirmed
· skipped Phở lòng bò (251/5 Nguyễn Thiện Thuật) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Phở Lễ (146 Bàn Cờ vào 20m) — intake CC-FOOD-011: coordinates: geocoder matched "Trụ sở Ủy ban nhân dân Thành phố Hồ Chí Minh, 86, Lê Thánh Tôn, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71006, Việt Nam", which is not on 146 Bàn Cờ vào 20m
· skipped Phở Lộc 74 (74 Điện Biên Phủ) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 1 — exact location unconfirmed
· skipped Bánh mì Út Kiêm (148 QL13) — intake CC-FOOD-011: coordinates: geocoder matched "Hẻm 148 Trần Thị Nghĩ, Khu phố 6, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam", which is not on 148 QL13
· skipped Bánh mì Cô Lành (6 Hồ Xuân Hương) — intake CC-FOOD-011: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Bình Thạnh — exact location unconfirmed
· skipped Bò Kho Gánh (029 Lô H chung cư Ngô Gia Tự) — intake CC-FOOD-012: coordinates: not geocoded: not found
· skipped Bánh Xèo Gỏi Cuốn Cô Tuyên (152 Long Phước) — intake CC-FOOD-012: coordinates: geocoder matched "Trường Trung học phổ thông Phước Long, 18D, Dương Đình Hội, Khu phố 48, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam", which is not on 152 Long Phước
· skipped Quán bún thịt nướng Hải Đăng (149 Chấn Hưng) — intake CC-FOOD-012: coordinates: street-level pin (house number not located) lies nearer Quận 10 than Tân Bình — exact location unconfirmed
· skipped Quán bún thịt nướng Cô Ba (65 Tân Thành) — intake CC-FOOD-012: coordinates: street-level pin (house number not located) lies nearer Quận 11 than Tân Phú — exact location unconfirmed
· skipped Cơm Gà Xối Mỡ Chị Tống (99 Nguyễn Công Trứ) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Bình Thạnh — exact location unconfirmed
· skipped Cơm Gà Xối Mỡ Thanh Được (7 Bạch Đằng) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed
· skipped Quán Cơm Gà Xối Mỡ Sáng Ký (82 Nguyễn Công Trứ) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Bình Thạnh — exact location unconfirmed
· skipped Flan Hoài Thương (10 Cô Giang) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Phú Nhuận — exact location unconfirmed
· skipped Bánh Flan Ngọc Nga (63 Số 20) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 7 than Quận 4 — exact location unconfirmed
· skipped Bánh Tằm Bì Cô Bảy Cần Thơ (436/29 CMT8) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 3 — exact location unconfirmed
· skipped Bánh canh hẹ Cô Thủy (7 Chung Cư A2) — intake CC-FOOD-013: coordinates: not geocoded: not found
· skipped Bánh mì xíu mại cô Phương (137 Trang Tử) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 11 than Quận 6 — exact location unconfirmed
· skipped Tiệm bánh mì xíu mại trứng muối cô Lành (6 Hồ Xuân Hương) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Bình Thạnh — exact location unconfirmed
· skipped Bánh mì xíu mại Đà Lạt ngon Bình Thạnh (07 Hoàng Hoa Thám) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed
· skipped Đồng Mọ 37 - Cháo Lươn & Bánh Mướt (144/25 Phạm Văn Hân) — intake CC-FOOD-013: coordinates: not geocoded: not found
· skipped Quán Hủ Tiếu Bò Kho Trần Nhân Tôn (162 Trần Nhân Tôn) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Hủ Tiếu Mì Sườn Kho Ngô Quyền (192 Ngô Quyền) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Bò Kho Gánh Sài Gòn (029 Lô H) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 6 than Quận 10 — exact location unconfirmed
· skipped Quán Chú Dũng - Hủ Tiếu Bò Kho (428/8A Nguyễn Chí Thanh) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Bò kho VPhat Ngô Quyền (270 Ngô Quyền) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Út Nhung - Phở & Bò Kho (109/7 Nguyễn Thiện Thuật) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Phở Lòng Bò - Bò Kho Dũng (251/5 Nguyễn Thiện Thuật) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Lado - Bò Kho & Cơm Gà Da Giòn (030 Lô G Chung Cư Nguyễn Thiện Thuật) — intake CC-FOOD-013: coordinates: not geocoded: not found
· skipped Bò Kho 28 (28 Nguyễn Thượng Hiền) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Quán Bún Bò Cao (203 Huỳnh Văn Bánh) — intake CC-FOOD-013: possible duplicate of existing establishment com-tam-suon-cheo-203-huynh-van-banh (Cơm tấm Sườn Chéo, 203 Huỳnh Văn Bánh, Phú Nhuận, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Phở Bò Kho Đức Anh Hà Nội (11 Trường Sơn) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 10 than Tân Bình — exact location unconfirmed
· skipped Trung Cá Lóc Nướng (44 Tân Kỳ Tân Quý) — intake CC-FOOD-013: coordinates: geocoder matched "Trường Đại học Bách khoa, Đại học Quốc gia Thành phố Hồ Chí Minh, 268, Lý Thường Kiệt, Khu phố 3, Phường Phú Thọ, Thành phố Hồ Chí Minh, 72625, Việt Nam", which is not on 44 Tân Kỳ Tân Quý
· skipped Cháo Lươn Linh Đan (257 Nguyễn Văn Tăng) — intake CC-FOOD-013: coordinates: not geocoded: not found
· skipped Lươn Xứ Nghệ - Thương Thương (121 Đ. Bàu Cát) — intake CC-FOOD-013: coordinates: geocoder matched "Trường Đại học Bách khoa, Đại học Quốc gia Thành phố Hồ Chí Minh, 268, Lý Thường Kiệt, Khu phố 3, Phường Phú Thọ, Thành phố Hồ Chí Minh, 72625, Việt Nam", which is not on 121 Đ. Bàu Cát
· skipped Củ Nghệ Quán (730/7 Đ. Lê Đức Thọ) — intake CC-FOOD-013: coordinates: geocoder matched "Đường Lê Đức Thọ, Khu phố 33, Phường An Nhơn, Thành phố Hồ Chí Minh, 71424, Việt Nam", which is not on 730/7 Đ. Lê Đức Thọ
· skipped Gỏi cá trích Ka Tê (93 Số 4) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 12 than Gò Vấp — exact location unconfirmed
· skipped Gỏi cuốn Bà DZú (26/26 Đỗ Quang Đẩu) — intake CC-FOOD-013: possible duplicate of existing establishment bun-dau-mam-tom-quan-no-26-24-24-do-quang-dau (Bún Đậu Mắm Tôm Quán No, 26/24/24 Đỗ Quang Đẩu, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Gỏi cuốn bếp Bà Nga (63/4 Pasteur) — intake CC-FOOD-013: possible duplicate of existing establishment pho-minh-63-6-pasteur (Phở Minh, 63/6 Pasteur, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Gỏi cuốn Tôm Nhảy LLQ (424 Lạc Long Quân) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 11 — exact location unconfirmed
· skipped Thèm bún mắm gỏi cuốn (25 Phan Văn Hớn) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Tân Phú than Quận 12 — exact location unconfirmed
· skipped Gỏi Cuốn Bác Ba (43 Tân Thới Nhất 1) — intake CC-FOOD-013: coordinates: geocoded 6.0 km from Quận 12
· skipped Gỏi cuốn Tí Nị (79/3K Tổ 5 - KP3) — intake CC-FOOD-013: coordinates: geocoder matched "Trung tâm Công nghệ Sinh học Thành phố Hồ Chí Minh, 2374, Đỗ Mười, Khu phố 19, Phường Đông Hưng Thuận, Thành phố Hồ Chí Minh, 71507, Việt Nam", which is not on 79/3K Tổ 5 - KP3
· skipped Quán Nga - Bánh Xèo, Gỏi Cuốn & Bánh Khọt (251 Nguyễn Thiện Thuật) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Bình Thạnh than Quận 3 — exact location unconfirmed
· skipped Nhà Hàng Chay Phúc Tâm (12 Chung C1 Tân Vĩnh) — intake CC-FOOD-013: coordinates: not geocoded: not found
· skipped Gỏi Cuốn & Bánh Mì Hấp 85 (85 Âu Dương Lân) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Gỏi Cuốn 240 (240/11 Dương Bá Trạc) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Kim Nga - Bò Lá Lốp & Mỡ Chài (708 Hưng Phú) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Bún Riêu Cô Tư (254 Âu Dương Lân) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Gỏi Cuốn 35 Nguyễn Công Trứ (35 Nguyễn Công Trứ) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 1 than Bình Thạnh — exact location unconfirmed
· skipped Gỏi Cuốn Tôm Thịt (2 Hồ Xuân Hương) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Bình Thạnh — exact location unconfirmed
· skipped Cơm Tấm Cali - Phạm Ngũ Lão (278 Phạm Ngũ Lão) — intake CC-FOOD-013: possible duplicate of existing establishment com-tam-cali-go-vap-278-pham-ngu-lao (Cơm Tấm Cali Gò Vấp, 278 Phạm Ngũ Lão, Gò Vấp, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Gỏi Cuốn 351 (351 Cây Trâm) — intake CC-FOOD-013: coordinates: geocoder matched "Nguyễn Văn Khối, Khu phố 25, Phường Thông Tây Hội, Thành phố Hồ Chí Minh, 71426, Việt Nam", which is not on 351 Cây Trâm
· skipped Gỏi Cuốn Thanh Tâm (247/106/6 Lạc Long Quân) — intake CC-FOOD-013: coordinates: not geocoded: not found
· skipped Tiệm Bơ (124/13 Nguyễn Đình Chiểu) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Phú Nhuận — exact location unconfirmed
· skipped Quán Sáu Tỷ – Cá ngừ xứ Nẫu (129/19 Bình Quới) — intake CC-FOOD-013: coordinates: street-level pin (house number not located) lies nearer Thủ Đức than Bình Thạnh — exact location unconfirmed
· skipped Quán A7 Lẩu Gà Lá É Phú Yên (14/7 Kỳ Đồng) — intake CC-FOOD-013: possible duplicate of existing establishment bun-oc-thanh-hai-14-12-ky-dong (Bún ốc Thanh Hải, 14/12 Kỳ Đồng, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct
· skipped Bánh Canh Cua Tú (124 Nguyễn An Ninh) — intake CC-FOOD-014: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Bánh Canh Cua (5A Châu Văn Tiếp) — intake CC-FOOD-014: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Tứ Ký Quán (112 Ngô Quyền) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Bánh Canh Cua Cô Dung (18 Thành Thái) — intake CC-FOOD-014: coordinates: geocoder matched "Khách Sạn Ngọc Minh, 18, Đông Du, Khu phố 4, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam", which is not on 18 Thành Thái
· skipped Bánh Canh Cua Ngọc Thanh (11 Lương Khải Siêu) — intake CC-FOOD-014: coordinates: not geocoded: not found
· skipped Bánh Canh Cua Thảo (27 Hẻm Cư Xá Phú Lâm) — intake CC-FOOD-014: coordinates: geocoder matched "Trường Đại học Bách khoa, Đại học Quốc gia Thành phố Hồ Chí Minh, 268, Lý Thường Kiệt, Khu phố 12, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam", which is not on 27 Hẻm Cư Xá Phú Lâm
· skipped Bánh canh cua Ngọc Trinh (865 Trần Xuân Soạn) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 7 — exact location unconfirmed
· skipped Bánh canh cua Anh Hiệp (490 Dương Bá Trạc) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Bánh Canh Cua Ngọc Thạch (41 Âu Dương Lân) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Bánh canh cua Dúng (526A Hưng Phú) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Bánh Canh Cua Gia Truyền Quận 12 (20/2 Phan Văn Hớn) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Tân Phú than Quận 12 — exact location unconfirmed
· skipped Bánh Canh Cua Cô Diệu (22 Nguyễn Thượng Hiền) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Cô Diệu - Bánh Canh Cua (216 Phan Văn Trị) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Gò Vấp than Bình Thạnh — exact location unconfirmed
· skipped Hủ Tiếu Nam Vang Ngọc Nhung (534 Nguyễn Thái Sơn) — intake CC-FOOD-014: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed
· skipped Bánh Canh Cua 442 (1942 Huỳnh Tấn Phát) — intake CC-FOOD-014: coordinates are outside Ho Chi Minh City
· skipped Bánh Canh Cua Katy (165 Rừng Sác) — intake CC-FOOD-014: coordinates are outside Ho Chi Minh City
· skipped Cơm Chay Thiện Tâm 2 (180 Ung Văn Khiêm) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Bình Thạnh — exact location unconfirmed
· skipped Phương Mai Chay Quán (86F Võ Thị Sáu) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped Ẩm Thực Chay Bát Nhã (113 Đào Duy Từ) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Nhà Hàng Chay Sân Mây (771 Lê Hồng Phong) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Quán Chay Tuệ Tâm (40 Đường 46) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Quận 7 than Quận 4 — exact location unconfirmed
· skipped Bongensai Vegetarian and Tea (49 Nguyễn Đăng Giai) — intake CC-FOOD-015: coordinates: not geocoded: not found
· skipped Cơm chay Thanh Trai (479 Nguyễn Thị Định) — intake CC-FOOD-015: coordinates: geocoder matched "Nguyễn Đình Thi, Khu phố 48, Phường Phước Long, Thành phố Hồ Chí Minh, 71321, Việt Nam", which is not on 479 Nguyễn Thị Định
· skipped Cơm chay Diệu Giác (177 Trần Não) — intake CC-FOOD-015: coordinates: not geocoded: not found
· skipped Quán cơm chay Cư Sĩ (2797 QL1A) — intake CC-FOOD-015: coordinates: not geocoded: not found
· skipped Quán chay Sen Vàng (397 Hưng Phú) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed
· skipped Quán Cơm Chay Hoan Hỷ (1605 Phạm Thế Hiển) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Bình Chánh than Quận 8 — exact location unconfirmed
· skipped Quán chay Thiền Định (204 An Dương Vương) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Quận 6 than Quận 8 — exact location unconfirmed
· skipped Tiệm Cơm Chay Tâm Đức (25 Nguyễn Văn Tăng) — intake CC-FOOD-015: coordinates: not geocoded: not found
· skipped Quán Cơm Chay Việt 8 4357 (4357 Nguyễn Cửu Phú) — intake CC-FOOD-015: coordinates: street-level pin (house number not located) lies nearer Bình Chánh than Bình Tân — exact location unconfirmed
· skipped Ẩm Thực Chay Gia Đình Đậu - Bean Family (38 Đường D1) — intake CC-FOOD-015: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Thuần Chay Quán (779 Cách Mạng Tháng Tám) — intake CC-FOOD-015: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Cơm Chay Quốc Tế (9 Trần Tử Bình) — intake CC-FOOD-015: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Nhà Hàng Chay Tuệ Nguyên (152 Bàu Bàng) — intake CC-FOOD-015: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Nhà Hàng Chay An (17 Đường Chùa Hội Khánh) — intake CC-FOOD-015: coordinates: not geocoded: not found
· skipped Quán Chay Di Lặc (54 Trần Tử Bình) — intake CC-FOOD-015: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Phở Chua Cô Liên (132/1 Đường D1 ( Nguyễn Văn Thương )) — intake CC-FOODY-001: coordinates: geocoder matched "Nguyễn Văn Thương, Khu phố 33, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam", which is not on 132/1 Đường D1 ( Nguyễn Văn Thương )
· skipped Bánh Cuốn Mẩy Linh - Phở Chua Lạng Sơn & Bún Chả (245/5 Nguyễn Trãi) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 1 — exact location unconfirmed
· skipped Bún Cá Cay Hải Phòng - Nguyễn Thanh Sơn (36 Nguyễn Thanh Sơn) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped Bún Hải Sản - Chả Mực Giã Tay Hạ Long Cô Vân (127 Đ. 11) — intake CC-FOODY-001: coordinates: geocoder matched "Đường Số 11, Khu phố 14, Phường Tân Thuận, Thành phố Hồ Chí Minh, 72917, Việt Nam", which is not on 127 Đ. 11
· skipped Ẩm Thực Hoàng Mai - Chả Mực Hạ Long (802 Nguyễn Thị Định) — intake CC-FOODY-001: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Bánh Mì Chả Mực Hạ Long - Ms ViC (93 Hoàng Sa) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
· skipped ANH EM DÊ NÚI NINH BÌNH (2 Bis Phạm Phú Thứ) — intake CC-FOODY-001: coordinates: geocoder matched "Phạm Phú Thứ, Phường Bảy Hiền, Thành phố Hồ Chí Minh, 72124, Việt Nam", which is not on 2 Bis Phạm Phú Thứ
· skipped Đức Tâm - Dê Núi Ninh Bình (674/1A Xa Lộ Hà Nội) — intake CC-FOODY-001: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Dê Núi Ninh Bình (2/279 Xa Lộ Hà Nội) — intake CC-FOODY-001: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Bánh Cuốn Cao Bằng Mẹ Lệ - Lý Thường Kiệt (284/35 Lý Thường Kiệt) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 10 — exact location unconfirmed
· skipped Bánh Cuốn Cao Bằng (23 Đường 9A) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped Chú Ngữ - Vịt Quay Lạng Sơn (361B Lương Định Của) — intake CC-FOODY-001: coordinates: not geocoded: ambiguous street name, no district in source
· skipped Vịt Quay Khâu Nhục - Đặc Sản Lạng Sơn (576 Đường 3/2) — intake CC-FOODY-001: coordinates: geocoder matched "3 Tháng 2, Khu phố 24, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam", which is not on 576 Đường 3/2
· skipped Ăn Vặt 357 - Nem Chua Thanh Hóa & Bánh Crep (74/8 Đường 14) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 6 than Bình Tân — exact location unconfirmed
· skipped Nem Chua Thanh Hoa - Nguyễn Kiệm (376/13 Nguyễn Kiệm) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Gò Vấp than Phú Nhuận — exact location unconfirmed
· skipped 4T Bread - Thị Xã Cà Phê & Bánh Mì Hội An (311 Điện Biên Phủ) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Thảo Điền than Quận 3 — exact location unconfirmed
· skipped Bánh Mì Hội An Tâm Phúc (70 Nguyễn Văn Tăng) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped Quán Ty - Bún Chả Cá Đà Nẵng (69 Trần Hưng Đạo) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Tân Phú — exact location unconfirmed
· skipped Sencafe Delivery - Bánh Canh Chả Cá Phan Thiết (32A Hoàng Diệu) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Phú Nhuận — exact location unconfirmed
· skipped Chú Mười Bánh Canh Chả Cá Phan Thiết - Đường Số 11 (86 Đường Số 11) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 7 — exact location unconfirmed
· skipped Đặc Sản Phan Thiết Như Thuỳ - Chả Giò Cá Trích & Gỏi Cá Mai Cá Trích (290D/6C Dương Bá Trạc) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed
· skipped Đặc Sản Trảng Bàng AT - Bánh Canh & Bánh Tráng Phơi Sương Cuộn Rau Rừng - Nguyễn Trung Nguyệt (94 Nguyễn Trung Nguyệt) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped Hủ Tiếu Sa Đéc 24H - An Dương Vương (173/169 An Dương Vương) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 6 than Bình Tân — exact location unconfirmed
· skipped Hủ Tiếu Sa Đéc TƯ KÝ (53 Nguyễn Tuyển) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped Quán Cơm Bé Hai - Cá Kho Tộ - Đinh Bộ Lĩnh (249 Đinh Bộ Lĩnh Đinh Bộ Lĩnh) — intake CC-FOODY-001: coordinates: geocoder matched "Đinh Bộ Lĩnh, Khu phố 46, Phường Bình Thạnh, Thành phố Hồ Chí Minh, 72326, Việt Nam", which is not on 249 Đinh Bộ Lĩnh Đinh Bộ Lĩnh
· skipped Ăn Vặt Kim Anh - Bánh Tét Trà Cuôn, Bánh Quê & Nem Lai Vung (514/4 Hồ Học Lãm) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Bình Chánh than Bình Tân — exact location unconfirmed
· skipped Bánh Tét Trà Cuốn - Nguyễn Hữu Thọ (79 Nguyễn Hữu Thọ) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 7 than Nhà Bè — exact location unconfirmed
· skipped Cá Tai Tượng Chiên Xù - Tân Quý (13 Tân Quý) — intake CC-FOODY-001: coordinates: geocoder matched "Trường Tiểu học Tô Vĩnh Diện, 13, Đô Đốc Lộc, Khu phố 16, Phường Phú Thọ Hòa, Thành phố Hồ Chí Minh, 72012, Việt Nam", which is not on 13 Tân Quý
· skipped Tiệm Bánh Rong - Panna Cotta & Bánh Chuối Nướng (23 Nguyễn Bá Lân) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped BÁNH MÌ THỊT NƯỚNG - XÔI MẶN - Phan Văn Hớn (267 Phan Văn Hớn) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Tân Phú than Quận 12 — exact location unconfirmed
· skipped Bánh Mì Trứng & Chả - Đường Số 9A (309 Đường Số 9A) — intake CC-FOODY-001: coordinates: geocoder matched "Đường Số 25A, Khu phố 3, Phường An Lạc, Thành phố Hồ Chí Minh, 73118, Việt Nam", which is not on 309 Đường Số 9A
· skipped Bánh Mì Chay Khôi - 338 Trường Sa (338 Trường Sa) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Phú Nhuận — exact location unconfirmed
· skipped Đỗ Khôn - Huy Đạt - Hủ Tiếu Hồ & Sa Tế Nai (26 Đinh Hòa) — intake CC-FOODY-001: coordinates: geocoder matched "Nguyễn Văn Cừ, Khu phố 16, Phường Chợ Quán, Thành phố Hồ Chí Minh, 72722, Việt Nam", which is not on 26 Đinh Hòa
· skipped Hủ Tiếu Hồ, Cà Ri & Phá Lấu (106 Bến Bãi Sậy) — intake CC-FOODY-001: coordinates: geocoder matched "Bãi Sậy, Khu phố 1, Phường Bình Tiên, Thành phố Hồ Chí Minh, 73120, Việt Nam", which is not on 106 Bến Bãi Sậy
· skipped Quán Cô Sáu - Hủ Tiếu Sườn & Hủ Tiếu Bò Kho (428/3 Nguyễn Chí Thanh) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed
· skipped Phở Vị Xưa - Phở Chiên Phồng (27 Lô M Đường Số 3) — intake CC-FOODY-001: coordinates: not geocoded: not found
· skipped Hà Thành Quán - Bún Đậu Mẹt & Bún Bò Nam Bộ - Phạm Văn Bạch (760 Phạm Văn Bạch) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Tân Bình than Gò Vấp — exact location unconfirmed
· skipped Miến Gà Gia Truyền Thiện Chân (56 Trần Khắc Chân) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
· skipped Tài Phúc - Phở Miến Gà (20A Hoàng Hoa Thám) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Tân Bình — exact location unconfirmed
· skipped Miến Gà Kỳ Đồng 586 - Vạn Kiếp (36A Vạn Kiếp) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed
· skipped Xóm Xèo Ăn Vặt - Nem Chua Rán, Thịt Nướng & Bánh Gối - Nguyễn Thượng Hiền (273 Nguyễn Thượng Hiền) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 3 — exact location unconfirmed
· skipped Vàng Giòn - Bánh Tôm & Bánh Gối Hà Nội (71/18 Hoàng Hoa Thám) — intake CC-FOODY-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed
· skipped Cơm Nhà Dâu Tây - Cá Lóc Kho Tiêu & Cá Kèo Kho (1664/1B Tổ 18 Khu Phố 1) — intake CC-FOODY-001: coordinates: geocoder matched "Trung tâm Công nghệ Sinh học Thành phố Hồ Chí Minh, 2374, Đỗ Mười, Khu phố 19, Phường Đông Hưng Thuận, Thành phố Hồ Chí Minh, 71508, Việt Nam", which is not on 1664/1B Tổ 18 Khu Phố 1
+ enriched pho-minh-63-6-pasteur: phone, openingHours, priceRange, price:pho-sai-gon
+ enriched pho-hoa-pasteur: phone
+ enriched banh-xeo-46a: phone, openingHours
+ enriched cuc-gach-quan-10-dang-tat: phone
+ enriched hu-tieu-hong-phat: phone
+ enriched com-tam-ba-ghien: phone
+ enriched pho-hung-quan-1-243-nguyen-trai: phone, openingHours
+ enriched pho-huong-binh-148-vo-thi-sau: phone
+ enriched bun-bo-mo-noi-co-nhu-274-29-vo-van-tan: phone, openingHours, priceRange, price:bun-bo-hue
+ enriched pho-cao-van-25-mac-dinh-chi: openingHours
+ enriched banh-mi-huynh-hoa: openingHours
+ enriched bun-rieu-ganh-cho-ben-thanh-163-le-thanh-ton: openingHours
+ enriched hu-tieu-nam-vang-lien-hua-381-vo-van-tan: price:hu-tieu-nam-vang
+ enriched banh-mi-110-110-hoang-van-thu: openingHours, priceRange, price:banh-mi-sai-gon
+ enriched banh-mi-hoang-lam-168-nguyen-thuong-hien: phone, social, priceRange, price:banh-mi-sai-gon
+ enriched oc-chi-hong-210-15-cach-mang-thang-8: phone, openingHours
+ enriched quan-oc-phuoc-dat-84-nguyen-thong: phone, openingHours
+ enriched quan-oc-hong-ngoc-13-vuon-chuoi: phone, openingHours
+ enriched oc-mint-170-do-thi-loi: phone, openingHours
+ enriched oc-195-195-56-tran-van-dang: phone
+ enriched quan-oc-lan-2-18-nguyen-dinh-chieu: phone
+ enriched quan-oc-van-cho-ben-thanh-23-nguyen-an-ninh: phone
+ enriched hu-tieu-nam-vang-thanh-dat-34-co-bac: openingHours
+ enriched hu-tieu-nam-vang-nhan-quan-122d-cach-mang-thang-tam: openingHours, price:hu-tieu-nam-vang
+ enriched hu-tieu-nam-vang-nhan-quan-122d-cach-mang-thang-8: openingHours, price:hu-tieu-nam-vang
+ enriched hu-tieu-nam-vang-trung-coi-80-cao-thang: openingHours
+ enriched hu-tieu-nam-vang-quoc-ky-24-ky-con: openingHours, priceRange, price:hu-tieu-nam-vang
+ enriched hu-tieu-nam-vang-hong-phat-391-vo-van-tan: priceRange, price:hu-tieu-nam-vang
+ enriched bun-cha-ba-lan-than-9b-nguyen-thi-minh-khai: openingHours
+ enriched pho-anh-08-ky-dong: openingHours
+ enriched quan-com-tam-dem-cu-bo-122-nguyen-cu-trinh: openingHours, priceRange
+ enriched quan-269-de-tham: openingHours, priceRange, price:com-tam-sai-gon
+ enriched bun-rieu-co-huong-beo-19b-nguyen-thi-minh-khai: openingHours
+ enriched quan-bun-rieu-trinh-156-tran-quang-khai: openingHours, priceRange, price:bun-rieu-cua
+ enriched bun-rieu-duong-nguyen-trai-219-nguyen-trai: openingHours, priceRange, price:bun-rieu-cua
+ enriched com-tam-cali-82-nguyen-van-troi: openingHours
+ enriched quan-bun-thang-madame-thao-157-20-nguyen-gia-tri: phone, openingHours
+ enriched quan-bui-100-thach-thi-thanh: priceRange, price:com-tam-sai-gon
+ enriched com-tam-74-nguyen-van-cu-74-nguyen-van-cu: price:com-tam-sai-gon
+ enriched com-tam-86-151-co-giang: priceRange, price:com-tam-sai-gon
+ enriched cota-subicha-161-nguyen-van-thu: price:com-tam-sai-gon
+ enriched quan-com-ba-cuong-263-tran-quang-khai: price:com-tam-sai-gon
+ enriched quan-oc-mam-sua-282-6-bui-huu-nghia: priceRange, price:oc-sai-gon
+ enriched banh-trang-tron-chu-vien-38-nguyen-thuong-hien: priceRange, price:banh-trang-tron
+ enriched banh-trang-tron-di-hong-25-duong-so-11: priceRange, price:banh-trang-tron
+ enriched banh-xeo-mien-tay-ba-hai-49-nguyen-trong-tuyen: price:banh-xeo-nam-bo
+ enriched banh-xeo-rau-rung-anh-tien-356-phan-van-tri: priceRange
+ enriched beo-oi-quan-15-20-nguyen-thi-minh-khai: priceRange, price:bun-cha-ha-noi
+ enriched bun-cha-ba-binh-4-nguyen-trung-ngan: priceRange, price:bun-cha-ha-noi
+ enriched bun-cha-ho-guom-82-ho-tung-mau: priceRange, price:bun-cha-ha-noi
+ enriched bun-cha-dong-xuan-323-ly-tu-trong: priceRange, price:bun-cha-ha-noi
+ enriched quan-ngon-209-de-tham: priceRange, price:bun-cha-ha-noi
✓ 897 restaurants, 914 dish links, 127 dishes covered, 49 dishes with ≥5 venues
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
