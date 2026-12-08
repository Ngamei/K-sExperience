# EXP-REST · Restaurant profile

**Layer:** experience profile · **Experience:** `food` (business type `restaurant`; cafés and bars are close cousins with drink menus) · **Flows:** shared Flows 1–7 · **Decisions:** D24, D106, D108, D195 · **Code:** `src/lib/partner/content.ts`, dish-catalogue link (F1), public page (F2) · **Canvas:** Restaurant page, R0, F1, F2, R-T1–R-T5

The restaurant uses the shared stories. Canvas RS-x.y stories are aliases, listed in [aliases.md](aliases.md).

**Status key:**
- ✅ built;
- ⬜ not built;
- 📝 only proposed in mockup text.

## Catalogue entities

| Entity | Fields | Status | Source |
| --- | --- | --- | --- |
| Dish (`kind: dish`) | title, price + unit (optional), note, photo, link to K’s dish catalogue (`catalogue_id`, choosing the regional variant), the shop’s own variant (e.g. Tái, Chín), or an own dish (no catalogue page is created) | ✅ | D108 · `PartnerOfferSchema` |
| Drink (`kind: drink`) | title, price, unit (cafés, bars) | ✅ | D106 |
| Several portions or prices per dish line | — | ⬜ (OD-16) | F1 |
| Menu-board photo upload | — | ⬜ | F1 |
| Photos | up to 6 | ✅ | D195 |

K’s keeps editing a dish’s origin, region and story. The owner sets which dishes, variants, prices and availability (R0).

## Publication requirements

Address and opening hours only (BR-REST-01, `pageMissing()`). The menu, prices and reservation link are optional.
A “fields to correct” screen for restaurants is ⬜ (OD-15).

## Booking model

- **Today:** none in the app; an optional external reservation link only. Booking on K’s (Flow 9) is not available: trials and classes only.
- **Not planned in any decision.** If ever wanted: capacity model `party_window` or `resource_time` on tables (scheduling design).

## Resource constraints

None modelled. Restaurants often have several branches (one draft per branch, D101).

## Industry rules

| Rule | Status | Source |
| --- | --- | --- |
| BR-REST-01, BR-REST-02 | ✅ approved | `pageMissing()` · D108 |
| Regional variants are separate dishes, never merged | ✅ approved | AGENTS.md rule 6 |
| A dish published by the restaurant is never “verified available” without menu evidence and a last-verified date | ✅ approved | AGENTS.md rule 5 · D24 · R0 |
| Dispute evidence names business / household registration and the food safety certificate (giấy chứng nhận ATTP) | 📝. Accepted already as free text plus files; not named in the hint (OD-20). | Rest-Flow-5 step 2 · `partner-dict.ts` |

## Differences from the shared stories (from the alias table)

- **US-1.6:** the type at step 12 is “Nhà hàng / quán ăn”. D117 coverage is open (OD-12).
- **US-2.2 / US-6.3:** editor sections are business info, hours, Thực đơn (menu) and photos. Website and an optional reservation link are in business info.
- **US-2.5 / US-4.3 / US-6.6:** completeness is address + hours only.
- **US-2.7:** the public page shows the menu with variants and price per unit, plus a “Xem món trong Danh mục” (see this dish in the catalogue) link (✅ F2, D108).
- **US-5.1:** evidence list, see the industry rules above.
