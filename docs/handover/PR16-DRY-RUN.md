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
| Dish evidence | **every link = the Google Maps listing only** ("venue names or menus" seen on Maps), status `source-listed` |

## Against the rubric (plan D79, recommended answer — needs PO confirmation, D91)

> A Maps place entry can support the address and pin. Dish availability needs a dated branch menu, a delivery listing or a first-hand visit.

- **Address + pin: pass** for all 22 (exact pin + Maps place link).
- **Dish availability: none of the 22 links meets the rubric** — the only evidence is the Maps listing. They are the same standard as the 92 Google Maps venues already on `main` from #21 (`source-listed`), which the app labels as "listed by published sources", never "verified".

## Why PR #16 should not be merged as it is

1. **Batch-id clash.** `main` already has *different* batches named `PO-GMAPS-002` (#21, 92 venues) and `PO-GMAPS-003` (#24, 13 venues). Merging would overwrite their inbox files, reports and audit history.
2. **Stale against `main`.** GitHub reports it as conflicting (`dirty`); its generated files (seed, reports, exports) predate #19–#25.

## Recommendation (PO decides)

- **Close PR #16** and, if the PO wants these 22 venues, **re-import the two inbox files as new batches on current `main`** — e.g. `PO-GMAPS-004` and `PO-GMAPS-005` (`npm run intake -- research-exchange/inbox/PO-GMAPS-004.json --apply`). Expected result: 22 new venues, 22 `source-listed` links, 0 prices, no pilot impact.
- Or **hold** them until research adds a dated menu / delivery listing for each dish link, so they meet the rubric.
- Either way they are not pilot venues: the pilot's work is in `docs/PILOT_READINESS.md`.
