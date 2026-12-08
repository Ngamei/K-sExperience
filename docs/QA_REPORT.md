# QA report

## Full story format, NFRs, notifications, manual QA — D210 (2026-12-08, branch `claude/charming-feynman-4m4432`, `main` @ `76f1095`)
- Docs, the coverage script and its tests, plus a test fix (below). No app code, no migration.
- `npm run qa`, first run: typecheck ✓ · lint ✓ · unit + integration **509/509** (65 files; `stories-coverage.test.ts` now 17 tests) · build ✓ · `test:e2e` **235 passed** · `test:e2e-auth` **122 passed, 6 failed**.
- **Cause of the 6 failures (already on `main`, not from this change):** the run crossed midnight into **Wednesday** in HCMC. The tests book the `wed-18:00` class, so the booking was correctly listed under the owner's **Today** list. The tests looked only in **Upcoming**: `booking-instant` “Book now with prepayment”, `booking-prepay` “unpaid in time → expired”, `payments-notify` “auto-confirm”, each on desktop and mobile. They failed every Wednesday (HCMC time).
- **Fix:** those assertions accept the booking in Today or Upcoming and still require `confirmed` (`e2e-auth/{booking-instant,booking-prepay,payments-notify,bookings}.spec.ts`). The four files: **22/22 passed**. The full `test:e2e-auth` then gave **128 passed**, and `test:e2e-modules` **74 passed**. eslint ✓ on the changed files; typecheck ✓.
- A unit-test fixture contained `[US-9.2]` and was auto-linked to the real story; it now uses a made-up ID. Unit + integration re-run: **509/509**.
- `npm run stories:coverage` → **90 stories** (72 approved, 18 proposed):
  - implemented: 63 yes, 9 partial, 18 no;
  - test linked: 64; automated passed: 64 (0 failed);
  - manual QA: 0; production: 0.
- Story completeness: acceptance criteria 90/90; preconditions, permissions and error cases only on the new stories. ChatGPT is filling in the original 73 (STORY-08, brief `research-exchange/briefs/STORY-08-CHATGPT.md`).

## Requirements in the repo + story coverage — D209 (2026-12-08, branch `claude/charming-feynman-4m4432`, from `main` @ `76f1095`)
- Documentation only, plus a report script and test-reporter settings: no app code, no migration.
- `npm run qa` (exit 0):
  - typecheck ✓ · lint ✓
  - unit + integration **505/505** (65 files, including the new `tests/unit/stories-coverage.test.ts`, 12 tests)
  - build ✓ · `build:e2e` ✓
  - `test:e2e` **235 passed** · `test:e2e-auth` **128 passed** · `test:e2e-modules` **74 passed**
- The JSON reporters now also write `reports/test-results/{vitest,playwright-main,playwright-auth,playwright-modules}.json` (git-ignored).
- After the run, a test fixture that falsely linked to US-1.2 was renamed to a made-up ID. Re-run: unit + integration **505/505**, typecheck ✓, eslint ✓ on the changed files.
- `npm run stories:coverage` → **73 stories** (62 approved, 11 proposed):
  - **1 · implemented:** 55 yes, 7 partial, 11 no (all 11 are proposed).
  - **2 · test linked:** 57.
  - **3 · automated passed:** 57 (0 failed).
  - **4 · manual QA:** 0.
  - **5 · production:** 0. Levels 4 and 5 need dated records from QA / the PO.
- **Built but with no linked test** (STORY-02): US-4.4, US-4.9, US-5.2, US-5.4, US-9.11.

## Eat today filter audit + fixes — D208 (2026-12-04, branch `claude/adoring-mccarthy-9r0toc`, `main` @ `f3ceade` merged in; was D203 → D206 → D207, renumbered — D203–D207 taken on main)
- **Audit** (vitest script over the real data, lunch, Bến Thành, 2026-12-04 12:00; script not committed): diet 0 violations for all 7 preferences; distance ≤2/5/10 km never shows a farther place; open now never keeps a known-closed place (hours known for 300/1,053 places); allergens remove 3–33 dishes; spice limits drop unknown-spice dishes (49/204) by design. Weak/empty: meal is ranking-only (Lunch: 56 of 135 placed dishes fit; "Only lunch" narrows); budget — price tier on 22/1,053 places, Under 30k leaves 133/135 shown branches "unconfirmed"; dine-in = takeaway = delivery (0 places with delivery links); atmosphere — 0 places with atmosphere; office lunch = everyday top 6; goals barely change the top 6.
- **After the fix:** "thịt heo" excludes 58 dishes (was 1), "tôm" = "shrimp" (24), "nghêu" 3 (was 0); taste umami/herbal/rich/sweet/sour/savory → 6/6 matches in the top 6 (was 3–5/6), salty 0→2/6, spicy 1→3/6; protein poultry 3→6/6, fish 4→6/6, egg 2→4/6.
- Phone check (iPhone 13 emulation): How → "Takeaway · not enough data yet", "Delivery · not enough data yet"; Atmosphere shows the note.
- `npm run qa` (exit 0): typecheck ✓, lint ✓, unit+integration **461/461** (60 files, incl. new `tests/unit/ingredient-terms.test.ts`), build ✓, `test:e2e` **235 passed** (incl. new D208 test), `test:e2e-auth` **118 passed**, `test:e2e-modules` **74 passed**.
- After merging `main` @ `f3ceade`: `npm run qa` (exit 0) — unit+integration **493/493** (64 files), build ✓, `test:e2e` **235 passed**, `test:e2e-auth` **124 passed**, `test:e2e-modules` **74 passed**.
- After merging `main` @ `964af2e` (renumbered D206 → D207): `npm run qa` (exit 0) — unit+integration **493/493** (64 files), build ✓, `test:e2e` **235 passed**, `test:e2e-auth` **128 passed**, `test:e2e-modules` **74 passed**.
- After merging `main` @ `e75b054` (D207 / migration 0044 — SQL + `tests/db/rls.sql` + docs only; renumbered D207 → D208): typecheck ✓, lint ✓, unit+integration **493/493**; full e2e/db suites left to CI on this head.

## Sample test content + PO test guide — D207, migration 0044 (2026-12-04, branch `claude/sample-test-data`, `main` @ `964af2e` (0040–0043) merged in)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` — 19 new `S44:` checks: the seed publishes only the 7 content-less `is_sample` D187 rows, leaves a sample with the PO's own draft alone, real listings' drafts / pages / history / booking settings / offers / payout accounts unchanged (fingerprint), every title + Q&A answer says [MẪU], draft = page and `partner_page_missing` = `{}` for all, Pilates offers / 4 booking settings / fake payout account / live first-visit 45.000₫ vs 450.000₫ (−90 %), promotion settings + campaigns untouched, re-run changes nothing; guests and a signed-in customer see no sample listing, page, booking facts or first-visit offer; never in `get_sponsored` (nearby / list) nor `get_weekly_picks`; only service-role can run the seed; staff see the 4 bookable classes | ✅ ALL DB TESTS PASSED (**584**) |
| 2 | Seeded content of all 8 samples parsed with the app's `PartnerContentSchema` (Zod) | ✅ 8/8 OK |
| 3 | `npm run qa` | ✅ exit 0: typecheck · lint · unit+integration **490/490** · build · `test:e2e` **233 passed** (3 skipped) · `test:e2e-auth` **128 passed** · `test:e2e-modules` **74 passed** |
| 4 | e2e-auth mock | unchanged — its own sample-studio hook already drives the booking specs; the seed is covered by row 1 |
| 5 | Live site walk-through | ⏳ PO, with `docs/PO_TEST_GUIDE.md` after the deploy |

## Dispute evidence files + Admin removes one photo — D206, migration 0043 (2026-12-04, branch `claude/partner-evidence-photo-removal`, from `main` @ `a16cdb0`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` — 23 new `E:` checks (private bucket; claimant ≤ 6 files, flat paths, non-dispute folders refused; others / current owner / public read nothing and cannot add or delete; staff read; claimant deletes while open; decided → read-only; helpers not public; photo removal: staff only, reason, unknown photo, page + draft keep order, history + owner notification, last photo drops the key) | ⏳ CI |
| 2 | `e2e-auth/partner-evidence.spec.ts` (2 tests × desktop + mobile): claimant adds a PNG + PDF, removes one, a .txt is refused; Admin sees and opens the file (signed link), cannot remove it; Admin removes one of two photos with a reason → page + draft lose exactly that photo, history keeps the reason, owner notified | ⏳ CI |
| 3 | Local: 0043 applied to PostgreSQL 16 with stand-in tables; `staff_remove_partner_photo` removed 1 → 2 → 3 photos (order kept, draft fields kept, `photos` key dropped at the end), history + `photo-removed` rows, new kind kept with the earlier ones | ✅ |
| 4 | `npm run qa` | ✅ CI on `ba47b5f` (original session could not run it locally); see row 5 |
| 5 | After merging `main` @ `029991e` (0041 → **0043**, D201 → **D206**; `exchange:export` regenerated) | ✅ `npm run test:db` ALL DB TESTS PASSED (**512**, 23 `E:`) · `npm run qa` exit 0: typecheck · lint · unit+integration **458/458** · build · `test:e2e` **233 passed** (3 skipped) · `test:e2e-auth` **122 passed** (incl. `partner-evidence.spec.ts`) · `test:e2e-modules` **74 passed** |
| 6 | After merging `main` @ `f3ceade` (#80 0040 · #83 0041 · #84 0042 landed; `exchange:export` regenerated) | ✅ `npm run test:db` ALL DB TESTS PASSED (**565**: 23 `E:` + 0042's `AC:`/`EM:`; 0042's `booking-auto-paid` notice still accepted after 0043 rewrites the kind check) · `npm run qa` exit 0: typecheck · lint · unit+integration **490/490** · build · `test:e2e` **233 passed** (3 skipped) · `test:e2e-auth` **128 passed** · `test:e2e-modules` **74 passed** |

## Auto-confirm (SePay) + booking e-mails (Resend) — D205, migration 0042 (2026-12-04, branch `claude/payments-notify`, merged with `main` @ `ad542d3`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (PostgreSQL 16 + PostGIS) | ✅ ALL DB TESTS PASSED (**520**); 22 new `AC:` checks — off by default; on needs key + payout account; owner-only key (letters+digits, shown once, hash + hint only); customers / managers refused where expected; `booking_auto_confirm` not executable by anon / authenticated, executable by service_role; unknown or replaced key → `bad_key`, not logged; wrong amount / other account / foreign code → logged, booking still held, nothing charged; right code (lower-case, dash-less) + amount + spaced account → confirmed, `paid_marked_by` null; same SePay id → `duplicate`; second transfer → `already_paid`; ad-attributed booking charged **exactly once**; `booking-auto-paid` notice to owner + manager; turned off → `disabled`; late transfer with room → confirmed; last outcome visible to managers. 9 new `EM:` checks — studio e-mail per owner/manager, customer "confirmed" e-mail, earlier flows queued, no e-mail for a held place, outbox staff-only, opt-out skipped, claim returns e-mail + booking facts, a sent row is never claimed again |
| 2 | `tests/unit/sepay-webhook.test.ts` | ✅ 10 tests — SePay **doc sample** (verbatim from github.com/sepayvn/laravel-sepay README) + derived variants: API-Key header forms, booking-code extraction (no false matches), refusals |
| 3 | `tests/unit/email-templates.test.ts` | ✅ 6 tests — VI + EN for all 12 kinds, HCMC time, amount + transfer message, studio / customer links, HTML escaping, one-line subjects |
| 4 | `e2e-auth/payments-notify.spec.ts` | ✅ 2 tests × desktop + mobile: owner adds payout account → creates key (shown once, then hint) → turns on → Book now held → wrong amount / wrong key do nothing → matching transfer (mock `/__sepay`) confirms → owner turns off; Profile e-mail opt-out persists |
| 5 | Deno `deno check` of both Edge Functions (deno 2.9.6, supabase-js from jsr) + local smoke of `payment-webhook` against a stub RPC server | ✅ confirmed → 200 `{"success":true}`; bad / missing key → 401; money out → 200 `ignored_out`; RPC parameters as in the SQL signature |
| 6 | `npm run qa` | ✅ exit 0 — typecheck · lint · **474** unit/integration · build · e2e **231** + 3 skipped · auth e2e **122** · modules e2e **74** |
| 7 | Follow-up: EN price unit (`src/lib/i18n/unit.ts`, "buổi" → "session", "người" → "person", owner's own text unchanged) + renumber D202 → D205 | ✅ unit `unit-label.test.ts` (2); auth e2e `payments-notify` asserts "/ session" on the page and "450.000₫/ session" in the sheet; `npm run qa` exit 0 — **476** unit/integration · e2e **231** + 3 skipped · auth e2e **122** · modules e2e **74** |
| 8 | After merging `main` @ `527b39a` (#80 0040, #83 0041) | ✅ `npm run test:db` ALL DB TESTS PASSED (**542**); `npm run qa`: typecheck · lint · **490** unit/integration · build · e2e **233** + 3 skipped · auth e2e **124** · modules e2e 73 + 1 timing flake (`business-profiles` cafe hero image `naturalWidth` read before load; unrelated) → re-run `npm run test:e2e-modules` **74/74**. An earlier run hit the same kind of image-load flake in `e2e/business-profile.spec.ts` (re-run 12/12). |

Not verified: the live Supabase project (merge applies 0042; the two Edge Functions need the PO's manual deploy); real SePay / Resend deliveries (need the PO's accounts and secrets, `docs/PAYMENTS_NOTIFY.md`); vendor pages (sepay.vn, resend.com, payos.vn) were blocked from the build environment.
## Promotion presets + first-visit cap 90 % + package rule — D204, migration 0041 (2026-12-04, branch `claude/promotion-presets`, `main` @ `df0d7e4` (#80, 0040) merged in)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (PostgreSQL 16 + PostGIS) | ✅ ALL DB TESTS PASSED (**511**, incl. #80's `WP:`); 11 new `D204:` checks — no preset default daily cap until staff set one; admin sets it (other settings kept); < 1.000₫ refused; an owner cannot set it but reads it; first-visit cap is 90 % after 0041; **91 % refused, 90 % allowed**; a package without a link is refused with no K's-booked class (incl. by-appointment) and allowed with one; a page with a K's-booked class publishes a package without a link |
| 2 | `tests/unit/promotion-presets.test.ts` | ✅ 10 tests — each preset → exact `save_campaign` payload (pay model, placements, radius, offer: first-visit class → trial → venue); blocks (promotion off, staff price null, no trial); default daily cap (null → owner chooses, raised to one charge); estimates from staff prices only; saved campaign → preset; "Gợi ý tuần này" (staff weekly price only, next open week); cap 90 % (45.000/450.000 ok, 40.500 refused) |
| 3 | `tests/unit/partner-content.test.ts` | ✅ + D204 package rule (`offerMissing` / `pageBooksOnKs`) |
| 4 | `e2e-auth/promotion.spec.ts` (desktop + mobile, `sample-pilates-studio`) | ✅ Admin sets the default daily cap; owner sees presets, "Khách mới" picked, cap prefilled 200.000, estimate 50.000/booking · 4/day · balance 10, "Lớp thử" blocked (no trial); start → mock campaign `per_booking`, `["nearby"]`, 2 km, cap 200.000; reload → recognised as its preset; "Tăng lượt xem" → `per_tap`, both placements; "Gợi ý tuần này" → 300.000/week, balance covers 1, buys the next open week (sample refused); "Tự chọn" → full form, pause/resume as before |
| 5 | `e2e-auth/booking-prepay.spec.ts` (desktop + mobile) | ✅ first-visit form shows "tối đa giảm 90%"; 35.000 of 450.000 (−92 %) refused + save disabled; 45.000 (−90 %) saved and booked |
| 6 | `e2e-auth/bookings.spec.ts` D198 (desktop + mobile) | ✅ the package needs a link until a class is booked on K's, then publishes without one; public page shows "Mua tại studio" with no outside link |
| 7 | `npm run qa` | ✅ exit 0 — typecheck · lint · **472** unit/integration · build · e2e **233** + 3 skipped · auth e2e **120** · modules e2e **74** |

Not verified: the live Supabase project (0041 applies on merge to `main`, after 0040, D65).
## Ad map pins + "Gợi ý tuần này" — D203, migration 0040 (2026-12-04, branch `claude/promo-map-pins-weekly`, from `main` @ `a16cdb0`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (11 new `WP:` checks: max per area, one view per viewer, both weekly places near the point, `exclude`, far point / other placement, samples never, a tap counted but never charged, hidden page drops out, anon-callable, off → empty) | ✅ CI on `e6e6623`; after merging `main` @ `029991e`: ALL DB TESTS PASSED (**500**, 11 `WP:`) (`supabase-deploy.yml` → test:db on the PR) |
| 2 | `tests/unit/sponsored.test.ts` (+3 `withWeeklyBlock` tests) | ✅ CI on `e6e6623`; locally after the merge (rows 1, 5) |
| 3 | `e2e-auth/promotion.spec.ts` new test: top ad + block after the 8th result holding the two weekly places, organic order unchanged, "weekly spot" explanation, 3 labelled map callouts, opening one counts a slot tap and opens the place, off → nothing | ✅ CI on `e6e6623`; locally after the merge (rows 1, 5) |
| 4 | `npm run qa` | ✅ CI on `e6e6623` (original session could not run it locally); see row 5 |
| 5 | After merging `main` @ `029991e` (D200 → **D203**; `exchange:export` regenerated): `npm run qa` | ✅ typecheck · lint · unit+integration **461/461** (59 files) · build · `test:e2e` **233 passed** · `test:e2e-auth` **120 passed** (incl. PROMO-06) · `test:e2e-modules` **74 passed** (auth + modules steps re-run separately after a 30-min tool time-out; no failures) |

Not verified: the live Supabase project (merge to `main` applies 0040, D65); promotion stays off until the PO sets prices.

## Eat today: savoury dishes and sweets & snacks shown apart — D202 (2026-12-04, branch `claude/adoring-mccarthy-9r0toc`, from `main` @ `2b2ac6a`)
- Browser check (Playwright 1280×900, `next dev`, clock 12:00 HCMC): Lunch + Office lunch + Under 50k + No pork + Vegan, Show all → headings **Savoury dishes**, **Sweets & snacks**; card order `savory | sweet sweet sweet snack sweet snack sweet` (was mixed). Default lunch (all savoury) shows no headings.
- `npm run qa` (exit 0): typecheck ✓, lint ✓, unit+integration **458/458**, build ✓, `test:e2e` **233 passed** (incl. the updated D157/D163/D202 test), `test:e2e-auth` **118 passed**, `test:e2e-modules` **74 passed**.

## Eat today: filter pills keep their size (D200) + Surprise me follows the filters (D201) (2026-12-04, branch `claude/adoring-mccarthy-9r0toc`, `main` @ `61a59ae` merged in, head `c3a931d`)
- D200 phone check (Playwright, iPhone 13 emulation, `next dev`): opened Filters, tapped each of the 30 option pills; **0 changed width** (before the fix a chosen pill grew ~18 px because of the inner ✓). All pills in the panel are 32 px tall (top section was 36 px).
- D201 phone check (same setup, clock 12:00 HCMC): default lunch deck 104 dishes; + Office lunch, Under 100k, ≤ 2 km → **35**, every one in the filtered suggestions, every place shown ≤ 1.9 km; + Vegan → no cards, button disabled, "change a filter" note. New e2e `D201: Surprise me follows the chosen filters` (`e2e/what-to-eat.spec.ts`).
- `npm run qa` (exit 0): typecheck ✓, lint ✓, unit+integration **458/458** (59 files), build ✓, `test:e2e` **233 passed**, `test:e2e-auth` **118 passed**, `test:e2e-modules` **74 passed**.

## KEX-SEC-01 live checks on production — issue #4, AUTH_CHECKLIST D2/D3 (2026-12-04, branch `claude/issue4-live-checks`, `main` @ `a16cdb0`)

Target: https://k-s-experience.vercel.app (deployment `dpl_3vu2HN9bhrXFpBDc4T9sR7NesE2s`), Supabase project `aibainipwgqbluhnqepu`.
**Read-only:** no account created, no data changed, no service-role key; only the public publishable key from the site bundle.
Issue #4 was already closed (2026-12-03) when these checks ran; they are the independent live evidence for D2/D3.

| # | Check | Command / request | Result |
| --- | --- | --- | --- |
| 1 | **Guest** `/admin/` + deep links `#partners #users #system #catalogue #promotion #bookings`, desktop 1280×900 + mobile 390×844 (Chromium, signed out) | Playwright: `page.goto('/admin/<hash>')`, wait for network idle + 2.5 s, read `[data-testid=admin-locked]` and count the Admin testids (`admin-nav`, `admin-section-overview`, `admin-kpis`, `admin-modes`, `admin-save`, `admin-coverage`, `admin-system`, `admin-users`, `admin-memberships`) | ✅ **PASS** — 14/14 pages: `admin-locked` `data-state="guest"`, text "Access denied. Sign in with a staff account to open the Admin Portal."; every Admin testid count **0**; `/settings/` has no `admin-link`; **0 console errors**. Only public catalogue tables were requested (`regions`, `provinces`, `dishes`, `dish_origins`, `dish_photos`, `dish_sources`, `restaurants`, `establishment_experiences`, `restaurant_sources`, `dish_restaurant_links`). Screenshots: `docs/screenshots/kex-sec-01-live/guest-desktop-admin.png`, `guest-mobile-admin.png` |
| 2 | **Anon REST bypass** — every table in `supabase/migrations` (53 live; `user_saved`, `user_tried`, `user_collections`, `user_collection_items` → 404 PGRST205, no longer exist) | `node scripts/live-anon-rls-probe.mjs` — per table: `GET /rest/v1/<t>?select=*&limit=1`; `POST /rest/v1/<t>` with the NOT NULL key columns set to `null` (cannot succeed; `restaurants` gets an HCMC point and `offerings` a real item/venue pair so the validation triggers pass and RLS decides); `PATCH` + `DELETE /rest/v1/<t>?<key>=eq.__kex_sec_probe_none__` (or the zero UUID / -1) | ✅ **PASS** — staff/private tables return **0 rows**: `user_roles`, `content_audit`, `user_profiles`, `user_preferences`, `saved_experiences`, `experience_history`, `tasting_notes`, `user_media`, `user_achievements`, `user_memberships`, `menu_unlocks`, `founding_claims`, `info_reports`, `partner_access`, `partner_notifications`, `partner_invitations`, `partner_invitation_requests`, `partner_drafts`, `partner_publication_history`, `partner_transfers`, `partner_disputes`, `partner_business_submissions`, `bookings`, `promotion_settings`, `promotion_campaigns`, `promotion_ledger`, `promotion_topups`, `promotion_weekly_slots`, `promotion_events`, `partner_payout_accounts`, `first_visit_offers`. Public-by-design tables return rows (catalogue, `membership_settings`, `membership_limits`, `founding_programme`, `partner_settings`, `partner_publications`, `booking_settings`, `booking_admin_settings`, `venue_photos`, `service_areas`). **Every INSERT refused**: `401 42501 new row violates row-level security policy` (or `permission denied for table` where the grant is revoked: `menu_unlocks`, `founding_claims`, `partner_*`); `info_reports` (anon insert allowed by design, D4) → `409 23503 unknown_establishment`. UPDATE/DELETE on a non-existent key → `204` (nothing matched) or `401 42501 permission denied` |
| 3 | **Anon staff RPCs** with non-existent / invalid arguments | same script — `POST /rest/v1/rpc/<fn>` for `staff_user_emails`, `create_partner_invitation`, `revoke_partner_invitation`, `decline_partner_invitation_request`, `set_partner_request_checks`, `set_partner_business_checks`, `link_partner_business`, `decline_partner_business`, `decide_partner_transfer`, `decide_partner_dispute`, `set_partner_page_hidden`, `remove_partner_update`, `staff_credit_topup`, `staff_verify_payout_account`, `staff_adjust_balance`, `staff_promotion_booking`, `staff_save_promotion_settings`, `staff_set_booking_admin`, `mark_booking_paid`, `payout_account`, `set_payout_account`, `create_topup`, `promotion_stats`, `partner_bookings`, `my_partner_listings`, `my_member_tier` | ✅ **PASS** — all 26 → `401 42501 permission denied for function …`; `is_editor`, `is_staff`, `is_admin` → `200 false` |
| 4 | D1 spot check — secret key in the `/admin/` bundle (18 chunks) | `grep -E 'sb_secret_[A-Za-z0-9]|service_role'` over the downloaded chunks | ✅ no key; the only hit is supabase-js's `startsWith("sb_secret_")` helper. Publishable key `sb_publishable_…` present (expected) |
| 5 | Non-editor + editor on the real site | `scripts/live-admin-access-check.mjs` (PO runs it with their own sessions; steps in `docs/AUTH_CHECKLIST.md` → *D2/D3 signed-in steps*) | ⬜ **PO** — needs real accounts; not created by Claude Code. Script verified to the sign-in step against production (usage error; a wrong password is refused with "Invalid login credentials") |
| 6 | `npm run qa` (branch = `main` @ `a16cdb0` + these docs/scripts); `npx eslint` on the two new scripts | ✅ exit 0 — typecheck · lint · **457** unit/integration (58 files) · build · e2e **231** + 3 skipped · auth e2e **118** · modules e2e **74**; eslint clean |
| 7 | `npm run qa` after merging `main` @ `ad542d3` | ✅ exit 0 — typecheck · lint · **458** unit/integration (59 files) · build · e2e **231** + 3 skipped · auth e2e **118** · modules e2e **74** |

Observations (no staff data exposed; follow-ups, not blockers):
- **O1** `content_audit` read by anon **without a filter** → `500 57014 canceling statement due to statement timeout` after ≈ 4 s (the anon statement timeout). With `order=id.desc&limit=1` → `200 []` in 0.4 s; `id=eq.1` → `200 []` in 0.8 s. No rows leak, but any visitor can make the database run a statement until the anon timeout. Suggest `EXPLAIN` as anon in the SQL editor and, if it is the `(select is_staff())` policy scanning the table, revoke `select` on `content_audit` from `anon` (staff are always `authenticated`).
- **O2** `booking_settings.updated_by` (the account id of the studio user who saved the settings) is readable by anon together with the public settings (1 row has it set). An account id is not a credential and every RPC is caller-bound (KEX-01), but D189 keeps account ids away from other parties — suggest a column-level grant or omitting `updated_by` from the public read. `membership_settings`, `founding_programme`, `booking_admin_settings` expose an `updated_by` column too (currently null).
- Limits: UPDATE/DELETE were sent only with a non-existent key (by instruction), so for publicly readable tables they show "no effect", not RLS denial; RLS denial of real-row updates is covered by `npm run test:db` (KEX-SEC-01 block in `tests/db/rls.sql`) and by the INSERT results above.

## Ward labels for 128 more Food venues (2026-12-03, branch `claude/blissful-bardeen-euyn3v`)

PO asked to fix the ~130 Food venues whose neighbourhood showed the city ("TP. Hồ Chí Minh") — the known issue in the Pasteur Street entry below. Traced to geocodes with no `ward`: PO-GMAPS-002 (92), PO-GMAPS-003 (13), PO-GMAPS-004 (11), PO-GMAPS-005 (7), CC-FOOD-014 (7).

| # | Check | Result |
| --- | --- | --- |
| 1 | Nominatim reverse lookup of each stored point (zoom 18, 1 req/s, cached) | 128 exact pins → 125 with `suburb`/`quarter`/`city_district`/`town` + 3 communes from `village` (Xã Bình Khánh, Xã Bình Hưng, Xã Bà Điểm); OSM object recorded in `wardSource` |
| 2 | `npm run data:restaurants` diff vs `main` @ `6eeba0a` | ✅ same 1052 ids; the **only** field changed is `neighbourhood`, on exactly 128 venues; 72 distinct wards/communes, all "Phường …"/"Xã …" (incl. former Bình Dương / Bà Rịa–Vũng Tàu wards inside the merged city) |
| 3 | Skipped on purpose | 2 street-level pins (`chau-banh-canh-cua-tom-tich-217-trung-my-tan-xuan`, `chi-trang-banh-canh-cua-2-7-song-hanh`) stay "TP. Hồ Chí Minh" — a reverse lookup of an approximate point could name the wrong ward |
| 4 | `tests/unit/venue-wards.test.ts` (new) | ✅ no exact-pin venue shows the city; fails on `main` before this change (128 ids) |
| 5 | Generators | `data:validate` ✅ · `db:seed-sql`, `data:report`, `data:coverage`, `data:what-to-eat`, `data:neighbourhoods`, `data:food-coverage`, `data:gaps`, `data:profile-completeness`, `data:pilot`, `data:pilot-brief`, `exchange:export` — changed: `supabase/seed.sql`, `docs/NEIGHBOURHOOD_COVERAGE.md`, `research-exchange/exports/establishments.csv` |
| 6 | `npm run db:pull` | not run — no Supabase credentials in this session |
| 7 | `npm run qa` (on `main` @ `6eeba0a`) | ✅ exit 0 — typecheck · lint · **446** unit/integration · build · e2e **231** + 3 skipped · auth e2e **106** · modules e2e **74** |
| 8 | `npm run qa` after merging `main` @ `f0add9b` (#75, exchange schema regenerated) | ✅ exit 0 — typecheck · lint · **447** unit/integration · build · e2e **231** + 3 skipped · auth e2e **108** · modules e2e **74** |

PR #70 (two Pasteur taprooms), last local run before its merge (`main` @ `1cf087d`… `082c346`): `npm run qa` exit 0 — 432 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 102 ✓ · e2e-modules 74 ✓; CI green on `99cfdd5`, merged as `6eeba0a`.

**Known issue (not fixed here):** 16 Food venues show an area or pre-2025 district name instead of a ward (9 × "Thảo Điền", "Quận 7", "Quận 8", "Bình Tân", 2 × "Gò Vấp", 2 × "Tân Bình") — set by their batches, not by a missing geocode.

## Book now (instant + holds) — D197, migration 0039 (2026-12-03, branch `claude/booking-instant`, up to date with `main` @ `b273113`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (PostgreSQL 16 + PostGIS) | ✅ ALL DB TESTS PASSED (**489**); 18 new `B3:` checks — hold 5–60 min; Book now needs class times; guests see the 15-min default; at-studio Book now confirmed at once (no studio answer) and the ad-attributed one charged once at confirm; `booking-instant` notice; never overfills the owner's places; places taken from real bookings only; prepaid Book now held 15 min; pay details + "I've paid" keep it held; a held place counts and is a payment due; an unpaid hold expires and releases its place; a late payment cannot take a place someone else holds; Received confirms; cancel held / confirmed. The run now fails on a NULL check (it used to pass) |
| 2 | `tests/unit/booking-payment.test.ts` | ✅ 11 tests (+ `nextLeft` / `isWaitingForPayment`) |
| 3 | `e2e-auth/booking-instant.spec.ts` | ✅ 2 tests × desktop + mobile on `sample-pilates-studio`: Book now at the studio — "1 left" on the week grid → confirmed at once → "full" → nothing for the studio to answer; Book now prepaid — held + QR + ~15-min countdown → Received → confirmed. `bookings.spec.ts` updated: Book now enabled |
| 4 | `npm run qa` | ✅ exit 0 — typecheck · lint · **457** unit/integration · build · e2e **231** + 3 skipped · auth e2e **118** · modules e2e **74** |

Not verified: the live Supabase project (merge to `main` applies 0039, D65); auto-confirm (needs PO).

## Prepaid bookings + first-visit offer — D199, migration 0038 (2026-12-03, branch `claude/booking-prepay`, merged with `main` @ `1cf087d`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (PostgreSQL 16 + PostGIS) | ✅ ALL DB TESTS PASSED (410); 58 new `P2:` checks — payout account: bad BIN / account / name refused, managers cannot write, owners write, managers read without the staff flag, customers / guests / partners cannot read the table, no direct writes, only staff verify, changed account loses the check, removal refused while in use; prepayment needs a published price + payout account; % deposit 10–100; deposit snapshotted (30 % of 450.000₫ = 135.000₫); nothing to pay before the studio says yes; confirm → `awaiting_payment` with the 30-min deadline; only the booking's customer (and the studio) read what to pay; "I've paid" changes nothing but notifies; Received once → confirmed with who/when; waiting bookings hold their place; unpaid → expired releases it; a late payment cannot overfill, is accepted with room; first-visit: price below published (function + check), bookable class only, staff cap (admin only), −92 % shown to guests, 1 person, always full prepay, once per customer (function + unique index), places per week, attended customers refused; helpers internal; SQL amount rule = app rule |
| 2 | `tests/unit/booking-payment.test.ts` | ✅ 10 tests — amounts (full, fixed + % deposit rounding / floor / cap), discount + price checks, VietQR payload with the booking code, account names, NAPAS list, countdown, HCMC weeks |
| 3 | `e2e-auth/booking-prepay.spec.ts` | ✅ 3 tests × desktop + mobile on `sample-pilates-studio`: payout account → 30 % deposit → request (prepay note 135.000₫) → Confirm → QR payload (BIN, account, amount, code) + copy rows + countdown → I've paid → studio sees it → Received → confirmed; expiry → late Received; first-visit editor (not-below-price blocked, −92 %) → card on top → 1-person prepaid booking → "already used" |
| 4 | `npm run qa` | ✅ exit 0 — typecheck · lint · **439** unit/integration · build · e2e **231** + 3 skipped · auth e2e **108** · modules e2e **74** |
| 5 | `npm run test:db` + `npm run qa` after renumbering to **0038 / D199** and merging `main` @ `f0add9b` (0036 promotion, 0037 book-on-K's) | ✅ ALL DB TESTS PASSED (**471**; + `P2×SEAM:` an ad-attributed paid booking is charged at Received, never while waiting for payment; + notification kinds keep every earlier kind) · qa exit 0 — **456** unit/integration · e2e **231** + 3 skipped · auth e2e **114** · modules e2e **74** |
| 6 | `npm run test:db` + `npm run qa` after merging `main` @ `c569dee` (#74) | ✅ ALL DB TESTS PASSED (**471**) · qa exit 0 — **456** unit/integration · e2e **231** + 3 skipped · auth e2e **114** · modules e2e **74** |

Not verified: the live Supabase project (migration not applied — merge to `main` applies it, D65); a real bank app scanning the QR (payload format is unit-tested against the EMVCo/NAPAS layout); auto-confirm (needs PO).

## D192 venue research round 3 (2026-12-03, branch `claude/laughing-babbage-ohmvtv`, `main` @ `1cf087d` merged in)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run data:countries` with `bkk-venues-more-r3` (CC-BKK-010) + `kl-venues-more-r3` (CC-KL-010) | ✅ Bangkok 96 → 107 venues, **98/236** dishes published; KL 135 → 146 venues, **134/264**; no existing venue lost, no pin moved (diffed against the previous build); 12 leads rejected (no pinnable address: corner / alley / junction / not geocoded) |
| 2 | `npm run intake -- research-exchange/inbox/CC-FOOD-020.json --apply` | ✅ 1 accepted (Heo quay Tây Bắc Mr Nhoi → khâu nhục), warning: street-level pin (house number not mapped). HCMC **145/204** dishes with a place |
| 3 | `npm run data:validate` | ✅ 50 tests |
| 4 | `npm run qa` | ✅ exit 0 — typecheck · lint · **431** unit/integration · build · e2e **231** + 3 skipped · auth e2e **102** · modules e2e **74** |
| 5 | `npm run qa` after merging `main` @ `0ea7fe9` (ward check → renumbered D196) and `8c95a60` (0036 promotion) | ✅ exit 0 — **445** unit/integration · e2e **231** + 3 skipped · auth e2e **106** · modules e2e **74**; CI green on `1681e94` |

Not run: `npm run db:pull -- --check` (no Supabase public settings in this session).

## Ward labels for two Pasteur Street taprooms (2026-12-03, branch `claude/blissful-bardeen-euyn3v`)

PO asked to check the Bùi Viện taproom location (flagged in the D181 handover). **The pin is right.** Bars CC-BARS-003 (KEX-QA-02, 2026-11-28) replaced the street-segment point rejected in GPT-BARS-001 with OSM node 13541335701. That node is `amenity=bar`, "Pasteur Street Craft Beer", on Đường Đề Thám, Phường Bến Thành (Nominatim reverse, 2026-12-03), about 40 m from Bùi Viện. That matches the official directory entry recorded in CC-BARS-003: "212 Đề Thám, Bến Thành Ward". The node has no house number, and pasteurstreet.com is not reachable from this session, so "212" rests on the directory as recorded.

Only the ward label was wrong: two taprooms showed the city ("TP. Hồ Chí Minh"), carried over unchanged into `batch-drinks-04` (D181).

| Venue | Ward (Nominatim reverse of the stored point) | Before → after |
| --- | --- | --- |
| `pasteur-street-craft-beer-bui-vien-212-de-tham` | node 13541335701 → Phường Bến Thành | TP. Hồ Chí Minh → Phường Bến Thành |
| `pasteur-street-craft-beer-phu-my-hung-cr5-01` | way 1510577907 (Crescent Residence 5, 8 Trần Văn Trà) → Phường Tân Mỹ | TP. Hồ Chí Minh → Phường Tân Mỹ |

Changed in `data/source/venue-research/geocoded.json` only; `npm run data:restaurants` changes exactly these two `neighbourhood` values (ids, coordinates, links unchanged). Seed and exports regenerated.

**Known issue (not fixed here):** ~130 other Food venues also show "TP. Hồ Chí Minh" as their neighbourhood, mostly from Google Maps place-link batches (PO-GMAPS-*) whose geocodes carry no ward. They need a ward lookup pass from their stored coordinates.

`npm run qa` (after merging `main` @ `1cf087d`): typecheck · lint · 429 unit/integration · build ✅ · e2e 230 ✓ (3 skipped) + **1 failed**: `[mobile] business-profile.spec.ts:56` (venue photo header; not touched by this PR) timed out under full-suite load — re-run alone `--repeat-each=5`: 5/5 ✓. Auth and modules e2e did not run after the failure; CI runs the full suite.

## Promotion: self-serve prepaid balance — D190 (2026-12-03, branch `claude/promotion-balance`, migration 0036)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (after merging `main` @ `29c2c51`, with 0034) | ✅ ALL DB TESTS PASSED — 341 checks, **43 new `AD:`**: off by default (no prices / bank); top-up closed until K's bank is set; owners cannot change settings, credit their own top-up, write the ledger or call the booking-charge seam; `KSAD XXXXX` reference; credit once; balance never below 0; ledger append-only (no update / delete); placements only Nearby / category list; eligible ad shown near its area, not elsewhere / other placement; anon reads no promotion table; booking charge idempotent; daily cap stops the ad; no-show refund once; tap counted + charged once per viewer/day, none without a view; pause / resume; 3 open reports → stopped automatically, only staff resume; weekly grid 4 Mondays; slot needs balance (rolled back); weekly capacity; Monday-only weeks; another owner cannot touch my campaign; others' slots anonymous; a sample can't buy a slot and is never sponsored even with a campaign + balance; off → nothing; internal functions not executable by API roles |
| 2 | `tests/unit/vietqr.test.ts`, `tests/unit/sponsored.test.ts` | ✅ 13 — CRC16 check value 29B1; NAPAS payload fields + CRC; static vs dynamic; bad BIN/account/amount/CRC refused; Reed–Solomon matches the published 1-M example; level-M format bits match the standard table; capacities v1–10 + alignment positions; finder / timing patterns; full decode round trip (incl. mixed short/long blocks, v7 version info 0x07C94); 1 ad per 5, organic order kept |
| 3 | `e2e-auth/promotion.spec.ts` | ✅ desktop + mobile (also ×2 repeat): owner tab on `sample-pilates-studio` (coming soon while off → Admin saves test settings → VietQR payload carries K's BIN/account, amount and `KSAD` note → Admin credits → balance + history → campaign per booking ★ default, pause/resume → weekly slot refused for a sample → no ad on `/sport/nearby/`); public: one "Quảng cáo/Sponsored" card first in Nearby, organic ids unchanged, why-sheet + report dialog, off → none |
| 4 | `npm run qa` (after merging `main` @ `29c2c51`) | ✅ exit 0 — typecheck · lint · **427** unit/integration · build · e2e **231** + 3 skipped · auth e2e **96** · modules e2e **74** |

| 5 | After merging `main` @ `9efca1c` (D189 bookings, 0035) + seam wiring, at `998e7a6` | ✅ `npm run test:db` ALL DB TESTS PASSED (404; 9 new `SEAM:` — attributed booking charged once, unattributed not, empty balance never blocks the confirm, no-show refunded, seam helpers not API-callable) · `npm run qa` exit 0 — **437** unit/integration · e2e **231** + 3 skipped · auth e2e **102** · modules e2e **74** |
| 6 | CI `e2e (main)` on `998e7a6`: mobile `map.spec.ts:20` (Lai Châu chip) failed once | Not in this diff (static build: no Supabase → no sponsored query; the map is untouched); passed in every local `npm run qa`; `playwright test e2e/map.spec.ts --project=mobile --repeat-each 8` → **24 passed** at `8f2ae6a` |

| 7 | After merging `main` @ `8b89153` (#71 D192 venues), at `2abd018` | ✅ `npm run test:db` ALL DB TESTS PASSED (404) · `npm run qa` exit 0 — **444** unit/integration · e2e **231** + 3 skipped · auth e2e **106** · modules e2e **74** |

Known: the QR encoder is in-tree (`src/lib/payments/qr.ts`; an npm package install was not permitted in this session) — verified by unit tests, not yet by scanning with a phone banking app (PO/QA: scan once after real bank details are set). Prices / bank / VAT / refund terms / attribution / auto-credit: needs PO (D190).
## Photos for every business type — D195 (2026-12-03, branch `claude/partner-photos-all`, up to date with `main` @ `9efca1c`)

No SQL changed (0030/0034 already allow `photos` for every type), so `test:db` was not needed.

| # | Command / test | Result |
| --- | --- | --- |
| 1 | `npm run qa` (typecheck, lint, unit+integration, build, e2e, e2e-auth, e2e-modules) | ✅ exit 0 · vitest 55 files / 429 tests · e2e 231 passed, 3 skipped · e2e-auth 100 passed · e2e-modules 74 passed |
| 2 | `tests/unit/partner-photos.test.ts` | ✅ 5: new cover keeps the old as photo 2; full gallery → replaces the cover; add ≤ 6 / no duplicates; move / use as cover; schema refuses a 7th photo or a foreign URL |
| 3 | `e2e-auth/partner-portal.spec.ts` "Photos for every business type (D195)" | ✅ desktop + mobile: Admin invites to `sample-boutique` → editor (Boutique) has no "Photos: coming later"; tap banner → file chooser → cover; gallery add, use as cover, change banner again (old cover becomes photo 2), remove, .txt refused; saved draft not public (default hero); Publish → `pubs.photos` = [cover, second], hero src = cover, public gallery 2 photos; Admin "remove update" → default hero, no gallery |
| 4 | Existing Pilates photo test (D184) and test business (D187) | ✅ unchanged behaviour (shared gallery, `pilates-*` test ids kept) |

Evidence: screenshots of the editor and the published sample page (desktop + mobile) taken during test 3. Known issue: removed / unpublished photo files stay in the public bucket (unlinked) — PARTNER-19 follow-up.
## Book on K's counts as the booking method — D198, migration 0037 (2026-12-03, branch `claude/book-on-ks-publish`, `main` @ `1cf087d` merged in)

| # | Command / check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (PostgreSQL 16 + PostGIS 3) | ✅ ALL DB TESTS PASSED (358 checks), incl. 6 new `K:` — `ks_booking` boolean only; ks_booking + weekly times needs no link; refused without a link and without ks_booking, for by-appointment, with no times, for packages; publish refused without either; publish succeeds with ks_booking + slots and no link; publish creates `booking_settings` (request, spots = max people); republish keeps the owner's "off" |
| 2 | `npm run qa` | ✅ exit 0 — typecheck, lint, unit 430 passed (55 files), build, e2e 231 passed (3 skipped), auth e2e 104 passed, modules e2e 74 passed |
| 3 | auth e2e `bookings.spec.ts` "D198" (desktop + mobile) | ✅ seeded class without link blocks publish → toggle on → package without link still blocks (removed) → new class has the toggle on, needs times → Publish without any link → Bookings tab shows the new class in Request mode with 4 places → customer sees K's time buttons and no outside link, opens the booking sheet |

Known: a Pilates **package** still needs a booking link (it cannot be booked on K's) — open point for the PO.

## KEX-SEC-01 Admin role race — D194 (2026-12-03, branch `claude/admin-role-race`, `main` @ `9efca1c` merged in)

| # | Check | Result |
| --- | --- | --- |
| 1 | `e2e-auth/access-control.spec.ts` "KEX-SEC-01 (D194)" on the **old** code (role lookups held 3 s, sign-out while pending) | ❌ as expected: after the stale "admin" answer the Admin Portal opened for the signed-out visitor (`admin-locked` gone) — desktop + mobile |
| 2 | Same test with the fix | ✅ desktop + mobile; whole `access-control.spec.ts` 20/20 |
| 3 | `npm run qa` (after merging `main` @ `29c2c51`) | ✅ exit 0 — typecheck · lint · **414** unit/integration · build · e2e **231** + 3 skipped · auth e2e **94** · modules e2e **74** |

## D196 / KEX-QA-04 ward check + two pin fixes (2026-12-03, branch `claude/shop-ward-check`, `main` @ `9efca1c` merged in)

| Check | Result |
| --- | --- |
| `npx vitest run tests/unit/exchange.test.ts` | 14 passed (new: ward check, exact pins included; numbered / missing wards not compared) |
| `npm run intake -- research-exchange/inbox/CC-SHOP-004.json` with source wards | rejected exactly JM 120 Quang Trung (pin in Thông Tây Hội, source Gò Vấp) and Levents 386/10 Lê Văn Sỹ (pin in Phú Nhuận, source Nhiêu Lộc) |
| After re-pinning to OSM ways 32584390 / 154823449 (street) | 23/23 accepted; `--apply`: 0 added, 2 updated |
| `npm run db:pull` | 0 differences |
| `npm run qa` (before merging `main`) | exit 0 — 415 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 92 ✓ · e2e-modules 74 ✓ |
| `npm run qa` (after merging `main` @ `9efca1c`) | exit 0 — 425 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 98 ✓ · e2e-modules 74 ✓ |
| `npm run qa` (after merging `main` @ `85b1c6b`) | exit 0 — 425 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 100 ✓ · e2e-modules 74 ✓ |

## Booking requests + pay at the studio — D189, migration 0035 (2026-12-03, branch `claude/booking-request` from `main` @ `8bf6ac7`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` | ✅ ALL DB TESTS PASSED; 54 new `B:` checks — guests read settings only; booking off by default, only the studio turns it on (trial without times / packages refused); class times only, no past / inside cutoff / beyond 2 weeks; one open booking per time; capacity (requested places count, full refuses, a moved booking frees its place); phone stored only when shared and only shown to the studio; customers see only their own; the studio never sees the account id; staff read-only; confirm / suggest → accept / decline / cancel (customer + studio) / attendance transitions incl. refused ones; late-cancel flag; expiry on read; Attended writes the Passport `visited` row; samples bookable only by their test owner and staff; no API function takes a uuid (KEX-01) |
| 2 | `tests/unit/booking-slots.test.ts` | ✅ 10 tests: weekly slot → dates in HCMC time (device-zone independent, month end, cutoff), labels, next free times, datetime-local → HCMC, `.ics` escaping, error codes |
| 3 | `e2e-auth/bookings.spec.ts` | ✅ 3 tests × desktop + mobile: owner turns booking on (Book now / VietQR shown disabled) → customer taps a time → sheet → request → studio badge + note + shared phone → Confirm → customer sees confirmed with KS- code, `.ics` download, duplicate refused, cancel; suggest-time path → accept → confirmed at the new time; guests asked to sign in, strangers denied the Bookings tab |
| 4 | `npm run qa` (branch up to date with `main` @ `8bf6ac7`) | ✅ exit 0 — typecheck · lint · **418** unit/integration · build · e2e **231** + 3 skipped · auth e2e **96** · modules e2e **74** |
| 5 | `npm run test:db` + `npm run qa` after renumbering to **0035** and merging `main` @ `29c2c51` (0034 Q&A) | ✅ ALL DB TESTS PASSED · qa exit 0 — **424** unit/integration · e2e **231** + 3 skipped · auth e2e **98** · modules e2e **74** |

Not verified: the live Supabase project (migration not applied — merge to `main` applies it, D65); email / Zalo alerts (needs PO).

## Partner Q&A — D191 (2026-12-03, branch `claude/partner-qa`, up to date with `main` @ `8bf6ac7`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (local PostgreSQL 16 + PostGIS) | ✅ ALL DB TESTS PASSED; 6 new `Q:` checks — suggested + own questions accepted (answered or not yet); both/neither, short/long/blank text, unknown fields, bad/null keys, duplicate keys, > 8 own and > 20 items refused; 8 own + 20 long answers fit (64 KB cap); an invalid Q&A draft is refused by the check; the test owner publishes Q&A on `sample-pilates-studio` and the publication keeps it; a non-partner cannot write a Q&A draft |
| 2 | `tests/unit/partner-qa.test.ts` | ✅ 6 tests — suggested lists for every business type (Pilates' six PO questions first, vi + en), schema rules, `cleanContent` drops blank answers, `publicQa` shows answered only in the owner's order (unknown keys skipped), overlay carries `qa` |
| 3 | `e2e-auth/partner-portal.spec.ts` "Q&A (D191)" | ✅ desktop + mobile: Admin invites to `sample-pilates-studio` → editor: pick 3 suggested (picked one disappears from suggestions), answer 2, too-short own question blocked, add + answer own, reorder → publish → publication `qa` exact → public accordion shows 3 answered (unanswered "parking" hidden), owner order, own question flagged |
| 4 | `npm run qa` | ✅ exit 0 — typecheck · lint · **414** unit/integration · build · e2e **231** + 3 skipped · auth e2e **92** · modules e2e **74** |

## K's test businesses — D187 (2026-12-03, branch `claude/partner-test-businesses`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` | ✅ ALL DB TESTS PASSED; 6 new `X:` checks (8 labelled samples; anon reads none; request route refuses samples; staff invite; the tester reads only their own sample after accepting; another user reads none) + parity (real establishments only; 8 test businesses) |
| 2 | `e2e-auth/partner-portal.spec.ts` "K's test business (D187)" | ✅ desktop + mobile: Admin invites to `sample-pilates-studio` → Accept lands on `/partner/sample/` with the [SAMPLE] warning → Pilates editor → publish → the private page shows the trial |
| 3 | `npm run qa` (branch up to date with `main` @ `56a8d72`) | ✅ exit 0 — typecheck · lint · **408** unit/integration · build · e2e **229** + 3 skipped · auth e2e **90** · modules e2e **74** |
| 4 | `npm run qa` after merging `main` @ `2e56d07` (passport hold fix) | ✅ exit 0 — **408** unit/integration · e2e **231** + 3 skipped · auth e2e **90** · modules e2e **74**; CI green on `a1fecb3` |

## Passport stamp: a full hold is honoured when the page is busy (2026-12-03, branch `claude/blissful-bardeen-euyn3v`)

CI `e2e (main)` [desktop] failed intermittently on `passport.spec.ts:58` (press and hold during a layout shift): runs 46935575242 and 46938328769 on `main` @ `576b41b`, and 46927638254 on another branch, while the identical tree passed on run 46934870467. In the failure the button was still stamped and no longer "holding", so the hold had been cancelled without any pointer movement.

| Check | Result |
| --- | --- |
| Not the cause | 40× repeat of the test locally: 40 passed. Dish photo arriving at 0–1,300 ms during the hold (routed, delayed): 7/7 passed, pointer events clean (no move, release ~1 s after press) |
| Root cause (reproduced) | Page main thread blocked from 400/600/650 ms for 600 ms during a 1 s hold: 3/3 kept the stamp. The removal timer (700 ms) and the release were both waiting; Chromium handled the release first and `onPointerUp` cancelled the overdue timer. A busy phone (photo decoding, slow render) would ignore a real long press the same way |
| Fix | `TriedStampButton`: on release, a hold of ≥ 700 ms (event timestamps) removes the stamp even if the timer has not run; a shorter press still only cancels |
| After the fix | same 3 busy-page cases: stamp removed 3/3 |
| New e2e | "a full hold still removes the stamp when the page is busy as the hold ends": fails without the fix (Received "true"), passes with it; `passport.spec.ts` ×5 on desktop + mobile: 80 passed |
| `npm run qa` | exit 0 — 408 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 88 ✓ · e2e-modules 74 ✓ |

## SHOP-03 CC-SHOP-004: 23 stores for the D188 items (2026-12-03, branch `claude/shopping-cc-shop-003`)

| Check | Result |
| --- | --- |
| `npm run db:pull` (public anon key) | 0 differences |
| `npm run intake -- research-exchange/inbox/CC-SHOP-004.json` | first dry run 17/28 accepted; manual review found LIBÉ 52 Nguyễn Trãi geocoded `exact` in former Quận 5 (source: Phường Bến Thành) → Quận 1 Nguyễn Trãi / Phan Chu Trinh shops pinned to OSM street ways, LIBÉ Lý Tự Trọng to The New Playground node; 5 withheld → 23/23 accepted; apply: 23 venues, 23 offerings |
| README step 6 generators | seed.sql shopping 11 items / 38 establishments / 42 offerings; export 1146 establishments, 1221 offerings |
| `npm run qa` | exit 0 — 408 unit/integration · e2e 229 ✓ (3 skipped) · e2e-auth 88 ✓ · e2e-modules 74 ✓ |
| `npm run qa` after merging `main` @ `2e56d07` | exit 0 — 408 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 88 ✓ · e2e-modules 74 ✓ |
| `npm run qa` after merging `main` @ `19db867` (Shopping decision renumbered D187 → D188; D187 = K's test businesses) | exit 0 — 408 unit/integration · e2e 231 ✓ (3 skipped) · e2e-auth 90 ✓ · e2e-modules 74 ✓ |

Known issue: intake accepts a geocoder `exact` pin without comparing its ward to the ward the source names (caught manually here) — proposed check in AGENT_HANDOVER.

## D188 three new Shopping items (2026-12-03, branch `claude/shopping-cc-shop-003`, `origin/main` @ `56a8d72` merged in)

| Check | Result |
| --- | --- |
| `npm run data:research -- shopping` | 3 added, 0 updated, 0 errors → 11 items, 15 establishments, 19 offerings |
| Generators after merging `main` | seed.sql, data reports, exchange export, profile completeness regenerated; `data:validate` passes |
| `npm run qa` | typecheck, lint, 408 unit/integration ✓, build, e2e 229 ✓ (3 skipped), e2e-auth 88 ✓, e2e-modules 72 ✓ + **2 failed**: `journeys.spec.ts:115` expected exactly 8 Shopping cards |
| Fix | test now reads the item count from `data/experiences/shopping.json` (≥ 11) and checks each D188 card by name |
| `npx playwright test -c playwright.modules.config.ts` (same build) | 74 passed |

## Pilates studio editor + page — D184 (2026-12-02, branch `claude/pilates-portal`, `main` @ `51b8fd6` merged in)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (local PostgreSQL 16 + PostGIS) | ✅ ALL DB TESTS PASSED (286), 7 new `P:` checks for 0030: content accepts studio facts / photos / videos / class fields; bad slots, unknown studio keys, foreign video hosts, odd photo paths and >6 photos refused; Pilates trial/class needs a format, a package needs no schedule, by appointment counts as a time; pickleball keeps the 0020 rule; another branch's photo path → `foreign_photo`; `partner-media` uploads only into a branch the user manages |
| 2 | `tests/unit/partner-content.test.ts` | ✅ 14 (4 new): schema, `offerMissing` / `pageMissing` Pilates rule, `cleanContent` drops empty facts/slots, overlay carries studio/photos/videos |
| 3 | `e2e-auth/partner-portal.spec.ts` "Pilates studio … (D184)" | ✅ desktop + mobile: Admin invites → owner accepts → editor: dropdown facts + own value, photo upload (own folder), video link (foreign host refused), + Add trial/class/package, week calendar add/remove, format rule blocks Publish until fixed, package price per session → publish → public page: trial highlighted, week grid, packages, facts ("Not published yet" for empty), video link, banner photo, 2/3 + 1/3 on desktop |
| 4 | Screenshots (editor + public, desktop + phone) | Checked by eye; the phone calendar fits 7 columns without sideways scrolling (fixed during the run) |
| 5 | `npm run qa` | ✅ exit 0 — typecheck · lint · **398** unit/integration · build · e2e **213** + 3 skipped · auth e2e **88** · modules e2e **74** (before the second merge) |
| 6 | `npm run qa` after merging `main` @ `51b8fd6` (Thailand & Malaysia D183; this decision renumbered D183 → D184) | ✅ exit 0 — **408** unit/integration · e2e **227** + 3 skipped · auth e2e **88** · modules e2e **74** |
| Not run | `npm run db:pull` (D112): this PR does not touch `data/` |

## S6-02 pin import + regenerated pilot brief — D182 (2026-12-02, branch `claude/laughing-babbage-ohmvtv` from `main` @ `6ab595d`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `tests/unit/enrich.test.ts` | ✅ 15 (4 new): a pin needs both coordinates, precision exact/building and a source also in `sources`; a search link is refused as `googleMapsUrl`; `pinProblem` refuses a downgrade and a move beyond 1.5 km; `applyEnrichment` sets pin + precision + place link and cites the page, never applies a refused pin; intake dry run accepts a nearby exact pin for a real street-level venue and rejects far, outside-HCMC and downgrade pins |
| 2 | `tests/unit/pilot-sheet.test.ts` (new) | ✅ 6: hours parser (per day, split shifts, closed, `daily`; a missing day is an error); a filled row → a valid batch intake accepts → the enrichment makes a street-level venue pin + hours + price; incomplete facts skipped with a reason, second row adds a dish |
| 3 | Real round trip (trial row, then removed) | `npm run data:pilot-sheet` → `npm run intake` dry run: ✅ 1 accepted (enrich). `--apply`: the importer log shows `enriched bun-cha-dong-xuan-…: openingHours, pin, mapsLink, price`, then the run **stopped and restored** — not because of this change: on clean `main`, `npm run data:restaurants` rebuilds 1,007 of 1,042 venues (the 6 cafés of D176 and 29 beer places of D178 were written straight into `data/hcmc-restaurants.json`), so the no-lost-ids guard refuses every Food import. Fixed on `main` by D181 (venues moved into source batches) before this merged. **Re-run after merging `main`:** dry run ✅ → `--apply` ✅ applied — the trial venue got the exact pin, Maps place link, hours and price with the place page cited ("Source for: opening hours, map pin (exact), Google Maps place link"), and `npm run data:pilot` moved District 1 from 3 to **4** featured-ready. Trial reverted (`git checkout`), `data/` unchanged |
| 4 | `npm run data:pilot-brief` | ✅ `research-exchange/briefs/S6-02-PILOT.md` + `.csv`: 180 venues (District 1 65 not ready of 68 — 9 miss one fact, 23 two, 33 three; Thảo Điền 115 of 115) |
| 5 | `npm run qa` | ✅ typecheck · lint · **334** unit/integration · build · e2e **210** + 2 skipped · auth e2e **86** · modules e2e **74** |

## D181 Food rebuilds from its sources again; Coffee decision renumbered D176 → D180 (2026-12-02, branch `claude/blissful-bardeen-euyn3v`)

| Check | Result |
| --- | --- |
| Before, `main` @ `6ab595d`: `npm run data:restaurants` | 1,007 venues / 1,055 links rebuilt vs 1,042 / 1,091 canonical: 35 venues (6 cafés, 29 beer places) and 36 links lost; every Food `intake --apply` restored from backup |
| After: `npm run data:restaurants` | 1,042 venues / 1,091 links, same order; `dish-restaurant-mapping.json` byte-identical; `hcmc-restaurants.json`: same ids, coordinates, precision, sources, links. Only data change: 25 beer-place addresses gain district + "TP. Hồ Chí Minh" (Google Maps links unchanged); key order inside 35 records |
| Food intake | `npm run intake -- research-exchange/inbox/CC-FOOD-016.json --apply` → "4 accepted … applied" (no rollback); queue/report side effects reverted |
| New guard `tests/unit/restaurants-rebuild.test.ts` | passes; fails (2/2) when `batch-drinks-*.json` are removed |
| Generators | `db:seed-sql`, `data:report`, `data:coverage`, `data:what-to-eat`, `data:neighbourhoods`, `data:food-coverage`, `data:gaps`, `data:profile-completeness`, `data:pilot`, `data:experiences`, `exchange:export` re-run after merging `main` @ `62df625`: no further changes |
| `npm run qa` (after merging `main`) | exit 0 — 384 unit/integration · e2e 213 ✓ (3 skipped) · e2e-auth 86 ✓ · e2e-modules 74 ✓ |
| Known issue | First run (before the merge) had 1 failure: `business-profile.spec.ts:56` [desktop], Phở Hòa Pasteur hero photo fell back to the illustration. The photo is hot-linked from Commons and falls back on load error; the mobile run passed and the re-run passed. Not related to this change |
| Not run | `npm run db:pull` (D112): no Supabase public env in this session |

## SHOP-02 CC-SHOP-003: Bến Thành Market, lacquer, Vietnamese ceramics (2026-12-02, branch `claude/shopping-cc-shop-003`)

| Check | Result |
| --- | --- |
| `npm run db:pull` (public anon key) | `Live vs repository: 0 difference(s)` |
| `npm run intake -- research-exchange/inbox/CC-SHOP-003.json` (dry run) | 6 accepted, 0 rejected; pins: 2 building (OSM way 39514795, Bến Thành), 1 exact (Minh Long Tower, 17 Bà Huyện Thanh Quan), 3 street (correct wards) |
| `… --apply` | first apply failed on `unknown attribute "brand"` and auto-restored (nothing changed); attribute removed → `shopping: 16 added, 0 updated, 0 errors` (6 venues, 10 offerings) |
| README step 6 generators | seed.sql shopping 15 establishments / 19 offerings; exchange export 1123 establishments, 1198 offerings |
| `npm run qa` | exit 0: 382 unit/integration · e2e 213 ✓ · e2e-auth 86 ✓ · e2e-modules 74 ✓ |

Known issues: PO-suggested source www.eva-darling.com, and the official sites of the fashion leads passed on by another session, are refused by this environment's proxy (403), so none was read. Street-level pins (Inoceramic, Vườn Gốm Việt, Mỹ Nghệ Việt) are approximate and labelled as such.

## D176 Nearby map: overlapping pins cluster when zoomed out (2026-12-02, PR #57)

| Check | Result |
| --- | --- |
| PO screenshot (live) | ~20 photo pins piled around Ung Văn Khiêm / Thạnh Mỹ Tây |
| Reproduced (production build, Playwright, Bình Thạnh origin, zoom out 2 steps) | before: 10 pins, 8 overlapping pairs · after: 2 clusters of 5, no overlap; at the 1 km view: 3 small clusters + 2 pins |
| e2e | new "zoomed out, overlapping pins merge into a cluster; tapping it zooms in"; D119 shared-point test selects the place first; Sport/visual tests accept cluster icons and tap the cluster holding the place (`data-ids`) |
| `npm run qa` | exit 0 — 320 unit/integration · e2e 194 ✓ · e2e-auth 86 ✓ · e2e-modules 74 ✓ |

## Passport stamp: press-and-hold survives a layout shift (2026-12-02, PR #57)

CI `e2e (main)` failed intermittently on `passport.spec.ts:33` (also on `main` at `239b569`, `05bdb6a`). Root cause: `TriedStampButton` cancels the hold on `pointerleave`; on CI the dish photo (hot-linked from Commons, blocked in the sandbox) loads during the hold, the layout shifts and the button moves out from under the still mouse. Reproduced locally by inserting 120 px above the dish card mid-hold (stamp stayed). Fix: `setPointerCapture` on pointer down. New e2e test "press and hold still removes the stamp when the page layout shifts": fails on desktop without the fix, passes with it. `npm run qa`: exit 0 — 320 unit/integration · e2e 192 ✓ · e2e-auth 86 ✓ · e2e-modules 74 ✓.

Follow-up: the new layout-shift test still failed once on CI (`36c57d2`), so the hold no longer listens to `pointerleave` at all: it ends only on release, cancel, or a real pointer move of more than 12 px (pointer still captured). New e2e: sliding the pointer away keeps the stamp. Passport hold tests `--repeat-each 4`: 32/32 ✓; `npm run qa`: exit 0 (e2e 196 ✓).

## D175 strict vegetarian / vegan filters (2026-12-02, branch `ccr-c7f17011-pwjj0v`, PR #57)

| Check | Result |
| --- | --- |
| Before (production build, Catalogue, Playwright) | Vegan 22 — all correct. Vegetarian-friendly 40 — included Bánh mì Sài Gòn (pâté, cold cuts), Bún đậu mắm tôm (pork, shrimp paste), Xôi xéo, Đậu hũ sốt cà chua, shown with no warning |
| After (same test) | Vegetarian 36 — none tagged with meat/fish/seafood; Vegan 22 — none with meat/fish/seafood/egg/dairy |
| Unit | `food-logic.test.ts`: vegetarian excludes the 2 reported dishes and every meat/fish tag, keeps phở/cơm/bún riêu chay; vegan excludes egg/dairy; contradicting tags are rejected |
| Data guard | `tests/integration/diet-integrity.test.ts` (ingredients vs tags; Unicode-aware boundaries checked against cá kho, chả lụa, nước mắm, pâté vs tofu, mock meat, coconut milk, eggplant) — current data passes |
| `npm run qa` | exit 0 — 47 files / 320 tests ✓ · build ✓ · e2e 190 ✓ · e2e-auth 86 ✓ · e2e-modules 74 ✓ |

## Dish photos: Bánh canh cua, Gỏi cuốn chay, Cơm chay (2026-12-02, branch `ccr-c7f17011-pwjj0v` from `main` @ `6dacd05`)

| Check | Result |
| --- | --- |
| `npm run data:dish-photos` | 3 dishes gained a photo; 90/188 dishes have one |
| Visual check | each source image and each 1200×900 crop viewed (contact sheets); rejected 3 candidates that did not show the dish or were from China |
| Licences | Openverse index: CC BY-SA 2.0 (avlxyz), CC BY 2.0 (T.Tseng), CC BY 2.0 (photo by Minh); Flickr pages not reachable from the sandbox — PO to confirm |
| `npm run qa` | exit 0 — 46 files / 314 tests ✓ · build ✓ · e2e 190 ✓ · e2e-auth 86 ✓ · e2e-modules 74 ✓ |

## D168 bánh canh family + map framing (2026-12-01, branch `ccr-c7f17011-pwjj0v` from `main` @ `f3af4c5`)

| Check | Result |
| --- | --- |
| CC-CAT-004 | 7 matched; changed only `family` (7) and Bánh canh cua `origins` |
| `tests/unit/geo-frame.test.ts` | 4 ✓ (BR–VT frame excludes Côn Đảo; Kiên Giang keeps Phú Quốc; Đông Nam Bộ frame stays on the mainland) |
| Browser check (Playwright, 1440×900) | `/dishes/banh-canh-cua/`: Regional variations lists the 6 other bánh canh dishes; origin "TP. Hồ Chí Minh · Đông Nam Bộ". Food Map → Đông Nam Bộ: framed on the mainland provinces |
| `npm run qa` | exit 0 — 46 files / 314 tests ✓ · build ✓ · e2e 184 ✓ · e2e-auth 86 ✓ · e2e-modules 70 ✓ |

Known issue: Bánh canh cua still has no photo — Wikimedia (API and upload host) returned HTTP 429 to every request from this environment, so the Commons candidate could not be checked visually.

## HCMC boundary from districts — D166; D164/D165 approved (2026-12-01, branch `ccr-c7f17011-pwjj0v`, `main` @ `8b8a420`)

| Check | Result |
| --- | --- |
| Boundary | `npm run data:geo`: only `data/hcmc-boundary.geojson` (41 ADM2 districts, 1.34 MB compact) and `public/geo/hcmc.json` (4%, 9.7 KB) change; provinces/regions/vietnam files byte-identical |
| Existing establishments | 957 (food 897 + modules + samples) all inside the new boundary (point-in-polygon check before the switch); `data:validate` integration tests ✓ |
| Previously rejected | Bánh Canh Cua 442 (Nhà Bè, 10.6908, 106.7414) and Katy (Cần Giờ, 10.6584, 106.7805) now inside → CC-FOOD-014 re-applied: 74 accepted / 14 rejected |
| Data | 188 dishes, 899 restaurants, 921 links (`supabase/seed.sql`) |
| `npm run qa` | exit 0 — typecheck ✓ · lint ✓ · 45 files / 310 tests ✓ · build ✓ · e2e 184 ✓ · e2e-auth 86 ✓ · e2e-modules 70 ✓ |
| CI fix (PR #54) | `e2e (main)` failed on GitHub: `screens.spec.ts` D132 expected the first marker (a dish without a photo) to show the illustration but read "photo". Root cause: markers are rebuilt on every zoom step while the map eases to its opening region, and the test read a marker's dish id and its image through positional handles that could re-resolve to another dish in between. The test now reads id + image kind in one DOM snapshot (same rule). `--repeat-each 5`: 10/10 ✓ |

Known issue: `npm run db:pull` not run (no Supabase public keys in this container) — run before merging (D112).

## Bánh canh cua (D164) + vegetarian dishes and venues (D165) (2026-12-01, branch `ccr-c7f17011-pwjj0v` from `main` @ `8b8a420`)

Data-only change through the intake (`npm run intake`, dry run then `--apply`): CC-CAT-002, CC-CAT-003, CC-FOOD-014, CC-FOOD-015, CC-FOOD-016; all generators re-run (`db:seed-sql`, `data:report`, `data:coverage`, `data:experiences`, `data:what-to-eat`, `exchange:export`, `data:food-coverage`, `data:gaps`, `data:gmaps-sessions`, `data:neighbourhoods`, `data:pilot`, `data:profile-completeness`).

| Check | Result |
| --- | --- |
| Intake | CC-CAT-002 1/1 · CC-CAT-003 6/6 · CC-FOOD-014 72 accepted / 16 rejected (location checks) · CC-FOOD-015 32 / 20 (location checks) · CC-FOOD-016 4 merges / 0; no existing id lost |
| Catalogue / links | 188 dishes, 897 restaurants, 919 links (`supabase/seed.sql`); bánh canh cua 72 links; chay: cơm chay 25, lẩu nấm chay 7, bún riêu chay 7, phở chay 5, hủ tiếu chay 3, bánh mì chay 2, gỏi cuốn chay 2, cơm tấm chay 2, bánh xèo chay 1 |
| `npm run qa` | typecheck ✓ · lint ✓ · unit+integration 45 files / 310 tests ✓ · build ✓ · e2e 184 ✓ · e2e-auth 86 ✓ · e2e-modules 69 ✓ / 1 ✘ (`cache.spec.ts:13` desktop, 1 min timeout; same test passed on mobile in 2 s) |
| Flake check | `npx playwright test -c playwright.modules.config.ts e2e-modules/cache.spec.ts --repeat-each 3` → 6/6 passed (2.1–2.2 s each) |

Known issues (both resolved later the same day, see the D166 entry above): Nhà Bè and Cần Giờ venues rejected by the coarse boundary; Foody listing pins awaiting PO confirmation. `npm run db:pull` not run (no Supabase public keys in this container).

## Admin portal reflects the live situation + PO browser QA fixes (2026-12-01, branch `claude/loving-bohr-8an5xz` from `main` @ `c61fdf4`)

PO browser QA (Claude in Chrome, live site) found: a What-to-eat card without "Listed at N HCMC places"; every link "Last checked 2026-11-27"; the admin Maps-link error only in the summary box. Audit of every admin number against the data found closed venues counted in Overview ("Real HCMC venues" 793 vs 791 open; links 805 vs 803 public), in module stats (Coffee, Spa: 1 closed each) and in "Unique establishments", plus an outdated catalogue note ("the master catalogue will be merged in").

| Fix | Evidence |
| --- | --- |
| What to eat: the place reason is always 2nd (cards show 3) | `what-to-eat.test.ts` new case fails without the fix, passes with it |
| Link `lastVerified` = its batch's research date | 2026-11-27: 118 · 11-28: 348 · 11-29: 214 · 11-30: 125 (was 805 × 11-27) |
| Admin Overview: Open HCMC venues · Closed venues (kept as records) · Public dish–venue links; catalogue note lists master + seed dishes | e2e "Overview counts what customers see"; `admin-venue-count.test.ts` (foodStats = coverage report; modules exclude closed) |
| Maps-link error shown under the field | e2e `restaurant-maps-url-error` |
| `db:pull`: source rows compared as a set | live check showed 1 false difference (same 2 sources, other order) → 0; unit test |

| Command | Result |
| --- | --- |
| `npm run qa` | exit 0 — vitest 42 files / 300 tests, e2e 147, e2e-auth 84, e2e-modules 70 |
| `npm run test:db` | ALL DB TESTS PASSED |
| `npm run db:pull -- --check` (on `main` data) | 0 differences |

Known, not fixed here: Quán bánh mì que BMQ (387 Lê Văn Lương, Q7) has a street-level pin at the Nhà Bè end of the street (ward shown "Xã Nhà Bè") — needs its Google Maps Share link; dish ingredients and venue evidence are English-only in VI; venue pages have no map.

## Admin → Data Quality: venue counts match the coverage report (2026-12-01, branch `claude/loving-bohr-8an5xz` from `main` @ `5bbaad6`)

Bug: "Dishes without an HCMC venue" showed 60 (coverage report: 61) and "Dishes with 1–4 venues" 75 (report: 74). The Review counted every public link, including links to closed venues (D67); Pa pỉnh tộp's only venue is temporarily closed. Fix: `venueCountsByDish()` (`src/lib/food/availability.ts`) on the shared availability index, the rule of `docs/food-coverage.json`.

| Command | Result |
| --- | --- |
| `tests/unit/admin-venue-count.test.ts` | 3/3 — counts equal `docs/food-coverage.json` for all 181 dishes; a closed-only dish has none; samples, candidates and temporarily-unavailable links never count |
| `e2e/screens.spec.ts` Review test | the "Dishes without an HCMC venue" badge shows 61 (from the coverage report) |
| `npm run qa` | exit 0 — vitest 42 files / 296 tests, e2e 145, e2e-auth 84, e2e-modules 70 |

## S6-04 "My business isn't listed" — D117, migration 0026 (2026-12-01, branch `claude/laughing-babbage-ohmvtv` from `main` @ `d5f4e1c`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (all migrations incl. 0026) | ✅ ALL DB TESTS PASSED — 26 new `N:` checks: anon and unverified refused; name/address and name/phone required; non-https Maps link refused; same-name listing flagged as a possible duplicate, a new name not, a generic "Quán" listing never; requester sees only own submissions, another account none; non-staff cannot link or tick checks; staff checks, note required, unknown listing refused; link → invitation for the requester's account email; decline reason reaches the requester; accept → owner (`my_partner_listings` role owner); withdraw; audited; helpers not executable by API roles |
| 2 | `e2e-auth/partner-new-business.spec.ts` (desktop + Pixel 7) | ✅ 4 — not listed → "Is it one of these?" (This is mine → claim; submit waits for "Not one of these"; https-only Maps link) → sent → `/partner/` + Settings → stranger sees nothing, partner not staff → Admin: duplicate badge, details, checks persisted, listing prefilled, note required, invite link → owner notified, K's Partner card says optional, accepts → place page → Settings "Verified business"; second test: withdraw one, Admin declines the other (no duplicates for a new name) → reason shown |
| 3 | Bug found by the test | The first duplicate rule flagged every "Quán …" name because a listing is called just "Quán"; a listing name must now be 6+ letters to match inside a new name (DB + mock + `N:` check) |
| 4 | `npm run qa` | ✅ typecheck · lint · **293** unit/integration · build · e2e **145** + 1 skipped · auth e2e **84** · modules e2e **70** |
| 5 | Hosted role test (owner / manager / unrelated / staff on one controlled listing) | ⬜ needs the QA environment (S5-B1) |

## S6-06 one release state for the app and the status feed — D116 (2026-11-30, branch `claude/laughing-babbage-ohmvtv` from `main` @ `06f285f`)

Audit 30 Nov §4: Shopping opened with 8 products and 0 HCMC stores while `/hub/snapshot.json` labelled it `coming-soon` (as it did Coffee, Spa, Bars and Nail & beauty — all open pilots).

| # | Check | Result |
| --- | --- | --- |
| 1 | `tests/unit/hub-snapshot.test.ts` | ✅ 5 — schema `/2`; every module's feed status = `releaseState()` and is live/pilot exactly when the app lets people open it; Shopping = `pilot`; the rule: Food live · PO-opened → pilot · flag on → pilot · closed → coming-soon · pilot-planned → planned · no screens → never selectable |
| 2 | e2e `S6-06` (desktop + Pixel 7) | ✅ reads the served `/hub/snapshot.json`; Settings enables exactly the live/pilot modules and shows "Pilot" exactly for `pilot` |
| 3 | Feed after build | Food `live`; Bars, Coffee, Spa, Nail & beauty, Shopping, Sport `pilot` |
| 3b | CI `e2e (main)`: S6-06 got HTML, not JSON, from `/hub/snapshot.json` — the feed (git-ignored) was generated only by `prebuild`, not before `build:e2e` | ✅ `prebuild:e2e` generates it; reproduced from a clean tree (file deleted → fail), then passes desktop + mobile |
| 4 | `npm run qa` | ✅ typecheck · lint (0 warnings) · **293** unit/integration · build · e2e **145** + 1 skipped · auth e2e **80** · modules e2e **70** |

## Service worker: outdated worker could re-create a deleted cache (2026-11-30, PR #47)

CI `e2e (modules)` on PR #47 failed `cache.spec.ts`: after a new build activated, the old cache `ksx-local-…` was still listed. Cause: the old worker stores responses fire-and-forget (`caches.open(CACHE).then(put)`); a response still in flight after the new worker deleted the old cache re-created it. Fix (`public/sw.js`): an outdated worker (no longer `registration.active`) does not store, and deletes its own cache if a store raced the switch. `main` CI was green; the failure did not reproduce locally (old worker 15/15, fixed 15/15 with `--repeat-each=15`), so it is a timing race on the slower CI runner, fixed at the cause.

| Check | Result |
| --- | --- |
| `cache.spec.ts --repeat-each=15` (fixed worker) | ✅ 15/15 |
| modules e2e | ✅ 70 passed |
| `npm run qa` before this fix (merged with `main` @ `06f285f`) | ✅ typecheck · lint · 291 unit/integration · build · e2e 143 + 1 skipped · auth e2e 80 · modules e2e 70 |

## S6-01 budget shortlist actionable — D114 (2026-11-30, branch `claude/laughing-babbage-ohmvtv` from `main` @ `a86cd57`, merged with `main` @ `6312ed7`)

Audit 30 Nov §1: the Bến Thành office-lunch shortlist under 50k showed Bánh mì Huỳnh Hoa at 38,000–78,000 ₫ as fitting.

| # | Check | Result |
| --- | --- | --- |
| 1 | `tests/unit/budget-fit.test.ts` (new, real data) | ✅ 8 — fixture is the audit's 38k–78k link; under 50k it is `crosses` → "Confirm first: price (range goes over your budget)", never "within budget"; under 100k it `fits`; across the audit flow (office lunch, under 50k, 2 km, open now) "within budget" appears only for a fitting shown branch; a venue tier never fits; a fitting branch beats a crossing one inside 1 km but never across it; lunch checked at 12:00 HCMC, closed-at-lunch branch shown last; no verdicts without a budget / meal |
| 2 | e2e `S6-01` (desktop + Pixel 7) | ✅ office lunch + Under 50k: every card with a price ≤ 50k shows "✓ within your budget"; every other branch shows "Confirm first: price here" or "(range goes over your budget)"; hours read "open/closed at 12:00" |
| 3 | e2e budget presets (updated) | ✅ every option is in budget or flagged once (no duplicate price caution) |
| 4 | Phone check (Pixel 7, 11:15 Monday, office lunch + Under 50k) | Hủ tiếu Quốc Ký 25.000–50.000₫ · ✓ within your budget · open at 12:00; Bánh Mì Huỳnh Hoa 38.000–78.000₫ and Cơm tấm 86 35.000–55.000₫ → Confirm first: price (range goes over your budget) |
| 5 | Lint | ✅ 0 warnings (the audit's warning: unused `food` in `scripts/neighbourhood-coverage.ts`, removed) |
| 6b | CI `e2e (auth)` [mobile] "delete their account" timed out: "DELETE" typed before hydration was lost, button stayed disabled (test race, not this change) | ✅ test now retypes until the button enables; 10/10 locally (`--repeat-each 5`, desktop + mobile) |
| 6 | `npm run qa` | ✅ typecheck · lint · **291** unit/integration · build · e2e **143** + 1 skipped · auth e2e **80** · modules e2e **70** |

## Admin experience switch — D115 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `6312ed7`)

| # | Check | Result |
| --- | --- | --- |
| 1 | e2e `settings.spec.ts` (Admin) | ✅ opens on "All experiences › Overview" with 7 experience tiles; the Nail & beauty tile opens its Overview ("Nail & beauty › Overview", empty next step); Nutrition disabled there; Food shows dish/province KPIs; Coffee catalogue shows "Coffee › Catalogue Management" |
| 2 | e2e `what-to-eat.spec.ts` (Admin KPIs) | ✅ Food KPIs after picking Food; unique places under All |
| 3 | Access control (auth e2e) | ✅ guests and non-staff still see no Admin tools (`admin-modes`, `admin-nav` absent) |
| 4 | `npm run qa` | ✅ typecheck · lint · **283** unit/integration · build · e2e **141** + 1 skipped · auth e2e **80** · modules e2e **70** |

## Foody venue import CC-FOODY-001 — D113 (2026-11-30, branch `claude/loving-bohr-8an5xz` from `main` @ `a86cd57`)

| Command | Result |
| --- | --- |
| `npm run db:pull -- --check` | 0 differences (no admin-hub work to bring in first) |
| `npm run intake -- research-exchange/inbox/CC-FOODY-001.json --apply` | 125 accepted (124 new + 1 merge), 43 rejected (location), pins reused from the reviewed dry run |
| generators (`db:seed-sql`, `data:*`, `exchange:export`) | 181 dishes, 793 restaurants, 805 links; 120/181 dishes with a real HCMC venue; food-coverage reconciled |
| `npm run qa` | exit 0 — vitest 40 files / 283 tests, e2e 141, e2e-auth 80, e2e-modules 70 |

Test changes: the import filled the dishes some tests used as "no venue" examples. `food-logic.test.ts` now builds its sample-only case; `e2e/screens.spec.ts` picks a dish with no venue and no search term from the data (`dishWithoutVenueOrTerm`); two fictional sample links (Nậm pịa, Pa pỉnh tộp → sample-venue-07) back `sampleOnlyDish()`.
Known limit: the Foody closed/paused check is implemented but not proven on a closed sample page.

## Admin hub sync + deploy guard — D112 (2026-11-30, branch `claude/loving-bohr-8an5xz`, merged with `main` @ `4b0a2c1`)

| Command | Result |
| --- | --- |
| `npm run qa` | exit 0 — vitest 40 files / 283 tests (incl. `tests/unit/admin-hub.test.ts`, 7), e2e 141, e2e-auth 80, e2e-modules 70 (an earlier run had a service-worker cache timeout while a Foody dry run loaded the container; it passed when re-run alone and on this full run) |
| `npm run test:db` | ALL DB TESTS PASSED — `ADMIN GUARD PASS` after the seed; `ADMIN GUARD FAIL 1: dish_photos pho-bo-ha-noi INSERT …` after a simulated editor change (an older editor change and a seed change are not flagged) |
| `npm run db:pull -- --check` against production (public read) | `Live vs repository: 0 difference(s)` — the comparison raises no false differences across 181 dishes, 669 establishments, 680 links |
| `npm run db:pull` | `pulledAt 2026-11-30T13:55:14.000Z`, empty overlay |
| `npm run data:restaurants` | output identical to the committed canonical files (overlay applied last, empty) |

Known limits: deleting a dish or an establishment, and module edits (Bars, Coffee, Spa, Sport, Beauty, Shopping), cannot be pulled yet; the guard blocks the deploy and a person decides.
## Shopping built — D110 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `356b5fa`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run data:research -- shopping` | ✅ 8 items added, 0 errors, 0 stores (none researched); item ids unique across all modules (renamed `tra-sen` → `tra-sen-lam-qua`, Coffee already uses `tra-sen`) |
| 2 | Sources | ✅ all 16 Wikipedia references (8 Shopping + 8 Nail & beauty) answered HTTP 200 on 2026-11-30 |
| 3 | Modules e2e (new) | ✅ /shopping/catalogue/ shows 8 products; /shopping/nearby/ shows the no-venues empty state; item page cites "Wikipedia — Asian conical hat" |
| 4 | Settings / passport / priority journeys | ✅ Shopping is an enabled pilot; 7 passports; `/shopping/` answers 200 |
| 5 | `npm run qa` + `test:db` | ✅ typecheck · lint · **274** unit/integration · build · e2e **141** + 1 skipped · auth e2e **80** · modules e2e **70** · ALL DB TESTS PASSED |

## Nail & beauty built — D109 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `fd89dac`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run data:research -- beauty` | ✅ 8 items added, 0 errors, 0 venues (none researched) |
| 2 | `npm run test:db` / `data:validate` | ✅ ALL DB TESTS PASSED · 34 integration |
| 3 | Modules e2e `journeys.spec.ts` (new) | ✅ /beauty/catalogue/ shows 8 services; /beauty/nearby/ shows the no-venues empty state; item page cites "Wikipedia — Gel nails" |
| 4 | Auth e2e nail test (updated) | ✅ owner lands on `/beauty/nearby/?id=…&welcome=owner`; after publish the public page shows grouped services, "from 150.000₫", the add-on under its service and "Walk-ins welcome" |
| 5 | `npm run qa` | ✅ typecheck · lint · **273** unit/integration · build · e2e **141** + 1 skipped · auth e2e **80** · modules e2e **68** |

## Structured menus — D106–D108, migration 0025 (2026-11-30, branch `claude/charming-feynman-4m4432`, merged with `main` @ `e8e31c3`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (all migrations incl. 0025) | ✅ ALL DB TESTS PASSED — 9 new `S:` checks: nail fields + booking methods accepted; range must go up; bad Zalo / walk_in / catalogue id refused; nail page needs a main service with a duration (an add-on alone does not count) and a way to book; restaurants have no nail rule; a dish link must name a real catalogue dish |
| 2 | Unit (`partner-content.test.ts`) | ✅ 10 — price text per type; schema; nail page rule; business type → label, menu title, default kind |
| 3 | `e2e-auth/partner-portal.spec.ts` (desktop + mobile) | ✅ 12 — restaurant: "Menu" title, Dish default, catalogue search → Phở Sài Gòn + variant "Tái" → public "See the dish in the catalogue" → `/dishes/pho-sai-gon/`; nail salon (test fixture): lands in the editor (no public page while Nail & beauty is coming soon), rule blocks publish until a timed service + walk-in, groups/duration/from/per-nail/add-on stored; "Load theirs" reloads the other manager's draft |
| 4 | `npm run qa` | ✅ typecheck · lint · **272** unit/integration · build · e2e **141** + 1 skipped · auth e2e **80** · modules e2e **66** |

## PR #16 venues re-imported as PO-GMAPS-004 / 005 (2026-11-30, branch `claude/laughing-babbage-ohmvtv` from `main` @ `48f4508`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run intake -- research-exchange/inbox/PO-GMAPS-004.json` / `-005.json` (dry run, then `--apply`) | ✅ 15 + 7 accepted, 0 rejected; backup + audit written |
| 2 | Before/after on `data/` | **+18 venues, +22 links, 0 ids lost**; 4 records matched venues already on `main` (added by #26) → link added, venue record unchanged field by field |
| 3 | Generators | seed (669 venues, 680 links) · data report · coverage · what-to-eat · neighbourhoods · food coverage (0 = 99, 1–4 = 45, 5+ = 37, reconciled) · gaps · profile completeness · pilot (unchanged: District 1 3 / 43, Thảo Điền 0 / 3) · exchange export |
| 4 | `npm run qa` | ✅ typecheck · lint (1 pre-existing warning) · 268 unit/integration (incl. data integrity: HCMC boundary, evidence rules, reports current) · build · e2e 141 + 1 skipped · auth e2e 78 · modules e2e 66 |
| 5 | `npm run test:db` | ✅ ALL DB TESTS PASSED (seed parity incl.) |


## Sprint 5 stream E — user-research kit (2026-11-30, branch `claude/laughing-babbage-ohmvtv` from `main` @ `d87e099`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `tests/unit/research-score.test.ts` (fictional sample sheets only) | ✅ 6 — gate rule (2:00 counts, 2:01 does not; Maps switch / give-up fail; operators excluded), day-10 vs baseline-only verdicts, per-task medians and Maps reasons, quotes never copied to results, rejection of names / phone numbers / unknown codes / impossible values |
| 2 | `npm run research:score -- research/sessions/sample` | renders "❌ not met — 3 of 6 in the day10 round" for the fictional sample; per-task table excludes the operator row |
| 3 | `npm run research:score` (empty `data/`) | "no sessions yet" — the committed `docs/RESEARCH_RESULTS.md` |
| 4 | `git check-ignore research/sessions/data/x.csv` | ignored — filled sheets cannot be committed |
| 5 | `npm run qa` | ✅ typecheck · lint (1 pre-existing warning) · **262** unit/integration · build · e2e 139 + 1 skipped · auth e2e 68 · modules e2e 66 |
| 6 | `npm run qa` after merging `main` @ `19a2138` (PRs #33–#36) | typecheck ✅ · lint ✅ · 268 unit/integration ✅ · build ✅ · auth e2e ✅ · modules e2e ✅ · e2e **1 failed** (KEX-03 on desktop: "Advanced filters" clicked before hydration under full-suite load; 20/20 alone; no change to the screen or test since it last passed) |
| 7 | Fix: the two What-to-eat tests that open the filter sheet right after load now wait for the first result card first (same root cause and fix as KEX-10) → `npx playwright test` | ✅ 141 passed + 1 skipped |

## Nail & beauty split — D103, migration 0024 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `4ae4818`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (all migrations incl. 0024; seed regenerated) | ✅ ALL DB TESTS PASSED — seven experience modules, `beauty` coming-soon, Sport still last |
| 2 | Unit: registry order + names; nail-salon page type → `beauty` | ✅ 262 |
| 3 | e2e `experiences.spec.ts`: Settings lists 7 modes; Nail & beauty disabled "Coming soon" / "Làm móng & làm đẹp"; Spa reads "Spa & wellness"; 7 passports | ✅ (in `npm run qa`) |
| 4 | `npm run qa` | ✅ typecheck · lint · **262** unit/integration · build · e2e **141** + 1 skipped · auth e2e **78** · modules e2e **66** (re-run after merging PR #34) |

## Share button on dish and item pages (2026-11-30, branch `ccr-79d2c7bf-evvxht` from `main` @ `216f7dd`, re-merged with `main` @ `20b71f6`)

PO request: dish pages had Save and Mark as tried but no Share. One shared `ShareButton` (`src/components/ui/share-button.tsx`) now serves the business profile (unchanged behaviour, same `action-share` test id), dish pages (`share-dish`) and the item page of every module — Bars, Coffee, Spa, Sport (`item-share`). Device share sheet where available, otherwise the link is copied and the button says "Link copied" / "Đã sao chép liên kết".

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run typecheck` · `eslint` (changed files) · `npm test` | ✅ · ✅ · **262** passed |
| 2 | `e2e/catalogue.spec.ts` new test (desktop + mobile): dish Share copies the link; Share visible on bars, coffee, spa, sport item pages | ✅ |
| 3 | `npm run build:e2e` + `npx playwright test` (full default suite) | ✅ **141** passed, 1 skipped |
| 4 | Browser check: `/dishes/banh-da-cua-hai-phong/` (desktop) and `/spa/item/?id=goi-dau-duong-sinh` (iPhone 13) | ✅ Share sits after Save / Mark as tried; fits on one row on mobile |
| 5 | `npm run qa` after merging `main` @ `af0a697` | ✅ typecheck · lint · **262** unit/integration · build · e2e **141** + 1 skipped · auth e2e **76** · modules e2e **66** |
| 6 | `npm run qa` after re-merging `main` @ `20b71f6` (final PR #34 head `8c8ce32`) | ✅ typecheck · lint · **262** unit/integration · build · e2e **141** + 1 skipped · auth e2e **78** · modules e2e **66** |
| 7 | GitHub CI on `main` after merging PR #34 (`4ae4818`) | ✅ typecheck · lint · unit · build · e2e (main) · e2e (auth) · e2e (modules) · Supabase Preview |
## Team — D102, migration 0023 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `af0a697`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (all migrations incl. 0023) | ✅ ALL DB TESTS PASSED — 11 new `T:` checks: owner sees pending invite; existing member cannot be re-invited; non-owner cannot invite or read the team; invited manager gets manager access and sees the team; manager cannot invite, remove the owner or transfer; owner cancels an invite; removed manager loses access and is notified |
| 2 | `e2e-auth/partner-portal.spec.ts` (desktop + mobile) | ✅ 10 — new: owner creates a manager link → manager accepts, edits and saves, has no team or transfer controls → owner removes them (two-step) → manager denied and notified |
| 3 | `npm run qa` | ✅ typecheck · lint · **262** unit/integration · build · e2e **139** + 1 skipped · auth e2e **78** · modules e2e **66** |

## Owner view — D101, migration 0022 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `216f7dd`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (all migrations incl. 0022) | ✅ ALL DB TESTS PASSED — new: listing shows the draft save time |
| 2 | `e2e-auth/partner-portal.spec.ts` (desktop + mobile) | ✅ 8 — accept lands on the public page with the one-time note and no claim link; Settings → Your business row status unpublished → draft → live; editor in page layout ("Unsaved changes" → "Draft saved"); Preview as customer shows the draft only to the manager (guest with `?preview=draft` sees the normal page); Publish returns to the page with "Published"; another manager's newer save → Load theirs / Overwrite; rest of the journey unchanged |
| 3 | `npm run qa` | ✅ typecheck · lint (1 pre-existing warning) · **262** unit/integration · build · e2e **139** + 1 skipped · auth e2e **76** · modules e2e **66** |
| 4 | Independent test script | `docs/handover/PARTNER-PORTAL-TEST-PROMPT.md` (10 scenario groups + known gaps) — not yet run |

## Partner invitation request form — D100, migration 0021 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `fe8a428`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (all migrations incl. 0021) | ✅ ALL DB TESTS PASSED — new `P:` checks: request keeps contact details; phone required; malformed MST refused; non-http shop link refused; non-staff cannot tick checks; re-sending updates the one open request; staff record checks; unknown check names refused |
| 2 | `e2e-auth/partner-portal.spec.ts` (desktop + mobile) | ✅ 6 — form needs name + phone; bad MST keeps Send disabled; contact email pre-filled, the account-email note shown; "2 working days" copy, no "to your email"; update details later; Admin sees details, tap-to-call `tel:0901234567`, ticks are saved; rest of the journey unchanged |
| 3 | `npm run qa` | ✅ typecheck · lint · **262** unit/integration · build · e2e **139** + 1 skipped · auth e2e **74** · modules e2e **66** |

## Partner Portal phase 1 — D99, migration 0020 (2026-11-30, branch `claude/charming-feynman-4m4432` from `main` @ `1446646`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run test:db` (PostgreSQL 16 + PostGIS, all migrations incl. 0020) | ✅ ALL DB TESTS PASSED — 42 new `P:` checks: anon reads nothing private; unverified contact refused; self-grant / self-invite refused; token stored only as hash, single use, email-bound; drafts validated + editor-stamped; publish checks page-complete + HCMC pin; name change notifies partners; remove-update restores previous; hide removes from anon; owned listing → dispute; dispute moves access; transfer completes on acceptance; phone switch enforced; audit + function grants. KEX-01 (no uuid-taking SECURITY DEFINER callable) still holds |
| 2 | `tests/unit/partner-content.test.ts` | ✅ 6 — content schema, cleanContent, page-complete per type, changed fields / name-address change, error codes, public overlay |
| 3 | `e2e-auth/partner-portal.spec.ts` (desktop + mobile) | ✅ 6 — claim → Admin invites → stranger refused → owner accepts → edit + publish → public page shows "From the business", Contact verified, business date, no claim link → Admin removes update → owner notified; partner cannot open Admin; owned listing → dispute → Admin decision → claimant notified; guests see sign-in only. Found and fixed a real bug: the invite screen showed "already used" right after a successful accept |
| 4 | `npm run qa` | ✅ typecheck · lint (1 pre-existing warning, unrelated) · **262** unit/integration · build · e2e **139** + 1 skipped · auth e2e **74** (68 + 6 partner) · modules e2e **66** |

Known limits (by design, PO approval needed): phone verification off (no SMS provider); notifications in-app only (no email provider); new-business registration, K's Partner (KYB + plan) and uploads not built (BACKLOG PARTNER-02…07). The auth e2e uses an in-memory mock of the 0020 rules; the real rules are covered by `test:db`.

## Sprint 5 stream D — D5 pilot readiness, D4 PR #16 dry run, D3 brief (2026-11-30, branch `claude/laughing-babbage-ohmvtv` from `main` @ `50f4e26`)

| # | Check | Result |
| --- | --- | --- |
| 1 | `npm run data:pilot` (after merging `main` @ `5b1fa5f`, +109 venues) | District 1 – CBD: 43 venues, **3 featured-ready** (target 20–25) · Thảo Điền: 3 venues, **0** (target 10–15) |
| 2 | `tests/integration/pilot-readiness.test.ts` | ✅ 3 — both catchments from approved areas; "ready" = all gate fields; committed report is current |
| 3 | PR #16 intake dry run (throwaway worktree of `main`, ids `PO-GMAPS-PR-002/003`) | 22/22 accepted, all new, 0 duplicates, 0 in pilot catchments; all 22 links meet D79 (confirmed 2026-11-30) as `source-listed`; PR itself blocked by a batch-id clash — `docs/handover/PR16-DRY-RUN.md` |
| 4 | `npm run qa` | typecheck ✅ · lint ✅ (1 pre-existing warning) · **253** unit/integration ✅ · build ✅ · e2e **1 failed**, 138 passed — `business-profile` "venue photo in the header" on desktop showed the illustration instead of the routed test photo · auth e2e ✅ 68 · modules e2e ✅ 66 |
| 5 | That test alone, `--repeat-each 10` | ✅ 20/20 (desktop + mobile). This branch changes **no** file under `src/` or `e2e/` vs `main` (docs + a report script + its test only), and the test passed in `main`'s CI → timing under full-suite load, not this change |
| 6 | Full e2e re-run | ✅ 139 passed + 1 skipped |
| 8 | `npm run qa` after merging `main` @ `5b1fa5f` | ✅ typecheck · lint (1 pre-existing warning) · **256** unit/integration · build · e2e 139 + 1 skipped · auth e2e 68 · modules e2e 66 (the venue-photo flake did not recur) |
| 7 | `npm run test:db` | ✅ ALL DB TESTS PASSED |

Follow-up: the venue-photo header test can time out under load (pre-existing, unrelated) — worth hardening if it recurs in CI.


## Sprint 5 B2 + B7 — serialised Passport sync; test runners + CI (2026-11-29, branch `claude/laughing-babbage-ohmvtv`)

| # | Check | Result |
| --- | --- | --- |
| 1 | **B2 bug reproduction** on the OLD `auth-provider.tsx` (new auth e2e, mock network 2.5 s): sign in, then sign out while the account is still loading | ❌ old code: after sign-out the device belonged to the signed-out account again (`ownerId` = its id) — its Passport back on a shared phone |
| 2 | Same e2e on the new code | ✅ desktop + mobile |
| 3 | The two other new B2 e2e (save → unsave on a slow network; sync during an outage) on the old code | pass there too — the old sync re-triggered itself on its own status changes and converged; kept as regression tests for the new queue |
| 4 | `tests/unit/sync-queue.test.ts` (fake backend, manual timers) | ✅ 5 — never two requests in flight; a mid-flight change is diffed from the confirmed state; retries incl. deletes; error after the budget; a stale session is ignored |
| 5 | **B7 reproduction** with an unwritable temp dir | `tsx` CLI (direct or via npx) hangs; `node --import tsx` hangs unless tsx's cache is off; `node scripts/ts.mjs …` runs (`data:food-coverage` output unchanged) |
| 6 | `npm run qa` after merging `main` @ `4ec5a17` | ✅ typecheck · lint (1 pre-existing warning) · **250** unit/integration · build · e2e 139 + 1 skipped · auth e2e **68** · modules e2e 66 |
| 7 | `npm run test:db` (now via `scripts/ts.mjs`) | ✅ ALL DB TESTS PASSED |
| 8 | `.github/workflows/ci.yml` | YAML valid; first real run is this PR's checks |


## Sprint 5 C4–C7 — Confirm first, entry points, shared-pin picker, reference caption (2026-11-29, branch `claude/laughing-babbage-ohmvtv`)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm run qa` at the final commit | ✅ typecheck · lint (1 pre-existing warning) · **245** unit/integration · build · e2e **139** + 1 skipped · auth e2e 62 · modules e2e **66** |
| 2 | `npm run test:db` | ✅ ALL DB TESTS PASSED (PostgreSQL had stopped in the container once; restarted, not a test failure) |
| 3 | C4 on a Pixel 7 | the first "Confirm first" box pushed card 2's Maps link 27 px below the nav — **caught by the C2 e2e guard**; made it one compact line + tighter phone spacing → ✅ two full options still on the first screen |
| 4 | Merge with `main` @ `8a59d3d` (#23) | `main` took **D90** → this branch's decisions renumbered D91–D96 (only lines not on `main`); seed + exports regenerated |

New tests: `tests/unit/branch.test.ts` (Confirm first), `tests/unit/engine.test.ts` (unsupported chips hidden; selected value stays), `tests/unit/pin-groups.test.ts` (KEX-06 regression on real Sport data; every Food venue in exactly one group), e2e C4 (Confirm first vs branch facts per card), C5 (both doors), modules e2e C4/KEX-08 (no Wi-Fi chip; Bars too-narrow case), C6 (PickoLand + Bang Bang both reachable from the shared pin), business-profile C7 (visible caption).


## Sprint 5 C3 — "Distance from Bến Thành", no GPS (2026-11-29, branch `claude/laughing-babbage-ohmvtv`)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npx vitest run` | ✅ 30+1 files — new `tests/unit/origin.test.ts` (default = Bến Thành in list + shared store; unique ids, no "me"; Thảo Điền = centre of its approved search area) |
| 2 | `npm run build:e2e` + `npx playwright test` | ✅ 135 passed + 1 skipped — new C3 e2e: origin text visible with Bến Thành selected, changing it changes distances and carries to Nearby, and no geolocation request is made on load |
| 3 | typecheck, lint (1 pre-existing warning), 237 unit/integration, build, auth e2e, modules e2e | ✅ · ✅ · ✅ 237 · ✅ · ✅ 62 · ✅ 64 |
| 4 | Visual check, Pixel 7 | ✅ "Distance from [Bến Thành ▾]" above the results; C2's two options still fit the first screen (e2e asserts) |


## Sprint 5 C2 — actionable results on the first phone screen (2026-11-29, branch `claude/laughing-babbage-ohmvtv`)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm run qa` | typecheck ✅ · lint ✅ (1 pre-existing warning) · 234 unit/integration ✅ · build ✅ · e2e **1 failed**, 132 passed: KEX-10 on desktop timed out pressing Enter on `/places/pho-hoa-pasteur/` under full-suite load (unrelated to C2: that page is unchanged) |
| 2 | `npx playwright test -g "KEX-10" --repeat-each 5` | ✅ 10/10 — flaky timing, not a defect; test now waits for the page to settle (`networkidle`, results/fact visible) before using the keyboard |
| 3 | `npx playwright test` (all e2e) | ✅ 133 passed + 1 skipped |
| 4 | `build:auth-test` + `test:e2e-auth`, `build:modules-test` + `test:e2e-modules` | ✅ 62 · ✅ 64 |
| 5 | Visual check, Pixel 7 at Fri 12:00 | ✅ before: 0 results on the first screen (results began at 788 px of 839); after: 2 full options with branch, price / "Not recorded at this branch", today's hours, Maps link, above the bottom nav |
| 6 | Visual check, 1280 × 860 | ✅ controls left (one card), results right; an intermediate build left a gap between the two control cards — fixed (`grid-rows-[auto_1fr]`) and now asserted in e2e |

New e2e: `C2: the first screen shows actionable options` — phone: the first two cards' Maps links sit above the bottom nav without scrolling, and the "Occasion, budget, diet & more" link reaches the other controls; desktop: controls in the left column as one card, results to the right.


## Sprint 5 C1 — coherent branch card + link `priceUnit` (2026-11-29, branch `claude/laughing-babbage-ohmvtv`)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm run qa` after `priceUnit` (D94, 0019) | ✅ typecheck · lint (1 pre-existing warning) · 230 unit/integration · build · e2e 129 + 1 skipped · auth e2e 62 · modules e2e 64 |
| 2 | `npm run test:db` (0019) | ✅ ALL DB TESTS PASSED, incl. 3 new D94 checks (unit without price rejected, unit with price stored, anon reads the column); seed regenerated, parity ✅ |
| 3 | `npm run qa` after the branch card (D95) | ✅ typecheck · lint (1 pre-existing warning) · **234** unit/integration · build · e2e **131** + 1 skipped · auth e2e 62 · modules e2e 64 |
| 4 | Visual check, Pixel 7, What-to-eat at Fri 12:00 | ✅ bánh mì Sài Gòn → Bánh Mì Huỳnh Hoa 0.6 km, 38.000–78.000₫, 06:00–22:00 · open now, checked 2026-11-27, "+18 other places"; a branch without a price reads "Not recorded at this branch" |

New tests: `tests/unit/branch.test.ts` (bánh mì regression; every fact on every card belongs to the picked branch; walking-band choice; unknown stays unknown), `tests/unit/db-rows.test.ts` + `tests/unit/enrich.test.ts` (priceUnit round-trip, unit needs price, unit travels with its price, batch schema), `tests/db/rls.sql` (0019), `e2e/what-to-eat.spec.ts` (each card's price/hours/Maps link match that branch's data).


## Sprint 5 stream A — trust and privacy fixes (2026-11-29, branch `claude/laughing-babbage-ohmvtv`)

Scope: QA findings KEX-01 (migration 0018, D92), KEX-03 (D93), KEX-08, KEX-10, KEX-11, KEX-13 from the 29 Nov production QA; base `main` @ `a5903fd` (unchanged at PR time). Environment: Linux cloud container, headless Chromium (Playwright 1.63), local PostgreSQL 16 + PostGIS 3.

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm run qa` | typecheck ✅ · lint ✅ (1 pre-existing warning) · 225 unit/integration ✅ · build ✅ · e2e 129 passed + 1 skipped ✅ · auth e2e 62 ✅ · modules e2e **62 passed, 2 failed** — the new KEX-08 Coffee test counted cards before the data loaded (test bug, not app) |
| 2 | fixed the test (wait for the first card), `npx playwright test -c playwright.modules.config.ts` | ✅ 64 passed (desktop + mobile) |
| 3 | `npm run test:db` | ✅ ALL DB TESTS PASSED, incl. 5 new KEX-01 checks |
| 4 | KEX-01 negative control: `test:db` with 0018 removed | ✅ fails (`my_member_tier()` missing) — the tests detect the leak |

New tests: `tests/db/rls.sql` (0018: uid-taking lookups not executable by API roles; no uuid-taking SECURITY DEFINER function executable; member cannot read another member's tier/limit/stored tier; caller-bound functions answer for the caller; guests denied) · `tests/unit/info-report.test.ts` (no anonymity promise EN/VI) · `tests/unit/what-to-eat.test.ts` (KEX-03 one peanut semantic, no "fits", status on every card; KEX-11 VI reasons) · `tests/unit/engine.test.ts` (KEX-08 three empty cases on real Coffee data) · `e2e/what-to-eat.spec.ts` (KEX-03 cards, KEX-10 focus return for filter sheet + report dialog, KEX-11 VI chips + Passport) · `e2e-auth/info-reports.spec.ts` (guest vs signed-in hint) · `e2e-modules/coffee.spec.ts` (Wi-Fi 0/9 → "not recorded", clear filters).

Local harness change: `supabase/local/grants.sql` no longer runs `grant execute on all functions … to authenticated` after the migrations (it silently undid their REVOKEs); `supabase-stubs.sql` sets Supabase's default function privileges before the migrations instead. The full DB suite still passes under the stricter harness.

Not verified here: 0018 on hosted Supabase (applies on merge to `main`; runbook check in `docs/STAGING_RUNBOOK.md`); KEX-01 retest by Codex in the role matrix (S5-B4).

## D89 follow-up — 2 held dish photos added after PO licence check (2026-11-29, branch `claude/dish-photos-held-2`)

Thịt kho trứng (Flickr, CC BY 2.0, Huyzee Vu) and bánh flan (Pexels License, Võ Văn Tiến): PO opened both source pages and confirmed licence + style. `npm run data:dish-photos` → 2 added (87/180). `tests/integration/data-integrity.test.ts` photo guard is now an explicit allow-list (CC/PD from Commons or Flickr; Pexels License only for pexels.com). `npm run qa` ✅ (221 unit/integration · e2e 125 + 1 skipped · auth 62 · modules 62); `npm run test:db` ✅ ALL DB TESTS PASSED.

## D89 — dish photos from PO package PHOTOS-131 (2026-11-29, branch `claude/dish-photos-131`)

| # | Check | Result |
| --- | --- | --- |
| 1 | Licence + author of all 36 Commons photos vs the Commons API (`extmetadata`) | ✅ 36/36 match |
| 2 | Visual check of all 38 accepted images (contact sheet) | ✅ each shows the named dish; 2 held for licence verification (Flickr, Pexels unreachable) |
| 3 | `npm run data:dish-photos` | ✅ 36 dishes gained a photo (85/180); diff = photo fields only |
| 4 | `npm run qa` | ✅ typecheck, lint (1 pre-existing warning), 221 unit/integration tests, build, e2e 125 passed + 1 skipped, auth e2e 62, modules e2e 62 |
| 5 | `npm run test:db` | ✅ ALL DB TESTS PASSED |

New tests: `tests/unit/dish-photos.test.ts` (non-destructive attach), `tests/integration/dish-photos.test.ts` (every photo credited/licensed/sourced; self-hosted files exist, WebP, < 600 KB), `e2e/dish-photos.spec.ts` (photo loads on the dish page with credit + licence link). `e2e/venue-photos.spec.ts` fixture now clears bánh khoái's new dish photo so the icon-fallback path stays tested.

## Sprint 4 — launch readiness (2026-11-28, branch `claude/k-experience-priorities-iy63kn`)

Scope: menu unlocks + default Plus + Founding Member (0016), report incorrect information (0017), CC-ENRICH-Q1Q3PNBT-001 (52 venues), profile completeness dashboard; merged with `origin/main` @ `cdb070a`. Environment: Linux cloud container, headless Chromium, local PostgreSQL 16 + PostGIS 3. Run step by step (equivalent to `npm run qa` + `npm run test:db`).

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm run typecheck` | ✅ exit 0 |
| 2 | `npm run lint` | ✅ 0 errors; 1 pre-existing warning (`scripts/neighbourhood-coverage.ts`) |
| 3 | `npm run test` | ✅ 27 files, **217 tests** |
| 4 | `npm run test:db` | ✅ **ALL DB TESTS PASSED** (173 checks); seed parity PASS (180 dishes, 491 establishments, 444 links) |
| 5 | `npm run build` + `npm run build:e2e` + `npx playwright test --trace off` | ✅ **123 passed**, 1 skipped |
| 6 | `npm run build:auth-test` + auth e2e | ✅ **62 passed** (incl. report submission, failed submission never shown as sent) |
| 7 | `npm run build:modules-test` + modules e2e | ✅ **62 passed** |

Data checks: canonical `hcmc-restaurants.json` after the textual merge is byte-identical (sorted JSON) to the importer's regeneration from all batches (`npm run data:restaurants`): 439 Food venues, 18 phones, 194 with hours, 27 priced links; no ids lost.
Notes: merge left one conflict marker in `tests/db/rls.sql` (caught by step 4, fixed in a follow-up commit). Known flake (pre-existing): `e2e/business-profile.spec.ts` venue-photo header test can race the service worker — passed in this run. Not verified here: live sign-in, cross-device persistence, production RLS (see `docs/AUTH_CHECKLIST.md`).

## KEX-SET-01 / KEX-SEC-02 — Customer Settings & Admin separation (2026-11-28, branch `claude/gifted-franklin-iltr35`)

Environment: Linux cloud container, Node 22.23.5, headless Chromium (Playwright), local PostgreSQL 16 + PostGIS 3.

| # | Command | Result |
| --- | --- | --- |
| 1 | `npx tsc --noEmit` | ✅ exit 0 |
| 2 | `npm run lint` | ✅ 0 errors; 1 pre-existing warning (`scripts/neighbourhood-coverage.ts`, untouched) |
| 3 | `npx vitest run` | ✅ **21 files, 163 tests** (new `tests/unit/access-membership.test.ts`: no tier is a staff role or opens Admin; only admin/editor write; only admin manages members; tier expiry; proposed prices) |
| 4 | `npm run test:db` | ✅ **ALL DB TESTS PASSED**, incl. 15 new 0013 checks: customer cannot self-assign a membership or a staff role; admin grants a test tier (audited); a Premium customer is not editor/staff, reads only their own membership, cannot read the audit trail, and their catalogue/membership updates have no effect; reviewer is read-only staff (reads audit, no writes, no customer memberships); unknown role rejected. Seed parity 10/10 |
| 5 | `npm run build:e2e` + `npx playwright test` | ✅ **103 passed, 1 skipped (pre-existing)** — new `e2e/settings.spec.ts` × desktop + Pixel 7: section order; no Supabase / Data mode / admin / coverage text; Coming-soon rows non-interactive; row navigation; membership prices, no checkout; Vietnamese; guest Privacy (reset preferences keeps the Passport, cancel does nothing, clear device removes guest data and keeps the language); Admin Portal 11 modules + deep links + System Health. First run: 2 failures (test read the list before client render) → wait added |
| 6 | `npm run build:auth-test` + `npm run test:e2e-auth` (**mock** Supabase) | ✅ **46 passed** — new `e2e-auth/access-control.spec.ts`: guest, Free, Plus, Premium (test entitlements), reviewer, admin; direct `/admin/#system`, `#users`, `#catalogue` denied for customers; customer REST writes to `user_roles` / `user_memberships` refused (403); admin grants Premium → the customer sees Premium and is still denied Admin; **signed-in "Clear data on this device" keeps the account Passport** (rows unchanged after the sync debounce; Passport reloaded). First run: 2 failures (old Settings copy assertion) → updated |
| 7 | `npm run build:modules-test` + `npm run test:e2e-modules` | ✅ **46 passed** (public build: `/admin/` unavailable, no Admin entry in Settings) |

**Bug fixed:** the old Settings "Reset my data" (`useUser.reset()`) kept `ownerId`, so for a signed-in user the diff sync treated the emptied device as deletions and removed the account's Passport. Replaced by `clearDevice()` (detaches the device copy first) + `reloadFromAccount()`; the debounced sync also aborts if the device data no longer belongs to the account. Covered by test 6.

### Addendum — default header banners + Google Maps photos link (D80)
| Command | Result |
| --- | --- |
| `npx tsc --noEmit` · `npm run lint` · `npm run build` | ✅ · ✅ 0 errors · ✅ |
| `npx vitest run` | ✅ **178 tests** (+ every business type has an existing banner) |
| `npx playwright test` | ✅ **113 passed**, 1 pre-existing skip. One unidentified failure in an earlier run (log not captured) did not reproduce: full suite re-run 113/113, and `business-profile` + `settings` specs ×3 repeats = 60/60 |
| `npm run test:e2e-modules` | ✅ **62 passed** (banner loads for café, bar, head spa, spa, Pilates, pickleball; Maps link visible; no overflow at 390 px) |

Screenshots: `docs/screenshots/business-profiles/*-desktop.png`, `*-mobile.png`. Visible "Illustrative image" label removed at the PO's request (screen-reader text kept).

### Addendum — venue photos in the profile header (D78, KEX-BIZ-03)
| Command | Result |
| --- | --- |
| `npx tsc --noEmit` · `npm run lint` · `npm run build` | ✅ · ✅ 0 errors · ✅ |
| `npx vitest run` | ✅ 23 files, **177 tests** (+ venue-photo integrity: real establishments only, no duplicates; licence rule accepts CC BY / BY-SA / CC0 / PD / owner permission, refuses NC / all-rights-reserved / Google Maps) |
| `npm run test:db` | ✅ ALL DB TESTS PASSED (+ 0015: editor adds a photo (audited), anon reads, anon and customers cannot add, non-https / unknown kind rejected; parity "venue photos: expected 2, got 2") |
| `npx playwright test` | ✅ **113 passed**, 1 pre-existing skip (+ header photo with caption, author link, licence via a synthetic fixture; failed image → illustration) |
| `test:e2e-auth` / `test:e2e-modules` | ✅ 50 / 62 (run on the header code before the photo data was added; data change touches one Food venue) |
| Real photo in the browser (`next start`) | ✅ Bánh Mì Như Lan header loads the Commons photo (naturalWidth 960) on desktop + Pixel 7 — `docs/screenshots/business-profiles/restaurant-photo-*.png` |

**Research (Wikimedia Commons, 28 Nov 2026):** file search for 28 well-known venues + category search (in progress; Commons rate-limits this environment to roughly one request every few minutes). **Accepted:** Bánh Mì Như Lan — 2 exterior photos (Feb 2015, trungydang, CC BY 3.0), each opened and matched to the shop at Hàm Nghi (sign "NHƯ LAN · BÁNH MÌ THỊT NGUỘI"). **Rejected:** "Bánh Canh Cua" (different stall), two Tết flower-market photos returned for Nhà Văn hóa Lao động. No freely licensed photos found for the other 26 searched venues; most venues will need owner permission (KEX-BIZ-04). **Category search (49 venue names, completed):** only two relevant categories, both rejected — *Labor Cultural Palace of Ho Chi Minh City* (1920s–30s "Cercle sportif" archive photos and the Rồng Vàng water-puppet theatre: not today's pickleball venue) and *Cộng Cà Phê* (Hanoi branches, a drink from an unknown branch, the chain logo: none shows the Lý Tự Trọng branch). Ben Thanh Market photos do not show the bún riêu stall inside it. Wikimedia Commons is exhausted for the current venue list; further photos need owner permission or our own photography (KEX-BIZ-04).

### Addendum — Business Profile Engine (D77, KEX-BIZ-02)
| Command | Result |
| --- | --- |
| `npx tsc --noEmit` · `npm run lint` | ✅ · ✅ 0 errors |
| `npx vitest run` | ✅ **23 files, 175 tests** (+ `business-profile.test.ts`: 9 types tied to experiences, Shopping future-only; real establishments map to café/bar/head spa/spa/Pilates/pickleball; price-access rule off vs on; VND formatting) |
| `npm run test:db` | ✅ ALL DB TESTS PASSED |
| `npx playwright test` | ✅ **109 passed**, 1 pre-existing skip (+ `e2e/business-profile.spec.ts`: restaurant profile, honest unknown phone, disabled Call, recorded price 38.000–78.000₫ shown, "Price not recorded" elsewhere, hours panel, Report/Claim Coming soon, Vietnamese) |
| `npm run test:e2e-auth` | ✅ **50 passed** |
| `npm run test:e2e-modules` | ✅ **62 passed** (+ `business-profiles.spec.ts`: café, bar, head spa, spa, Pilates, pickleball through the shared engine × desktop + mobile; saving a Sport venue counts "1 / 20" on Membership; no horizontal overflow at 390 px) |

Screenshots: `docs/screenshots/business-profiles/` (7 types desktop; restaurant, head spa, pickleball mobile). Every profile is illustrated with a labelled schematic — no venue photo is presented as the business.

### Addendum — server-side quotas (migration 0014, D76) + blueprint audit
| Command | Result |
| --- | --- |
| `npm run test:db` | ✅ **ALL DB TESTS PASSED** incl. 15 new 0014 checks: off by default (Free saved 22); seeded 20/150/∞; customer cannot switch enforcement or change quotas; admin can; with enforcement on: 21st reference refused (`quota_exceeded:saved_references:20`), re-saving an existing reference into a collection allowed, third collection refused, quota per experience, Passport history unlimited (40), over-quota saves retained; Premium saves 200; expired Premium = Free, no new saves, all 200 kept |
| Concurrency race (two `psql` sessions, scratch DB, 19 saved, both insert the 20th inside a transaction with `pg_sleep(1)`) | ✅ one committed, the other `quota_exceeded:saved_references:20`; final count **20** (script recorded in the session; not part of `npm run test:db`) |
| `npx vitest run` | ✅ 21 files, **167 tests** (+ quota parity: `plans.ts` LIMITS = migration 0014 seed, 15 values) |
| `npx playwright test` / `test:e2e-auth` / `test:e2e-modules` | ✅ **103** (1 pre-existing skip) / **46** / **46** — + usage meter (guest saving 1 dish → "1 / 20", collections "0 / 2") |
| **After merging `main` (`ea6c287`, Facebook/phone sign-in)** — typecheck, lint, `vitest`, `test:db`, all three browser suites | ✅ tsc 0 · lint 0 errors · **22 files / 170 tests** · ALL DB TESTS PASSED · **103** / **50** / **46** |

### Addendum — membership pricing & benefits (D71, D72, D74, D75)
| Command | Result |
| --- | --- |
| `npx tsc --noEmit` · `npm run lint` | ✅ · ✅ 0 errors (1 pre-existing warning) |
| `npx vitest run` | ✅ **21 files, 166 tests** — savings 16.3% / 16.5%; projection 10,000 users · 8% · 3% → 8,900 / 800 / 300, MRR $2,789, ARR $33,468; limits 20/150/∞ and 5/30/∞; enforcement off; unbuilt benefits never marked available |
| `npm run build:e2e` + `npx playwright test` | ✅ **103 passed, 1 skipped (pre-existing)** — Membership benefits, savings, "Coming" labels, currency note (EN + VI); Admin → Subscriptions & Billing projection ($2,789.00 / $33,468.00; 20,000 users → $5,578.00) |
| `npm run build:auth-test` + `npm run test:e2e-auth` | ✅ **46 passed** (plan names now "K's Free / K's Plus / K's Premium") |

Screenshots: `docs/screenshots/settings-admin/after-membership-*.png`, `after-admin-billing-*.png`.

**Screenshots:** `docs/screenshots/settings-admin/` — `before-*` (old Settings with Data mode, Catalogue administration, coverage table) and `after-*` (guest + Premium Settings, Privacy guest/signed-in, Membership, Admin denied for guest and Premium, Admin Overview / Users & Memberships / System Health; desktop + mobile).

**Not verified (blockers):** nothing ran against the live Supabase project; migration 0013 is not applied (a merge to `main` applies it, D65). Real account creation and cross-device persistence remain unverified on hosted Supabase (test inboxes and independent browser profiles unavailable — KEX-AUTH-01). Account tests use the mock; the RLS rules are proven only in local PostgreSQL. Codex independent review of the access control is still required.

_Run date: 2026-11-28 (re-run after PO decisions D55–D58: mobile nav, soft meal time, pastel themes, research exchange) · Branch `claude/trusting-clarke-44sf7b` · Environment: Linux cloud container, Node 22.23.5, npm 10.9.9,
headless Chromium (Playwright 1.63) with SwiftShader WebGL._ The exact commit is the branch head that contains this file.

## 2026-11-30 · CC-PHOTO-01 fix + D79 confirmed

- New `tests/unit/seed-rebuild.test.ts` (seed rebuild keeps every dish id and the size, keeps master dishes byte-for-byte even when a seed row has the same id, refreshes seed dishes).
- Real run: `npm run data:seed` → "kept 44 master-catalogue dishes unchanged", 181 → 181 dishes, 0 dishes changed (only metadata; reverted to keep the diff focused).
- `npm run qa` → **exit 0**: vitest 35 files / 253 tests, e2e 139, e2e-auth 68, e2e-modules 66. `npm run test:db` → ALL DB TESTS PASSED (parity 181 / 703 / 658).

## 2026-11-29 · CC-FOOD-013 (toplist.vn venues)

- Intake dry run (after a geocoder re-run) 109 accepted / 47 rejected; `--apply` OK. Venues 544 → 651, links 549 → 658; dishes with an open venue 61 → 75.
- Test fixes (data-driven): `tests/unit/food-logic.test.ts` and e2e `priority-journey.spec.ts` › "sample venues are opt-in…" used bánh flan as the sample-only dish; bánh flan now has real venues, so both pick a sample-only dish from the data (`sampleOnlyDish` in `e2e/helpers.ts`).
- `npm run qa` → **exit 0**: vitest 245, e2e 139, e2e-auth 62, e2e-modules 66. `npm run test:db` → ALL DB TESTS PASSED (parity 181 / 703 / 658).

## 2026-11-29 · Merge PO-GMAPS-003; foodStats closure fix

- Merged `origin/po-gmaps-003` (13 venues, exact pins; one temporarily closed record). Conflicts only in generated files/logs: logs kept both sides, queue entries combined, generated reports and seed rebuilt → 181 dishes, 544 restaurants, 549 links.
- `tests/unit/what-to-eat-report.test.ts` failed (61 vs 62): pa pỉnh tộp's only venue is temporarily closed; the What-to-eat report excluded it, `foodStats` did not. Fix: `foodStats` excludes closed venues (D67, same as the availability index); test counts open venues only.
- `npm run qa` → **exit 0**: vitest 33 files / 245 tests, e2e 139, e2e-auth 62, e2e-modules 66. `npm run test:db` → ALL DB TESTS PASSED (parity 181 / 596 / 549).
- `scripts/research/gmaps-import.py` smoke-tested on the 24-dish CSV (cached link resolutions): 90 venues, duplicates of already-imported venues flagged.

## 2026-11-29 · D90: bánh trôi / bánh chay split + Google Maps search terms

- CC-CAT-001 intake dry run + `--apply`: matched `banh-troi-banh-chay` by id (renamed Bánh chay; photo kept), added `banh-troi` → 181 dishes, no orphan links.
- New `tests/unit/maps-search.test.ts` (every term belongs to a dish and is shorter than its name; fallback to the Vietnamese name) and e2e `priority-journey.spec.ts` › "Google Maps search uses the shorter search term" (href for ba-khia-muoi-rach-goc = "Ba khía, Hồ Chí Minh"; bún bò Huế unchanged).
- `npm run qa` → **exit 0**: vitest 30 files / 223 tests, e2e 127, e2e-auth 62, e2e-modules 62. `npm run test:db` → ALL DB TESTS PASSED (parity 181 dishes).
## 2026-11-29 · PO-GMAPS-003 (13 held-back Google Maps venues)

- 13 source-listed rows from `ks-google-maps-24-dishes-venues.csv` that PO-GMAPS-002 skipped. Pins re-read from each Google Maps place page (name and address matched the research).
- `npm run intake` dry run 13 accepted / 0 rejected; `--apply` OK. Regenerated: db:seed-sql (180 dishes / 544 restaurants / 549 links), data:report (0 possible duplicates), data:coverage, data:experiences, data:what-to-eat (61/180), data:food-coverage (0 = 119 · 1–4 = 32 · 5+ = 29), data:gaps, data:profile-completeness, data:neighbourhoods, exchange:export.
- **Not run:** `npm run qa`, `data:validate`, `test:db` — the session had no npm registry access or Linux platform binaries (vitest/next/esbuild). Run `npm run qa` before merging.

## 2026-11-29 · PO-GMAPS-002 (Google Maps venues for 24 dishes)

- Input: `ks-google-maps-24-dishes-venues.csv` (150 rows, PO upload). 150/150 share links resolved (name + exact pin); names match; all pins in HCMC. Imported source-listed rows only: 92 (skipped 1 temporarily closed, 12 without a house number; 45 review-only candidates not imported). 4 same-alley neighbours of existing venues marked `confirmDistinct`.
- `npm run intake` dry run 92 accepted / 0 rejected; `--apply` OK. Venues 439 → 531; links 444 → 536; dishes ≥ 5 venues 19 → 28.
- Test fix: `e2e/priority-journey.spec.ts` used Kẹo cu đơ Hà Tĩnh as its "no HCMC venue" example; it now has 3 venues, so the test picks a no-venue dish from the data (`dishWithoutVenue` in `e2e/helpers.ts`).
- `npm run qa` → **exit 0**: vitest 29 files / 221 tests, e2e 125, e2e-auth 62, e2e-modules 62. `npm run test:db` → ALL DB TESTS PASSED (parity 180 dishes / 583 establishments / 536 links).

## 2026-11-28 · Master catalogue +42 dishes (GPT-CAT-001/002/003), CC-FOOD-012

- `npm run intake -- … --apply` for GPT-CAT-001 (2), 002 (20), 003 (20): matched 0, added 42, kept 138, orphan links 0 → 180 dishes. CC-FOOD-012: 2 accepted / 4 rejected (pins).
- Test fixes (data-driven instead of hard-coded): e2e dish counts now come from `data/vietnamese-dishes.json` (`DISH_COUNT` in `e2e/helpers.ts`; used by e2e, e2e-auth, e2e-modules); Admin Review test now derives the provinces without dishes from the data (Đồng Nai, Hậu Giang — Thái Nguyên and Đắk Nông now have dishes); `tests/unit/unknown-spice.test.ts` requires recorded spice levels only for seed dishes (master imports may leave spice unknown, KEX-IMPORT-01).
- `npm run qa` → **exit 0**: vitest 23 files / 177 tests, e2e 113, e2e-auth 50, e2e-modules 62.
- `npm run test:db` (CI `db-test`, PR #14) first failed on three hard-coded legacy assertions in `tests/db/rls.sql` (`anon reads 138 dishes`, eating defaults NULL for every dish, spice recorded for every dish). Now: anon reads every seeded dish (count captured as owner, ≥ 138); the NULL-eating and recorded-spice checks apply to `dataset = 'seed'` dishes. Local run (PostgreSQL 16 + PostGIS): **ALL DB TESTS PASSED**, parity 180 dishes / 491 establishments / 444 links.
- Known: `npm run data:seed` would drop the 42 master dishes — do not run it (BACKLOG CC-PHOTO-01).

## 2026-11-28 · CC-FOOD-011 + PO-GMAPS-001

- `npm run intake` dry run + `--apply`: PO-GMAPS-001 4/4 accepted (exact supplied pins); CC-FOOD-011 50 accepted / 94 rejected (61 imprecise pins, 29 not geocoded or other street, 4 duplicates). Venues 383 → 437; links 388 → 442.
- Regenerated: db:seed-sql, data:report (0 possible duplicates), data:coverage, data:experiences, data:what-to-eat (43/138), exchange:export, data:food-coverage (0 = 95 · 1–4 = 24 · 5+ = 19), data:neighbourhoods, data:maps-share-list.
- `npm run qa` → **exit 0**: vitest 23 files / 177 tests, e2e 113, e2e-auth 50, e2e-modules 62.

## 2026-11-28 · 4 Commons dish photos

- Added to `data/source/dish-photos.json` → `npm run data:seed` (138/138 imported) → dishes with a photo 45 → 49. `db:seed-sql`, `data:report`, `exchange:export` regenerated.
- `npm run qa` → **exit 0**: vitest 20 files / 159 tests, e2e 93 passed, e2e-auth 32, e2e-modules 46.
- Known: images were chosen from Commons metadata (title/description/category name the exact dish); the image hosts are rate-limited/blocked from the sandbox, so the **visual check is pending** — PO to confirm on the four dish pages.

## 2026-11-28 · CC-FOOD-010 mia.vn bulk import

- `npm run intake -- research-exchange/inbox/CC-FOOD-010.json` (dry run) → 277 accepted, 102 rejected, 2 warnings (claims overlap with GPT-PMHFOOD-001 in Quận 7). First dry run hit a geocoder failure (71 venues un-geocoded); the re-run geocoded them.
- `npm run intake -- … --apply` → applied with dry-run pins reused; no existing id disappeared. Food venues 118 → 383, links 121 → 388.
- Reports regenerated: `db:seed-sql`, `data:report` (0 possible duplicates), `data:coverage`, `data:experiences`, `data:what-to-eat` (39/138 dishes with a real venue), `exchange:export`, `data:food-coverage` (0 = 99 · 1–4 = 22 · 5+ = 17, reconciled), `data:neighbourhoods`, `data:maps-share-list` (97 venues need a Share link).
- `npm run qa` → **exit 0**: typecheck ✓, lint ✓, vitest 20 files / 159 tests ✓ (incl. data validation: HCMC boundary, evidence rules), build ✓, e2e 93 passed / 1 skipped, e2e-auth 32 passed, e2e-modules 46 passed.
- Known: venue pins are mostly street-level (labelled approximate in the UI); mia.vn listings are not field-verified (`source-listed`).

## Commands and results (clean checkout)

| # | Command | Result |
| --- | --- | --- |
| 1 | `npm ci` | ✅ installed, **0 vulnerabilities**; postinstall copied MapLibre worker |
| 2 | `npm run typecheck` (`next typegen && tsc --noEmit`) | ✅ exit 0 |
| 3 | `npm run lint` | ✅ exit 0, 0 errors, 0 warnings |
| 4–5 | `npx vitest run` (unit + integration; integration = `npm run data:validate`) | ✅ **14 files, 129 tests passed** (+ research exchange validation, evidence guard, platform counts, meal-time ranking) (+ Hôm nay ăn gì? engine/provenance/importer) — + shared engine rows round-trip, module rules (item vs establishment attributes, vocabularies, categories, price units), writes never report false success (failing client), module import (CSV/JSON, merge, duplicates, HCMC boundary, evidence), pilot data sources |
| 5b | `npm run test:db` (local PostgreSQL 16 + PostGIS 3.4) | ✅ **40 checks — re-run 2026-11-28 against the new seed (118 venues, 121 links), not assumed** — migrations 0001–0008 (eating/dining attributes, nutrition must cite a source) + seed ×2 (incl. pilot data); establishment attributes; no implicit Food tag; tag audit; every establishment has an experience tag; seeded coffee offerings readable by anon; items/offerings rules; plus all earlier RLS/account/evidence checks |
| 6 | `npm run build` (production config) | ✅ exit 0 — no sample venues in `/data/food.json` |
| 6b | `npm run build:e2e` (`NEXT_PUBLIC_DEV_DATA=1`) | ✅ exit 0 |
| 7 | `npx playwright test` (against `next start`) | ✅ **91 passed** (incl. 14 Hôm nay ăn gì?, mobile nav, theme and live-count scenarios × desktop + Pixel 7; first run 89/91 — 2 expected failures from the new "1 of 138 dishes" count label, expectation updated and re-run) |
| 7b | `npm run build:auth-test && npm run test:e2e-auth` (**mock** Supabase Auth + REST; Coffee flag on) | ✅ **28 passed** (14 scenarios × desktop + Pixel 7) |
| 7c | `npm run build:modules-test && npm run test:e2e-modules` (production-like static build, Coffee flag on, real pilot data; real service worker in cache.spec) | ✅ **40 passed** (incl. craft-beer live counts, visual parity + per-experience pastel theme check; mobile labels Explore · Catalogue · Nearby · Passport) |
| 8–9 | `NEXT_PUBLIC_DEV_DATA=1 STATIC_EXPORT=1 npx next build` + `E2E_STATIC=1 E2E_PORT=3200 npx playwright test` | ✅ **76 passed** (offline static export) |

**Mock vs real:** every account/passport browser test runs against `e2e-auth/mock-supabase.mjs` (GoTrue + PostgREST subset, owner-only RLS emulated). Real Postgres RLS/constraints are covered by `npm run test:db`. **Not yet tested against a live Supabase project:** Google OAuth round-trip, real verification/recovery emails, network latency — pending provisioning (docs/PREVIEW_CHECKLIST.md).

First `npm run qa` run on CC-30 failed 6 module e2e tests that still expected the old Food nav (no "What to eat"); expectations updated → 36/36. Shortcut: `npm run qa` runs 2 → 3 → 4/5 → 6 → 6b → 7 → 7b → 7c (5b needs local PostgreSQL).

## P0 accounts — acceptance criteria evidence
| # | Criterion | Evidence |
| --- | --- | --- |
| 1 | Guests browse without authentication | e2e `guests explore…` (auth build) + all local e2e |
| 2 | Guests create temporary passport progress | e2e `guests explore…`, `Guest passport (local mode)` |
| 3 | Encouraged, not forced, to register | e2e: passport guest CTA; no route requires login except `/profile` |
| 4 | Register and log in | e2e `signup keeps guest progress…`, `wrong password…`, `password recovery and reset` (mock Supabase) |
| 5 | Guest progress survives account creation | e2e `signup keeps guest progress…` (rows verified in mock DB) |
| 6 | Existing + guest progress merge without duplicates | e2e `…merges guest progress without duplicates`; unit `passport-merge` (idempotent, unique keys); DB test `guest merge upsert keeps one row` |
| 7 | Persists after logout + login | e2e `…survives logout + login` |
| 8 | Syncs across devices | e2e two browser contexts |
| 9 | User A cannot access user B's records | DB test (RLS) `user A cannot read user B passport`, `user cannot write rows for another user`; e2e isolation on shared device |
| 10 | Ordinary users cannot use admin functions | DB tests (non-editor update has no effect) + e2e `ordinary users cannot use admin functions` |
| 11 | Logout does not expose previous user's data | e2e isolation + logout tests (passport resets to 0) |
| 12 | Food discovery unchanged | full local e2e suite (50) on server build and static export |
Not yet verified (needs a provisioned project): real Google OAuth, real verification / reset emails, Supabase JWT/refresh behaviour beyond the mock.

## What the tests cover
**Unit (26)** — Vietnamese normalisation & accent-insensitive matching; importer (Vietnamese categories, accent-free province
names, region-wide origins, rejection of unknown province/category/duplicates, verified-without-sources warning, CSV quoting);
availability index (samples excluded unless requested); every filter family incl. combined region+category, diet, spice,
venue-dependent filters, tried/saved, chip add/remove; opening hours in Asia/Ho_Chi_Minh incl. past-midnight ranges;
Surprise-me hard constraints; passport maths; map progressive-disclosure tiers and deterministic marker placement.

**Integration (13)** — 63 provinces, 6 regions summing to 63, geometry for each; Hoàng Sa + Trường Sa present; 63 → 34 current units;
every label point inside its province polygon; catalogue schema-valid, unique ids, origins resolve with matching region;
seed labelled seed/unverified; all three categories present; every establishment inside the 2025 HCMC boundary; real venues
require sources + lastVerified; samples labelled `[SAMPLE]` and absent from real files; links reference existing records and
verified real links need evidence; a Hà Nội point is rejected by the HCMC boundary.

**End-to-end (15 scenarios × 2 devices)**
| Scenario | Desktop | Mobile |
| --- | --- | --- |
| **Priority journey**: home page = Explore map → region *Bắc Trung Bộ* + *Sweet* → filtered list (count, chips, only Sweet) → *Kẹo cu đơ Hà Tĩnh* → origin + "not yet verified" → HCMC block = "No verified HCMC establishment found", no samples → Settings (Food active, 4 modules disabled "Coming soon") | ✅ | ✅ |
| Sample venues opt-in, SAMPLE-badged, real status stays "none found", sample place page warns + directions disabled | ✅ | ✅ |
| Map: boundaries loaded, both archipelago labels visible, national view shows exactly the 11 representative dishes | ✅ | ✅ |
| Map: region selection reveals more dishes; clicking Lai Châu selects the province (heading + chip) | ✅ | ✅ |
| Map: dish marker → preview → dish page | ✅ | ✅ |
| Catalogue: "bun bo hue" finds Bún bò Huế; Snack + Tây Nam Bộ combine; chips; clear all restores 138 | ✅ | ✅ |
| Save + tried → Saved list, Passport counts/region progress, Tried filter | ✅ | ✅ |
| Vietnamese localisation (tagline, `<html lang="vi">`) | ✅ | ✅ |
| Surprise me returns a dish | ✅ | ✅ |
| Nearby: 5 real venues, no SAMPLE badges by default; with samples on, 13 cards of which 8 SAMPLE-badged | ✅ | ✅ |
| Dish page (Cơm tấm): licensed photo with author + licence caption (Commons stubbed), real venue row with address, Michelin note, "listed by source" status, Google Maps link; venue page shows approximate-location note + linked sources | ✅ | ✅ |
| Header language switch shows the active language (EN highlighted; VI switches copy and back) | ✅ | ✅ |
| Home page is the culinary map; Discover at `/discover` links back to the map | ✅ | ✅ |
| Admin import validator: 1 valid row, 1 rejected with reason | ✅ | ✅ |
| All 10 screens return 200 with no uncaught page errors | ✅ | ✅ |

## Dish-at-place photos (venue cards) — `e2e/venue-photos.spec.ts`, `tests/unit/venue-photo.test.ts`
The real dataset has no venue photos yet, so the e2e test injects one venue-specific photo (Góc Huế, 41 Kỳ Đồng × bánh khoái) into the served `/data/food.json`.
| Requirement | Evidence | Desktop | Mobile |
| --- | --- | --- | --- |
| Venue-specific image shown when present | bánh khoái page: that card `data-kind="venue-specific"`, correct `src`, caption "Photo of this dish at this venue" | ✅ | ✅ |
| Generic dish image fallback | bánh nặm page: every card `generic-dish`, caption "not from this venue" | ✅ | ✅ |
| Icon fallback when no image exists | bánh khoái (no generic photo): other venues show the icon, no credit | ✅ | ✅ |
| Broken image → icon, credit removed | image 404 | ✅ | ✅ |
| No layout break on mobile | no horizontal overflow; square 56/64 px thumbnail inside the card; status + Google Maps CTA inside the card | ✅ | ✅ |
| No wrong-dish image for a different relation | same venue on the bánh nặm page never shows the bánh khoái photo; unit test for link/dish mismatch | ✅ | ✅ |
| Schema / DB | photo needs source, attribution, licence, date (unit); incomplete photo rejected by CHECK (DB); row round-trip (unit) | ✅ | — |

## Multi-experience foundations / Sport — `e2e/experiences.spec.ts`, `tests/unit/experiences.test.ts`
| Check | Result |
| --- | --- |
| Settings lists Food, Bars, Coffee, Spa, Shopping, Sport in order; Food active; EN + VI names; Sport "Pilot planned" with Pickleball + Pilates; VI labels | ✅ e2e desktop + mobile |
| Food regression: nav labels unchanged (Food Map … Saved), catalogue 138 dishes, passport shows 6 modules with only Food active; existing priority journey + passport suites unchanged | ✅ e2e |
| Feature flags cannot enable unimplemented modules; unknown mode falls back to Food; food-only filters/map absent from other modules; nav labels for every module in EN/VI | ✅ unit |
| Food passport ignores/never emits other experiences' rows | ✅ unit + DB |

## Shared Experience Engine / Coffee pilot — `e2e-modules/coffee.spec.ts`, `e2e/experiences.spec.ts`, `tests/unit/engine.test.ts`
| Acceptance criterion | Evidence |
| --- | --- |
| Existing Food functionality intact | all Food suites green (64 server + 64 static e2e, 18 account e2e, unit, DB) |
| Navigation changes when switching modes, and back | Settings → Coffee → `/coffee/`, nav = Café Map … Coffee Passport (desktop) / Map … Passport (mobile); Settings → Food restores Food nav (e2e-modules) |
| Active mode has its own catalogue, discovery, map, filters | Coffee catalogue (categories, attributes, search), item detail, map/Nearby/establishment page (e2e-modules) |
| Shared components reused, not cloned | Food dish pages render the engine `OfferingRow`; Food index = engine index (unit equality on the real dataset); one route set for all modules |
| Food-specific filters never in other modules | no filter panel / region chips on the Coffee catalogue (e2e); registry check (unit) |
| Module attributes render | card + detail attributes (e2e-modules) |
| Records and user history preserved | additive migrations 0005/0006; Food passport unchanged after Coffee activity (e2e-modules, unit, DB) |
| Shared accounts across experiences | per-experience rows, merge and round-trip (unit); same-account Sport/Coffee rows (DB) |
| Evidence attached to the correct offering | offering photo only for its own item (unit + e2e-modules); offering evidence rules (unit + DB) |
| Only HCMC establishments recommended | module files validated against the HCMC boundary (integration); samples/candidates excluded by the shared index (unit + e2e-modules) |
| Feature flags block unfinished modules | flag-off build: `/coffee/…` shows "not available yet" (e2e); unimplemented modules unselectable even with flags (unit) |
| Cross-module tests | added (unit, integration, DB, e2e, e2e-modules) |

## Engine completion, pilots, auth gate, cache — acceptance evidence
| Requirement | Evidence |
| --- | --- |
| Food on shared components, no regressions (regions, provinces, Savory/Sweet/Snack, map, URLs, venues, photos, evidence, saved, passport) | all 32 Food scenarios × 2 devices green on server + static builds |
| No consumer seed banner; samples dev-only; provenance in Admin | `priority-journey` (no data-banner), `journeys` production check (no sample venues in data, no toggle, no banners); Admin → Overview `admin-data-quality` |
| Account first in Settings; no header auth buttons | e2e-auth "Settings shows Account first…", "guests browse freely…" |
| Passport gate: immediate prompt, Google + email, mode switching, recovery, cancel returns, success opens the requested passport, guest progress migrated, no repeat prompt, direct URLs, session expiry, Coffee passport gated | e2e-auth gate tests (desktop modal / mobile sheet) |
| One account, separate passports per experience; cross-device | e2e-auth "Coffee progress syncs across devices and never mixes with Food" |
| Mode switching repeatedly; direct URLs; back; refresh | e2e-modules `journeys.spec.ts` |
| Module filters (item + establishment attributes) | journeys: speciality-café filter → pour-over only |
| Disabled flags | journeys: Bars/Spa/Sport unavailable; e2e flag-off build: Coffee unavailable |
| Service-worker cache invalidation + updated data visible | e2e-modules `cache.spec.ts` (real SW) |
| Offering photos honest | engine unit tests; Coffee rows show icon (no photos), Food venue-photo suite |
| Failed writes never report success | unit "writes never report false success"; Admin shows ✗ with the database message |

Screenshots (desktop + Pixel 7) in `docs/screenshots/`: `*-food-map`, `*-food-catalogue`, `*-food-dish`, `*-settings`, `*-settings-account-guest`, `*-passport-gate`, `*-coffee-map`, `*-coffee-catalogue`, `*-coffee-item`, `*-coffee-cafe`.

## Facebook + phone sign-in (2026-11-28, review branch `claude/auth-facebook-phone`, D69)

| Command | Result |
| --- | --- |
| `npm run qa` | ✅ exit 0 — unit 21 files / 162 (+3 sign-in method rules), Food e2e 93, account e2e **36** (+2 tests ×2 viewports: phone flow with bad number / wrong code / right code + guest progress kept; Facebook button → provider=facebook with return to the requested page), module e2e 46 |

Not verified live: real Google/Facebook/SMS sign-in needs the providers switched on in Supabase and the Vercel settings (`docs/AUTH_SETUP.md`).

## Production database: 0011 + 0012 applied (2026-11-28, `aibainipwgqbluhnqepu`)

Applied by Claude Code through the Supabase connector at the PO's request (the GitHub `SUPABASE_DB_URL` secret is not set yet, so the automatic job stopped at its secret check). One transaction, rehearsed first on a local copy in the same state (0001–0010 + seed from `8f429f1`).

| Check after apply | Result |
| --- | --- |
| Closures / exact Google Maps links | 3 / 30 |
| Old `editors write` policies / new per-action editor policies | 0 / 42 |
| `anon` can call `delete_my_account()` | false |
| Migration history (`supabase_migrations.schema_migrations`) | 0001–0012 — the automation will see them as applied (`supabase db push` dry run on the rehearsal copy: "up to date") |
| Row counts (dishes / establishments / links / items / offerings) | 138 / 170 / 121 / 37 / 61 (unchanged) |
| Security advisors | only the intended ones: `is_editor()` callable (every RLS policy needs it), `delete_my_account()` callable by signed-in users |

Not applied by hand: the tidier search text for the other 140 Google Maps search links — the next automatic run's seed applies it.

## Share links + closures (2026-11-28, review branch `claude/share-links-closures`, D67)

| Command | Result |
| --- | --- |
| `npm run qa` | unit 19 files / 156 · Food e2e 93 (incl. new `e2e/closure.spec.ts` ×2) · account e2e 32 · module e2e 2 failed on first run — the egg-coffee test expected 4 cafés; Ông Chú Cuội Hẻm is now closed → test updated to 3 and the specialty filter derivation excludes closed cafés → module e2e **46 passed** |
| `npm run test:db` | parity 10/10 · RLS **59/59** (+2: seeded closures stored, invalid closure rejected; migration 0012) |
| Data | 30 venues carry exact Google Maps place links (27 matched + 3 closed); 3 closures; Bún bò Huế 10 → 9 venues (still 5+); Food buckets unchanged 102 / 26 / 10 |

## KEX-DB-01 staging (2026-11-28, Supabase `aibainipwgqbluhnqepu`, commit `8f429f1`)

Run by the PO's operator assistant in the Supabase SQL editor; **reported to Claude Code, not independently re-run** (no project access here).

| Step | Result |
| --- | --- |
| Migrations 0001 → 0010 (once each, in order) | ✅ no errors |
| Pre-flight query (0006 / 0008 / 0009 / 0010) | ✅ all `true` |
| RLS on public tables | ✅ 23/23 enabled |
| `supabase/seed.sql` | ✅ no errors |
| Seed parity (`scripts/print-seed-parity-sql.ts`) | ✅ 10/10 PASS — dishes 138, unknown-spice 0, establishments 170, tags 170, Food links 121, items 37, offerings 61, street pins 126, building pins 1, samples 0 |
| Access checks (guest / non-editor / editor), REST bypass, issue #2 A1–A6 | ⏳ need the Vercel Preview with the staging env + redirect URLs |

## KEX-SEC-01 / KEX-DB-01 / Food coverage (2026-11-28, review branch `claude/kex-sec-01`, base cd7504c)

| Command | Result |
| --- | --- |
| `npm run qa` | ✅ exit 0 — typecheck, lint (1 pre-existing warning in `scripts/neighbourhood-coverage.ts`), unit+integration 16 files / 148, Food e2e 91, account e2e **32** (was 28: +guest, +editor admin flows, non-editor test rewritten; ×2 viewports), module e2e **46** (was 42: +public-build admin gate ×2) |
| `npx vitest run` (after adding the coverage test) | ✅ 17 files / 151 |
| `npm run test:db` | ✅ seed parity **10/10 PASS**, RLS **53/53 PASS** (7 new KEX-SEC-01 checks) |
| Mutation check | Granting the "attacker" identity the editor role turns 5 KEX-SEC-01 checks red → the checks are not vacuous |
| `VERCEL=1 NEXT_PUBLIC_LOCAL_ADMIN=1` config load | ✅ refused with the KEX-SEC-01 error; without the flag the config loads |
| `npm run data:food-coverage` | ✅ 0 = 102 · 1–4 = 26 · 5+ = 10 (sum 138), 118 real venues, 0 outside HCMC, 121 public links |

**Evidence by flow.** Public build (no Supabase, no flag; modules build): `/admin/` → "Admin is not available on this deployment", no `admin`/`admin-auth`/tabs/save/coverage elements, no Settings entry point; Food and Bars catalogues still load. Supabase build + mock: guest → editor sign-in only (`admin-locked` state guest); signed-in non-editor → "not an editor — no access", no tools; editor (role granted through the mock's `/__role`, standing in for an admin's `user_roles` insert) → tools, "Save to database". Database: anon and a signed-in non-editor attempt insert/update/delete on dishes, restaurants, links, offerings, items, experience tags, dish origins, `user_roles` (self-escalation) and `content_audit` (forge/erase) — all refused, counts unchanged; the editor's write succeeds and is audited with the editor id.

**Not verified:** a hosted Supabase project (no authorized staging project or credentials; see `docs/STAGING_RUNBOOK.md` §0). The mock does not enforce RLS for curated tables, so bypass protection is proven on PostgreSQL only.

## KEX-QA-03 (2026-11-28, review branch `claude/kex-review-2026-11-28`)
- Reproduced at 1b6a1be: `scripts/intake.ts` set `precision: "exact"` for every supplied coordinate; `research-exchange/geocodes/CC-BARS-003.json` held a stale **street** point for Bùi Viện (10.762988, 106.696052 — GPT-BARS-001's cached geocode for the same key) instead of the supplied OSM POI (10.7673944, 106.6940607), and no pin for Phú Mỹ Hưng; the snapshot was written **before** supplied coordinates were applied.
- Fix: `selectPin` / `resolvePins` / `snapshotMismatches` in `src/lib/data/exchange.ts` (shared by dry run and apply); batch schema requires `coordinatePrecision` + `coordinateSource` with lon/lat; snapshot stores selected pins; apply reuses it with a parity check and no geocoder calls; precision `building` added (schema, migration 0010, Admin, UI label "building-level location").
- Tests: `tests/unit/exchange.test.ts` KEX-QA-03 block (6): schema requires precision+source; supplied POI → exact, supplied building → building; supplied wins over the conflicting cached point (the real Bùi Viện values); geocoder precision preserved, unknown → street; dry-run/apply parity (snapshot reused, later geocoder change ignored, stale 1b6a1be-style snapshot refused, changed supplied precision refused); `building` accepted, other values rejected. DB: building stored, `unit` rejected by CHECK.
- Intake evidence: apply against the old CC-BARS-003 snapshot **refused** before any write; fresh dry run pins Bùi Viện `exact · supplied` (OSM node 13541335701) and Phú Mỹ Hưng `building · supplied` (OSM way 1510577907); CC-BARS-003 apply still **held**. Throwaway CC-TEST-996: dry-run pins == applied establishments (building 10.7248058,106.7208204; geocoded exact 10.803692,106.735325), then rolled back, artifacts removed, data identical to HEAD.
- `npm run qa` exit 0: unit **16 files / 148** · Food e2e **91** · account e2e **28** · module e2e **42**; `npm run test:db` **46 checks, ALL PASSED**. Live Supabase: unverified.

## CC-BARS-003 applied (2026-11-28, production branch)
- `npm run intake -- research-exchange/inbox/CC-BARS-003.json --apply`: 2 accepted, 0 rejected; "pins reused from the dry run of 2026-11-28T05:57:07Z (no new Nominatim queries; supplied coordinates verified unchanged)".
- Stored: `pasteur-street-craft-beer-bui-vien-212-de-tham` **exact** 10.7673944, 106.6940607 (OSM node 13541335701); `pasteur-street-craft-beer-phu-my-hung-cr5-01` **building** 10.7248058, 106.7208204 (OSM way 1510577907, shown as "building-level location"). Brand attribute + official directory source on both.
- Net: Bars establishments 28 → **30** (+2 distinct); Bars offerings 28 → **30** (+2 craft-beer links); Craft Beer venues 26 → **28**. All experiences: 168 → 170 establishments, 180 → 182 offerings (exchange export). Hoàng Sa still withheld.
- `npm run qa` exit 0: unit **16 / 148** · Food e2e **91** · account e2e **28** · module e2e **42**; `npm run test:db` ALL PASSED.

## Thảo Điền sprint round 1 (2026-11-28, branch `claude/neighbourhood-audit`, original commit f0e062b — rebased onto 8982520)
- Intake: CC-TDCOFFEE-001 dry run 2/1 → after the new approved-area pin rule 1/2; apply 1/2 (geocodes reused from the dry run). CC-TDSPORT-001 dry run 2/0 → 1/1; apply 1/1. Imported: Anh Coffee Matcha Bar, UFiTU Pilates+ Thảo Điền. Withheld with reasons: Cafe 1/4, Olaben (pins outside the approved area), The Snap Cafe (address conflict). Spa / bars: 0 eligible (recorded in queue.json).
- Defect found and fixed: two numbered-street geocodes ("Đường số 38", "Đường số 10") landed outside Thảo Đien but passed the 6 km district check → new rule (pin must be inside the approved neighbourhood polygon).
- Test change: `e2e-modules/journeys.spec.ts` specialty-café filter expectation now derived from the data (was hard-coded 1/13; correct value after the import is 2/13).
- `npm run qa` exit 0: unit **16 files / 142** · Food e2e **91** · account e2e **28** · module e2e **42**; `npm run test:db` ALL PASSED. Coverage: `npm run data:neighbourhoods` → Thảo Điền 8 venues (bars 4, sport 3, coffee 1).

## KEX-IMPORT-01 + KEX-QA-02 (2026-11-28, review branch `claude/kex-review-2026-11-28`)
- KEX-IMPORT-01: `tests/unit/unknown-spice.test.ts` (10): omitted/blank spice → unknown (not provided, never 0); legacy numbers and numeric strings kept (incl. a real 0); out-of-range clamped with warning; non-numeric → unknown with warning; merge never erases a recorded level; `spiceWithin` + catalogue filter + Surprise me + Hôm nay ăn gì? exclude unknown below "any"; bundled data all recorded; Supabase NULL ↔ absent round trip. DB (`tests/db/rls.sql`, migration 0009): omitted spice stored NULL; NULL excluded by `spice_level <= 0`; 5 rejected by CHECK; seeded legacy levels all non-null. GPT-CAT-001 rows from PR #1 (scratch copy, importer + merge only, no queue/audit change): both dishes import with spice unknown and are excluded from strict no-spice. Seed SQL byte-identical.
- KEX-QA-02: see `research-exchange/reports/KEX-QA-02.md`. e2e `KEX-QA-02: street-level pins are labelled approximate` (desktop + Pixel 7). Intake smoke test for the shared-pin warning (throwaway row, artifacts removed). CC-BARS-003 dry run 2 accepted / 0 rejected (apply held).
- `npm run qa` exit 0: unit **16 files / 142 tests** · Food e2e **91** · account e2e **28** · module e2e **42**; `npm run test:db` **44 checks, ALL PASSED**. Live Supabase: unverified.

## KEX-QA-01 (2026-11-28)
- `src/lib/food/what-to-eat-report.ts`: headline `dishesWithVenue` now uses `recommend(...).withVenue` (was `.eligible` → 138/138); report shows **36 / 138** = public page; `dishesEligible` (138) reported separately. Regression `tests/unit/what-to-eat-report.test.ts` (3 tests): equals unique real linked dishes and `foodStats().itemsWithEstablishments`; an added unlinked dish does not change the headline; sample-only links never count.
- Intake determinism: dry-run geocode snapshot reused by apply; per-run report history; dry run never downgrades an imported queue entry. Smoke test (throwaway batch CC-TEST-998: dry run → apply showed "geocodes reused from the dry run" → `--rollback`, artifacts removed; data and queue identical to HEAD).
- Lint defect found by `npm run qa`: `e2e-modules/journeys.spec.ts` used `require()` (introduced in 9787dc3) — fixed with an ES import.
- `npm run qa` exit 0: typecheck ✓ · lint ✓ · unit+integration **15 files / 132 tests** · build ✓ · build:e2e ✓ · Food e2e **91** · account e2e (mock Supabase) **28** · module e2e **40**; `npm run test:db` **ALL DB TESTS PASSED** (40). Live Supabase still unverified.

## Craft beer batch GPT-BARS-001 (BAR-CRAFT-20261128-01) — 2026-11-28
- Converted with `npm run exchange:convert` (field mapping printed; 2 existing venues matched), dry run → apply via `npm run intake`; report `research-exchange/reports/GPT-BARS-001.md` (per venue: decision, pin precision, geocoder match, reasons).
- Result: 32 received · 2 existing duplicates merged (ids, names, evidence kept; sources + brand added) · 24 new establishments · 6 rejected with reasons · 24 new offering links (craft-beer) · Bars: 28 unique venues, Craft beer: 26 venues · 0 prices · 0 photos.
- Dry run 27/5 vs apply 26/6: Nominatim returned different street-level points in dry run 3; the apply's points equal dry run 1's (correction of my first note). Analysis + fixes (snapshot reuse, per-run report history) in `research-exchange/reports/GPT-BARS-001-dryrun-vs-apply.md`.
- Tests: `e2e-modules/journeys.spec.ts` "Bars craft beer batch: live venue counts" (catalogue coverage, item places, item venue rows, map list count = data) desktop + Pixel 7; module suite 40/40; Food 91/91; unit 129/129. Screenshots `docs/screenshots/bars-craft/`.
- Copy fix: the pilot banner said "verified entries"; now "every entry cites a published source; most are not yet independently verified".

## PO decisions D55–D58 + data scaling (2026-11-28)
- **Mobile nav (D55):** `e2e/what-to-eat.spec.ts` "Food: five tabs; Explore switches between Map and Discover" (Pixel 7): bottom bar = Explore · Eat today · Catalogue · Nearby · Passport; Explore stays active on Discover; deep link `/discover/` selects Discover. Module modes: Explore · Catalogue · Nearby · Passport (`e2e-modules/coffee.spec.ts`, `journeys.spec.ts`). Desktop nav unchanged (`e2e/experiences.spec.ts`).
- **Meal time (D56):** unit "meal time ranks by default and is strict only when asked"; e2e zero-result test now needs "Only late night"; results split (`wte-results` with places, `wte-unplaced` without) with eligible = with places + without places and unique place count (unit compares with deduplicated links).
- **Themes (D57):** `e2e-modules/visual.spec.ts` checks `--forest` per mode (bars #5e4b78, coffee #6e4f35, spa #2e6664, sport #22665a); Food `--ivory` #f3f5ef. Screenshots `docs/screenshots/themes/`.
- **Counts:** catalogue "1 of 138 dishes", coverage line and per-dish place counts; Settings → About and Admin coverage (e2e "live data counts").
- **Research exchange:** `tests/unit/exchange.test.ts` (schema, unknown ids, outside HCMC, duplicate vs legacy id merge, module items, photo metadata, geocode sanity incl. the Kira Pilates wrong-business case, queue overlap); `engine-import.test.ts` evidence guard. Intake end-to-end: CC-FOOD-009 dry run → apply → **rollback (12 files restored, data identical to git)** → re-apply with Chè Hiển Khánh excluded → 118 venues / 121 links; reports regenerated.
- **Supabase:** real project still not provisioned — **live Supabase integration remains unverified**; DB behaviour verified on local PostgreSQL only.

## Hôm nay ăn gì? P0 fix (EAT-01…08) — reproduced, root-caused, fixed
**Reproduced** on the deployed commit (`60bb14f`, production build, Pixel 7 + desktop, clock 12:00 HCMC) with saved preferences Vegan + No pork: **0 cards**, empty state below a full-screen panel, 0 console errors → `docs/screenshots/what-to-eat/p0/before-*`.
**Root cause** (real bundled data): 21/138 dishes are tagged vegan but only 1 has a listed HCMC place and none is a lunch dish; the engine required a place for every suggestion; saved diet chips were locked on (no per-meal override); the empty message gave no reason. Also found: the page used the browse availability index (could include sample venues when enabled) — now `useRealAvailability`; on mobile the pill rows widened the page (horizontal overflow) — fixed with a `minmax(0,1fr)` grid track and an e2e guard.
**After**: same setup → vegan suggestions (Cơm lam Hòa Bình, Xôi ngũ sắc) labelled "No HCMC place listed yet"; default lunch → 6 suggestions (67 eligible, 19 with a place); zero-result example (late night + vegetarian + no pork + no seafood) lists Meal time → 27 dishes, Vegetarian → 3, No pork → 1, No fish/seafood → 0 → `docs/screenshots/what-to-eat/p0/after-*`.
Tests: `tests/unit/what-to-eat.test.ts` (16, all on the real dataset: PO scenario table — no filters, lunch + <50k, weight management, vegan, saved Vegan + No pork, zero-result explanation, special dining, surprise, missing restaurant data), `e2e/what-to-eat.spec.ts` (10 × desktop + Pixel 7: guest default + scroll to results + no overflow, saved-preference bug, explained zero results, budget presets/validation/group total/reset, goals + special dining, surprise/not today/alternatives, advanced filters/save/find nearby, eaten + skip recent, Vietnamese, Admin). Supabase mode uses the same `useFoodData` path; not exercised live (project not provisioned).

## Hôm nay ăn gì? (CC-30) — `tests/unit/what-to-eat.test.ts`, `e2e/what-to-eat.spec.ts`, `tests/db/rls.sql` (0008)
| Acceptance | Evidence |
| --- | --- |
| Works for guests without completing filters; small diverse result set with reasons | unit "small, diverse set"; e2e "guest gets suggestions with reasons" (desktop + Pixel 7) |
| Hard constraints (meal, diet, spice, region, known allergens, ingredient words, recent / not-interested / new / saved) | unit tests ×4; e2e "filters change the results", "marking as eaten with skip-recent" |
| Unknown price / hours never exclude, they add cautions | unit "never excludes on unknown price/hours" |
| Only real (non-sample) HCMC venues; distance respected | unit tests |
| All 12 collections + 6 modes return suggestions, bilingual reasons | unit; `docs/WHAT_TO_EAT_REPORT.md` (0 empty presets) |
| Surprise / alternatives / save / find places / not today | e2e "collection preset, surprise, save and find places", "alternatives differ" |
| Settings preferences applied (no pork removes Cơm tấm) | e2e "saved preferences are applied" |
| Provenance: nothing recorded without a source is called sourced; nutrition needs a source | unit "eating profile provenance"; importer test; DB "nutrition without source rejected" |
| Admin eating/dining fields + Recommendations completeness tab | e2e "Admin shows recommendation data completeness"; typecheck |
Screenshots: `docs/screenshots/what-to-eat/{desktop,mobile,desktop-filters,mobile-filters}.png` (clock fixed to 12:00 HCMC). Defect found and fixed: eating attributes saved without a source were labelled "sourced" (now "estimate").

## P1 visual parity — `e2e-modules/visual.spec.ts` + screenshots
| Criterion | Evidence |
| --- | --- |
| Catalogue cards are not text-only (all four modules) | every card has a photo thumbnail or category illustration + illustrated category badge |
| Every category has an icon (chips, filter drawer, discover, badges) | category chips contain `item-art` |
| Detail pages support hero imagery | item page shows the reference photo (credit, licence, source) or a labelled illustration |
| Establishment cards prioritise offering photos; no misleading images | venue thumb kinds limited to offering photo / labelled reference / illustration; reference photos captioned "not from this venue" |
| No broken image elements | no loaded `<img>` with zero natural width; all 69 Commons files verified via the API (`npm run data:experiences -- --check-images`) |
| Sport: distinct Pickleball / Pilates identity | Settings pilot chips, establishment medallions and map markers differ |
| Map markers carry module identity | `venue-marker-art` on module maps |
| Food unaffected | all Food suites green; Food venue fallback is now its dish illustration (was a pin) |

Before/after screenshots for Bars, Coffee, Spa and Sport (catalogue, item, map; Sport discover; Food catalogue for comparison), desktop and Pixel 7: `docs/screenshots/parity/before-*` and `after-*`. **Known:** inside this sandbox Wikimedia refuses automated image downloads, so screenshots show the illustration fallback where a real browser shows the Commons photo (same as Food's photos).

## Browser evidence (screenshots, `docs/screenshots/`)
Desktop: `desktop-01-discover`, `02-explore-national` (home page), `03-explore-region-sweet`, `04-explore-mien-bac`, `05-dish-detail`,
`06-catalogue`, `07-settings`, `08-nearby-empty`, `09-nearby-samples`, `10-dish-hcmc-with-samples`, `11-admin`, `12-dish-real-venues`, `13-place-real`.
Mobile (Pixel 7): `mobile-01-discover`, `02-explore`, `03-explore-region`, `04-explore-list`, `05-dish`, `06-settings`.

## Defects found and fixed in Sprint 3
| # | Defect | Fix |
| --- | --- | --- |
| S3-1 | Master import would overwrite existing `spiceLevel`/`prominence` with importer defaults when the CSV lacked those columns (found by CLI dry run) | Importer records supplied fields; merge only updates those; unit test |
| S3-2 | Candidate links never surfaced for admins (rank tie with none-found) | Ranking fix; unit test |
| S3-3 | Admin HCMC boundary check crashed (GeometryCollection vs FeatureCollection) | Handles both; e2e |
| S3-4 | Audit trigger referenced columns absent on some tables | JSON-based key extraction; DB test |

## Defects found and fixed during this checkpoint
| # | Defect | Fix |
| --- | --- | --- |
| Q1 | Map canvas rendered 300 px tall (MapLibre CSS overrode `absolute inset-0`) | Container sized with `h-full w-full` |
| Q2 | Service worker turned redirected navigations into `net::ERR_FAILED` | Network-first navigations, never cache redirected responses; `trailingSlash: true` everywhere |
| Q3 | On phones, selecting a region still showed only 3 dishes (absolute zoom thresholds) | Disclosure relative to device's fit-Vietnam zoom + selection floors (DECISIONS D12) |
| Q4 | Static export 152 MB (catalogue embedded in every page) | Single `/data/food.json`; compact locator geometry → 22 MB |
| Q5 | Clean-checkout typecheck failed (`PageProps` globals not generated) | `typecheck` runs `next typegen` first |
| Q6 | Hoàng Sa/Trường Sa islands sub-pixel at national zoom | Always-visible island dots + labels |

## Known issues / not verified
- **Local e2e pitfall:** Playwright reuses any server already on port 3100 (`reuseExistingServer` outside CI). A leftover `next-server` from an older build serves 500s for new JS chunks and makes ~40 tests fail. Stop it (`pkill -f next-server`) before `npm run test:e2e`.
- Coffee pilot dataset is intentionally empty; e2e-modules uses a labelled test fixture. Coffee stays off until data + Codex QA + PO approval.
- Admin is not yet configurable per module, and Supabase mode does not yet read `experience_items`/`offerings` (CC-25).
- No real venue-specific dish photos yet (licensing, D31); the venue-photo e2e uses an injected test fixture.
- **Dish photos from Wikimedia Commons were not rendered inside the sandbox** (Wikimedia applies its bot policy to automated clients). URLs come from the Commons API; e2e stubs the image. Please confirm photos display in a normal browser; the illustration is shown if a photo fails.
- Google Maps links were checked for correct format, not opened (google.com is not reachable from the sandbox).
- No-WebGL SVG fallback map is implemented but not exercised by e2e.
- Nearby street basemap (OpenFreeMap) could not be tested — host unreachable from the sandbox; the offline fallback (HCMC boundary only) is what the screenshots show.
- Geolocation ("My location") not tested (requires permission prompt).
- Service-worker offline behaviour verified only indirectly (navigations work with SW active); no airplane-mode test.
- No formal accessibility (axe) or Lighthouse performance audit yet.
- Supabase migration is authored but has not been applied to a database.

## Independent production checks · 28 Nov 2026

- PASS: At 390 × 844 the Food bottom bar displayed Explore, Eat today, Catalogue, Nearby and Passport, with icons. Explore contained Food Map and Discover tabs. Public Food and What to eat loaded as a guest. Settings listed Account first and Shopping disabled.
- PASS: Vegan + No pork remained selected after requesting recommendations. The tested live baseline showed 21 eligible dishes, 1 dish with places (4 venues) and 20 suggestions explicitly labelled without a local listing.
- PASS: Vercel showed 9787dc3 Current Production, and live Settings counted 28 Bars branches and 36/138 Food dishes with places. Live Settings identified Local mode.
- OPEN KEX-QA-01: the generated meal report reads `recommend(...).eligible` as a venue count. Expected 36/138. Actual 138/138 at production source commit 9787dc3. The issue was queued to Claude, which acknowledged it and reported a passing local regression. Review the actual follow-up diff before closing.
- OPEN KEX-QA-02: duplicate street-level coordinate for two Xuân Thủy branches in the deployed Bars data. Their addresses are 120 and 26B. Review exact pins and shared street-cache results before relying on marker placement.
- OPEN KEX-IMPORT-01: unknown spice becomes 0 during catalogue intake and can pass the strict no-spice filter. Hold GPT-CAT-001 until the behavior is corrected or the candidate's spice level can be sourced accurately.
- Baseline runner: Node typecheck, lint (one unused-variable warning), 129 Vitest checks including the separate 20/20 data-validator run, and production/test builds passed at e10b701. Playwright did not complete successfully in this environment. The runner reported local network-interface errors and browser launch failures. Claude reported Food 91/91, module 40/40, and local database 40/40 at 9787dc3. Those runs have agent-reported status. Signed-in production persistence, full theme/contrast coverage, exact Bars pins, and the Passport auth return remain open.
- On the production source at 9787dc3, the independent Vitest rerun passed 129/129. ESLint failed at `e2e-modules/journeys.spec.ts:105` because the new Bars test uses a restricted `require()` import. Claude identified the same failure and reported correcting it locally. That fix needs review.
