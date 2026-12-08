# SB-PRO · Promotion and sponsored placement

**Layer:** shared business · **Flows:** Flow 9 (B3, B4) · **Code:** src/lib/promotion/ · migrations 0036, 0040, 0041

Businesses pay K’s (prepaid balance) to be shown first, always labelled. K’s main revenue model (PO 03/12/2026).

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-9.13 · Promote my studio from a prepaid balance

```yaml
id: US-9.13
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [9]
canvas: [B3, Flow9-User-Stories]
rules: [BR-PROMO-03, BR-PROMO-04]
decisions: [D190, D203, D204, OD-04]
tests:
  - e2e-auth/promotion.spec.ts :: owner Promotion tab
  - tests/unit/promotion-presets.test.ts :: is blocked while promotion is off
manual_qa: none
production: none
```

**As a** studio owner, **I want** to promote my studio from a prepaid balance, **so that** more nearby customers find me.

Acceptance criteria:
- I top up by VietQR to K’s, choose a preset (Khách mới · Lớp thử · Tăng lượt xem · Gợi ý tuần này · Tự chọn) and a daily budget.
- A booking from a promoted slot spends the balance on confirm; a no-show refunds it.
- Built (D190, D203, D204) and hidden until the PO sets prices + K’s bank account.

_Source: Promotion · Admin → Promotion_

> Note: Built; hidden until the PO sets prices and K’s bank account.

### US-9.14 · Paid placements clearly labelled

```yaml
id: US-9.14
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [B4, Flow9-User-Stories]
rules: [BR-PROMO-01, BR-PROMO-02, BR-PROMO-05]
decisions: [D190, D203]
tests:
  - e2e-auth/promotion.spec.ts :: customers see one labelled ad first
  - e2e-auth/promotion.spec.ts :: PROMO-06
  - tests/unit/sponsored.test.ts :: puts the ad first
manual_qa: none
production: none
```

**As a** customer, **I want** paid placements clearly labelled, **so that** I know what is an ad.

Acceptance criteria:
- Promoted places show “Quảng cáo / Sponsored” on map pins and in “Gợi ý tuần này”.
- Normal ranking never changes for money; samples are never promoted.

_Source: D203 · Vietnam advertising law_
