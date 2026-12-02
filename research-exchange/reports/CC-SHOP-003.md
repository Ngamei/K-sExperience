# Intake CC-SHOP-003 — applied

- Experience: shopping · kind: venues · agent: claude-code · researched 2026-12-02
- Method: Desk research from Mytour.vn guides read in full (pages last updated 15/11/2026; found through Mytour's own blog sitemap), each naming the venue, its address AND the exact product. Kept only shops where the page says the goods are Vietnamese (Bát Tràng, Minh Long, Vietnamese craft villages) or names the exact catalogue item (tranh sơn mài, nón lá, áo dài). Not used: the PO's suggested eva-darling.com guide — the research environment's proxy refuses that host (HTTP 403), so it was not read. Left out: wholesale/production workshops with no shopfront stated (nón lá workshops in Gò Vấp, Bình Tân, Bình Chánh, Hóc Môn; lacquer producers in Hóc Môn, Bình Thạnh, Quận 5, Thủ Đức); Japanese or unstated-origin ceramics (Green Bell, Ceramic Muse, Artisan Atelier, Hilltop, Pink Cloud, Mikasa, Gốm Nhà Mây, Gốm Xinh, Grandma's Pottery, CK Ceramics, Làng An — alley address and origin only implied); 'Bát Tràng Pottery' Gò Vấp (page says both Japanese and Bát Tràng ceramics — conflicting); Viet Pottery Garden 96–98 Võ Thị Sau (same address was rejected in CC-SHOP-001 for a Quận 3 pin); 101 Nguyễn Huệ lacquer showroom (sells lacquerware, not lacquer paintings; ceramics origin unstated); coffee roasters (alley addresses or origin unstated); lotus tea, fish sauce and Đông Hồ prints (no HCMC shop page naming address + product found). Bến Thành Market and the Ngọc Lan stall (Shop 1427, inside the market) are pinned to the market building (OpenStreetMap way 39514795, building precision). No prices, hours or photos imported.
- Result: **6 accepted, 0 rejected, 1 warnings** (2026-12-02T17:51:21.773Z)

## Warnings

- pins reused from the dry run of 2026-12-02T17:51:20.659Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Chợ Bến Thành | `cho-ben-thanh-le-loi` | ✅ accept | new | 3 | 0 | building · supplied 10.7725301,106.6980365 | https://www.openstreetmap.org/way/39514795 | — |
| Mỹ Nghệ Sơn Mài Ngọc Lan (Chợ Bến Thành) | `my-nghe-son-mai-ngoc-lan-cho-ben-thanh-shop-1427` | ✅ accept | new | 1 | 0 | building · supplied 10.7725301,106.6980365 | https://www.openstreetmap.org/way/39514795 | — |
| Gốm Sứ Minh Long I (Bà Huyện Thanh Quan) | `gom-su-minh-long-i-ba-huyen-thanh-quan-17-ba-huyen-thanh-quan` | ✅ accept | new | 1 | 0 | exact · geocoder 10.7750040,106.6899870 | Minh Long Tower, 17, Bà Huyện Thanh Quan, Khu phố 3, Phường Xuân Hòa, Thành phố Hồ Chí Min | — |
| Inoceramic – Gốm Sáng Tạo | `inoceramic-gom-sang-tao-6-che-lan-vien` | ✅ accept | new | 1 | 0 | street · geocoder 10.8123160,106.6307400 | Chế Lan Viên, Khu phố 24, Phường Tây Thạnh, Thành phố Hồ Chí Minh, 72009, Việt Nam | — |
| Vườn Gốm Việt (Tân Phú) | `vuon-gom-viet-tan-phu-6b-nguyen-huu-tien` | ✅ accept | new | 1 | 0 | street · geocoder 10.8116730,106.6244140 | Nguyễn Hữu Tiến, Khu phố 12, Phường Tây Thạnh, Thành phố Hồ Chí Minh, 72009, Việt Nam | — |
| Mỹ Nghệ Việt | `my-nghe-viet-212-bui-ta-han` | ✅ accept | new | 3 | 0 | street · geocoder 10.7939000,106.7449110 | Bùi Tá Hán, Khu phố 1, Phường Bình Trưng, Thành phố Hồ Chí Minh, 71322, Việt Nam | — |

## Importer output

```
✓ shopping: 16 added, 0 updated, 0 errors, 2 venues skipped — written
  · skipped Hạnh Phúc Ceramic Store: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
  · skipped Bát Tràng Ceramic Space: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
