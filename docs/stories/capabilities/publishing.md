# SB-PUB · Business page publishing and editing

**Layer:** shared business · **Flows:** Flows 2, 4, 6 · **Code:** src/lib/partner/content.ts (pageMissing) · partner_page_missing() in SQL · Settings → Your business

Drafts, preview, completeness check, publish, version history, owner view and Admin moderation of a business page — the same for every business type. What “complete” means comes from each experience profile.

Business rules are in [../BUSINESS_RULES.md](../BUSINESS_RULES.md); story fields are explained in [../README.md](../README.md#story-format).

## Stories

### US-2.1 · Open my business from Settings → Your business

```yaml
id: US-2.1
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [O2, Flow2-User-Stories]
rules: [BR-PUB-08]
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner with access, **I want** to open my business from Settings → Your business, **so that** I can see whether my page is live and what to do next.

Acceptance criteria:
- When I open Your business, Then I see each branch with its state: live, draft, or not started.
- Given my page is already live, Then I go to editing it (Flow 4 / Flow 6) instead of this flow (step 3).

_Source: Flow 2 steps 1–3_

### US-2.2 · Complete my page in the same layout customers see

```yaml
id: US-2.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [O3, O3b, Flow2-User-Stories]
rules: [BR-PUB-08]
decisions: [D101, D184, D107, D108]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner, **I want** to complete my page in the same layout customers see, **so that** I know exactly how it will look.

Acceptance criteria:
- I edit business info (name, address, contact, hours) and my offer in place, without a separate form.
- When I save, Then the draft is kept privately and nothing public changes.
- Pilates: class format, schedule and booking link; restaurants: dishes; cafés: drinks (per experience).

_Source: Flow 2 step 4 · D101_

### US-2.3 · Preview my page as a customer

```yaml
id: US-2.3
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [O4, Flow2-User-Stories]
rules: []
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner, **I want** to preview my page as a customer, **so that** I can check it before anyone sees it.

Acceptance criteria:
- Preview shows the draft exactly as the public page, marked “Preview, not public”.
- From the preview I can go back to edit or publish (step 5–6).

_Source: Flow 2 step 5_

### US-2.4 · Save and come back later

```yaml
id: US-2.4
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [O2, Flow2-User-Stories]
rules: [BR-PUB-01]
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: one draft per branch
manual_qa: none
production: none
```

**As a** business owner who is not ready, **I want** to save and come back later, **so that** I don’t lose my work.

Acceptance criteria:
- When I choose not to publish now, Then I see “Draft saved” and the draft reopens from Settings (step 7).
- One draft per branch; reopening continues where I stopped.

_Source: Flow 2 step 7 · End · Draft saved_

### US-2.5 · Check the page is complete before it is published

```yaml
id: US-2.5
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [O3, O3b, Flow2-User-Stories]
rules: [BR-PUB-02, BR-PUB-03]
decisions: [D99]
tests:
  - tests/unit/partner-content.test.ts :: page complete: address + hours for everyone
manual_qa: none
production: none
```

**As** K’s, **I want** to check the page is complete before it is published, **so that** customers never see a half-empty business.

Acceptance criteria:
- Given a required field is missing, When the owner presses Publish, Then the missing fields are highlighted and nothing is published (step 8).
- Given the page is complete, Then it is published at once (step 9).
- The check runs on the server too, not only in the browser.

_Source: Flow 2 steps 6, 8_

### US-2.6 · Go live as Business ready when complete

```yaml
id: US-2.6
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [O5, L2, Flow2-User-Stories]
rules: [BR-PUB-04, BR-PUB-05]
decisions: [D99]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner, **I want** my page to go live as “Business ready” as soon as it is complete, **so that** customers can find and contact me without waiting for K’s.

Acceptance criteria:
- When I publish a complete page, Then it is public immediately with the Business ready status.
- I land back on the public page, view only (O5).
- No documents, no Admin approval step.

_Source: Flow 2 step 9 · End · Business ready · record “Published version + audit entry”_

### US-2.7 · See a “Đã xác minh liên hệ / Contact verified” badge on owner-managed pages

```yaml
id: US-2.7
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [2]
canvas: [L2, L7, Flow2-User-Stories]
rules: [BR-PUB-09, BR-PLAT-02]
decisions: [D99]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** customer, **I want** to see a “Đã xác minh liên hệ / Contact verified” badge on owner-managed pages, **so that** I know the business itself keeps the page up to date.

Acceptance criteria:
- The badge shows on Business ready pages only; sample pages never show it.
- The page shows the owner’s published details, not K’s research notes.

_Source: Flow 2 step 9_

### US-4.1 · Edit my live page in a draft

```yaml
id: US-4.1
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [O3, O3b, Flow4-User-Stories]
rules: [BR-PUB-01]
decisions: [D99, D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner, **I want** to edit my live page in a draft, **so that** customers keep seeing the current page until I publish.

Acceptance criteria:
- When I start editing, Then a draft is made from the live page; the live page is unchanged (steps 1–3).
- I can leave and continue the draft later.

_Source: Flow 4 steps 1–3_

### US-4.2 · Preview my changes before publishing

```yaml
id: US-4.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [O4, Flow4-User-Stories]
rules: []
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner, **I want** to preview my changes before publishing, **so that** I can see what will change.

Acceptance criteria:
- Preview shows the draft as customers will see it (steps 4–5).
- When I don’t publish, Then the draft is saved (End · Draft saved).

_Source: Flow 4 steps 4–6_

### US-4.3 · The same completeness check as first publishing

```yaml
id: US-4.3
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [O3, Flow4-User-Stories]
rules: [BR-PUB-02]
decisions: [D99]
tests:
  - tests/unit/partner-content.test.ts :: page complete: address + hours for everyone
manual_qa: none
production: none
```

**As** K’s, **I want** the same completeness check as first publishing, **so that** an edit can’t leave the page incomplete.

Acceptance criteria:
- Given a required field was removed, Then it is highlighted and the edit is not published (step 7).

_Source: Flow 4 step 7_

### US-4.4 · Change my business phone safely

```yaml
id: US-4.4
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [4]
canvas: [P4, Flow4-User-Stories]
rules: [BR-ACC-08]
decisions: [D105]
tests: []
manual_qa: none
production: none
```

**As a** business owner, **I want** to change my business phone safely, **so that** customers always reach the real business.

Acceptance criteria:
- A changed phone is published like any other field today.
- Confirming the new number by code is ⬜ future (Zalo ZNS / WhatsApp, D105).

_Source: Flow 4 steps 8–9_

> Note: Phone is published like any field today; confirming a new number by code is future.

### US-4.5 · My changes to go live at once with the previous version kept

```yaml
id: US-4.5
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [O5, L4, L6, Flow4-User-Stories]
rules: [BR-PUB-05]
decisions: [D99]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** business owner, **I want** my changes to go live at once with the previous version kept, **so that** a mistake can be undone.

Acceptance criteria:
- When I publish, Then the public page updates immediately (step 10).
- The previous version is kept with who published and when.

_Source: Flow 4 step 10 · record “Published version + previous version + audit entry”_

### US-4.6 · Be told when the business name or address changes

```yaml
id: US-4.6
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [4]
canvas: [P13, Flow4-User-Stories]
rules: [BR-PUB-06]
decisions: [D99, D105]
tests:
  - tests/unit/partner-content.test.ts :: detects changed fields and name/address changes
manual_qa: none
production: none
```

**As a** business owner or manager, **I want** to be told when the business name or address changes, **so that** I notice changes I did not make.

Acceptance criteria:
- Other owners and managers get an in-app notice today.
- Email / Zalo ZNS / WhatsApp alerts are ⬜ future (D105).

_Source: Flow 4 steps 11–12_

> Note: In-app notice built; e-mail / Zalo / WhatsApp alerts are future (D105).

### US-4.8 · Spot-check updates and act on “this isn’t me” reports

```yaml
id: US-4.8
role: admin
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [A6, Flow4-User-Stories]
rules: [BR-PUB-07]
decisions: [D99, D206]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
  - e2e-auth/partner-evidence.spec.ts :: PARTNER-15
manual_qa: none
production: none
```

**As** K’s Admin, **I want** to spot-check updates and act on “this isn’t me” reports, **so that** a wrong or abusive edit is removed quickly.

Acceptance criteria:
- I see recent studio updates with before / after.
- I can remove one update (the previous version returns) or hide the whole page; a reason is required.
- The owner is told what was removed and why.

_Source: Flow 4 steps 15–18 · record “Admin action + reason”_

### US-4.10 · Always see the latest published version

```yaml
id: US-4.10
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [4]
canvas: [L4, L6, Flow4-User-Stories]
rules: [BR-PUB-05]
decisions: [D99]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** customer, **I want** to always see the latest published version, **so that** hours, prices and classes are current.

Acceptance criteria:
- Drafts are never visible to customers.
- The page shows when it was last updated.

_Source: Flow 4 step 10_

### US-6.1 · Land on my public page with a short note

```yaml
id: US-6.1
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [6]
canvas: [O1, Flow6-User-Stories]
rules: [BR-PUB-08]
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As a** new owner who just accepted, **I want** to land on my public page with a short note, **so that** I see what customers see and know where to edit.

Acceptance criteria:
- After Accept I see my page view-only with a one-time note “Edit from Settings → Your business” (steps 1–2).
- The note doesn’t come back once dismissed.

_Source: Flow 6 steps 1–2_

### US-6.2 · Pick the branch I edit

```yaml
id: US-6.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [6]
canvas: [O2, Flow6-User-Stories]
rules: [BR-PUB-01]
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: one draft per branch
manual_qa: none
production: none
```

**As an** owner of several branches, **I want** to pick the branch I edit, **so that** changes go to the right place.

Acceptance criteria:
- Settings → Your business lists my branches with their draft / live state (step 3).
- Each branch has its own single draft (step 4).

_Source: Flow 6 steps 3–4, 7_

### US-6.3 · Edit the page in place and save

```yaml
id: US-6.3
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [6]
canvas: [O3, O3b, Flow6-User-Stories]
rules: []
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As an** owner, **I want** to edit the page in place and save, **so that** editing feels like changing the real page.

Acceptance criteria:
- I edit business info and content in the page layout (step 5).
- When I save, Then the draft is stored privately (step 6).

_Source: Flow 6 steps 5–6_

### US-6.4 · Be warned if someone else changed the draft

```yaml
id: US-6.4
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [6]
canvas: [O3, Flow6-User-Stories]
rules: [BR-PUB-01]
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: one draft per branch
manual_qa: none
production: none
```

**As an** owner sharing the page with managers, **I want** to be warned if someone else changed the draft, **so that** we don’t overwrite each other.

Acceptance criteria:
- Given the draft changed since I opened it, When I save, Then I see a conflict warning and choose to reload or keep mine (step 6a).

_Source: Flow 6 step 6a_

### US-6.5 · Preview and publish from the editor

```yaml
id: US-6.5
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [6]
canvas: [O4, O5, Flow6-User-Stories]
rules: [BR-PUB-08]
decisions: [D101]
tests:
  - e2e-auth/partner-portal.spec.ts :: owner claims, Admin invites, owner publishes
manual_qa: none
production: none
```

**As an** owner, **I want** to preview and publish from the editor, **so that** I finish in one place.

Acceptance criteria:
- Preview shows the draft as customers will see it (step 9).
- When I publish, Then I return to the public page, view only (step 11).

_Source: Flow 6 steps 8–9, 11_

### US-6.6 · Check completeness per experience before publishing

```yaml
id: US-6.6
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [6]
canvas: [O3b, Flow6-User-Stories]
rules: [BR-PUB-02, BR-PIL-01, BR-PIL-02, BR-PIL-03]
decisions: [D184, D198, D204]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
  - tests/unit/partner-content.test.ts :: page complete: address + hours for everyone
manual_qa: none
production: none
```

**As** K’s, **I want** to check completeness per experience before publishing, **so that** each type of business shows what customers need.

Acceptance criteria:
- Pilates: class format + schedule + booking link.
- Missing items are highlighted; nothing is published (step 10).

_Source: Flow 6 step 10_

> Note: Story text says “booking link”; the built rule accepts a booking link OR “Customers book on K’s” (D198) — see DISC-02.

### PUB-HIST-01 · See my page's history and restore an earlier version

```yaml
id: PUB-HIST-01
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [4]
canvas: []
rules: [BR-PUB-07]
decisions: []
depends_on: [US-4.8]
preconditions:
  - My page has been published at least twice.
permissions:
  - Owners restore; managers can see the history but not restore (proposal, to confirm with OD-06's permission split).
error_cases:
  - Restoring a version that lists a photo K’s removed must not bring that photo back (known limit of D206).
  - Restoring while someone else has a newer draft asks first, as with D101.
tests: []
manual_qa: none
production: none
```

**As an** owner, **I want** to see my last published versions and put one back, **so that** I can undo a mistake
without asking K’s.

Acceptance criteria:
- Given I open History, Then I see each published version with date, who published it and what changed.
- When I restore a version, Then it becomes a new draft that I preview and publish; nothing goes live without publishing.
- Given K’s removed something for a reason, Then restoring an older version does not bring it back.

_Source: ChatGPT review (“restore a previous version”). Today `partner_publication_history` keeps the last versions and
only K’s Admin uses it (“remove this update” puts the previous version back, US-4.8). The owner cannot see it._
