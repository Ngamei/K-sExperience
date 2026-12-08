# SB-TEAM · Team and manager access

**Layer:** shared business · **Flows:** Flow 7 · **Code:** D102 · Team section (T1–T5)

Owners invite managers; managers edit and publish but cannot run the team.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-7.1 · See my team and pending invites

```yaml
id: US-7.1
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [7]
canvas: [T1, Flow7-User-Stories]
rules: []
decisions: [D102]
tests:
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
manual_qa: none
production: none
```

**As an** owner, **I want** to see my team and pending invites, **so that** I know who can change my page.

Acceptance criteria:
- The Team section lists managers and pending invites with their dates (steps 1–2).

_Source: Flow 7 steps 1–2_

### US-7.2 · Invite a manager by email

```yaml
id: US-7.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [7]
canvas: [T1, T2, Flow7-User-Stories]
rules: [BR-TEAM-01]
decisions: [D102]
tests:
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
manual_qa: none
production: none
```

**As an** owner, **I want** to invite a manager by email, **so that** staff can keep the page up to date.

Acceptance criteria:
- I can have up to 10 open invites (step 3).
- The invite link is shown once, valid 7 days, for that email only (steps 4–5).

_Source: Flow 7 steps 3–5 · record “Invitation (hashed, 7-day)”_

### US-7.3 · Accept the invite with my own account

```yaml
id: US-7.3
role: manager
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [7]
canvas: [T3, Flow7-User-Stories]
rules: [BR-TEAM-01]
decisions: [D102]
tests:
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
manual_qa: none
production: none
```

**As a** manager, **I want** to accept the invite with my own account, **so that** I can help manage the page.

Acceptance criteria:
- Given I am signed in with the invited email, When I accept, Then I land on the public page, view only (steps 6–8).
- A different email, or a used or expired link, gives no access.

_Source: Flow 7 steps 6–8_

### US-7.4 · Edit and publish the page

```yaml
id: US-7.4
role: manager
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [7]
canvas: [T4, Flow7-User-Stories]
rules: [BR-TEAM-02]
decisions: [D102]
tests:
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
manual_qa: none
production: none
```

**As a** manager, **I want** to edit and publish the page, **so that** I can do the day-to-day updates.

Acceptance criteria:
- I can edit, preview and publish like the owner.
- I can’t invite, remove members or transfer ownership; the team list is read-only for me (step 9).

_Source: Flow 7 step 9_

### US-7.5 · Cancel an invite or remove a manager

```yaml
id: US-7.5
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [7]
canvas: [T5, Flow7-User-Stories]
rules: [BR-TEAM-03]
decisions: [D102]
tests:
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
manual_qa: none
production: none
```

**As an** owner, **I want** to cancel an invite or remove a manager, **so that** former staff lose access.

Acceptance criteria:
- Removing asks me to confirm (step 10).
- The manager loses access at once and is notified (steps 11–12).

_Source: Flow 7 steps 10–12 · record “Access removed + audit entry”_

### US-7.6 · Team permissions checked on the server

```yaml
id: US-7.6
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [7]
canvas: [Flow7-User-Stories]
rules: [BR-TEAM-02, BR-ACC-07]
decisions: [D102]
tests:
  - e2e-auth/partner-portal.spec.ts :: the owner invites a manager
manual_qa: none
production: none
```

**As** K’s, **I want** team permissions checked on the server, **so that** a manager can’t gain owner rights.

Acceptance criteria:
- Owner-only actions are refused for managers on the server, not just hidden.
- Every invite, acceptance and removal is logged.

_Source: RECORDS lane · D102_
