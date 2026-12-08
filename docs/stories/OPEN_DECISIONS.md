# Open product decisions

This is the central register of decisions the Product Owner has not made yet. Decisions that are made go into
[../DECISIONS.md](../DECISIONS.md) as D-numbers. The OD entry then gets **Decided → Dxxx** and stays here as history.

**Who does what:**
- ChatGPT prepares business rules, user stories, acceptance criteria and recommendations.
- Claude Code checks technical feasibility and does the implementation.
- The Product Owner (Klairs) decides every significant product and commercial question.

A story or rule that depends on an open decision stays `requirement: proposed` until the decision is made.

| ID | Question | Blocks | Options / recommendation | Raised by | Status |
| --- | --- | --- | --- | --- | --- |
| OD-01 | Build K’s Partner (Flow 3)? If so: plan prices, payment partner, whether a manager may apply, and how long a declined business waits before reapplying. | US-3.1–3.9, US-4.7, BR-KYB-* | Needs paid services and a payment partner (rule 8). | Flow 3 v0.4 | open |
| OD-02 | Which MST / bank-account lookup provider? | US-3.3, BR-KYB-05 | To be researched (ChatGPT). | Flow 3 v0.4 | open |
| OD-03 | K Points: how are studios paid per visit, and who is merchant of record / payment partner? | US-9.16, BR-KPTS-02 | Keep it out of the booking MVP (ChatGPT and Claude agree). | Booking plan Phase 3 | open |
| OD-04 | Promotion prices and K’s bank account for top-ups. | US-9.13, BR-PROMO-04 | Promotion stays hidden until both are set. | D190 · D204 | open |
| OD-05 | Switch on booking e-mails and SePay auto-confirm: deploy the 2 Edge Functions and set up Resend (`docs/PAYMENTS_NOTIFY.md`). | US-9.5, US-9.8, BR-PAY-05, BR-PAY-08 | Setup only; the code is built. | D205 | open |
| OD-06 | Should managers see and edit the studio’s payout (bank) account, or only owners? | US-9.10, BR-PAY-06 | ChatGPT: keep booking access and financial access as separate permissions. Claude: feasible as a new `can_manage_payout` check in `payout_account()`; small migration. | ChatGPT review 08/12 | open |
| OD-07 | Track packages in the app (credits, validity, using a credit when booking, giving it back on cancel, expiry)? | US-8.4, BR-PIL-05 | Today packages are sold at the studio (D204). Tracking credits needs the session model (OD-11) and a payment decision. | ChatGPT review 08/12 | open |
| OD-08 | Attendance corrections: who can reverse Attended / No-show, what happens to a Passport stamp given by mistake, and can a customer dispute a no-show? | US-9.11, BR-BOOK-11 | Recommendation: the studio can correct within 24 h; a reversal removes the stamp; disputes go to Admin. | ChatGPT review 08/12 | open |
| OD-09 | Must a customer have a verified phone to book? The plan said yes; the app only requires sign-in. | US-9.1, BR-BOOK-01 | See DISC-03. Phone verification depends on D105 channels. | Claude audit 08/12 | open |
| OD-10 | Booking cases not yet defined: customer reschedules; studio cancels one session (payments, notices); duplicate transfers; schedule changes that affect existing bookings; waitlist. | SB-BOOK, SB-PAY | ChatGPT to write rules. Cancelling one session needs the session model (OD-11). Today a request already holds a place while waiting (BR-BOOK-03). | ChatGPT review 08/12 | open |
| OD-11 | Approve the scheduling data model (separate offers, schedules, sessions, resources, exceptions), its migration plan and its order. | OD-07, OD-10, nail and pickleball booking | See [technical/SCHEDULING_DATA_MODEL.md](technical/SCHEDULING_DATA_MODEL.md). Not executed. | PO request 08/12 | open |
| OD-12 | Does D117 (“not listed” = a submission K’s reviews) also cover nail salons and restaurants? | Flow 1 steps 12–15 for all types | The code path is the same for every type. | Nail/Restaurant session 08/12 | open |
| OD-13 | Nail first-visit offer (canvas N5): build it or drop it? It is not in D107. | Nail profile | — | Nail/Restaurant session 08/12 | open |
| OD-14 | When to build salon facts, work-photo upload and the link from salon services to K’s beauty catalogue (D109)? | Nail profile | — | Nail/Restaurant session 08/12 | open |
| OD-15 | Restaurant “fields to correct”: add a small banner in the restaurant editor (O3)? | Restaurant profile | — | Nail/Restaurant session 08/12 | open |
| OD-16 | Several portions or prices per dish line for restaurants: when? | Restaurant profile | — | Nail/Restaurant session 08/12 | open |
| OD-17 | Zalo ZNS / WhatsApp notifications: provider and timing. | BR-ACC-08, BR-PUB-06, US-9.5 | D105 names the channels; no provider chosen. | D105 | open |
| OD-18 | Validate ChatGPT’s 21 logical modules against the code. | [ARCHITECTURE.md](ARCHITECTURE.md) | The list is not in the repo yet. Add it to `research-exchange/` or here and Claude will map each module. | PO 08/12 | waiting for the list |
| OD-20 | Name the type-specific evidence in the dispute hint: household business certificate and salon social-page admin (nail); business / household registration and food safety certificate ATTP (restaurant). | US-5.1, nail and restaurant profiles | Text change only. These are already accepted as free text and files. | Nail/Restaurant session 08/12 | open |
| OD-21 | Test-open the booking link when a nail salon publishes (canvas N6)? | BR-NAIL-02 | Mockup text only; not in the code. Feasible as a server check with a timeout. | Nail/Restaurant session 08/12 | open |
| OD-19 | Correct the wording of US-6.6 and US-8.6 (“booking link” → “a booking method”, as built). | DISC-02 | Wording only; the IDs stay. | Claude audit 08/12 | open |
| OD-22 | Release scope and priority: which unbuilt stories are in the next release (MVP), Phase 2 or later, and their Must / Should / Could priority. | Every story's `priority` and `phase` (all `unset` until decided) | Claude's proposal: [RELEASE_SCOPE.md](RELEASE_SCOPE.md). K Points stays out of the booking MVP (ChatGPT and Claude agree). | ChatGPT review · D210 | open |
| OD-23 | Adopt the proposed quality targets as release gates: accessibility WCAG 2.2 AA (NFR-A11Y-01) and a speed budget (NFR-PERF-01)? | NFR-A11Y-01, NFR-PERF-01 | Recommendation: measure first (one automated accessibility check and one speed measurement on the main journeys), then set the gate. Free tools only. | ChatGPT review · D210 | open |
