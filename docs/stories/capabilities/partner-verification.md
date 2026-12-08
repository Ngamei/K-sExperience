# SB-KYB · K’s Partner verification and plans

**Layer:** shared business · PROPOSED · **Flows:** Flow 3, Flow 4 steps 13–14 · **Code:** none yet

Optional paid verification (tax number + bank) and the K’s Partner badge. Not built; needs PO decisions OD-01, OD-02.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-3.1 · Start “Become a K’s Partner” from my portal

```yaml
id: US-3.1
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P11, P9, Flow3-User-Stories]
rules: [BR-KYB-01]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As a** business owner, **I want** to start “Become a K’s Partner” from my portal, **so that** I can apply for the verified Partner badge when I’m ready.

Acceptance criteria:
- Given my page is live (Business ready), when I select Become a K’s Partner, then I go to step 3 (tax number + bank).
- Given my page is not Business ready, then I see exactly what is missing and a link back to Flow 2 to finish it (step 2a).
- Becoming a Partner is optional; nothing on my live page changes until I finish.

_Source: Flow 3 steps 1, 2, 2a_

### US-3.2 · Enter my tax number (MST) and my business bank account once

```yaml
id: US-3.2
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P9, Flow3-User-Stories]
rules: [BR-KYB-02]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As a** business owner, **I want** to enter my tax number (MST) and my business bank account once, **so that** K’s can verify my business without paperwork.

Acceptance criteria:
- When I enter the MST, then the form checks its format before I can submit.
- The bank account is shown masked after saving (only the last digits).
- When I submit, then I see that the check is running and what happens next.

_Source: Flow 3 step 3 · record “Tax number + bank account (masked)”_

### US-3.3 · Check the MST and bank-account name automatically

```yaml
id: US-3.3
role: system
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P9, Flow3-User-Stories]
rules: [BR-KYB-05]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As** K’s, **I want** to check automatically that the MST is active and the bank account name matches the MST record, **so that** most owners are verified in minutes and only mismatches need a person.

Acceptance criteria:
- Given the MST is active and the names match, then the owner goes straight to choosing a plan (step 7).
- Given either check fails or the lookup gives no answer, then the case goes to K’s Admin (step 5); the owner is told it is being reviewed.
- The check result is recorded with its date.

_Source: Flow 3 step 4 · record “Automatic check result” · lookup provider: needs PO_

### US-3.4 · Review verification mismatches

```yaml
id: US-3.4
role: admin
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [A7, Flow3-User-Stories]
rules: [BR-KYB-06]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As** K’s Admin, **I want** a queue of verification mismatches with the owner’s details and the check result side by side, **so that** I can approve, ask for a correction or decline fairly and quickly.

Acceptance criteria:
- Each case shows the business, MST, masked bank account and why the check failed.
- I choose Approved (owner continues to step 7), Correction needed (step 6) or Declined (step 6b); a reason is required for the last two.
- My decision and reason are recorded with my name and the date.

_Source: Flow 3 step 5 · record “Admin decision + reason”_

### US-3.5 · See exactly what to fix

```yaml
id: US-3.5
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P9, Flow3-User-Stories]
rules: []
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As a** business owner whose details need correcting, **I want** to see exactly what to fix, **so that** I can resubmit without contacting support.

Acceptance criteria:
- Given Admin chose Correction needed, then I see the reason and the field to correct (step 6), and can resubmit from step 3.
- Given Admin declined, then I see the reason (step 6b); my page stays live without the Partner badge.

_Source: Flow 3 steps 6, 6b · End (declined)_

### US-3.6 · Choose a K’s Partner plan and pay for it

```yaml
id: US-3.6
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P10, Flow3-User-Stories]
rules: [BR-KYB-03]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As a** verified business owner, **I want** to choose a K’s Partner plan and pay for it, **so that** my business shows the Partner badge.

Acceptance criteria:
- I see the plans and their prices before paying.
- When payment succeeds, then my plan is active and I get a receipt (step 10).
- When payment fails, then I see why and can try again; nothing is charged twice (step 9).

_Source: Flow 3 steps 7, 8, 9 · record “Subscription + payment record” · prices + payment partner: needs PO_

### US-3.7 · See the K’s Partner badge on verified businesses

```yaml
id: US-3.7
role: customer
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P10, L7, Flow3-User-Stories]
rules: [BR-KYB-03, BR-PLAT-02]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As a** customer, **I want** to see a “Đối tác K’s / K’s Partner” badge on businesses that are verified and on an active plan, **so that** I know K’s has checked who runs them.

Acceptance criteria:
- The badge shows only while the plan is active, next to “Đã xác minh liên hệ / Contact verified”.
- Tapping the badge explains what K’s checked (tax number + bank, not quality of service).
- Sample pages never show the badge.

_Source: Flow 3 step 10 · End · K’s Partner_

### US-3.8 · My page to stay live if my plan ends or I cancel

```yaml
id: US-3.8
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [P10, L7, Flow3-User-Stories]
rules: [BR-KYB-03]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As a** business owner, **I want** my page to stay live if my plan ends or I cancel, **so that** customers can still find me.

Acceptance criteria:
- When the plan ends or is cancelled, then only the Partner badge is removed; the page stays Business ready (step 11).
- I am told before the plan ends and can renew.

_Source: Flow 3 step 11 · End · Business ready · record “Badge removed + audit entry”_

### US-3.9 · Every Partner step to leave a record

```yaml
id: US-3.9
role: admin
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [3]
canvas: [Flow3-User-Stories]
rules: [BR-KYB-02, BR-ACC-07]
decisions: [Flow 3 v0.4, OD-01, OD-02]
tests: []
manual_qa: none
production: none
```

**As** K’s Admin, **I want** every Partner step to leave a record, **so that** I can answer questions, handle disputes and audit badges later.

Acceptance criteria:
- Records kept: tax number + masked bank account (step 3) · automatic check result (step 4) · Admin decision + reason (step 5) · subscription + payment record (step 7) · badge added (step 10) and removed (step 11), each with who and when.
- Bank details are never shown in full outside the owner and K’s staff, and never on a public page.

_Source: RECORDS lane of the flowchart_

### US-4.7 · Pause the K’s Partner badge when the name or address no longer matches the MST record

```yaml
id: US-4.7
role: system
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [4]
canvas: [L7, Flow4-User-Stories]
rules: [BR-KYB-04]
decisions: [OD-01]
tests: []
manual_qa: none
production: none
```

**As** K’s, **I want** to pause the K’s Partner badge when the name or address no longer matches the MST record, **so that** the badge stays trustworthy.

Acceptance criteria:
- Given the business is a K’s Partner and the name or address changed, Then the badge pauses until it is checked again.
- ⬜ not built — depends on Flow 3 (K’s Partner).

_Source: Flow 4 steps 13–14_

> Note: Depends on Flow 3 (K’s Partner).
