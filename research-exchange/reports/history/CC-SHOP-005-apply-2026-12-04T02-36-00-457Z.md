# Intake CC-SHOP-005 — applied

- Experience: shopping · kind: venues · agent: claude-code · researched 2026-12-04
- Method: SHOP-02 gap items (fish sauce, lotus tea, Đông Hồ prints). Searched Mytour's full blog sitemap (tea, fish-sauce, regional-specialty and souvenir guides), mia.vn, Foody and Toplist; pages read in full. Imported only shops whose page names the shop, an HCMC address AND the product. Fish sauce: Đặc Sản Ba Miền VOVE (Mytour, updated 15/11/2026) and Nước mắm Phú Quốc Thịnh Phát's HCMC outlet (mia.vn, 05/06/2025 — the search-engine summary attributed this address to Ông Kỳ; the page itself gives it under Thịnh Phát). Lotus tea: no HCMC shop page found (Mytour tea-brand pages give no HCMC address; Foody results are drinks, not tea to take home; a yellowpages listing for Trà Việt, 19 Hải Triều, is a directory entry on a host not reachable here). Đông Hồ prints: no HCMC shop found (Toplist covers Hà Nội only). No prices, hours or photos imported. Pin upgrades: Nominatim/OSM checked for all 27 street-level Shopping stores — no mapped POI or house number for any (Overpass unavailable: overpass-api.de resets, overpass.kumi.systems database offline), so none upgraded.
- Result: **2 accepted, 0 rejected, 1 warnings** (2026-12-04T02:36:00.457Z)

## Warnings

- pins reused from the dry run of 2026-12-04T02:35:41.980Z (no new Nominatim queries; supplied coordinates verified unchanged)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Đặc Sản Ba Miền VOVE | `dac-san-ba-mien-vove-571-3h-cach-mang-thang-tam` | ✅ accept | new | 1 | 0 | street · geocoder 10.7849850,106.6682360 | Cách Mạng Tháng Tám, Khu phố 12, Phường Hòa Hưng, Thành phố Hồ Chí Minh, 72523, Việt Nam | — |
| Nước Mắm Phú Quốc Thịnh Phát (cơ sở TP.HCM) | `nuoc-mam-phu-quoc-thinh-phat-co-so-tp-hcm-109d-40e2-lac-long-quan` | ✅ accept | new | 1 | 0 | street · geocoder 10.7722380,106.6461320 | Lạc Long Quân, Khu phố 4, Phường Hòa Bình, Thành phố Hồ Chí Minh, 72623, Việt Nam | — |

## Importer output

```
✓ shopping: 4 added, 0 updated, 0 errors, 2 venues skipped — written
  · skipped Hạnh Phúc Ceramic Store: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Phú Nhuận than Quận 1 — exact location unconfirmed
  · skipped Bát Tràng Ceramic Space: intake CC-SHOP-001: coordinates: street-level pin (house number not located) lies nearer Quận 3 than Quận 1 — exact location unconfirmed
```

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
