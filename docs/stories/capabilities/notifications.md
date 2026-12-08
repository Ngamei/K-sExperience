# Capability · Notifications (SB-NOT, on platform module PF-NOT)

**Layer:** shared business capability, used by every flow that tells someone something happened.
**Added:** D210, 08/12/2026. ChatGPT's review listed “Notifications and communication” as a separate area. Until now it
existed only as single lines inside other stories.

## What is built (checked in the code, `main` @ `76f1095`)

| Channel | Who receives it | What | Where |
| --- | --- | --- | --- |
| In-app notice (partner portal) | Owners and managers of a branch | Name/address changed, update removed, page hidden/unhidden, team changes, ownership review steps, booking events (`booking-requested`, `booking-instant`, `booking-accepted`, `booking-paid`, `booking-auto-paid`, `booking-cancelled`), `photo-removed` | `partner_notifications` (migrations 0020 → 0023 → 0035 … 0043), `partner-notification` cards |
| E-mail, studio | Each owner/manager who got an in-app booking notice | The same booking notice | `email_outbox` (0042), Edge Function `notify-email`, `email-templates.ts` |
| E-mail, customer | The customer who booked | `customer-confirmed`, `-suggested`, `-declined`, `-awaiting-payment`, `-expired`, `-cancelled` | same |
| Booking status page | The customer | Current status of each booking | `/bookings/` |
| Opt-out | Members | Turn booking e-mails off (default on) | `user_profiles.email_notifications`, Profile |

**Not sending yet:** e-mail needs the PO's one-time setup (Resend domain, secrets, database webhook, deploy). Until
then rows are marked `not_configured` and nothing is sent (D205, OD-05). The Settings page shows “Notifications · soon”.

## Stories

### NOTIF-01 · Partners are told in the portal when something changes on their business

```yaml
id: NOTIF-01
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2, 4, 5, 7, 9]
canvas: []
rules: []
decisions: [D99, D102, D189, D206]
preconditions:
  - I am an owner or manager of the branch.
permissions:
  - Owners and managers of that branch read its notices; nobody else does.
error_cases:
  - A notice about a branch I no longer belong to is not shown to me.
tests:
  - e2e-auth/partner-portal.spec.ts :: Admin can remove it
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
  - e2e-auth/partner-evidence.spec.ts :: PARTNER-15
manual_qa: none
production: none
```

**As an** owner or manager, **I want** a notice in my portal whenever K’s, my team or a customer changes something on
my business, **so that** I never learn about it from a customer first.

Acceptance criteria:
- Given K’s removes an update or a photo, When I open the portal, Then I see what was removed and the reason.
- Given someone asks to review ownership, When I open the portal, Then I see the request and what happens next.
- Given the owner removes me from the team, When I open the portal, Then I see that I was removed.
- Given a customer books, pays or cancels, When I open the portal, Then I see a booking notice.

_Source: D99, D102, D189, D206 · migrations 0020–0043_

### NOTIF-02 · Booking e-mails to the studio and the customer, in Vietnamese or English

```yaml
id: NOTIF-02
role: system
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [9]
canvas: [Flow9-User-Stories]
rules: []
decisions: [D205, OD-05]
depends_on: [NOTIF-01]
preconditions:
  - The PO has set up Resend, the secrets and the database webhook (docs/PAYMENTS_NOTIFY.md).
permissions:
  - Only the server (Edge Function with the service role) reads the outbox and sends; staff can read the outbox.
error_cases:
  - Not set up → the row is marked not_configured, nothing is sent and booking still works.
  - Resend refuses → the row records the error; the booking is not affected.
  - The same row is delivered twice → it is sent once (claimed before sending).
  - The member turned e-mails off → the row is skipped.
tests:
  - tests/unit/email-templates.test.ts :: has a Vietnamese and an English e-mail for every outbox kind
  - tests/unit/email-templates.test.ts :: tells the customer what to pay, to whom and with which message
  - tests/unit/email-templates.test.ts :: links the studio to its own bookings page
manual_qa: none
production: none
```

**As a** studio or a customer, **I want** an e-mail when a booking needs me or changes, **so that** I don’t have to keep
checking the app.

Acceptance criteria:
- Given a booking notice reaches the studio in the app, Then each owner/manager also gets it by e-mail.
- Given my booking is confirmed, suggested another time, declined, waiting for payment, expired or cancelled by the studio, Then I get an e-mail in my language.
- Given payment is due, Then the e-mail says how much, to which account and with which transfer message.
- Given the e-mail service is not set up, Then nothing is sent and nothing else breaks.

_Source: D205. Built, but nothing is sent until the PO completes the setup (OD-05), hence `partial`._

### NOTIF-03 · Turn booking e-mails off

```yaml
id: NOTIF-03
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: []
rules: []
decisions: [D205]
depends_on: [NOTIF-02]
preconditions:
  - I am signed in.
permissions:
  - Only I can change my own setting.
tests:
  - e2e-auth/payments-notify.spec.ts :: Members can opt out of booking e-mails in their profile
manual_qa: none
production: none
```

**As a** member, **I want** to turn booking e-mails off, **so that** I only get what I want.

Acceptance criteria:
- Given I open my Profile, Then booking e-mails are on by default.
- When I turn them off, Then the setting is saved and no booking e-mail is sent to me.

_Source: D205_

### NOTIF-04 · Choose which notices I get and where

```yaml
id: NOTIF-04
role: customer
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: []
canvas: []
rules: []
decisions: []
depends_on: [NOTIF-03]
permissions:
  - Only I can change my own settings.
tests: []
manual_qa: none
production: none
```

**As a** member or partner, **I want** one Notifications page where I pick, per kind of notice, whether I get it in the
app, by e-mail or not at all, **so that** important notices reach me and the rest don’t bother me.

Acceptance criteria:
- Given I open Settings → Notifications, Then I see each kind of notice with its channels.
- Given a notice is required (e.g. a payment deadline), Then I cannot turn off every channel for it.

_Source: proposed (D210). Today Settings shows “Notifications · soon”; only the booking e-mail switch exists._

### NOTIF-05 · Notices by Zalo or WhatsApp

```yaml
id: NOTIF-05
role: customer
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [1, 9]
canvas: []
rules: []
decisions: [D105, OD-17]
depends_on: [NOTIF-02]
tests: []
manual_qa: none
production: none
```

**As a** customer in Vietnam, **I want** booking notices on Zalo (or WhatsApp), **so that** I see them where I already
read messages.

Acceptance criteria:
- Given I linked Zalo, When my booking changes, Then I get a Zalo message from an approved template.

_Source: D205 “Zalo ZNS: later”; OD-17. Needs a Zalo Official Account and template approval (paid service → PO)._

### NOTIF-06 · Customers are told when the studio changes or cancels their session

```yaml
id: NOTIF-06
role: customer
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [9]
canvas: []
rules: []
decisions: [OD-10, OD-11]
depends_on: [NOTIF-02]
tests: []
manual_qa: none
production: none
```

**As a** customer with a booking, **I want** to be told at once when the studio cancels, moves or changes my session,
**so that** I don’t travel for a class that isn’t happening.

Acceptance criteria:
- Given the studio cancels or moves one session, Then every customer booked on it gets an in-app notice and an e-mail.
- Given I paid, Then the notice says what happens to my payment (rule to be decided in OD-10).

_Source: ChatGPT review (“schedule changes: how are existing customers notified?”). Needs single-session control
(SCHEDULING_DATA_MODEL.md, OD-11). Today the studio can only change weekly slots, and booked customers are not told._
