# SB-DSP · Ownership disputes

**Layer:** shared business · **Flows:** Flow 5 · **Code:** Admin → Ownership disputes (A4) · migration 0043 (evidence files)

What happens when someone claims a listing that already has an owner.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-5.1 · Report “I own this business”

```yaml
id: US-5.1
role: reporter
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [5]
canvas: [L2, P14, P3, Flow5-User-Stories]
rules: [BR-DISP-02]
decisions: [D99, D206]
tests:
  - e2e-auth/partner-portal.spec.ts :: a listing that already has an owner goes to an ownership review
  - e2e-auth/partner-evidence.spec.ts :: PARTNER-06
manual_qa: none
production: none
```

**As a** person who runs a business already claimed by someone else, **I want** to report “I own this business”, **so that** K’s can look into it.

Acceptance criteria:
- When I try to join a listing that already has an owner, Then I am offered the report instead of access (step 1).
- I add evidence: MST, business licence, or an email on the business domain (step 2).
- When I send it, Then I see “Under review” (step 3).

_Source: Flow 5 steps 1–3_

### US-5.2 · Keep access and be told about the report

```yaml
id: US-5.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [5]
canvas: [P14, Flow5-User-Stories]
rules: [BR-DISP-01]
decisions: [D99]
tests: []
manual_qa: none
production: none
```

**As the** current owner, **I want** to keep access and be told about the report, **so that** my page isn’t taken from me without a check.

Acceptance criteria:
- A dispute does not pause or change my page or my access.
- I am notified that a dispute was opened, without the reporter’s private evidence.

_Source: Flow 5 step 3_

### US-5.3 · Review each dispute with the evidence and the current owner side by side

```yaml
id: US-5.3
role: admin
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [5]
canvas: [A4, Flow5-User-Stories]
rules: [BR-DISP-03, BR-DISP-02]
decisions: [D99, D206]
tests:
  - e2e-auth/partner-evidence.spec.ts :: PARTNER-06
manual_qa: none
production: none
```

**As** K’s Admin, **I want** to review each dispute with the evidence and the current owner side by side, **so that** I can decide fairly.

Acceptance criteria:
- I choose Move access (step 5), Ask for more evidence (step 6) or Current owner keeps it (step 7); a reason is required.
- Both sides see the outcome; the reporter sees what more evidence is needed.

_Source: Flow 5 steps 4–7 · record “Admin decision + reason”_

### US-5.4 · Get access when my claim is accepted

```yaml
id: US-5.4
role: reporter
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [5]
canvas: [P14, P3, Flow5-User-Stories]
rules: [BR-DISP-03]
decisions: [D99]
tests: []
manual_qa: none
production: none
```

**As a** reporter whose claim is accepted, **I want** access to move to me, **so that** I can manage the page.

Acceptance criteria:
- Given Admin moved access, Then I become owner and the previous owner loses access and is told (step 5).

_Source: Flow 5 step 5 · End_

### US-5.5 · Dispute records to be restricted

```yaml
id: US-5.5
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [5]
canvas: [Flow5-User-Stories]
rules: [BR-DISP-02, BR-ACC-07]
decisions: [D206]
tests:
  - e2e-auth/partner-evidence.spec.ts :: PARTNER-06
manual_qa: none
production: none
```

**As** K’s, **I want** dispute records to be restricted, **so that** private evidence is seen only by the reporter and K’s Admin.

Acceptance criteria:
- Evidence and notes are never public and never shown to the current owner.
- Every decision is logged with who and when.

_Source: RECORDS lane · restricted_
