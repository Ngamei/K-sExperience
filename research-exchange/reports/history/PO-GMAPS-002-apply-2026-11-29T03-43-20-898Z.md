# Intake PO-GMAPS-002 — applied

- Experience: food · kind: venues · agent: product-owner · researched 2026-11-29
- Method: Google Maps research for the 24 dishes that had a photo but no HCMC venue, done by a browser agent for the Product Owner (Google Maps search → venue → Share link). Only rows the agent marked source-listed (dish in the business name or a Maps menu highlight) are imported; review-only/candidate rows are not. Claude Code resolved every share link (name + exact pin from the place URL) and took the house number + street from the Google Maps address. Ratings, review counts, phone numbers, hours, websites and prices were not imported (D79).
- Result: **92 accepted, 0 rejected, 1 warnings** (2026-11-29T03:43:20.897Z)

## Warnings

- pins reused from the dry run of 2026-11-29T03:43:12.122Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Phở Gà Hà Nội | `pho-ga-ha-noi-120-bau-cat-1` | ✅ accept | new | 1 | 0 | exact · supplied 10.7932939,106.6451160 | https://www.google.com/maps/place/Ph%E1%BB%9F+G%C3%A0+H%C3%A0+N%E1%BB%99i/@10.7747993,106. | — |
| Phở Gà Ta Số 1 Hoàn Kiếm Hà Nội | Phở Ngon Hà Huy Giáp Quận 12 | `pho-ga-ta-so-1-hoan-kiem-ha-noi-pho-ngon-ha-huy-giap-quan-12-53-ha-huy-giap` | ✅ accept | new | 1 | 0 | exact · supplied 10.8716944,106.6767500 | https://www.google.com/maps/place/Ph%E1%BB%9F+G%C3%A0+Ta+S%E1%BB%91+1+Ho%C3%A0n+Ki%E1%BA%B | — |
| Phở gà Hà Nội - Hoàng | `pho-ga-ha-noi-hoang-81-tran-minh-quyen` | ✅ accept | new | 1 | 0 | exact · supplied 10.7706199,106.6744579 | https://www.google.com/maps/place/Ph%E1%BB%9F+g%C3%A0+H%C3%A0+N%E1%BB%99i+-+Ho%C3%A0ng/@10 | — |
| PHỞ GÀ PHỐ CỔ HÀ NỘI | `pho-ga-pho-co-ha-noi-120-pham-van-bach` | ✅ accept | new | 1 | 0 | exact · supplied 10.8212343,106.6390662 | https://www.google.com/maps/place/PH%E1%BB%9E+G%C3%80+PH%E1%BB%90+C%E1%BB%94+H%C3%80+N%E1% | — |
| Phở Gà Hà Nội - T3 Thảo Điền | `pho-ga-ha-noi-t3-thao-dien-40-2-d10` | ✅ accept | new | 1 | 0 | exact · supplied 10.8038140,106.7411910 | https://www.google.com/maps/place/Ph%E1%BB%9F+G%C3%A0+H%C3%A0+N%E1%BB%99i+-+T3+Th%E1%BA%A3 | — |
| Bếp Kinh Kỳ - Phở Gà Bún Thang Hà Nội | `bep-kinh-ky-pho-ga-bun-thang-ha-noi-63-5-pasteur` | ✅ accept | new | 1 | 0 | exact · supplied 10.7747993,106.7003324 | https://www.google.com/maps/place/B%E1%BA%BFp+Kinh+K%E1%BB%B3+-+Ph%E1%BB%9F+G%C3%A0+B%C3%B | similar to existing pho-minh-63-6-pasteur — confirmed distinct by researcher |
| Phở Gà Dung Hà Nội | Phở Gà Ngon Tân Bình | `pho-ga-dung-ha-noi-pho-ga-ngon-tan-binh-04-cuu-long` | ✅ accept | new | 1 | 0 | exact · supplied 10.8094121,106.6651109 | https://www.google.com/maps/place/Ph%E1%BB%9F+G%C3%A0+Dung+H%C3%A0+N%E1%BB%99i+%7C+Ph%E1%B | — |
| Phở Kê - Phở Gà Hà Nội Quận 1 | `pho-ke-pho-ga-ha-noi-quan-1-102-30-cong-quynh` | ✅ accept | new | 1 | 0 | exact · supplied 10.7648759,106.6912229 | https://www.google.com/maps/place/Ph%E1%BB%9F+K%C3%AA+-+Ph%E1%BB%9F+G%C3%A0+H%C3%A0+N%E1%B | similar to existing bun-dau-mam-tom-co-khan-102-26-cong-quynh — confirmed distinct by researcher |
| Quán Phở Gà Hà Nội - Đức Hiền | `quan-pho-ga-ha-noi-duc-hien-2-thich-minh-nguyet` | ✅ accept | new | 1 | 0 | exact · supplied 10.8061720,106.6670090 | https://www.google.com/maps/place/Qu%C3%A1n+Ph%E1%BB%9F+G%C3%A0+H%C3%A0+N%E1%BB%99i+-+%C4% | — |
| Phở gà Hà Nội 35K - Thảo Điền | `pho-ga-ha-noi-35k-thao-dien-1-duong-so-49b` | ✅ accept | new | 1 | 0 | exact · supplied 10.8021566,106.7282079 | https://www.google.com/maps/place/Ph%E1%BB%9F+g%C3%A0+H%C3%A0+N%E1%BB%99i+35K+-+Th%E1%BA%A | — |
| Phở Kê - Phở Gà Hà Nội CN An Phú | `pho-ke-pho-ga-ha-noi-cn-an-phu-100-so-51` | ✅ accept | new | 1 | 0 | exact · supplied 10.7844252,106.7471602 | https://www.google.com/maps/place/Ph%E1%BB%9F+K%C3%AA+-+Ph%E1%BB%9F+G%C3%A0+H%C3%A0+N%E1%B | — |
| Chả Cá Lã Vọng | `cha-ca-la-vong-7-ho-xuan-huong` | ✅ accept | new | 1 | 0 | exact · supplied 10.7778434,106.6890299 | https://www.google.com/maps/place/Ch%E1%BA%A3+C%C3%A1+L%C3%A3+V%E1%BB%8Dng/@15.8245933,100 | — |
| Lã Vọng Quán - Tinh Hoa Chả Cá Hà Thành | `la-vong-quan-tinh-hoa-cha-ca-ha-thanh-240-pham-van-dong` | ✅ accept | new | 1 | 0 | exact · supplied 10.8280133,106.7220569 | https://www.google.com/maps/place/L%C3%A3+V%E1%BB%8Dng+Qu%C3%A1n+-+Tinh+Hoa+Ch%E1%BA%A3+C% | — |
| Chả Cá Lã Vọng | `cha-ca-la-vong-131-pham-thai-buong` | ✅ accept | new | 1 | 0 | exact · supplied 10.7271565,106.7067004 | https://www.google.com/maps/place/Ch%E1%BA%A3+C%C3%A1+L%C3%A3+V%E1%BB%8Dng/@15.8245933,100 | — |
| Nón Quê - Bún Đậu & Bún Chả Hà Nội - Chả Cá Lã Vọng| Món Bắc Ngon | `non-que-bun-dau-bun-cha-ha-noi-cha-ca-la-vong-mon-bac-ngon-3-nguyen-son` | ✅ accept | new | 1 | 0 | exact · supplied 10.7807259,106.6336408 | https://www.google.com/maps/place/N%C3%B3n+Qu%C3%AA+-+B%C3%BAn+%C4%90%E1%BA%ADu+%26+B%C3%B | — |
| Vua Chả Cá - Số 42-44-46 Trần Hưng Đạo, Q.1, TP. HCM | `vua-cha-ca-so-42-44-46-tran-hung-dao-q-1-tp-hcm-42-tran-hung-dao` | ✅ accept | new | 1 | 0 | exact · supplied 10.7667391,106.6940213 | https://www.google.com/maps/place/Vua+Ch%E1%BA%A3+C%C3%A1+-+S%E1%BB%91+42-44-46+Tr%E1%BA%A | — |
| Chả Cá Hà Nội Phố | `cha-ca-ha-noi-pho-33-so-10` | ✅ accept | new | 1 | 0 | exact · supplied 10.7290037,106.7251042 | https://www.google.com/maps/place/Cha%CC%89+Ca%CC%81+Ha%CC%80+N%C3%B4%CC%A3i+Ph%C3%B4%CC%8 | — |
| Chả cá Lã Vọng Cô Xuyến | `cha-ca-la-vong-co-xuyen-549-85-nguyen-dinh-chieu` | ✅ accept | new | 1 | 0 | exact · supplied 10.7671573,106.6818367 | https://www.google.com/maps/place/Ch%E1%BA%A3+c%C3%A1+L%C3%A3+V%E1%BB%8Dng+C%C3%B4+Xuy%E1% | — |
| Ô Mai (Xí Muội) Gia Lợi - Ô mai Hà Nội | `o-mai-xi-muoi-gia-loi-o-mai-ha-noi-950-61-nguyen-kiem` | ✅ accept | new | 1 | 0 | exact · supplied 10.8243803,106.6803822 | https://www.google.com/maps/place/%C3%94+Mai+(X%C3%AD+Mu%E1%BB%99i)+Gia+L%E1%BB%A3i+-+%C3% | — |
| Ô mai (xí muội) Hồng Lam Lê Văn Sỹ | `o-mai-xi-muoi-hong-lam-le-van-sy-393-le-van-sy` | ✅ accept | new | 1 | 0 | exact · supplied 10.7974815,106.6637858 | https://www.google.com/maps/place/%C3%94+mai+(x%C3%AD+mu%E1%BB%99i)+H%E1%BB%93ng+Lam+L%C3% | — |
| Ô mai Hồng Lam 21 Quang Trung - Gò Vấp HCM | `o-mai-hong-lam-21-quang-trung-go-vap-hcm-21-quang-trung` | ✅ accept | new | 1 | 0 | exact · supplied 10.8268358,106.6785443 | https://www.google.com/maps/place/%C3%94+mai+H%E1%BB%93ng+Lam+21+Quang+Trung+-+G%C3%B2+V%E | — |
| Ô mai (xí muội) Hồng Lam | `o-mai-xi-muoi-hong-lam-286-hai-ba-trung` | ✅ accept | new | 1 | 0 | exact · supplied 10.7891460,106.6906647 | https://www.google.com/maps/place/%C3%94+mai+(x%C3%AD+mu%E1%BB%99i)+H%E1%BB%93ng+Lam/@10.7 | — |
| Xôi Khúc Hà Nội | `xoi-khuc-ha-noi-42-hem-94-luu-chi-hieu` | ✅ accept | new | 1 | 0 | exact · supplied 10.8117824,106.6251942 | https://www.google.com/maps/place/X%C3%B4i+Kh%C3%BAc+H%C3%A0+N%E1%BB%99i/@15.8598905,100.9 | — |
| Xôi khúc bắc cô Lợi | `xoi-khuc-bac-co-loi-56-so-23` | ✅ accept | new | 1 | 0 | exact · supplied 10.7439997,106.7102182 | https://www.google.com/maps/place/X%C3%B4i+kh%C3%BAc+b%E1%BA%AFc+c%C3%B4+L%E1%BB%A3i/@10.8 | — |
| Bánh đậu xanh rồng vàng Hưng Long chi nhánh HCM | `banh-dau-xanh-rong-vang-hung-long-chi-nhanh-hcm-156-thich-quang-duc` | ✅ accept | new | 1 | 0 | exact · supplied 10.8076764,106.6796578 | https://www.google.com/maps/place/B%C3%A1nh+%C4%91%E1%BA%ADu+xanh+r%E1%BB%93ng+v%C3%A0ng+H | — |
| Bánh đậu xanh Nguyên Hương | `banh-dau-xanh-nguyen-huong-152a-nguyen-van-troi` | ✅ accept | new | 1 | 0 | exact · supplied 10.7988998,106.6703272 | https://www.google.com/maps/place/B%C3%A1nh+%C4%91%E1%BA%ADu+xanh+Nguy%C3%AAn+H%C6%B0%C6%A | — |
| Trâu Heo Gác Bếp Tây Bắc | `trau-heo-gac-bep-tay-bac-94b-bach-dang` | ✅ accept | new | 1 | 0 | exact · supplied 10.8157231,106.6693517 | https://www.google.com/maps/place/Tr%C3%A2u+Heo+G%C3%A1c+B%E1%BA%BFp+T%C3%A2y+B%E1%BA%AFc/ | — |
| MẨY TÂY BẮC - Trâu gác bếp, heo gác bếp, chẩm chéo, rượu Hoẵng, rượu | `may-tay-bac-trau-gac-bep-heo-gac-bep-cham-cheo-ruou-hoang-ruou-103-tan-vinh` | ✅ accept | new | 1 | 0 | exact · supplied 10.7598033,106.6999052 | https://www.google.com/maps/place/M%E1%BA%A8Y+T%C3%82Y+B%E1%BA%AEC+-+Tr%C3%A2u+g%C3%A1c+b% | — |
| Thịt trâu gác bếp Hùng Bò | `thit-trau-gac-bep-hung-bo-26-bia-truyen-thong` | ✅ accept | new | 1 | 0 | exact · supplied 10.7579269,106.5971229 | https://www.google.com/maps/place/Th%E1%BB%8Bt+tr%C3%A2u+g%C3%A1c+b%E1%BA%BFp+H%C3%B9ng+B% | — |
| THỊT TRÂU GÁC BẾP | `thit-trau-gac-bep-54d-le-thi-trung` | ✅ accept | new | 1 | 0 | exact · supplied 10.9601786,106.7326305 | https://www.google.com/maps/place/TH%E1%BB%8AT+TR%C3%82U+G%C3%81C+B%E1%BA%BEP/@10.8343762, | — |
| THỊT TRÂU GÁC BẾP - ĐẶC SẢN TÂY BẮC | `thit-trau-gac-bep-dac-san-tay-bac-198-5-duong-30-thang-4` | ✅ accept | new | 1 | 0 | exact · supplied 10.9717035,106.6708546 | https://www.google.com/maps/place/TH%E1%BB%8AT+TR%C3%82U+G%C3%81C+B%E1%BA%BEP+-+%C4%90%E1% | — |
| Thịt Trâu Gác Bếp | `thit-trau-gac-bep-7-nguyen-tu-gian` | ✅ accept | new | 1 | 0 | exact · supplied 10.8343762,106.6352635 | https://www.google.com/maps/place/Th%E1%BB%8Bt+Tr%C3%A2u+G%C3%A1c+B%E1%BA%BFp/@10.8651085, | — |
| Bánh chưng cô Mai | `banh-chung-co-mai-300-3-nguyen-thai-son` | ✅ accept | new | 1 | 0 | exact · supplied 10.8220848,106.6852005 | https://www.google.com/maps/place/B%C3%A1nh+ch%C6%B0ng+c%C3%B4+Mai/@10.7775559,106.6115392 | — |
| Bánh chưng, Bánh giò TRƯỜNG ANH | `banh-chung-banh-gio-truong-anh-394-nguyen-tri-phuong` | ✅ accept | new | 1 | 0 | exact · supplied 10.8849030,106.7576071 | https://www.google.com/maps/place/B%C3%A1nh+ch%C6%B0ng,+B%C3%A1nh+gi%C3%B2+TR%C6%AF%E1%BB% | — |
| Bánh Chưng Nguyễn Gia _ Sỉ Lẻ Bánh Chưng HCM | `banh-chung-nguyen-gia-si-le-banh-chung-hcm-108-22-cong-hoa` | ✅ accept | new | 1 | 0 | exact · supplied 10.8021823,106.6582309 | https://www.google.com/maps/place/B%C3%A1nh+Ch%C6%B0ng+Nguy%E1%BB%85n+Gia+_+S%E1%BB%89+L%E | — |
| BÁNH CHƯNG BẮC | `banh-chung-bac-300-27-phu-loi` | ✅ accept | new | 1 | 0 | exact · supplied 10.9822567,106.6777108 | https://www.google.com/maps/place/B%C3%81NH+CH%C6%AFNG+B%E1%BA%AEC/@10.8021823,106.5140353 | — |
| Bánh Chưng Gia Truyền Yên Phượng | `banh-chung-gia-truyen-yen-phuong-49-db-8` | ✅ accept | new | 1 | 0 | exact · supplied 11.1411923,106.6087203 | https://www.google.com/maps/place/B%C3%A1nh+Ch%C6%B0ng+Gia+Truy%E1%BB%81n+Y%C3%AAn+Ph%C6%B | — |
| Bánh Chưng Đất Tổ - CN Sài Gòn | `banh-chung-dat-to-cn-sai-gon-4s-riverside-garden` | ✅ accept | new | 1 | 0 | exact · supplied 10.8221329,106.7178768 | https://www.google.com/maps/place/B%C3%A1nh+Ch%C6%B0ng+%C4%90%E1%BA%A5t+T%E1%BB%95+-+CN+S% | — |
| Bánh chưng bánh tét Hai Lực | `banh-chung-banh-tet-hai-luc-75-13-duong-dinh-hoi` | ✅ accept | new | 1 | 0 | exact · supplied 10.8196602,106.7773615 | https://www.google.com/maps/place/B%C3%A1nh+ch%C6%B0ng+b%C3%A1nh+t%C3%A9t+Hai+L%E1%BB%B1c/ | — |
| BÁNH CHƯNG BẮC | `banh-chung-bac-54-nguyen-thi-trang` | ✅ accept | new | 1 | 0 | exact · supplied 10.8739818,106.6396164 | https://www.google.com/maps/place/B%C3%81NH+CH%C6%AFNG+B%E1%BA%AEC/@10.800635,106.6636614, | — |
| Bánh Chưng-Bánh Tét gốc Huế.Heo Quay | `banh-chung-banh-tet-goc-hue-heo-quay-45-25-so-3` | ✅ accept | new | 1 | 0 | exact · supplied 10.8006350,106.8078570 | https://www.google.com/maps/place/B%C3%A1nh+Ch%C6%B0ng-B%C3%A1nh+T%C3%A9t+g%E1%BB%91c+Hu%E | — |
| Kẹo Cu Đơ | Bánh Cu Đơ Hà Tĩnh | `keo-cu-do-banh-cu-do-ha-tinh-294-59-duong-so-8` | ✅ accept | new | 1 | 0 | exact · supplied 10.8465103,106.6597892 | https://www.google.com/maps/place/K%E1%BA%B9o+Cu+%C4%90%C6%A1+%7C+B%C3%A1nh+Cu+%C4%90%C6%A | — |
| Kẹo cu đơ Hà Tĩnh | `keo-cu-do-ha-tinh-163-2-5-dang-van-bi` | ✅ accept | new | 1 | 0 | exact · supplied 10.8454230,106.7614007 | https://www.google.com/maps/place/K%E1%BA%B9o+cu+%C4%91%C6%A1+H%C3%A0+T%C4%A9nh/@10.777555 | similar to existing banh-xeo-binh-minh-163-22-dang-van-bi — confirmed distinct by researcher |
| Kẹo Cu Đơ Hà Tĩnh Tại TP. HCM | `keo-cu-do-ha-tinh-tai-tp-hcm-160-9-hem-514-le-duc-tho` | ✅ accept | new | 1 | 0 | exact · supplied 10.8433820,106.6750488 | https://www.google.com/maps/place/K%E1%BA%B9o+Cu+%C4%90%C6%A1+H%C3%A0+T%C4%A9nh+T%E1%BA%A1 | — |
| Chương Quán - Bánh Bột Lọc Huế | `chuong-quan-banh-bot-loc-hue-386-doan-van-bo` | ✅ accept | new | 1 | 0 | exact · supplied 10.7609271,106.7077515 | https://www.google.com/maps/place/Ch%C6%B0%C6%A1ng+Qu%C3%A1n+-+B%C3%A1nh+B%E1%BB%99t+L%E1% | — |
| Bánh Bột Lọc Huế O Sang - Phú Nhuận | `banh-bot-loc-hue-o-sang-phu-nhuan-32a-do-tan-phong` | ✅ accept | new | 1 | 0 | exact · supplied 10.8004608,106.6775636 | https://www.google.com/maps/place/B%C3%A1nh+B%E1%BB%99t+L%E1%BB%8Dc+Hu%E1%BA%BF+O+Sang+-+P | — |
| Bánh canh cá lóc, bánh bột lọc Huế, Mì quảng | `banh-canh-ca-loc-banh-bot-loc-hue-mi-quang-154-3-ho-ba-kien` | ✅ accept | new | 1 | 0 | exact · supplied 10.7830427,106.6667706 | https://www.google.com/maps/place/B%C3%A1nh+canh+c%C3%A1+l%C3%B3c,+b%C3%A1nh+b%E1%BB%99t+l | — |
| bánh bột lọc Huế củ chi | `banh-bot-loc-hue-cu-chi-699-tinh-lo-15` | ✅ accept | new | 1 | 0 | exact · supplied 10.9752313,106.5830041 | https://www.google.com/maps/place/b%C3%A1nh+b%E1%BB%99t+l%E1%BB%8Dc+Hu%E1%BA%BF+c%E1%BB%A7 | — |
| Bánh Bột Lọc Huế | `banh-bot-loc-hue-467-le-dai-hanh` | ✅ accept | new | 1 | 0 | exact · supplied 10.7682803,106.6524221 | https://www.google.com/maps/place/B%C3%A1nh+B%E1%BB%99t+L%E1%BB%8Dc+Hu%E1%BA%BF/@10.818349 | — |
| Bánh bột lọc Huế | `banh-bot-loc-hue-60-dong-lan-10` | ✅ accept | new | 1 | 0 | exact · supplied 10.8421087,106.6091133 | https://www.google.com/maps/place/B%C3%A1nh+b%E1%BB%99t+l%E1%BB%8Dc+Hu%E1%BA%BF/@10.793842 | — |
| Bánh bột lọc Huế - Lê Thúc Hoạch | `banh-bot-loc-hue-le-thuc-hoach-127-2-76-le-thuc-hoach` | ✅ accept | new | 1 | 0 | exact · supplied 10.7878458,106.6188805 | https://www.google.com/maps/place/B%C3%A1nh+b%E1%BB%99t+l%E1%BB%8Dc+Hu%E1%BA%BF+-+L%C3%AA+ | — |
| Bánh Bột Lọc Huế - Bếp Pé La | `banh-bot-loc-hue-bep-pe-la-124-34-11-to-20-kp2` | ✅ accept | new | 1 | 0 | exact · supplied 10.8591647,106.6266623 | https://www.google.com/maps/place/B%C3%A1nh+B%E1%BB%99t+L%E1%BB%8Dc+Hu%E1%BA%BF+-+B%E1%BA% | — |
| Cô Ba Ân - Cao lầu Hội An | `co-ba-an-cao-lau-hoi-an-387-12-cach-mang-thang-tam` | ✅ accept | new | 1 | 0 | exact · supplied 10.7804001,106.6761571 | https://www.google.com/maps/place/C%C3%B4+Ba+%C3%82n+-+Cao+l%E1%BA%A7u+H%E1%BB%99i+An/@10. | — |
| Mì Quảng Cao Lầu Hội An | `mi-quang-cao-lau-hoi-an-331-tan-son-nhi` | ✅ accept | new | 1 | 0 | exact · supplied 10.7962297,106.6303853 | https://www.google.com/maps/place/M%C3%AC+Qu%E1%BA%A3ng+Cao+L%E1%BA%A7u+H%E1%BB%99i+An/@10 | — |
| Mì Quảng, Cao Lầu Gánh Hội An | `mi-quang-cao-lau-ganh-hoi-an-11-1b-to-ky` | ✅ accept | new | 1 | 0 | exact · supplied 10.8824564,106.6081101 | https://www.google.com/maps/place/M%C3%AC+Qu%E1%BA%A3ng,+Cao+L%E1%BA%A7u+G%C3%A1nh+H%E1%BB | — |
| Mì Quảng - Cao Lầu phố Hội An | `mi-quang-cao-lau-pho-hoi-an-229-duong-so-3` | ✅ accept | new | 1 | 0 | exact · supplied 10.8150310,106.5941430 | https://www.google.com/maps/place/M%C3%AC+Qu%E1%BA%A3ng+-+Cao+L%E1%BA%A7u+ph%E1%BB%91+H%E1 | — |
| Giao - Cao Lầu | `giao-cao-lau-738-18a-truong-sa` | ✅ accept | new | 1 | 0 | exact · supplied 10.7890114,106.6806446 | https://www.google.com/maps/place/Giao+-+Cao+L%E1%BA%A7u/@10.7991351,106.5861827,13z/data= | — |
| Quán cao lầu Hội An | `quan-cao-lau-hoi-an-7c-vo-oanh` | ✅ accept | new | 1 | 0 | exact · supplied 10.8032984,106.7192403 | https://www.google.com/maps/place/Qu%C3%A1n+cao+l%E1%BA%A7u+H%E1%BB%99i+An/@10.7804001,106 | — |
| Quán bánh hỏi cháo lòng Bình Định Trúc Ly | `quan-banh-hoi-chao-long-binh-dinh-truc-ly-96-42-dang-thuy-tram` | ✅ accept | new | 1 | 0 | exact · supplied 10.8295918,106.7040752 | https://www.google.com/maps/place/Qu%C3%A1n+b%C3%A1nh+h%E1%BB%8Fi+ch%C3%A1o+l%C3%B2ng+B%C3 | — |
| Cháo Lòng, Bánh Hỏi Lòng Heo Cô Thu | `chao-long-banh-hoi-long-heo-co-thu-56-4-duong-so-147` | ✅ accept | new | 1 | 0 | exact · supplied 10.8314363,106.7709985 | https://www.google.com/maps/place/Ch%C3%A1o+L%C3%B2ng,+B%C3%A1nh+H%E1%BB%8Fi+L%C3%B2ng+Heo | — |
| Bánh Hỏi - Cháo Lòng Bình Định | `banh-hoi-chao-long-binh-dinh-252a-thong-nhat` | ✅ accept | new | 1 | 0 | exact · supplied 10.3556978,107.0885096 | https://www.google.com/maps/place/B%C3%A1nh+H%E1%BB%8Fi+-+Ch%C3%A1o+L%C3%B2ng+B%C3%ACnh+%C | — |
| Cháo lòng bánh hỏi Kỳ Duyên (Bình Định) | `chao-long-banh-hoi-ky-duyen-binh-dinh-80-3a-nguyen-thi-nho` | ✅ accept | new | 1 | 0 | exact · supplied 10.7753726,106.6522265 | https://www.google.com/maps/place/Ch%C3%A1o+l%C3%B2ng+b%C3%A1nh+h%E1%BB%8Fi+K%E1%BB%B3+Duy | — |
| Quán Cô Minh – Bánh Hỏi Cháo Lòng Bình Định | `quan-co-minh-banh-hoi-chao-long-binh-dinh-1147-pham-van-bach` | ✅ accept | new | 1 | 0 | exact · supplied 10.8372457,106.6446094 | https://www.google.com/maps/place/Qu%C3%A1n+C%C3%B4+Minh+%E2%80%93+B%C3%A1nh+H%E1%BB%8Fi+C | — |
| Bánh hỏi, cháo lòng Bình Định | `banh-hoi-chao-long-binh-dinh-68-d-le-loi` | ✅ accept | new | 1 | 0 | exact · supplied 10.8203011,106.6865252 | https://www.google.com/maps/place/B%C3%A1nh+h%E1%BB%8Fi,+ch%C3%A1o+l%C3%B2ng+B%C3%ACnh+%C4 | — |
| Bánh Hỏi Cháo Lòng - Má Thuỷ Quy Nhơn | `banh-hoi-chao-long-ma-thuy-quy-nhon-998-pham-van-dong` | ✅ accept | new | 1 | 0 | exact · supplied 10.8369733,106.7326170 | https://www.google.com/maps/place/B%C3%A1nh+H%E1%BB%8Fi+Ch%C3%A1o+L%C3%B2ng+-+M%C3%A1+Thu% | — |
| Bánh hỏi cháo lòng Bình Định | `banh-hoi-chao-long-binh-dinh-435f-pham-van-dong` | ✅ accept | new | 1 | 0 | exact · supplied 10.8217410,106.6971863 | https://www.google.com/maps/place/B%C3%A1nh+h%E1%BB%8Fi+ch%C3%A1o+l%C3%B2ng+B%C3%ACnh+%C4% | — |
| Chè Sâm bổ lượng 399 | `che-sam-bo-luong-399-399-14-nguyen-dinh-chieu` | ✅ accept | new | 1 | 0 | exact · supplied 10.7709283,106.6836512 | https://www.google.com/maps/place/Ch%C3%A8+S%C3%A2m+b%E1%BB%95+l%C6%B0%E1%BB%A3ng+399/@10. | — |
| Sâm bổ lượng A Má hẻm 62 | `sam-bo-luong-a-ma-hem-62-62-ly-chinh-thang` | ✅ accept | new | 1 | 0 | exact · supplied 10.7902130,106.6861977 | https://www.google.com/maps/place/S%C3%A2m+b%E1%BB%95+l%C6%B0%E1%BB%A3ng+A+M%C3%A1+h%E1%BA | — |
| Sâm Bổ Lượng Cô Giang | `sam-bo-luong-co-giang-85-co-giang` | ✅ accept | new | 1 | 0 | exact · supplied 10.7634709,106.6955980 | https://www.google.com/maps/place/S%C3%A2m+B%E1%BB%95+L%C6%B0%E1%BB%A3ng+C%C3%B4+Giang/@10 | — |
| Chè Sâm Bổ Lượng Nguyễn Sơn | `che-sam-bo-luong-nguyen-son-264-nguyen-son` | ✅ accept | new | 1 | 0 | exact · supplied 10.7832379,106.6256159 | https://www.google.com/maps/place/Ch%C3%A8+S%C3%A2m+B%E1%BB%95+L%C6%B0%E1%BB%A3ng+Nguy%E1% | — |
| Chè sâm bổ lượng số 1 Lê thạch q4 | `che-sam-bo-luong-so-1-le-thach-q4-1-le-thach` | ✅ accept | new | 1 | 0 | exact · supplied 10.7642500,106.7056377 | https://www.google.com/maps/place/Ch%C3%A8+s%C3%A2m+b%E1%BB%95+l%C6%B0%E1%BB%A3ng+s%E1%BB% | — |
| Quyên - chè thập cẩm và sâm bổ lượng | `quyen-che-thap-cam-va-sam-bo-luong-168-25-duong` | ✅ accept | new | 1 | 0 | exact · supplied 10.7638890,106.6887111 | https://www.google.com/maps/place/Quy%C3%AAn+-+ch%C3%A8+th%E1%BA%ADp+c%E1%BA%A9m+v%C3%A0+s | — |
| Chè Sâm Bổ Lượng - Cẩm Nguyên | `che-sam-bo-luong-cam-nguyen-385-tung-thien-vuong` | ✅ accept | new | 1 | 0 | exact · supplied 10.7454519,106.6584819 | https://www.google.com/maps/place/Ch%C3%A8+S%C3%A2m+B%E1%BB%95+L%C6%B0%E1%BB%A3ng+-+C%E1%B | — |
| Trác Ký Sâm Bổ Lượng | `trac-ky-sam-bo-luong-131-pho-co-dieu` | ✅ accept | new | 1 | 0 | exact · supplied 10.7602201,106.6567982 | https://www.google.com/maps/place/Tr%C3%A1c+K%C3%BD+S%C3%A2m+B%E1%BB%95+L%C6%B0%E1%BB%A3ng | — |
| Chè: sâm bổ lượng, trôi nước.... | `che-sam-bo-luong-troi-nuoc-38-10-hem-40-nguyen-gian-thanh` | ✅ accept | new | 1 | 0 | exact · supplied 10.7808998,106.6669917 | https://www.google.com/maps/place/Ch%C3%A8:+s%C3%A2m+b%E1%BB%95+l%C6%B0%E1%BB%A3ng,+tr%C3% | — |
| Cửa Hàng Nem Lai Vung Út Thẳng | `cua-hang-nem-lai-vung-ut-thang-424-ba-hat` | ✅ accept | new | 1 | 0 | exact · supplied 10.7655675,106.6665498 | https://www.google.com/maps/place/C%E1%BB%ADa+H%C3%A0ng+Nem+Lai+Vung+%C3%9At+Th%E1%BA%B3ng | — |
| Bánh Pía Sóc Trăng - Vietnam Snacks & Souvenirs - Hương Việt | `banh-pia-soc-trang-vietnam-snacks-souvenirs-huong-viet-95-nguyen-thai-binh` | ✅ accept | new | 1 | 0 | exact · supplied 10.7689761,106.6995778 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng+-+Vietnam+Snacks+ | — |
| Bánh Pía Sóc Trăng Tân Bình - Hương Việt | `banh-pia-soc-trang-tan-binh-huong-viet-236-nguyen-hong-dao` | ✅ accept | new | 1 | 0 | exact · supplied 10.7908026,106.6411052 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng+T%C3%A2n+B%C3%ACn | — |
| Bánh Pía Sóc Trăng | `banh-pia-soc-trang-156-thich-quang-duc` | ✅ accept | new | 1 | 0 | exact · supplied 10.8076728,106.6796661 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng/@10.7861909,106.6 | — |
| Bánh Pía Sóc Trăng - Hương Việt Mart Phan Huy Ích | `banh-pia-soc-trang-huong-viet-mart-phan-huy-ich-63-phan-huy-ich` | ✅ accept | new | 1 | 0 | exact · supplied 10.8273728,106.6317783 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng+-+H%C6%B0%C6%A1ng | — |
| Bánh Pía Sóc Trăng | `banh-pia-soc-trang-5-bach-dang` | ✅ accept | new | 1 | 0 | exact · supplied 10.8148651,106.6702466 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng/@10.7908026,106.6 | — |
| Bánh Pía Sóc Trăng | `banh-pia-soc-trang-528-luy-ban-bich` | ✅ accept | new | 1 | 0 | exact · supplied 10.7816023,106.6361144 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng/@10.8148651,106.6 | — |
| Bánh Pía Sóc Trăng - Hải Sơn | `banh-pia-soc-trang-hai-son-209-nguyen-thi-nho` | ✅ accept | new | 1 | 0 | exact · supplied 10.7561849,106.6509671 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng+-+H%E1%BA%A3i+S%C | — |
| Quán Bánh Pía Sóc Trăng | `quan-banh-pia-soc-trang-186e-phan-van-tri` | ✅ accept | new | 1 | 0 | exact · supplied 10.8101645,106.6958866 | https://www.google.com/maps/place/Qu%C3%A1n+B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng/@10.810 | — |
| Tiệm Bánh Pía Sóc Trăng | `tiem-banh-pia-soc-trang-57-13-d17` | ✅ accept | new | 1 | 0 | exact · supplied 10.9012687,106.7855754 | https://www.google.com/maps/place/Ti%E1%BB%87m+B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng/@10. | — |
| Bánh Pía Sóc Trăng | `banh-pia-soc-trang-36a-duong-100` | ✅ accept | new | 1 | 0 | exact · supplied 10.8635020,106.8007578 | https://www.google.com/maps/place/B%C3%A1nh+P%C3%ADa+S%C3%B3c+Tr%C4%83ng/@10.8101645,106.6 | — |
| Kẹo Dừa Bến Tre Bà Hai Tỏ (cửa hàng đại diện) | `keo-dua-ben-tre-ba-hai-to-cua-hang-dai-dien-7-nguyen-thi-tan` | ✅ accept | new | 1 | 0 | exact · supplied 10.7484950,106.6851300 | https://www.google.com/maps/place/K%E1%BA%B9o+D%E1%BB%ABa+B%E1%BA%BFn+Tre+B%C3%A0+Hai+T%E1 | — |
| Kẹo Dừa Bến Tre Sài Gòn | `keo-dua-ben-tre-sai-gon-93-nguyen-thai-binh` | ✅ accept | new | 1 | 0 | exact · supplied 10.7689800,106.6996579 | https://www.google.com/maps/place/K%E1%BA%B9o+D%E1%BB%ABa+B%E1%BA%BFn+Tre+S%C3%A0i+G%C3%B2 | — |
| Bánh Da Lợn Út Vân | `banh-da-lon-ut-van-29-so-4` | ✅ accept | new | 1 | 0 | exact · supplied 10.8473271,106.6580166 | https://www.google.com/maps/place/B%C3%A1nh+Da+L%E1%BB%A3n+%C3%9At+V%C3%A2n/@10.7655545,10 | — |
| Quán A Muỗi - Bánh Su Bánh Da Lợn | `quan-a-muoi-banh-su-banh-da-lon-287-72-nguyen-dinh-chieu` | ✅ accept | new | 1 | 0 | exact · supplied 10.7731069,106.6851590 | https://www.google.com/maps/place/Qu%C3%A1n+A+Mu%E1%BB%97i+-+B%C3%A1nh+Su+B%C3%A1nh+Da+L%E | similar to existing bun-rieu-cua-oc-co-thuy-287-66-nguyen-dinh-chieu — confirmed distinct by researcher |
| Bánh Da Lợn Bé Lan | `banh-da-lon-be-lan-341-99c-lac-long-quan` | ✅ accept | new | 1 | 0 | exact · supplied 10.7699601,106.6393625 | https://www.google.com/maps/place/B%C3%A1nh+Da+L%E1%BB%A3n+B%C3%A9+Lan/@10.7655545,106.566 | — |
| Bánh Da Lợn - Quán Ăn Dì Mười | `banh-da-lon-quan-an-di-muoi-49-nguyen-cuu-van` | ✅ accept | new | 1 | 0 | exact · supplied 10.7953435,106.7080373 | https://www.google.com/maps/place/B%C3%A1nh+Da+L%E1%BB%A3n+-+Qu%C3%A1n+%C4%82n+D%C3%AC+M%C | — |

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
✓ 531 restaurants, 536 dish links, 60 dishes covered, 28 dishes with ≥5 venues
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
