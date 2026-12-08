# EXP-PIL · Pilates studio profile

**Layer:** experience profile · **Experience:** `sport` (business type `pilates`) · **Flow:** 8, plus the shared Flows 1–7 and 9 · **Decisions:** D184, D198, D204, D191, D195 · **Code:** `src/lib/partner/content.ts` (`offerMissing`, `booksOnKs`), Pilates editor O3c, public page L8 / L8m

A profile says only what is **specific** to this type of business. Everything else comes from the shared capabilities in `../capabilities/`.

## Catalogue entities (what the owner lists)

| Entity | Fields today | Stored in |
| --- | --- | --- |
| Trial (`kind: trial`) | title, price, format, max people, equipment, duration, weekly times (`slots`, e.g. `tue-18:00`) or by appointment, booking link, “Customers book on K’s”, photo | `partner_publications.content.offers[]` (JSON) |
| Class (`kind: class`) | same as a trial | same |
| Package (`kind: package`) | title, price, sessions, validity in months, classes it covers | same |
| Studio facts | languages, equipment, audience, amenities, what to bring | `content.studio` |
| Media | up to 6 photos (the first is the banner), up to 6 video links | `content.photos`, `content.videos` |
| Q&A | suggested and own questions, with answers | `content.qa` (SB-QA) |

## Publication requirements

The shared rules apply: address and hours (BR-PUB-03). On top of those:
- a format on every trial and class (BR-PIL-01);
- weekly times or “by appointment” (BR-PIL-02);
- a booking method (BR-PIL-03).

## Booking model

- Trials and classes with weekly times can be booked on K’s (SB-BOOK): request or Book now, set per class.
- Capacity is the owner’s places per class. It defaults to the class’s max people.
- Payment is at the studio, a deposit, full prepayment, or a first-visit offer (SB-PAY).
- Packages are not booked on K’s; they are sold at the studio (BR-PIL-05, OD-07).

## Resource constraints

- **Modelled today:** places per class.
- **Not modelled:** instructors, rooms, equipment counts (number of reformers), and one-off session changes. A session is worked out from the weekly times, not stored (DISC-05). See [../technical/SCHEDULING_DATA_MODEL.md](../technical/SCHEDULING_DATA_MODEL.md).

## Industry rules

BR-PIL-01 … BR-PIL-05. Studio-fact presets can be extended by the owner (“Khác”). Video links must be the studio’s own posts on YouTube, TikTok, Facebook or Instagram; no uploads.

## Stories

### US-8.1 · Add my studio facts

```yaml
id: US-8.1
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [8]
canvas: [O3c, Flow8-User-Stories]
rules: [BR-PIL-04]
decisions: [D184]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
manual_qa: none
production: none
```

**As a** Pilates studio owner, **I want** to add my studio facts, **so that** customers know what to expect before they come.

Acceptance criteria:
- I can set languages, equipment, amenities and up to 6 photos (steps 1–2).

_Source: Flow 8 steps 1–2_

### US-8.2 · Add a trial and classes

```yaml
id: US-8.2
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [8]
canvas: [O3c, Flow8-User-Stories]
rules: [BR-PIL-01]
decisions: [D184]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
manual_qa: none
production: none
```

**As a** studio owner, **I want** to add a trial and classes, **so that** new customers can try us and book.

Acceptance criteria:
- Each class has format (mat / reformer / …), max people, equipment, duration and price (steps 3–4).
- A trial is shown first on my page.

_Source: Flow 8 steps 3–4_

### US-8.3 · Set a weekly schedule or “by appointment”

```yaml
id: US-8.3
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [8]
canvas: [O3c, Flow8-User-Stories]
rules: [BR-PIL-02]
decisions: [D184]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
manual_qa: none
production: none
```

**As a** studio owner, **I want** to set a weekly schedule or “by appointment”, **so that** customers see when classes run.

Acceptance criteria:
- I pick days and times per class, or mark it by appointment (step 5).

_Source: Flow 8 step 5_

### US-8.4 · Offer packages

```yaml
id: US-8.4
role: owner
requirement: approved
implemented: partial
priority: unset
phase: released
flows: [8]
canvas: [O3c, Flow8-User-Stories]
rules: [BR-PIL-05]
decisions: [D184, OD-07]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
manual_qa: none
production: none
```

**As a** studio owner, **I want** to offer packages, **so that** regular customers can buy several sessions.

Acceptance criteria:
- A package has number of sessions, validity, price and which classes it covers (step 6).

_Source: Flow 8 step 6_

> Note: Packages are listed and sold at the studio (D204); K’s does not track sessions used or validity.

### US-8.5 · Save a draft, preview and publish

```yaml
id: US-8.5
role: owner
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [8]
canvas: [O3c, O4, Flow8-User-Stories]
rules: [BR-PUB-01, BR-PUB-02]
decisions: [D184]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
manual_qa: none
production: none
```

**As a** studio owner, **I want** to save a draft, preview and publish, **so that** my changes go live when I’m ready.

Acceptance criteria:
- Same draft → preview → publish as Flow 6 (steps 7–9).

_Source: Flow 8 steps 7–9_

### US-8.6 · Check a Pilates page has class format, schedule and a booking link

```yaml
id: US-8.6
role: system
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [8]
canvas: [O3c, Flow8-User-Stories]
rules: [BR-PIL-01, BR-PIL-02, BR-PIL-03]
decisions: [D184]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
  - tests/unit/partner-content.test.ts :: page complete: address + hours for everyone
manual_qa: none
production: none
```

**As** K’s, **I want** to check a Pilates page has class format, schedule and a booking link, **so that** customers can actually book.

Acceptance criteria:
- Missing items are highlighted and nothing is published (step 10).
- The data is validated on the server before saving (step 11).

_Source: Flow 8 steps 10–11_

> Note: Same wording issue as US-6.6 — see DISC-02.

### US-8.7 · See the trial, classes with a weekly grid, packages and studio facts on one page

```yaml
id: US-8.7
role: customer
requirement: approved
implemented: yes
priority: unset
phase: released
flows: [8]
canvas: [L8, L8m, Flow8-User-Stories]
rules: [BR-PIL-04]
decisions: [D184]
tests:
  - e2e-auth/partner-portal.spec.ts :: Pilates studio: studio facts
manual_qa: none
production: none
```

**As a** customer, **I want** to see the trial, classes with a weekly grid, packages and studio facts on one page, **so that** I can choose and book quickly on my phone.

Acceptance criteria:
- Trial card on top, then classes with their week grid, packages, then studio info (steps 12–13).
- The phone layout shows the same order (L8m).
- Booking follows Flow 9 (Booking page).

_Source: Flow 8 steps 12–13_

## Instructors (added D210)

**Today:** there is no instructor record. A studio can say which languages its instructors speak (`instructorLanguages`,
a filter on the sport experience) and tag its audience (e.g. “Có huấn luyện viên nam”). The Passport model already
allows an `instructor` item type, but nothing creates one. Instructors as bookable resources are part of the proposed
scheduling model (technical/SCHEDULING_DATA_MODEL.md, `resource`).

### PIL-INST-01 · Show my instructors on my studio page

```yaml
id: PIL-INST-01
role: owner
requirement: proposed
implemented: no
priority: unset
phase: unset
flows: [8]
canvas: []
rules: [BR-PUB-01]
decisions: [OD-11]
depends_on: [US-8.5]
preconditions:
  - Each instructor agreed to be shown (name and photo are personal data).
permissions:
  - Owners and managers edit instructors; changes go through draft → preview → publish.
error_cases:
  - An instructor leaves → they are removed from the page and from future classes; past bookings keep the name.
  - A certification cannot be checked → it is shown as stated by the studio, never as verified.
tests: []
manual_qa: none
production: none
```

**As a** studio owner, **I want** to list my instructors with photo, languages, certifications and the classes they
teach, **so that** customers can choose a class by who teaches it.

Acceptance criteria:
- Given I add an instructor, When I publish, Then the public page shows them with the classes they teach.
- Given a class has an instructor, Then the class card names them.
- Given a customer filters by instructor language, Then only studios with an instructor speaking it match.

_Source: ChatGPT review (“add instructors”). Proposal only; whether instructors also become bookable resources
(one instructor cannot teach two sessions at once) is part of OD-11._
