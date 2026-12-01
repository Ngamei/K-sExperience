# S6-02 — District 1 first: close the featured-branch gap (Sprint 6, audit 30 Nov §2)

**For:** research (ChatGPT / PO / Codex). **Applied by:** Claude Code through `npm run intake` (enrichment of existing Food venues) and `scripts/apply-maps-share-links.ts`.
**Rule:** never guess. Every value needs a source URL and the date you checked it. A field you cannot confirm stays blank and goes in `notes` as "searched, not found".

## Why

The pilot gate (D91) needs **20–25 featured branches in District 1 – CBD** and **10–15 in Thảo Điền**. A featured branch has, at the *same* branch: an **exact pin** (the place itself or its building), **opening hours**, and **at least one confirmed dish price**. Today (`npm run data:pilot`, 2026-12-01): **District 1 3 of 47 · Thảo Điền 0 of 3**. District 1 needs **17 more**; start there.

The lists below put the venues **closest to ready first**: the first 9 miss only one fact. Filling every row in Part A gives ~22 ready branches.

## What counts as evidence

| Fact | Acceptable source | Record |
| --- | --- | --- |
| **Exact pin** | The venue's own Google Maps place page (Share link). Read the place marker's latitude/longitude (6 decimals). | `share_link`, `lat`, `lon`, `pin_precision` = `exact` (the place) or `building` (the building it is in) |
| **Opening hours** | Google Maps place page, the venue's own page, or a dated delivery listing (GrabFood / ShopeeFood) for **this branch** | `hours` as `mon 06:00-22:00; tue …` (one range per day, `closed` for closed days) |
| **Dish price** | A dated menu (photo or page), a delivery listing for **this branch**, or a dated article that names this branch | `dish_id` (from the list), `price_min`, `price_max` in VND, `price_unit` only as the source says it (bowl, plate, piece…) — never guessed |

Prices from another branch of the same brand **do not count** (C1: every fact belongs to one branch). Listicles and AI summaries are not sources for prices or hours.

## Return format

Fill `research-exchange/briefs/S6-02-DISTRICT-1.csv` (one row per venue, keep the `id`) and save it as `research-exchange/incoming/S6-02-DISTRICT-1.filled.csv`. Columns:

`id, name, address, missing, share_link, lat, lon, pin_precision, hours, dish_id, price_min, price_max, price_unit, source_urls, checked_on, notes`

- `source_urls`: space-separated, one per fact you filled (pin page, hours page, price page).
- One dish price is enough for the gate; add a second row with the same `id` for another dish if you have it.

Claude Code then: converts hours + prices into an enrichment batch (`npm run intake -- <file>` dry run → `--apply`), applies share links, adds the exact pins (pin import for existing venues will be added when this file arrives), re-runs `npm run data:pilot`, and opens a PR.


## Part A · District 1 – CBD (3 of 47 ready)

| # | Venue | Address | Missing for the gate | Dishes to price (dish id) |
| --- | --- | --- | --- | --- |
| 1 | Bún chả Đồng Xuân `bun-cha-dong-xuan-323-ly-tu-trong` | 323 Lý Tự Trọng, Quận 1, TP. Hồ Chí Minh | exact pin | Bún chả Hà Nội `bun-cha-ha-noi` |
| 2 | Gỏi Cuốn Minh `goi-cuon-minh-84-32-bui-vien` | 84/32 Bùi Viện, Quận 1, TP. Hồ Chí Minh | dated dish price | Gỏi cuốn `goi-cuon` |
| 3 | Hủ tiếu Nam Vang Quốc Ký `hu-tieu-nam-vang-quoc-ky-24-ky-con` | 24 Ký Con, Quận 1, TP. Hồ Chí Minh | exact pin | Hủ tiếu Nam Vang `hu-tieu-nam-vang` |
| 4 | Ngõ Nhỏ Phố Nhỏ `ngo-nho-pho-nho-158-pasteur` | 158 Pasteur, Quận 1, TP. Hồ Chí Minh | dated dish price | Bún đậu mắm tôm `bun-dau-mam-tom` |
| 5 | Phở Hòa Pasteur `pho-hoa-pasteur` | 260C Pasteur, Phường Xuân Hòa (formerly Ward 8, District 3), TP. Hồ Chí Minh | dated dish price | Phở Sài Gòn `pho-sai-gon` |
| 6 | Phở Minh `pho-minh-63-6-pasteur` | 63/6 Pasteur, Quận 1, TP. Hồ Chí Minh | exact pin | Phở bò Hà Nội `pho-bo-ha-noi`, Phở Sài Gòn `pho-sai-gon` |
| 7 | Phở Phú Vương `pho-phu-vuong-120-nguyen-thai-binh` | 120 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh | dated dish price | Phở Sài Gòn `pho-sai-gon` |
| 8 | Quán Ngon `quan-ngon-209-de-tham` | 209 Đề Thám, Quận 1, TP. Hồ Chí Minh | exact pin | Bún chả Hà Nội `bun-cha-ha-noi` |
| 9 | Quán Ốc Vân Chợ Bến Thành `quan-oc-van-cho-ben-thanh-23-nguyen-an-ninh` | 23 Nguyễn An Ninh, Quận 1, TP. Hồ Chí Minh | dated dish price | Ốc Sài Gòn `oc-sai-gon` |
| 10 | Bánh Pía Sóc Trăng - Vietnam Snacks & Souvenirs - Hương Việt `banh-pia-soc-trang-vietnam-snacks-souvenirs-huong-viet-95-nguyen-thai-binh` | 95 Nguyễn Thái Bình, TP. Hồ Chí Minh | opening hours, dated dish price | Bánh pía Sóc Trăng `banh-pia-soc-trang` |
| 11 | Bảo tàng Mỹ thuật Thành phố Hồ Chí Minh `bao-tang-my-thuat-thanh-pho-ho-chi-minh-97a-pho-duc-chinh` | 97A Phó Đức Chính, Quận 1, TP. Hồ Chí Minh | opening hours, dated dish price | Phở Sài Gòn `pho-sai-gon` |
| 12 | Bếp Kinh Kỳ - Phở Gà Bún Thang Hà Nội `bep-kinh-ky-pho-ga-bun-thang-ha-noi-63-5-pasteur` | 63/5 Pasteur, TP. Hồ Chí Minh | opening hours, dated dish price | Phở gà Hà Nội `pho-ga-ha-noi` |
| 13 | Bò Kho Ông Bà Già `bo-kho-ong-ba-gia-84-34-bui-vien` | 84/34 Bùi Viện, Quận 1, TP. Hồ Chí Minh | opening hours, dated dish price | Bò kho `bo-kho` |
| 14 | Bún chả `bun-cha-121-ly-tu-trong` | 121 Lý Tự Trọng, Quận 1, TP. Hồ Chí Minh | exact pin, dated dish price | Bún chả Hà Nội `bun-cha-ha-noi` |
| 15 | Bún đậu mắm tôm `bun-dau-mam-tom-01-nguyen-van-trang` | 01 Nguyễn Văn Tráng, Quận 1, TP. Hồ Chí Minh | exact pin, dated dish price | Bún đậu mắm tôm `bun-dau-mam-tom` |
| 16 | Bún Riêu Gánh Chợ Bến Thành `bun-rieu-ganh-cho-ben-thanh-163-le-thanh-ton` | 163 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh | exact pin, dated dish price | Bún riêu cua `bun-rieu-cua` |
| 17 | Hủ Tiếu Mì Bò Viên, Bò Kho 158 Nguyễn Công Trứ `hu-tieu-mi-bo-vien-bo-kho-158-nguyen-cong-tru-158-nguyen-cong-tru` | 158 Nguyễn Công Trứ, Quận 1, TP. Hồ Chí Minh | exact pin, dated dish price | Bò kho `bo-kho` |
| 18 | Hủ tiếu Nam Vang Kim Quán `hu-tieu-nam-vang-kim-quan-28-pho-duc-chinh` | 28 Phó Đức Chính, Quận 1, TP. Hồ Chí Minh | exact pin, dated dish price | Hủ tiếu Nam Vang `hu-tieu-nam-vang` |
| 19 | Kẹo Dừa Bến Tre Sài Gòn `keo-dua-ben-tre-sai-gon-93-nguyen-thai-binh` | 93 Nguyễn Thái Bình, TP. Hồ Chí Minh | opening hours, dated dish price | Kẹo dừa Bến Tre `keo-dua-ben-tre` |
| 20 | Nam Giao Quán `nam-giao-quan-242-de-tham` | 242 Đề Thám, Quận 1, TP. Hồ Chí Minh | opening hours, dated dish price | Bún bò Huế `bun-bo-hue` |
| 21 | Ốc Chị Em `oc-chi-em-24-nguyen-thai-binh` | 24 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh | opening hours, dated dish price | Ốc Sài Gòn `oc-sai-gon` |
| 22 | Vua Chả Cá - Số 42-44-46 Trần Hưng Đạo, Q.1, TP. HCM `vua-cha-ca-so-42-44-46-tran-hung-dao-q-1-tp-hcm-42-tran-hung-dao` | 42 Trần Hưng Đạo, TP. Hồ Chí Minh | opening hours, dated dish price | Chả cá Lã Vọng `cha-ca-la-vong` |
| 23 | Anh Lâm - Bánh Chuối Nướng `anh-lam-banh-chuoi-nuong-45-ly-tu-trong` | 45 Lý Tự Trọng, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bánh chuối nướng `banh-chuoi-nuong` |
| 24 | Bà Bà - Bún Bò Nam Bộ & Bún Bò Xào - Nguyễn Thái Bình `ba-ba-bun-bo-nam-bo-bun-bo-xao-nguyen-thai-binh-76-nguyen-thai-binh` | 76 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún bò Nam Bộ `bun-bo-nam-bo` |
| 25 | Bánh Mì Chảo Anh Mập `banh-mi-chao-anh-map-93-mac-thi-buoi` | 93 Mạc Thị Bưởi, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bò kho `bo-kho` |
| 26 | Bánh Mì Như Lan `banh-mi-nhu-lan-68-ham-nghi` | 68 Hàm Nghi, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bánh mì Sài Gòn `banh-mi-sai-gon` |
| 27 | Bánh Xèo Bếp Mẹ Ỉn `banh-xeo-bep-me-in-74-7-hai-ba-trung` | 74/7 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bánh xèo Nam Bộ `banh-xeo-nam-bo` |
| 28 | Bò Kho Ti Ti `bo-kho-ti-ti-353-37-pham-ngu-lao` | 353/37 Phạm Ngũ Lão, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bò kho `bo-kho` |
| 29 | Bún Chả Hà Nội 26 `bun-cha-ha-noi-26-8a-9c2-thai-van-lung` | 8A/9C2 Thái Văn Lung, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún chả Hà Nội `bun-cha-ha-noi` |
| 30 | Bún đậu 46 `bun-dau-46-240-tran-hung-dao` | 240 Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún đậu mắm tôm `bun-dau-mam-tom` |
| 31 | Bún Đậu Homemade quận 1 `bun-dau-homemade-quan-1-1-nguyen-van-trang` | 1 Nguyễn Văn Tráng, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún đậu mắm tôm `bun-dau-mam-tom` |
| 32 | Bún Riêu Cua Ốc Phan Rang `bun-rieu-cua-oc-phan-rang-66-nguyen-thai-binh` | 66 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún riêu cua `bun-rieu-cua` |
| 33 | Bún thang Thanh Thảo `bun-thang-thanh-thao-176-13-ly-tu-trong` | 176/13 Lý Tự Trọng, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún thang `bun-thang` |
| 34 | Chị Nga - Xôi Mặn `chi-nga-xoi-man-109-ky-con` | 109 Ký Con, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Xôi mặn `xoi-man` |
| 35 | Điểm Tâm 134 `diem-tam-134-144-ky-con` | 144 Ký Con, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bò kho `bo-kho` |
| 36 | Góc Huế – Nguyễn Thái Bình `goc-hue-nguyen-thai-binh-155-nguyen-thai-binh` | 155 Nguyễn Thái Bình, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bánh khoái `banh-khoai`, Bánh nậm `banh-nam` |
| 37 | Gỏi Cuốn Liên `goi-cuon-lien-78-nguyen-cong-tru` | 78 Nguyễn Công Trứ, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Gỏi cuốn `goi-cuon` |
| 38 | Hidden House `hidden-house-55-3-le-thi-hong-gam` | 55/3 Lê Thị Hồng Gấm, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bánh khọt Vũng Tàu `banh-khot-vung-tau` |
| 39 | Hủ Tiếu Mỹ Tho Thanh Xuân `hu-tieu-my-tho-thanh-xuan-62-ton-that-thiep` | 62 Tôn Thất Thiệp, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Hủ tiếu Mỹ Tho `hu-tieu-my-tho` |
| 40 | Hủ tiếu Nam Vang `hu-tieu-nam-vang-232-bui-vien` | 232 Bùi Viện, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Hủ tiếu Nam Vang `hu-tieu-nam-vang` |
| 41 | Hủ Tiếu Sa Đéc Làng Hoa - Lê Thánh Tôn `hu-tieu-sa-dec-lang-hoa-le-thanh-ton-13-1-le-thanh-ton` | 13/1 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Hủ tiếu Sa Đéc `hu-tieu-sa-dec` |
| 42 | Nam Giao `nam-giao-136-15-le-thanh-ton` | 136/15 Lê Thánh Tôn, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Bún bò Huế `bun-bo-hue` |
| 43 | Phở Hà `pho-ha-17-19-hai-trieu` | 17-19 Hải Triều, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Phở Sài Gòn `pho-sai-gon` |
| 44 | Quán Phở Hai Thiền `quan-pho-hai-thien-14-bui-vien` | 14 Bùi Viện, Quận 1, TP. Hồ Chí Minh | exact pin, opening hours, dated dish price | Phở cuốn `pho-cuon` |

## Part B · Thảo Điền (0 of 3 ready)

| # | Venue | Address | Missing for the gate | Dishes to price (dish id) |
| --- | --- | --- | --- | --- |
| 1 | Đặc Sản Kẹo Cu Đơ Hà Tĩnh Tại Tp. Hồ Chí Minh `dac-san-keo-cu-do-ha-tinh-tai-tp-ho-chi-minh-rp7j-m2` | RP7J+M2, TP. Hồ Chí Minh | opening hours, dated dish price | Kẹo cu đơ Hà Tĩnh `keo-cu-do-ha-tinh` |
| 2 | Phở gà Hà Nội 35K - Thảo Điền `pho-ga-ha-noi-35k-thao-dien-1-duong-so-49b` | 1 Đường số 49B, TP. Hồ Chí Minh | opening hours, dated dish price | Phở gà Hà Nội `pho-ga-ha-noi` |
| 3 | Phở Gà Hà Nội - T3 Thảo Điền `pho-ga-ha-noi-t3-thao-dien-40-2-d10` | 40/2 D10, TP. Hồ Chí Minh | opening hours, dated dish price | Phở gà Hà Nội `pho-ga-ha-noi` |

Thảo Điền has only 3 venues: after Part B, **7–12 new Thảo Điền lunch venues** are needed, each with the three facts above. Send those as a normal venues batch (`research-exchange/templates/venues-batch.json`, `experience: "food"`), same evidence rules.
