# SB-ONB · Partner onboarding and ownership transfer

**Layer:** shared business · **Flows:** Flows 1, 4 (transfer T1–T6) · **Code:** src/lib/partner/api.ts · src/app/partner/ · migrations 0019–0022, 0026 (invitations, requests, submissions)

How a business owner gets access to a listing: sign-in, finding or submitting the business, invitation requests, Admin invitations, accepting, and transferring ownership.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-1.1 · Sign in or create an account

```yaml
id: US-1.1
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [1]
canvas: [P1, P4, Flow1-User-Stories]
rules: [BR-ACC-08]
decisions: [D99, D105]
tests:
  - e2e-auth/accounts.spec.ts :: phone sign-in
  - e2e-auth/partner-portal.spec.ts :: signed-out visitors are asked to sign in
manual_qa: none
production: none
```

**As a** business owner, **I want** to sign in or create an account, **so that** I can manage my business on K’s.

Acceptance criteria:
- When I tap “Manage this business” or “Join”, then I sign in or create an account first.
- Given my email is not verified, then I get an email link and continue after opening it (steps 3–5).
- Phone verification by code is ⬜ future (Zalo ZNS / WhatsApp, D105); SMS is not used.

_Source: Flow 1 steps 1–5 · record “Email + phone verification + audit entry”_

> Note: Email verification built; owner phone verification by code is future (Zalo ZNS / WhatsApp, D105).

### US-1.2 · Find my listing and state my role

```yaml
id: US-1.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1]
canvas: [P2, Flow1-User-Stories]
rules: [BR-ACC-04, BR-ACC-06]
decisions: [D99]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
  - e2e-auth/partner-portal.spec.ts :: a listing that already has an owner goes to an ownership review
manual_qa: none
production: none
```

**As a** business owner whose business is already on K’s, **I want** to find my listing and state my role, **so that** I take over the existing page instead of creating a duplicate.

Acceptance criteria:
- I can search K’s-managed listings with no owner yet; an invite link pre-selects mine (step 7).
- I state my role (owner / manager) and accept the partner terms.
- Listings that already have an owner send me to the ownership dispute (Flow 5).

_Source: Flow 1 steps 6–7_

### US-1.3 · Ask K’s for one with my details

```yaml
id: US-1.3
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1]
canvas: [P2, Flow1-User-Stories]
rules: [BR-ACC-02]
decisions: [D100]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner without an invite, **I want** to ask K’s for one with my details, **so that** K’s can check I really run the business and contact me.

Acceptance criteria:
- The request form takes my name, phone, email, role, MST (optional), best time to call — no uploads.
- When I send it, then I see “K’s will call or email you within 2 working days”; sending again updates the same request.
- My request and its status show in Settings → Your business.

_Source: Flow 1 step 11 · D100_

### US-1.4 · Verify a request and send a one-time invite link

```yaml
id: US-1.4
role: admin
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1]
canvas: [A1, A2, A3, A8, Flow1-User-Stories]
rules: [BR-ACC-01, BR-ACC-03]
decisions: [D99, D100]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As** K’s Admin, **I want** to verify a request and send a one-time invite link, **so that** only the real owner gets access.

Acceptance criteria:
- I see each request with tap-to-call phone, email, MST, a checklist that survives reload, and a note (min. 5 characters) before inviting.
- The invite link is shown once, valid 7 days, for that email only; I can revoke it.
- I can decline with a reason the requester sees.

_Source: Flow 1 steps 0, 11 · record “Invitation record (hashed code, 7-day expiry)”_

### US-1.5 · Accept it in one tap

```yaml
id: US-1.5
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1]
canvas: [P1, O1, Flow1-User-Stories]
rules: [BR-ACC-01, BR-PUB-08]
decisions: [D99, D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner with an invite link, **I want** to accept it in one tap, **so that** I can start managing my page straight away.

Acceptance criteria:
- Given the link is valid, unused and for my signed-in email, when I tick the terms and Accept, then I get access to that branch (step 10).
- A different email, a used, expired or cancelled link shows a clear message and no access.
- After accepting I land on my public page, view only, with a one-time note (Flow 6).

_Source: Flow 1 steps 8–10, 16 · record “Partner access record + audit entry”_

### US-1.6 · Tell K’s about it

```yaml
id: US-1.6
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1]
canvas: [P2, Flow1-User-Stories]
rules: [BR-ACC-05, BR-PLAT-03]
decisions: [D117]
tests:
  - e2e-auth/partner-new-business.spec.ts :: not listed → duplicate check
  - e2e-auth/partner-new-business.spec.ts :: a declined submission shows its reason
manual_qa: none
production: none
```

**As a** business owner whose business is not on K’s yet, **I want** to tell K’s about it, **so that** it can be added and given to me.

Acceptance criteria:
- I enter the name, address, type and contact; required fields, inside HCMC and duplicate checks highlight what to fix (steps 12–14).
- Today this is a submission K’s reviews, not a page I publish myself (D117).
- Nothing is public until K’s creates the listing.

_Source: Flow 1 steps 12–15 · D117 · record “Draft listing (private) + audit entry”_

> Note: Built as a submission K’s reviews (D117). The canvas board P2 still marks steps 12–15 as not built — see DISC-01.

### US-4.9 · Hand my business to a new owner

```yaml
id: US-4.9
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [P8, A5, A2, A3, P1, Flow4-User-Stories]
rules: [BR-ACC-01, BR-ACC-07]
decisions: [D99]
tests: []
manual_qa: none
production: none
```

**As a** business owner, **I want** to hand my business to a new owner, **so that** the page stays with the business when it changes hands.

Acceptance criteria:
- I send a transfer request with the new owner’s email (T1–T2); I can see it was sent or declined (T6).
- K’s Admin verifies the transfer (T3) and sends the new owner a one-time invite (T4).
- When the new owner accepts (T5), Then access moves and I am told.

_Source: Flow 4 transfer T1–T6_

> Note: Transfer screens P8 / A5 are marked built on the canvas; no automated test covers the full transfer yet.
