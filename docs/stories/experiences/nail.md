# EXP-NAIL · Nail salon profile

**Layer:** experience profile · **Experience:** `beauty` (business type `nail-salon`; Nail & beauty pilot live, D109) · **Flows:** shared Flows 1–7 · **Decisions:** D103, D106, D107, D109, D195 · **Code:** `src/lib/partner/content.ts` (`pageMissing` → `base.nail`), `NAIL_GROUPS`, `priceText()` · **Canvas:** Nail salon page, N0–N19

The nail salon uses the shared stories. Canvas NS-x.y stories are aliases, listed in [aliases.md](aliases.md).

**Status key:**
- ✅ built (code or decision checked);
- ⬜ not built;
- 📝 only proposed in mockup text, not approved.

## Catalogue entities

| Entity | Fields | Status | Source |
| --- | --- | --- | --- |
| Service (`kind: service`) | title, group (Tay · Chân · Đắp & nối móng · Vẽ móng · Combo, or the owner’s own), duration in minutes, price type (fixed / from / range / per nail; or no price published), price, maximum price, note, photo | ✅ | D107 · `PartnerOfferSchema` |
| Add-on | a service with `addon_of` = its main service | ✅ | D107 |
| How to book | walk-in, phone, Zalo number or zalo.me link, booking link | ✅ | D107 |
| Link to K’s beauty catalogue (8 services, D109) | — | ⬜ (OD-14) | canvas N3 |
| Salon facts (e.g. pedicure chairs, hygiene) | — | ⬜ (OD-14) | canvas N2, N12 |
| Work photos | up to 6 photos (D195). The “own work, rights and customer consent” rule is 📝. | ✅ photos · 📝 rule | D195 · N2 |
| First-visit offer | — | ⬜ not in D107 (OD-13) | canvas N5 |

## Publication requirements

Address and hours (BR-PUB-03), plus:
- at least one main service with a duration (BR-NAIL-01);
- a way to book (BR-NAIL-02, walk-in counts);
- a price range must go up (BR-NAIL-03).

All checked in `pageMissing()` and the schema. Testing the booking link when publishing (canvas N6) is 📝 and **not in the code**.

## Booking model

- **Today:** contact-to-book only (walk-in, phone, Zalo, link). Booking on K’s (Flow 9) is **not** available for nail salons: `booksOnKs()` and `booking_published_offer()` accept only trials and classes.
- **Would need:** appointment booking, where the service duration plus add-ons block one technician. See the scheduling design, capacity model `resource_time`.

## Resource constraints

None modelled. The canvas dropped “schedule, instructor, capacity” for salons (N0, N3). The only resource fact is an owner-stated number of pedicure chairs in salon facts (⬜).

## Industry rules

| Rule | Status | Source |
| --- | --- | --- |
| BR-NAIL-01 … 03 | ✅ approved | D107 |
| Dispute evidence names the household business certificate (giấy CN đăng ký hộ kinh doanh) and “admin of the salon’s social page” | 📝. Evidence is free text plus files, so these are accepted already; the hint text names only MST, licence and domain e-mail (OD-20). | Nail-Flow-5 step 2 · `partner-dict.ts` |
| K’s Partner hint for household businesses: MST and bank account may be in the owner’s own name | 📝 (Flow 3 not built, OD-01) | Nail-Flow-3 step 3 |
| Hygiene facts (tool sterilisation, single-use files, footbath liner) shown as “Tiệm cho biết · K’s chưa kiểm tra” (the salon says so; K’s has not checked) | 📝 / ⬜ | N2, N7 |
| No health or “an toàn tuyệt đối” (“completely safe”) claims in service descriptions | 📝 | N4 |

## Differences from the shared stories (from the alias table)

- **US-1.6:** the type at step 12 is “Tiệm nail”. Whether D117 covers salons is open (OD-12); the code path is the same for every type.
- **US-2.2 / US-6.3:** the editor sections are salon info, how to book, and services (durations, add-ons). Offer, facts and photos-for-work are ⬜.
- **US-2.5 / US-4.3 / US-6.6:** completeness = the rules above.
- **US-2.7:** the public page shows services by group with duration and price, “Chưa công bố giá” (no price published), “Giá do tiệm công bố · cập nhật [date]” (price set by the salon, with the update date), and a walk-in label (✅ N7). There is no separate service sheet (N8 ⬜).
- **US-4.8:** work photos copied from another salon or the internet are removed through the Admin removal path (📝 N2 text; the removal itself is ✅ D206).
- **US-5.1:** evidence list, see the industry rules above.
