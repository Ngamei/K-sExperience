# PF-SEC · Access control, audit and privacy

**Layer:** platform foundation · **Flows:** all · **Code:** Supabase RLS + security-definer RPCs · tests/db/rls.sql · KEX-SEC decisions

Server-side permission checks, audit entries, sample-data isolation and personal-data rules that every capability relies on.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-1.7 · Record and check every invite, acceptance and request on the server

```yaml
id: US-1.7
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1]
canvas: [Flow1-User-Stories]
rules: [BR-ACC-01, BR-ACC-07, BR-ACC-06]
decisions: [D99, D100, D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: signed-out visitors are asked to sign in
manual_qa: none
production: none
```

**As** K’s, **I want** every invite, acceptance and request to be recorded and checked on the server, **so that** access can never be granted by a forged link or a different account.

Acceptance criteria:
- Invite codes are stored hashed; a link works once, for one email, within 7 days.
- Every access change writes an audit entry (who, what, when).
- Guests and other accounts see no partner data; sample listings can’t be claimed.

_Source: RECORDS lane · security checks (D99–D101)_

### US-9.12 · Bookings to protect privacy and never use samples as real

```yaml
id: US-9.12
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: [Flow9-User-Stories]
rules: [BR-BOOK-12, BR-BOOK-13, BR-PLAT-02]
decisions: [D189, D187]
tests:
  - e2e-auth/bookings.spec.ts :: guests are asked to sign in before booking
manual_qa: none
production: none
```

**As** K’s, **I want** bookings to protect privacy and never use samples as real, **so that** customers can trust K’s.

Acceptance criteria:
- Studios see name + note; the phone only if the customer chose to share it (Decree 13).
- K’s stores no card or bank details of customers.
- Sample pages can only be booked by their test group and K’s, and never give a Passport stamp.

_Source: RECORDS lane · rules 1, 3, 7_
