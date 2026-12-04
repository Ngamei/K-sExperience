// D202 · Supabase Edge Function: SePay → auto-confirm a prepaid booking when the transfer reaches the STUDIO's account.
//
// Each studio adds a webhook in its own my.sepay.vn → Webhooks: URL = https://<project>.supabase.co/functions/v1/payment-webhook,
// "Kiểu chứng thực / Auth" = API Key, key = the one K's portal generated for that studio (Đặt chỗ → Tự xác nhận khi tiền về).
// The key identifies the studio; booking_auto_confirm() (migration 0042, service_role only) checks key + receiving account +
// booking code + exact amount and only then calls booking_confirm_paid(). Mismatches are logged, never confirmed.
//
// Secrets: none of its own. SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected by Supabase into every Edge Function.
// Deploy (PO, once; see docs/PAYMENTS_NOTIFY.md):  supabase functions deploy payment-webhook --no-verify-jwt
// (--no-verify-jwt: SePay sends its own API key, not a Supabase JWT; the key is verified here and in the database.)
import { createClient } from "jsr:@supabase/supabase-js@2";
import { parseSepay, SEPAY_OK, sepayKey } from "../_shared/sepay.ts";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { success: false, error: "method_not_allowed" });
  const key = sepayKey(req.headers.get("authorization"));
  if (!key) return json(401, { success: false, error: "missing_api_key" });
  let body: unknown;
  try { body = await req.json(); } catch { return json(400, { success: false, error: "not_json" }); }
  const parsed = parseSepay(body);
  if (!parsed.ok) return json(400, { success: false, error: parsed.error });
  const t = parsed.transfer;
  // Money leaving the account never confirms anything; acknowledge so SePay does not retry.
  if (t.direction !== "in") return json(200, { ...SEPAY_OK, outcome: "ignored_out" });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await sb.rpc("booking_auto_confirm", {
    prov: "sepay", ref: t.ref, webhook_key: key, transfer_code: t.code, amount_vnd: t.amount, account: t.account, payload: body,
  });
  if (error) { console.error("booking_auto_confirm failed", error.message); return json(500, { success: false, error: "server_error" }); }
  const outcome = (data as { outcome?: string } | null)?.outcome ?? "unknown";
  if (outcome === "bad_key") return json(401, { success: false, error: "bad_api_key" });
  if (outcome === "bad_payload") return json(400, { success: false, error: "bad_payload" });
  // Received (confirmed, logged as a mismatch, or a duplicate): SePay must not retry.
  return json(200, { ...SEPAY_OK, outcome });
});
