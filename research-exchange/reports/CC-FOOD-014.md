# Intake CC-FOOD-014 — applied

- Experience: food · kind: venues · agent: claude-code · researched 2026-12-01
- Method: PO request (2026-12-01): bánh canh cua venues in every former HCMC district. Sources: toplist.vn bánh canh cua lists (Sài Gòn, Quận 10, Bình Dương, Vũng Tàu) and its per-district 'Quán bánh canh ngon nhất' series (Q1, 3, 4, 5, 6, 7, 8, 11, 12, Phú Nhuận, Gò Vấp, Tân Bình, Tân Phú, Bình Tân, Bình Thạnh, Thủ Đức) plus the Bình Chánh / Bình Tân / Phú Nhuận / Gò Vấp breakfast lists (robots.txt allows crawling; <= 1 request / 1.5 s); Foody listings (open status checked) for Hóc Môn, Củ Chi, Nhà Bè, Cần Giờ, Bình Chánh and Quận 9 — where the geocoder could not place an outer-district address, the listing's own map pin is supplied (coordinateSource = the listing); mia.vn for the Cô Diệu Bình Thạnh branch. Kept only entries whose name says bánh canh cua or whose entry text says the venue serves it; dropped bánh canh ghẹ, riêu cua đồng and cua đồng places, entries matched only by the site's tag footer, and addresses without a house number + street (market stalls, apartment blocks, plots). Hours only when one same-day range is given for a single address. No prices, phones or photos. Status: source-listed — not yet verified on site.
- Result: **74 accepted, 14 rejected, 2 warnings** (2026-12-01T15:43:30.588Z)

## Warnings

- CC-FOOD-014 was already imported — re-import is idempotent (same ids merge)
- pins reused from the dry run of 2026-12-01T15:43:24.859Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Bánh Canh Cua Bà Ba | `banh-canh-cua-ba-ba-84-6-nguyen-bieu` | ✅ accept | merge | 3 | 0 | street · geocoder 10.7542490,106.6842690 | Nguyễn Biểu, Khu phố 4, Phường Chợ Quán, Thành phố Hồ Chí Minh, 72722, Việt Nam | — |
| Nhà Hàng Nàng Cua | `nha-hang-nang-cua-56-mac-dinh-chi` | ✅ accept | merge | 3 | 0 | street · geocoder 10.7869210,106.6971560 | Mạc Đĩnh Chi, Khu phố 15, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam | — |
| Bánh Canh Cua 87 Trần Khắc Chân | `banh-canh-cua-87-tran-khac-chan-87-tran-khac-chan` | ✅ accept | merge | 3 | 0 | exact · geocoder 10.7948610,106.6908090 | Bánh Canh Cua 87, 87, Trần Khắc Chân, Khu phố 4, Phường Tân Định, Thành phố Hồ Chí Minh, 7 | — |
| Bánh Canh Cua Hoàng Lan | `banh-canh-cua-hoang-lan-484-vinh-vien` | ✅ accept | merge | 3 | 0 | street · geocoder 10.7642810,106.6701670 | Vĩnh Viễn, Khu phố 14, Phường Vườn Lài, Thành phố Hồ Chí Minh, 72522, Việt Nam | — |
| Bánh Canh Cua Cô Tư | `banh-canh-cua-co-tu-45-bach-van` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7511930,106.6737040 | Bạch Vân, Khu phố 5, Phường An Đông, Thành phố Hồ Chí Minh, 72721, Việt Nam | — |
| Bánh Canh Cua Út Thảo | `banh-canh-cua-ut-thao-427-hau-giang` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7496850,106.6450730 | Hậu Giang, Khu phố 7, Phường Bình Tây, Thành phố Hồ Chí Minh, 73121, Việt Nam | shares an identical street-level point with Cơm tấm Âm Phủ (food), Quán cơm tấm 279 (food), Bảy bún riêu (food), Gà Nướng Bảo Linh Sài Gòn (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Út Thảo | `banh-canh-cua-ut-thao-171-le-thanh-ton` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7778770,106.7023570 | Lê Thánh Tôn, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | shares an identical street-level point with Bún Riêu Gánh Chợ Bến Thành (food), Pasteur Street Craft Beer – Lê Thánh Tôn (bars) — location approximate (house number not mapped) |
| Bánh Canh Cua Út Thảo | `banh-canh-cua-ut-thao-294-ten-lua` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7462230,106.6124330 | Tên Lửa, Khu phố 12, Phường An Lạc, Thành phố Hồ Chí Minh, 73118, Việt Nam | — |
| Bánh Canh Cua 14 | `banh-canh-cua-14-221-tran-binh-trong` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7609470,106.6797180 | Trần Bình Trọng, Khu phố 17, Phường Chợ Quán, Thành phố Hồ Chí Minh, 72722, Việt Nam | shares an identical street-level point with Cơm Tấm Sà Bì Chưởng (food), Cơm tấm 44 (food), Cơm Tấm Cơm Sườn Anh (food), Bún bò Huế Má Nấu (food), Bánh Mì Chay KHÔI - Trần Bình Trọng (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Lộc Vừng | `banh-canh-cua-loc-vung-19-3-binh-thoi` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7688150,106.6517500 | Bình Thới, Khu phố 19, Phường Hòa Bình, Thành phố Hồ Chí Minh, 72623, Việt Nam | shares an identical street-level point with Bò Nướng Phố (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Dì Bình | `banh-canh-cua-di-binh-28-xom-chieu` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7561370,106.7095710 | Xóm Chiếu, Phường Xóm Chiếu, Thành phố Hồ Chí Minh, 72823, Việt Nam | shares an identical street-level point with Ốc Tô (food), Quán Ốc Nhà Ngọ Xóm Chiếu (food), Bún riêu Cô Thu (food), Bún Riêu Đà Lạt (food), Bún bò Hương Thanh (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Út Lệ | `banh-canh-cua-ut-le-210-to-hien-thanh` | ✅ accept | merge | 3 | 0 | exact · geocoder 10.7791530,106.6669490 | 210, Tô Hiến Thành, Khu phố 17, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 70150, Việt Nam | — |
| Bánh Canh Cua 46 Huỳnh Mẫn Đạt | `banh-canh-cua-46-huynh-man-dat-46-huynh-man-dat` | ✅ accept | merge | 2 | 0 | exact · geocoder 10.7548220,106.6768220 | Bánh canh cua, 46, Huỳnh Mẫn Đạt, Khu phố 13, Phường An Đông, Thành phố Hồ Chí Minh, 72721 | — |
| Bánh Canh Cua 270 | `banh-canh-cua-270-266-thich-quang-duc` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8048160,106.6829520 | Thích Quảng Đức, Phường Đức Nhuận, Thành phố Hồ Chí Minh, 72223, Việt Nam | shares an identical street-level point with Phở 86 - Phở Bò & Bò Kho (food), Quán Cơm Chay Khai Tâm (food), Cơm chay Tây Tạng (food), Quán Chay Bồ Đề (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Tú | `banh-canh-cua-tu-124-nguyen-an-ninh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |
| Bánh Canh Cua | `banh-canh-cua-19-nguyen-trai` | ✅ accept | merge | 1 | 0 | exact · geocoder 10.7552630,106.6751310 | 349/19, Nguyễn Trãi, Khu phố 14, Phường An Đông, Thành phố Hồ Chí Minh, 72721, Việt Nam | — |
| Bánh Canh Cua | `banh-canh-cua-5a-chau-van-tiep` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: ambiguous street name, no district in source |
| Bánh Canh Cua - Tôm Tích 86 | `banh-canh-cua-tom-tich-86-325-vinh-vien` | ✅ accept | merge | 1 | 0 | exact · geocoder 10.7633810,106.6666010 | 325, Vĩnh Viễn, Khu phố 24, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | — |
| Bánh Canh Cua - Tôm Tích 86 | `banh-canh-cua-tom-tich-86-252-nguyen-tri-phuong` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7656960,106.6675000 | Nguyễn Tri Phương, Khu phố 22, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | shares an identical street-level point with Bánh Canh Cua 29, Bánh Canh Cua 29 (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Gánh | `banh-canh-cua-ganh-25-bac-hai` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7792480,106.6575620 | Bắc Hải, Khu phố 12, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | — |
| Bánh Canh Cua Cô Châu | `banh-canh-cua-co-chau-568-ba-hat` | ✅ accept | merge | 1 | 0 | exact · geocoder 10.7648810,106.6639500 | 568, Hẻm 568 Bà Hạt, Khu phố 13, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | — |
| Tứ Ký Quán | `tu-ky-quan-112-ngo-quyen` | ❌ reject | none | 1 | 0 | street · geocoder 10.7611260,106.6651480 | Ngô Quyền, Khu phố 18, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed |
| Bánh Canh Cua Ngon - Bà Hạt | `banh-canh-cua-ngon-ba-hat-64-ba-hat` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7659440,106.6687220 | Bà Hạt, Khu phố 16, Phường Vườn Lài, Thành phố Hồ Chí Minh, 72522, Việt Nam | — |
| Bánh Canh Cua 29 | `banh-canh-cua-29-206-nguyen-tri-phuong` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7656960,106.6675000 | Nguyễn Tri Phương, Khu phố 22, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | shares an identical street-level point with Bánh Canh Cua - Tôm Tích 86, Bánh Canh Cua - Tôm Tích 86 (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Hưng Linh | `banh-canh-cua-hung-linh-495-8-5-to-hien-thanh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7806090,106.6690520 | Tô Hiến Thành, Khu phố 17, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam | shares an identical street-level point with Ốc Quang Anh (food), Cơm tấm Hậu quận 10 (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Cô Dung | `banh-canh-cua-co-dung-18-thanh-thai` | ❌ reject | none | 1 | 0 | exact · geocoder 10.7771110,106.7054160 | Khách Sạn Ngọc Minh, 18, Đông Du, Khu phố 4, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, | coordinates: geocoder matched "Khách Sạn Ngọc Minh, 18, Đông Du, Khu phố 4, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam", which is not on 18 Thành Thái |
| Bánh canh cua A.Rơm | `banh-canh-cua-a-rom-9-hoang-van-thu` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7964860,106.6569960 | Hoàng Văn Thụ, Khu phố 1, Phường Tân Sơn Nhất, Thành phố Hồ Chí Minh, 72121, Việt Nam | — |
| Bánh Canh Cua 123 | `banh-canh-cua-123-123-nguyen-trai` | ✅ accept | merge | 1 | 0 | exact · geocoder 10.7576820,106.6797640 | Bon Bon, 123, Nguyễn Trãi, Khu phố 14, Phường Chợ Quán, Thành phố Hồ Chí Minh, 72722, Việt | — |
| Bánh Canh JANG JI | `banh-canh-jang-ji-11-tran-phu` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7547590,106.6715950 | Trần Phú, Khu phố 11, Phường An Đông, Thành phố Hồ Chí Minh, 72721, Việt Nam | — |
| Bánh Canh Cua Nguyên Gia | `banh-canh-cua-nguyen-gia-5n-duong-so-6` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8777560,106.7707250 | Đường Số 6, Khu phố 5, Phường Linh Xuân, Thành phố Hồ Chí Minh, 71309, Việt Nam | — |
| Bánh Canh Cua Ngọc Thanh | `banh-canh-cua-ngoc-thanh-11-luong-khai-sieu` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Bánh Canh Cua Ngọc Trinh | `banh-canh-cua-ngoc-trinh-4-tan-vinh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7594930,106.7000710 | Đường Tân Vĩnh, Khu phố 4, Phường Khánh Hội, Thành phố Hồ Chí Minh, 72822, Việt Nam | — |
| Bánh Canh Cua 260 | `banh-canh-cua-260-32-cho-lon` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7452760,106.6302650 | Chợ Lớn, Khu phố 5, Phường Bình Phú, Thành phố Hồ Chí Minh, 73122, Việt Nam | — |
| Bánh Canh Cua Thảo | `banh-canh-cua-thao-27-hem-cu-xa-phu-lam` | ❌ reject | none | 1 | 0 | exact · geocoder 10.7733500,106.6596320 | Trường Đại học Bách khoa, Đại học Quốc gia Thành phố Hồ Chí Minh, 268, Lý Thường Kiệt, Khu | coordinates: geocoder matched "Trường Đại học Bách khoa, Đại học Quốc gia Thành phố Hồ Chí Minh, 268, Lý Thường Kiệt, Khu phố 12, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam", which is not on 27 Hẻm Cư Xá Phú Lâm |
| Bánh Canh Cua 221 | `banh-canh-cua-221-221-le-quang-sung` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7515770,106.6452110 | Lê Quang Sung, Khu phố 9, Phường Bình Tây, Thành phố Hồ Chí Minh, 73121, Việt Nam | shares an identical street-level point with Quân Bánh Flan Quen Mà Lạ (food) — location approximate (house number not mapped) |
| Bánh Canh Cua 360 Phạm Văn Chí | `banh-canh-cua-360-pham-van-chi-360-pham-van-chi` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7408670,106.6396290 | Phạm Văn Chí, Khu phố 16, Phường Bình Tiên, Thành phố Hồ Chí Minh, 73120, Việt Nam | — |
| Bánh canh cua Ngọc Trinh | `banh-canh-cua-ngoc-trinh-865-tran-xuan-soan` | ❌ reject | none | 2 | 0 | street · geocoder 10.7517210,106.6985280 | Trần Xuân Soạn, Khu phố 6, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 7 — exact location unconfirmed |
| Bánh canh cua 611 | `banh-canh-cua-611-611-nguyen-thi-thap` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7384530,106.7153010 | Nguyễn Thị Thập, Khu phố 17, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | — |
| Bánh Canh Cua 56 | `banh-canh-cua-56-56c-duong-so-25` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7363120,106.7136080 | Đường Số 25, Khu dân cư Tân Quy Đông, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt  | — |
| Bánh canh cua Anh Hiệp | `banh-canh-cua-anh-hiep-490-duong-ba-trac` | ❌ reject | none | 1 | 0 | street · geocoder 10.7453770,106.6892830 | Dương Bá Trạc, Khu phố 24, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 4 than Quận 8 — exact location unconfirmed |
| Bánh Canh Cua Bà Nga | `banh-canh-cua-ba-nga-105-nguyen-che-nghia` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7427920,106.6540490 | Hẻm 107 Nguyễn Chế Nghĩa, Khu phố 8, Phường Phú Định, Thành phố Hồ Chí Minh, 73022, Việt N | — |
| Bánh Canh Cua Ngọc Thạch | `banh-canh-cua-ngoc-thach-41-au-duong-lan` | ❌ reject | none | 1 | 0 | street · geocoder 10.7460100,106.6829840 | Âu Dương Lân, Khu phố 28, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed |
| Bánh Canh Cua Bà Tư | `banh-canh-cua-ba-tu-296-bong-sao` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7407970,106.6616520 | Bông Sao, Khu phố 2, Phường Bình Đông, Thành phố Hồ Chí Minh, 73024, Việt Nam | — |
| Bánh canh cua Dúng | `banh-canh-cua-dung-526a-hung-phu` | ❌ reject | none | 1 | 0 | street · geocoder 10.7457920,106.6703260 | Hẻm 623 Hưng Phú, Khu phố 4, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 8 — exact location unconfirmed |
| Bánh canh cua mẹ YUNA | `banh-canh-cua-me-yuna-459-le-dai-hanh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7663400,106.6540810 | Lê Đại Hành, Khu phố 9, Phường Phú Thọ, Thành phố Hồ Chí Minh, 72625, Việt Nam | — |
| Bánh canh cua Ngọc Sang | `banh-canh-cua-ngoc-sang-145-lac-long-quan` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7683330,106.6434800 | Lạc Long Quân, Khu phố 13, Phường Hòa Bình, Thành phố Hồ Chí Minh, 72623, Việt Nam | — |
| Bánh canh Bình Thới | `banh-canh-binh-thoi-181m-binh-thoi` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7630390,106.6427540 | Bình Thới, Khu phố 8, Phường Bình Thới, Thành phố Hồ Chí Minh, 72622, Việt Nam | — |
| Bánh Canh Cua Anh Vũ | `banh-canh-cua-anh-vu-19-calmette` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7665430,106.7001510 | Calmette, Khu phố 14, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Bánh Canh Cua Dì Năm - Bùi Viện | `banh-canh-cua-di-nam-bui-vien-198-bui-vien` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7668330,106.6926680 | Bùi Viện, Khu phố 11, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | shares an identical street-level point with Quán Phở Hai Thiền (food), Bia Saigon 73 (bars) — location approximate (house number not mapped) |
| Bánh Canh Cua - Nguyễn Công Trứ | `banh-canh-cua-nguyen-cong-tru-16-nguyen-cong-tru` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7676740,106.7002580 | Nguyễn Công Trứ, Khu phố 16, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Bánh Canh Cua Minh Khai | `banh-canh-cua-minh-khai-18a-16-nguyen-thi-minh-khai` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7719920,106.6879000 | Nguyễn Thị Minh Khai, Khu phố 1, Phường Bàn Cờ, Thành phố Hồ Chí Minh, 72420, Việt Nam | — |
| Bánh Canh Cua - Cô Dần | `banh-canh-cua-co-dan-38-cao-thang` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7707610,106.6813060 | Cao Thắng, Khu phố 13, Phường Bàn Cờ, Thành phố Hồ Chí Minh, 72420, Việt Nam | shares an identical street-level point with Phở 34 Cao Thắng (food), Quán Ốc T2 (food), Bếp Vùng Cao - Thắng Cố Thịt Ngựa (food) — location approximate (house number not mapped) |
| Bánh Canh Cua 194 Võ Văn Tần | `banh-canh-cua-194-vo-van-tan-194-vo-van-tan` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7714870,106.6856050 | Võ Văn Tần, Khu phố 9, Phường Bàn Cờ, Thành phố Hồ Chí Minh, 72420, Việt Nam | shares an identical street-level point with Cơm Tấm 67 Tấm (food), Chè Vỉa Hè Cô Điệp (food), Bún Bò Mỡ Nổi Cô Như (food), Hủ tiếu Nam Vang Hồng Phát (food), Quán Cơm tấm Hùng (food), Cơm tấm Trần Quý Cáp (food), Bò kho Dì Út Ấn Độ (food), Bếp Cuốn Sài Gòn (food), Gỏi cuốn Mạ Tôi (food), Dưỡng Sinh Cô Ba (Võ Văn Tần) (spa) — location approximate (house number not mapped) |
| Bánh Canh Cua - Súp Cua Út Trang | `banh-canh-cua-sup-cua-ut-trang-289-nguyen-dinh-chieu` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7672130,106.6794470 | Nguyễn Đình Chiểu, Khu phố 20, Phường Bàn Cờ, Thành phố Hồ Chí Minh, 72420, Việt Nam | — |
| Bánh Canh Cua Bùi Phát | `banh-canh-cua-bui-phat-95-le-van-sy` | ✅ accept | merge | 1 | 0 | exact · geocoder 10.7909620,106.6723930 | Cà Phê T’s, 95/13, Lê Văn Sỹ, Khu phố 18, Phường Phú Nhuận, Thành phố Hồ Chí Minh, 72221,  | — |
| Bánh Canh Cua Cô Diệu | `banh-canh-cua-co-dieu-710-nguyen-kiem` | ✅ accept | merge | 2 | 0 | exact · geocoder 10.8072370,106.6785330 | 710, Nguyễn Kiệm, Phường Đức Nhuận, Thành phố Hồ Chí Minh, 72223, Việt Nam | — |
| Bánh Canh Cua Bà Dạng | `banh-canh-cua-ba-dang-135-dang-van-ngu` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7921750,106.6678540 | Đặng Văn Ngữ, Khu phố 16, Phường Phú Nhuận, Thành phố Hồ Chí Minh, 72221, Việt Nam | shares an identical street-level point with Cơm tấm Bà Chị Hai (food), Mì Quảng & Bò Kho 67 - Đặng Văn Ngữ (food), Bánh Mì Trứng Non Gà Xé - Đặng Văn Ngữ (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Gia Truyền Quận 12 | `banh-canh-cua-gia-truyen-quan-12-20-2-phan-van-hon` | ❌ reject | none | 1 | 0 | street · geocoder 10.8294620,106.6155700 | Phan Văn Hớn, Khu phố 3, Phường Đông Hưng Thuận, Thành phố Hồ Chí Minh, 71508, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Tân Phú than Quận 12 — exact location unconfirmed |
| Bánh Canh Cua Quận 12 & Gò Vấp | `banh-canh-cua-quan-12-go-vap-524-nguyen-van-qua` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8363680,106.6290710 | Nguyễn Văn Quá, Khu phố 22, Phường Đông Hưng Thuận, Thành phố Hồ Chí Minh, 71508, Việt Nam | — |
| Bánh canh cua Quốc Bảo | `banh-canh-cua-quoc-bao-484-tan-hoa-dong` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7614300,106.6224160 | Tân Hòa Đông, Khu phố 34, Phường Bình Trị Đông, Thành phố Hồ Chí Minh, 71910, Việt Nam | — |
| Bánh canh cua Gia Linh | `banh-canh-cua-gia-linh-238-ten-lua` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7498350,106.6112270 | Tên Lửa, Khu phố 11, Phường An Lạc, Thành phố Hồ Chí Minh, 73118, Việt Nam | — |
| Bánh canh cua Bà Bảy | `banh-canh-cua-ba-bay-246-binh-thanh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8042180,106.5878830 | Bình Thành, Khu phố 15, Phường Bình Tân, Thành phố Hồ Chí Minh, 71916, Việt Nam | — |
| Bánh Canh Cua Gia Truyền Cô Đào | `banh-canh-cua-gia-truyen-co-dao-345-ten-lua` | ✅ accept | merge | 2 | 0 | street · geocoder 10.7542150,106.6096720 | Tên Lửa, Khu phố 3, Phường An Lạc, Thành phố Hồ Chí Minh, 73118, Việt Nam | — |
| Bánh canh cua Cô Năm Loan | `banh-canh-cua-co-nam-loan-324-thong-nhat` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8550110,106.6655330 | Thống Nhất, Khu phố 28, Phường An Hội Đông, Thành phố Hồ Chí Minh, 71425, Việt Nam | shares an identical street-level point with Cơm Tấm Không Tên (food), Bún đậu mắm tôm A Chảnh (food) — location approximate (house number not mapped) |
| Bánh canh Trí Nhị | `banh-canh-tri-nhi-187-19-nguyen-thai-son` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8228720,106.6854390 | Nguyễn Thái Sơn, Khu phố 12, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam | — |
| Bánh canh cua Kim Ngân Chợ Gò Vấp | `banh-canh-cua-kim-ngan-cho-go-vap-28-trung-nu-vuong` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8233680,106.6872560 | Trưng Nữ Vương, Khu phố 24, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam | — |
| Bánh Canh Cua Cô Diệu | `banh-canh-cua-co-dieu-22-nguyen-thuong-hien` | ❌ reject | none | 1 | 0 | street · geocoder 10.8068650,106.6840060 | Nguyễn Thượng Hiền, Khu phố 3, Phường Đức Nhuận, Thành phố Hồ Chí Minh, 72223, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed |
| Bánh Canh Cua Cô Dần | `banh-canh-cua-co-dan-179b-ngo-thi-thu-minh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7967710,106.6627700 | Ngô Thị Thu Minh, Khu phố 11, Phường Tân Sơn Hòa, Thành phố Hồ Chí Minh, 72122, Việt Nam | — |
| Quán Bánh Canh Cua Hai Dậu | `quan-banh-canh-cua-hai-dau-06-tan-hai` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8015020,106.6392310 | Tân Hải, Khu phố 16, Phường Tân Bình, Thành phố Hồ Chí Minh, 72123, Việt Nam | shares an identical street-level point with Bánh Canh & Bánh Tráng Cuốn Thịt Heo (food) — location approximate (house number not mapped) |
| Quán Bánh Canh Hoàng Ty | `quan-banh-canh-hoang-ty-03-nguyen-thai-binh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7959350,106.6514350 | Nguyễn Thái Bình, Phường Bảy Hiền, Thành phố Hồ Chí Minh, 72124, Việt Nam | shares an identical street-level point with Cơm tấm Sài Thành (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Hiền | `banh-canh-cua-hien-395-bui-dinh-tuy` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8083020,106.7086310 | Bùi Đình Tuý, Khu phố 36, Phường Bình Thạnh, Thành phố Hồ Chí Minh, 72326, Việt Nam | shares an identical street-level point with Bánh mì Dì Oanh (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Bột Gạo - Súp Cua Chị Liên | `banh-canh-cua-bot-gao-sup-cua-chi-lien-332-38-phan-van-tri` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8248520,106.6907810 | Phan Văn Trị, Khu phố 3, Phường An Nhơn, Thành phố Hồ Chí Minh, 71424, Việt Nam | — |
| Cô Diệu - Bánh Canh Cua | `co-dieu-banh-canh-cua-216-phan-van-tri` | ❌ reject | none | 1 | 0 | street · geocoder 10.8336130,106.6698390 | Phan Văn Trị, Khu phố 9, Phường Gò Vấp, Thành phố Hồ Chí Minh, 71422, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Gò Vấp than Bình Thạnh — exact location unconfirmed |
| Bánh Canh Cua Thuận Giang | `banh-canh-cua-thuan-giang-789-xo-viet-nghe-tinh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8019400,106.7114160 | Xô Viết Nghệ Tĩnh, Khu phố 39, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam | — |
| Hủ Tiếu Nam Vang Ngọc Nhung | `hu-tieu-nam-vang-ngoc-nhung-534-nguyen-thai-son` | ❌ reject | none | 1 | 0 | street · geocoder 10.8158360,106.6798810 | Nguyễn Thái Sơn, Khu phố 22, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Gò Vấp — exact location unconfirmed |
| Bánh canh cua Mẹ Yuna | `banh-canh-cua-me-yuna-288-thanh-cong` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7933760,106.6333630 | Thành Công, Khu phố 10, Phường Phú Thọ Hòa, Thành phố Hồ Chí Minh, 72012, Việt Nam | — |
| Bánh canh cua nguyên Cà Mau | `banh-canh-cua-nguyen-ca-mau-48-phan-dinh-phung` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7903480,106.6307870 | Phan Đình Phùng, Khu phố 35, Phường Phú Thọ Hòa, Thành phố Hồ Chí Minh, 72012, Việt Nam | — |
| Bánh Canh Cua Mẹ NaNa | `banh-canh-cua-me-nana-131-doc-lap` | ✅ accept | merge | 1 | 0 | exact · geocoder 10.7924850,106.6312050 | 131, Độc Lập, Khu phố 24, Phường Phú Thọ Hòa, Thành phố Hồ Chí Minh, 72012, Việt Nam | — |
| Bánh Canh Cua Dì Ba | `banh-canh-cua-di-ba-3-111b-tran-thi-boc` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8949720,106.6038250 | Trần Thị Bốc, Ấp 8, Xã Đông Thạnh, Thành phố Hồ Chí Minh, 71708, Việt Nam | — |
| Châu - Bánh Canh Cua & Tôm Tích | `chau-banh-canh-cua-tom-tich-217-trung-my-tan-xuan` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8696780,106.6089270 | Đường Trung Mỹ - Tân Xuân, Ấp Mỹ Hòa 1, Xã Bà Điểm, Thành phố Hồ Chí Minh, 71716, Việt Nam | — |
| Chị Trang - Bánh Canh Cua | `chi-trang-banh-canh-cua-2-7-song-hanh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.6888310,106.5889690 | Song Hành, Ấp 2, Xã Tân Nhựt, Thành phố Hồ Chí Minh, 71959, Việt Nam | — |
| Dũng Phượng - Bánh Canh Cua | `dung-phuong-banh-canh-cua-282-quoc-lo-22` | ✅ accept | merge | 1 | 0 | exact · supplied 10.9572960,106.5090930 | https://www.foody.vn/ho-chi-minh/dung-phuong-banh-canh-cua | — |
| Bánh Canh Cua 442 | `banh-canh-cua-442-1942-huynh-tan-phat` | ✅ accept | new | 1 | 0 | exact · supplied 10.6908290,106.7414490 | https://www.foody.vn/ho-chi-minh/banh-canh-cua-442 | — |
| Bánh Canh Cua Katy | `banh-canh-cua-katy-165-rung-sac` | ✅ accept | new | 1 | 0 | exact · supplied 10.6583520,106.7805100 | https://www.foody.vn/ho-chi-minh/banh-canh-cua-katy | — |
| Quán Đường 24 - Bánh Canh Cua | `quan-duong-24-banh-canh-cua-20-duong-so-24` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8505940,106.7445170 | Đường số 24, Khu phố 46, Phường Hiệp Bình, Thành phố Hồ Chí Minh, 71318, Việt Nam | — |
| Quán bánh canh cua Cô Diệu | `quan-banh-canh-cua-co-dieu-149-nguyen-van-dau` | ✅ accept | merge | 1 | 0 | street · geocoder 10.8123430,106.6930940 | Nguyễn Văn Đậu, Khu phố 13, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, 72329, Việt Nam | shares an identical street-level point with Bún Ốc Song Anh (food), Hủ tiếu Nam Vang Hồng Thịnh (food) — location approximate (house number not mapped) |
| Bánh Canh Cua Bình Hưng | `banh-canh-cua-binh-hung-203-duong-so-1` | ✅ accept | merge | 1 | 0 | exact · supplied 10.7314270,106.6545650 | https://www.foody.vn/ho-chi-minh/banh-canh-cua-binh-hung-banh-canh-cua-duong-so-1 | — |
| Bánh Canh Cua 991 | `banh-canh-cua-991-d1-13-quoc-lo-50` | ✅ accept | merge | 1 | 0 | exact · supplied 10.6923930,106.6550630 | https://www.foody.vn/ho-chi-minh/banh-canh-cua-991 | — |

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
✓ 899 restaurants, 921 dish links, 128 dishes covered, 49 dishes with ≥5 venues
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
