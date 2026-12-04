// KEX-SEC-01 live check (docs/AUTH_CHECKLIST.md D2/D3) — signed-in parts, run by the Product Owner on their own machine.
// READ-ONLY on production: it opens /admin/, reads with the signed-in session, and sends only requests that must be
// refused or cannot change anything (staff RPCs with invalid/non-existent arguments, inserts with NOT NULL columns set
// to null, an update filtered on a non-existent id). It never grants a role and never stores credentials.
//
//   node scripts/live-admin-access-check.mjs --expect non-editor   # a normal customer account
//   node scripts/live-admin-access-check.mjs --expect editor       # the PO's staff account (user_roles editor/admin)
//
// Sign-in, either:
//   • manual (default): a visible browser opens /login/ with a throw-away profile; sign in any way (Google, email link,
//     password). The script continues as soon as the session exists (up to 5 minutes).
//   • password: KEX_EMAIL=… KEX_PASSWORD=… node scripts/live-admin-access-check.mjs --expect non-editor
//     (env vars are read at run time only; email/password accounts only).
// Options: --url https://k-s-experience.vercel.app (default) · --keep-session (skip the final sign-out check).
// KEX_SB_URL / KEX_SB_KEY override the Supabase URL + publishable key found in the site bundle (local test builds).
// Exit code 0 = every check passed, 1 = a check failed (the summary says which).
import { chromium } from "@playwright/test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const arg = (name, dflt) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : dflt; };
const EXPECT = arg("expect");
const SITE = arg("url", "https://k-s-experience.vercel.app").replace(/\/$/, "");
const KEEP = process.argv.includes("--keep-session");
if (!["non-editor", "editor"].includes(EXPECT)) { console.error("Usage: --expect non-editor | editor"); process.exit(2); }

const ADMIN_UI = ["admin-nav", "admin-kpis", "admin-modes", "admin-save", "admin-coverage", "admin-system", "admin-users", "admin-memberships"];
const DEEP_LINKS = ["", "#partners", "#users", "#system", "#catalogue", "#promotion", "#bookings"];
const STAFF_TABLES = ["user_roles", "partner_invitations", "partner_invitation_requests", "partner_payout_accounts", "promotion_topups", "promotion_ledger", "partner_business_submissions", "partner_transfers", "partner_disputes", "bookings"];
const Z = "00000000-0000-0000-0000-000000000000", NONE = "__kex_sec_probe_none__";
// Staff-only RPCs, each with arguments that make it fail even if the role check were missing.
const STAFF_RPCS = {
  staff_user_emails: { ids: [Z] },
  create_partner_invitation: { est: NONE, invite_email: "probe@invalid.invalid", note: "kex-sec-01 probe" },
  decline_partner_invitation_request: { req: Z, reason: "probe" },
  staff_credit_topup: { tid: Z },
  staff_verify_payout_account: { est: NONE, verified: false },
  staff_adjust_balance: { est: NONE, amt: 0, reason: "probe" },
  staff_save_promotion_settings: { v: "probe-not-an-object" },
  staff_set_booking_admin: { v: { max_first_visit_discount_pct: "not-a-number" } },
};

const results = [];
const check = (name, ok, detail = "") => { results.push({ check: name, result: ok ? "PASS" : "FAIL", detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  — ${detail}` : ""}`); };

/** The public Supabase URL + publishable key, read from the live bundle (both are public by design). */
async function publicConfig() {
  if (process.env.KEX_SB_URL && process.env.KEX_SB_KEY) return { url: process.env.KEX_SB_URL, key: process.env.KEX_SB_KEY }; // local mock runs
  const html = await (await fetch(`${SITE}/admin/`)).text();
  const chunks = [...new Set(html.match(/\/_next\/static\/[^"]+\.js/g) ?? [])];
  for (const c of chunks) {
    const js = await (await fetch(SITE + c)).text();
    const url = js.match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0];
    const key = js.match(/sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)?.[0];
    if (url && key) return { url, key };
  }
  throw new Error("Supabase URL / publishable key not found in the live bundle");
}

async function main() {
  const { url: SB, key: ANON } = await publicConfig();
  const ref = new URL(SB).hostname.split(".")[0];
  const storageKey = `sb-${ref}-auth-token`;
  const profile = await mkdtemp(join(tmpdir(), "kex-sec-01-"));
  const password = process.env.KEX_EMAIL && process.env.KEX_PASSWORD;
  const ctx = await chromium.launchPersistentContext(profile, { headless: Boolean(password), viewport: { width: 1280, height: 900 } });
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  const consoleErrors = [];
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
  try {
    if (password) {
      const r = await fetch(`${SB}/auth/v1/token?grant_type=password`, { method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ email: process.env.KEX_EMAIL, password: process.env.KEX_PASSWORD }) });
      const s = await r.json();
      if (!r.ok) throw new Error(`password sign-in refused: ${s.error_description ?? s.msg ?? r.status}`);
      s.expires_at ??= Math.floor(Date.now() / 1000) + s.expires_in;
      await page.goto(`${SITE}/`);
      await page.evaluate(([k, v]) => localStorage.setItem(k, v), [storageKey, JSON.stringify(s)]);
    } else {
      await page.goto(`${SITE}/login/`);
      console.log("Sign in in the browser window (any method). Waiting up to 5 minutes…");
      await page.waitForFunction((k) => Boolean(localStorage.getItem(k)), storageKey, { timeout: 300_000, polling: 1000 });
    }
    const session = JSON.parse(await page.evaluate((k) => localStorage.getItem(k), storageKey));
    const token = session.access_token, uid = session.user?.id;
    const rest = async (method, path, body) => {
      const r = await fetch(`${SB}${path}`, { method, headers: { apikey: ANON, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: body === undefined ? undefined : JSON.stringify(body) });
      const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = text; }
      return { status: r.status, json };
    };
    const isStaff = (await rest("POST", "/rest/v1/rpc/is_staff", {})).json === true;
    const isEditor = (await rest("POST", "/rest/v1/rpc/is_editor", {})).json === true;
    const editor = EXPECT === "editor";

    // 1. Database view of this account
    check(`is_staff() is ${editor}`, isStaff === editor, `is_staff=${isStaff} is_editor=${isEditor}`);
    if (editor) check("is_editor() is true (role editor or admin)", isEditor);

    // 2. Admin UI on the real site, every deep link
    for (const hash of DEEP_LINKS) {
      await page.goto(`${SITE}/admin/${hash}`, { waitUntil: "networkidle" });
      await page.waitForFunction(() => { const l = document.querySelector('[data-testid="admin-locked"]'); return !l || l.getAttribute("data-state") !== "checking"; }, null, { timeout: 20_000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const locked = page.getByTestId("admin-locked");
      const state = (await locked.count()) ? await locked.getAttribute("data-state") : null;
      const ui = {};
      for (const id of ADMIN_UI) ui[id] = await page.getByTestId(id).count();
      const shown = Object.entries(ui).filter(([, n]) => n > 0).map(([id]) => id);
      if (editor) check(`editor: /admin/${hash} opens the Admin Portal`, state === null && ui["admin-nav"] > 0, `locked=${state} shown=${shown.join(",")}`);
      else check(`non-editor: /admin/${hash} denied, no Admin tools`, state === "not-editor" && shown.length === 0, `locked=${state} shown=${shown.join(",") || "none"}`);
      if (hash === "") await page.screenshot({ path: join(process.cwd(), `kex-sec-01-${EXPECT}.png`), fullPage: true });
    }
    await page.goto(`${SITE}/settings/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const adminLink = await page.getByTestId("admin-link").count();
    if (!editor) check("non-editor: Settings shows no Admin link", adminLink === 0, `admin-link=${adminLink}`);
    else console.log(`info  editor: Settings admin-link count = ${adminLink}`);

    // 3. REST reads of staff-only tables with this session
    for (const t of STAFF_TABLES) {
      const r = await rest("GET", `/rest/v1/${t}?select=*&limit=50`);
      const n = Array.isArray(r.json) ? r.json.length : null;
      if (editor) { console.log(`info  editor: ${t} → ${r.status} rows=${n}`); continue; }
      // A customer may see only their own rows (user_roles: none; bookings / partner rows: only their own).
      const foreign = Array.isArray(r.json) ? r.json.filter((row) => !Object.values(row).includes(uid)).length : 0;
      check(`non-editor: ${t} shows no other accounts' rows`, n !== null ? (t === "user_roles" ? n === 0 : foreign === 0) : r.status === 401 || r.status === 403, `${r.status} rows=${n} not-own=${foreign}`);
    }
    const audit = await rest("GET", "/rest/v1/content_audit?select=id&order=id.desc&limit=1");
    if (!editor) check("non-editor: content_audit unreadable", Array.isArray(audit.json) && audit.json.length === 0, `${audit.status}`);

    // 4. Refused writes + staff RPCs (non-editor only; the editor run performs no writes at all)
    if (!editor) {
      for (const [fn, args] of Object.entries(STAFF_RPCS)) {
        const r = await rest("POST", `/rest/v1/rpc/${fn}`, args);
        check(`non-editor: rpc ${fn} refused`, r.status >= 400 && ["42501", "28000"].includes(r.json?.code), `${r.status} ${r.json?.code ?? ""} ${r.json?.message ?? ""}`);
      }
      const role = await rest("POST", "/rest/v1/user_roles", { user_id: uid, role: null });
      check("non-editor: insert into user_roles refused by RLS", role.json?.code === "42501", `${role.status} ${role.json?.code} ${role.json?.message ?? ""}`);
      const ins = await rest("POST", "/rest/v1/restaurants", { id: null, name: null, location: "SRID=4326;POINT(106.70 10.775)" });
      check("non-editor: insert into restaurants refused by RLS", ins.json?.code === "42501", `${ins.status} ${ins.json?.code} ${ins.json?.message ?? ""}`);
      const upd = await rest("PATCH", `/rest/v1/restaurants?id=eq.${NONE}`, { name: null });
      check("non-editor: update with a non-existent id changes nothing", upd.status === 204 || upd.json?.code === "42501", `${upd.status}`);
    }

    // 5. Sign-out from /admin/ returns to the guest state (D194)
    if (!KEEP) {
      await page.goto(`${SITE}/admin/`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Sign out" }).click({ timeout: 15_000 });
      await page.waitForTimeout(3000);
      const state = await page.getByTestId("admin-locked").getAttribute("data-state").catch(() => null);
      check("after sign-out /admin/ shows the guest state, no Admin tools", state === "guest" && (await page.getByTestId("admin-nav").count()) === 0, `locked=${state}`);
    }
    check("no console errors", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" | "));
  } finally {
    await ctx.close();
    await rm(profile, { recursive: true, force: true });
  }
  const failed = results.filter((r) => r.result === "FAIL");
  console.log(`\n${EXPECT}: ${results.length - failed.length}/${results.length} PASS${failed.length ? ` — FAILED: ${failed.map((f) => f.check).join("; ")}` : ""}`);
  console.log(`Screenshot: kex-sec-01-${EXPECT}.png (contains the account email — do not commit it)`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
