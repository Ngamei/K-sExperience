# Glossary

**Added:** D210, 08/12/2026. These are the words the stories, rules and code use, each with one meaning. Each entry
says what exists **today** and, where it differs, what the **proposed** scheduling model would add
(technical/SCHEDULING_DATA_MODEL.md, OD-11). Vietnamese UI words are in brackets.

## People and roles

| Term | Meaning |
| --- | --- |
| Customer / member | A person using K’s to discover and book. “Member” means signed in. |
| Guest | Not signed in. Can browse; must sign in to book or use Passport. |
| Owner | A person with full control of a business branch on K’s: team, page, bookings, payout account. |
| Manager | Invited by an owner. Edits the page and handles bookings; cannot manage the team (D102). Whether managers see the payout account is OD-06. |
| K’s Admin / staff | K’s own team. Reviews submissions, disputes and updates; can remove an update or photo with a reason. |
| Product Owner (PO) | Klairs. Decides product and commercial questions (OPEN_DECISIONS.md). |

## Businesses and pages

| Term | Meaning |
| --- | --- |
| Business type / experience | What kind of place it is: Pilates, nail salon, restaurant, pickleball… Each type has an experience profile (experiences/). |
| Establishment / branch | One physical place. A brand with three addresses has three branches, each with its own page and team. |
| Listing | A branch K’s added from research, with no owner yet. An owner can claim it. |
| Draft → preview → publish | Owners edit a draft (one per branch), preview it, then publish. Only the published version is public (D99, D101). |
| Publication history | Earlier published versions. Kept today; only Admin uses it (PUB-HIST-01 proposes owner access). |
| Sample | Test data labelled “[SAMPLE]”, never used in recommendations. |
| K’s Partner | A proposed verified, paid tier (Flow 3, OD-01). Not built. |

## Booking (Pilates today)

| Term | Today | Proposed (OD-11) |
| --- | --- | --- |
| **Offer** | Something on the page: a trial, class, package, service or dish. An item in the page's `offers` list. Identified for booking by a hash of its **title** (DISC-04). | Gets a stable ID (`offering`), so renaming keeps its settings. |
| **Class** | An offer of kind class or trial, with a duration, price and weekly times. | Same, with a stable ID. |
| **Weekly time / slot** | A weekday and start time, e.g. `tue-18:00`, or “by appointment”. | `schedule_rule`, with a start and end date. |
| **Session** | One dated occurrence, e.g. Tuesday 09/12 at 18:00. **Not stored**: worked out from the weekly times. | Stored when needed (`session`), so one date can be cancelled, moved or resized. |
| **Places / capacity** | Places per class, set by the studio. Places left = places minus open bookings at that time. | Per session, and later per resource (staff, court, reformer). |
| **Exception** | Does not exist. The only way to change one date is to change every week. | `schedule_exception`: closed, cancelled, moved or different capacity on one date. |
| **Resource** | Does not exist. | Instructor, reformer, nail technician, court, table. |
| **Booking** | One customer, one class, one start time, with a status and payment fields. | Also linked to a session and, if used, a package credit. |
| **Request mode** | The customer asks; the studio confirms, suggests another time or declines. | — |
| **Instant mode (“Book now”)** | The studio allows booking straight away. The place is **held** for 15 minutes while the customer pays, if payment is required. | — |
| **Hold** | A place kept for a customer for a limited time. Instant booking holds 15 minutes. After the studio confirms a request, the customer has 30 minutes to pay. These are two separate rules (DISC-07). | — |
| **Package** | An offer listed on the page and sold at the studio (D204). K’s does not track sessions used. | Customer package with a credit ledger (OD-07). |
| **First-visit offer** | A special offer for a customer's first visit to a studio, paid by VietQR like a class. | Linked to the offer's stable ID. |

**Booking statuses**

| Status | Meaning |
| --- | --- |
| `requested` | Waiting for the studio. |
| `suggested` | The studio proposed another time; waiting for the customer. |
| `held` | Instant booking: the place is kept for 15 minutes while the customer pays. |
| `awaiting_payment` | Confirmed by the studio; waiting for the customer's transfer. |
| `confirmed` | The place is the customer's. |
| `declined` | Declined by the studio. |
| `expired` | The time to answer or pay ran out. |
| `cancelled_by_customer`, `cancelled_by_studio` | Cancelled, and by whom. |
| `attended`, `no_show` | Set by the studio after the class. |

## Money

| Term | Meaning |
| --- | --- |
| Payout account | The studio's own bank account. Customers transfer to it directly; **K’s holds no money**. |
| VietQR / transfer message | The QR code and the booking code (e.g. `KS8F3K2`) the customer puts in the transfer. |
| “Đã nhận tiền” | The studio's button to confirm a payment by hand. |
| Auto-confirm (SePay) | Built (D205), not switched on: the studio's own SePay account tells K’s when the money arrives. |
| Deposit / full payment | What the studio asks before the class, set per class. |
| Promotion balance | A studio's prepaid balance for promoted placement (D190). Hidden until prices are set (OD-04). |
| K Points | Proposed points bought once and spent at many partners (US-9.16, OD-03). Not built. |

## Discovery and loyalty

| Term | Meaning |
| --- | --- |
| Explore, Discover, Nearby, Inspo, Eat today | Customer routes for finding places (customer/README.md). |
| Passport | A member's record of places tried and items collected, with stamps. |
| Stamp | Added to the Passport. Pilates: when the studio marks a booking attended. |

## Requirements words

| Term | Meaning |
| --- | --- |
| Story ID | Permanent: `US-<flow>.<n>` for the original 73, area prefixes for new ones (`NOTIF-02`, `NFR-SEC-01`). |
| Approved / proposed | Approved by the PO (a D-number) / suggested, must not be built yet. |
| The five levels | Implemented · test linked · automated test passed · manual QA verified · production verified (README.md). |
| Phase / priority | Release phase and Must/Should/Could. `unset` until the PO decides (OD-22). |
| BR- / OD- / DISC- / D | Business rule · open decision · discrepancy · decided decision (docs/DECISIONS.md). |
