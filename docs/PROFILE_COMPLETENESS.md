# Business profile completeness

Generated 2026-12-01 by `npm run data:profile-completeness` from the canonical data. Do not edit by hand. Machine-readable: `docs/profile-completeness.json`.

**Targets** are the PO's proposed launch quality standard (2026-11-28) — target coverage, not measured coverage. **Current** is measured from the records; a field counts only if the record carries it. Real records only (no samples). ✅ meets target · 🟡 at least half way · 🔴 below half.

**859 real establishments** (Food 793 · Coffee 9 · Bars 30 · Spa 6 · Sport 8). **Launch-ready profiles: 0** (every field with a target ≥ 70 % present). Median days since last check: 3; checked in the last 90 days: 100 %.

## Overall vs launch standard

| Field | Target | Current | Count | |
| --- | --- | --- | --- | --- |
| Business name & category | 100 % | 100 % | 859/859 | ✅ |
| Verified address | 100 % | 99.7 % | 856/859 | 🟡 |
| Validated location | 100 % | 28.4 % | 244/859 | 🔴 |
| Operating status | 90 % | 29.6 % | 254/859 | 🔴 |
| Phone or contact channel | 85 % | 2.1 % | 18/859 | 🔴 |
| Opening hours | 80 % | 28.6 % | 246/859 | 🔴 |
| Menu or service list | 80 % | 0 % | 0/859 | 🔴 |
| Published prices | 70 % | 3.1 % | 27/859 | 🔴 |
| Actual business photography | 50 % | 0.1 % | 1/859 | 🔴 |
| ↳ of which phone number | — | 2.1 % | 18/859 | |
| Source freshness (≤ 90 days) | — | 100 % | 859/859 | |

## By research area

Areas follow the PO's research split. An establishment is counted in the first area whose rule matches (polygon areas first, then the former district named in the address).

| Area | Owner | Profiles | Launch-ready | Name | Address | Pin | Status | Contact | Hours | Menu | Prices | Photo | Phone | ≤ 90 d |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Thảo Điền & An Phú | ChatGPT | 14 | 0 | 100 % | 100 % | 35.7 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| Sala & Thủ Thiêm | ChatGPT | 2 | 0 | 100 % | 100 % | 50 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| Q7 & Phú Mỹ Hưng | ChatGPT | 52 | 0 | 100 % | 100 % | 30.8 % | 23.1 % | 0 % | 23.1 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| Q1 & Q3 | Claude Code | 195 | 0 | 100 % | 100 % | 23.6 % | 43.1 % | 7.7 % | 40.5 % | 0 % | 11.8 % | 0.5 % | 7.7 % | 100 % |
| Phú Nhuận & Bình Thạnh | Claude Code | 72 | 0 | 100 % | 100 % | 6.9 % | 33.3 % | 4.2 % | 30.6 % | 0 % | 5.6 % | 0 % | 4.2 % | 100 % |
| Other districts | unassigned | 370 | 0 | 100 % | 100 % | 11.9 % | 35.9 % | 0 % | 35.9 % | 0 % | 0 % | 0 % | 0 % | 100 % |
| District not in address | unassigned | 154 | 0 | 100 % | 98.1 % | 82.5 % | 0.6 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 100 % |

Columns: Name = Business name & category (target 100 %) · Address = Verified address (target 100 %) · Pin = Validated location (target 100 %) · Status = Operating status (target 90 %) · Contact = Phone or contact channel (target 85 %) · Hours = Opening hours (target 80 %) · Menu = Menu or service list (target 80 %) · Prices = Published prices (target 70 %) · Photo = Actual business photography (target 50 %).

## By experience

| Experience | Profiles | Launch-ready | Name | Address | Pin | Status | Contact | Hours | Menu | Prices | Photo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| food | 793 | 0 | 100 % | 99.6 % | 27.9 % | 31.8 % | 2.3 % | 31 % | 0 % | 3.4 % | 0.1 % |
| coffee | 9 | 0 | 100 % | 100 % | 33.3 % | 11.1 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| bars | 30 | 0 | 100 % | 100 % | 46.7 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| spa | 6 | 0 | 100 % | 100 % | 0 % | 16.7 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| beauty | 8 | 0 | 100 % | 100 % | 12.5 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| shopping | 6 | 0 | 100 % | 100 % | 50 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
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

### Thảo Điền & An Phú — ChatGPT (14 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Bang Bang Pickleball Club (`bang-bang-pickleball-club`) | sport | 2 | location, status, contact, hours, menu, prices |
| Maria Nail House (`maria-nail-house-9c-thao-dien`) | beauty | 2 | location, status, contact, hours, menu, prices |
| Fame Nails (Thảo Điền) (`fame-nails-thao-dien-10-thao-dien`) | beauty | 2 | status, contact, hours, menu, prices |
| Anh Coffee Matcha Bar (`anh-coffee-matcha-bar-37-thao-dien`) | coffee | 1 | location, status, contact, hours, menu, prices |
| Belgica Brewpub (`belgica-brewpub-198a-nguyen-van-huong`) | bars | 1 | location, status, contact, hours, menu, prices |
| Luna Nguyen Nail & Beauty (`luna-nguyen-nail-beauty-11a-xuan-thuy`) | beauty | 1 | location, status, contact, hours, menu, prices |
| Pasteur Street Craft Beer – Thảo Điền (`pasteur-street-craft-beer-thao-dien-120-xuan-thuy`) | bars | 1 | location, status, contact, hours, menu, prices |
| PickoLand Thảo Điền Pickleball Club (`pickoland-thao-dien`) | sport | 1 | location, status, contact, hours, menu, prices |
| Tiệm Bia Gà – Thảo Điền (`tiem-bia-ga-thao-dien-26b-xuan-thuy`) | bars | 1 | location, status, contact, hours, menu, prices |
| UFiTU Pilates+ (Thảo Điền) (`ufitu-pilates-thao-dien-3-38-quoc-huong`) | sport | 1 | location, status, contact, hours, menu, prices |
| BiaCraft – Thảo Điền (`biacraft-thao-dien-90-xuan-thuy`) | bars | 1 | status, contact, hours, menu, prices |
| Đặc Sản Kẹo Cu Đơ Hà Tĩnh Tại Tp. Hồ Chí Minh (`dac-san-keo-cu-do-ha-tinh-tai-tp-ho-chi-minh-rp7j-m2`) | food | 1 | status, contact, hours, menu, prices |
| Phở gà Hà Nội 35K - Thảo Điền (`pho-ga-ha-noi-35k-thao-dien-1-duong-so-49b`) | food | 1 | status, contact, hours, menu, prices |
| Phở Gà Hà Nội - T3 Thảo Điền (`pho-ga-ha-noi-t3-thao-dien-40-2-d10`) | food | 1 | status, contact, hours, menu, prices |

### Sala & Thủ Thiêm — ChatGPT (2 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Pasteur Street Craft Beer – Metropole (`pasteur-street-craft-beer-metropole-20-nguyen-thien-thanh`) | bars | 1 | location, status, contact, hours, menu, prices |
| Pasteur Street Craft Beer – Sala (`pasteur-street-craft-beer-sala-74-nguyen-co-thach`) | bars | 1 | status, contact, hours, menu, prices |

### Q7 & Phú Mỹ Hưng — ChatGPT (52 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Bún Chả Thăng Long (`bun-cha-thang-long-52-duong-so-10`) | food | 2 | contact, menu, prices |
| Anh Tuấn - Bún Chả Cá Đà Nẵng (`anh-tuan-bun-cha-ca-da-nang-793-57-tran-xuan-soan`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Canh Bến Có - Nguyễn Hữu Thọ (`banh-canh-ben-co-nguyen-huu-tho-87-nguyen-huu-tho`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Đa Cua Lão Ngư (`banh-da-cua-lao-ngu-105-duong-so-53`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Tét Trà Cuôn - Lê Văn Lương (`banh-tet-tra-cuon-le-van-luong-78-le-van-luong`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún Cá & Canh Cá Quỳnh Côi - Cô Dịu Quận 7 - Đường 79 (`bun-ca-canh-ca-quynh-coi-co-diu-quan-7-duong-79-82-duong-79`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún chả Hà Nội xưa (`bun-cha-ha-noi-xua-144-duong-so-79`) | food | 1 | location, status, contact, hours, menu, prices |
| Bún thang Linh Trang Anh (`bun-thang-linh-trang-anh-185-duong-so-79`) | food | 1 | location, status, contact, hours, menu, prices |
| Cơm tấm Minh Long (`com-tam-minh-long-607-nguyen-thi-thap`) | food | 1 | location, status, contact, hours, menu, prices |
| Đặc Sản Nha Trang Liên Hoa - Bún Cá & Bún Sứa (`dac-san-nha-trang-lien-hoa-bun-ca-bun-sua-236-23-nguyen-van-linh`) | food | 1 | location, status, contact, hours, menu, prices |
| Hủ Tiếu Tài Anh (`hu-tieu-tai-anh-494-nguyen-thi-thap`) | food | 1 | location, status, contact, hours, menu, prices |
| Kem Bơ Sầu Riêng Bí Đỏ Thỏ Ngọc Xinh Xinh (`kem-bo-sau-rieng-bi-do-tho-ngoc-xinh-xinh-56-nguyen-duc-canh`) | food | 1 | location, status, contact, hours, menu, prices |
| Lẩu Mắm Bà Dú (`lau-mam-ba-du-436-nguyen-thi-thap`) | food | 1 | location, status, contact, hours, menu, prices |
| Mì Vằn Thắn - Tường Huyền (`mi-van-than-tuong-huyen-280-nguyen-luong-bang`) | food | 1 | location, status, contact, hours, menu, prices |
| Ốc Ben (`oc-ben-12-duong-so-3`) | food | 1 | location, status, contact, hours, menu, prices |

### Q1 & Q3 — Claude Code (195 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
| Le Spa des Artistes by L'Apothiquaire (Hôtel des Arts Saigon) (`le-spa-des-artistes`) | spa | 4 | location, status, contact, hours, menu, prices |
| Góc Huế – Kỳ Đồng (`goc-hue-ky-dong-41-ky-dong`) | food | 3 | location, status, contact, hours, menu, prices |
| Gym One Pickleball (`gym-one-pickleball-le-quy-don`) | sport | 3 | location, status, contact, hours, menu, prices |
| La Maison de L'Apothiquaire (`la-maison-de-lapothiquaire-truong-dinh`) | spa | 3 | location, status, contact, hours, menu, prices |
| Bánh Bèo Huế O Trinh (`banh-beo-hue-o-trinh-126-bui-thi-xuan`) | food | 2 | location, status, contact, hours, menu, prices |
| Bún riêu cua ốc Cô Thủy (`bun-rieu-cua-oc-co-thuy-287-66-nguyen-dinh-chieu`) | food | 2 | location, status, contact, hours, menu, prices |
| Góc Huế – Nguyễn Thái Bình (`goc-hue-nguyen-thai-binh-155-nguyen-thai-binh`) | food | 2 | location, status, contact, hours, menu, prices |
| Okkio Caffe (Lê Lợi) (`okkio-caffe-le-loi`) | coffee | 2 | status, contact, hours, menu, prices |
| Phở Minh (`pho-minh-63-6-pasteur`) | food | 2 | location, menu |
| An Miên Spa (`an-mien-spa-dinh-tien-hoang`) | spa | 1 | location, status, contact, hours, menu, prices |
| Anh Lâm - Bánh Chuối Nướng (`anh-lam-banh-chuoi-nuong-45-ly-tu-trong`) | food | 1 | location, status, contact, hours, menu, prices |
| Bà Bà - Bún Bò Nam Bộ & Bún Bò Xào - Nguyễn Thái Bình (`ba-ba-bun-bo-nam-bo-bun-bo-xao-nguyen-thai-binh-76-nguyen-thai-binh`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Bèo Huế Thùy Linh (`banh-beo-hue-thuy-linh-209-le-van-sy`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh Bèo Xíu (`banh-beo-xiu-284-le-van-sy`) | food | 1 | location, status, contact, hours, menu, prices |
| Bánh canh Trảng Bàng Ba Xi (`banh-canh-trang-bang-ba-xi-135-vo-van-tan`) | food | 1 | location, status, contact, hours, menu, prices |

### Phú Nhuận & Bình Thạnh — Claude Code (72 profiles missing fields)

| Venue | Experience | Links | Missing |
| --- | --- | --- | --- |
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
| Bún Ốc Song Anh (`bun-oc-song-anh-100-nguyen-van-dau`) | food | 1 | location, status, contact, hours, menu, prices |
| Cá Tai Tượng Chiên Xù Bo Béo (CN1) - Xô Viết Nghệ Tĩnh (`ca-tai-tuong-chien-xu-bo-beo-cn1-xo-viet-nghe-tinh-549-14-21-xo-viet-nghe-tinh`) | food | 1 | location, status, contact, hours, menu, prices |
| Chè Đèn Dầu (`che-den-dau-504-nguyen-kiem`) | food | 1 | location, status, contact, hours, menu, prices |
