# Intake CC-CAT-002 — applied

- Experience: food · kind: catalogue · agent: claude-code · researched 2026-12-01
- Method: PO request (2026-12-01): add Bánh canh cua, a Saigon street-food staple missing from the catalogue (only regional bánh canh variants — ghẹ Vũng Tàu, Nam Phổ, Trảng Bàng… — existed). Kept separate from Bánh canh ghẹ Vũng Tàu (swimming crab, regional dish). Facts from English Wikipedia 'Bánh canh' (variant list: 'a rich, thick crab soup, often with the addition of quail eggs'; origin of bánh canh in Đông Nam Bộ per Vietnamese Wikipedia) and the VnExpress recipe it cites. Origin is an association with the South-east / Saigon, not a birthplace claim. Spice level, meal times and prices omitted (not sourced).
- Result: **1 accepted, 0 rejected, 0 warnings** (2026-12-01T15:20:27.956Z)

## Catalogue importer output

```
! row 1 (Bánh canh cua): No primary origin; dish will be placed at its first associated origin

Rows: 1  Imported: 1  Skipped: 0
merge: matched 0, added 1, kept 181, orphan links 0 → docs/IMPORT_REPORT.md
✓ wrote data/vietnamese-dishes.json
```

Full merge report: docs/IMPORT_REPORT.md

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
