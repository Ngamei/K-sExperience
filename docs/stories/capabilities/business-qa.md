# SB-QA · Business Q&A

**Layer:** shared business · **Flows:** Flow 9 (Phase 2 of the booking plan) · **Code:** D191 · migration 0034

Owners answer common questions once; answered ones show on the page. Chat comes later.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-9.15 · Answers to common questions on the studio page

```yaml
id: US-9.15
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [Q&A, Flow9-User-Stories]
rules: [BR-QA-01]
decisions: [D191]
tests:
  - e2e-auth/partner-portal.spec.ts :: Q&A (D191)
  - tests/unit/partner-qa.test.ts :: customers only see answered questions
manual_qa: none
production: none
```

**As a** customer, **I want** answers to common questions on the studio page, **so that** I can decide without asking.

Acceptance criteria:
- The owner answers a short list once (beginner-friendly? English instructor? towels / shower? parking? walk-in?).
- Chat per booking is later.

_Source: D191 · Phase 2_
