# Payments auto-confirm + booking e-mails (D205, migration 0042)

The PO approved "the easiest setup" on 04/12/2026 for two things:

1. **Auto-confirm** a prepaid booking when the customer's VietQR transfer reaches the **studio's own** bank account.
2. **Booking e-mails** for studios and customers.

K's never holds booking money (D199). Money goes from the customer straight to the studio. Everything here only *reads* that a transfer happened. The manual **"Đã nhận tiền / Received"** button stays as the fallback.

## 1. What was chosen and why

### Auto-confirm: SePay, connected by each studio

| | SePay | Casso | payOS |
| --- | --- | --- | --- |
| What it watches | Every incoming transfer on a linked bank account. Personal accounts link from my.sepay.vn → Ngân hàng → Kết nối tài khoản. | Every incoming transfer on a linked account. | Its own **payment links** (an `orderCode` per payment). We found no doc saying a plain VietQR transfer with our own code fires the webhook. |
| Who signs up | Each studio links **its own** account in **its own** SePay account and adds K's webhook URL there. | Each studio, the same way. | Each studio would need a payOS channel. K's would also have to create payment links with the studio's keys. |
| Webhook auth | **API Key**: SePay sends `Authorization: Apikey <key>`. The studio types the key into its webhook form. | HMAC-SHA512 in the `X-Casso-Signature: t=…,v1=…` header. The way the signed string is built is only described by a third party, not in Casso's docs. | Checksum over the data fields with a per-channel checksum key. |
| Payload | `id`, `gateway`, `transactionDate`, `accountNumber`, `subAccount`, `code`, `content`, `transferType` (`in` / `out`), `transferAmount`, `accumulated`, `referenceCode`, `description` | An array of transactions | `orderCode`, `amount`, `description`, `accountNumber`, `reference`, … |
| Retries | Until HTTP 200/201 with `{"success": true}`. The same `id` is resent each time. | Not checked | Not checked |
| Cost | **Not verified** — sepay.vn/bang-gia.html could not be opened from the build environment. Third-party pages mention a free plan with a monthly transaction quota. The studio pays SePay directly, if anything. | Not verified (third-party: free under 30 transactions/month) | Advertised as free for some banks (payos.vn); not verified |

**Why SePay:**

- It matches *any* transfer to the studio's account, so it fits our existing flow: VietQR to the studio, message = the booking code without the dash, e.g. `KS8F3K2`.
- Its API-Key auth lets each studio paste one key per webhook, with no signing code.
- Its transaction `id` gives us idempotency for free.
- Casso is the runner-up, but its signature rules are not confirmed in its own docs.
- payOS confirms payment-link orders, not arbitrary transfers.

**How a studio is identified:**

- K's generates a **separate key for each studio**: `ks` + 40 hex characters, so only letters and digits.
- The key is shown to the owner **once**. Only its SHA-256 hash is stored in `payment_autoconfirm.key_hash`.
- The key tells us which studio is calling.
- So the Edge Function needs **no secret of its own**. It only uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, which Supabase injects automatically.

**What must match before a booking is confirmed** (`booking_auto_confirm`, service_role only):

1. The key belongs to a studio that has auto-confirm turned **on**.
2. The receiving account (`accountNumber`) is **that studio's payout account**.
3. The message (`code` / `content` / `description`) contains a booking code of **that studio**.
4. The amount is **exactly** `amount_due_vnd`.
5. The booking is `held` or `awaiting_payment`, or `expired`-but-unpaid while the class still has room (0039's `booking_confirm_paid`).

Then:

- The booking becomes `confirmed`.
- The promotion charge (D190) runs exactly once.
- The studio gets the in-app notice **"booking-auto-paid"** and an e-mail.

Anything else is logged in `payment_events` with an outcome and **never confirmed**: `amount_mismatch`, `account_mismatch`, `no_booking`, `disabled`, `already_paid`, `refused:full`, … The same SePay `id` again → `duplicate`. An unknown key → HTTP 401 and **not logged**, so nobody can fill the log or pre-claim a transaction id.

### E-mail: Resend from a Supabase Edge Function

- **Resend:**
  - Free plan: 3,000 e-mails/month, 100/day, 1 domain.
  - Source: resend.com/pricing, read through search results on 04/12/2026, because the page itself could not be opened from the build environment.
  - The sandbox sender `onboarding@resend.dev` only delivers to the Resend account's own address, so **a domain must be verified** before customers get mail.
  - API: `POST https://api.resend.com/emails` with `Authorization: Bearer <key>` and JSON `from` / `to` / `subject` / `html`. This is the same call Supabase's own guide uses.
- **Supabase Database Webhooks:**
  - They are a wrapper around triggers and the `pg_net` extension (Supabase docs).
  - Edge Function free tier: 500,000 invocations (Supabase pricing docs).
  - No other paid service is needed.
- **Zalo ZNS: later, not built.** It needs a verified Zalo Official Account, and Zalo must approve every template before use.

**How it flows:**

1. Triggers write one `email_outbox` row per e-mail:
   - **Studio:** every booking notice it already gets in the app — requested, instant, accepted, cancelled, paid ("I've paid") and auto-paid. Every owner and manager gets one.
   - **Customer:** confirmed, suggested, declined, awaiting payment, expired, cancelled by the studio.
2. A **Database Webhook** on INSERT calls `notify-email`.
3. `notify-email` claims the row. It is skipped if the person turned e-mails off (**Profile → "E-mail me about my bookings"**, `user_profiles.email_notifications`, on by default) or has no e-mail address.
4. It renders the VI or EN template (the person's locale; default VI) and sends it through Resend.
5. **Before the PO sets the secrets nothing is sent and nothing breaks.** The rows are marked `skipped` / `not_configured`.

## 2. PO setup checklist (one time)

**A. Deploy the two Edge Functions.**

- CI cannot do this today: it only has `SUPABASE_DB_URL`, and `supabase functions deploy` needs a Supabase **personal access token**. We did not add a GitHub secret.
- After PR merge, run from a computer with the Supabase CLI:

  ```bash
  supabase login                                   # once
  supabase functions deploy payment-webhook --no-verify-jwt --project-ref aibainipwgqbluhnqepu
  supabase functions deploy notify-email   --no-verify-jwt --project-ref aibainipwgqbluhnqepu
  ```

- `--no-verify-jwt` is needed because SePay and the database webhook do not send a Supabase user token. Each function checks its own key or secret instead.
- Newer CLIs also accept `--remote=<ref>` in place of `--project-ref`.
- To deploy from CI later: add `SUPABASE_ACCESS_TOKEN` to the GitHub `production` environment, then add the same two commands to `.github/workflows/supabase-deploy.yml`. That is a PO decision.

**B. E-mail (Resend).**

1. Create an account at resend.com, then **Domains → Add domain**. Add the DNS records it shows at your domain registrar and wait for "Verified".
2. Go to **API Keys → Create API key**, with sending access.
3. In **Supabase → Edge Functions → Secrets**, add:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | the key from step 2 |
   | `EMAIL_FROM` | e.g. `K's Experience <booking@your-domain>`, an address on the verified domain |
   | `NOTIFY_HOOK_SECRET` | a long random string, e.g. the output of `openssl rand -hex 32` |
   | `SITE_URL` | *optional*, the public app URL, e.g. `https://…vercel.app`. Adds a button to each e-mail. |

4. Go to **Supabase → Database → Webhooks → Create a new hook**:
   - Table `public.email_outbox`, event **Insert**.
   - Type **Supabase Edge Functions** → `notify-email`, method POST.
   - Add an HTTP header `x-ks-hook-secret` with the same value as `NOTIFY_HOOK_SECRET`.
5. Test: make a booking with a test account. Check `email_outbox` (Table editor, staff) — the row should read `status = sent`. Check the inbox.

**C. Auto-confirm (SePay)** — K's itself needs **no** SePay account and no secret. Each studio that wants it does the following (the steps are also shown in the portal):

1. Sign up at **my.sepay.vn**. Link the **same** bank account as the studio's payout account in K's (Ngân hàng → Kết nối tài khoản).
2. In SePay go to **Webhooks → Thêm webhook**:
   - URL: shown in the portal, `https://aibainipwgqbluhnqepu.supabase.co/functions/v1/payment-webhook`.
   - Event: money in.
   - **Kiểu chứng thực:** API Key.
3. In K's portal, **Đặt chỗ → Tự xác nhận khi tiền về**, tap **Tạo khóa mới**. Copy the key, paste it into SePay's API Key field and save.
4. Back in K's, tap **Bật tự xác nhận**. Test with a small real booking. The portal shows "Last call from SePay … · confirmed".
5. *Optional:* in SePay → Cấu trúc mã thanh toán, set the prefix `KS`. SePay then fills its `code` field. Not required, because we also read the message text.

The SePay fee, if any, is paid by the studio to SePay. The owner can turn auto-confirm off at any time, and "Đã nhận tiền" always works.

## 3. Secrets and keys (names only — values never go in the repository)

| Where | Name | Used by |
| --- | --- | --- |
| Supabase Edge Function secrets | `RESEND_API_KEY`, `EMAIL_FROM`, `NOTIFY_HOOK_SECRET`, `SITE_URL` (optional) | `notify-email` |
| Injected by Supabase | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | both functions (server-side only, never in the browser) |
| Database, hashed | `payment_autoconfirm.key_hash` (SHA-256 of each studio's SePay API key) | `booking_auto_confirm` |
| Database webhook header | `x-ks-hook-secret` = `NOTIFY_HOOK_SECRET` | `notify-email` |

## 4. Known limits

- **A row stuck in `sending`.** If `notify-email` crashes between claiming a row and sending it, the row stays `sending`. Re-sending it is a manual staff step for now (BOOK-07 follow-up).
- **SePay's `subAccount`.** SePay may report a virtual account in `subAccount`. We compare `accountNumber` with the studio's payout account, so a studio that receives on a virtual account must enter that number as its payout account.
- **Verbatim docs.** The SePay docs pages, sepay.vn pricing, resend.com and payos.vn could not be opened from the build environment (blocked by its proxy). The SePay sample payload in the tests is copied verbatim from SePay's own GitHub (`sepayvn/laravel-sepay` README). The other facts come from search results and Supabase's docs source; see `docs/DATA_SOURCES.md`.
- **Pricing.** Check sepay.vn/bang-gia.html and resend.com/pricing before telling studios what it costs.

## 5. Sources (checked 04/12/2026)

**SePay**

- Webhook integration and fields: https://developer.sepay.vn/en/sepay-webhooks/tich-hop-webhook, https://docs.sepay.vn/tich-hop-webhooks.html
- API Key auth: https://developer.sepay.vn/en/sepay-webhooks/xac-thuc
- Retries: https://developer.sepay.vn/en/sepay-webhooks/xu-ly-loi
- Payment code: https://developer.sepay.vn/en/sepay-webhooks/cau-hinh-ma-thanh-toan
- Bank linking: https://docs.sepay.vn/cau-hinh-tai-khoan-ngan-hang.html
- Verbatim sample payload and dashboard steps: https://github.com/sepayvn/laravel-sepay (README)
- Pricing: https://sepay.vn/bang-gia.html (not opened)

**Casso**

- https://developer.casso.vn/webhook/gia-lap-giao-dich-den
- https://developer.casso.vn/english-v2-new/webhook

**payOS**

- https://payos.vn/
- https://payos.vn/thu-ho/
- https://www.npmjs.com/package/@payos/node

**Resend**

- https://resend.com/pricing
- https://resend.com/docs/knowledge-base/403-error-resend-dev-domain
- Supabase's Resend guide: https://supabase.com/docs/guides/functions/examples/send-emails

**Supabase**

- Database webhooks: https://supabase.com/docs/guides/database/webhooks
- Function secrets: https://supabase.com/docs/guides/functions/secrets
- Function auth / `verify_jwt`: https://supabase.com/docs/guides/functions/auth
- Deploy: https://supabase.com/docs/guides/functions/deploy
- Pricing: https://supabase.com/docs/guides/functions/pricing

**Zalo ZNS** (third-party sources)

- https://www.infobip.com/docs/zalo/compliance-guidelines
- https://www.infobip.com/docs/zalo/message-templates
