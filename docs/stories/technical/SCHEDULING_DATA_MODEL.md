# Technical design: scheduling and booking data model

**Status:** proposal for PO review (OD-11). **Nothing here is executed:** no migration, no code change.
**Author:** Claude Code · 08/12/2026 · checked against `main` @ `76f1095` (migrations up to 0044).
**Scope:** separate the class or service definition, recurring schedules, individual sessions, resources, bookings and
exceptions. Assess migration risk and backward compatibility, and whether the model fits Pilates, nail salons,
restaurants and pickleball.

---

## 1 · What is built today

| Concept | How it is stored today | Where |
| --- | --- | --- |
| Offer (class, trial, package, service, dish) | An element of the `offers` JSON array inside the page content. It has no ID; its position in the array changes when the owner reorders. | `partner_publications.content.offers[]` (drafts: the draft row’s content) · `PartnerOfferSchema` |
| Offer identity for booking | `offer_key` = first 12 hex characters of `sha256(lower(trim(title)))`. | `booking_offer_key()`, migration 0035 |
| Recurring schedule | `slots: ["tue-18:00", …]` on the offer; “by appointment” is a flag. | content JSON · `SLOT_RE` |
| Session (one date and time) | **Not stored.** Worked out from the weekly slots plus the HCMC time zone. A booking is valid when its start falls on one of the weekly slots. | `booking_slot_of()`, `src/lib/booking/slots.ts` |
| Capacity | `booking_settings.spots` per `(establishment, offer_key)`. Places left = spots minus open bookings with the same `offer_key` + `slot_start`. | migrations 0035, 0039 |
| Booking | `bookings` row: `offer_key`, `offer_title` (snapshot), `offer_kind`, `slot_start`, `slot_end` (= start + `duration_min`, default 60), status, payment fields. | 0035, 0038, 0039 |
| Booking settings | per `(establishment, offer_key)`: mode, spots, free cancellation, reply time, cut-off, payment mode, deposit, payment window, hold. | 0035 → 0039 |
| First-visit offer | per `(establishment, offer_key)`. | 0038 |
| Promotion target | `promotion_campaigns.offer_key`, which holds the offer **title** (not the hash). | 0036 · `src/lib/promotion/presets.ts` |
| Resources (instructors, reformers, technicians, courts, tables) | **None.** | — |
| Exceptions (holiday, one cancelled class, capacity change for one date) | **None.** | — |
| Packages and credits | Package is a listed offer only, sold at the studio (D204). | — |

### Problems this causes

1. **Renaming a class breaks booking (DISC-04).** All of these are keyed by the title:
   - `booking_settings`, so mode, places, payment and deposit silently fall back to defaults or “off”;
   - `first_visit_offers`;
   - the promotion campaign target;
   - the link from past and future bookings to the class.

   Bookings keep `offer_title` as a snapshot, so history stays readable, but upcoming bookings no longer count against the renamed class’s capacity.
2. **No single-session control (DISC-05).** A studio cannot:
   - cancel Tuesday 18:00 on one date;
   - close for Tết;
   - change capacity for one session;
   - move one session.

   The only lever is editing the weekly slots, which affects every week.
3. **What happens to existing bookings is unclear** when the owner removes a weekly slot or changes a class’s duration. This needs a characterisation test before any change (Phase 0).
4. **Capacity can only be places per class.** Appointment businesses (nails: a technician’s time) and court businesses (pickleball: courts × hours) cannot be booked at all with this model.
5. **Packages cannot be tracked** (OD-07): there is no customer package and no credit ledger.

---

## 2 · Target model

The first design rule: **the page content stays the owner-facing source of truth for what is shown.** The new tables
hold only what booking needs: stable identity, time, capacity and resources. This keeps the D99/D101 editor (draft →
preview → publish) unchanged.

```
establishment ─┬─< offering ─┬─< schedule_rule          (recurring: weekday + time, valid from/to)
               │             ├─< schedule_exception     (one date: cancel · move · capacity · closed)
               │             ├─< offering_resource_need (needs 1 staff · 1 court · n reformers)
               │             └─< session ─< booking     (session = one dated occurrence; created lazily)
               ├─< resource                             (staff · room · court · table · equipment, with capacity)
               └─< resource_availability                (working hours / blocks per resource)
customer ─< customer_package ─< credit_ledger           (only if OD-07 approves package tracking)
```

| Table | Purpose | Key fields |
| --- | --- | --- |
| `offering` | A stable identity for each bookable thing on a page. | `id uuid` (also written into the offer JSON as `offer_id`), `establishment_id`, `kind`, `title` (copied on publish), `duration_min`, `capacity_model` (`places` / `resource_time` / `party_window` / `none`), `archived_at` |
| `schedule_rule` | A recurring time. Replaces the `slots` strings for booking (the strings stay for display during the transition). | `offering_id`, `weekday`, `start_time`, `valid_from`, `valid_to`, `capacity` (null = the offering default) |
| `schedule_exception` | A change to one date. | `offering_id` **or** `establishment_id` (whole-business closure), `on_date`, `kind` (`cancel` / `move` / `capacity` / `closed`), `new_start`, `new_capacity`, `note`, `created_by` |
| `session` | One dated occurrence. Created **lazily**: the first time a booking or an exception touches that date, from the rule. A session that nothing touches is never written. | `id`, `offering_id`, `starts_at`, `ends_at`, `capacity`, `status` (`scheduled` / `cancelled`), `resource_id` (optional, e.g. instructor) |
| `resource` | What limits capacity, besides places. | `id`, `establishment_id`, `type` (`staff` / `room` / `court` / `table` / `equipment`), `name`, `units` (e.g. 6 reformers), `active` |
| `resource_availability` | When a resource can work. | `resource_id`, `weekday`, `from`, `to`, plus date blocks |
| `offering_resource_need` | What one booking uses. | `offering_id`, `resource_type`, `units` |
| `booking` (existing) | Gains `offering_id`, `session_id` (places model) or `resource_id` (resource-time model). Keeps `offer_key` and `offer_title` as history. | additive columns only |
| `customer_package`, `credit_ledger` | Package credits, validity, use, refund, expiry. | **Only after OD-07.** |

**Why sessions are created lazily, not generated ahead:**
- The project avoids scheduled jobs (expiry is already computed on read, “no cron”).
- Generating weeks of empty sessions for every class would add rows nobody uses and would need regenerating on every schedule edit.

The capacity check locks the session row (or the rule plus date until the row exists). This replaces today’s lock on
`(offer_key, slot_start)`.

---

## 3 · Does it fit every experience?

| | Pilates | Nail salon | Restaurant | Pickleball |
| --- | --- | --- | --- | --- |
| Bookable thing | trial / class | service (+ add-ons) | table / party (not planned) | court time, coaching |
| Capacity model | `places`: N people per session | `resource_time`: a technician for the service duration | `party_window`: covers per time window, or `resource_time` on tables | `resource_time`: a court for 60 / 90 min |
| Recurring schedule | yes: weekly rules | no: open within the staff’s working hours | opening hours | opening hours + slot grid |
| Sessions | yes | no (an appointment is the booking itself) | no | no (a court slot is the booking itself) |
| Resources | optional: instructors, reformers, rooms | **required:** staff (chairs optional) | tables | **required:** courts |
| Exceptions | cancel or move one class, holiday | staff day off, salon closed | closed days | court maintenance, tournament |
| Packages | yes (OD-07) | possible (combos are offers today) | no | possible (10-hour pass) |
| Fit | full | needs Phase 4 | not needed now | needs Phase 4 |

One model covers all four. Two booking engines sit on it:
- `places`: what is built, moved onto sessions.
- `resource_time`: new, for nails and pickleball.

Restaurants need neither today. The model leaves room for them without building anything.

---

## 4 · Migration plan: phased, additive, each phase approved separately

| Phase | What | Schema change | Customer-visible change | Rollback | Size |
| --- | --- | --- | --- | --- | --- |
| **0** | Characterisation tests of today’s behaviour: rename a class, remove a slot, change duration, with bookings on them. Document the results. | none | none | — | S |
| **1** | **Stable offer IDs.** The editor writes `offer_id` (uuid) into each offer and keeps it on reorder, edit and duplicate. Add an `offering` table filled on publish. Add `offering_id` to `booking_settings`, `first_visit_offers`, `promotion_campaigns` and `bookings`. Backfill from the title hash (settings, first-visit, bookings) and the title (campaigns). Old `offer_key` paths stay and read either. | additive columns + 1 table | none (renaming a class now keeps its settings) | drop the new columns; old keys still work | M |
| **2** | **Exceptions.** `schedule_exception`, plus the owner UI “cancel this date / closed”. The week grid and booking checks honour it. Bookings on a cancelled date move to `cancelled_by_studio` and the customer is told. | 1 table + 1 status | studios can cancel one date | ignore the table | M, **needs OD-10 rules** (refund, notice) |
| **3** | **Sessions (lazy).** `schedule_rule` + `session`. `bookings.session_id`. Capacity check on the session. `slots` strings still shown and kept in sync. | 2 tables + column | per-session capacity; moving one session | read rules from `slots` again | L |
| **4** | **Resources and the appointment engine** (nails, pickleball). `resource`, `resource_availability`, `offering_resource_need`; a booking blocks a resource for its duration. | 3 tables | nail and court booking | feature flag off | L, **per experience, own PO approval** |
| **5** | **Packages and credits.** | 2 tables | buy and use packages | feature flag off | L, **needs OD-07 + a payment decision** |

Recommended order: **0 → 1 now** (it fixes a real data-loss risk and changes nothing for customers), then 2, 3, 4, 5 as the PO approves.

---

## 5 · Risks and backward compatibility

| Risk | Where | Mitigation |
| --- | --- | --- |
| Backfill ambiguity: a class renamed since a booking was made has no matching offer. | Phase 1 | Leave `offering_id` null on those bookings. History still reads from `offer_title`. Report the count in the migration output. |
| Two offers with the same title on one page share one `offer_key` today. | Phase 1 | Detect during backfill. Give each its own `offer_id`. Settings attach to the first and the owner is told. |
| Old app versions (service-worker cache, PWA) still call today’s RPCs during a deploy. | all | Keep the old RPC signatures for at least one release. New parameters are optional. Never drop `offer_key` in the same release. |
| Drafts vs publications: an `offer_id` must survive draft → publish and branch drafts (D101). | Phase 1 | The ID is written by the editor and validated by `partner_content_valid`. Publishing copies it. Tests cover reorder, duplicate and delete. |
| Concurrency: the overbooking lock moves from `(offer_key, slot_start)` to the session. | Phase 3 | Keep the same `select … for update` pattern. Run the instant-booking e2e (D197) and a parallel-booking DB test (`npm run test:db`). |
| Promotion targets hold titles today. | Phase 1 | Migrate `promotion_campaigns.offer_key` to `offering_id`. The preset code (`presets.ts`) uses the ID. |
| Sample content (migration 0044) and e2e mocks (`e2e-auth/mock-supabase.mjs`) assume `offer_key`. | Phases 1, 3 | Update together with the migration. The e2e suites are the safety net. |
| SePay auto-confirm and e-mails match by booking code and amount, and use `offer_title`. | — | Unaffected. |
| Deploy guard: merges to `main` apply migrations (D65, D112). | all | Each phase is its own PR with `db:pull` first, `npm run qa`, and a staging run (`docs/STAGING_RUNBOOK.md`). |
| Time zone | all | HCMC only (UTC+7, no DST) stays the rule. Sessions are stored as `timestamptz`. |

---

## 6 · Decision needed (OD-11)

1. Approve **Phase 0 + Phase 1** (stable offer IDs). No customer-visible change; it removes the rename data-loss risk.
2. Confirm the **lazy-session** approach, instead of generating sessions ahead.
3. Confirm the **order** of Phases 2–5, and which experience gets resource-time booking first: nails or pickleball.
4. ChatGPT to write the business rules Phases 2 and 5 need (OD-10, OD-07) before those phases are built.
