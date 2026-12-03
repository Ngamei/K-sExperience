# Intake CC-FOOD-020 — dry run

- Experience: food · kind: venues · agent: claude-code · researched 2026-12-03
- Method: D192 round 3 for HCMC dishes without a place: guides and listings naming the dish at an addressed venue (read in full where the site opened). Reviewed by Claude Code.
- Result: **1 accepted, 0 rejected, 1 warnings** (2026-12-03T17:34:00.293Z)

## Warnings

- CC-FOOD-020 was already imported — re-import is idempotent (same ids merge)

| Venue | Id | Decision | Action | Offerings | Priced | Pin | Geocoder match | Reasons / warnings |
| --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| Heo quay Tây Bắc Mr Nhoi | `heo-quay-tay-bac-mr-nhoi-110b-ngo-thi-thu-minh` | ✅ accept | merge | 1 | 0 | street · geocoder 10.7967710,106.6627700 | Ngô Thị Thu Minh, Khu phố 11, Phường Tân Sơn Hòa, Thành phố Hồ Chí Minh, 72122, Việt Nam | shares an identical street-level point with Bánh Canh Cua Cô Dần (food) — location approximate (house number not mapped) |

Dry run only — nothing was written. Re-run with `--apply` to import the accepted records.
