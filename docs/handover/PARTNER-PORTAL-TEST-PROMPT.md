# Partner Portal — independent test prompt (D99 · D100 · D101 · D117)

Copy everything below the line into a fresh QA session (Codex / ChatGPT with a browser, or a person). It tests what is
built so far end to end, on a phone and a laptop, and asks for evidence. Update it when the flows change.

---

You are the independent QA for **K's Experience**, a Ho Chi Minh City food & experience guide. Test the **Partner
Portal**: business owners claim a listing, K's Admin verifies them and sends an invitation, owners edit and publish
their page. Report what works, what fails, and what is confusing. Do not fix code.

## Setup

- Site: https://k-s-experience.vercel.app (production — Supabase project `aibainipwgqbluhnqepu`).
- **This is the live site.** Publishing changes a real public page. Use one test listing only (agree it with the PO
  first, e.g. a listing with no owner), and at the end remove your update from Admin → Partners → Studio updates.
  Never type real third-party phone numbers or emails; use `@mailinator.com` (or similar) addresses you control.
- Accounts you need (sign up at /signup/, confirm each email):
  - **A · Owner** — a new email.
  - **B · Stranger** — another new email.
  - **C · Admin** — needs the `admin` staff role; ask the PO to grant it (it is set in the database, not in the app).
- Devices: one phone browser (≈390 px wide) and one laptop browser. Test in **Vietnamese (VI)** and **English (EN)**.
- For every scenario record: ✅/❌, the steps, a screenshot, and the exact text of any error.

## Scenarios

### 1 · Customer / guest (signed out)
1. Open the test listing's page (Explore or Nearby → the place). Check: no edit buttons, no partner data, "Managed by
   K's Experience from public sources", a **Manage this business** (claim) link near the bottom.
2. Open `/partner/` and `/partner/invite/?token=abc` signed out → both ask you to sign in, show nothing private.
3. Open the place URL with `?preview=draft` added → looks exactly like the normal page (no "preview" bar).
4. Open a **sample** venue (labelled SAMPLE) → no working claim link.

### 2 · Ask for an invitation (Account A, Flow 1 · D100 form)
1. On the listing, tap **Manage this business** → you see the request form.
2. Validation: Send stays disabled until name + phone are filled and terms ticked; MST `12AB` keeps it disabled;
   shop link `javascript:alert(1)` is refused; contact email is pre-filled with your account email.
3. Change the contact email to another address → the form warns the invitation only works for the signed-in account.
4. Send → "Request sent · K's will call or email you within 2 working days…". No promise of an automatic email.
5. **Update my details** → change role to Owner, add MST `0312345678` → save; the same request is updated (no duplicate).
6. Settings → **Your business** row "Notifications & requests" shows the request by **business name** (not an id).

### 3 · Admin verifies and invites (Account C)
1. Admin → **Partners** → Invitation requests: A's request shows name, phone (tap to call), email, MST, best time.
2. Tick checklist items, reload the page → ticks are still there.
3. **Verify and send invite** stays disabled with a 1-character note; works with ≥5 characters. (Is the minimum
   clear on screen? Report if not.)
4. The one-time invite link appears once; after **Done** it cannot be shown again. Invitations tab lists it.
5. Decline path (use a second request from Account B): **Decline with reason** → B sees the reason in Notifications.
6. Account A (not staff) opens `/admin/` → "not staff — no access", no tools.

### 4 · Accept the invitation (Flow 1 · D101)
1. Open the link signed in as **B** → "You are signed in with a different email", Accept disabled.
2. Open it as **A**, tick terms, **Accept** → you land on the **public page** (view only) with a one-time note
   "You now manage … Settings → Your business". No edit buttons on the page; the claim link is gone for A.
3. Reload → the note does not come back after **Dismiss**.
4. Open the same link again → "already used". Revoke a second invite in Admin → it shows "cancelled".

### 5 · Edit, preview, publish (Account A, D101)
1. Settings → **Your business** → the branch row says "Not published yet" → opens the editor in the page layout
   (top bar "Editing … · no draft yet", bottom bar Save draft · Preview as customer · Publish).
2. Change phone, add a dish with price, type hours (`06:00–14:00`). Bottom bar shows "Unsaved changes" and what changed.
3. **Save draft** → "Draft saved HH:MM". Back in Settings the row says "Draft saved HH:MM · not published".
4. Open Settings on the **other device** (same account) → the same draft opens with your values.
5. **Preview as customer** → the real page with your draft and a bar "Preview of your draft · not public".
   In a signed-out window the page is unchanged.
6. Invalid input: hours `25:00–26:00`, website `ftp://x`, a map pin outside HCMC (e.g. 21.02, 105.85) → clear
   errors; publish refused for the pin. Empty hours on a listing with no researched hours → "Fill in before publishing".
7. **Publish** → back on the public page with "Published. Customers see this now." Signed-out: phone, dish (price as
   `95.000₫`), "From the business", **Contact verified** badge, a separate business date under Sources.
8. Change the business **name** → the editor warns everyone who manages it is notified; after publish a notification
   appears in Notifications & requests.

### 5b · Menus by business type (D106–D108)
1. Restaurant editor: menu title "Menu / Thực đơn", a new item starts as Dish. Search "Phở Sài" → pick **Phở Sài Gòn**
   (not Phở bò Hà Nội) → linked chip; add your version "Tái" → publish → the public page shows "Phở bò tái · Tái" and
   "See the dish in the catalogue" → opens `/dishes/pho-sai-gon/`. K's dish page itself is unchanged.
2. Nail salon (needs a nail listing; Nail & beauty is coming soon, so there is no public page): editor shows
   "Nail salon / Tiệm nail" and "Dịch vụ & mẫu"; Publish is blocked until there is a main service with a duration and a
   way to book. Add "Sơn gel tay" (group Tay, 45 min, Từ 150.000) + add-on "Đính đá" (per nail 10.000), tick walk-in →
   Publish → "customers will see it when this section launches". Preview as customer is disabled.

### 6 · Admin moderation
1. Admin → Studio updates → **Remove update** with a reason → public page goes back to K's data; A gets a
   notification with the reason; the Settings row status updates.
2. **Hide page** → owner's part disappears publicly; A sees "Hidden by K's"; A cannot unhide.

### 7 · Ownership transfer (owner only)
1. A (owner) → editor → Ownership → transfer to Account B's email with a reason → "Waiting for K's to verify".
2. Admin → Ownership transfers → approve → invite link → B accepts → B manages the branch; A no longer sees it in
   Settings and gets "not partner" on its editor URL.

### 7b · Team (D102)
1. A (owner) → editor → Ownership → **Team** → manager email (a new test account D) → **Create invite link** → the
   link is shown once; the invite appears as "Invited · expires …".
2. D opens the link signed in as D → Accept → lands on the page; D's editor shows the team (2 people) but no invite,
   remove or transfer controls; D can save and publish.
3. A **cancels** a second pending invite → its link now says "cancelled". A **removes** D (two-step) → D's editor
   says "You don't manage this business" and D gets a notification.
4. Admin → Partners → Invitations: the form has a Role choice (owner / manager).

### 7c · "My business isn't listed" (D117)
1. Account B: Settings → **Manage another business** → search a made-up name → **My business isn't listed** → **Add my business**.
2. Type the name of a real listing (e.g. "Cơm Tấm Ba Ghiền") → "Is it one of these?" appears; **This is mine** opens the normal claim; Send stays off until **Not one of these** is ticked. A Maps link that is not `https://` keeps Send off.
3. Use a new name, fill address + name + phone, tick terms → **Send to K's** → "Sent to K's … Nothing is public yet". `/partner/` lists it as "Waiting for K's"; **Withdraw** works on an open one.
4. Admin → Partners → **New businesses**: the row shows "possible duplicate" when it matches a listing; details, tap-to-call, checklist; **Link listing and send invite** needs a listing id and a ≥5-character note → one-time invite link. Decline with a reason → B sees the reason.
5. B accepts the link → lands on the place page; Settings → Your business shows **Verified business** on the branch. Another account sees none of B's submissions.

### 8 · Ownership dispute (Flow 5)
1. Account B (not a manager): Settings → **Manage another business** (or open `/partner/join/`) → search A's listing → open it. A listing that
   **has** an owner shows the ownership-review (dispute) form, not the request form. (Owned pages hide the claim link.)
2. Send evidence → "K's is checking". The current owner is notified but cannot read the evidence.
3. Admin → Ownership disputes: ask for more evidence → B adds evidence; decide "current owner keeps access" → B
   notified with the reason.

### 9 · Security spot checks
1. A opens `/partner/edit/?id=<another listing>` → "You don't manage this business".
2. Signed in as B (not a manager), open A's listing with `?preview=draft` → no draft shown.
3. If you can use the public anon key: try `insert` into `partner_access`, `update` on `partner_publications`, or
   calling `create_partner_invitation` → all refused.

### 10 · Look and language
1. Every screen above in **VI** and **EN**: no English left on the VI screens and no raw ids or codes.
2. Phone: nothing hidden behind the bottom tab bar (the editor's bottom bar sits above it), no sideways scrolling.

## Report format
A table: scenario · result · evidence (screenshot name) · notes. Then a short list of bugs (steps, expected, actual)
and a list of confusing moments, worst first.

---

## Known gaps (not bugs — not built yet or waiting for PO approval)

| Gap | Status |
| --- | --- |
| Invitations and notifications are **not emailed**; Admin sends the link by hand | Needs an email provider (PARTNER-03) |
| Phone verification is off | Future channels: Zalo ZNS or WhatsApp (PARTNER-02, D105) — no SMS |
| Photos and dispute evidence files | PARTNER-06 |
| A self-serve **draft listing** with its own public page before K's adds it (submissions work: D117) | PARTNER-04 |
| K's Partner (MST + bank check, paid plan) | PARTNER-05 |
| Partner terms wording | PARTNER-07 |
| Brands grouping branches, shared menu | PARTNER-10 (deferred) |
| Special hours, scheduled publish, discard draft, restore an older version | Discussed, not built |
| No separate staging site; tests run on production | See `docs/STAGING_RUNBOOK.md` |
