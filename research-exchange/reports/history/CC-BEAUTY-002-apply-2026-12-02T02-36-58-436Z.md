# Intake CC-BEAUTY-002 — applied

- Experience: beauty · kind: venues · agent: claude-code · researched 2026-12-02
- Method: Desk research (Quận 7 and Thảo Điền) from Mytour.vn guides read in full (pages updated 2026) naming the venue, its address AND the exact service. Venues whose address differs between guides, or whose address another listed business also claims, are left out. Official sites unreachable from the research environment — spot-check. No prices, hours or photos imported. Coordinates: OpenStreetMap via intake. Nail salons only (incl. salons that also do lashes): hair-salon and lash-studio page types wait for BEAUTY-02, so those venues are held in CC-BEAUTY-003.
- Result: **7 accepted, 2 rejected, 1 warnings** (2026-12-02T02:36:58.435Z)

## Warnings

- pins reused from the dry run of 2026-12-02T02:36:05.964Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Trân Nail & Spa | `tran-nail-spa-232-le-van-luong` | ✅ accept | new | 3 | 0 | street · geocoder 10.7168790,106.6999730 | Lê Văn Lương, Ấp 30, Xã Nhà Bè, Thành phố Hồ Chí Minh, 73206, Việt Nam | shares an identical street-level point with Mây Nail & Spa, Tiệm Lẩu Cù Lao (food), Quán bánh mì que BMQ (food) — location approximate (house number not mapped) |
| Mây Nail & Spa | `may-nail-spa-232a-le-van-luong` | ✅ accept | new | 1 | 0 | street · geocoder 10.7168790,106.6999730 | Lê Văn Lương, Ấp 30, Xã Nhà Bè, Thành phố Hồ Chí Minh, 73206, Việt Nam | shares an identical street-level point with Trân Nail & Spa, Tiệm Lẩu Cù Lao (food), Quán bánh mì que BMQ (food) — location approximate (house number not mapped) |
| Fumee Nail Beauty | `fumee-nail-beauty-143a-duong-79` | ✅ accept | new | 1 | 0 | street · geocoder 10.7402600,106.7110720 | Hẻm 34 Đường số 79, Khu phố 27, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | — |
| Her Nails | `her-nails-230-le-van-luong` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7439230,106.7041390 | 230, Lê Văn Lương, Khu phố 22, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | — |
| Dahlia Nail Studio | `dahlia-nail-studio-65-ha-huy-tap` | ✅ accept | new | 1 | 0 | street · geocoder 10.7264290,106.7123610 | Hà Huy Tập, Khu phố 35, Phường Tân Hưng, Nhà Bè, Thành phố Hồ Chí Minh, 72912, Việt Nam | shares an identical street-level point with Phở Tùng quận 7 (food) — location approximate (house number not mapped) |
| Nail Room - Mit's House | `nail-room-mit-s-house-539b-nguyen-thi-thap` | ✅ accept | new | 3 | 0 | street · geocoder 10.7396070,106.7051960 | Nguyễn Thị Thập, Khu phố 29, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | shares an identical street-level point with Hủ Tiếu Tài Anh (food) — location approximate (house number not mapped) |
| Galaxy Nails | `galaxy-nails-85a-duong-85` | ✅ accept | new | 2 | 0 | street · geocoder 10.7394980,106.7107410 | Đường Số 85, Khu phố 27, Phường Tân Hưng, Thành phố Hồ Chí Minh, 72912, Việt Nam | — |
| Heri Nail Beauty Room | `heri-nail-beauty-room-lo-a75-duong-so-3` | ❌ reject | none | 1 | 0 | — | — | coordinates: not geocoded: not found |
| Bamboo Nails Spa | `bamboo-nails-spa-20a-duong-so-2` | ❌ reject | none | 2 | 0 | street · geocoder 10.8311120,106.7587550 | Đường số 2, Khu phố 46, Phường Thủ Đức, Thành phố Hồ Chí Minh, 71319, Việt Nam | coordinates: pin (Đường số 2, Khu phố 46, Phường Thủ Đức, Thành phố Hồ Chí Minh, 71319, Việt Nam) is outside the approved Thảo Điền area — street name likely repeats elsewhere |

## Importer output

```
✓ beauty: 19 added, 0 updated, 0 errors, 4 venues skipped — written
  · skipped Top Nail: intake CC-BEAUTY-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
  · skipped Nguyệt Nails: intake CC-BEAUTY-001: coordinates: geocoder matched "Phan Kế Bính, Khu phố 15, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam", which is not on 6E bis Phan Kế Bính
  · skipped Heri Nail Beauty Room: intake CC-BEAUTY-002: coordinates: not geocoded: not found
  · skipped Bamboo Nails Spa: intake CC-BEAUTY-002: coordinates: pin (Đường số 2, Khu phố 46, Phường Thủ Đức, Thành phố Hồ Chí Minh, 71319, Việt Nam) is outside the approved Thảo Điền area — street name likely repeats elsewhere
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
