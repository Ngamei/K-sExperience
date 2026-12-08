# SB-BOOK · Booking

**Layer:** shared business · **Flows:** Flow 9 · **Code:** src/lib/booking/ · migrations 0035, 0037, 0039

Request-to-book and Book now for a bookable offer at a time, with capacity, holds, replies, cancellation and attendance. Built for Pilates trials and classes; the engine is meant to serve any experience whose profile marks something bookable (see technical/SCHEDULING_DATA_MODEL.md).

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-9.1 · Tap a class time on the studio’s weekly grid

```yaml
id: US-9.1
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B1, Flow9-User-Stories]
rules: [BR-BOOK-01, BR-BOOK-02]
decisions: [D189, D198]
tests:
  - e2e-auth/bookings.spec.ts :: guests are asked to sign in before booking
  - e2e-auth/bookings.spec.ts :: D198: a class with weekly times
manual_qa: none
production: none
```

**As a** customer, **I want** to tap a class time on the studio’s weekly grid, **so that** I can book without calling or messaging.

Acceptance criteria:
- Only classes the studio turned booking on for can be tapped (step 1).
- Given I am not signed in, Then I sign in first (with a verified phone).
- The studio decides per class: Book now or Send request (step 2).

_Source: Flow 9 steps 1–2 · D189, D198_

### US-9.2 · Book instantly when the studio allows it

```yaml
id: US-9.2
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B1, Flow9-User-Stories]
rules: [BR-BOOK-03, BR-BOOK-08]
decisions: [D197, D204]
tests:
  - e2e-auth/booking-instant.spec.ts :: Book now at the studio
  - e2e-auth/booking-instant.spec.ts :: Book now with prepayment
manual_qa: none
production: none
```

**As a** customer, **I want** to book instantly when the studio allows it, **so that** I know straight away I have a place.

Acceptance criteria:
- I see real spots left (“còn 2 chỗ”), only from the studio’s own numbers.
- When I choose Book now, Then my spot is held 15 minutes while I pay.
- Given I don’t pay in time, Then the hold expires by itself.

_Source: Flow 9 step 2b · D197_

### US-9.3 · Send a booking request with my details

```yaml
id: US-9.3
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B1, Flow9-User-Stories]
rules: [BR-BOOK-04, BR-BOOK-13, BR-BOOK-14]
decisions: [D189]
tests:
  - e2e-auth/bookings.spec.ts :: customer sends a request from the week grid
manual_qa: none
production: none
```

**As a** customer, **I want** to send a booking request with my details, **so that** the studio can fit me in.

Acceptance criteria:
- The sheet asks for date, number of people, first visit or not, a note, and whether to share my phone (optional).
- When I send it, Then I get a booking code (KS-XXXXX) and see it under “My bookings”.

_Source: Flow 9 step 3_

### US-9.4 · Check every booking against the timetable and the spots left

```yaml
id: US-9.4
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [Flow9-User-Stories]
rules: [BR-BOOK-03, BR-BOOK-06, BR-BOOK-14]
decisions: [D189, D197]
tests:
  - tests/unit/booking-slots.test.ts :: counts places taken
  - tests/unit/booking-slots.test.ts :: skips today
  - e2e-auth/booking-instant.spec.ts :: Book now at the studio
manual_qa: none
production: none
```

**As** K’s, **I want** to check every booking against the timetable and the spots left, **so that** no class is ever double-booked.

Acceptance criteria:
- The time must match a real class, be before the booking deadline and have a free spot; a lock stops two people taking the last spot (step 4).
- Given the class is full or it is too late, Then the customer is asked to choose another time.

_Source: Flow 9 step 4 · record “Booking + code + status”_

### US-9.5 · See new requests and answer them quickly

```yaml
id: US-9.5
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [9]
canvas: [B2, Flow9-User-Stories]
rules: [BR-BOOK-05, BR-PAY-08]
decisions: [D189, D205, OD-05]
tests:
  - e2e-auth/bookings.spec.ts :: customer sends a request from the week grid
  - tests/unit/email-templates.test.ts :: has a Vietnamese and an English
manual_qa: none
production: none
```

**As a** studio owner, **I want** to see new requests and answer them quickly, **so that** customers aren’t left waiting.

Acceptance criteria:
- A red dot on the Bookings tab shows new requests (step 5); e-mail is built (D205) and goes out after PO setup; Zalo later.
- I answer within my reply time (2 / 12 / 24 h): Confirm, Suggest another time (message auto-translated) or Decline (steps 6–7).
- Given I don’t answer in time, Then the request expires and the customer is told.

_Source: Flow 9 steps 5–7_

> Note: Red dot + in-app built. E-mails built (D205) but switched on only after the PO deploys the functions and sets up Resend. Zalo later.

### US-9.6 · Accept or refuse a time the studio suggests

```yaml
id: US-9.6
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B1, Flow9-User-Stories]
rules: [BR-BOOK-05]
decisions: [D189]
tests:
  - e2e-auth/bookings.spec.ts :: the studio suggests another time
manual_qa: none
production: none
```

**As a** customer, **I want** to accept or refuse a time the studio suggests, **so that** I still get a class that suits me.

Acceptance criteria:
- When I accept, Then the booking continues to payment or confirmation.
- When I refuse, or don’t answer before class time, Then it is cancelled.

_Source: Flow 9 step 6 · suggest another time_

### US-9.9 · My confirmed booking with its code and directions

```yaml
id: US-9.9
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B1, Flow9-User-Stories]
rules: [BR-BOOK-07, BR-BOOK-10]
decisions: [D189]
tests:
  - e2e-auth/bookings.spec.ts :: customer sends a request from the week grid
  - tests/unit/booking-slots.test.ts :: builds a valid .ics event
manual_qa: none
production: none
```

**As a** customer, **I want** my confirmed booking with its code and directions, **so that** I can find the studio and show the booking.

Acceptance criteria:
- Confirmed bookings show the code, add-to-calendar and directions (step 9).
- Unpaid “pay at the studio” bookings show a yellow warning: not guaranteed.
- I can cancel any time before class; after the free-cancellation time it is recorded as a late cancel.

_Source: Flow 9 step 9 · My bookings_

### US-9.10 · Set booking rules per class

```yaml
id: US-9.10
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B2, Flow9-User-Stories]
rules: [BR-BOOK-02, BR-BOOK-05, BR-BOOK-06, BR-BOOK-07, BR-PAY-06]
decisions: [D189, D198, D199, OD-06]
tests:
  - e2e-auth/bookings.spec.ts :: D198: a class with weekly times
manual_qa: none
production: none
```

**As a** studio owner, **I want** to set booking rules per class, **so that** booking fits how each class runs.

Acceptance criteria:
- Per class: Off / Request / Book now, spots per session, payment (at studio / deposit / full), free cancellation, reply time, booking cut-off.
- Payout account (bank + number) is seen only by the owner, managers and K’s.

_Source: Class settings · D198, D199_

### US-9.11 · Mark Attended or No-show after class

```yaml
id: US-9.11
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B2, Flow9-User-Stories]
rules: [BR-BOOK-11]
decisions: [D189, OD-08]
tests: []
manual_qa: none
production: none
```

**As a** studio owner, **I want** to mark Attended or No-show after class, **so that** my records are right and real visitors get their stamp.

Acceptance criteria:
- From 1 hour before class I can mark Attended / No-show (step 11).
- When I mark Attended, Then the customer gets a Passport stamp (real visits only).

_Source: Flow 9 step 11 · End · Passport stamp_

> Note: Built (B2) but no automated test marks Attended / No-show yet.
