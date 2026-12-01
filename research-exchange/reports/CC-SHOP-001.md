# Intake CC-SHOP-001 — applied

- Experience: shopping · kind: venues · agent: claude-code · researched 2026-12-01
- Method: Desk research (District 1) from Mytour.vn shopping guides (pages read in full, last updated 15/11/2026) that name the shop, its District 1 address AND the exact product. Shops whose page does not say the goods are Vietnamese, or whose address is unclear, are left out. No prices, hours or photos imported. Thảo Điền: no shop with a source naming address + product was found. Coordinates: OpenStreetMap via intake. OLV Boutique (26 Nguyễn Trãi, Quận 1) left out: the geocoder matched a Nguyễn Trãi address in former Quận 5. Saigon Ceramics (2nd floor, 26 Lý Tự Trọng) shares the building with Cộng Cà Phê; confirmDistinct as the guide names a separate ceramics shop on the 2nd floor.
- Result: **6 accepted, 2 rejected, 1 warnings** (2026-12-01T16:50:18.622Z)

## Warnings

- pins reused from the dry run of 2026-12-01T16:48:57.387Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Xéo Xọ | `xeo-xo-43-dang-thi-nhu` | ✅ accept | new | 1 | 0 | street · geocoder 10.7693640,106.6973060 | Đặng Thị Nhu, Khu phố 15, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | shares an identical street-level point with UFiTU Pilates+ (Đặng Thị Nhu) (sport) — location approximate (house number not mapped) |
| Làhoa | `lahoa-42-ton-that-thiep` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7737240,106.7022990 | Chung cư 42 Tôn Thất Thiệp, 42, Tôn Thất Thiệp, Khu phố 5, Phường Sài Gòn, Thành phố Hồ Ch | — |
| OnOn Made | `onon-made-1c-le-thi-rieng` | ✅ accept | new | 1 | 0 | street · geocoder 10.7712300,106.6909450 | Lê Thị Riêng, Khu phố 4, Phường Bến Thành, Thành phố Hồ Chí Minh, 71009, Việt Nam | — |
| Áo Dài Hà Cúc | `ao-dai-ha-cuc-91-ly-tu-trong` | ✅ accept | new | 1 | 0 | street · geocoder 10.7785700,106.7016000 | Lý Tự Trọng, Khu phố 3, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Việt Nam | shares an identical street-level point with Bún chả Đồng Xuân (food), Bún thang Thanh Thảo (food), Bún chả (food), Anh Lâm - Bánh Chuối Nướng (food), Kolour de Beauty (beauty), JM Beauty Lounge (beauty) — location approximate (house number not mapped) |
| Hạnh Phúc Ceramic Store | `hanh-phuc-ceramic-store-214-19-22b-nguyen-van-nguyen` | ❌ reject | none | 1 | 0 | street · geocoder 10.7929720,106.6875280 | Nguyễn Văn Nguyễn, Khu phố 2, Phường Tân Định, Thành phố Hồ Chí Minh, 71008, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed |
| Bát Tràng Ceramic Space | `bat-trang-ceramic-space-96-vo-thi-sau` | ❌ reject | none | 1 | 0 | street · geocoder 10.7800950,106.6842370 | Võ Thị Sáu, Khu phố 6, Phường Xuân Hòa, Thành phố Hồ Chí Minh, 72421, Việt Nam | coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed |
| Saigon Ceramics (Lý Tự Trọng) | `saigon-ceramics-ly-tu-trong-26-ly-tu-trong` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7781960,106.7011360 | Cửa Hàng Thời Trang The New Playground, 26, Lý Tự Trọng, Khu phố 3, Phường Sài Gòn, Thành  | similar to existing cong-caphe-ly-tu-trong — confirmed distinct by researcher |
| Saigon Ceramics (Nguyễn Huệ) | `saigon-ceramics-nguyen-hue-42-nguyen-hue` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7740950,106.7042590 | 21 Grams Chay, 42, Nguyễn Huệ, Khu phố 9, Phường Sài Gòn, Thành phố Hồ Chí Minh, 71016, Vi | — |

## Importer output

```
✓ shopping: 12 added, 0 updated, 0 errors, 2 venues skipped — written
  · skipped Hạnh Phúc Ceramic Store: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
  · skipped Bát Tràng Ceramic Space: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
