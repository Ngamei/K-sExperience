# Implementation plan & checklist

_Last updated: 2026-11-27 · Branch `claude/trusting-clarke-44sf7b`_

Legend: ✅ done and verified by automated test and/or browser evidence · 🟡 partial · ⬜ not started · ⛔ blocked

## Phase 1 — Inspect & recover
- ✅ Inspected repo: empty (no commits, no previous-session code). Nothing to recover → fresh project (DECISIONS D1).

## Phase 2 — Environment
- ✅ Node 22, npm; dependencies install cleanly (`npm ci`, 0 vulnerabilities).
- ✅ Geographic data downloaded (geoBoundaries via GitHub). GADM, Wikimedia and tile servers are **not reachable** from the build sandbox.
- ✅ App runs locally (`npm run dev`), production build, static export, offline preview zip.

## Phase 3 — Design system, navigation, experience selector
- ✅ Tokens (ivory/forest/terracotta/sage/charcoal + ochre for Snack), Fraunces + Be Vietnam Pro, primitives (Button, Badge, Chip, Sheet).
- ✅ App shell: desktop top nav, mobile bottom tab bar, seed/sample data banners.
- ✅ Experience registry; Settings → Experience Mode (Food active; Bars/Coffee/Spa/Shopping "Coming soon", disabled) — e2e.
- ✅ EN/VI localisation of UI chrome — e2e.

## Phase 4 — Catalogue, import, search, filters
- ✅ Zod schema for regions, provinces, dishes, restaurants, links.
- ✅ Importer (JSON + CSV, Vietnamese category names, accent-insensitive province names, variant families, strict errors) — 6 unit tests + Admin e2e.
- ✅ Seed catalogue: 138 dishes through the importer, labelled seed everywhere.
- ⛔ **Master catalogue (500+ target)** — awaiting ChatGPT export in the documented import format.
- ✅ Accent-insensitive search; all 17 filter groups; chips; result counts — unit + e2e.

## Phase 5 — Vietnam culinary map
- ✅ Accurate boundaries (63 provinces), 6 region outlines, Hoàng Sa + Trường Sa drawn and labelled, Biển Đông label.
- ✅ 2025 administrative mapping shown on province selection and dish origins.
- ✅ Region chips (fit region), province click (select + filter), zoom, pan, clustering, progressive disclosure, filter-driven markers, dish preview — e2e desktop + mobile.
- ✅ No-WebGL SVG fallback (same geometry). 🟡 Not covered by e2e (headless has WebGL).
- ✅ 45 dishes have a licensed Wikimedia Commons photo with author/licence caption (e2e with stubbed image). 🟡 93 dishes still illustration-only; photo rendering from Commons not verifiable inside the sandbox (bot policy) — check in a real browser.
- ✅ Culinary map is the home page (`/`) — e2e.

## Phase 6 — HCMC establishments
- ✅ Separate entities, many-to-many links with status + evidence + lastVerified; HCMC-boundary rule enforced in tests (+ DB trigger in migration).
- ✅ Four statuses incl. "No verified HCMC establishment found"; dishes remain discoverable.
- ✅ Nearby (map + list, distance from neighbourhood/geolocation, budget, venue type, open now), Establishment details (hours, directions, delivery, evidence).
- ✅ Sample venues: opt-in, badged, directions disabled, excluded from recommendations — e2e.
- ✅ **5 real HCMC establishments** from published sources (Phở Hòa Pasteur, Bánh Mì Huỳnh Hoa, Cơm Tấm Ba Ghiền, Bánh Xèo 46A, Hủ Tiếu Hồng Phát) with addresses, OSM coordinates, Google Maps links, cited sources — integration + e2e.
- ✅ Every dish has a "Find on Google Maps (HCMC)" search button (live Google results, labelled as unchecked) — e2e.
- 🟡 **PO request: ≥ 5 venues per dish** — in progress via batch manual research (D22/D23). Progress tracked in `docs/VENUE_COVERAGE.md` (after batch 7: 113 venues, 32 dishes covered, 10 dishes at ≥ 5). Some regional dishes may never reach 5 real venues in HCMC.
- ⛔ **On-site/phone confirmation** of availability (to upgrade links to `verified-available`) — not done.

## Phase 7 — Saved, recommendations, passport
- ✅ Save + collections; tried dishes; Food Passport (tried, provinces, per-region completion, stamps) — e2e.
- ✅ Surprise me (weighted by preferences; hard constraints for diet/spice/category; never uses samples) — unit + e2e.

## Phase 7b — Hôm nay ăn gì? (CC-30)
- [x] Attribute audit (`docs/WHAT_TO_EAT_REPORT.md`), optional eating/dining schema (migration 0008), deterministic engine, `/what-to-eat` UI, 12 collections + 6 modes, Admin + importer + report, unit/e2e/DB tests.
- [ ] Codex QA; source cooking/portion/allergen and venue price/hours/atmosphere data (CX-09); v2 boosts / AI explanations only after PO approval (CC-31).

## Phase 8 — Admin
- ✅ Stats, coverage gaps, in-browser import validator + canonical JSON download, verification queue (local overrides, export; "verified" disabled without sources).
- ⛔ Auth/role protection (Supabase Auth) — blocked on credentials.

## Phase 9 — QA & deployment prep
- ✅ Typecheck, lint, 39 unit/integration tests, production build, 24 e2e (12 scenarios × desktop + mobile) on server build **and** static export.
- ✅ PWA manifest + service worker.
- ✅ Offline preview zip.
- ⬜ Vercel deployment — **not done; requires PO approval** (out of scope for this checkpoint).

## Release blockers (must be resolved before a public launch)
1. **Master catalogue** not imported; current data is unverified seed (no source references).
2. **HCMC venues are desk-researched only** (5 venues, all "listed by source · not yet confirmed"); only 5 of 138 dishes have a venue. Needs many more venues and on-site/phone confirmation.
3. **Supabase not connected** — no accounts/sync; saved data is per-browser. Needs project + anon key (PO approval for any paid tier).
4. **Admin is unauthenticated** in local mode — must be gated by Supabase Auth + `user_roles` before any hosted deployment that exposes it.
5. **Dish photography** — 45/138 dishes have licensed Commons photos (hot-linked); the rest need photos. Consider self-hosting photos in Supabase Storage for performance and offline use.
6. **2025 administrative mapping** (63 → 34) encoded from engineer knowledge — PM should verify against Resolution 202/2025/QH15.
7. ~~PO decisions pending~~ — all resolved 2026-11-27: D4 (single Miền Bắc region), D6 (HCMC = 2025 boundary incl. Bình Dương/BR-VT), D13 (English default), D14 (OpenFreeMap basemap).
8. Accessibility audit (keyboard on map markers is supported via buttons; full WCAG review not done) and performance budget review on real devices.
9. SEO: dish body text is client-rendered after `/data/food.json` loads (metadata is server-rendered). Consider server-rendering dish text if organic search matters.

## Next actions (proposed)
- ~~**HCMC boundary too coarse**~~ — fixed 2026-12-01 (D166): district-level boundary; Nhà Bè and Cần Giờ venues imported.
- **Sprint 4 — launch readiness (PO 2026-11-28, D81–D87):** parallel workstreams in `docs/BACKLOG.md` → *Sprint 4*. Auth + security are launch blockers (`docs/AUTH_CHECKLIST.md`); data enrichment runs concurrently, measured by `npm run data:profile-completeness` (baseline: 0/435 launch-ready); membership entitlements + Founding Member implemented but off; report-incorrect-information queue; independent QA per `docs/QA_HANDOVER.md`. Live payments stay off.
- **Settings/Admin separation (2026-11-28):** done on `claude/gifted-franklin-iltr35` — needs Codex access-control review, PO decisions D71/D72, PO approval to merge (applies migration 0013). Real hosted account creation + cross-device persistence still unverified (KEX-AUTH-01).
1. ChatGPT exports the master catalogue in the import format → `npm run data:import -- master.csv --dataset master --dry-run`, fix, import.
2. ~~PO decisions~~ — done (D4, D6, D13, D14 confirmed).
3. Extend HCMC venues (add via `data/source/hcmc-restaurants.source.json` + `npm run data:restaurants`) and confirm availability on site/by phone to upgrade links.
4. Create Supabase project (PO approval), apply migration, implement `SupabaseRepository` behind the `FoodData` shape, add Auth for Saved/Passport/Admin.
5. Source licensed photography; add Supabase Storage upload in Admin.
6. Fill the 4 provinces without dishes (Thái Nguyên, Đắk Nông, Đồng Nai, Hậu Giang) from the master catalogue.

## Sprint 5 — Pilot sprint (PO action plan 2026-11-29, D91)
- ✅ Stream A (trust + privacy, QA findings KEX-01, -03, -08, -10, -11, -13) — migration 0018, unit, DB and e2e tests; see `docs/BACKLOG.md` → Sprint 5 and `docs/QA_REPORT.md`.
- 🔄 Stream B (release gate + accounts) — ✅ B2 guest adoption / serialised sync (D98) · ✅ B7 test runners + app CI on every PR (D97); B1, B3–B6 wait on the PO's QA-environment decision (D91).
- ✅ Stream C (lunch shortlist UI) — ✅ C1 coherent branch card (D94 `priceUnit`, D95 branch choice) · ✅ C2 first-screen results on phones · ✅ C3 "Distance from Bến Thành", no GPS · ✅ C4 "Confirm first" + no empty-supply chips · ✅ C5 separate entry points · ✅ C6 shared-pin picker · ✅ C7 visible "Reference image" caption (D96). Stream C complete entry points, C6 shared-pin picker.
- 🔄 Stream D (data) — ✅ D5 pilot readiness report (`npm run data:pilot`) · ✅ D4 PR #16 dry run (recommendation in `docs/handover/PR16-DRY-RUN.md`) · 🔄 D3 brief out to research; D1/D2 need the pilot anchors (D91).
- 🔄 Stream E (people research) — ✅ session kit (`research/sessions/`: consent draft, screener, moderator script, observation sheet) + `npm run research:score`; ⬜ consent approval, anchors and recruiting (PO).

## Partner Portal — phase 1 (D99, branch `claude/charming-feynman-4m4432`)
- [x] Migration 0020 + 42 RLS tests (`npm run test:db`): access, invitations, requests, drafts/publications/history, transfers, disputes, notifications, settings
- [x] `/partner` dashboard, find/claim, request invitation, ownership dispute, accept invitation, page editor (preview, page-complete check, publish), ownership transfer
- [x] Public business page overlay ("From the business", Contact verified badge, two source dates); claim link live in Supabase mode
- [x] Admin → Partners: invitation requests, invitations, branches, studio updates (remove/hide), transfers, disputes
- [x] e2e (auth suite, mock emulates 0020): claim → invite → accept → publish → public page → Admin removes; dispute; guest gate
- [ ] Blocked on PO (rule 8): SMS provider (PARTNER-02), email provider (PARTNER-03), K's Partner KYB + payments (PARTNER-05), partner terms copy (PARTNER-07)
- [ ] Next build items: new-business registration (PARTNER-04), owner photo + dispute evidence uploads (PARTNER-06)
- [x] PO approved the merge 2026-11-30; 0020 applies via `supabase-deploy.yml` (no new Auth redirect URL needed: sign-in returns via `/auth/callback/`)
- [x] D100 request form (migration 0021): name + phone required, MST/licence/shop link/note optional; K's calls back within 2 working days; Admin checklist; copy no longer promises automatic email
- [x] D101 owner view (migration 0022): accept → public page (view only); Settings → Your business per branch; editor in page layout with Preview as customer; one draft per branch with conflict check; dashboard replaced
- [x] D102 team (migration 0023): owner invites managers (one-time link), removes them, cancels invites; managers edit/publish only; Admin invite role choice
- [x] D103 Nail & beauty split from Spa & wellness (coming soon; migration 0024); next: BEAUTY-02 images, BEAUTY-03 venues
- [x] D106–D108 (migration 0025): editor speaks the business type; nail services menu (groups, duration, price types, add-ons, how to book, nail page rule); restaurant dishes link to K's catalogue with variants
- [x] D117 "My business isn't listed" (migration 0026, S6-04): submission with duplicate check → Admin calls back, links a listing (owner invite) or declines; Verified business endpoint, K's Partner optional
- [x] D189 Booking requests + pay at the studio (migration 0035, WS1): per-class settings, customer sheet, My bookings, studio Bookings tab, attendance → Passport — `test:db`, unit, auth e2e
- [ ] D189 follow-ups blocked on PO (rule 8): booking email / Zalo notifications (BOOK-02)
- [x] D198 Customers book on K's counts as the booking method (migration 0037): publish without an outside link, booking auto-on in request mode — `test:db` (`K:`), unit, auth e2e
- [x] D199 Prepaid bookings (migration 0038, WS2): payout account, deposit / full per class, awaiting payment + VietQR to the studio + I've paid + Received, expiry + late payment, first-visit offer (BOOK-03)
- [ ] D199 follow-ups blocked on PO: phone verification for one-offer-per-customer. (30-min payment window confirmed and first-visit cap set to 90 % by the PO on 04/12/2026 — D204)
- [x] D205 Auto-confirm via each studio's SePay webhook + booking e-mails via Resend (migration 0042, BOOK-04/BOOK-02): code + tests done; **PO setup pending** (deploy 2 Edge Functions, Resend domain + secrets, database webhook — `docs/PAYMENTS_NOTIFY.md`)
- [x] D197 Book now (migration 0039, WS3): instant mode, confirmed at once at the studio, 15-min hold while paying by VietQR, places left on the page (BOOK-05)
- [x] D197: 15-min hold default confirmed by the PO (04/12/2026, D204); auto-confirm stays with BOOK-04
- [ ] D203 Ad map pins + "Gợi ý tuần này" block (migration 0040, PROMO-06) — PR open; CI evidence pending; block position needs PO confirmation
- [ ] D206 Dispute evidence files + Admin single-photo removal (migration 0043, PARTNER-06 / PARTNER-15) — PR open; CI evidence pending
- [x] D109 Nail & beauty built and open as a pilot (8 sourced services, no venues yet); nail owners publish to `/beauty/nearby/`
- [x] D110 Shopping built and open as a pilot (8 sourced products, no stores yet) — all seven experiences built
- [x] D115 Admin experience switch (option C): one experience choice for the whole Admin, per-experience Overview

## Booking & promotion — step 4: Promotion (D190, branch `claude/promotion-balance`, migration 0036)
- [x] DB: settings (all prices + K's bank NULL, off), append-only ledger (never below 0, idempotent refs), top-ups with `KSAD XXXXX` references (admin credits), campaigns (per booking ★ / per tap, placements, area, daily cap, offer, auto-stop), weekly slots (capacity per area/week), events (view/tap dedupe), `get_sponsored`, `record_ad_tap`, booking-charge seam — 42 `AD:` checks in `npm run test:db`
- [x] Owner tab `/partner/promotion/?id=` (tabs with the page editor): balance, top-up chips + local VietQR, history, campaign, 7-day stats, weekly grid, trust rules; "coming soon" while off; sample note
- [x] Admin → Promotion: settings, top-ups to credit, ledger + adjustments, campaigns with pause/resume
- [x] Sponsored card in Nearby (food) and the experience category lists; "Why am I seeing this?" + report
- [x] Tests: unit (VietQR payload/CRC, QR encoder round trip, insertion rule), e2e-auth (owner tab on `sample-pilates-studio`, public label, off → none)
- [ ] **Needs PO:** prices, K's company bank account, VAT invoicing for top-ups, unused-balance refund terms, per-booking attribution rule, auto-credit provider (rule 8)
- [x] D204 campaign presets (migration 0041, branch `claude/promotion-presets`): "Khách mới · Lên đầu Gần đây", "Lớp thử · Danh sách Pilates", "Tăng lượt xem", "Tự chọn"; staff default daily cap (`default_daily_cap`, null → owner chooses); estimates from staff prices only; first-visit discount cap 90 % shown + enforced; package rule — packages need no link when a class is booked on K's, "Mua tại studio" (PROMO-07)
- [x] D204 "Gợi ý tuần này" preset (buys the next open weekly slot) after #80's weekly block (D203) merged (PROMO-08)
- [x] Seam wired to D189 (in 0036): confirm / accepted suggestion → charge if the customer tapped the ad ≤ 7 days before requesting; no-show → refund; never blocks the booking (`SEAM:` DB tests)
- [ ] Later: map pins for ads; "Gợi ý tuần này" block outside the list top slot
- [ ] D195 Photos for every business type (PARTNER-19, no migration): clickable editor banner "Change photo", shared gallery, public gallery — PR open; unit + auth e2e (desktop + mobile)
- [ ] D191 Q&A (migration 0034, PARTNER-17): suggested questions per business type + own questions in the editor, public "Hỏi đáp" accordion (answered only) — PR open; next: customer questions / chat (PARTNER-18, later)

## Requirements and story coverage — D209 (2026-12-08, branch `claude/charming-feynman-4m4432`)
- [x] `docs/stories/`: 73 stories in capabilities / platform / experiences, `BUSINESS_RULES.md` (BR-…), `FLOW_MAP.md`, `OPEN_DECISIONS.md` (OD-01…21), `DISCREPANCIES.md` (DISC-01…10), `ARCHITECTURE.md` (3 layers, 26 candidate modules)
- [x] `npm run stories:coverage` with five separate levels; JSON reporters on Vitest + Playwright; unit tests `tests/unit/stories-coverage.test.ts`
- [x] Technical design: `docs/stories/technical/SCHEDULING_DATA_MODEL.md` (proposal; nothing executed)
- [ ] PO: OD-11 (Phase 0 + 1), OD-05, OD-06, OD-09 and the rest of `OPEN_DECISIONS.md`
- [ ] ChatGPT: customer journeys (STORY-03), booking rules (STORY-04), 21-module list (STORY-05)
- [x] Nail / Restaurant alias table + profile differences (STORY-06, `experiences/aliases.md`)

## Full story format, glossary, NFRs, notifications, manual QA — D210 (2026-12-08, same branch)
- [x] Story fields `priority`, `phase`, `preconditions`, `permissions`, `error_cases`, `depends_on`; completeness reported by `stories:coverage`
- [x] `GLOSSARY.md`, `NON_FUNCTIONAL.md` (9 NFRs), `RELEASE_SCOPE.md` (proposal), `capabilities/notifications.md` (NOTIF-01…06), PUB-HIST-01, PIL-INST-01
- [x] `qa/MANUAL_QA_TEMPLATE.md` + generated `qa/MANUAL_QA_CHECKLIST.md`
- [ ] PO: OD-22 (release scope, priorities), OD-23 (quality targets)
- [ ] ChatGPT: STORY-04 (booking edge cases), STORY-08 (fill the new fields on the 73)
- [ ] CC: STORY-09 (i18n check), STORY-10 (measure accessibility and speed)
