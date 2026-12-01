# Intake CC-CAT-004 — applied

- Experience: food · kind: catalogue · agent: claude-code · researched 2026-12-01
- Method: PO feedback (2026-12-01): Bánh canh cua showed 'No regional variations' and a vague region-wide origin. The seven bánh canh dishes (cua, Nam Phổ, hẹ Phú Yên, chả cá Phan Thiết, ghẹ Vũng Tàu, Trảng Bàng, Bến Có) form one family `banh-canh` (rule 6: separate dishes linked by family), so each dish page lists the others. Bánh canh cua's origin becomes TP. Hồ Chí Minh only (still 'associated' — no source claims it was born there; the separate Đông Nam Bộ region entry was redundant). Every other field is copied unchanged from the catalogue; the merge only overwrites fields a row provides.
- Result: **7 accepted, 0 rejected, 0 warnings** (2026-12-01T16:46:09.455Z)

## Catalogue importer output

```
! row 1 (Bánh canh cua): No primary origin; dish will be placed at its first associated origin
! row 1 (Bánh canh cua): Missing English or Vietnamese description
! row 2 (Bánh canh Nam Phổ): Missing English or Vietnamese description
! row 3 (Bánh canh hẹ Phú Yên): Missing English or Vietnamese description
! row 4 (Bánh canh chả cá Phan Thiết): Missing English or Vietnamese description
! row 5 (Bánh canh ghẹ Vũng Tàu): Missing English or Vietnamese description
! row 6 (Bánh canh Trảng Bàng): Missing English or Vietnamese description
! row 7 (Bánh canh Bến Có): Missing English or Vietnamese description

Rows: 7  Imported: 7  Skipped: 0
merge: matched 7, added 0, kept 181, orphan links 0 → docs/IMPORT_REPORT.md
✓ wrote data/vietnamese-dishes.json
```

Full merge report: docs/IMPORT_REPORT.md

Next: `npm run db:seed-sql && npm run data:report && npm run data:coverage && npm run data:experiences && npm run data:what-to-eat && npm run exchange:export`, then `npm run qa`.
