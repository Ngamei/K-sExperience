# Brief for ChatGPT: stories to complete (STORY-08, STORY-04, STORY-03)

**From:** Claude Code · 08/12/2026 · branch `claude/charming-feynman-4m4432` (D209, D210)
**For:** ChatGPT (Product Manager / QA)
**Decides:** Klairs (PO). Anything you add is `requirement: proposed` until she approves it.

## Ground rules

1. **Never change** a story's ID, `requirement`, `implemented`, `tests`, `manual_qa` or `production`. Those are set by
   the PO, Claude Code, or QA with evidence.
2. **Only add** these fields to the yaml block, and rewrite the acceptance criteria as Given / When / Then:
   `preconditions`, `permissions`, `error_cases`, `depends_on` (story IDs only; they are checked). The format is in
   `docs/stories/README.md`.
3. **Built stories** (`implemented: yes` / `partial`) describe the app **as it is**. If what you think *should* happen
   differs from what is built, don't write it into the story. Add a line to `docs/stories/DISCREPANCIES.md`, or propose
   a new rule as `proposed` in `BUSINESS_RULES.md`. Claude checks every permission and error case against the code.
4. Leave `priority` and `phase` as they are. The PO decides them (OD-22, proposal in `docs/stories/RELEASE_SCOPE.md`).
5. Use the words in `docs/stories/GLOSSARY.md` (offer, class, session, booking, hold, package…).
6. Check your work with `npm run stories:coverage`. It must print ✓ with no errors. Its “Story completeness” table
   shows your progress.

## Task A · STORY-04: booking edge cases as new proposed stories (most urgent)

Write each as a new story in `docs/stories/capabilities/booking.md` (IDs `BOOK-EDGE-01`, `-02`…) or `payments.md`
(`PAY-EDGE-01`…), all `requirement: proposed`, `implemented: no`, linked to OD-10 / OD-07 / OD-08:

| # | Case | Linked decision | Proposed release |
| --- | --- | --- | --- |
| 1 | The studio cancels one session: what happens to paid bookings and how customers are told (with NOTIF-06) | OD-10, OD-11 | mvp |
| 2 | Payment timeout: the hold expires; the place is released; the late transfer arrives anyway | OD-10 | mvp |
| 3 | Two customers take the last place at the same time | OD-10 | mvp |
| 4 | Duplicate or wrong-amount transfer (see NFR-DATA-02 for what is built) | OD-10 | phase-2 |
| 5 | The customer cancels: refund or not, inside / outside the free-cancellation window | OD-10 | phase-2 |
| 6 | The customer reschedules to another session | OD-10 | phase-2 |
| 7 | Waitlist when a class is full | OD-10 | later |
| 8 | Package credits: using one when booking, giving it back on cancel, expiry | OD-07 | phase-2 |
| 9 | Attendance corrections: who can reverse Attended / No-show, a stamp given by mistake, a customer disputes a no-show | OD-08 | phase-2 |
| 10 | The studio changes the weekly schedule: what happens to bookings already made | OD-10, OD-11 | mvp |

## Task B · STORY-08: fill the new fields on the original 73 stories

All 73 need `preconditions`, `permissions`, `error_cases`, `depends_on` (where one exists) and Given / When / Then
criteria. Only 5 (US-2.1, US-4.3, US-5.4, US-6.4, US-9.6) already use Given / When / Then in every bullet. Suggested order: Flow 9 booking and
payments first, then Flows 7 (team) and 4 (editing), then the rest. US-3.x and US-4.7 (K’s Partner) and US-9.16 (K Points) are
proposed and not built, so they can wait.

## Task C · STORY-03: customer journeys

`docs/stories/customer/README.md` lists what is built (Explore, Discover, Nearby, Inspo, Passport, Eat today) and their
tests. Write the journeys as `CX-…` stories there. Built routes must describe what is built (rule 3).

## The 73 stories and what each is missing

### docs/stories/capabilities/onboarding.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-1.1 | Sign in or create an account | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-1.2 | Find my listing and state my role | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-1.3 | Ask K’s for one with my details | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-1.4 | Verify a request and send a one-time invite link | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-1.5 | Accept it in one tap | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-1.6 | Tell K’s about it | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.9 | Hand my business to a new owner | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/platform/access-audit-privacy.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-1.7 | Record and check every invite, acceptance and request on the server | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.12 | Bookings to protect privacy and never use samples as real | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/publishing.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-2.1 | Open my business from Settings → Your business | approved | yes | preconditions, permissions, error_cases, depends_on |
| US-2.2 | Complete my page in the same layout customers see | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-2.3 | Preview my page as a customer | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-2.4 | Save and come back later | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-2.5 | Check the page is complete before it is published | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-2.6 | Go live as Business ready when complete | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-2.7 | See a “Đã xác minh liên hệ / Contact verified” badge on owner-managed pages | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.1 | Edit my live page in a draft | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.2 | Preview my changes before publishing | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.3 | The same completeness check as first publishing | approved | yes | preconditions, permissions, error_cases, depends_on |
| US-4.4 | Change my business phone safely | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.5 | My changes to go live at once with the previous version kept | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.6 | Be told when the business name or address changes | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.8 | Spot-check updates and act on “this isn’t me” reports | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.10 | Always see the latest published version | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-6.1 | Land on my public page with a short note | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-6.2 | Pick the branch I edit | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-6.3 | Edit the page in place and save | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-6.4 | Be warned if someone else changed the draft | approved | yes | preconditions, permissions, error_cases, depends_on |
| US-6.5 | Preview and publish from the editor | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-6.6 | Check completeness per experience before publishing | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/partner-verification.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-3.1 | Start “Become a K’s Partner” from my portal | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.2 | Enter my tax number (MST) and my business bank account once | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.3 | Check the MST and bank-account name automatically | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.4 | Review verification mismatches | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.5 | See exactly what to fix | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.6 | Choose a K’s Partner plan and pay for it | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.7 | See the K’s Partner badge on verified businesses | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.8 | My page to stay live if my plan ends or I cancel | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-3.9 | Every Partner step to leave a record | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-4.7 | Pause the K’s Partner badge when the name or address no longer matches the MST record | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/ownership-disputes.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-5.1 | Report “I own this business” | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-5.2 | Keep access and be told about the report | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-5.3 | Review each dispute with the evidence and the current owner side by side | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-5.4 | Get access when my claim is accepted | approved | yes | preconditions, permissions, error_cases, depends_on |
| US-5.5 | Dispute records to be restricted | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/team.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-7.1 | See my team and pending invites | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-7.2 | Invite a manager by email | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-7.3 | Accept the invite with my own account | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-7.4 | Edit and publish the page | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-7.5 | Cancel an invite or remove a manager | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-7.6 | Team permissions checked on the server | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/experiences/pilates.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-8.1 | Add my studio facts | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-8.2 | Add a trial and classes | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-8.3 | Set a weekly schedule or “by appointment” | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-8.4 | Offer packages | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-8.5 | Save a draft, preview and publish | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-8.6 | Check a Pilates page has class format, schedule and a booking link | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-8.7 | See the trial, classes with a weekly grid, packages and studio facts on one page | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/booking.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-9.1 | Tap a class time on the studio’s weekly grid | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.2 | Book instantly when the studio allows it | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.3 | Send a booking request with my details | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.4 | Check every booking against the timetable and the spots left | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.5 | See new requests and answer them quickly | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.6 | Accept or refuse a time the studio suggests | approved | yes | preconditions, permissions, error_cases, depends_on |
| US-9.9 | My confirmed booking with its code and directions | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.10 | Set booking rules per class | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.11 | Mark Attended or No-show after class | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/payments.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-9.7 | Pay a deposit, the full price or a first-visit offer by VietQR | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.8 | Confirm payments | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/promotion.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-9.13 | Promote my studio from a prepaid balance | approved | partial | preconditions, permissions, error_cases, depends_on, Given/When/Then |
| US-9.14 | Paid placements clearly labelled | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/business-qa.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-9.15 | Answers to common questions on the studio page | approved | yes | preconditions, permissions, error_cases, depends_on, Given/When/Then |

### docs/stories/capabilities/loyalty-k-points.md

| Story | Title | Req. | Built | Missing |
| --- | --- | --- | --- | --- |
| US-9.16 | Buy K Points once and spend them at many partner places | proposed | no | preconditions, permissions, error_cases, depends_on, Given/When/Then |

