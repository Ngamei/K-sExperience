# Intake CC-BEAUTY-001 — applied

- Experience: beauty · kind: venues · agent: claude-code · researched 2026-12-01
- Method: Desk research (District 1 and Thảo Điền) from Mytour.vn salon guides (pages read in full, last updated 15/11/2026) that name the salon, its address AND the exact service. Official salon sites were unreachable from the research environment — spot-check. Services only where the page names them; no prices, hours or photos imported. Coordinates: OpenStreetMap via intake.
- Result: **8 accepted, 2 rejected, 1 warnings** (2026-12-01T16:50:17.487Z)

## Warnings

- pins reused from the dry run of 2026-12-01T16:47:39.951Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Zeni Nail Spa | `zeni-nail-spa-52-calmette` | ✅ accept | new | 3 | 0 | street · geocoder 10.7688940,106.6984760 | Calmette, Khu phố 15, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Kolour de Beauty | `kolour-de-beauty-174-8-ly-tu-trong` | ✅ accept | new | 3 | 0 | street · geocoder 10.7785700,106.7016000 | Lý Tự Trọng, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | shares an identical street-level point with JM Beauty Lounge, Bún chả Đồng Xuân (food), Bún thang Thanh Thảo (food), Bún chả (food), Anh Lâm - Bánh Chuối Nướng (food) — location approximate (house number not mapped) |
| JM Beauty Lounge | `jm-beauty-lounge-174-1-ly-tu-trong` | ✅ accept | new | 1 | 0 | street · geocoder 10.7785700,106.7016000 | Lý Tự Trọng, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | shares an identical street-level point with Kolour de Beauty, Bún chả Đồng Xuân (food), Bún thang Thanh Thảo (food), Bún chả (food), Anh Lâm - Bánh Chuối Nướng (food) — location approximate (house number not mapped) |
| Tru Nail & Beauty Japan | `tru-nail-beauty-japan-8-7-le-thanh-ton` | ✅ accept | new | 3 | 0 | street · geocoder 10.7778770,106.7023570 | Lê Thánh Tôn, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | shares an identical street-level point with Bún Riêu Gánh Chợ Bến Thành (food), Pasteur Street Craft Beer – Lê Thánh Tôn (bars) — location approximate (house number not mapped) |
| Top Nail | `top-nail-14b-vo-thi-sau` | ❌ reject | none | 1 | 0 | street · geocoder 10.7800950,106.6842370 | Võ Thị Sáu, Khu phố 6, Phường Xuân Hòa, Thành phố Hồ Chí Minh, 72421, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed |
| Fame Nails (Mạc Thị Bưởi) | `fame-nails-mac-thi-buoi-45-mac-thi-buoi` | ✅ accept | new | 2 | 0 | street · geocoder 10.7755180,106.7049270 | Mạc Thị Bưởi, Khu phố 9, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | shares an identical street-level point with Bánh Mì Chảo Anh Mập (food) — location approximate (house number not mapped) |
| Nguyệt Nails | `nguyet-nails-6e-bis-phan-ke-binh` | ❌ reject | none | 1 | 0 | street · geocoder 10.7895950,106.6996680 | Phan Kế Bính, Khu phố 15, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam | coordinates: geocoder matched "Phan Kế Bính, Khu phố 15, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam", which is not on 6E bis Phan Kế Bính |
| Fame Nails (Thảo Điền) | `fame-nails-thao-dien-10-thao-dien` | ✅ accept | new | 2 | 0 | exact · geocoder 10.8024260,106.7380960 | Pharmacity, 10, Thảo Điền, Khu phố 5, Phường An Khánh, Thành phố Hồ Chí Minh, 71108, Việt  | — |
| Maria Nail House | `maria-nail-house-9c-thao-dien` | ✅ accept | new | 2 | 0 | street · geocoder 10.8060260,106.7354430 | Thảo Điền, Khu phố 6, Phường An Khánh, Thành phố Hồ Chí Minh, 71108, Việt Nam | — |
| Luna Nguyen Nail & Beauty | `luna-nguyen-nail-beauty-11a-xuan-thuy` | ✅ accept | new | 1 | 0 | street · geocoder 10.8037530,106.7347060 | Xuân Thủy, Khu phố 6, Phường An Khánh, Thành phố Hồ Chí Minh, 71108, Việt Nam | shares an identical street-level point with Pasteur Street Craft Beer – Thảo Điền (bars), Tiệm Bia Gà – Thảo Điền (bars) — location approximate (house number not mapped) |

## Importer output

```
✓ beauty: 25 added, 0 updated, 0 errors, 2 venues skipped — written
  · skipped Top Nail: intake CC-BEAUTY-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
  · skipped Nguyệt Nails: intake CC-BEAUTY-001: coordinates: geocoder matched "Phan Kế Bính, Khu phố 15, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam", which is not on 6E bis Phan Kế Bính
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
