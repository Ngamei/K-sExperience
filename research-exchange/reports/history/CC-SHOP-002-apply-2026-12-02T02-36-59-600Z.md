# Intake CC-SHOP-002 — applied

- Experience: shopping · kind: venues · agent: claude-code · researched 2026-12-02
- Method: Desk research (Quận 7 and Thảo Điền) from Mytour.vn guides read in full (pages updated 2026) naming the venue, its address AND the exact product. Venues whose address differs between guides, or whose address another listed business also claims, are left out. Official sites unreachable from the research environment — spot-check. No prices, hours or photos imported. Coordinates: OpenStreetMap via intake. Left out: Gốm Nhật – Quyên Pottery (Japanese ceramics), Gốm Mộc (origin of pots not stated). Thảo Điền: no shop with address + Vietnamese product found.
- Result: **3 accepted, 0 rejected, 1 warnings** (2026-12-02T02:36:59.600Z)

## Warnings

- pins reused from the dry run of 2026-12-02T02:36:11.602Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Không Gian Gốm Bát Tràng Phú Mỹ Hưng | `khong-gian-gom-bat-trang-phu-my-hung-25-nguyen-van-linh` | ✅ accept | new | 1 | 0 | street · geocoder 10.7450210,106.7218260 | Nguyễn Văn Linh, Khu phố 29, Phường Tân Thuận, Thành phố Hồ Chí Minh, 72917, Việt Nam | — |
| Không Gian Gốm Bát Tràng (khonggiangom.vn) | `khong-gian-gom-bat-trang-khonggiangom-vn-21-nguyen-van-linh` | ✅ accept | new | 1 | 0 | street · geocoder 10.7515780,106.7244520 | Nguyễn Văn Linh, Khu phố 31, Phường Tân Thuận, Thành phố Hồ Chí Minh, 72917, Việt Nam | shares an identical street-level point with Đặc Sản Nha Trang Liên Hoa - Bún Cá & Bún Sứa (food) — location approximate (house number not mapped) |
| Showroom Gốm Sứ Minh Long (Quận 7) | `showroom-gom-su-minh-long-quan-7-450-nguyen-thi-thap` | ✅ accept | new | 1 | 0 | street · geocoder 10.7381630,106.7198860 | Nguyễn Thị Thập, Khu phố 49, Phường Tân Thuận, Thành phố Hồ Chí Minh, 72917, Việt Nam | shares an identical street-level point with Phở Đệ Nhất (food) — location approximate (house number not mapped) |

## Importer output

```
✓ shopping: 6 added, 0 updated, 0 errors, 2 venues skipped — written
  · skipped Hạnh Phúc Ceramic Store: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
  · skipped Bát Tràng Ceramic Space: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
