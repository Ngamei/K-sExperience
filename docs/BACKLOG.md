# Backlog — Sprint 2 "From prototype to real product"

Owners: **PO** Product Owner · **CX** Codex (PM / tech lead / QA / data integrity) · **CC** Claude Code (implementation). Priority P0 > P1 > P2.
Status: ✅ done · 🔄 in progress · ⬜ todo · ⛔ blocked (reason).

| ID | P | Owner | Item | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- |
| CX-01 | P0 | PO/CX | **Supply the master catalogue** in the import format (`docs/DATA_SOURCES.md` → *Catalogue import format*) with source references | File in repo `data/source/master-catalogue.(csv|json)`; `npm run data:import -- <file> --dataset master --dry-run` reviewed | ⛔ input missing |
| CC-01 | P0 | CC | Import master catalogue; dedupe; validation report | 0 importer errors; `npm run data:report` shows dataset=master, duplicates reviewed; seed banner disappears automatically | ⛔ waits CX-01 |
| CC-02 | P0 | CC | Feature audit + regression baseline | `docs/AUDIT.md`, all tests green | ✅ |
| CC-03 | P0 | CC | Automated data completeness report | `npm run data:report` → `docs/DATA_REPORT.md` | ✅ |
| CC-04 | P0 | CC | Restaurant verification plan + priority-50 list | `docs/RESTAURANT_VERIFICATION_PLAN.md`, `data/source/priority-dishes.json` | ✅ |
| CC-05 | P0 | CC | L1 desk research for priority-50 dishes | each priority dish ≥ 1 listed venue or documented "none found" with searches tried | 🔄 after batch 7: 6 at ≥5, 16 at 1–4, 28 none (searches for chả cá Lã Vọng, xôi xéo, bún sứa, bún đỏ, bánh tằm bì found no named HCMC venue) |
| CC-FOOD-010 | P0 | CC | Bulk import every HCMC dish listicle on mia.vn | intake applied; report `research-exchange/reports/CC-FOOD-010.md` | ✅ 2026-11-28: +265 venues (118 → 383), +12 links on existing venues |
| CC-06 | P1 | CC | Dish page: Copy dish name, More from origin province | e2e | ✅ |
| CC-07 | P0 | CC | Evidence levels + confirmation capture | 7 levels in schema/importer/DB/UI; Admin → Evidence editor filters evidence types per level; e2e | ✅ Sprint 3 |
| PO-01 | P0 | PO | Menu-confirm ~20 venues/week via Grab/ShopeeFood/official menus (no visits required) | Admin → Evidence entries with URL + date | ⬜ |
| PO-02 | P0 | PO (+ browser agent) | Google Maps venue collection for dishes with 0–4 HCMC venues and the 60 unpinned mia.vn venues — prompt `research-exchange/briefs/GMAPS-DISH-VENUES.md`, worklist `…worklist.md` (D79) | batch `PO-GMAPS-001.json` in `research-exchange/inbox/`; Claude Code runs intake | ⬜ |
| CC-PHOTO-01 | P1 | CC | `npm run data:seed` drops master dishes (it rebuilds the catalogue from seed only). Make dish photos attach through the master merge (or make `data:seed` merge-safe) and add a test that a seed rebuild never loses master dishes | test proves 180 dishes survive; photo workflow documented | ✅ 2026-11-30: `data:seed` keeps master dishes (`rebuildSeedKeepingMaster`, `tests/unit/seed-rebuild.test.ts`); photos via `npm run data:dish-photos` |
| CC-08 | P1 | CC | Photo audit tool: list dishes without photo, flag duplicates, show licence; add photos for priority-50 first | report section + ≥ 30/50 priority dishes with accurate licensed photo | ⬜ |
| CC-09 | P1 | CC | Browser check that Commons photos render on the live site | screenshot from a normal browser (needs PO or Codex browser) | ⛔ sandbox blocked |
| CX-02 | P1 | PO | Provision free Supabase project (docs/SUPABASE.md steps 1–6) | Preview env shows "Data mode: Supabase"; editor sign-in works | ⬜ approved, PO to provision |
| CC-10 | P1 | CC | Supabase read path + Auth for Admin | both modes work; DB tests green | ✅ code + local DB tests; live verification waits CX-02 |
| CC-11 | P1 | CC | Admin CMS: dishes, origins, establishments, evidence links, photos, CSV/JSON import, duplicates & missing-data review, audit trail | persisted via Supabase; local mode downloads validated JSON | ✅ code + e2e (local); persistence verification waits CX-02 |
| CC-12 | P1 | CC | e2e for collections, distance filter, open-now, no-WebGL fallback | tests added and green | ⬜ |
| CC-15 | P0 | CC | Master catalogue merge importer (no data loss) | ids/photos/sources/links preserved; only supplied columns change; import report; tests | ✅ Sprint 3 |
| CC-16 | P0 | CC | Re-search chả cá Lã Vọng, xôi xéo, bún sứa, bún đỏ, bánh tằm bì with alternative names; continue priority-28 | documented results, no loosened matching | 🔄 xôi xéo + bún đỏ found (batch-08); bánh tằm bì only Đồng Tháp style (not linked to Bạc Liêu); chả cá Lã Vọng, bún sứa: no confirmed HCMC address |
| CC-17 | P0 | CC | Accounts: guest-first auth, profile, deletion, guest migration, cross-device passport sync, notes/ratings, visited venues, Experience Passport modules | 12 acceptance criteria (see QA_REPORT) | ✅ code + DB + mock e2e; live Google/email verification waits CX-02 |
| CC-18 | P1 | CC | Personal food photos UI (user-media bucket ready) and achievements | upload/view own photos; badges computed from history | ⬜ |
| CC-19 | P1 | CC | Personalised recommendations from account history/notes | Surprise me/Discover use ratings + history | ⬜ |
| CC-20 | P1 | CC | Dish-at-place photos on dish-page venue cards (link-level photo model, priority venue → menu/delivery → generic → icon) | schema + migration 0004 + importer/Admin/seed/read path; unit, DB and e2e (desktop + mobile) tests | ✅ code + tests; no real venue photos yet (see PO-02) |
| PO-02 | P1 | PO | Collect permitted venue photos of exact dishes (venue posts, own menus, delivery listings) with written permission or licence | Admin → Evidence → photo fields filled with source, attribution, licence, date | ⬜ needs permission process (D31) |
| CC-21 | P0 | CC | Sport mode in Settings (pilot planned; Pickleball, Pilates), registry for six modules with feature flags, EN/VI, passport compatibility, schema review (migration 0005, Sport draft schemas), regression tests | Food unaffected; unit/DB/e2e green | ✅ |
| CC-22 | P0 | CC | Shared Experience Engine step B: extract nav-from-slots, ItemCard/CatalogueView, filter definitions, ItemDetail sections, OfferingRow, offering index, passport slices — Food behaviour unchanged | full Food regression suite green after each step; reuse matrix updated | ✅ shared filter drawer, catalogue layout, detail blocks and offerings section; Food migrated (all Food e2e green) |
| CC-23 | P1 | CC | Coffee reference pilot (config, `experience_items` + `offerings`, catalogue, detail, HCMC map layer) behind `NEXT_PUBLIC_FEATURE_COFFEE` | Codex QA before enabling | ✅ code + tests; flag off; sourced pilot data (13 drinks, 4 cafés, 5 offerings) |
| CX-06 | P1 | CX/PO | Coffee pilot data: sourced list of coffee drinks + verified HCMC cafés (evidence, prices with units, licensed photos) | `data/experiences/coffee.json` via validators | ⬜ |
| CC-25 | P1 | CC | Admin configurable per module (fields from registry attributes, offerings evidence/photo editor) + shared CSV/JSON importer + Supabase read path for `experience_items`/`offerings` | e2e + DB tests | ✅ read/write + states; Admin mode selector + editors + import (dry run, duplicates, merge, report); CLI `data:import-module`, `data:research` |
| CC-24 | P2 | CC | Bars, Spa, Sport (Pickleball, Pilates) via configuration + extensions | after CC-23 | ✅ implemented behind flags; sourced catalogues; no venues yet |
| CC-26 | P0 | CC | Settings Account first + one Passport sign-in gate (modal/sheet) for every experience | account e2e (mock) desktop + mobile | ✅ mock-auth tested; live Google/email after provisioning |
| CC-27 | P0 | CC | Remove consumer seed banners; dev-only samples; provenance in Admin | e2e | ✅ |
| CC-28 | P1 | CC | SW cache versioning + cache/mode-switching/back/refresh/isolation/flag tests | e2e | ✅ |
| CC-29 | P1 | CC | Multi-experience visual parity (icons, illustrations, Commons photos, hero, venue fallbacks, markers, visual data report) | e2e visual tests; Codex visual review | ✅ code + tests; Codex review pending |
| CC-30 | P0 | CC | Hôm nay ăn gì? daily recommendation module (`/what-to-eat`): attribute audit, deterministic engine, 12 collections + 6 modes, filters, actions, personalisation, migration 0008, Admin fields + coverage tab, importer columns, report | unit (14 engine + importer) + e2e 12 + DB 5 checks | ✅ MVP; Codex QA pending |
| EAT-01/02/03 | P0 | CC | Recommendations empty with saved Vegan + No pork (root cause: venue required + saved prefs locked on + empty state below the fold) | unit on real data + e2e desktop/mobile + before/after screenshots | ✅ fixed; Codex verification pending |
| EAT-04/05/06 | P1 | CC | Goals (balanced, weight management, high protein, budget, vegetarian, quick), budget presets (any, <30k, <50k, <100k, 100–300k, 300k+, custom; per person/total), occasions (everyday, office lunch, date night, family, special dining) | e2e | ✅ |
| EAT-07/08 | P1 | CC | Pastel sage layout, compact control card, results beside controls on desktop, "Gợi ý món ăn" primary action scrolls to results; no horizontal overflow | e2e + screenshots | ✅ |
| EAT-09 | P2 | CC | Mobile nav: Discover merged into Explore (Map / Discover switch); five Food tabs, four for other modes (D55) | e2e mobile nav | ✅ |
| EAT-10 | P1 | CC | Meal time soft by default + "Only <meal>"; results split with places / without places; unique counts (D56) | unit + e2e | ✅ Codex QA pending |
| UI-01 | P1 | CC | Pastel experience themes as shared tokens; pastel heroes; soft active states (D57) | e2e theme checks per mode + screenshots | ✅ Codex visual review pending |
| DS-01 | P0 | CC | Research exchange: contract export, templates, exports, shared queue, intake (dry run/apply/rollback/audit), evidence guard (D58) | unit (exchange, engine-import) | ✅ |
| DS-02 | P1 | CC | Live counts: catalogue matching/total + places per dish + coverage line; Settings → About summary; Admin coverage by experience | e2e | ✅ |
| DS-03 | P1 | CC | Hôm nay ăn gì? filter-support table + meal×diet zero combinations in docs/WHAT_TO_EAT_REPORT.md | report | ✅ |
| CC-FOOD-009 | P1 | CC | Establishment research: home-style/regional dishes with 0 venues (central districts) | intake report | ✅ 3 imported, 1 withheld (geocode) — Codex spot-check |
| GPT-BARS-001 | P1 | CC | Import ChatGPT craft beer batch (BAR-CRAFT-20261128-01) via exchange:convert + intake; brand attribute; live venue counts on Bars catalogue / item / map | unit + e2e-modules (counts) + screenshots | ✅ 26 imported, 6 rejected — Codex review pending |
| KEX-IMPORT-01 | P0 | CC | Unknown spice preserved through intake/merge/bundled/Supabase (0009); strict spice limits exclude unknown | unit 10 + DB 4 + GPT-CAT-001 rows checked | ✅ on review branch — Codex review; GPT-CAT-001 apply still held by owner |
| KEX-QA-02 | P1 | CC | Xuân Thủy pair kept street precision (no exact pin available) + approximate label in all modes + shared-pin intake warning; Bùi Viện & Phú Mỹ Hưng staged (CC-BARS-003, OSM-mapped, apply held); Hoàng Sa withheld | e2e + intake smoke test | ✅ on review branch — Codex review |
| KEX-QA-03 | P0 | CC | Source-derived pin precision (exact / building / street), supplied pins take precedence, dry-run/apply parity via selected-pin snapshot, migration 0010, building label in UI | unit 6 + DB 2 + intake smoke tests | ✅ on review branch — Codex review; CC-BARS-003 still held |
| KEX-QA-04 | P1 | CC | **Ward check in intake (D196):** batch `ward` = the ward the source names; a geocoded pin in another ward is rejected (exact pins too). Fixed JM 120 Quang Trung and Levents 386/10 Lê Văn Sỹ | `tests/unit/exchange.test.ts`, CC-SHOP-004 dry run flags exactly the two | ✅ 2026-12-03 |
| NB-01 | P0 | CC | Neighbourhood coverage audit + matrix + Tier 1 gaps (`npm run data:neighbourhoods` → docs/NEIGHBOURHOOD_COVERAGE.md) | report | ✅ (provisional polygons) |
| NB-02 | P0 | PO/Business/Product + CX | Review polygons, wards, publish thresholds, analytics/consent (docs/NEIGHBOURHOODS.md §6) | decisions | ⬜ |
| NB-03 | P1 | CC | Research CC-TD*/CC-SALA*/CC-CBD* batches (queue.json) after NB-02 | intake reports | ⬜ planned |
| NB-04 | P1 | CC | Neighbourhood model in app + `/areas/` pages per docs/NEIGHBOURHOODS.md §5 (after NB-02) | e2e + SEO checks | ⬜ |
| KEX-SEC-01 | P0 | CC | `/admin/` fails closed on public deployments (incl. local-data); offline Admin only in dev / `NEXT_PUBLIC_LOCAL_ADMIN=1` (refused on Vercel); editor tools only for `user_roles` editors; RLS proof that anon/non-editor writes are refused | DB 7 new checks (mutation-tested) + e2e guest/non-editor/editor (auth build) + public-build gate (modules build) | ✅ on review branch `claude/kex-sec-01` — Codex review; release blocker until merged |
| KEX-SEC-01b | P0 | CC | Admin role-check race (issue #4): sequenced refreshes, sign-out clears at once, role bound to its account (D194) | auth e2e "KEX-SEC-01 (D194)" (fails on old code, passes now) | ✅ merged (PR #69). Live 2026-12-04 (`claude/issue4-live-checks`): guest + anon REST/RPC ✅ on production; signed-in non-editor + editor ⬜ PO (`docs/AUTH_CHECKLIST.md` → *D2/D3 signed-in steps*, `scripts/live-admin-access-check.mjs`) |
| KEX-SEC-03 | P2 | CC | Live-check follow-ups (no data exposed): anon unfiltered `content_audit` read runs until the anon statement timeout (O1); `booking_settings.updated_by` readable by anon (O2) — QA_REPORT *KEX-SEC-01 live checks* | O1: anon read returns at once (revoke anon select or cheaper policy); O2: public read omits `updated_by` | ⬜ needs PO go-ahead (migration) |
| KEX-DB-01 | P0 | CC → PO | Staging runbook for 0009/0010, seed parity SQL (read-only), account/Passport flows (issue #2) — `docs/STAGING_RUNBOOK.md` | local: migrations 0001–0010 + seed ×2 + parity 10/10 + RLS 53/53 | 🟡 staging `aibainipwgqbluhnqepu` migrated 0001–0010 + seeded + parity 10/10 (reported by the PO's operator, commit 8f429f1); next: Vercel Preview env, redirect URLs, access + issue #2 checks |
| KEX-FOOD-COV-01 | P1 | CC | Machine-readable Food coverage (`docs/food-coverage.json`, `npm run data:food-coverage`): 0 / 1–4 / 5+ distinct venues, reconciled; scouting priorities for Thảo Điền, Sala (→ GPT-FOOD-001), Q1, Phú Mỹ Hưng (→ Claude) | integration 3 | ✅ on review branch — no candidates added |
| KEX-GROWTH-01 | P0 | CC → PO | Workplace pilot go/no-go (docs/NEIGHBOURHOODS.md §8) | decision table | ✅ delivered: **no-go for now** — Dreamplex NTN conditional lead, The Hive Thảo Điền fallback, Inspire Hub no-go; gaps listed |
| BAR-02 | P2 | ChatGPT/CC | Craft beer gaps: exact pins for 6 rejected branches; venue-level tap lists (individual beers); prices; licensed venue photos; operating-status confirmation | — | ⬜ |
| GPT-CAT-001 / GPT-FOOD-001 | P0 | ChatGPT | Master catalogue (everyday meals, vegan/vegetarian main meals, office lunch, dinner) and outer-district venue scouting — see research-exchange/queue.json | intake dry run | ⬜ planned |
| CX-09 | P1 | Codex | Source eating attributes (cooking method, portion, allergens) and venue dining data (price range, hours, atmosphere) — coverage in `docs/WHAT_TO_EAT_REPORT.md` | report coverage ↑ | ⬜ |
| CC-31 | P2 | CC | Hôm nay ăn gì? v2: weather/time-aware boosts, weekly variety, optional AI explanations on top of the deterministic engine (after PO approval) | — | ⬜ later |
| CX-07 | P1 | CX/PO | Research verified venues for Bars, Spa, Sport and remaining Coffee items (salt coffee, cold brew, matcha, tea); confirm Cheo Leo coordinates | `npm run data:research -- <module>` clean | 🔄 CC added Bars 2, Spa 4, Sport 5 venues (source-listed); Codex to spot-check sources; confirm Rudal/HitPark/Olaben/Cheo Leo coordinates; find sources for classic cocktails, massage/facial/nails, pickleball coaching, Pilates trial/private |
| PO-03 | P0 | PO | Enable pilots on Preview only (`NEXT_PUBLIC_FEATURE_*`) for Codex QA — see docs/PREVIEW_CHECKLIST.md | checklist complete | ⬜ |
| CX-05 | P0 | CX | Architecture review of `docs/EXPERIENCE_ENGINE.md` reuse matrix | approved / changes requested | ⬜ |
| CX-04 | P0 | CX/PO | Supply `data/source/master-catalogue.csv` (from the ChatGPT conversation — Claude Code has no access to it) | file committed | ⛔ input missing |
| CC-13 | P2 | CC | Server-render dish text for SEO | dish page HTML contains name + description | ⬜ |
| CC-14 | P2 | CC | Discovery engine v2: "what to eat now" (time of day, budget, nearby listed venues, preferences) | Discover shows ranked suggestions with reasons; unit tested | ⬜ |
| CX-03 | P1 | CX | Independent QA on deployed build (which commit is live?) | QA notes in `docs/QA_REPORT.md` → *Independent QA* | ⬜ |
| — | — | — | Bars / Coffee / Spa / Shopping modules | **Out of scope this sprint** (remain "Coming soon") | — |

### 28 Nov 2026 · Audit follow-up

| ID | Priority | Owner | Acceptance and state |
| --- | --- | --- | --- |
| KEX-QA-01 | P0 | Claude Code | Report returns 36/138 from linked dishes, with regression coverage. Review the local fix and deploy only with release approval. |
| KEX-IMPORT-01 | P0 | Claude Code | Unknown spice intensity survives intake and stays out of strict no-spice matches. Merged in 1b6a1be. GPT-CAT-001 passes the updated dry run and awaits separate apply approval. |
| KEX-QA-02 | P1 | Claude Code | Resolve the two Xuân Thủy branch pins and compare the six withheld Craft Beer branches against branch sources. Review cache behavior and preserve usable IDs and evidence. |
| KEX-SET-01 | P0 | CC | **Customer Settings redesign** (Account, Membership, Your experience, App preferences, Help & information; Privacy & Data; no infrastructure/admin/completeness info) | e2e `settings.spec.ts`, `access-control.spec.ts`; screenshots | ✅ branch `claude/gifted-franklin-iltr35` — awaiting Codex review + PO merge |
| KEX-ADM-01 | P0 | CC | **Admin Portal**: existing Admin reorganised into 11 modules (Overview, Business Directory, Catalogue, Menus & Pricing, Nutrition, Research & Imports, Data Quality & Coverage, Users & Memberships, Subscriptions & Billing, System Health, Audit Logs) | e2e 11 modules; live KPIs | ✅ same branch |
| KEX-SEC-02 | P0 | CC → CX | **Staff roles ≠ memberships** (migration 0013, RLS) | `npm run test:db` 0013 checks; auth e2e | ✅ implemented · ⬜ **Codex independent review** · ⬜ PO approval to merge (applies 0013 to production) |
| KEX-MEM-01 | P0 | PO/CC | Define Plus/Premium benefits and limits (D72); confirm prices (D71); currency (D74) | Decision recorded; plans + limits in code; Membership page + Admin billing/projection | ✅ PO decided 2026-11-28 · implemented (limits not enforced) |
| KEX-MEM-03 | P1 | PO | Validate pricing: willingness-to-pay test + payment-fee economics per provider (monthly vs annual) | Evidence before finalising prices | ⬜ |
| KEX-MEM-04 | P1 | CC | Build the membership benefits marked "Coming" (detailed menu views, nutrition display, advanced preferences, menu price access, price comparisons) and switch on `LIMITS_ENFORCED` together with checkout | each benefit e2e-tested; limit + upgrade path tested | ⬜ waits KEX-MEM-02 |
| KEX-MEM-06 | P0 | CC | Server-side quota enforcement foundation (0014, off) + usage meter | DB tests incl. downgrade, per-experience, Premium, expiry; concurrency race | ✅ awaiting Codex review |
| KEX-BIZ-02 | P0 | CC | Standardise business pages: shared `components/business/*` for Food `/places/[id]` and module establishment pages; contact/hours for every experience; honest unknown states | e2e per experience; screenshots | ✅ D77 — awaiting Codex review |
| KEX-BIZ-03 | P0 | CC | Real venue photos in the profile header: data contract, table 0015, credited header with illustration fallback; Commons research for licensed photos | DB + integrity + e2e tests; photos checked one by one | ✅ (see QA_REPORT for photos found) |
| KEX-BIZ-04 | P1 | PO / research | Venue photos with owner permission (most venues have no freely licensed photo) — ask venues or photograph them ourselves | written permission recorded as `Owner permission (…)` | ⬜ |
| KEX-MEM-05 | P1 | PO | Decide what Free/Plus see of venue prices once "unlimited menu price access" is a Premium benefit (today everyone sees recorded VND prices) | Decision recorded | ⬜ |
| KEX-AUTH-01 | P0 | PO/CX | Verify real account creation + cross-device Passport on hosted Supabase (needs test inboxes + independent browser profiles) | 2 real accounts, 2 devices, Passport persists | ⛔ test inboxes/profiles unavailable |
| KEX-MEM-02 | P1 | PO/CC | Subscription payments (provider choice; webhook → `user_memberships.source='billing'` via service role) | PO approval of provider | ⬜ |
| KEX-SET-02 | P1 | PO/CC | Help Centre, feedback, report-incorrect-information, Terms of Service, notifications, appearance, Home & Workplace (currently Coming soon) | content/owners supplied | ⬜ |
| KEX-BIZ-01 | P2 | CC | Business Portal: owner permissions scoped to verified business records (third permission system) | design + RLS tests | 🟡 phase 1 built (D99, migration 0020, `/partner`): 42 RLS tests; phase 2 items below |

## Sprint 4 — Launch readiness: data quality, retention, launch (PO 2026-11-28, D81)

Three challenges: **data quality, customer retention, launch readiness.** Workstreams run in parallel; auth never blocks research.
Owners: **CC** Claude Code · **CX** Codex · **GPT** ChatGPT · **PO** Product Owner.

| ID | P | Owner | Item | Acceptance | Status |
| --- | --- | --- | --- | --- | --- |
| S4-AUTH-01 | P0 | PO → CC | Production auth: email sign-up (custom SMTP), Google OAuth, redirect URLs, Vercel env | `docs/AUTH_CHECKLIST.md` §B all ✅ | ⬜ PO dashboard steps |
| S4-AUTH-02 | P0 | CX (+ PO inboxes) | Cross-device Passport / references / preferences + account isolation on production with 2 real accounts × 2 devices | `docs/AUTH_CHECKLIST.md` §C1–C7 ✅ with evidence | ⛔ needs test inboxes + browser profiles (= KEX-AUTH-01) |
| S4-SEC-01 | P0 | **CX** | Independent review of migrations 0013, 0014, 0016, 0017: RLS, security-definer functions, entitlements, quota enforcement, Founding cap | review notes in QA_REPORT → *Independent QA*; findings ticketed | ⬜ |
| S4-SEC-02 | P0 | CX | Production read-only checks: migration history = 0001–0017, RLS on all tables, advisors, anon-key write refusal | `docs/AUTH_CHECKLIST.md` §A, §D | ⬜ (CI deploy of 0001–0015 succeeded, run 46158376758 — not yet re-checked by query) |
| S4-DATA-01 | P0 | CC | Profile completeness dashboard vs PO launch standard, per research area + experience; enrichment worklists | `npm run data:profile-completeness`; integration test | ✅ after merging main + CC-ENRICH-001: 491 profiles, **0 launch-ready**; phone 3.7 %, hours 39.5 %, exact/building pins 19.6 %, menus 0 %, prices 5.5 % (was 0 / 31 / 19.5 / 0 / 0.2 % on 435) |
| S4-DATA-02 | P0 | CC | Enrich existing Q1, Q3, Phú Nhuận, Bình Thạnh profiles (phone, hours, status, menu, prices, sources) | batch CC-ENRICH-Q1Q3PNBT-001 through intake; no fabricated values; not-found list | ✅ 001 imported: 52 venues (+18 phones, +26 hours, +21 price ranges, +26 dish prices); 103 left → CC-ENRICH-Q1Q3PNBT-002; Codex to re-check values taken from search extracts (`docs/handover/CC-ENRICH-Q1Q3PNBT-001.md`) |
| S4-DATA-03 | P0 | GPT | Enrich Thảo Điền & An Phú · Sala & Thủ Thiêm · Q7 & Phú Mỹ Hưng | batches GPT-ENRICH-TDAP-001, GPT-ENRICH-SALA-001, GPT-ENRICH-Q7PMH-001 in `research-exchange/inbox/` | ⬜ planned in queue |
| S4-DATA-04 | P0 | GPT | Vietnamese food master catalogue 138 → 500 dishes (PR #12) | intake dry run clean; regional variants separate (`family`) | 🔄 GPT |
| S4-DATA-05 | P0 | CX | Independent source validation of enrichment batches (≥ 20 % of fields) | CX-VALIDATE-ENRICH-001 report | ⬜ |
| S4-MEM-01 | P1 | CC → CX | Menu-unlock entitlements (one unlock = one establishment's full menu per period, idempotent), visibility matrix, unavailable vs restricted, migration 0016 | unit + DB tests; limits still off | ✅ code + tests — Codex review (S4-SEC-01); profile doesn't call `unlock_menu` yet (KEX-MEM-04) |
| S4-MEM-02 | P1 | CC → PO | Founding Member programme (100 users, 90 days Premium, no auto-billing), configurable, **enabled** (PO approved D83) | DB tests (cap, double claim, disabled) | ✅ code + tests — live after merge to main |
| S4-RPT-01 | P1 | CC | Report incorrect information form (9 categories, evidence URL/photo) → restricted Admin review queue; migration 0017 | unit + DB + e2e (local + mock auth) | ✅ Admin → Customer Reports; PO questions in `docs/handover/REPORT-INCORRECT-INFO.md` |
| S4-UX-01 | P1 | GPT + users | Usability QA + simulated users on the six journeys in `docs/QA_HANDOVER.md` §2 | results per journey | ⬜ |
| S4-UX-02 | P1 | CX / PO | Visual fidelity review vs PO mockups (390 px + 1280 px) | deviation list | ⬜ |
| S4-UAT-01 | P1 | PO | Human UAT plan for pilot customers (Founding Members) | survey + interview guide | ⬜ after D83 approval |
| S4-PAY-01 | P2 | CC (later) | Payment integration — provider eligibility for the Vietnamese entity first; **no live payments** | PO approval | ⬜ deferred |
| S4-BIZ-01 | P2 | CC | Merchant portal architecture only (claiming via reports, scoped owner permissions); listings + self-management free (D86) | design note + RLS sketch | ✅ superseded by D99 (built, not just designed) |
| PARTNER-02 | P2 | PO→CC | **Messaging channels (future, D105):** replace SMS with **Zalo ZNS** (verified Zalo OA, approved templates, paid ≈ 200–250₫/message — confirm pricing) and **WhatsApp** (via Twilio, paid) for phone verification, the public-phone re-check (canvas Flow 4 steps 8–9) and invitation links, sent through Supabase's Send SMS Hook; then turn on `partner_settings.require_phone_verification` | PO approves provider + cost; hook tested | ⬜ future |
| PARTNER-03 | P1 | PO→CC | Approve an **email provider**; send `partner_notifications` (name/address change, removals, disputes, transfers) by email (D99) | emails sent from the outbox, tested | ⬜ |
| PARTNER-04 | P2 | CC | **New business** registration (Flow 1 steps 12–15): ✅ submission + duplicate check + Admin link/decline (S6-04, D117); remaining: draft listing outside K's researched data with its own public page before K's adds it, HCMC pin check on submit | design + RLS tests | ⬜ |
| PARTNER-05 | P2 | PO→CC | **K's Partner** (Flow 3): MST + bank-name automatic check (KYB), paid plan, badge — needs PO approval for the lookup provider and payments | PO approvals | ⬜ |
| PARTNER-06 | P2 | CC | Photo uploads for owners and evidence files for disputes (private bucket, like `report-evidence`) | RLS + storage tests | 🟡 owner photos done (D195); dispute evidence files PR open (D206, migration 0043): `test:db` `E:` + auth e2e |
| PARTNER-07 | P1 | PO | Partner terms text (legal copy) behind the terms checkbox (no new Supabase redirect URL needed: sign-in returns via `/auth/callback/`) | PO | ⬜ |
| PARTNER-08 | P1 | CC | **Invitation request form** (D100, migration 0021): contact details + Admin call-back checklist; no uploads | `test:db` (9 new P: checks) + auth e2e | 🟡 PR open |
| PARTNER-09 | P1 | CC | **Owner view** (D101, migration 0022): view-only page, Settings → Your business, editor in page layout, Preview as customer, one draft per branch + conflict check | `test:db` + auth e2e (8) | 🟡 PR open |
| PARTNER-10 | P3 | PO→CC | Brand grouping of branches (shared menu/About, "apply to all branches") — deferred by PO 2026-11-30 | — | ⬜ |
| PARTNER-11 | P1 | CC | **Team:** owner invites/removes managers; Admin invite role choice (D102, migration 0023) | `test:db` (11 T: checks) + auth e2e (10) | 🟡 PR open |
| BEAUTY-01 | P2 | CC | Split **Nail & beauty** from **Spa & wellness** (D103, migration 0024): coming-soon module, nail-salon page type moved | unit + e2e | 🟡 PR open |
| BEAUTY-02 | P2 | PO→CC | Default header images for **hair salon** and **lashes & brows**, then add their page types | images in `public/images/business-defaults/` | ⬜ |
| BEAUTY-03 | P2 | Research→CX | ~20 verified nail / hair / lash venues in HCMC (batch files under `data/source/experiences/beauty/`); retire Spa's seed manicure + pedicure through the data owner's process | `data:validate` | 🔄 14 nail salons live: CC-BEAUTY-001 (8, District 1 + Thảo Điền) + CC-BEAUTY-002 (6, Quận 7, 2026-12-02; Galaxy Nails withheld — address conflict). **CC-BEAUTY-003 held**: 13 hair salons / lash studios validated (Quận 7 + Thảo Điền) — apply after BEAUTY-02 adds the hair-salon and lash-studio page types; re-check 2 pins on Đường số 10 first. Next: official-site spot checks |
| BEAUTY-04 | P2 | CC | **Build Nail & beauty** as an open pilot: routes, 8 sourced services, empty venue state, nail public pages (D109) | modules e2e + auth e2e | 🟡 PR open |
| SHOP-01 | P2 | CC | **Build Shopping** as an open pilot: routes, 8 sourced products, empty store state, Boutique page type active (D110) | modules e2e | 🟡 PR open |
| SHOP-02 | P2 | Research→CX | Verified HCMC shops/markets for the catalogue products (batch files under `data/source/experiences/shopping/`), same evidence rules | `data:validate` | 🔄 15 venues live: CC-SHOP-001 (6, District 1: áo dài, ceramics) + CC-SHOP-002 (3, Quận 7: Bát Tràng ×2, Minh Long) + CC-SHOP-003 (6: Bến Thành Market — áo dài, nón lá, Vietnamese coffee; Ngọc Lan lacquer-painting stall inside the market; Minh Long I Quận 3; Inoceramic + Vườn Gốm Việt, Tân Phú (Bát Tràng); Mỹ Nghệ Việt, An Phú — lacquer paintings, Bát Tràng, áo dài). Still empty: lotus tea, fish sauce, Đông Hồ prints; nón lá only at Bến Thành; Thảo Điền proper still none. PO's eva-darling.com guide read 2026-12-03 (host allowlisted): 17 stores, none fits the 8-item catalogue → leads in `research-exchange/briefs/SHOP-EVA-DARLING-LEADS.md`, PO added the three items 2026-12-03 (D188) → SHOP-03 |
| SHOP-03 | P2 | Research (Claude Code) | Shops for the D188 items — Vietnamese designer fashion (Vietnamese labels only), Vietnamese silk & áo dài fabric, Vietnamese chocolate — from `research-exchange/briefs/SHOP-EVA-DARLING-LEADS.md`, each confirmed by a second source (official store locator) before `npm run intake` | `data:validate`, intake report | 🔄 CC-SHOP-004 imported 2026-12-03: **23 stores** — designer fashion 17 (JM ×5, LIBÉ ×2, Dottie ×3, Nosbyn, Levents ×3, Nina Saigon + Ki.atelier in Thảo Điền; official store pages), silk & áo dài fabric 5 (Bảo Lộc Silk, Vietnam Silk House, Nha Silk, Toàn Thịnh, Thái Tuấn), chocolate 1 (Maison Marou Calmette). Withheld: Metiseko + Marou sites (bot check), Eva-Darling-only boutiques, Marou 90 Xuân Thủy (address shared with BiaCraft), 4 ambiguous pins |
| GEO-01 | P0 | PO decision → CC | **HCMC boundary too coarse.** `data/hcmc-boundary.geojson` uses geoBoundaries' simplified 2008 outline (132 points for former HCMC): real places in southern Nhà Bè and Cần Giờ test as *outside* HCMC (e.g. 1942 Huỳnh Tấn Phát; 165 Rừng Sác; Cần Giờ town). It blocks `npm run db:pull` (2 admin-hub Foody venues, 2026-12-01) and so every data deploy (D112 guard). Fix: replace with a detailed official/OSM outline of the 2025 city (D6), re-run `data:validate` | `db:pull` clean; known Nhà Bè / Cần Giờ points inside | ✅ resolved by D154 on main (boundary = union of 41 geoBoundaries ADM2 districts, 2020): Nhà Bè, Rừng Sác and Cần Giờ test inside; `db:pull` clean (2026-12-01). OSM not needed |
| ADMIN-EXP-01 | P1 | CC | **Admin experience switch** (D115, option C): icon bar, section column with icons, breadcrumb + status, per-experience Overview | e2e (settings, what-to-eat) | 🟡 PR open |
| PARTNER-12 | P1 | CC | **Structured menus** (D106–D108, migration 0025): nail services menu + how to book + nail page rule; restaurant dish ↔ catalogue link | `test:db` (9 S: checks) + unit + auth e2e (12) | 🟡 PR open |
| PARTNER-14 | P1 | CC | **Pilates studio editor + page** (D184, migration 0030): studio facts (dropdowns + own values), up to 6 photos (`partner-media` bucket), video links, trial/class/package with format, week-calendar timetable or by appointment, packages; Pilates publish rule; public page 2/3 classes + 1/3 studio facts and videos & photos | `test:db` (7 P: checks) + unit (4) + auth e2e (Pilates flow, desktop + mobile) | 🟡 PR open |
| PARTNER-15 | P2 | PO→CC | Pilates follow-ups: PO answers to canvas questions A–D (package schedule, trial format, fixed equipment list, photos); Admin removal of a single partner photo (🟡 PR open, D206: `staff_remove_partner_photo`); Vietnamese labels for stored preset values in the English UI | PO decision | ⬜ |
| PARTNER-16 | P1 | CC | **K's test businesses** (D187, migration 0031): 8 labelled sample businesses, one per page type, invitable by staff, private preview page `/partner/sample/` | `test:db` (6 X: checks) + auth e2e (desktop + mobile) | 🟡 PR open |
| BOOK-01 | P1 | CC | **Booking requests + pay at the studio** (D189, migration 0035, WS1): per-class settings, customer sheet on the Pilates week grid, My bookings (`/bookings/`), studio Bookings tab with badge, attendance → Passport stamp | `test:db` (54 B: checks) + unit (`booking-slots`) + auth e2e `bookings.spec.ts` (3 × desktop + mobile) | 🟡 PR open |
| BOOK-01b | P0 | CC | **Book on K's unblocks publishing** (D198, migration 0037): per-class "Customers book on K's" toggle satisfies `offer_booking` with weekly times; publish turns booking on (request mode) the first time | `test:db` `K:` checks, unit `offerMissing`, auth e2e "D198" | ✅ on review
| BOOK-02 | P2 | CC→PO | **Booking e-mails** (D205, migration 0042): outbox + Database Webhook → Edge Function `notify-email` → Resend, VI/EN, opt-out in Profile. Zalo ZNS later (OA + template approval); "prepay after 2 no-shows" reminder later | `test:db` `EM:` + unit `email-templates.test.ts` + auth e2e opt-out | 🟡 PR open — PO: Resend domain + secrets + webhook + deploy |
| BOOK-03 | P1 | CC | **Prepaid bookings + first-visit offer** (D199, migration 0038, WS2): payout account (owners; private), deposit / full by VietQR to the studio, awaiting payment → Received, expiry + late payment, first-visit offer card + editor | ✅ PR (branch `claude/booking-prepay`) |
| BOOK-04 | P2 | PO→CC | ~~Auto-confirm when money arrives~~ → built as BOOK-06 (D205, SePay); phone verification for one offer per customer; K's check of payout accounts (`staff_verify_payout_account`, no Admin UI yet) | needs PO |
| BOOK-06 | P1 | CC→PO | **Auto-confirm when money arrives** (D205, migration 0042): each studio's own SePay webhook (per-studio API key) → Edge Function `payment-webhook` → `booking_auto_confirm` (key + account + code + exact amount; idempotent; mismatches logged); portal card "Tự xác nhận khi tiền về" | `test:db` `AC:` (22) + unit `sepay-webhook.test.ts` + auth e2e `payments-notify.spec.ts` | 🟡 PR open — PO: deploy the function |
| BOOK-07 | P3 | CC | Re-send e-mails stuck in `sending` / failed (staff button or scheduled retry) | — | ⬜ |
| BOOK-05 | P1 | CC | **Book now** (D197, migration 0039, WS3): instant mode in booking settings, confirmed at once at the studio ("depends on availability"), 15-min hold while paying by VietQR → Received, real places left on the week grid | ✅ PR (branch `claude/booking-instant`) |
| PARTNER-17 | P1 | CC | **Q&A with pre-answered questions** (D191, migration 0034): suggested questions per business type + up to 8 own, answer / reorder / remove in the editor, public "Hỏi đáp" accordion (answered only) | `test:db` (6 Q: checks) + unit (6) + auth e2e (desktop + mobile) | 🟡 PR open |
| PARTNER-19 | P1 | CC | **Photos for every business type** (D195, PO 03/12/2026 "how can I change this pic"): clickable banner "Change photo / Đổi ảnh", shared gallery (≤6, cover, reorder, remove), public cover + gallery after Publish. Follow-up: clean-up of unused files in `partner-media` | PR open |
| PARTNER-18 | P3 | PO→CC | Q&A later: customers ask new questions / chat (moderated `partner_questions`); translation of owner answers (needs PO: external service) | PO decision | ⬜ |
| PARTNER-13 | P3 | PO→CC | Nail extras not in D107: first-visit offer, owner-stated salon facts, K's nail services catalogue (gel, extensions, nail art) | PO decision | ⬜ |
| S4-MEM-03 | P0 | CC → PO | Plus is the default plan during development (D88); switch to Free at end of development (`DEFAULT_MEMBER_TIER` + `membership_settings.default_tier`) | unit + DB tests | ✅ default Plus · ⬜ PO switches to Free before launch |
| S4-ENR-02 | P1 | CC | Enrichment for Coffee/Bars/Spa/Sport venues (intake rejects module enrich batches today) | importer + tests | ⬜ |
| S4-DUP-01 | P1 | CC / CX | Review suspected duplicates flagged by CC-ENRICH-001 (Hồng Phát hủ tiếu ×2, Nhân Quán ×2, O Lê / Quán Xưa at 48 CMT8, `quan-269-de-tham` name) | decision per pair | ⬜ |
| S4-PHOTO-01 | P1 | CC → PO | Integrate PO photo package PHOTOS-131 (D89) | licences re-checked, visual check, integrity test | ✅ 38 integrated (87/180 dishes now have a photo); the 2 Flickr/Pexels photos added after PO licence check; 93 dishes still without a photo (leads in `research-exchange/incoming/PHOTOS-131/missing-images.csv`) |
| S4-ADS-01 | P3 | — | Advertising / sponsored placements | — | future |

## Sprint 5 — Pilot sprint: one reliable lunch decision (PO action plan 2026-11-29, D91)

Hold the broad launch. Two weeks, five parallel streams; then a 25–40 person opt-in cohort in District 1 + Thảo Điền for four weeks. Owner decisions are listed in D91 and gate day 1.
Owners: **CC** Claude Code · **CX** Codex · **GPT** ChatGPT · **PO** Product Owner · **R** research (data / people).

### A · Trust and privacy fixes (days 1–4, engineering)

| ID | QA | Owner | Item | Acceptance | Status |
| --- | --- | --- | --- | --- | --- |
| S5-A1 | KEX-01 P1 | CC → CX | Bind membership lookups to the caller; uid-taking functions internal only | migration 0018 + DB tests (cross-user lookup denied; no uuid-taking SECURITY DEFINER function executable by API roles); **retest in B4** | ✅ code + DB tests · ⬜ CX retest, ⬜ applies on merge to `main` |
| S5-A2 | KEX-13 P1 | CC | Report form copy: signed-in reports are linked to the account; no anonymity promise | unit (no "anonymous" in EN/VI) + auth e2e (guest vs signed-in hint) | ✅ |
| S5-A3 | KEX-03 P1 | CC | Strict diet: never "fits" when allergen status is unknown; "unknown — confirm first" on the card; one peanut control (D93) | unit (both entry points identical; no "fits"; status on every card) + e2e | ✅ |
| S5-A4 | KEX-08 P2 | CC | Empty states split: filters too narrow · no evidence recorded · no venues; no "none in HCMC" when venues exist | unit (`establishmentsEmptyState`) + modules e2e (Coffee Wi-Fi 0/9 → "not recorded") | ✅ module Nearby + Food Nearby |
| S5-A5 | KEX-10 P2 | CC | Focus returns to the opening control when a dialog closes (Escape / ✕ / overlay) | e2e (filter sheet + report dialog) | ✅ `useReturnFocus` on Sheet, report and auth dialogs |
| S5-A6 | KEX-11 P2 | CC | English leaks in VI: tasting notes, Passport stats + "Stamps", raw filter values (poultry …) and reason text | unit (VI reasons have no raw values) + e2e (VI chips + Passport) | ✅ |

### B · Release gate and accounts (days 1–9, engineering) — gates the cohort invite

| ID | Owner | Item | Status |
| --- | --- | --- | --- |
| S5-B1 | CC + PO | Approved QA environment; one release record = commit + applied migration version + data revision; promotion gated on migration state (tech debt P0 #1) | ⬜ needs PO decision (D91) |
| S5-B2 | CC | Guest adoption: session-scoped guard, serialised + retryable mutations incl. deletes (tech debt P0 #2) | ✅ `src/lib/passport/sync-queue.ts` (one request at a time, always diffed from the server-confirmed state, 3 retries with backoff, session-scoped) + generation guard in `AuthProvider` (a slow adoption, sync or profile load from a previous sign-in never writes into the current session; edits made during adoption are kept). **Real bug fixed:** signing out while the account was still loading put that account's Passport back on the device (reproduced on the old code: device owner = the signed-out account). Unit (fake backend) + 3 auth e2e with a slow/failing mock network |
| S5-B3 | CX (+ PO inboxes) | Account matrix: email confirm, Google callback, recovery, logout, guest→account carryover ×2, second device add/remove, fast account switching, delete account | ⬜ needs QA environment |
| S5-B4 | CX | Role matrix: guest, two members on different tiers, reviewer, editor, admin; cross-account isolation + admin denial; **KEX-01 retest** | ⬜ |
| S5-B5 | CC + PO | Backup restore drill into an isolated target; record recovery time + owner | ⬜ |
| S5-B6 | CX | One synthetic correction report walked through staff triage to resolution | ⬜ |
| S5-B7 | CC | Test runners: fix the `tsx` IPC error; Playwright Chromium in CI; e2e on every PR | ✅ `scripts/ts.mjs` replaces the `tsx` CLI in every npm and shell script (the CLI hangs when the temp dir is not writable — reproduced; the launcher uses `node --import tsx` and turns tsx's cache off only then). New `.github/workflows/ci.yml`: typecheck · lint · unit · build + e2e main / auth / modules (Playwright Chromium installed) on every PR and push to main (D97) |

### C · Lunch shortlist UI (days 3–8, engineering) — gates the first test session

| ID | QA | Owner | Item | Status |
| --- | --- | --- | --- | --- |
| S5-C1 | — | CC | Coherent branch card: one exact branch per option with *that* branch's price, unit, hours, source date, Maps share link (fixes Huỳnh Hoa price next to Như Lan) | ✅ card (D95: one branch, own price/unit/hours/checked date/Maps link; unit + e2e; bánh mì Sài Gòn regression) · `priceUnit` on links (D94, 0019) · units + share links still need research (S5-D1) |
| S5-C2 | — | CC | 2–3 actionable results on the first mobile screen; advanced filters collapsed | ✅ Pixel 7: 2 full options (branch, price or "not recorded", today's hours, Maps link) above the nav — e2e asserts it. Phones: meal row → results → other controls ("Occasion, budget, diet & more" jump link); compact card (1 reason, allergen status always shown, icon-only secondary actions); advanced filters stay in their sheet. Desktop: same two columns (controls no longer sticky) |
| S5-C3 | — | CC | Default area as text ("distance from Bến Thành"), no GPS required | ✅ one shared `OriginSelect` (What to eat, Nearby, Catalogue): "Distance from Bến Thành" shown above results; GPS asked only when "My location" is chosen; Thảo Điền added (centre of its approved search area). Fixed: What to eat used an unknown id (`ben-thanh`) so the picker showed Quận 1 while distances came from the city centre; Nearby defaulted to Quận 1 |
| S5-C4 | KEX-04 | CC | "Confirm first" group for unknowns; hide unsupported chips (Wi-Fi, nail …) where supply is empty | ✅ one "Confirm first:" line per lunch option (allergen status first, then this branch's missing price / hours / exact spot); known facts only in the branch block. Module filters (categories, item + venue features, Nearby chips) offer only values at least one record carries — Coffee Wi-Fi / power sockets chips gone; a selected value always stays visible. Unit + e2e (C2 first-screen guard still passes) |
| S5-C5 | — | CC | Separate entry points: "Where does this dish come from" (Atlas) vs "Find food near me" | ✅ Atlas (food map + Discover, all widths): "Find food near me — Hungry now? Places with price, hours and directions" → What to eat. What to eat (tablet/desktop): "Where does this dish come from? Explore Vietnam's food map by region" → map; on phones the Explore tab is that door so the first screen keeps its two options. e2e both directions |
| S5-C6 | KEX-06 | CC | Picker for co-located / shared pins | ✅ shared map groups venues within 15 m into one marker with a count; tapping it opens a picker listing each venue (Food Nearby + every module map). Real data: 60 shared pins in Food, 1 in Bars, 1 in Sport (PickoLand + Bang Bang — KEX-06). Unit (real data) + modules e2e: both clubs reachable. The pins themselves still need fixing in data (S5-D3) |
| S5-C7 | KEX-07 | CC | Visible "Reference image" caption (after PO revisits D80) | ✅ D96 (PO 2026-11-29): small visible caption on every default business illustration (EN/VI); screen-reader sentence kept; e2e |

### D · Data: verify one catchment (days 1–10, research)

| ID | QA | Owner | Item | Status |
| --- | --- | --- | --- | --- |
| S5-D1 | KEX-12 | R / GPT | Enrich 20–25 District 1 branches; survey + add 10–15 Thảo Điền lunch branches (0 Food records today): validated pin, Maps share URL, lunch hours, ≥ 1 VND price + unit, contact, source date | ⬜ needs anchors (D91) |
| S5-D2 | KEX-09 | R / GPT | Verify the 10 most-requested regional dish matches; licensed photos + VI/EN copy for pilot items | ⬜ |
| S5-D3 | KEX-05, KEX-06 | R → CC | UFiTU address 3/38**A** + booking link; PickoLand and Bang Bang pins (through the importer) | 🔄 brief ready: `research-exchange/briefs/D3-KNOWN-ERRORS.md` (what is wrong today, what to find, CSV return format → `research-exchange/incoming/D3-KNOWN-ERRORS.csv`); CC applies via the Sport source batch + `npm run data:research` |
| S5-D4 | — | CX | PR #16 intake dry run against `main`; merge only links that meet the rubric | ✅ dry run (`docs/handover/PR16-DRY-RUN.md`) · #16 closed (auto, via #28) · **re-imported 2026-11-30 as PO-GMAPS-004/005: +18 venues, +22 `source-listed` links** (4 matched existing venues), 0 in the pilot catchments |
| S5-D5 | — | CC | Coverage reports for the pilot view only | ✅ `npm run data:pilot` → `docs/PILOT_READINESS.md` + `.json` (integration test keeps it current). Today: **District 1 – CBD 3 / 43 featured-ready (target 20–25)**, **Thảo Điền 0 / 3 (target 10–15)**; biggest gaps: prices, hours, pins; price unit 0 % |

### E · People research (days 1–10)

| ID | Owner | Item | Status |
| --- | --- | --- | --- |
| S5-E1 | PO / R | Recruit 8–12 participants (4 VN office workers, 2 expats, 2 visitors, 2–4 spa/Pilates/solo) + 3–5 operators | ✅ kit ready: `research/sessions/SCREENER.md` (questions + groups) and `CONSENT.md` (VI/EN minimal-data draft — **needs PO approval**) · ⬜ recruiting needs the anchors (D91) |
| S5-E2 | R | Baseline five tasks (days 1–3): office lunch, vegan zero-state, tourist, near me, signed-in Passport | ✅ kit ready: `research/sessions/MODERATOR_SCRIPT.md` (5 tasks, "done when", neutral prompts, fixed "suitable" rule) + `observation-template.csv` · ⬜ sessions |
| S5-E3 | R | 25-min VI/EN think-aloud sessions on own phones (days 9–10); log every switch to Google Maps for a basic fact | ✅ kit ready: think-aloud round in the script; `npm run research:score` → `docs/RESEARCH_RESULTS.md` (pilot gate, baseline vs day 10, Maps-switch reasons, confusions; unit-tested) · ⬜ sessions |

### Pilot gate (end of day 10) — proposed targets, not measured

- ⬜ 20–25 featured District 1 branches and 10–15 in Thảo Điền, each with validated pin, verified hours, ≥ 1 confirmed price, sourced + dated
- ⬜ 4 of 5 first-task participants pick a suitable branch within 2 minutes without opening Maps for basic facts
- ⬜ Directions handoff works with no errors for every featured branch
- ⬜ Account matrix passes (carryover, second device, recovery, isolation, delete)
- ⬜ Zero critical access issues (KEX-01 retested in QA) and zero misleading allergy claims (KEX-03)
- ⬜ One correction report goes from submission to resolution by staff
- ⬜ Versioned, recoverable release: commit + migration + data revision recorded, restore drill done

If District 1 passes and Thảo Điền's data does not, launch District 1 and give Thảo Điền until week 4. Don't widen either catchment.
Later (weeks 3–12, "Not now" list and KEX-02 before any charging): see the plan; tracked in D91.

### Appearance & rimless phone menus (D179)

| ID | Pri | Owner | Ticket | Acceptance | Status |
| --- | --- | --- | --- | --- | --- |
| UX-APP-01 | P1 | CC | Settings → Appearance: Light · Dark · Neon (6 one-family neon colours); rimless icon-only phone menu; header without bar or border | e2e `settings.spec.ts` D179 tests; unit `appearance.test.ts` (WCAG AA for every experience × appearance × colour) | ✅ built (PR pending merge) |
| UX-APP-02 | P2 | CC | Sync the appearance choice to the signed-in account (today: per device) | same choice on a second device after sign-in | ⬜ |
| UX-APP-03 | P2 | CC | Nearby as a full-screen map with a pull-up list (mockup "Nearby · rimless") | e2e: list sheet drags up/down; map stays usable | ⬜ |
| UX-APP-04 | P3 | CC | Dark/Neon map style from the map provider (today: tiles darkened with a filter) | labels crisp in Dark and Neon | ⬜ |

## Sprint 6 — Audit 30 Nov: make one lunch decision dependable (audit at `a86cd57`)

Keep discovery open; hold the broader launch. Someone near Bến Thành picks a branch, knows what they'll pay and gets there without another app for basic facts.

| ID | Owner | Item | Status |
| --- | --- | --- | --- |
| S6-01 | CC | "Under 50k" actionable: a branch is within budget only when its own recorded price fits wholly; a range crossing the cap or no price → "Confirm first: price"; office lunch shows open at 12:00 (D114) | ✅ engine + card; regression for the 38,000–78,000 ₫ case (`tests/unit/budget-fit.test.ts`, e2e `S6-01`) |
| S6-02 | GPT/R → CC import | District 1 first: close the 17-branch gap with a dated menu price + unit, lunch hours and an exact directions link (`docs/PILOT_READINESS.md` worklist); Thảo Điền (10) after | 🟡 brief regenerated from current data (`npm run data:pilot-brief` → `research-exchange/briefs/S6-02-PILOT.md` + `.csv`: District 1 3/68, Thảo Điền 0/115 ready); pins + Maps links for existing venues importable (D182); filled sheet → batch with `npm run data:pilot-sheet`. Food imports work again (D181) |
| S6-03 | PO + R | Five first-time users near Bến Thành: 4 of 5 choose a suitable branch in 2 minutes; Maps only for directions after the choice (`research/sessions/`) | ⬜ after S6-02 + consent approval |
| S6-04 | CC (+ PO) | Partner: "My business isn't listed" submission (duplicate check, ownership verification); Verified business as an endpoint, K's Partner optional; owner/manager/unrelated/staff role test on one controlled listing | 🟡 submission flow built (D117, migration 0026): form + "Is it one of these?", Admin New businesses (checks, link → invite, decline), Verified business badge; `test:db` 26 N: checks + auth e2e (desktop + mobile). ⬜ hosted role test needs the QA environment (S5-B1) |
| S6-05 | CC + GPT | Photos: reviewed replacement import for Thịt kho trứng and Bánh flan; Ốc Sài Gòn photo; lunch-shortlist dishes first | ⬜ needs the reviewed photo package in `research-exchange/inbox/` |
| S6-06 | CC | Shopping status: hub feed (`coming-soon`) and app (open) derived from one release state | ✅ `releaseState()` in the registry feeds Settings badges and `/hub/snapshot.json` (schema /2): Shopping, Coffee, Spa, Bars, Nail & beauty, Sport → `pilot`, Food → `live` (D116) |
| S6-07 | CX | Hosted account + Partner checks (S5-B3/B4) before widening access | ⬜ needs QA environment (S5-B1) |

## Booking & promotion — Promotion (D190, build-order step 4)

| ID | Owner | Item | Status |
| --- | --- | --- | --- |
| PROMO-01 | CC | Prepaid balance, VietQR top-up (admin credits), campaigns, weekly slots, sponsored slot, owner tab + Admin section (migration 0036) | ✅ built on `claude/promotion-balance`; tests in `docs/QA_REPORT.md` |
| PROMO-02 | PO | Real prices (per booking, per tap, weekly slot), top-up chips, K's company bank account → Admin → Promotion → Settings, then switch on | ⬜ needs PO |
| PROMO-03 | PO | VAT invoices for top-ups; terms for unused balance; whether a per-booking charge needs the booking to come from the ad | ⬜ needs PO |
| PROMO-04 | CC | Wire `promotion_charge_booking` / `promotion_refund_booking` into the D189 booking confirm / no-show functions (attribution: signed-in ad tap ≤ 7 days before the request) | ✅ in 0036; final attribution rule needs PO |
| PROMO-05 | PO | Automatic top-up credit from a bank-notification service (payOS / SePay / Casso) — paid/external service (rule 8) | ⬜ needs PO |
| PROMO-06 | CC | Map pins for ads ("later" on the B4 board); a "Gợi ý tuần này" block beyond the list's top slot | 🟡 PR open (D203, migration 0040): labelled map callouts for the list's ads; this week's weekly-slot holders as a block after the 8th result; `test:db` `WP:` + unit + auth e2e; block position needs PO confirmation |
| PROMO-07 | CC | **Campaign presets** (D204, migration 0041): Khách mới · Lên đầu Gần đây / Lớp thử · Danh sách Pilates / Tăng lượt xem / Tự chọn; staff default daily cap; estimates from staff prices only. Also the first-visit discount cap = 90 % (PO), the 30-min / 15-min defaults confirmed, and the package rule (no link needed for packages on a page booked on K's; "Mua tại studio") | ✅ PR (branch `claude/promotion-presets`) |
| PROMO-08 | CC | "Gợi ý tuần này" preset (buy the next open weekly slot from the preset list), after #80's weekly block (D203) | ✅ in PR #83 (D204) |
## Dishes with places (D192, PO 2026-12-03)

| ID | Owner | Item | Status |
| --- | --- | --- | --- |
| DP-01 | CC | Thailand / Malaysia publish a dish only with a sourced venue; full catalogue kept in source | ✅ build + test |
| DP-02 | CC + R | Research rounds for dishes without a place (Bangkok, KL, HCMC) | 🟡 rounds 1–3 imported: Bangkok 98/236, KL 134/264, HCMC 145/204 (round 3: CC-BKK-010, CC-KL-010, CC-FOOD-020; 12 leads rejected for no pinnable address) → next rounds |
| DP-03 | CC | Vietnam: hide dishes without an HCMC place (needs a `published` flag in the database for Supabase mode) | ⬜ follow-up |
| DP-04 | CC | Thai catalogue duplicate `tod-man-pla` / `thot-man-pla` → one dish | ⬜ |
| DP-05 | PO | Allow food sites (Time Out, Wongnai, Burpple, Malay Mail, Michelin, SAYS) in the environment network so researchers read pages, not excerpts | ⬜ PO setting |

## Requirements in the repo — D209 (2026-12-08)

| ID | Owner | Ticket | Status |
| --- | --- | --- | --- |
| STORY-01 | CC | `docs/stories/` structure, 73 stories migrated, rules, flow map, open-decision register, `npm run stories:coverage` | ✅ branch `claude/charming-feynman-4m4432` (not merged) |
| STORY-02 | CC | Add automated tests for built stories with no linked test (US-4.4, US-4.9, US-5.2, US-5.4, US-9.11 — see `docs/stories/COVERAGE.md`) | ⬜ |
| STORY-03 | ChatGPT | Customer-journey requirements in `docs/stories/customer/` (Explore, Nearby, Inspo, Passport, discovery, personalisation, languages) | ⬜ |
| STORY-04 | ChatGPT | Business rules for OD-07, OD-08, OD-10 (packages, attendance corrections, reschedule / studio cancel / duplicate payments) as `proposed` | ⬜ |
| STORY-05 | ChatGPT → CC | Add the 21-module list to the repo; Claude maps it against `docs/stories/ARCHITECTURE.md` (OD-18) | ⬜ |
| STORY-06 | Nail/Restaurant session → CC | NS/RS alias table + profile differences into `experiences/nail.md`, `experiences/restaurant.md` (DISC-08) | ✅ 08/12 (`experiences/aliases.md`, nail.md, restaurant.md) |
| STORY-07 | CC | Fix canvas board P2 title (DISC-01) | ⬜ |
| SCHED-01 | PO | Approve Phase 0 + 1 of the scheduling design (stable offer IDs) — OD-11 | ⬜ PO |
| STORY-08 | ChatGPT | Fill `preconditions`, `permissions`, `error_cases`, `depends_on` and Given/When/Then criteria on the original 73 stories (D210; progress in `docs/stories/COVERAGE.md` → Story completeness) | ⬜ |
| STORY-09 | CC | Test that every screen string exists in both Vietnamese and English (NFR-I18N-01) | ⬜ |
| STORY-10 | CC | Measure first: one automated accessibility check and one speed measurement on the main journeys, free tools only (NFR-A11Y-01, NFR-PERF-01, OD-23) | ⬜ |
| STORY-11 | PO | Decide release scope and priorities from `docs/stories/RELEASE_SCOPE.md` (OD-22) | ⬜ PO |
