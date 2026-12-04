// D205 · Supabase Edge Function: send one booking e-mail (VI / EN) through Resend for a new email_outbox row.
//
// Called by a Supabase Database Webhook (Dashboard → Database → Webhooks): table public.email_outbox, event INSERT,
// type "Supabase Edge Functions" → notify-email, HTTP header  x-ks-hook-secret: <NOTIFY_HOOK_SECRET>.
// Body (Supabase's webhook format): { type: "INSERT", table: "email_outbox", record: { id, ... }, ... }.
//
// Secrets (Supabase → Edge Functions → Secrets; never in the repository):
//   NOTIFY_HOOK_SECRET  a long random string, the same value as the webhook header above
//   RESEND_API_KEY      Resend → API Keys (sending access)
//   EMAIL_FROM          e.g. "K's Experience <booking@your-verified-domain>" (a domain verified in Resend)
//   SITE_URL            optional, e.g. https://ks-experience.vercel.app — adds a button to the e-mail
// Until RESEND_API_KEY + EMAIL_FROM are set, rows are marked skipped ("not_configured") and nothing is sent.
// SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are injected by Supabase.
// Deploy (PO, once): supabase functions deploy notify-email --no-verify-jwt
import { createClient } from "jsr:@supabase/supabase-js@2";
import { renderBookingEmail } from "../_shared/email-templates.ts";

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

Deno.serve(async (req) => {
  const hook = Deno.env.get("NOTIFY_HOOK_SECRET") ?? "";
  if (!hook) return json(200, { ok: false, reason: "not_configured" });   // nothing set up yet: never fail the caller
  if (req.method !== "POST" || !sameSecret(req.headers.get("x-ks-hook-secret") ?? "", hook)) return json(401, { ok: false });
  let id: string | undefined;
  try { id = (await req.json())?.record?.id; } catch { /* below */ }
  if (!id || !/^[0-9a-f-]{36}$/.test(id)) return json(400, { ok: false, reason: "no_record_id" });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const done = (ok: boolean, reason: string | null) => sb.rpc("email_outbox_done", { outbox_id: id, ok, reason });

  const { data: row, error } = await sb.rpc("email_outbox_claim", { outbox_id: id });
  if (error) { console.error("email_outbox_claim failed", error.message); return json(500, { ok: false }); }
  if (!row) return json(200, { ok: true, reason: "already_handled" });
  if (row.skip) return json(200, { ok: true, reason: row.skip });

  const apiKey = Deno.env.get("RESEND_API_KEY") ?? "", from = Deno.env.get("EMAIL_FROM") ?? "";
  if (!apiKey || !from) { await done(false, "not_configured"); return json(200, { ok: false, reason: "not_configured" }); }

  const mail = renderBookingEmail({ kind: row.kind, locale: row.locale, booking: row.booking, siteUrl: Deno.env.get("SITE_URL") });
  if (!mail) { await done(false, "unknown_kind"); return json(200, { ok: false, reason: "unknown_kind" }); }

  // Resend: POST https://api.resend.com/emails, Authorization: Bearer <key>, JSON {from, to, subject, html, text}.
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    body: JSON.stringify({ from, to: [row.to], subject: mail.subject, html: mail.html, text: mail.text }),
  });
  if (!res.ok) {
    const why = `resend_${res.status}: ${(await res.text()).slice(0, 200)}`;
    await done(false, why);
    return json(200, { ok: false, reason: `resend_${res.status}` });
  }
  await done(true, null);
  return json(200, { ok: true });
});
