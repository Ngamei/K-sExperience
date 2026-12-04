# Architecture — K's Experience

## Stack (as implemented)
| Concern | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16.4 App Router, React 19.3, TypeScript (strict) | `trailingSlash: true`; `STATIC_EXPORT=1` → fully static `out/` |
| Styling | Tailwind CSS 4.3 + shadcn-style primitives (Radix Slot/Dialog + CVA) | Components hand-authored in `src/components/ui` (shadcn registry not needed) |
| Fonts | Fraunces (display) + Be Vietnam Pro (body), self-hosted via @fontsource | Full Vietnamese subsets; no network font fetch |
| Maps | MapLibre GL JS 6.19 + Supercluster | Worker vendored to `public/vendor/` (v6 derives it from `import.meta.url`, which breaks once bundled) |
| Data fetching | TanStack Query 5 | Catalogue + geometry loaded once, cached |
| State | Zustand 5 | `useUser` (persisted to localStorage, hydrated after mount), `useFilters` (session) |
| Validation | Zod 4 | Single schema used by importer, app and tests |
| i18n | In-house dictionary (EN/VI) | `src/lib/i18n` |
| PWA | `app/manifest.ts` + `public/sw.js` | Network-first pages, cache-first static assets |
| Backend | Supabase Postgres + PostGIS, Auth (magic link), Storage | Migrations `0001`–`0002`, seed, RLS; read path + Admin persistence implemented; not provisioned (docs/SUPABASE.md) |
| Tests | Vitest 5 (unit + integration), Playwright 1.63 (desktop + Pixel 7) | |

## Data flow (local mode)
```
data/source/*  ──scripts/build-geo.ts──▶ data/{provinces,regions}.json, data/vietnam.geojson,
                                        data/hcmc-boundary.geojson (from the ADM2 district subset, D154),
                                        public/geo/*.json (simplified)
data/source/seed-catalogue.json ──scripts/import-catalogue.ts (src/lib/data/importer.ts)──▶ data/vietnamese-dishes.json
data/*.json + data/samples/*.json ──src/lib/data/catalogue.ts──▶ /data/food.json (static route, prerendered)
                                                               └─▶ FoodDataProvider (client, TanStack Query)
```
- The dataset is served **once** as `/data/food.json` rather than embedded in every page payload
  (embedding made the static export 152 MB; now 22 MB, dish pages ~26 KB HTML).
- Dish pages are pre-rendered (`generateStaticParams`, `dynamicParams = false`); the origin locator SVG is
  rendered on the server from `public/geo/vietnam-locator.json`.
- **Supabase mode** (`NEXT_PUBLIC_DATA_MODE=supabase`): `FoodDataProvider` loads `/data/food.json` (samples, archipelago labels) and replaces the catalogue, provinces, real venues and links with Supabase data (`src/lib/supabase/food.ts`, mapping in `src/lib/data/db-rows.ts`). On any error it falls back to the bundled data (`source: "local-fallback"`).
- **Accounts:** `AuthProvider` (in `Providers`) listens to Supabase Auth. Personal data lives in the Zustand `useUser` store with an `ownerId` (null = guest). On sign-in: load account passport → `mergePassports(account, guest)` → upsert → adopt (`ownerId = user.id`). Changes are then synced as diffs (`syncPassportDiff`). Sign-out → `clearPersonal()`. Local mode: no AuthProvider effects; guest only.
- **Evidence levels** live in `src/lib/data/evidence.ts` and are enforced in Zod, importers, Admin and the DB.
- **Catalogue merge** (`src/lib/data/merge.ts`) is shared by the CLI importer and Admin import.
- **Dish-at-place photos** are stored on the dish ↔ establishment link (`DishRestaurantLink.photo`, `LinkPhotoSchema` in
  `src/lib/data/schema.ts`; DB columns `primary_photo_url`, `photo_kind`, `photo_source_url`, `photo_attribution`,
  `photo_license`, `photo_last_checked_at` on `dish_restaurant_links`, migration `0004_link_photos.sql`, all-or-nothing CHECK).
  `photo_kind` ∈ `venue-specific | menu-photo | delivery-listing | generic-dish`. Establishments have no photo field, so a
  venue photo can only ever appear next to the dish it shows.
  The venue cards on a dish page pick their thumbnail with `venueCardImage(dish, link)` (`src/lib/food/venue-photo.ts`):
  link photo of this dish (venue-specific, or the venue's menu / delivery-listing image) → the dish's generic primary photo
  (`dish.photos[0]`, labelled "not from this venue") → `null` = the location icon. A link photo is ignored unless
  `link.dishId === dish.id`. `VenueThumb` (`src/components/food/dish-image.tsx`) renders a 56/64 px square, `rounded-xl`,
  `object-cover`; if the image fails to load the card shows the icon and drops the photo credit.
  Link photos flow through the batch importer (`dishes[].photo` in a curated source), Admin → Evidence editor (optional
  photo fieldset; saving without photo fields keeps the existing photo), `supabase/seed.sql` and the Supabase read path.

## Module layout
```
src/experiences/registry.ts     Typed registry of 6 modules (food active; bars/coffee/spa/shopping coming soon; sport pilot planned):
                                names, nav labels per shared slot, terminology, filters, pricing units, passport terms, feature flags
src/experiences/sport/schema.ts Draft Sport (Pickleball/Pilates) structures — not wired to data
src/components/shell/           AppShell (header, data banners, desktop nav, mobile tab bar), Providers
src/components/food/            FoodDataProvider, DishCard, badges, FilterPanel/chips, illustrations
src/components/explore/         VietnamMap (MapLibre), SvgVietnamMap (no-WebGL fallback), ExploreView
src/components/dish/            DishDetail, OriginLocator (server SVG)
src/components/nearby/          HcmcMap, NearbyView, PlaceView
src/components/pages/           Discover, Catalogue, Saved, Passport, Settings, Admin views
src/lib/data/                   schema.ts (Zod), importer.ts, catalogue.ts (local loader)
src/lib/food/                   filters, availability, hours, recommend, passport, map-points, hcmc
src/lib/search/normalize.ts     Vietnamese accent-insensitive normalisation
src/lib/geo/                    haversine, point-in-polygon, SVG projection, locator
```
**Shared Experience Engine** (`src/engine/`, `src/components/engine/`, `src/app/[experience]/`, `data/experiences/`): see
`docs/EXPERIENCE_ENGINE.md` for the layer table. The active module is taken from the URL (`moduleForPath`), else from the
chosen mode; navigation is `navFor(module)`. Non-Food modules load `/data/experiences/<id>.json` through `ModuleGate`
(shows "not available yet" unless `isSelectable`).

Adding an experience: configure it in `src/experiences/registry.ts` and reuse the shared engine (shell, catalogue,
detail, establishment cards, offering photos, evidence, map, passport, Admin) — see `docs/EXPERIENCE_ENGINE.md` for the
reuse matrix and what still needs extracting. Selectable only when `implemented` and active or flagged on.
Establishments can belong to several modes (`establishment_experiences`, migration 0005).

## Key invariants (tested)
- `buildAvailabilityIndex(..., { includeSamples: false })` for anything presented as a recommendation.
- All establishments inside the 2025 HCMC boundary (integration test + DB trigger in the migration).
- Every dish origin resolves to one of 63 provinces whose region matches.
- Province label points lie inside their polygons (dish markers never land in the wrong province).

## Security
- No secrets in repo; `.env.example` documents variables; only `NEXT_PUBLIC_*` reach the browser.
- Admin is unauthenticated in local mode (clearly flagged in UI) — production requires Supabase Auth + `user_roles`
  RLS policies (in the migration).

### Customer vs staff access (KEX-SEC-02, migration 0013)
- **Staff roles** `user_roles` (admin, editor, researcher, reviewer) → `src/lib/admin/access.ts` (`adminAllowed`, `canEdit`, `canManageMembers`) mirrors `is_staff()` / `is_editor()` / `is_admin()` in SQL. No client write policy on `user_roles`.
- **Customer membership** `user_memberships` (free/plus/premium; owner-readable, admin-writable, audited) → `src/lib/membership/plans.ts`, loaded by `AuthProvider` (`membership`). Never consulted by any permission check.
- `/admin/` renders "Access denied" without tools for non-staff (client gate — sessions live in browser storage, so there is no server-side route check); all restricted data and writes are enforced by RLS.
- Personal-data safety: `useUser.clearDevice()` detaches the device copy (`ownerId → null`) before clearing; the debounced account sync aborts when `ownerId` no longer matches; `reloadFromAccount()` re-adopts the account Passport.

## Business Profile Engine (D77)
`lib/business/profile.ts` — `BusinessProfileModel` (identity, contact, hours, offerings with recorded VND prices + evidence), 9 `BUSINESS_TYPE_DEFS`, `businessTypeOf(experience, venueType, categories)`, `priceAccess(tier, unlocks)`. `components/business/business-profile.tsx` renders every profile; adapters: Food `nearby/place-view.tsx`, modules `engine/module-views.tsx` (`EstablishmentsView` detail). Theme comes from the type's experience (`themeVars`).

### Venue photos (D78)
`lib/data/venue-photos.ts` (schema, licence rule, row mapping) · `data/venue-photos.json` (canonical) · `/data/venue-photos.json` (static route) · table `venue_photos` (0015) · `components/business/venue-photos.tsx` (`useVenuePhotos`: Supabase first, static file fallback) · `HeroMedia` in `business-profile.tsx` (photo + credit, illustration fallback).

## Shared engine — current shape (CC-22 / CC-25)
- **Shared UI:** `components/engine/filter-drawer.tsx` (FilterDrawer, ActiveFilterBar, CatalogueLayout), `detail.tsx` (DetailBlock, OfferingsSection), `offering-row.tsx`, `module-views.tsx`, `module-page.tsx`. Food's `CatalogueView` and `DishDetail` render through them.
- **Data:** `engine/schema.ts` (items, establishments with `attributes`, offerings), `engine/validate.ts` (registry rules; item vs establishment attributes), `engine/filters.ts`, `engine/import.ts` (CSV/JSON → dry run → non-destructive merge → report), `engine/db-rows.ts`.
- **Supabase:** `lib/supabase/modules.ts` (read with fallback; validated writes that throw on any error). Migrations 0006 (items/offerings) and 0007 (establishment attributes, explicit tags). `fetchSupabaseFood` reads only Food-tagged establishments.
- **Accounts:** `components/auth/auth-forms.tsx` `AuthPanel` (one sign-in/sign-up/recovery panel), `auth-gate.tsx` (`AuthDialog`, `PassportGate` for every passport), `account-card.tsx` (Settings, first section).
- **Pipelines:** `npm run data:research -- <module>` (catalogue + researched venue batches + geocoding → module file), `npm run data:import-module -- <module> <file> [--write]`, `npm run data:experiences` (completeness report).
- **Builds:** `NEXT_PUBLIC_FEATURE_{BARS,COFFEE,SPA,SPORT}` enable implemented pilots; `NEXT_PUBLIC_DEV_DATA=1` enables samples/dev notices (tests and designated previews only); `NEXT_PUBLIC_BUILD_ID` versions the service-worker cache.

## Media & visual identity (P1 visual parity)
- `components/food/dish-image.tsx` is the shared media module: `PhotoThumb` (catalogue circle), `HeroPhoto` (detail hero with credit/licence/source; optional fallback), `VenueThumb` (establishment cards; fallback = illustration, then icon). Food and all modules use it.
- `components/engine/item-illustrations.ts` + `item-art.tsx`: one SVG per `<module>:<category>` (Bars, Coffee, Spa, Sport incl. distinct Pickleball/Pilates), reused for cards, category chips, filter drawer, discover, passport stamps, empty states, establishment medallions and HCMC map markers (`HcmcMap` `marker` prop per venue).
- Registry `accent` colours the module's rings, badges and markers.

## Hôm nay ăn gì? (CC-30)
- `lib/food/eating.ts` — `eatingProfile(dish)`: proteins, cooking methods, allergens (+complete), portion, vegetables, occasions, service styles, nutrition, each as `{ value, provenance }` (sourced / estimate / derived / unknown).
- `lib/food/what-to-eat.ts` — `WhatToEatFilters` (budget min/max per person, soft `goals`, `occasion`), `dishBlocker` (hard constraints), `needsVenue`, `explainEmpty` (zero-result diagnostics), `evaluate` (hard constraints → score + reasons + cautions + venues), `recommend` (diverse top 6 + alternatives), `surprise` (weighted, injectable RNG). Pure; tested in `tests/unit/what-to-eat.test.ts`.
- `lib/food/what-to-eat-presets.ts` — 12 collections + 6 modes as filter presets. `lib/food/what-to-eat-report.ts` — completeness (Admin tab + `scripts/what-to-eat-report.ts`).
- UI: `components/food/what-to-eat-view.tsx` (zustand page state; shared `FilterDrawer`, `Sheet`, `DishThumb`, `DishArt`, `Button`, `Chip`; `useUser` for saved/tried/notes/preferences). Nav: registry `extraNav` inserts module-specific entries after a shared slot (`navFor`); mobile tab bar sizes its grid to the entries.
- Data: migration 0008 adds nullable `dishes.eating` and `restaurants.dining` (jsonb; nutrition must name a source); mapped in `db-rows.ts`, `READ_COLUMNS`, seed generator, importer (`cookingMethods`, `proteins`, `allergens`, …) and merge (`eating` overwrites only when provided).

## Themes, counts and research exchange (2026-11-28)
- `experiences/registry.ts` — `THEMES`, `themeVars(id)`; `app-shell.tsx` applies them to the shell wrapper and `<html>` (`data-experience`), renders the mobile Explore switch; `navFor` marks Discover desktop-only and labels the map slot "Explore" on mobile.
- `lib/data/platform-stats.ts` (`foodStats`, `moduleStats`, `uniqueEstablishments`) + `components/engine/platform-summary.tsx` (Settings → About, Admin → Overview).
- Research exchange: `lib/data/exchange.ts` (batch schema, id rules, `validateVenues`, `geocodeProblem`), `lib/data/exchange-queue.ts` (queue schema, overlaps), `scripts/exchange-export.ts` (`npm run exchange:export`), `scripts/intake.ts` (`npm run intake`). Importers accept `batch-<batchId>.json`, per-dish evidence/price/photo objects, sourced hours/price range, and honour an intake-assigned `id`.
- Spice (KEX-IMPORT-01): `Dish.spiceLevel` optional (unknown); `spiceWithin(dish, max)` in `lib/food/filters.ts` is the single strict check used by filters, `recommend.ts` and `what-to-eat.ts`; migration `0009_unknown_spice.sql` makes `dishes.spice_level` nullable; `db-rows.ts` maps NULL ↔ absent.

## Countries (D183, D192)
`getFoodData(country)` (`src/lib/data/catalogue.ts`) serves Vietnam from the canonical files and Thailand / Malaysia from `data/countries/<cc>/`. Their data is built by `npm run data:countries`: `scripts/countries/build-dishes.py` (research → `data/source/countries/<cc>-catalogue.json`) then `scripts/countries/build-venues.py <cc>` (all `<city>-venues*.research.json` batches → pins from OpenStreetMap inside the city boundary → `restaurants.json`, `mapping.json`, and `dishes.json` with **only the dishes that have a sourced venue**, D192). `tests/integration/countries.test.ts` checks the publish rule.

## Partner Portal (D99, migration 0020)
- **Routes:** `/partner/` (dashboard), `/partner/join/` (find a business; `?id=` claim, request an invitation, or open an ownership dispute), `/partner/invite/?token=` (accept), `/partner/edit/?id=` (draft → preview → publish; ownership transfer). Static-export friendly: ids travel in the query string. Components: `src/components/partner/*`; data access `src/lib/partner/api.ts`; content rules `src/lib/partner/content.ts` (mirrors `partner_content_valid` / `partner_page_missing`); copy `src/lib/i18n/partner-dict.ts`.
- **Gate:** `PartnerGate` — Supabase mode only; signed in; `my_contact_status()` verified (email confirmed; phone too when `partner_settings.require_phone_verification`). Partner access never grants Admin.
- **Security:** partners have no direct write on any partner table except their own drafts (RLS `is_partner_of`). Access, invitations, publishing, transfers and disputes change only through caller-bound SECURITY DEFINER functions; staff powers via `is_staff()`. Invitation tokens are stored only as SHA-256 hashes. Every access change is audited in `content_audit`. Tests: `tests/db/rls.sql` (0020 block, 42 checks).
- **Public overlay:** `BusinessProfile` reads `partner_publications` (`usePartnerPublication`) and applies it with `applyPartnerOverlay` — owner facts replace researched name/address/phone/website/hours; owner offers render in a separate "From the business" block; Sources shows two dates (K's Experience · Business). Hidden or failed reads fall back to the researched page.
- **Admin:** `Admin → Partners` (`src/components/admin/partners-admin.tsx`): invitation requests, invitations (one-time link), branches, studio updates (remove update / hide), ownership transfers, ownership disputes.
- **Notifications:** `partner_notifications` is an in-app outbox (dashboard). Email delivery waits for an approved provider (PARTNER-03).
- **Invitation request form (D100, migration 0021):** `RequestForm` in `partner-views.tsx` collects name + phone (required) and optional contact email, call time, MST, licence name, shop link, note; `request_partner_invitation(est, role, details)` validates and upserts the one open request. Admin → Partners → Requests shows them with tap-to-call/email and a saved checklist (`set_partner_request_checks`). No files stored.
- **Owner view (D101, migration 0022):** the public `BusinessProfile` stays view-only; `usePageFlags` (query string `welcome=owner`, `published=1`, `preview=draft`) drives one-time notices and the draft preview (`usePartnerDraftOverlay`, RLS: managers only); `useManagesListing` hides the claim link for the manager. `YourBusinessSettings` (Settings → Your business) lists branches with `branchStatus`; the editor (`partner-editor.tsx`) mirrors the page layout, keeps one draft per branch and checks `updated_at/updated_by` before saving (conflict → Load theirs / Overwrite). `/partner/` = notifications & requests.
- **Team (D102, migration 0023):** `TeamSection` in the editor's Ownership card lists members and pending manager invites (`partner_team`). Owners create one-time manager links (`invite_partner_manager`), cancel invites and remove managers; managers see the list read-only and get no transfer controls. Admin → Partners → Invitations has a role choice.
- **Structured menus (D106–D108, migration 0025):** `editorBusinessType` (`src/lib/partner/business-type.ts`) picks the page label, menu title and default item kind. `OfferRow` in the editor: restaurants search K's `dishes` (`searchDishes`) to set `catalogue_id` + `variant`; service businesses set `group`, `duration_min`, `price_type`, `price_max_vnd`, `addon_of`; a "How to book" card sets `walk_in` / `zalo`. `pageMissing` mirrors `partner_page_missing` (nail rule). The public `PartnerOffers` groups services, nests add-ons, formats prices (`priceText`) and links catalogue dishes to `/dishes/<id>/`. `hasPublicPage` keeps coming-soon modules (Nail & beauty) out of public-page links.
- **Test businesses (D187, migration 0031):** `isTestBusiness(id)` (`sample-…`) in `src/lib/partner/api.ts`; `publicPageHref` / `hasPublicPage` send them to the private `/partner/sample/?id=` page (`TestBusinessPage`, `src/components/partner/test-business-page.tsx`), which reads the row through RLS (only its managers) and renders `BusinessProfile` with the [SAMPLE] warning; `BusinessProfile` shows the partner overlay on test businesses (never on other samples).
- **Partner photos (D195, no migration):** `src/lib/partner/photos.ts` (pure: `withNewCover`, `withAddedPhoto`, `movePhoto`, `makeCover`, max 6) · `src/components/partner/photo-gallery.tsx` (`usePhotoUpload`, `PhotoGallery` with a test-id `prefix` — "pilates" keeps the D184 ids — and `HeroPhotoEditor`, the clickable editor banner) · `src/components/business/partner-gallery.tsx` (public gallery for non-Pilates types when > 1 photo). Upload = `uploadPartnerPhoto` into `partner-media/<branch id>/…`; the `photos` content key goes through draft → publish like every other field.
- **Q&A (D191, migration 0034):** `src/lib/partner/qa.ts` holds the suggested questions (`QA_QUESTIONS`, vi + en) and the list per business type (`QA_SETS`), `qaProblems()` (mirrors `partner_qa_ok()`), `publicQa()` (answered items only, owner's order, unknown keys skipped). Content key `qa: [{ key | q, a? }]` in `PartnerContentSchema`; `cleanContent` drops blank answers. Editor: `QaSection` (`src/components/partner/qa-editor.tsx`) below the offers for every business type. Public: `applyPartnerOverlay` carries `partner.qa`; `BusinessQa` (`src/components/business/business-qa.tsx`, `<details>` accordion) sits in the Pilates right column under `PilatesStudioFacts`, otherwise in the `profile-details` row. Seams: `qaAnswerText` (translation, needs PO); customer questions / chat later.
- **Pilates studios (D184, migration 0030):** `PilatesStudioSection` / `PilatesOffers` (`src/components/partner/pilates-editor.tsx`) replace the generic offer rows when `editorBusinessType` is `pilates`: multi-select studio facts with own values, photo upload (`uploadPartnerPhoto` → public bucket `partner-media`, path `<branch id>/<random>.jpg|png|webp`, `partnerPhotoUrl`), video links (`VIDEO_URL_RE`), trial/class/package rows with a `WeekCalendar` (slots `"tue-18:00"`). Row checks: `offerMissing()` in `content.ts` (same rule as `partner_page_missing`). Public side: `applyPartnerOverlay` now carries `studio`, `photos`, `videos`; `BusinessProfile` renders `PilatesClasses` (2/3) + `PilatesStudioFacts` / `PilatesMedia` (1/3) from `src/components/business/pilates-public.tsx` for a Pilates studio with published content, and uses the first partner photo as the banner (`PartnerPhoto`).
- **Booking requests (D189, migration 0035):** `src/lib/booking/slots.ts` (pure: weekly slot → dated occurrences in HCMC time, labels, next free times, `.ics`, `fromHcmcLocal`) and `src/lib/booking/api.ts` (RPC wrappers). Public `booking_offer_settings(est)` returns every bookable published offer (trial/class) with its `offer_key` + settings and places taken in the next 15 days; `PilatesClasses` (`pilates-public.tsx`, given `est` by `BusinessProfile`, not in draft preview) turns a booking-on class's `WeekGrid` times into buttons opening `BookingSheet` (`src/components/booking/booking-sheet.tsx`). `/bookings/` → `MyBookingsPage` (`my_bookings()`); `/partner/bookings/?id=` → `PartnerBookings` (`src/components/partner/partner-bookings.tsx`: `partner_bookings`, `respond_booking`, `mark_attendance`, `cancel_booking`, `set_booking_settings`), `BranchTabs` (badge from `partner_booking_badges()`) shared with the Pilates editor; Settings → Your business adds a Bookings row per sport branch. Copy in `src/lib/i18n/booking-dict.ts`. The model is generic (establishment + offer); only the Pilates page is wired. Extension points: `bookings_payment_mode_check` / `booking_settings_payment_mode_check` (WS2), `booking_settings_mode_check` (WS3).
- **Book on K's (D198, migration 0037):** offer field `ks_booking`; `booksOnKs()` / `offerMissing()` in `src/lib/partner/content.ts` mirror `partner_page_missing` (ks_booking + weekly slots, trial/class, not by appointment ⇒ no `offer_booking`). `publish_partner_page` inserts a `booking_settings` row (`mode = 'request'`, `on conflict do nothing`) for each such offer, so an owner's later choice is never overwritten. The e2e mock (`e2e-auth/mock-supabase.mjs`) emulates both.
- **Prepaid bookings (D199, migration 0038):** `src/lib/booking/payment.ts` (pure: `amountDue` — same rule as SQL `booking_amount_due`, `discountPct`, `offerPriceProblem`, `transferMessage`, `accountHolder`, `countdown`), `src/lib/payments/banks.ts` (NAPAS BIN list), VietQR payload + QR matrix reused from WS4 (`src/lib/payments/vietqr.ts`, `qr.ts`, `components/ui/qr-code.tsx`), `src/lib/i18n/pay-dict.ts`. Components: `booking/pay-panel.tsx` (QR + copy rows + countdown + I've paid), `partner/booking-payments.tsx` (Payments due + Received, payout account card, first-visit editor), first-visit card in `business/pilates-public.tsx`. DB: `partner_payout_accounts` (RLS staff-only select; partners via `payout_account()`, the paying customer via `booking_payment()`), `first_visit_offers`, `booking_admin_settings` (staff discount cap); `bookings` gains `awaiting_payment`, `amount_due_vnd`, `published_price_vnd`, `first_visit_offer`, `pay_deadline`, `customer_paid_at`, `paid_at`; `booking_settings` gains `deposit_type/value`, `pay_window_min`. Re-defined from 0035: `booking_expire`, `booking_taken`, `booking_offer_settings` (+ `first_visit`), `request_booking` (+ `first_visit` arg), `respond_booking`/`accept_suggestion` (→ `booking_after_yes`), `cancel_booking`, `set_booking_settings`, `partner_booking_badges` (+ `payments_due`). Seam: `booking_confirm_paid(b, by)` is what a payment-webhook service would call (needs PO).
- **Payments auto-confirm + e-mail (D202, migration 0042):** Supabase **Edge Functions** (Deno) in `supabase/functions/`: `payment-webhook` (SePay → `booking_auto_confirm`, service_role) and `notify-email` (Database Webhook on `email_outbox` INSERT → `email_outbox_claim` → Resend → `email_outbox_done`). Pure, import-free modules in `supabase/functions/_shared/` (`sepay.ts` parsing, `email-templates.ts`) are shared by Deno and vitest; `supabase/functions/*/index.ts` are excluded from `tsc` (Deno globals). Tables `payment_autoconfirm` (per-studio key hash; staff read), `payment_events` (log, idempotency; staff read), `email_outbox` (staff read); triggers on `partner_notifications` (booking kinds → studio e-mails) and `bookings` (status → customer e-mails); `user_profiles.email_notifications`. Portal card `AutoConfirmCard` (`booking-payments.tsx`), API in `src/lib/booking/api.ts`. Setup: `docs/PAYMENTS_NOTIFY.md`.
- **Book now (D197, migration 0039):** `booking_settings.mode` 'instant' + `hold_min`; `bookings` status `held` + `instant` flag. `request_booking` (re-defined from 0038) returns `status`: 'requested' (Request mode), 'confirmed' (Book now, at the studio — promotion seam called here) or 'held' (Book now with payment, `pay_deadline` = now + hold_min). `held` is treated like `awaiting_payment` everywhere (expiry, capacity, one-per-slot index, cancel, booking_payment / I've paid / Received, badges, payout removal guard). App: `nextLeft()` + `isWaitingForPayment()` in `src/lib/booking/slots.ts`; week-grid places left in `business/pilates-public.tsx`; Book now copy in the sheet; `held` shown with the pay panel in My bookings and in the studio's Payments due.
- **New business submissions (D117, migration 0026):** `NewBusiness` in `partner-views.tsx` (route `/partner/join/?new=1`) wraps `RequestForm` (new `before` / `blocked` / `submitLabel` props) with the business fields and a live "Is it one of these?" list (`searchListings`). `submit_partner_business(details)` stores the submission with `possible_duplicates` (`partner_possible_duplicates`: name containment, 6+ letters for a listing name inside the new name, or same address). Admin → Partners → **New businesses** (`NewBusinesses` in `partners-admin.tsx`) reuses `RequestContact` / `RequestChecklist` (`kind="submission"`) and `InviteLink`; `link_partner_business` calls `create_partner_invitation` for the requester's email. Settings → Your business shows submissions in the badge count and a "Verified business" badge on owned branches.
- **Appearance (D179):** `src/lib/appearance.ts` maps an experience theme to colour variables for Light / Dark / Neon (+ neon colour); `themeVars(id, appearance, neon)` (registry) feeds `AppShell.applyTheme` (sets the variables and `data-appearance` / `data-neon` on `<html>`) and venue pages. The store keeps `appearance` + `neon` per device. `app/layout.tsx` inlines a tiny script that paints the saved choice before hydration; in Dark/Neon `globals.css` makes `[data-shell]` inherit `<html>`'s variables, darkens MapLibre tiles, and remaps hard-coded notice colours. Phone menus are rimless (`.rimless-fade-b`, `.rimless-header`, `.rimless-halo`).
- **Admin experience switch (D115):** `AdminView` holds `mode: ExperienceId | "all"`; `ExperienceBar` (icon bar, counts from `usePlatformStats`), section column (`admin-nav`), top bar (`admin-context` breadcrumb, `ExperienceStatus`). Overview routes to `AllOverview` / Food `Overview` / `ModuleOverview`; module sections use `effective = mode === "all" ? "food" : mode`. The workspace is themed with `themeVars(effective)`.

## Promotion (D190, migration 0036)
- **Tables:** `promotion_settings` (1 row, admin-written via RPC), `promotion_ledger` (append-only; balance = sum; `promotion_ledger_guard` trigger takes a per-business advisory lock and refuses a negative balance; unique (business, kind, ref) = idempotency), `promotion_topups`, `promotion_campaigns` (one per business), `promotion_weekly_slots`, `promotion_events` (view/tap, unique per campaign/slot + random viewer + Vietnam day). RLS: owners/managers read their own business, staff all, events staff only, settings signed-in read; no client writes.
- **RPCs:** owner — `create_topup`, `cancel_topup`, `save_campaign`, `pause_campaign`, `buy_weekly_slot`, `promotion_weekly_grid`, `promotion_stats`, `promotion_my_balance`; admin — `staff_save_promotion_settings`, `staff_credit_topup`, `staff_adjust_balance`, `staff_promotion_booking`; public — `get_sponsored(placement, exp, lat?, lon?, viewer?)`, `record_ad_tap(target, viewer, placement)`; internal seam — `promotion_charge_booking`, `promotion_refund_booking` (revoked from API roles), called from 0035's `respond_booking` / `accept_suggestion` (via `promotion_booking_confirmed`, only when `promotion_booking_attributed`: a signed-in tap ≤ 7 days before the request) and `mark_attendance` no-show (via `promotion_booking_no_show`); errors are swallowed so a booking never fails because of promotion. Eligibility: `promotion_listing_ok` (on, not sample, active owner, published not hidden) + `promotion_campaign_ok` (active, balance ≥ unit price, today's net spend + price ≤ cap).
- **Client:** `src/lib/promotion/api.ts` (RPC wrappers), `src/lib/promotion/sponsored.ts` (`insertSponsored` — pure 1-per-5 insertion; `adViewerId` — random id in localStorage), `src/lib/payments/vietqr.ts` (EMVCo/NAPAS payload + CRC16) and `src/lib/payments/qr.ts` (byte-mode, level-M QR encoder, v1–10) rendered by `src/components/ui/qr-code.tsx`. Screens: `src/components/partner/promotion-tab.tsx` (`/partner/promotion/`), `src/components/admin/promotion-admin.tsx`, `src/components/business/sponsored-card.tsx` (Nearby + `EstablishmentsView`).
