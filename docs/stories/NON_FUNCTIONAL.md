# Non-functional requirements (NFR-…)

**Added:** D210, 08/12/2026. These are the qualities every feature must have, whichever experience or flow it belongs
to. They are written as stories, so `npm run stories:coverage` tracks them with the same five levels.

- **Approved** NFRs come from rules already in force (AGENTS.md, PRD, decisions).
- **Proposed** NFRs are new targets (accessibility, speed). They need the PO's approval (OD-23) before they become
  release gates.

| ID | Quality | Requirement | Implemented | Evidence today |
| --- | --- | --- | --- | --- |
| NFR-MOB-01 | Phone first | approved | yes | Every Playwright suite runs a `desktop` and a `mobile` (Pixel 7) project |
| NFR-I18N-01 | Vietnamese and English | approved | partial | `src/lib/i18n/*-dict.ts`; e-mails tested in both; no check that every screen string has both |
| NFR-SEC-01 | Data access rules in the database | approved | yes | RLS + security-definer RPCs; `tests/db/rls.sql` |
| NFR-SEC-02 | No secrets in the repo or browser | approved | yes | AGENTS rule 7; only `NEXT_PUBLIC_*` in the app |
| NFR-DATA-01 | No made-up or sample data shown as real | approved | yes | AGENTS rules 1–3; `data:validate`; sample filters tested |
| NFR-DATA-02 | Money events are safe to repeat | approved | yes | D205: one confirmation per transfer, unknown keys refused |
| NFR-PRIV-01 | Privacy and data deletion | approved | yes | `/privacy`, `/data-deletion`; dispute evidence private (D206) |
| NFR-A11Y-01 | Accessibility target | proposed | no | Some `aria-*` checks in e2e; no automated accessibility audit |
| NFR-PERF-01 | Speed budget | proposed | no | Static export; no measured budget |

### NFR-MOB-01 · Every screen works on a phone

```yaml
id: NFR-MOB-01
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1, 2, 3, 4, 5, 6, 7, 8, 9]
canvas: []
rules: []
decisions: []
tests: []
manual_qa: none
production: none
```

**As a** customer or partner on my phone, **I want** every screen to fit and work, **so that** I never need a computer.

Acceptance criteria:
- Given a 390–412 px wide screen, Then nothing scrolls sideways and every action is reachable.
- Given any end-to-end test, Then it passes on both the desktop and the mobile project.

_Evidence: `playwright.config.ts`, `playwright.auth.config.ts`, `playwright.modules.config.ts` (projects desktop + mobile). Not linked to one test because every test runs on both._

### NFR-I18N-01 · Everything in Vietnamese and English

```yaml
id: NFR-I18N-01
role: system
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [1, 2, 3, 4, 5, 6, 7, 8, 9]
canvas: []
rules: []
decisions: []
error_cases:
  - A string missing in one language must fall back to the other, never to a key name.
tests:
  - tests/unit/email-templates.test.ts :: has a Vietnamese and an English e-mail for every outbox kind
manual_qa: none
production: none
```

**As a** Vietnamese or English speaker, **I want** every screen, message and e-mail in my language, **so that** I
understand everything I agree to.

Acceptance criteria:
- Given I switch language, Then every label, message and e-mail is in that language.
- Then dates, times (HCMC) and prices (₫) are written the local way.

_`partial`: the dictionaries exist and e-mails are tested in both languages, but no test checks that every screen
string has both. Adding that check is backlog STORY-09._

### NFR-SEC-01 · The database enforces who can see and change what

```yaml
id: NFR-SEC-01
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [1, 2, 3, 4, 5, 6, 7, 8, 9]
canvas: []
rules: [BR-PLAT-04]
decisions: []
error_cases:
  - A signed-out visitor or another business's partner asks for data → gets nothing.
tests:
  - e2e-auth/partner-portal.spec.ts :: signed-out visitors are asked to sign in
  - e2e-auth/bookings.spec.ts :: a customer cannot open the studio's Bookings tab
manual_qa: none
production: none
```

**As** K’s, **I want** every read and write checked by the database itself, **so that** a bug in a screen can never
leak another person's or business's data.

Acceptance criteria:
- Given any table with personal or business data, Then row-level security is on and writes go through checked functions.
- Given the RLS test suite (`tests/db/rls.sql`), Then it passes before every merge.

### NFR-SEC-02 · No secrets in the code or the browser

```yaml
id: NFR-SEC-02
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: []
canvas: []
rules: [BR-PLAT-01]
decisions: [D205]
tests: []
manual_qa: none
production: none
```

**As** K’s, **I want** keys kept out of the repository and the browser, **so that** nobody can copy them.

Acceptance criteria:
- Then only `NEXT_PUBLIC_*` values reach the browser; the service-role key never does.
- Then server keys (Resend, webhook secrets) live only in Supabase / Vercel settings; per-studio SePay keys are stored as hashes.

_Source: AGENTS.md rule 7; D205._

### NFR-DATA-01 · Nothing made up, samples always labelled

```yaml
id: NFR-DATA-01
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: []
canvas: []
rules: [BR-PLAT-02, BR-PLAT-03]
decisions: [D207]
tests:
  - tests/unit/food-logic.test.ts :: sample venues never count unless explicitly included
  - tests/unit/engine.test.ts :: ranks the best public status, hides samples and candidates
manual_qa: none
production: none
```

**As a** customer, **I want** every dish, place, price and time to be real, **so that** I can trust what I see.

Acceptance criteria:
- Then sample data is labelled “[SAMPLE]” and never appears in recommendations.
- Then a dish–venue link is “verified available” only with menu evidence and a check date.
- Given a place outside today's HCMC boundary, Then `npm run data:validate` fails.

_Source: AGENTS.md rules 1–5._

### NFR-DATA-02 · Payment events are safe to receive twice

```yaml
id: NFR-DATA-02
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [9]
canvas: []
rules: []
decisions: [D205]
error_cases:
  - The bank sends the same transfer twice → the booking is confirmed once and the promotion charged once.
  - The amount or account does not match → logged, never confirmed.
tests:
  - tests/unit/sepay-webhook.test.ts :: refuses anything else
  - e2e-auth/payments-notify.spec.ts :: a matching transfer confirms the held booking
manual_qa: none
production: none
```

**As a** studio, **I want** a payment confirmed exactly once, **so that** neither I nor the customer is charged or
credited twice.

Acceptance criteria:
- Given the same provider transaction arrives twice, Then the second is ignored.
- Given an amount, account or code that doesn't match, Then nothing is confirmed and the event is logged for the studio.

### NFR-PRIV-01 · Privacy notice and data deletion

```yaml
id: NFR-PRIV-01
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: []
canvas: []
rules: []
decisions: [D206]
tests: []
manual_qa: none
production: none
```

**As a** member, **I want** to read how my data is used and ask for it to be deleted, **so that** I stay in control.

Acceptance criteria:
- Then `/privacy` and `/data-deletion` are reachable without signing in.
- Then private files (dispute evidence) are never on a public page and are read only through short-lived links.

### NFR-A11Y-01 · Accessible to people using screen readers or the keyboard

```yaml
id: NFR-A11Y-01
role: system
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: []
canvas: []
rules: []
decisions: [OD-23]
tests: []
manual_qa: none
production: none
```

**As a** person with low vision or who cannot use a touch screen, **I want** every screen to work with a screen reader
and a keyboard, **so that** I can book and manage my business like anyone else.

Acceptance criteria (proposed target: WCAG 2.2 level AA):
- Then every button, field and image has a name a screen reader reads.
- Then text contrast meets AA in Light, Dark and Neon themes.
- Then an automated accessibility check runs on the main journeys in CI and has no serious issues.

_Today: some tests check `aria-*` attributes; there is no automated audit and no stated target._

### NFR-PERF-01 · Fast on a mid-range phone on 4G

```yaml
id: NFR-PERF-01
role: system
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: []
canvas: []
rules: []
decisions: [OD-23]
tests: []
manual_qa: none
production: none
```

**As a** customer on my phone, **I want** pages to open quickly, **so that** I don’t give up while choosing.

Acceptance criteria (proposed budget, to be measured before it is enforced):
- Then the main content of Explore, a place page and the booking sheet appears within 2.5 s on a mid-range phone on 4G.
- Then showing places left or a booking result takes under 1 s after the tap.

_Today: the site is a static export; nothing is measured._
