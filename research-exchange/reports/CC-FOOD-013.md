# Intake CC-FOOD-013 — dry run

- Experience: food · kind: venues · agent: claude-code · researched 2026-11-29
- Method: toplist.vn HCMC dish lists (robots.txt allows crawling; <= 1 request / 1.5 s) for dishes with no HCMC venue, found via toplist tag pages for the dish name and its Google Maps search term. A venue is linked to the dish its list is about; lists matched only by the shorter search term say 'Regional style not confirmed'. Name, address, hours (one same-day range only) from each list's contact block; no prices, phones or photos. Status: source-listed — not yet verified on site. Reviewed by Claude Code: lists about a different dish were dropped (chè khoai dẻo ≠ khoai deo; nem chua rán ≠ nem chua Thanh Hóa; online cashew shops); the gà nướng cơm lam list is linked to cơm lam gà nướng Tây Nguyên (regional style not confirmed).
- Result: **28 accepted, 128 rejected, 2 warnings** (2026-11-29T16:51:10.091Z)

## Warnings

- batch CC-FOOD-013 is not in queue.json — add it (scope, assignee, claims) before importing
- geocoder failed: Command failed: node /home/user/K-sExperience/scripts/geocode-venue-research.mjs /tmp/intake-geo-OnAek0 — venues without coordinates are rejected

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Cơm Gà Xối Mỡ Chị Tống | `com-ga-xoi-mo-chi-tong-99-nguyen-cong-tru` | ❌ reject | none | 1 | 0 | street · geocoder 10.7701610,106.7042500 | Nguyễn Công Trứ, Khu phố 9, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 1 than Bình Thạnh — exact location unconfirmed |
| Dứa • Cơm Gà | `dua-com-ga-74-nguyen-gia-tri` | ✅ accept | new | 1 | 0 | street · geocoder 10.8102110,106.7172100 | Nguyễn Gia Trí, Khu phố 49, Phường Thạnh Mỹ Tây, Thành phố Hồ Chí Minh, 72331, Việt Nam | shares an identical street-level point with Quán bún thang Madame Thảo (food) — location approximate (house number not mapped) |
| Cơm Gà Xối Mỡ Ánh Vy | `com-ga-xoi-mo-anh-vy-123-ba-hat` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7665000,106.6712820 | 123, Hẻm 123 Bà Hạt, Khu phố 23, Phường Vườn Lài, Thành phố Hồ Chí Minh, 72712, Việt Nam | — |
| Cơm Gà Cô Ba J | `com-ga-co-ba-j-98-nguyen-van-nghi` | ✅ accept | new | 1 | 0 | street · geocoder 10.8261450,106.6836040 | Nguyễn Văn Nghi, Khu phố 11, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam | shares an identical street-level point with Hủ Tiếu Nhất Quán (food), Cơm Tấm Tài Nguyễn Văn Nghi (food) — location approximate (house number not mapped) |
| Cơm Gà Xối Mỡ Tư Kiều | `com-ga-xoi-mo-tu-kieu-29-dong-den` | ✅ accept | new | 1 | 0 | street · geocoder 10.7952360,106.6452740 | Đồng Đen, Khu phố 21, Phường Bảy Hiền, Thành phố Hồ Chí Minh, 72124, Việt Nam | shares an identical street-level point with Cơm Tấm Tú Mập (food) — location approximate (house number not mapped) |
| Cơm Gà Xối Mỡ Thanh Được | `com-ga-xoi-mo-thanh-duoc-7-bach-dang` | ❌ reject | none | 1 | 0 | street · geocoder 10.8147080,106.6773970 | Bạch Đằng, Khu phố 23, Phường Hạnh Thông, Thành phố Hồ Chí Minh, 71423, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed |
| Quán Cơm Gà Xối Mỡ Sáng Ký | `quan-com-ga-xoi-mo-sang-ky-82-nguyen-cong-tru` | ❌ reject | none | 1 | 0 | street · geocoder 10.7701610,106.7042500 | Nguyễn Công Trứ, Khu phố 9, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 1 than Bình Thạnh — exact location unconfirmed |
| Cơm Gà Bà Luận Tam Kỳ | `com-ga-ba-luan-tam-ky-82-1-chu-van-an` | ✅ accept | new | 1 | 0 | street · geocoder 10.8110020,106.7028620 | Chu Văn An, Khu phố 26, Phường Bình Thạnh, Thành phố Hồ Chí Minh, 72326, Việt Nam | — |
| Flan Hoài Thương | `flan-hoai-thuong-10-co-giang` | ❌ reject | none | 1 | 0 | street · geocoder 10.7624080,106.6940850 | Cô Giang, Khu phố 17, Phường Cầu Ông Lãnh, Thành phố Hồ Chí Minh, 71011, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 4 than Phú Nhuận — exact location unconfirmed |
| Bánh Flan Ngọc Nga | `banh-flan-ngoc-nga-63-so-20` | ❌ reject | none | 1 | 0 | street · geocoder 10.7368900,106.7150980 | Số 20, Phường Tân Mỹ, Thành phố Hồ Chí Minh, 72916, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 7 than Quận 4 — exact location unconfirmed |
| Bánh Flan Bình Thuận | `banh-flan-binh-thuan-2-vu-huy-tan` | ✅ accept | new | 1 | 0 | street · geocoder 10.7957790,106.6951090 | Vũ Huy Tấn, Khu phố 23, Phường Gia Định, Thành phố Hồ Chí Minh, 72330, Việt Nam | — |
| Bánh Flan - Hòa Hảo | `banh-flan-hoa-hao-88-ngo-quyen` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7611880,106.6652120 | 88, Ngô Quyền, Khu phố 18, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | — |
| Bánh Flan Dì Chi | `banh-flan-di-chi-35-8b-so-8` | ✅ accept | new | 1 | 0 | street · geocoder 10.7215410,106.6956350 | Đường số 8, Ấp 29, Xã Nhà Bè, Thành phố Hồ Chí Minh, 73206, Việt Nam | — |
| Bánh Flan Mận Nguyễn | `banh-flan-man-nguyen-92-ba-thang-hai` | ✅ accept | new | 1 | 0 | street · geocoder 10.7641060,106.6603690 | Ba Tháng Hai, Khu phố 8, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | — |
| Quân Bánh Flan Quen Mà Lạ | `quan-banh-flan-quen-ma-la-210-le-quang-sung` | ✅ accept | new | 1 | 0 | street · geocoder 10.7515770,106.6452110 | Lê Quang Sung, Khu phố 9, Phường Bình Tây, Thành phố Hồ Chí Minh, 73121, Việt Nam | — |
| Bánh tằm bì Đồng Tháp | `banh-tam-bi-dong-thap-352-nguyen-trai` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7554920,106.6735590 | Bánh Tằm Bì Đồng Tháp, 352, Nguyễn Trãi, Khu phố 18, Phường An Đông, Thành phố Hồ Chí Minh | — |
| Trung - Bánh Tằm Bì, Há Cảo & Xôi Gà | `trung-banh-tam-bi-ha-cao-xoi-ga-5-hoang-thieu-hoa` | ✅ accept | new | 1 | 0 | street · geocoder 10.7743020,106.6291280 | Hoàng Thiều Hoa, Khu phố 24, Phường Phú Thạnh, Thành phố Hồ Chí Minh, 72013, Việt Nam | — |
| Bánh Tằm Bì Cô Bảy Cần Thơ | `banh-tam-bi-co-bay-can-tho-436-29-cmt8` | ❌ reject | none | 1 | 0 | street · geocoder 10.7910380,106.6581130 | Câu lạc bộ Văn hóa -Thể dục thể thao CMT8, 1034, Hẻm 1014/13 Cách mạng tháng 8, Khu phố 18 | coordinates: street-level pin (house number not located) lies nearer Tân Bình than Quận 3 — exact location unconfirmed |
| Bánh Tằm Bì Bà Bảy | `banh-tam-bi-ba-bay-273-nguyen-van-khoi` | ✅ accept | new | 1 | 0 | street · geocoder 10.8436290,106.6490630 | Nguyễn Văn Khối, Khu phố 25, Phường Thông Tây Hội, Thành phố Hồ Chí Minh, 71426, Việt Nam | shares an identical street-level point with Bún Đậu Phố Gầm Cầu (food), Nem Nướng Thanh Hùng (food), Bánh khọt Hải Âu (food) — location approximate (house number not mapped) |
| Bếp Nhà Bao Tiểu Thư - Cơm & Bánh Tằm Bì | `bep-nha-bao-tieu-thu-com-banh-tam-bi-43-dao-cam-moc` | ✅ accept | new | 1 | 0 | street · geocoder 10.7427110,106.6715970 | Đường Đào Cam Mộc, Khu phố 39, Phường Chánh Hưng, Thành phố Hồ Chí Minh, 73023, Việt Nam | — |
| Bánh Canh Hẹ Chả Cá Phú Yên - Út Quyên | `banh-canh-he-cha-ca-phu-yen-ut-quyen-437-tran-xuan-soan` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7517580,106.7082850 | Bánh Canh Hẹ Chả Cá Phú Yên Út Quyên, 437, Trần Xuân Soạn, Khu phố 2, Phường Tân Hưng, Thà | — |
| Hẹ Quán | `he-quan-113-cao-thang` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7930960,106.6820390 | 113, Cao Thắng, Khu phố 22, Phường Phú Nhuận, Thành phố Hồ Chí Minh, 72221, Việt Nam | — |
| Bánh canh hẹ Cô Thủy | `banh-canh-he-co-thuy-7-chung-cu-a2` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Bánh canh hẹ - Bún chả cá - Ẩm Thực PHÚ YÊN | `banh-canh-he-bun-cha-ca-am-thuc-phu-yen-111-diep-minh-chau` | ✅ accept | new | 1 | 0 | street · geocoder 10.7966200,106.6328970 | Diệp Minh Châu, Khu phố 46, Phường Tân Sơn Nhì, Thành phố Hồ Chí Minh, 72008, Việt Nam | — |
| Bánh mì xíu mại 79 Đà Lạt - Thành Thái | `banh-mi-xiu-mai-79-da-lat-thanh-thai-3-71-10-thanh-thai` | ✅ accept | new | 1 | 0 | street · geocoder 10.7725980,106.6650940 | Thành Thái, Khu phố 1, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | shares an identical street-level point with A Chảnh (food) — location approximate (house number not mapped) |
| Bánh mì xíu mại chấm Đà Lạt KL | `banh-mi-xiu-mai-cham-da-lat-kl-525-hem-525-su-van-hanh` | ✅ accept | new | 1 | 0 | street · geocoder 10.7742100,106.6674920 | Hẻm 525 Sư Vạn Hạnh, Khu phố 19, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam | — |
| Bánh mì xíu mại cô Phương | `banh-mi-xiu-mai-co-phuong-137-trang-tu` | ❌ reject | none | 1 | 0 | street · geocoder 10.7513930,106.6535630 | Trang Tử, Khu phố 23, Phường Chợ Lớn, Thành phố Hồ Chí Minh, 72723, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 11 than Quận 6 — exact location unconfirmed |
| Tiệm bánh mì xíu mại trứng muối cô Lành | `tiem-banh-mi-xiu-mai-trung-muoi-co-lanh-6-ho-xuan-huong` | ❌ reject | none | 1 | 0 | street · geocoder 10.7765300,106.6875400 | Hồ Xuân Hương, Khu phố 1, Phường Xuân Hòa, Thành phố Hồ Chí Minh, 72421, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 3 than Bình Thạnh — exact location unconfirmed |
| Bánh mì xíu mại Đà Lạt ngon Bình Thạnh | `banh-mi-xiu-mai-da-lat-ngon-binh-thanh-07-hoang-hoa-tham` | ❌ reject | none | 1 | 0 | street · geocoder 10.8060360,106.6905690 | Hoàng Hoa Thám, Khu phố 10, Phường Gia Định, Thành phố Hồ Chí Minh, 72330, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Bình Thạnh — exact location unconfirmed |
| Quán bánh mướt Nghệ An - Tuấn Hoa | `quan-banh-muot-nghe-an-tuan-hoa-201-30-nguyen-xi` | ✅ accept | new | 1 | 0 | street · geocoder 10.8214470,106.7037110 | Nguyễn Xí, Khu phố 31, Phường Bình Lợi Trung, Thành phố Hồ Chí Minh, 72329, Việt Nam | — |
| Bánh Mướt Nghệ An Kiên Loan | `banh-muot-nghe-an-kien-loan-75-5-nguyen-tu-gian` | ✅ accept | new | 1 | 0 | street · geocoder 10.8326450,106.6386460 | Nguyễn Tư Giản, Khu phố 17, Phường An Hội Tây, Thành phố Hồ Chí Minh, 71427, Việt Nam | — |
| Hoài - Bánh Mướt Xáo Lòng Nghệ An | `hoai-banh-muot-xao-long-nghe-an-48-11-truong-phuoc-phan` | ✅ accept | new | 1 | 0 | street · geocoder 10.7728650,106.6141070 | Trương Phước Phan, Khu phố 9, Phường Bình Trị Đông, Thành phố Hồ Chí Minh, 72031, Việt Nam | — |
| Đồng Mọ 37 - Cháo Lươn & Bánh Mướt | `dong-mo-37-chao-luon-banh-muot-144-25-pham-van-han` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Bánh Mì Chảo Anh Mập | `banh-mi-chao-anh-map-93-mac-thi-buoi` | ✅ accept | new | 1 | 0 | street · geocoder 10.7755180,106.7049270 | Mạc Thị Bưởi, Khu phố 9, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | — |
| Điểm Tâm 134 | `diem-tam-134-144-ky-con` | ✅ accept | new | 1 | 0 | street · geocoder 10.7682670,106.6974360 | Ký Con, Khu phố 15, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Bò Kho Ti Ti | `bo-kho-ti-ti-353-37-pham-ngu-lao` | ✅ accept | new | 1 | 0 | street · geocoder 10.7695220,106.6954460 | Phạm Ngũ Lão, Khu phố 3, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Bò Kho Ông Bà Già | `bo-kho-ong-ba-gia-84-34-bui-vien` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7674170,106.6930310 | LaCa Hostel, 84/34, Hẻm 84 Bùi Viện, Khu phố 12, Phường Bến Thành, Thành phố Hồ Chí Minh,  | — |
| Hủ Tiếu Mì Bò Viên, Bò Kho 158 Nguyễn Công Trứ | `hu-tieu-mi-bo-vien-bo-kho-158-nguyen-cong-tru-158-nguyen-cong-tru` | ✅ accept | new | 1 | 0 | street · geocoder 10.7686190,106.7013430 | Nguyễn Công Trứ, Khu phố 17, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Quán mì cá - bò kho Nguyễn Tiểu La | `quan-mi-ca-bo-kho-nguyen-tieu-la-272-42-nguyen-tieu-la` | ✅ accept | new | 1 | 0 | street · geocoder 10.7640460,106.6662440 | Nguyễn Tiểu La, Khu phố 24, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | — |
| Quán Hủ Tiếu Bò Kho Trần Nhân Tôn | `quan-hu-tieu-bo-kho-tran-nhan-ton-162-tran-nhan-ton` | ❌ reject | none | 1 | 0 | street · geocoder 10.7600780,106.6753000 | Trần Nhân Tôn, Khu phố 23, Phường An Đông, Thành phố Hồ Chí Minh, 72721, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed |
| Hủ Tiếu Mì Sườn Kho Ngô Quyền | `hu-tieu-mi-suon-kho-ngo-quyen-192-ngo-quyen` | ❌ reject | none | 1 | 0 | street · geocoder 10.7611260,106.6651480 | Ngô Quyền, Khu phố 18, Phường Diên Hồng, Thành phố Hồ Chí Minh, 72521, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 5 than Quận 10 — exact location unconfirmed |
| Bò Kho Gánh Sài Gòn | `bo-kho-ganh-sai-gon-029-lo-h` | ❌ reject | none | 1 | 0 | street · geocoder 10.7540650,106.6287120 | Lô H-I Cư xá Phú Lâm B, Khu phố 12, Phường Phú Lâm, Thành phố Hồ Chí Minh, 73123, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 6 than Quận 10 — exact location unconfirmed |
| Quán Chú Dũng - Hủ Tiếu Bò Kho | `quan-chu-dung-hu-tieu-bo-kho-428-8a-nguyen-chi-thanh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bò kho VPhat Ngô Quyền | `bo-kho-vphat-ngo-quyen-270-ngo-quyen` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bò kho Dì Út Ấn Độ | `bo-kho-di-ut-an-do-5-194-vo-van-tan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Chị Lệ - Bún Bò, Mì Quảng & Bò Kho | `chi-le-bun-bo-mi-quang-bo-kho-108-rach-bung-binh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Út Nhung - Phở & Bò Kho | `ut-nhung-pho-bo-kho-109-7-nguyen-thien-thuat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Phở Lòng Bò - Bò Kho Dũng | `pho-long-bo-bo-kho-dung-251-5-nguyen-thien-thuat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Phở & Bò Kho - Nam Kỳ Khởi Nghĩa | `pho-bo-kho-nam-ky-khoi-nghia-384-22-nam-ky-khoi-nghia` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Lado - Bò Kho & Cơm Gà Da Giòn | `lado-bo-kho-com-ga-da-gion-030-lo-g-chung-cu-nguyen-thien-thuat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bò Kho 28 | `bo-kho-28-28-nguyen-thuong-hien` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Lẩu Bò Kho Campuchia - Vườn Chuối | `lau-bo-kho-campuchia-vuon-chuoi-128-vuon-chuoi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Thanh Tâm Ký - Bò Kho & Hủ Tiếu Mì | `thanh-tam-ky-bo-kho-hu-tieu-mi-51-tran-huu-trang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Phụng Ký Mì Gia 224 - Huỳnh Văn Bánh | `phung-ky-mi-gia-224-huynh-van-banh-224-huynh-van-banh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Phở 86 - Phở Bò & Bò Kho | `pho-86-pho-bo-bo-kho-5-thich-quang-duc` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Mộc Quán - Bò Kho & Bún Mọc | `moc-quan-bo-kho-bun-moc-18-ho-bieu-chanh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Mì Quảng & Bò Kho 67 - Đặng Văn Ngữ | `mi-quang-bo-kho-67-dang-van-ngu-67-dang-van-ngu` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Hủ Tíu Bò Kho | `hu-tiu-bo-kho-525-2-huynh-van-banh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Hủ Tiếu Bò Viên Phước Ký | `hu-tieu-bo-vien-phuoc-ky-91-10-9-nguyen-trong-tuyen` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bún Bò Huế Sông Hương | Bún Bò Ngon Phú Nhuận | `bun-bo-hue-song-huong-bun-bo-ngon-phu-nhuan-225-nguyen-trong-tuyen` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Bún Bò Cao | `quan-bun-bo-cao-203-huynh-van-banh` | ❌ reject | none | 1 | 0 | — | — | possible duplicate of existing establishment com-tam-suon-cheo-203-huynh-van-banh (Cơm tấm Sườn Chéo, 203 Huỳnh Văn Bánh, Phú Nhuận, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct |
| Hủ Tiếu Bò Viên A Kẽm | `hu-tieu-bo-vien-a-kem-474b-huynh-van-banh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bún Bò & Bò Kho Cô Sen | `bun-bo-bo-kho-co-sen-204-22-bui-thi-xuan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bò Bít Tết Phố Bò Kho | `bo-bit-tet-pho-bo-kho-83-bau-cat-2` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Phở Bò Kho Đức Anh Hà Nội | `pho-bo-kho-duc-anh-ha-noi-11-truong-son` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bún Bò & Bò Kho Đồng Đen | `bun-bo-bo-kho-dong-den-31-dong-den` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cá lóc nướng Tư Mâp | `ca-loc-nuong-tu-map-33-hem-440-thong-nhat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Trung Cá Lóc Nướng | `trung-ca-loc-nuong-44-tan-ky-tan-quy` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cá Lóc Nướng 467 | `ca-loc-nuong-467-8-le-dai-hanh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Tài Mập Cá lóc nướng | `quan-tai-map-ca-loc-nuong-15-nguyen-van-khoi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cá Lóc Nướng Tây Nam | `ca-loc-nuong-tay-nam-3-71-4-thanh-thai` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cháo lươn Trí Nhân | `chao-luon-tri-nhan-73-nguyen-minh-hoang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cháo lươn xứ nghệ - Quán Hảo Râu | `chao-luon-xu-nghe-quan-hao-rau-214-man-thien` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cháo Lươn Linh Đan | `chao-luon-linh-dan-257-nguyen-van-tang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cây Sung Quán | `cay-sung-quan-16-thong-nhat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Lươn Xứ Nghệ - Thương Thương | `luon-xu-nghe-thuong-thuong-121-d-bau-cat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Ruộng Quán - Lươn đồng Xứ Nghệ | `ruong-quan-luon-dong-xu-nghe-3-5-duong-duc-hien` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Lươn cay Thắng Trọc | `luon-cay-thang-troc-27-nguyen-van-mai` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Đặc Sản Lươn Xứ Nghệ - Cô Hà | `quan-dac-san-luon-xu-nghe-co-ha-215-hung-vuong` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Củ Nghệ Quán | `cu-nghe-quan-730-7-d-le-duc-tho` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gà nướng cơm lam Sài Gòn | `ga-nuong-com-lam-sai-gon-234-55-61-le-duc-tho` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gà Kung Fu | `ga-kung-fu-117-5-33-tran-van-khe` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gà Nướng Bảo Linh Sài Gòn | `ga-nuong-bao-linh-sai-gon-1091-hau-giang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gà nướng, cơm lam - Tây Nguyên | `ga-nuong-com-lam-tay-nguyen-133-nguyen-sy-sach` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gà Baby | `ga-baby-139-19-dang-van-bi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cá Trích Phú Quốc HCM | `goi-ca-trich-phu-quoc-hcm-139-10b-phan-dang-luu` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cá trích Phú Quốc | `goi-ca-trich-phu-quoc-79-35-1-le-hoang-phai` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cá trích Ka Tê | `goi-ca-trich-ka-te-93-so-4` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Gỏi Cá Anh Khôi Sài Gòn | `quan-goi-ca-anh-khoi-sai-gon-178-2-so-8` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cá Trích Phú Quốc (Quán Quí Quí) | `goi-ca-trich-phu-quoc-quan-qui-qui-20-24-bo-bao-1` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cá trích Trinh Đặng | `goi-ca-trich-trinh-dang-36-tay-thanh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Minh | `goi-cuon-minh-84-32-bui-vien` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Liên | `goi-cuon-lien-78-nguyen-cong-tru` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Bà DZú | `goi-cuon-ba-dzu-26-26-do-quang-dau` | ❌ reject | none | 1 | 0 | — | — | possible duplicate of existing establishment bun-dau-mam-tom-quan-no-26-24-24-do-quang-dau (Bún Đậu Mắm Tôm Quán No, 26/24/24 Đỗ Quang Đẩu, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct |
| Gỏi cuốn bếp Bà Nga | `goi-cuon-bep-ba-nga-63-4-pasteur` | ❌ reject | none | 1 | 0 | — | — | possible duplicate of existing establishment pho-minh-63-6-pasteur (Phở Minh, 63/6 Pasteur, Quận 1, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct |
| Quán chay Thiên Trúc | `quan-chay-thien-truc-140a-binh-thoi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Ẩm Thực Chay Huệ Phát | `am-thuc-chay-hue-phat-330-lanh-binh-thang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Tôm Nhảy LLQ | `goi-cuon-tom-nhay-llq-424-lac-long-quan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Cô Loan | `goi-cuon-co-loan-57-3-doi-cung` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cô Tuyết - Hủ tiếu & Gỏi cuốn chay | `co-tuyet-hu-tieu-goi-cuon-chay-333a-han-hai-nguyen` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Cô Huệ - Hòa Bình | `goi-cuon-co-hue-hoa-binh-94-6-hoa-binh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Chay The Rice | `quan-chay-the-rice-44k-nguyen-thi-dang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Thèm bún mắm gỏi cuốn | `them-bun-mam-goi-cuon-25-phan-van-hon` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Bác Ba | `goi-cuon-bac-ba-43-tan-thoi-nhat-1` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Tí Nị | `goi-cuon-ti-ni-79-3k-to-5-kp3` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bếp Cuốn Sài Gòn | `bep-cuon-sai-gon-76-vo-van-tan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Lê Văn Sỹ | `goi-cuon-le-van-sy-359-le-van-sy` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Mạ Tôi | `goi-cuon-ma-toi-221-19-vo-van-tan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn 1102 Trường Sa | `goi-cuon-1102-truong-sa-1102-truong-sa` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Bếp Nhà | `goi-cuon-bep-nha-258-tran-van-dang` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn cơm bò cá viên 2 Chị Em | `goi-cuon-com-bo-ca-vien-2-chi-em-1013-hoang-sa` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Nga - Bánh Xèo, Gỏi Cuốn & Bánh Khọt | `quan-nga-banh-xeo-goi-cuon-banh-khot-251-nguyen-thien-thuat` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cá Trích Cuốn - Cô Tư Đặc Sản Phú Quốc | `goi-ca-trich-cuon-co-tu-dac-san-phu-quoc-236-238-ton-dan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bánh Xèo Rau Rừng Phố Thành | `banh-xeo-rau-rung-pho-thanh-97-duong-41` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Nem Nướng Nha Trang Cô Điệp Khánh Hội | `nem-nuong-nha-trang-co-diep-khanh-hoi-216-khanh-hoi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Nhà Hàng Chay Phúc Tâm | `nha-hang-chay-phuc-tam-12-chung-c1-tan-vinh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn & Bánh Mì Hấp 85 | `goi-cuon-banh-mi-hap-85-85-au-duong-lan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn 240 | `goi-cuon-240-240-11-duong-ba-trac` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Thiên Ân - Gỏi Cuốn & Bò Bía | `thien-an-goi-cuon-bo-bia-5-3a-pham-hung` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Kim Nga - Bò Lá Lốp & Mỡ Chài | `kim-nga-bo-la-lop-mo-chai-708-hung-phu` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bún Riêu Cô Tư | `bun-rieu-co-tu-254-au-duong-lan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Chay Dì Bảy Lộ Đỏ | `quan-chay-di-bay-lo-do-3a-bui-minh-truc` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Chị Linh | `goi-cuon-chi-linh-22-nguyen-che-nghia` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Long Hoàng Ký | `goi-cuon-long-hoang-ky-416-nguyen-xi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn 35 Nguyễn Công Trứ | `goi-cuon-35-nguyen-cong-tru-35-nguyen-cong-tru` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Nhi | `goi-cuon-nhi-137-quoc-lo-13` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Chị Thư | `goi-cuon-chi-thu-183-1-no-trang-long` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Tôm Thịt | `goi-cuon-tom-thit-2-ho-xuan-huong` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Cô Chi | `goi-cuon-co-chi-148-le-quang-dinh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Ăn Vặt Bò Bía Hai Ngàn | `an-vat-bo-bia-hai-ngan-1414-6-le-duc-tho` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Cơm Tấm Cali - Phạm Ngũ Lão | `com-tam-cali-pham-ngu-lao-278-pham-ngu-lao` | ❌ reject | none | 1 | 0 | — | — | possible duplicate of existing establishment com-tam-cali-go-vap-278-pham-ngu-lao (Cơm Tấm Cali Gò Vấp, 278 Phạm Ngũ Lão, Gò Vấp, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct |
| Hủ Tíu Chay Cây Đề Quang Trung | `hu-tiu-chay-cay-de-quang-trung-449-quang-trung` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn 351 | `goi-cuon-351-351-cay-tram` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bún Thịt Nướng, Gỏi Cuốn, Bì Cuốn | `bun-thit-nuong-goi-cuon-bi-cuon-91-nguyen-van-nghi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Chị Liên | `goi-cuon-chi-lien-67-bui-quang-la` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bánh Xèo - Bánh Khọt - Gỏi Cuốn Ỷ Lan 88 | `banh-xeo-banh-khot-goi-cuon-y-lan-88-88-y-lan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Bánh xèo, gỏi cuốn Khuông Việt | `banh-xeo-goi-cuon-khuong-viet-91-khuong-viet` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Hủ tiếu chay Cây Đề | `hu-tieu-chay-cay-de-01-diep-minh-chau` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Hồng | `quan-hong-89-duong-khue` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Bibo | `quan-bibo-34-nguyen-thai-hoc` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Ăn Miền Trung Kim Thoa | `quan-an-mien-trung-kim-thoa-58a-duong-36` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Thanh Thảo 147 | `goi-cuon-thanh-thao-147-147-hiep-binh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Cô Liễu | `goi-cuon-co-lieu-16-duong-so-8` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn Nguyễn Hữu Huân | `goi-cuon-nguyen-huu-huan-32-chu-manh-trinh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Thanh Tâm | `goi-cuon-thanh-tam-247-106-6-lac-long-quan` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi Cuốn Kim Ngân | `goi-cuon-kim-ngan-31-1b-so-9` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Gỏi cuốn - Bún bò | `goi-cuon-bun-bo-19-truong-van-ngu` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán ăn Bình Định | `quan-an-binh-dinh-140-linh-dong` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Tiệm Cafe - Chè - Kem Bơ Nhà Cam | `tiem-cafe-che-kem-bo-nha-cam-33-quang-trung` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Kem Bơ Nàng Zoe | `kem-bo-nang-zoe-92a-truong-sa` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Kem Bơ Sầu Riêng Bí Đỏ Thỏ Ngọc Xinh Xinh | `kem-bo-sau-rieng-bi-do-tho-ngoc-xinh-xinh-56-nguyen-duc-canh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Tiệm Bơ | `tiem-bo-124-13-nguyen-dinh-chieu` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Kem Bơ Sầu Riêng | `kem-bo-sau-rieng-5-duong-so-10` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Sáu Tỷ – Cá ngừ xứ Nẫu | `quan-sau-ty-ca-ngu-xu-nau-129-19-binh-quoi` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán Xứ Nẫu 78 | `quan-xu-nau-78-117-tay-thanh` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: no result |
| Quán A7 Lẩu Gà Lá É Phú Yên | `quan-a7-lau-ga-la-e-phu-yen-14-7-ky-dong` | ❌ reject | none | 1 | 0 | — | — | possible duplicate of existing establishment bun-oc-thanh-hai-14-12-ky-dong (Bún ốc Thanh Hải, 14/12 Kỳ Đồng, Quận 3, TP. Hồ Chí Minh) — use the same name/address to merge, or set confirmDistinct |

Dry run only — nothing was written. Re-run with `--apply` to import the accepted records.
