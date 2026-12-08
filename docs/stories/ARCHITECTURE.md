# Capability architecture: three layers

This is a **logical** map for organising requirements, tests and future design. It is **not** a plan to split the
app into services or to refactor. K’s stays one Next.js app plus one Supabase database. A module here is a part of the
code and the database that has one clear job.

```
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│ 3 · EXPERIENCE PROFILES   Pilates · Nail salon · Restaurant · Pickleball · Spa · Café · …        │
│     catalogue entities · what “complete” means · booking model · resources · industry rules     │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│ 2 · SHARED BUSINESS CAPABILITIES (partner side + customer side)                                 │
│     SB-ONB onboarding · SB-DSP disputes · SB-KYB K’s Partner · SB-PUB publishing · SB-TEAM team │
│     SB-BOOK booking · SB-PAY payments · SB-PRO promotion · SB-QA Q&A · SB-LOY Passport/K Points │
│     CX-* customer journeys: discovery, Nearby, Inspo, Passport, personalisation, languages      │
├───────────────────────────────────────────────────────────────────────────────────────────────┤
│ 1 · PLATFORM FOUNDATION                                                                        │
│     identity · access & roles · audit & privacy · notifications · payment rails · media · geo  │
│     i18n · catalogue & data integrity · search · experience registry · admin console · sync    │
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Rules between layers:**
1. A profile may only **configure** a shared capability: it names its entities, its completeness check and whether it is bookable. It never copies a flow.
2. A shared capability never names a specific experience in its rules. “Pilates” appears only in `BR-PIL-*` and `experiences/pilates.md`.
3. Platform modules know nothing about businesses or bookings. They provide identity, permissions, messages, money rails, files, places and languages.

## Candidate modules, checked against the code (`main` @ `76f1095`)

**Status:**
- **exists:** a real module with code and tests.
- **partial:** code exists, but it is spread out or incomplete.
- **missing:** needed by stories or rules, not in the code.

### Layer 1 · Platform foundation

| ID | Module | Code today | Status | Notes |
| --- | --- | --- | --- | --- |
| PF-ID | Identity and sign-in (email, Google, Facebook, phone) | `src/lib/auth/`, `src/lib/supabase/` · `docs/AUTH_SETUP.md` | exists | Owner phone verification by code is future (BR-ACC-08). |
| PF-SEC | Access control, roles, audit, privacy | RLS + RPCs in `supabase/migrations/`, `src/lib/membership/` (staff roles kept separate from tiers, KEX-SEC-02), `src/lib/privacy.ts`, `tests/db/rls.sql` | exists | Stories in [platform/access-audit-privacy.md](platform/access-audit-privacy.md). |
| PF-NOT | Notifications (in-app, e-mail; Zalo / WhatsApp future); stories in SB-NOT | in-app notices; booking e-mails via an Edge Function + Resend (D205) | partial | E-mail is built but not switched on (OD-05). No shared notification centre or preference model beyond the booking e-mail opt-out. |
| PF-PAYR | Payment rails (VietQR generation, bank list, SePay webhook) | `src/lib/payments/`, `src/lib/booking/payment.ts` | exists | Rails only. The business rules are in SB-PAY. |
| PF-MED | Media (partner photos, dish and venue photos, video links) | `src/lib/media/videos.ts`, `src/lib/partner/photos.ts`, dish / venue photo scripts, `partner-media` bucket | exists | |
| PF-GEO | Geography, boundary, places, maps | `src/lib/geo/`, `src/lib/places/`, `data/hcmc-boundary.geojson` | exists | Enforces BR-PLAT-03. |
| PF-I18N | Languages (Vietnamese and English today) | `src/lib/i18n/` | exists | Korean, Japanese and Chinese are in the plan, not built. |
| PF-DATA | Catalogue, import, validation, data integrity | `src/lib/data/`, `scripts/import-*.ts`, `tests/integration/` | exists | Enforces BR-PLAT-02. |
| PF-SRCH | Search | `src/lib/search/` | exists | |
| PF-EXP | Experience registry (themes, categories, feature flags) | `src/experiences/registry.ts`, engine | exists | The code anchor for Layer 3. |
| PF-ADM | Admin console | `src/lib/admin/`, `/admin` | exists | |
| PF-SYNC | Device store and account sync queue | `src/lib/store/`, `src/lib/passport/sync-queue.ts` | exists | |
| PF-SCHED | Scheduling (offerings, schedules, sessions, resources, exceptions) | only weekly `slots` inside page JSON + `src/lib/booking/slots.ts` | **missing** | The biggest gap. See [technical/SCHEDULING_DATA_MODEL.md](technical/SCHEDULING_DATA_MODEL.md). |

### Layer 2 · Shared business capabilities

| ID | Module | Stories | Status |
| --- | --- | --- | --- |
| SB-ONB | Partner onboarding and ownership transfer | US-1.1–1.6, US-4.9 | exists |
| SB-DSP | Ownership disputes | US-5.1–5.5 | exists |
| SB-KYB | K’s Partner verification and plans | US-3.1–3.9, US-4.7 | proposed (OD-01, OD-02) |
| SB-PUB | Business page publishing and editing | Flows 2, 4, 6 (21 stories) | exists |
| SB-TEAM | Team and manager access | US-7.1–7.6 | exists |
| SB-BOOK | Booking | US-9.1–9.6, 9.9–9.11 | exists (Pilates only) |
| SB-PAY | Booking payments | US-9.7, 9.8 | exists; auto-confirm not switched on |
| SB-PRO | Promotion and sponsored placement | US-9.13, 9.14 | exists; hidden until OD-04 |
| SB-QA | Business Q&A | US-9.15 | exists |
| SB-NOT | Notifications to partners and customers (on PF-NOT) | NOTIF-01–06 ([capabilities/notifications.md](capabilities/notifications.md), D210) | in-app exists; e-mail built, not switched on (OD-05); settings page and Zalo proposed |
| SB-LOY | Passport stamps and K Points | US-9.16 (+ stamps from US-9.11) | Passport exists; K Points proposed (OD-03) |
| SB-MEM | Customer membership plans and limits | none yet | partial: plans and limits exist, limits are not enforced (`access-membership` tests) |
| SB-RPT | Customer information reports (“report wrong info”) | none yet | exists (`e2e-auth/info-reports.spec.ts`) |
| CX-* | Customer journeys | none yet | being written by ChatGPT. See [customer/README.md](customer/README.md). |

### Layer 3 · Experience profiles

See [experiences/README.md](experiences/README.md).

## Validation of ChatGPT’s 21 logical modules

ChatGPT proposed 21 logical modules across Layers 1 and 2. The list is **not in the repository**, so it has not been
checked yet (OD-18, DISC-09). When it is added, each module gets one row:
- **matches:** gives the existing ID above;
- **split / merge:** explains why;
- **new:** says what code or story needs it;
- **not needed now:** gives the reason.

The table above (13 platform + 13 shared, 26 in all) is Claude’s independent list, so the two can be compared.
