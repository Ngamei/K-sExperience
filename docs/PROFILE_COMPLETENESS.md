# Business profile completeness

Generated 2026-12-02 by `npm run data:profile-completeness` from the canonical data. Do not edit by hand. Machine-readable: `docs/profile-completeness.json`.

**Targets** are the PO's proposed launch quality standard (2026-11-28) — target coverage, not measured coverage. **Current** is measured from the records; a field counts only if the record carries it. Real records only (no samples). ✅ meets target · 🟡 at least half way · 🔴 below half.

**1117 real establishments** (Food 1042 · Coffee 9 · Bars 30 · Spa 6 · Sport 14). **Launch-ready profiles: 0** (every field with a target ≥ 70 % present). Median days since last check: 3; checked in the last 90 days: 100 %.

## Overall vs launch standard

| Field | Target | Current | Count | |
| --- | --- | --- | --- | --- |
| Business name & category | 100 % | 100 % | 1117/1117 | ✅ |
| Verified address | 100 % | 99.7 % | 1114/1117 | 🟡 |
| Validated location | 100 % | 27.9 % | 312/1117 | 🔴 |
| Operating status | 90 % | 26.9 % | 301/1117 | 🔴 |
| Phone or contact channel | 85 % | 1.6 % | 18/1117 | 🔴 |
| Opening hours | 80 % | 26.1 % | 292/1117 | 🔴 |
| Menu or service list | 80 % | 0 % | 0/1117 | 🔴 |
| Published prices | 70 % | 3.5 % | 39/1117 | 🔴 |
| Actual business photography | 50 % | 0.1 % | 1/1117 | 🔴 |
| ↳ of which phone number | — | 1.6 % | 18/1117 | |
| Source freshness (≤ 90 days) | — | 100 % | 1117/1117 | |

## By research area

Areas follow the PO's research split. An establishment is counted in the first area whose rule matches (polygon areas first, then the former district named in the address).

| Area | Owner | Profiles | Launch-ready | Name | Address | Pin | Status | Contact | Hours | Menu | Prices | Photo | Phone | ≤ 90 d |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Thảo Điền & An Phú | ChatGPT | 126 | 0 | 100 % | 100 % | 27.8 % | 0 % | 0 % | 0 % | 0 % | 9.5 % | 0 % | 0 % | 100 % |
| Sala & Thủ Thiêm | ChatGPT | 4 | 0 | 100 % | 100 % | 50 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| Q7 & Phú Mỹ Hưng | ChatGPT | 61 | 0 | 100 % | 100 % | 27.9 % | 21.3 % | 0 % | 21.3 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| Q1 & Q3 | Claude Code | 232 | 0 | 100 % | 100 % | 25.9 % | 39.7 % | 6.5 % | 37.1 % | 0 % | 9.9 % | 0.4 % | 6.5 % | 100 % |
| Phú Nhuận & Bình Thạnh | Claude Code | 83 | 0 | 100 % | 100 % | 8.4 % | 34.9 % | 3.6 % | 32.5 % | 0 % | 4.8 % | 0 % | 3.6 % | 100 % |
| Other districts | unassigned | 437 | 0 | 100 % | 100 % | 12.6 % | 37.5 % | 0 % | 37.5 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| District not in address | unassigned | 174 | 0 | 100 % | 98.3 % | 78.2 % | 1.7 % | 0 % | 1.1 % | 0 % | 0 % | 0 % | 0 % | 100 % |

Columns: Name = Business name & category (target 100 %) · Address = Verified address (target 100 %) · Pin = Validated location (target 100 %) · Status = Operating status (target 90 %) · Contact = Phone or contact channel (target 85 %) · Hours = Opening hours (target 80 %) · Menu = Menu or service list (target 80 %) · Prices = Published prices (target 70 %) · Photo = Actual business photography (target 50 %).

## By experience

| Experience | Profiles | Launch-ready | Name | Address | Pin | Status | Contact | Hours | Menu | Prices | Photo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| food | 1042 | 0 | 100 % | 99.7 % | 27.6 % | 28.7 % | 1.7 % | 28 % | 0 % | 3.7 % | 0.1 % |
| coffee | 9 | 0 | 100 % | 100 % | 33.3 % | 11.1 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| bars | 30 | 0 | 100 % | 100 % | 46.7 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| spa | 6 | 0 | 100 % | 100 % | 0 % | 16.7 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| beauty | 14 | 0 | 100 % | 100 % | 14.3 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| shopping | 9 | 0 | 100 % | 100 % | 33.3 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| sport | 7 | 0 | 100 % | 100 % | 28.6 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |

## Definitions

- **nameCategory** — name and venueType present
- **address** — street address (contains a house number or street) and ≥ 1 cited source
- **location** — pin precision exact or building (street-level pins are approximate)
- **status** — closure recorded, or checked ≤ 365 days ago AND the record carries a live operating signal (opening hours, contact channel or delivery link) — a listicle mention alone does not confirm the business is operating
- **contact** — phone, website, social page or a delivery/booking link
- **phone** — phone number recorded (contact.phone)
- **hours** — opening hours recorded
- **menu** — a menu/service list: ≥ 1 link evidenced by an official menu, delivery listing or menu photo, or ≥ 5 real dish/item links (one listicle dish mention is not a menu)
- **prices** — ≥ 1 real dish/item link with a published price
- **photo** — ≥ 1 real photo of the business (data/venue-photos.json), not an illustration
- **fresh90** — last checked ≤ 90 days ago

## Enrichment worklist (top 15 per area)

Existing profiles first (PO: enrich before adding). Ordered by number of linked dishes/items, then most missing fields. Full lists in the JSON.

### Thảo Điền & An Phú — ChatGPT (126 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Mộc Gia - Bún Đậu, Bún Riêu & Bún Chả Hà Nội (`moc-gia-bun-dau-bun-rieu-bun-cha-ha-noi-27-nguyen-quy-duc`) | food | 4 | location, status, contact, hours, menu, prices |
| Mai Coffee & Restaurant - Lê Văn Miến (`mai-coffee-restaurant-le-van-mien-18-le-van-mien`) | food | 3 | location, status, contact, hours, menu, prices |
| Phở SOL - Thảo Điền (`pho-sol-thao-dien-37-xuan-thuy`) | food | 3 | location, status, contact, hours, menu, prices |
| Ẩm Thực Quê Nhà - Thảo Điền (`am-thuc-que-nha-thao-dien-169-nguyen-van-huong`) | food | 3 | status, contact, hours, menu, prices |
| KIỐT Thảo Điền - Bún Chả & Bánh Cuốn Chấm (`kiot-thao-dien-bun-cha-banh-cuon-cham-39-nguyen-duy-hieu`) | food | 3 | status, contact, hours, menu |
| 82 Xuân Thủy - Cơm Tấm & Bún Thịt Nướng (`82-xuan-thuy-com-tam-bun-thit-nuong-82-xuan-thuy`) | food | 2 | location, status, contact, hours, menu, prices |
| Bang Bang Pickleball Club (`bang-bang-pickleball-club`) | sport | 2 | location, status, contact, hours, menu, prices |
| Kim Kê Phở - Phở Gà, Phở Trộn, Bún Thang - Trần Ngọc Diện (`kim-ke-pho-pho-ga-pho-tron-bun-thang-tran-ngoc-dien-19-tran-ngoc-dien`) | food | 2 | location, status, contact, hours, menu, prices |
| Madame Lam (`madame-lam-10-tran-ngoc-dien`) | food | 2 | location, status, contact, hours, menu, prices |
| Maria Nail House (`maria-nail-house-9c-thao-dien`) | beauty | 2 | location, status, contact, hours, menu, prices |
| Phở & Cơm Tấm 36 (`pho-com-tam-36-36-quoc-huong`) | food | 2 | location, status, contact, hours, menu, prices |
| Phở Số 1 Bắc Hải Hà Nội - Quốc Hương (`pho-so-1-bac-hai-ha-noi-quoc-huong-33-quoc-huong`) | food | 2 | location, status, contact, hours, menu, prices |
| Bánh Mì - Chè Lúa Mía - Nguyễn Văn Hưởng (`banh-mi-che-lua-mia-nguyen-van-huong-248b-nguyen-van-huong`) | food | 2 | location, status, contact, hours, menu |
| Bánh Mì Sài Gòn - Thảo Điền (`banh-mi-sai-gon-thao-dien-30-duong-so-10`) | food | 2 | location, status, contact, hours, menu |
| Căn Tin Gấu - Ngô Quang Huy (`can-tin-gau-ngo-quang-huy-44-ngo-quang-huy`) | food | 2 | location, status, contact, hours, menu |

### Sala & Thủ Thiêm — ChatGPT (4 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Pasteur Street Craft Beer – Metropole (`pasteur-street-craft-beer-metropole-20-nguyen-thien-thanh`) | food | 1 | location, status, contact, hours, menu, prices |
| Pasteur Street Craft Beer – Metropole (`pasteur-street-craft-beer-metropole-20-nguyen-thien-thanh`) | bars | 1 | location, status, contact, hours, menu, prices |
| Pasteur Street Craft Beer – Sala (`pasteur-street-craft-beer-sala-74-nguyen-co-thach`) | food | 1 | status, contact, hours, menu, prices |
| Pasteur Street Craft Beer – Sala (`pasteur-street-craft-beer-sala-74-nguyen-co-thach`) | bars | 1 | status, contact, hours, menu, prices |

### Q7 & Phú Mỹ Hưng — ChatGPT (61 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Nail Room - Mit's House (`nail-room-mit-s-house-539b-nguyen-thi-thap`) | beauty | 3 | location, status, contact, hours, menu, prices |
| Bún Chả Thăng Long (`bun-cha-thang-long-52-duong-so-10`) | food | 2 | contact, menu, prices |
| Anh Tuấn - Bún Chả Cá Đà Nẵng (`anh-tuan-bun-cha-ca-da-nang-793-57-tran-xuan-soan`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Canh Bến Có - Nguyễn Hữu Thọ (`banh-canh-ben-co-nguyen-huu-tho-87-nguyen-huu-tho`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Canh Cua 56 (`banh-canh-cua-56-56c-duong-so-25`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Đa Cua Lão Ngư (`banh-da-cua-lao-ngu-105-duong-so-53`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Tét Trà Cuôn - Lê Văn Lương (`banh-tet-tra-cuon-le-van-luong-78-le-van-luong`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún Cá & Canh Cá Quỳnh Côi - Cô Dịu Quận 7 - Đường 79 (`bun-ca-canh-ca-quynh-coi-co-diu-quan-7-duong-79-82-duong-79`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún chả Hà Nội xưa (`bun-cha-ha-noi-xua-144-duong-so-79`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún thang Linh Trang Anh (`bun-thang-linh-trang-anh-185-duong-so-79`) | food | 1 | location, status, contact, hours, menu, prices |
| Cơm tấm Minh Long (`com-tam-minh-long-607-nguyen-thi-thap`) | food | 1 | location, status, contact, hours, menu, prices |
| Đặc Sản Nha Trang Liên Hoa - Bún Cá & Bún Sứa (`dac-san-nha-trang-lien-hoa-bun-ca-bun-sua-236-23-nguyen-van-linh`) | food | 1 | location, status, contact, hours, menu, prices |
| Dahlia Nail Studio (`dahlia-nail-studio-65-ha-huy-tap`) | beauty | 1 | location, status, contact, hours, menu, prices |
| Fumee Nail Beauty (`fumee-nail-beauty-143a-duong-79`) | beauty | 1 | location, status, contact, hours, menu, prices |
| Hủ Tiếu Tài Anh (`hu-tieu-tai-anh-494-nguyen-thi-thap`) | food | 1 | location, status, contact, hours, menu, prices |

### Q1 & Q3 — Claude Code (232 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Le Spa des Artistes by L'Apothiquaire (Hôtel des Arts Saigon) (`le-spa-des-artistes`) | spa | 4 | location, status, contact, hours, menu, prices |
| Góc Huế – Kỳ Đồng (`goc-hue-ky-dong-41-ky-dong`) | food | 3 | location, status, contact, hours, menu, prices |
| Gym One Pickleball (`gym-one-pickleball-le-quy-don`) | sport | 3 | location, status, contact, hours, menu, prices |
| La Maison de L'Apothiquaire (`la-maison-de-lapothiquaire-truong-dinh`) | spa | 3 | location, status, contact, hours, menu, prices |
| Bánh Bèo Huế O Trinh (`banh-beo-hue-o-trinh-126-bui-thi-xuan`) | food | 2 | location, status, contact, hours, menu, prices |
| Bún riêu cua ốc Cô Thủy (`bun-rieu-cua-oc-co-thuy-287-66-nguyen-dinh-chieu`) | food | 2 | location, status, contact, hours, menu, prices |
| Góc Huế – Nguyễn Thái Bình (`goc-hue-nguyen-thai-binh-155-nguyen-thai-binh`) | food | 2 | location, status, contact, hours, menu, prices |
| Okkio Caffe (Lê Lợi) (`okkio-caffe-le-loi`) | food | 2 | status, contact, hours, menu, prices |
| Okkio Caffe (Lê Lợi) (`okkio-caffe-le-loi`) | coffee | 2 | status, contact, hours, menu, prices |
| Phở Minh (`pho-minh-63-6-pasteur`) | food | 2 | location, menu |
| 7 Bridges – Đông Du (`7-bridges-dong-du-38-dong-du`) | food | 1 | location, status, contact, hours, menu, prices |
| 7 Bridges – Little Japan (`7-bridges-little-japan-15b-12-le-thanh-ton`) | food | 1 | location, status, contact, hours, menu, prices |
| An Miên Spa (`an-mien-spa-dinh-tien-hoang`) | spa | 1 | location, status, contact, hours, menu, prices |
| Anh Lâm - Bánh Chuối Nướng (`anh-lam-banh-chuoi-nuong-45-ly-tu-trong`) | food | 1 | location, status, contact, hours, menu, prices |
| Bà Bà - Bún Bò Nam Bộ & Bún Bò Xào - Nguyễn Thái Bình (`ba-ba-bun-bo-nam-bo-bun-bo-xao-nguyen-thai-binh-76-nguyen-thai-binh`) | food | 1 | location, status, contact, hours, menu, prices |

### Phú Nhuận & Bình Thạnh — Claude Code (83 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Cơm chay An Nhiên (`com-chay-an-nhien-673-xo-viet-nghe-tinh`) | food | 2 | location, status, contact, hours, menu, prices |
| Bánh Canh Cua Bà Dạng (`banh-canh-cua-ba-dang-135-dang-van-ngu`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Canh Cua Bột Gạo - Súp Cua Chị Liên (`banh-canh-cua-bot-gao-sup-cua-chi-lien-332-38-phan-van-tri`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Chuối Nướng Bà Năm (`banh-chuoi-nuong-ba-nam-482-51-43-le-quang-dinh`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Flan Bình Thuận (`banh-flan-binh-thuan-2-vu-huy-tan`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Mì Chay Lạc Việt - Quốc Lộ 13 (`banh-mi-chay-lac-viet-quoc-lo-13-154-quoc-lo-13`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Mì Trứng Non Gà Xé - Đặng Văn Ngữ (`banh-mi-trung-non-ga-xe-dang-van-ngu-18-dang-van-ngu`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Tráng Cuốn Thịt Heo A Vũ (`banh-trang-cuon-thit-heo-a-vu-117-115g-nguyen-huu-canh`) | food | 1 | location, status, contact, hours, menu, prices |
| Bò Kho Cô Ba - Bánh Mì & Hủ Tiếu Bò Kho (`bo-kho-co-ba-banh-mi-hu-tieu-bo-kho-451-18-xo-viet-nghe-tinh`) | food | 1 | location, status, contact, hours, menu, prices |
| Bò Kho Cu Pin - Bánh Mì, Hủ Tiếu Bò Kho (`bo-kho-cu-pin-banh-mi-hu-tieu-bo-kho-451-20-xo-viet-nghe-tinh`) | food | 1 | location, status, contact, hours, menu, prices |
| Bột Chiên 51 (`bot-chien-51-51-nguyen-van-lac`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún Bò Huế Sông Hương | Bún Bò Ngon Phú Nhuận (`bun-bo-hue-song-huong-bun-bo-ngon-phu-nhuan-225-nguyen-trong-tuyen`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún Cá & Bún Sứa Nha Trang (`bun-ca-bun-sua-nha-trang-54-binh-loi`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún Cá Cay Hải Phòng - Hiềng Hiềng - Đường Số 1 (`bun-ca-cay-hai-phong-hieng-hieng-duong-so-1-135-duong-so-1`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún Nước Lèo Sóc Trăng – Lê Quang Định (`bun-nuoc-leo-soc-trang-le-quang-dinh-401-le-quang-dinh`) | food | 1 | location, status, contact, hours, menu, prices |
