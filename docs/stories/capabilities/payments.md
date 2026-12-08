# SB-PAY · Booking payments

**Layer:** shared business · **Flows:** Flow 9 steps 8–10 · **Code:** src/lib/booking/payment.ts · src/lib/payments/ · migrations 0038, 0042 · Edge Functions (SePay webhook, e-mail)

Deposits, full prepayment and first-visit offers paid by VietQR straight to the business; manual or automatic confirmation. K’s holds no booking money.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-9.7 · Pay a deposit, the full price or a first-visit offer by VietQR

```yaml
id: US-9.7
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B1, Flow9-User-Stories]
rules: [BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-07, BR-BOOK-09]
decisions: [D199, D204]
tests:
  - e2e-auth/booking-prepay.spec.ts :: deposit by VietQR
  - e2e-auth/booking-prepay.spec.ts :: unpaid in time
  - e2e-auth/booking-prepay.spec.ts :: first-visit offer
  - tests/unit/booking-payment.test.ts :: refuses a missing published price
  - tests/unit/vietqr.test.ts :: builds the NAPAS
manual_qa: none
production: none
```

**As a** customer, **I want** to pay a deposit, the full price or a first-visit offer by VietQR, **so that** my place is guaranteed.

Acceptance criteria:
- The QR already has the amount and booking code; any bank app, MoMo or ZaloPay can scan it; money goes to the studio (step 8b).
- I must pay within 30 minutes of the studio confirming.
- A first-visit offer is one per customer per business, max 90 % off a real published price (D204).

_Source: Flow 9 steps 8, 8b · D199_

### US-9.8 · Confirm payments

```yaml
id: US-9.8
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [9]
canvas: [B2, Flow9-User-Stories]
rules: [BR-PAY-04, BR-PAY-05]
decisions: [D199, D205, OD-05]
tests:
  - e2e-auth/booking-prepay.spec.ts :: deposit by VietQR
  - e2e-auth/payments-notify.spec.ts :: Studio turns on auto-confirm
  - tests/unit/sepay-webhook.test.ts :: parses an incoming transfer
manual_qa: none
production: none
```

**As a** studio owner, **I want** to confirm payments, **so that** paid customers are guaranteed a place.

Acceptance criteria:
- I tap “Đã nhận tiền” when the transfer shows in my bank app (step 10).
- Automatic confirmation through my own SePay account is built (D205) ⬜ on after PO setup.
- A payment confirms only the booking whose code and amount match.

_Source: Flow 9 step 10 · D199, D205_

> Note: Manual “Đã nhận tiền” live; SePay auto-confirm built, switched on after PO setup.
