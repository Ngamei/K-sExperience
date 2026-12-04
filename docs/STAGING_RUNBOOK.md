# Database runbook — migrations, seed parity, accounts & Passport (KEX-DB-01)

> **D65 (2026-11-28, PO):** `aibainipwgqbluhnqepu` is the **only** database and is treated as **production**. There is no
> staging database. Everything below that says "staging" refers to this project. Consequences: merges that carry a
> migration apply it to production (§7); test accounts created during preview checks live in production and must be
> deleted afterwards; a separate free staging project can be added later if previews need a database of their own.

Ordered steps for an **authorized Supabase staging project** and a **Vercel preview** (never Production). Tracks
[GitHub issue #2](https://github.com/Ngamei/K-sExperience/issues/2). Every step lists its evidence; record results in
`docs/QA_REPORT.md` with the review commit and environment. Production promotion stays pending PO review.

## 0. Status (28 Nov 2026)

| Item | State |
| --- | --- |
| Staging project | **`aibainipwgqbluhnqepu`**: the PO's only project, designated staging (empty, no real users). Connect it to Vercel **Preview** only. Production stays in local mode until launch; then reuse this project after clearing test accounts and re-seeding, or create a second free project for production. |
| Migration 0011 (advisor hardening) | ⏳ written + tested locally (`npm run test:db`); apply to staging only with PO approval (Supabase connector `apply_migration`, or SQL editor). |
| Read-only re-check via Supabase connector (2026-11-28) | ✅ project ACTIVE_HEALTHY (Postgres 17, ap-northeast-1); parity 10/10 PASS; 23/23 public tables RLS on; 0 auth users, 0 roles; buckets dish-photos (public) + user-media. Advisors: 6 security warnings + performance notes → 0011. |
| Steps 1–3 | ✅ **Done by the PO's operator assistant in the Supabase SQL editor, from commit `8f429f1`** (reported; Claude Code has no access to the project and did not re-check it): migrations 0001–0010 once each, in order, no errors; pre-flight query all `true`; RLS on for all 23 public tables; `seed.sql` OK; parity **10/10 PASS** (138 · 0 · 170 · 170 · 121 · 37 · 61 · 126 · 1 · 0). The dashboard's risk warnings on 0001 and 0005–0007 were expected: 0001 enables RLS itself, and the "destructive" statements only drop empty tables or constraints/policies/triggers that are recreated straight away. The "main · PRODUCTION" badge is Supabase's default branch name, not this app's production. |
| Step 4 (Vercel Preview env) | ⏳ PO: `NEXT_PUBLIC_DATA_MODE=supabase`, `NEXT_PUBLIC_SUPABASE_URL=https://aibainipwgqbluhnqepu.supabase.co`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` = the **publishable** key (`sb_publishable_…`; supabase-js 2.119 supports it). Preview only. |
| Redirect URLs | ⏳ PO: Authentication → URL Configuration — add the preview domain's `/auth/callback/`, `/reset-password/` and `/admin/`. |
| Steps 4.1–5 (roles, access checks, issue #2 flows) | ⏳ Need the preview URL. Roles: the PO's own account gets `'admin'`; the separate editor test identity gets `'editor'` (both pass `is_editor()`; only the PO grants roles). |

## 1. Pre-flight (operator, before touching the database)

1. Confirm the project ref in the dashboard URL is the **staging** project. Stop if unsure.
2. Backup (skip on an empty project): `supabase db dump --db-url "$DB_URL" -f backups/staging-schema.sql` and `--data-only -f backups/staging-data.sql` on a trusted machine (`DB_URL` is a secret).
3. Check which migrations ran: SQL editor → `select to_regclass('public.offerings') is not null as has_0006, exists (select 1 from information_schema.columns where table_name='dishes' and column_name='eating') as has_0008, (select is_nullable from information_schema.columns where table_name='dishes' and column_name='spice_level') = 'YES' as has_0009, exists (select 1 from pg_constraint where conname = 'restaurants_coordinate_precision_check' and pg_get_constraintdef(oid) like '%building%') as has_0010;`

## 2. Migrations (in order, each one exactly once)

| Database state | Run |
| --- | --- |
| Empty (current `aibainipwgqbluhnqepu`) | `0001` → `0002` → … → `0008` → **`0009_unknown_spice.sql`** → **`0010_pin_precision.sql`** | → `0011_advisor_hardening.sql`
| Already at 0008 | **`0009_unknown_spice.sql`** then **`0010_pin_precision.sql`** |

Either paste each file into the SQL editor in order, or `supabase link --project-ref <staging-ref>` + `supabase db push` from a trusted machine. Evidence: no error per file; the pre-flight query (step 1.3) returns all `true`.

What they change: 0009 makes `dishes.spice_level` nullable (unknown ≠ 0; the 0–3 check stays). 0010 allows `coordinate_precision = 'building'`. Neither drops data. Both are safe to re-run (0009 only relaxes the column; 0010 drops the check `if exists` and re-adds it), but run them once and in order.

- **0013** `0013_staff_roles_memberships.sql` (KEX-SEC-02): staff roles researcher/reviewer, `is_staff()`, `is_admin()`, `user_memberships` + audit trigger. No data changes. After apply: a non-admin `insert into user_memberships` / `user_roles` is refused; `select is_editor()` is false for a Premium test identity.
- **0014** `0014_membership_quotas.sql` (D76): `membership_settings` (enforce_limits = false), `membership_limits` seed, `member_tier()`, `member_limit()`, quota trigger on `saved_experiences`. No data changes; enforcement stays off. After apply: `select enforce_limits from membership_settings` → false; 15 rows in `membership_limits`.
- **0015** `0015_venue_photos.sql` (D78): table `venue_photos` (public read, editors write, audited, https + credit + kind checks). The seed replaces its rows from `data/venue-photos.json`; parity checks the count.

- **0016** `0016_menu_unlocks.sql` (D82, D83, D88): `menu_unlocks` + `unlock_menu()` / `menu_unlock_usage()`, quota key `menu_views` → `menu_unlocks`, `membership_settings.default_tier` = `'plus'`, `member_tier()`, Founding Member (`founding_programme` enabled, cap 100, 90 days; `founding_claims`; `claim_founding_membership()`, `founding_places_left()`). After apply: as anon, `select founding_places_left()` → 100; direct insert into `menu_unlocks` refused.
- **0017** `0017_info_reports.sql` (D84): `info_reports` + private bucket `report-evidence`. After apply: as anon, inserting a `status='new'` report succeeds and select returns 0 rows; a non-staff update changes nothing.
- **0018** `0018_membership_lookup_caller_bound.sql` (D92, KEX-01): revokes EXECUTE on `member_tier(uuid)`, `member_limit(uuid, text)`, `member_stored_tier(uuid)` from `anon`/`authenticated`; adds `my_member_tier()` / `my_member_limit(text)` for the caller. No data changes. After apply: `select has_function_privilege('authenticated', 'member_tier(uuid)', 'execute')` is false, and `select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef and 'uuid'::regtype = any (p.proargtypes::regtype[]) and has_function_privilege('authenticated', p.oid, 'execute')` returns no rows.
- **0019** `0019_link_price_unit.sql` (D94): adds nullable `dish_restaurant_links.price_unit` + check (1–40 chars, only with a price). No data changes; the seed writes the column (all null today). After apply: `select count(*) from dish_restaurant_links where price_unit is not null` = 0 until research records units, and setting a unit on a link without a price fails with a check violation.
- **0020** `0020_partner_portal.sql` (D99): Partner Portal tables (`partner_access`, `partner_invitations`, `partner_invitation_requests`, `partner_drafts`, `partner_publications`, `partner_publication_history`, `partner_transfers`, `partner_disputes`, `partner_notifications`, `partner_settings`) and their SECURITY DEFINER functions; enables `pgcrypto` in `extensions` (already on in Supabase). No data changes. After apply: `select require_phone_verification from partner_settings` = false (leave off until an SMS provider is approved, PARTNER-02); `select count(*) from partner_access` = 0; as anon, `select * from partner_access` returns nothing. No new Auth redirect URL is needed: `/partner` sign-in returns through `/auth/callback/?next=/partner/…`.
- **0021** `0021_partner_request_details.sql` (D100): contact/business columns + `checks` on `partner_invitation_requests` (format checks: phone, email, MST `10` or `10-3` digits, http(s) link); replaces `request_partner_invitation(text, text)` with `(text, text, jsonb)` (name + phone required; re-sending updates the open request); staff-only `set_partner_request_checks(text, text[])`. Additive; requests made before 0021 keep null details and the owner is asked to add them.
- **0022** `0022_partner_listing_draft_time.sql` (D101): recreates `my_partner_listings()` with two extra columns (`draft_updated_at`, `draft_by_me`) for the Settings branch status. Read-only; same caller-bound access.
- **0023** `0023_partner_team.sql` (D102): owner-only `invite_partner_manager(text, text)` (returns the one-time token), members-only `partner_team(text)`, owner-only `remove_partner_manager(text, text)` and `revoke_partner_manager_invite(text)`; internal `partner_is_owner(text)` not executable by API roles; adds notification kind `manager-removed`. Additive.
- **0024** `0024_beauty_module.sql` (D103): registers `beauty` (coming-soon) in `experience_modules` and re-orders sort_order to match the registry (Shopping 5, Sport 6). Additive; the seed (`npm run db:seed-sql`) matches.
- **0025** `0025_partner_services_menu.sql` (D107/D108): replaces `partner_content_valid` (new keys `walk_in`, `zalo`; per-offer checks for `catalogue_id`, `variant`, `group`, `duration_min`, `price_type`, `price_max_vnd`, `addon_of`; up to 80 items) and `partner_page_missing` (nail rule `service_duration` / `booking_method`; `unknown_dish`; fixes the text[] append bug). Additive; existing drafts and publications stay valid.
- **0031** `0031_partner_test_businesses.sql` (D187): `partner_ensure_test_businesses()` inserts the 8 `sample-…` test businesses (+ experience tags) when the HCMC boundary exists; RLS policy "partners read their sample listing"; `create_partner_invitation` accepts `sample-…` ids. Check: `select count(*) from restaurants where id like 'sample-%' and is_sample` → 8; anon sees 0.
- **0034** `0034_partner_qa.sql` (D191): `partner_qa_ok(jsonb)`; replaces `partner_content_valid` (new key `qa`; size cap 64 KB). No data changes. Check: `select partner_content_valid('{"qa":[{"key":"parking","a":"Có."}]}')` → true; `select partner_content_valid('{"qa":[{"key":"parking","q":"Có chỗ gửi xe không?"}]}')` → false.
- **0035** `0035_booking_requests.sql` (D189): tables `booking_settings`, `bookings` (RLS: own / branch partners / staff read; no write policies), `partner_notifications` kinds + `booking-requested/-accepted/-cancelled`, read RPCs `booking_offer_settings` (anon), `my_bookings`, `partner_bookings`, `partner_booking_badges`, write RPCs `set_booking_settings`, `request_booking`, `respond_booking`, `accept_suggestion`, `cancel_booking`, `mark_attendance`; internal helpers revoked from API roles. Additive; no data change.
- **0037** `0037_book_on_ks.sql` (D198): replaces `partner_content_valid` (offer key `ks_booking`, boolean), `partner_page_missing` (ks_booking + weekly slots satisfies `offer_booking` for a trial/class) and `publish_partner_page` (inserts a `booking_settings` row in `request` mode for such offers when none exists). No data changes. Check: `select partner_page_missing('ufitu-pilates-thao-dien-3-38-quoc-huong', '{"offers":[{"kind":"class","title":"Mat","format":"Nhóm","slots":["sat-08:00"],"ks_booking":true}]}')` does not contain `offer_booking`. Rollback: re-run the function bodies from 0034 / 0030 / 0020.
- **0038** `0038_booking_prepay.sql` (D199): tables `partner_payout_accounts` (RLS: staff read only), `first_visit_offers`, `booking_admin_settings` (one row); widens `bookings`/`booking_settings` (payment modes, `awaiting_payment`, payment columns, first-visit index); re-defines the 0035 booking functions (keeps WS4's promotion calls) and adds `set_payout_account`, `payout_account`, `staff_verify_payout_account`, `staff_set_booking_admin`, `set_first_visit_offer`, `my_first_visit_offer`, `booking_payment`, `booking_customer_paid`, `mark_booking_paid`. Check after deploy: `select count(*) from partner_payout_accounts` as anon = 0; `booking_offer_settings('<a studio>')` has a `first_visit` key.
- **0042** `0042_payments_notify.sql` (D205): tables `payment_autoconfirm`, `payment_events`, `email_outbox` (all RLS: staff read only; no write policies); `user_profiles.email_notifications` (default true); notification kind `booking-auto-paid`; triggers `partner_notifications_email`, `bookings_email`; functions `payment_autoconfirm_settings`, `new_payment_webhook_key`, `set_payment_autoconfirm` (authenticated), `booking_auto_confirm`, `email_outbox_claim`, `email_outbox_done` (**service_role only**). After applying: deploy the Edge Functions `payment-webhook` and `notify-email` with `--no-verify-jwt`, set the e-mail secrets and the Database Webhook (`docs/PAYMENTS_NOTIFY.md` §2). Check: `select has_function_privilege('authenticated','booking_auto_confirm(text,text,text,text,integer,text,jsonb)','execute')` → false. Rollback: turn every studio's auto-confirm off (`update payment_autoconfirm set enabled = false`) and delete the Database Webhook; the tables can stay.
- **0039** `0039_booking_instant.sql` (D197): `booking_settings.mode` adds 'instant', column `hold_min` (default 15); `bookings` status adds 'held', column `instant`; notification kind `booking-instant`; re-defines `booking_expire`, `booking_taken`, `set_booking_settings`, `booking_offer_settings`, `request_booking`, `cancel_booking`, `booking_confirm_paid`, `booking_customer_paid`, `booking_payment`, `partner_booking_badges`, `set_payout_account` from 0038 (promotion seam kept). Check after deploy: `booking_offer_settings('<a studio>')->'offers'->0 ? 'hold_min'`.
- **0041** `0041_promotion_presets.sql` (D204; needs **0040** from PR #80 applied first — `supabase db push` refuses out-of-order versions): `promotion_settings` column `default_daily_cap` (null), re-defines `staff_save_promotion_settings` (saves it); sets `booking_admin_settings.max_first_visit_discount_pct` = 90 where null; adds `partner_offer_books_on_ks(jsonb)` and re-defines `partner_page_missing` (package rule). Check: `select max_first_visit_discount_pct from booking_admin_settings` → 90; `select default_daily_cap from promotion_settings` → null until an admin sets it.
- **0030** `0030_partner_pilates.sql` (D184): `partner_text_list_ok` helper; replaces `partner_content_valid` (new keys `studio`, `photos`, `videos`; per-offer `format`, `max_people`, `equipment`, `slots`, `by_appointment`, `sessions`, `valid_months`, `covers`, `photo`) and `partner_page_missing` (Pilates: `offer_format`, packages need no schedule; everyone: `foreign_photo`); creates the public `partner-media` bucket (5 MB, jpeg/png/webp) and its storage policies (public read; insert/update/delete only by the branch's partners or staff, folder = branch id). Check: `select id, public from storage.buckets where id = 'partner-media'` → one row, `true`.
- **0026** `0026_partner_new_business.sql` (D117): table `partner_business_submissions` (RLS: requester or staff read; audited), `submit_partner_business(jsonb)` / `cancel_partner_business(text)` for contact-verified accounts, staff-only `set_partner_business_checks`, `link_partner_business` (creates the owner invite via `create_partner_invitation`) and `decline_partner_business`; internal `partner_norm` / `partner_possible_duplicates` (not executable by API roles); two new notification kinds. Additive.

## 3. Seed + parity

1. Run `supabase/seed.sql` (idempotent — the local test runs it twice).
2. Generate the parity SQL from the review commit: `node scripts/ts.mjs scripts/print-seed-parity-sql.ts > parity.sql`. It is **read-only** (selects only).
3. Paste `parity.sql` into the SQL editor. Every row must read `PARITY PASS …`.

Expected at review commit (from canonical JSON): dishes 138 · unknown-spice dishes 0 · establishments 170 · experience tags 170 · Food links 121 · module items 37 · module offerings 61 · street pins 126 · building pins 1 · sample establishments 0.

## 4. Security checks (anon key only — what any browser can do)

1. Roles: `insert into user_roles (user_id, role) select id, 'editor' from auth.users where email = '<staging editor test identity>';` (operator, after that identity signed up once).
2. In a preview browser **signed out**: `/admin/` shows only the editor sign-in, no tools (`admin-locked`, state guest).
3. Signed in as a **non-editor test identity**: `/admin/` says "not an editor — no access", no tools.
4. Signed in as the **editor test identity**: tools appear, the save button reads "Save to database"; edit one test dish field, confirm it in Admin → Audit, then revert.
5. Bypass check (non-editor, UI skipped): call the REST API directly with the anon key and the non-editor's access token (from the preview's local storage): `fetch('<SUPABASE_URL>/rest/v1/dishes?id=eq.mi-quang', {method:'PATCH', headers:{apikey:'<anon>', Authorization:'Bearer <non-editor access token>', 'Content-Type':'application/json', Prefer:'return=representation'}, body: JSON.stringify({name_en:'x'})})` must return `[]` (RLS filters the row) and the dish must be unchanged. The same is proven locally for every curated table in `tests/db/rls.sql` (KEX-SEC-01 block).

## 5. Accounts & Passport (issue #2), on the preview with staging test identities

| # | Flow | Pass when |
| --- | --- | --- |
| A1 | Browse/search as guest; open Passport | Sign-in prompt shown; after sign-in you return to the requested Passport |
| A2 | Sign-up → confirmation email → sign-in → sign-out → password reset | Each completes; redirect URLs (`/auth/callback/`, `/reset-password/`) are allow-listed for the preview domain |
| A3 | Google sign-in | Only if in launch scope; separate test |
| A4 | Save a dish, record a Passport action; open a second isolated browser context | Both visible after sign-in in the second context |
| A5 | Second test account | Cannot read or modify the first account's rows (also `tests/db/rls.sql` 3c) |
| A6 | Guest saves + Passport progress, then sign in; sign in again on another device | Migrated once, no duplicate actions (earliest date kept) |

Record: review commit, preview URL, staging project ref, pass/fail per row, any configuration blocker.

## 6. Rollback

- Bad migration: restore `backups/staging-*.sql` (or, on staging, recreate the project and re-run steps 2–3).
- Bad seed: re-run `supabase/seed.sql` from the last good commit.
- App: remove the `NEXT_PUBLIC_*` Supabase values from the Preview environment — the app returns to local mode and `/admin/` fails closed ("Admin is not available on this deployment").

## Local evidence (no hosted access needed)

`npm run test:db` applies `0001`–`0010` in order to a fresh PostgreSQL 16 + PostGIS database, runs the seed twice, checks the columns the app reads as `anon`, runs the seed parity SQL above (10/10 PASS) and the RLS suite (53/53 PASS, incl. KEX-SEC-01: anon and signed-in non-editor writes to dishes, restaurants, links, offerings, items, tags, origins, `user_roles` and `content_audit` are all refused; the editor's write succeeds and is audited). The account flows run end-to-end against a mock Supabase in `npm run test:e2e-auth`.

## 7. Automatic migrations (GitHub Actions) — production database

Migrations live in `supabase/migrations/` and travel with the branch. `.github/workflows/supabase-deploy.yml`:

1. **Every push or pull request that touches the database** (migrations, seed, data, DB tests): runs `npm run test:db` on GitHub — all migrations and the seed on a fresh PostgreSQL + PostGIS, seed parity and the RLS/security suite. A broken migration fails here, before it can be merged.
2. **After a merge to the production branch:** applies pending migrations to the **production database** (`aibainipwgqbluhnqepu`) with `scripts/db-deploy.sh` (`supabase db push`), re-runs the idempotent seed and the parity check. Each migration runs once; history lives in `supabase_migrations.schema_migrations`.
3. **First run only:** because 0001–0010 were applied by hand, the script records exactly those as applied (`supabase migration repair`) when the schema exists but the history is empty, then applies only newer ones (0011 onwards).

**One-time setup (PO, GitHub → Settings → Environments → New environment `production` → Add secret):** `SUPABASE_DB_URL` = Supabase → Connect → **Session pooler** connection string, with the database password filled in. It is a secret: never commit it or paste it in chat. Until it exists the deploy job fails with a clear message; the test job still runs.

**Rules:** write a new numbered migration (`0012_….sql`) for every change — never edit one that has been applied. Migrations must be additive or safe to run on live data. The merge is the approval. For a second check, add **Required reviewers** to the `production` environment: each apply then waits for a click in GitHub.

