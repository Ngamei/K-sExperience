# PR #16 — intake dry run against `main` (Sprint 5 D4, 2026-11-30)

**PR:** Ngamei/K-sExperience#16 (draft, branch `codex/google-maps-venue-review`, opened 2026-11-28) — "Import Google Maps venue batches PO-GMAPS-002 and PO-GMAPS-003".
**Base used:** `main` @ `50f4e26` (after #21 and #24). **How:** a throwaway worktree of `main`; the PR's two research inputs (`research-exchange/inbox/PO-GMAPS-002.json`, `-003.json`) copied under non-clashing ids `PO-GMAPS-PR-002` / `PO-GMAPS-PR-003`; `node scripts/ts.mjs scripts/intake.ts <file>` (default = dry run: validate, geocode, report — nothing written to `data/`). Nothing from this run was committed.

## Result

| Check | Result |
| --- | --- |
| Format / schema / boundary / evidence-level validation | ✅ **22 / 22 accepted, 0 rejected** (15 + 7), 1 warning per file |
| New vs existing on today's `main` | all **22 new** establishments, 22 new dish links (the venues `main` imported under the same batch names are different ones) |
| Duplicates of existing venues (same Maps link, or ≤ 40 m) | **none** — one neighbour 24 m away on Hồ Bá Kiện is a different shop at a different number |
| Pins | all **exact**, each with a Google Maps place (share) link |
| Prices | **0** priced links |
| Inside the pilot catchments (District 1 – CBD, Thảo Điền) | **0** — PR #16 does not move the pilot gate |
| Dish evidence | every link = the venue's Google Maps place page naming the dish (venue name or menu), status `source-listed` — **meets D79** |

## Against the rubric (D79 — confirmed by the PO 2026-11-30)

> A Google Maps listing that names the dish (business name, Maps menu / menu highlights or owner description) is `published-source` evidence for `source-listed`; review-only mentions stay `candidate`.

- **All 22 links meet D79** as `source-listed`: each cites the venue's own Google Maps place page, and the dish is named by the venue name or menu (batch method notes). Same standard as the Google Maps venues already on `main` (#21, #24).
- **Address + pin:** exact pins with Maps place links for all 22.
- They are **not** "verified" and carry **no prices**, so none would count towards the pilot gate (which needs a confirmed price and hours) — and none is in a pilot catchment anyway.

## Why PR #16 should not be merged as it is

1. **Batch-id clash.** `main` already has *different* batches named `PO-GMAPS-002` (#21, 92 venues) and `PO-GMAPS-003` (#24, 13 venues). Merging would overwrite their inbox files, reports and audit history.
2. **Stale against `main`.** GitHub reports it as conflicting (`dirty`); its generated files (seed, reports, exports) predate #19–#25.

## Recommendation (PO decides)

- The content is acceptable under D79. **Close PR #16** (it cannot merge: batch-id clash + stale generated files) and **re-import its two inbox files as new batches on current `main`** — `PO-GMAPS-004` (15 venues) and `PO-GMAPS-005` (7 venues): `npm run intake -- research-exchange/inbox/PO-GMAPS-004.json --apply`, same for 005, then the usual generators and `npm run qa`. Expected: +22 venues, +22 `source-listed` links, 0 prices, no pilot impact.
- This is a data change to `main` (a production deploy), so it waits for the PO's go-ahead; it is not pilot work (that is `docs/PILOT_READINESS.md`).

## Outcome (2026-11-30)

PR #16 was closed automatically when #28 merged (its description said "close #16", which GitHub treats as a closing keyword — an unintended side effect). On the PO's go-ahead the two inbox files were re-imported on `main` @ `48f4508` as **PO-GMAPS-004** (15 records) and **PO-GMAPS-005** (7): 22/22 accepted → **18 new venues + 22 dish links**. Four records matched venues added to `main` since the dry run (toplist.vn import, #26): the importer added their dish links and left the venue records unchanged (verified field by field).
