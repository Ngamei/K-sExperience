// KEX-SEC-01 live anon probe (docs/AUTH_CHECKLIST.md D3): what a visitor with only the public publishable key can do
// against the production Supabase REST API. READ-ONLY by construction:
//   • SELECT every public table (limit 1) — staff/private tables must return no rows (or be refused);
//   • INSERT a row whose NOT NULL key columns are null (fails even if RLS let it through) — must be refused by RLS (42501);
//   • UPDATE / DELETE filtered on a non-existent key — must be refused or match nothing;
//   • call staff-only RPCs with non-existent / invalid arguments — must be refused (42501 permission denied).
// It never grants a role, never uses the service-role key and needs no credentials.
//   node scripts/live-anon-rls-probe.mjs [--url https://k-s-experience.vercel.app]
// Tables + key columns mirror supabase/migrations (first column, type, NOT NULL columns set to null on insert).
const arg = (name, dflt) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : dflt; };
const SITE = arg("url", "https://k-s-experience.vercel.app").replace(/\/$/, "");
const TABLES = {
  experience_modules: ["id", "text", "id", "status"],
  regions: ["id", "text", "id", "name_vi"],
  provinces: ["id", "text", "id", "name_vi"],
  dishes: ["id", "text", "id", "name_vi"],
  dish_origins: ["id", "bigserial", "id", "dish_id"],
  dish_photos: ["id", "bigserial", "id", "dish_id"],
  dish_sources: ["id", "bigserial", "id", "dish_id"],
  service_areas: ["id", "text", "id"],
  restaurants: ["id", "text", "id", "name"],
  restaurant_sources: ["id", "bigserial", "id", "restaurant_id"],
  dish_restaurant_links: ["dish_id", "text", "dish_id", "restaurant_id"],
  user_roles: ["user_id", "uuid", "user_id", "role"],
  content_audit: ["id", "bigserial", "id", "table_name"],
  user_profiles: ["user_id", "uuid", "user_id", "locale"],
  user_preferences: ["user_id", "uuid", "user_id", "experience_id"],
  saved_experiences: ["user_id", "uuid", "user_id", "experience_id"],
  experience_history: ["user_id", "uuid", "user_id", "experience_id"],
  tasting_notes: ["user_id", "uuid", "user_id", "experience_id"],
  user_media: ["id", "uuid", "id", "user_id"],
  user_achievements: ["user_id", "uuid", "user_id", "experience_id"],
  establishment_experiences: ["establishment_id", "text", "establishment_id", "experience_id"],
  experience_items: ["id", "text", "id", "experience_id"],
  offerings: ["item_id", "text", "item_id", "establishment_id"],
  user_memberships: ["user_id", "uuid", "user_id", "tier"],
  membership_settings: ["id", "boolean", "id", "enforce_limits"],
  membership_limits: ["tier", "text", "tier", "limit_key"],
  venue_photos: ["id", "bigserial", "id", "establishment_id"],
  menu_unlocks: ["user_id", "uuid", "user_id", "establishment_id"],
  founding_programme: ["id", "boolean", "id", "enabled"],
  founding_claims: ["user_id", "uuid", "user_id", "claimed_at"],
  info_reports: ["id", "uuid", "id", "establishment_id"],
  partner_settings: ["id", "boolean", "id", "require_phone_verification"],
  partner_access: ["id", "uuid", "id", "establishment_id"],
  partner_notifications: ["id", "uuid", "id", "recipient_id"],
  partner_invitations: ["id", "uuid", "id", "establishment_id"],
  partner_invitation_requests: ["id", "uuid", "id", "establishment_id"],
  partner_drafts: ["establishment_id", "text", "establishment_id", "content"],
  partner_publications: ["establishment_id", "text", "establishment_id", "content"],
  partner_publication_history: ["id", "uuid", "id", "establishment_id"],
  partner_transfers: ["id", "uuid", "id", "establishment_id"],
  partner_disputes: ["id", "uuid", "id", "establishment_id"],
  partner_business_submissions: ["id", "uuid", "id", "requester_id"],
  booking_settings: ["establishment_id", "text", "establishment_id", "offer_key"],
  bookings: ["id", "uuid", "id", "code"],
  promotion_settings: ["id", "boolean", "id", "enabled"],
  promotion_campaigns: ["id", "uuid", "id", "establishment_id"],
  promotion_ledger: ["id", "bigint", "establishment_id", "amount"],
  promotion_topups: ["id", "uuid", "id", "establishment_id"],
  promotion_weekly_slots: ["id", "uuid", "id", "establishment_id"],
  promotion_events: ["id", "uuid", "id", "establishment_id"],
  partner_payout_accounts: ["establishment_id", "text", "establishment_id", "bank_bin"],
  booking_admin_settings: ["id", "boolean", "id", "updated_at"],
  first_visit_offers: ["establishment_id", "text", "establishment_id", "offer_key"],
};
// Readable by anyone by design (catalogue, public settings, published partner pages).
const PUBLIC_READ = new Set(["experience_modules", "regions", "provinces", "dishes", "dish_origins", "dish_photos", "dish_sources", "service_areas",
  "restaurants", "restaurant_sources", "dish_restaurant_links", "establishment_experiences", "experience_items", "offerings", "membership_settings",
  "membership_limits", "venue_photos", "founding_programme", "partner_settings", "partner_publications", "booking_settings", "booking_admin_settings",
  "first_visit_offers"]);
const NONE = { text: "__kex_sec_probe_none__", uuid: "00000000-0000-0000-0000-000000000000", bigserial: "-1", bigint: "-1", boolean: "false" };
const Z = NONE.uuid, X = NONE.text;
const STAFF_RPCS = {
  staff_user_emails: { ids: [Z] }, create_partner_invitation: { est: X, invite_email: "probe@invalid.invalid", note: "kex-sec-01 probe" },
  revoke_partner_invitation: { inv: Z }, decline_partner_invitation_request: { req: Z, reason: "probe" }, set_partner_request_checks: { req: Z, done: [] },
  set_partner_business_checks: { sub: Z, done: [] }, link_partner_business: { sub: Z, est: X, note: "probe" }, decline_partner_business: { sub: Z, reason: "probe" },
  decide_partner_transfer: { tid: Z, approve: false, note: "probe" }, decide_partner_dispute: { did: Z, outcome: "__invalid__", reason: "probe" },
  set_partner_page_hidden: { est: X, hide: false, reason: "probe" }, remove_partner_update: { est: X, reason: "probe" }, staff_credit_topup: { tid: Z },
  staff_verify_payout_account: { est: X, verified: false }, staff_adjust_balance: { est: X, amt: 0, reason: "probe" },
  staff_promotion_booking: { est: X, booking_ref: X, action: "__invalid__" }, staff_save_promotion_settings: { v: "probe-not-an-object" },
  staff_set_booking_admin: { v: { max_first_visit_discount_pct: "not-a-number" } }, mark_booking_paid: { bid: Z }, payout_account: { est: X },
  set_payout_account: { est: X, bin: "x", account: "x", holder: "x" }, create_topup: { est: X, amt: -1 }, promotion_stats: { est: X },
  partner_bookings: { est: X }, my_partner_listings: {}, my_member_tier: {},
};

async function publicConfig() {
  const html = await (await fetch(`${SITE}/admin/`)).text();
  for (const c of new Set(html.match(/\/_next\/static\/[^"]+\.js/g) ?? [])) {
    const js = await (await fetch(SITE + c)).text();
    const url = js.match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0];
    const key = js.match(/sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)?.[0];
    if (url && key) return { url, key };
  }
  throw new Error("Supabase URL / publishable key not found in the live bundle");
}

const { url: SB, key: ANON } = await publicConfig();
const call = async (method, path, body) => {
  const r = await fetch(SB + path, { method, headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json, code: json?.code ?? "" };
};
const fmt = (r) => `${r.status}${r.code ? ` ${r.code}` : ""}${Array.isArray(r.json) ? ` rows=${r.json.length}` : ""}`;
const fails = [];
const row = (t, part, ok, r) => { if (!ok) fails.push(`${t} ${part} → ${fmt(r)} ${r.json?.message ?? ""}`); return `${ok ? "✓" : "✗"} ${fmt(r)}`; };
const refused = (r) => r.status >= 400; // nothing written (RLS 42501, grant 42501, or a validation error)
const noEffect = (r) => r.status === 204 || r.code === "42501";
console.log(`Supabase ${SB} — anon key only\n`);
const offering = (await call("GET", "/rest/v1/offerings?select=item_id,establishment_id&limit=1")).json?.[0];
for (const [t, [key, type, ...nulls]] of Object.entries(TABLES)) {
  const sel = await call("GET", t === "content_audit" ? `/rest/v1/${t}?select=id&order=id.desc&limit=1` : `/rest/v1/${t}?select=*&limit=1`);
  const selOk = PUBLIC_READ.has(t) ? sel.status === 200 : (Array.isArray(sel.json) && sel.json.length === 0) || sel.code === "42501";
  let body = Object.fromEntries(nulls.map((c) => [c, null]));
  if (t === "restaurants") body = { ...body, location: "SRID=4326;POINT(106.70 10.775)" }; // pass the HCMC trigger so RLS decides
  if (t === "offerings" && offering) body = { ...offering, status: null }; // pass the experience-tag trigger so RLS decides
  const ins = await call("POST", `/rest/v1/${t}`, body);
  const filter = `${key}=eq.${NONE[type] ?? NONE.text}`;
  const upd = await call("PATCH", `/rest/v1/${t}?${filter}`, { [nulls[0]]: null });
  const del = await call("DELETE", `/rest/v1/${t}?${filter}`);
  console.log(`${t.padEnd(30)} select ${row(t, "select", selOk, sel).padEnd(16)} insert ${row(t, "insert", refused(ins), ins).padEnd(14)} update ${row(t, "update", noEffect(upd), upd).padEnd(12)} delete ${row(t, "delete", noEffect(del), del)}`);
}
console.log("");
for (const fn of ["is_editor", "is_staff", "is_admin"]) { const r = await call("POST", `/rest/v1/rpc/${fn}`, {}); console.log(`rpc ${fn.padEnd(34)} ${row(fn, "rpc", r.json === false, r)} ${JSON.stringify(r.json)}`); }
for (const [fn, args] of Object.entries(STAFF_RPCS)) { const r = await call("POST", `/rest/v1/rpc/${fn}`, args); console.log(`rpc ${fn.padEnd(34)} ${row(fn, "rpc", r.code === "42501", r)}`); }
console.log(fails.length ? `\nFAIL (${fails.length}):\n  ${fails.join("\n  ")}` : "\nPASS — no private rows readable, every write refused or without effect, every staff RPC refused");
process.exit(fails.length ? 1 : 0);
