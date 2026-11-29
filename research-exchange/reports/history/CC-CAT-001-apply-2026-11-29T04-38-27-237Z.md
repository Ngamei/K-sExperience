# Intake CC-CAT-001 — applied

- Experience: food · kind: catalogue · agent: claude-code · researched 2026-11-29
- Method: PO correction (2026-11-29): 'Bánh trôi bánh chay' is two dishes. The existing id banh-troi-banh-chay is kept (saved items, history and URLs reference it) and renamed to Bánh chay, the dish its photo shows (Commons 'Banhchay.JPG'); Bánh trôi is added as a new dish. Facts are only those already in the original catalogue entry (glutinous rice; palm-sugar filling for bánh trôi, mung-bean filling for bánh chay; Hà Nội; Hàn Thực festival). No new sources.
- Result: **2 accepted, 0 rejected, 0 warnings** (2026-11-29T04:38:27.237Z)

## Catalogue importer output

```
Rows: 2  Imported: 2  Skipped: 0
merge: matched 1, added 1, kept 179, orphan links 0 → docs/IMPORT_REPORT.md
✓ wrote data/vietnamese-dishes.json
```

Full merge report: docs/IMPORT_REPORT.md

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
