# EXP-PKB · Pickleball profile (stub)

**Layer:** experience profile · **Experience:** `sport` (business type `pickleball`, venue kinds `pickleball-courts`, `sports-club`) · **Decisions:** D107 (service businesses include pickleball) · **Code:** `DEFAULT_OFFER.pickleball = "service"` in `src/lib/partner/business-type.ts`

## Catalogue entities

- **Today:** services (court hire, coaching…) with duration and price, the same menu as nail salons (D107).
- **Proposed:** courts as resources.

## Publication requirements

Shared rules only (address and hours). Pickleball is a `sport` venue, so the trial / class / package checks apply to
those offer kinds. Its default offer kind is `service`, which has no extra check.

## Booking model

- **Today:** not bookable on K’s.
- **Would need:** court-time booking. A customer books a **resource** (court 1–4) for a slot length (60 or 90 min) inside opening hours. That is neither a class with places (Pilates) nor a staff appointment (nails). This is the main test case for the scheduling design.

## Resource constraints

Courts. Possibly coaches. Not modelled.

## Industry rules

None decided. Open questions belong in OD-11 (scheduling model) before any pickleball booking story is written.
