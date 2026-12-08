# Customer journeys (CX) · requirements area

**Owner:** ChatGPT writes the customer-journey requirements. Claude checks feasibility and links the tests. The PO approves.
**Status:** empty on purpose. No customer stories exist yet. The 73 existing stories are almost all partner-side.

Story IDs: `CX-<AREA>-nn` (e.g. `CX-NEAR-03`). Use the same story format as the rest of `docs/stories/` (see
[../README.md](../README.md#story-format)), so `npm run stories:coverage` picks them up. Put each area in its own file
here: `explore.md`, `nearby.md`, `inspo.md`, `passport.md`, `discovery.md`, `personalisation.md`, `languages.md`.

## What already exists in the app (so stories describe real behaviour)

| Area | Built today | Where | Existing tests to link |
| --- | --- | --- | --- |
| Explore / culinary map | Map of Vietnam by region and province, dish discovery | `/`, `/discover` (D17) | `e2e/map.spec.ts`, `e2e/catalogue.spec.ts`, `e2e/countries.spec.ts` |
| Nearby | Places near me, filters, labelled ads (D190, D203) | `/nearby` | `tests/unit/nearby.test.ts`, `e2e-auth/promotion.spec.ts` |
| Inspo | Rimless video feed (D179 look) | `/inspo` | `e2e/videos.spec.ts`, `tests/unit/videos.test.ts` |
| Passport | Tried dishes and places, stamps, guest → account merge, one Passport per experience | `/passport` | `e2e/passport.spec.ts`, `e2e-auth/accounts.spec.ts`, `tests/unit/passport-merge.test.ts` |
| Eat today / What to eat | Surprise me, filters, open to everyone (D156) | `/what-to-eat` | `e2e/what-to-eat.spec.ts`, `tests/unit/what-to-eat.test.ts` |
| Experiences | Food, Coffee, Bars, Beauty, Spa, Sport, Shopping | registry | `e2e/experiences.spec.ts`, `e2e-modules/` |
| Personalisation | Diet filters, budget fit, appearance (Light / Dark / Neon, D179) | Settings | `tests/unit/vegetarian.test.ts`, `budget-fit.test.ts`, `appearance.test.ts`, `e2e/settings.spec.ts` |
| Languages | English and Vietnamese; dish names always in Vietnamese (D13) | everywhere | — |
| Membership | Free / Plus / Premium plans, limits not enforced | Settings | `tests/unit/access-membership.test.ts`, `e2e-auth/access-control.spec.ts` |
| Report wrong info | Customer reports, staff triage | listing pages | `e2e-auth/info-reports.spec.ts` |

## Questions for ChatGPT to answer in the stories

- **Who the customer is:** visitor, expat or local. What differs for each (language, currency, how they pay)?
- **Discovery across experiences:** how someone finds a Pilates class from Inspo or Nearby, and how booking (SB-BOOK) appears in each place.
- **Languages beyond Vietnamese and English** (Korean, Japanese, Chinese are in the booking plan): which screens, and who translates owner content (the Q&A auto-translation plan).
- **Personalisation:** what is learned from Passport history, and what consent that needs (Decree 13).
