# Business rules

Every rule has a stable ID. Stories reference these IDs (`rules:` field) instead of restating them, so a rule changes in
one place. Each rule names its source (decision, migration or code). Code and tests should cite the rule ID when they
enforce it.

**Status:**
- **approved:** the Product Owner approved it (decision log) **and** it is built.
- **approved · not on:** built, but waiting for a PO setup step before it is switched on.
- **proposed:** recommended, not approved. It must not be built until the PO approves it in [OPEN_DECISIONS.md](OPEN_DECISIONS.md).

Prefixes:
- **Platform:** `BR-PLAT`
- **Shared business:** `BR-ACC` (access), `BR-PUB` (publishing), `BR-TEAM`, `BR-DISP` (disputes), `BR-KYB` (K’s Partner), `BR-BOOK`, `BR-PAY`, `BR-PROMO`, `BR-QA`, `BR-KPTS` (K Points)
- **Experience profiles:** `BR-PIL` (Pilates), `BR-NAIL`, `BR-REST`

## Platform foundation

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-PLAT-01 | Only `NEXT_PUBLIC_*` values reach the browser. The Supabase service-role key and payment webhook keys stay server-side (Edge Function secrets). | approved | AGENTS.md rule 7 · D205 |
| BR-PLAT-02 | No fabricated dishes, venues, prices, reviews, hours or availability. Sample data is visibly labelled and never used in recommendations, ads, badges or Passport stamps. | approved | AGENTS.md rules 1–3 · D187 |
| BR-PLAT-03 | Every venue, including a submitted new business, must be inside the current HCMC boundary. | approved | AGENTS.md rule 4 · D6 · D117 |
| BR-PLAT-04 | Every permission is checked by the database (RLS or security-definer RPC). Hiding a button in the UI is never the only check. | approved | D99 · D102 · KEX-SEC |

## Access and onboarding (SB-ONB, PF-SEC)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-ACC-01 | An invitation link works once, only for the invited e-mail, within 7 days. The code is stored hashed and is shown to Admin once. | approved | D99 · D100 · D102 |
| BR-ACC-02 | An invitation request needs name, phone, e-mail and role; the MST is optional; no uploads. K’s answers within 2 working days. Sending again updates the same request. | approved | D100 |
| BR-ACC-03 | Before inviting, Admin records a verification note (at least 5 characters) and the checklist. Declining needs a reason the requester can see. | approved | D100 · A8 |
| BR-ACC-04 | A listing that already has an owner cannot be invited or claimed again. The person goes to an ownership dispute (Flow 5). | approved | D99 |
| BR-ACC-05 | “My business isn’t listed” is a **submission** K’s reviews. Nothing is public until K’s creates or links the listing. | approved | D117 |
| BR-ACC-06 | Sample (`[SAMPLE]` / `[MẪU]`) listings cannot be claimed by the public. Only K’s test group can be invited to them. | approved | D187 |
| BR-ACC-07 | Every change to access (invite, accept, remove, transfer, dispute decision) writes an audit entry: who, what, when. | approved | D99 · D102 |
| BR-ACC-08 | Verifying an owner’s phone by code is a future channel (Zalo ZNS / WhatsApp). SMS is not used. | proposed (future) | D105 |

## Publishing (SB-PUB)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-PUB-01 | Each branch has one draft. Saving over someone else’s newer save asks first. | approved | D101 |
| BR-PUB-02 | A page can be published only when it is complete for its business type. The same check runs in the editor (explain only) and in the database (`partner_page_missing`, which decides). | approved | D99 · `src/lib/partner/content.ts` |
| BR-PUB-03 | Every business type needs an address and opening hours. Each experience profile adds its own requirements (`BR-PIL`, `BR-NAIL`, `BR-REST`). | approved | `pageMissing()` |
| BR-PUB-04 | Publishing needs no documents and no Admin approval. A complete page goes live at once as Business ready. | approved | D99 · Flow 2 |
| BR-PUB-05 | Publishing keeps the previous version, with who published it and when. Customers only ever see the latest published version, never a draft. | approved | D99 · Flow 4 |
| BR-PUB-06 | A change to the business name or address tells the branch’s other owners and managers. Today that is an in-app notice; e-mail, Zalo and WhatsApp are future. | approved (in-app) | D99 · D105 |
| BR-PUB-07 | Admin can remove one update or one photo, or hide a page. A reason is required and the owner is told. | approved | D99 · D206 |
| BR-PUB-08 | Owners see their public page view-only. Editing starts from Settings → Your business. | approved | D101 |
| BR-PUB-09 | “Đã xác minh liên hệ / Contact verified” shows only on owner-published (Business ready) pages, never on samples. | approved | D99 |

## Team (SB-TEAM)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-TEAM-01 | An owner can have at most 10 open manager invitations. Links follow BR-ACC-01. | approved | D102 |
| BR-TEAM-02 | Managers can edit, preview and publish. They cannot invite, remove or transfer, and the server refuses those actions for them. | approved | D102 |
| BR-TEAM-03 | Removing a manager ends their access at once and notifies them. | approved | D102 |

## Ownership disputes (SB-DSP)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-DISP-01 | Opening a dispute never pauses the page or the current owner’s access. Nothing changes until Admin decides. | approved | D99 |
| BR-DISP-02 | Accepted evidence: MST, business licence, or an e-mail on the business domain, plus files. Only the claimant and Admin can see the evidence; the current owner cannot. | approved | D99 · D206 |
| BR-DISP-03 | Admin decides one of three outcomes: move access, ask for more evidence, or the current owner keeps it. A reason is required and both sides are told. | approved | D99 |

## K’s Partner verification (SB-KYB): proposed, not built

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-KYB-01 | Only a Business ready page can apply for K’s Partner. | proposed | Flow 3 v0.4 |
| BR-KYB-02 | The bank account is shown masked after saving. It is never shown in full outside the owner and K’s staff, and never on a public page. | proposed | Flow 3 v0.4 |
| BR-KYB-03 | The K’s Partner badge shows only while a plan is active. When the plan ends, only the badge goes; the page stays live. | proposed | Flow 3 v0.4 |
| BR-KYB-04 | Changing the name or address pauses the badge until it is checked again. | proposed | Flow 4 v0.3 steps 13–14 |
| BR-KYB-05 | An active MST plus a bank-account name matching the MST record passes automatically. Anything else goes to Admin. | proposed · OD-02 | Flow 3 v0.4 |
| BR-KYB-06 | Admin decides Approved, Correction needed or Declined. A reason is required for the last two. | proposed | Flow 3 v0.4 |

## Booking (SB-BOOK)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-BOOK-01 | Booking requires a signed-in account. (The plan also asked for a verified phone; that is not enforced. See DISC-03.) | approved | D189 |
| BR-BOOK-02 | Booking is set per offer: Off, Send request, or Book now. Only trials and classes with weekly times can be booked. | approved | D189 · D197 · D198 |
| BR-BOOK-03 | Places left = the owner’s places per session minus open bookings (requested, suggested, confirmed, held). A lock stops two people taking the last place. Only the owner’s numbers are shown. | approved | D197 · migrations 0035, 0039 |
| BR-BOOK-04 | Every booking gets a random code in the format `KS-XXXXX`. | approved | migration 0035 |
| BR-BOOK-05 | The studio answers a request within its reply time (2, 12 or 24 hours) by confirming, suggesting another time (auto-translated) or declining. A request with no answer expires. | approved | D189 |
| BR-BOOK-06 | Bookings close a set number of hours before class (cut-off, default 2 h). | approved | migration 0035 |
| BR-BOOK-07 | The customer can cancel any time before class. After the free-cancellation time (default 12 h) it is recorded as a late cancel. Refunds are made by the business. | approved | D189 |
| BR-BOOK-08 | Book now holds the place while the customer pays: 15 minutes by default, set by the owner between 5 and 60. | approved | D197 · D204 |
| BR-BOOK-09 | An accepted request that needs prepayment must be paid within 30 minutes, or it expires. | approved | D199 · D204 |
| BR-BOOK-10 | An unpaid “pay at the studio” booking is not guaranteed and shows a warning. Only a paid booking is a secured place. | approved | D189 · booking plan |
| BR-BOOK-11 | From 1 hour before class the studio can mark Attended or No-show. Attended gives the customer a Passport stamp (real visits only). Correcting a wrong mark is undefined (OD-08). | approved | D189 |
| BR-BOOK-12 | On sample pages, only their test group and K’s can book, and they never give a Passport stamp. | approved | D187 · D189 |
| BR-BOOK-13 | The studio sees the customer’s name and note, and the phone only if the customer chose to share it (Decree 13). | approved | D189 |
| BR-BOOK-14 | A customer can hold only one booking per offer and start time. | approved | migration 0035 (unique index) |

## Payments (SB-PAY)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-PAY-01 | Booking money goes straight to the business. K’s never holds it and takes no fee on bookings. | approved | PO 03/12/2026 · D199 |
| BR-PAY-02 | The VietQR code carries the amount and the booking code. The transfer message is the code without the dash. | approved | D199 |
| BR-PAY-03 | A deposit is a fixed amount per person or a percentage, rounded to 1.000₫, at least 1.000₫, at most the full price. | approved | D199 |
| BR-PAY-04 | A payment confirms only the booking whose code **and** amount match. | approved | D205 |
| BR-PAY-05 | Automatic confirmation uses the studio’s own SePay account. The webhook key stays server-side. | approved · not on (OD-05) | D205 |
| BR-PAY-06 | The studio’s payout account can be read by its owners, its managers and K’s staff. Whether managers should see it is open (OD-06). | approved | migration 0038 |
| BR-PAY-07 | A first-visit offer uses the studio’s real published price and must really be lower, at most 90 % off. One per customer per business, always prepaid. | approved | D199 · D204 |
| BR-PAY-08 | Booking e-mails are in Vietnamese and English, and members can opt out. | approved · not on (OD-05) | D205 |

## Promotion (SB-PRO)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-PROMO-01 | Every ad is labelled “Quảng cáo / Sponsored”. The organic order never changes for money. | approved | D190 · advertising law |
| BR-PROMO-02 | At most 1 ad per 5 results. The weekly “Gợi ý tuần này” block comes after the 8th organic result, with at most 1 pick per 4 results. | approved | D190 · D203 |
| BR-PROMO-03 | Businesses top up a prepaid balance by VietQR to K’s. It is spent per booking (on confirm, refunded on no-show) or per tap. Weekly slots are paid from the same balance. | approved | D190 · D204 |
| BR-PROMO-04 | Promotion stays hidden until Admin sets the prices and K’s bank account. Prices are never invented. | approved · not on (OD-04) | D190 · D204 |
| BR-PROMO-05 | Samples are never promoted. | approved | D190 · BR-PLAT-02 |

## Q&A (SB-QA)

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-QA-01 | Only answered questions are published, in the owner’s order. Suggested questions show in the customer’s language. | approved | D191 |

## K Points (SB-LOY): proposed

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-KPTS-01 | Prices in K Points are always large round numbers (hundreds or thousands), never single digits. | approved (naming) · feature proposed | PO 04/12/2026 |
| BR-KPTS-02 | Studios are paid per visit, which needs K’s to collect payment (merchant of record). | proposed · OD-03 | booking plan Phase 3 |

## Experience profiles

| ID | Rule | Status | Source |
| --- | --- | --- | --- |
| BR-PIL-01 | Every Pilates trial and class needs a format (mat, reformer…). | approved | D184 |
| BR-PIL-02 | Every Pilates trial and class needs weekly times or “by appointment”. Packages are exempt. | approved | D184 |
| BR-PIL-03 | Every Pilates trial and class needs a booking method: a booking link, **or** “Customers book on K’s” with weekly times. A package needs a link, **or** is sold at the studio when any class books on K’s. | approved | D198 · D204 |
| BR-PIL-04 | A Pilates page can have up to 6 photos (the first is the banner) and up to 6 video links to the studio’s own posts. | approved | D184 · D195 |
| BR-PIL-05 | Packages are bought at the studio. K’s does not track sessions used or validity (OD-07). | approved | D204 |
| BR-NAIL-01 | A nail salon page needs at least one main service (not an add-on) with a duration. | approved | D107 · `pageMissing()` |
| BR-NAIL-02 | A nail salon page needs a way to book: walk-in, phone, Zalo or a booking link. | approved | D107 |
| BR-NAIL-03 | A service price is fixed, “from”, a range (which must go up) or per nail. | approved | D107 |
| BR-REST-01 | A restaurant page needs only an address and opening hours. | approved | `pageMissing()` |
| BR-REST-02 | A dish can link to K’s dish catalogue, plus the shop’s own variant. Regional variants stay separate dishes. | approved | D108 · AGENTS.md rule 6 |
