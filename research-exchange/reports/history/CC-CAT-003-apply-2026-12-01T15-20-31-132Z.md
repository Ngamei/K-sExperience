# Intake CC-CAT-003 — applied

- Experience: food · kind: catalogue · agent: claude-code · researched 2026-12-01
- Method: PO request (2026-12-01): enrich vegetarian (chay) dishes. New dishes are taken from Vietnamese Wikipedia 'Ẩm thực chay', whose list of common Vietnamese chay dishes names phở chay, hủ tíu chay, bún riêu chay, lẩu nấm, bánh xèo chay, gỏi cuốn chay, cơm tấm chay…; Cơm chay (the everyday rice plate of chay eateries) is additionally named by toplist.vn's cơm chay list for Bình Dương (part of HCMC since 2025) Only dishes that HCMC venue sources in CC-FOOD-015 also name are added. Dietary tag is 'vegetarian', not 'vegan': Vietnamese chay food is plant-based Buddhist cooking and usually egg- and dairy-free, but no source confirms that per dish or per venue. Chay variants of a dish family are separate dishes linked by family. Origin = association with HCMC (where the venues are), not a birthplace claim. Ingredients only as the sources name them; spice level, meal times and prices omitted.
- Result: **6 accepted, 0 rejected, 0 warnings** (2026-12-01T15:20:31.132Z)

## Catalogue importer output

```
! row 1 (Cơm chay): No primary origin; dish will be placed at its first associated origin
! row 2 (Lẩu nấm chay): No primary origin; dish will be placed at its first associated origin
! row 3 (Bánh xèo chay): No primary origin; dish will be placed at its first associated origin
! row 4 (Gỏi cuốn chay): No primary origin; dish will be placed at its first associated origin
! row 5 (Cơm tấm chay): No primary origin; dish will be placed at its first associated origin
! row 6 (Hủ tiếu chay): No primary origin; dish will be placed at its first associated origin
! row 0: Family "banh-xeo" has a single member
! row 0: Family "hu-tieu" has a single member

Rows: 6  Imported: 6  Skipped: 0
merge: matched 0, added 6, kept 182, orphan links 0 → docs/IMPORT_REPORT.md
✓ wrote data/vietnamese-dishes.json
```

Full merge report: docs/IMPORT_REPORT.md

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
