// Minimal in-memory stand-in for Supabase Auth (GoTrue) + PostgREST, for end-to-end tests of the
// account flows only. Real security (RLS) is tested against PostgreSQL in `npm run test:db`.
import { createServer } from "node:http";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

const PORT = Number(process.argv[2] ?? 54321);
const PK = {
  saved_experiences: ["user_id", "experience_id", "item_type", "item_id", "collection"],
  experience_history: ["user_id", "experience_id", "item_type", "item_id", "action"],
  tasting_notes: ["user_id", "experience_id", "item_type", "item_id"],
  user_profiles: ["user_id"],
};
// 0020: real listings from the bundled data (the partner screens read the shared establishment table).
const RESTAURANTS = JSON.parse(readFileSync(new URL("../data/hcmc-restaurants.json", import.meta.url), "utf8")).restaurants
  .map((r) => ({ id: r.id, name: r.name, address: r.address, neighbourhood: r.neighbourhood, venue_type: r.venueType, is_sample: Boolean(r.isSample), opening_hours: r.openingHours ?? null, contact: r.contact ?? null }));
// Test-only fixture (never shipped): a nail salon so the D107 services editor can be exercised; "beauty" has no venues yet.
RESTAURANTS.push({ id: "test-nail-salon", name: "[TEST] Tiệm Nail Mẫu", address: "1 Đường Thử, Phường Bến Thành, TP. Hồ Chí Minh", neighbourhood: "Phường Bến Thành", venue_type: "nail salon", is_sample: false, opening_hours: { mon: [["09:00", "20:00"]], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }, contact: null,
  lon: 106.7, lat: 10.775, coordinate_precision: "street", attributes: { beautyTypes: ["nail-salon"] }, delivery_links: [], last_verified: "2026-11-30" });
// D109: the Nail & beauty module read path (experience_items + establishment_experiences) for the test salon only;
// other modules keep falling back to their bundled files, as before.
const BEAUTY_ITEMS = JSON.parse(readFileSync(new URL("../data/experiences/beauty.json", import.meta.url), "utf8")).items.map((i) => ({ id: i.id, experience_id: "beauty", name_vi: i.nameVi, name_en: i.nameEn, alt_names: i.altNames, category: i.category, attributes: i.attributes, description_vi: i.description.vi, description_en: i.description.en, photos: i.photos, sources: i.sources, verification_status: i.verification.status, dataset: i.dataset }));
const NAIL_TAG = { establishment_id: "test-nail-salon", experience_id: "beauty" };
// D184: the Thảo Điền Pilates studio from the bundled Sport data, so the Pilates editor and page can be exercised.
const PILATES_ID = "ufitu-pilates-thao-dien-3-38-quoc-huong";
{ const e = JSON.parse(readFileSync(new URL("../data/experiences/sport.json", import.meta.url), "utf8")).establishments.find((x) => x.id === PILATES_ID);
  RESTAURANTS.push({ id: e.id, name: e.name, address: e.address, neighbourhood: e.neighbourhood, venue_type: e.venueType, is_sample: false, opening_hours: e.openingHours ?? null, contact: e.contact ?? null }); }
const SPORT_TAG = { establishment_id: PILATES_ID, experience_id: "sport" };
// D187 (0031): one of K's labelled test businesses — a sample the PO / QA can take over to try the Pilates editor.
const SAMPLE_PILATES_ID = "sample-pilates-studio";
RESTAURANTS.push({ id: SAMPLE_PILATES_ID, name: "[SAMPLE] Studio Pilates thử nghiệm · K's test", address: "Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh", neighbourhood: "Phường Bến Thành", venue_type: "pilates studio", is_sample: true, opening_hours: null, contact: null });
// D190: coordinates for the sponsored card (the bundled data; the mock's restaurants rows above omit them).
const COORDS = Object.fromEntries(JSON.parse(readFileSync(new URL("../data/hcmc-restaurants.json", import.meta.url), "utf8")).restaurants.map((r) => [r.id, r.coordinates ?? [106.7, 10.77]]));
// D195: the labelled test boutique (0031) — photo upload for a non-Pilates type.
const SAMPLE_BOUTIQUE_ID = "sample-boutique";
RESTAURANTS.push({ id: SAMPLE_BOUTIQUE_ID, name: "[SAMPLE] Cửa hàng thử nghiệm · K's test", address: "Địa chỉ mẫu, không có thật · Quận 1, TP. Hồ Chí Minh", neighbourhood: "Phường Bến Thành", venue_type: "boutique", is_sample: true, opening_hours: null, contact: null });
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==", "base64");
const DISHES = (() => { const d = JSON.parse(readFileSync(new URL("../data/vietnamese-dishes.json", import.meta.url), "utf8")); return (Array.isArray(d) ? d : d.dishes).map((x) => ({ id: x.id, name_vi: x.nameVi, name_en: x.nameEn, family: x.family ?? null })); })();
let db;
const PROMO_DEFAULTS = () => ({ enabled: false, price_per_booking: null, price_per_tap: null, weekly_slot_price: null, max_weekly_slots_per_area: 2, default_daily_cap: null, topup_amounts: [], bank_bin: null, bank_account_no: null, bank_account_name: null, updated_at: new Date().toISOString() });
const reset = () => { db = { promo: { settings: PROMO_DEFAULTS(), ledger: [], topups: [], campaigns: [], slots: [], events: [] }, booking: { settings: {}, rows: [], payout: {}, firstVisit: {}, admin: { max_first_visit_discount_pct: 90 }, auto: {}, events: [] }, partner: { access: [], invitations: [], requests: [], submissions: [], drafts: {}, pubs: {}, history: [], notes: [], transfers: [], disputes: [] }, users: [], roles: {}, memberships: {}, refresh: {}, fail: false, reports: [], objects: {}, tables: { saved_experiences: [], experience_history: [], tasting_notes: [], user_profiles: [] } }; };
reset();

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const publicUser = (u) => { const p = u.phone ? "phone" : "email"; return { id: u.id, aud: "authenticated", role: "authenticated", email: u.email ?? "", phone: u.phone ?? "", email_confirmed_at: u.email ? u.created_at : undefined, phone_confirmed_at: u.phone ? u.created_at : undefined, created_at: u.created_at, app_metadata: { provider: p, providers: [p] }, user_metadata: u.meta ?? {}, identities: [{ id: u.id, provider: p, identity_data: u.phone ? { phone: u.phone } : { email: u.email } }] }; };
const session = (u) => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const access_token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: u.id, email: u.email, role: "authenticated", aud: "authenticated", exp })}.mock`;
  const refresh_token = randomUUID();
  db.refresh[refresh_token] = u.id;
  return { access_token, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token, user: publicUser(u) };
};
const subOf = (req) => {
  const t = (req.headers.authorization ?? "").replace(/^Bearer /, "").split(".")[1];
  try { return JSON.parse(Buffer.from(t, "base64url").toString()).sub ?? null; } catch { return null; }
};
// Honour PostgREST paging (offset + limit, as supabase-js .range() sends them). Ignoring the offset made a client that
// pages through >1000 rows receive the first page again and again, looping forever once the venues passed 1000.
const page = (list, url) => { const off = Number(url.searchParams.get("offset") ?? 0); return list.slice(off, off + Number(url.searchParams.get("limit") ?? 50)); };
const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS", "access-control-expose-headers": "*", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
};
const readBody = (req) => new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => r(d ? JSON.parse(d) : {})); });
const filters = (url) => [...url.searchParams].filter(([k]) => !["select", "on_conflict", "limit", "order", "offset"].includes(k)).map(([k, v]) => [k, v.replace(/^eq\./, "")]);
const match = (row, fs) => fs.every(([k, v]) => String(row[k]) === v);
const keyOf = (t, row) => PK[t].map((k) => row[k]).join("|");

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;
  if (req.method === "OPTIONS") return send(res, 204);
  // ---- test control -------------------------------------------------------------------------
  if (p === "/__reset") { reset(); return send(res, 200, { ok: true }); }
  if (p === "/__delay") { db.delay = Number(url.searchParams.get("ms") ?? 0); return send(res, 200, { delay: db.delay }); } // B2: slow network
  if (p === "/__fail") { db.fail = url.searchParams.get("on") === "1"; return send(res, 200, { fail: db.fail }); }
  if (p === "/__role") { // grant a role to a test identity (stands in for an admin inserting into user_roles)
    const u = db.users.find((x) => x.email === url.searchParams.get("email"));
    if (!u) return send(res, 404, { message: "no such user" });
    db.roles[u.id] = url.searchParams.get("role");
    return send(res, 200, { ok: true });
  }
  if (p === "/__membership") { // test entitlement (stands in for an admin writing user_memberships)
    const u = db.users.find((x) => x.email === url.searchParams.get("email"));
    if (!u) return send(res, 404, { message: "no such user" });
    db.memberships[u.id] = { user_id: u.id, tier: url.searchParams.get("tier"), source: "test", valid_until: null, updated_at: new Date().toISOString() };
    return send(res, 200, { ok: true });
  }
  if (p === "/__db") return send(res, 200, { users: db.users.map((u) => ({ id: u.id, email: u.email, phone: u.phone })), ...db.tables });
  // ---- auth ---------------------------------------------------------------------------------
  if (p === "/auth/v1/signup" && req.method === "POST") {
    const { email, password, data } = await readBody(req);
    if (db.users.some((u) => u.email === email)) return send(res, 422, { code: 422, error_code: "user_already_exists", msg: "User already registered" });
    const u = { id: randomUUID(), email, password, meta: data ?? {}, created_at: new Date().toISOString() };
    db.users.push(u);
    db.tables.user_profiles.push({ user_id: u.id, display_name: data?.display_name || email.split("@")[0], avatar_url: null, locale: "en", share_passport: false, email_notifications: true, created_at: u.created_at });
    return send(res, 200, session(u));
  }
  if (p === "/auth/v1/token" && req.method === "POST") {
    const body = await readBody(req);
    const gt = url.searchParams.get("grant_type");
    if (gt === "password") {
      const u = db.users.find((x) => x.email === body.email && x.password === body.password);
      return u ? send(res, 200, session(u)) : send(res, 400, { error: "invalid_grant", error_description: "Invalid login credentials", code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" });
    }
    if (gt === "refresh_token") {
      const u = db.users.find((x) => x.id === db.refresh[body.refresh_token]);
      return u ? send(res, 200, session(u)) : send(res, 400, { error: "invalid_grant", error_description: "Invalid refresh token" });
    }
  }
  if (p === "/auth/v1/user") {
    const u = db.users.find((x) => x.id === subOf(req));
    if (!u) return send(res, 401, { code: 401, msg: "invalid JWT" });
    if (req.method === "PUT") { const b = await readBody(req); if (b.password) u.password = b.password; }
    return send(res, 200, publicUser(u));
  }
  // Phone sign-in: any valid E.164 number gets code 123456 (stands in for the SMS provider).
  if (p === "/auth/v1/otp" && req.method === "POST") {
    const { phone } = await readBody(req);
    if (!/^\+?\d{8,15}$/.test(phone ?? "")) return send(res, 422, { code: 422, error_code: "validation_failed", msg: "Invalid phone number format" });
    db.otp = { ...(db.otp ?? {}), [phone.replace(/^\+/, "")]: "123456" };
    return send(res, 200, {});
  }
  if (p === "/auth/v1/verify" && req.method === "POST") {
    const { phone, token, type } = await readBody(req);
    const key = (phone ?? "").replace(/^\+/, "");
    if (type !== "sms" || db.otp?.[key] !== token) return send(res, 403, { code: 403, error_code: "otp_expired", msg: "Token has expired or is invalid" });
    let u = db.users.find((x) => x.phone === key);
    if (!u) {
      u = { id: randomUUID(), phone: key, password: null, meta: {}, created_at: new Date().toISOString() };
      db.users.push(u);
      db.tables.user_profiles.push({ user_id: u.id, display_name: null, avatar_url: null, locale: "en", share_passport: false, email_notifications: true, created_at: u.created_at });
    }
    delete db.otp[key];
    return send(res, 200, session(u));
  }
  if (p === "/auth/v1/logout") return send(res, 204);
  if (p === "/auth/v1/recover") return send(res, 200, {});
  // ---- 0017 info reports: storage (private bucket report-evidence) + table ----------------------
  if (p === "/__reports") return send(res, 200, { reports: db.reports, objects: Object.keys(db.objects) });
  const isStaff = (sub) => Boolean(sub && ["admin", "editor", "researcher", "reviewer"].includes(db.roles[sub]));
  const SIGN = "/storage/v1/object/sign/report-evidence/";
  if (p.startsWith("/storage/v1/object/report-evidence/") && req.method === "POST") { // own-folder upload, signed-in only
    const sub = subOf(req), path = decodeURIComponent(p.slice("/storage/v1/object/report-evidence/".length));
    const chunks = []; for await (const c of req) chunks.push(c);
    if (!sub || path.split("/")[0] !== sub) return send(res, 403, { statusCode: "403", error: "Unauthorized", message: "new row violates row-level security policy" });
    db.objects[path] = Buffer.concat(chunks);
    return send(res, 200, { Key: `report-evidence/${path}`, Id: randomUUID() });
  }
  // D184: public partner-media bucket — the branch's own team uploads into <branch id>/…; anyone reads.
  if (p.startsWith("/storage/v1/object/partner-media/") && req.method === "POST") {
    const sub = subOf(req), path = decodeURIComponent(p.slice("/storage/v1/object/partner-media/".length));
    const chunks = []; for await (const c of req) chunks.push(c);
    const est = path.split("/")[0];
    if (!sub || !db.partner.access.some((a) => a.establishment_id === est && a.user_id === sub && !a.revoked_at)) return send(res, 403, { statusCode: "403", error: "Unauthorized", message: "new row violates row-level security policy" });
    db.objects[`partner-media/${path}`] = Buffer.concat(chunks);
    return send(res, 200, { Key: `partner-media/${path}`, Id: randomUUID() });
  }
  if (p.startsWith("/storage/v1/object/public/partner-media/") && req.method === "GET") {
    res.writeHead(200, { "content-type": "image/png", "access-control-allow-origin": "*" });
    return res.end(PNG);
  }
  if (p.startsWith(SIGN) && req.method === "POST") { // signed URL: staff only
    const path = decodeURIComponent(p.slice(SIGN.length));
    if (!isStaff(subOf(req)) || !db.objects[path]) return send(res, 400, { statusCode: "404", error: "not_found", message: "Object not found" });
    return send(res, 200, { signedURL: `/object/sign/report-evidence/${path}?token=mock` });
  }
  if (p.startsWith(SIGN) && req.method === "GET") { // serves a tiny PNG for any stored evidence object
    res.writeHead(200, { "content-type": "image/png", "access-control-allow-origin": "*" });
    return res.end(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==", "base64"));
  }
  // ---- 0043 (D206, PARTNER-06): private partner-evidence bucket — <dispute id>/<file>; the claimant adds/removes while
  // the dispute is open or more evidence is asked (≤ 6 files); the claimant and staff list / open (signed link).
  {
    const EV = "partner-evidence";
    const dispOf = (path) => db.partner.disputes.find((d) => d.id === String(path).split("/")[0]);
    const writable = (sub, path) => { const d = dispOf(path); return Boolean(sub && d && d.claimant_id === sub && ["open", "more-evidence"].includes(d.status)); };
    const readable = (sub, path) => { const d = dispOf(path); return Boolean(sub && (isStaff(sub) || (d && d.claimant_id === sub))); };
    const files = (did) => Object.keys(db.objects).filter((k) => k.startsWith(`${EV}/${did}/`));
    const rls = () => send(res, 403, { statusCode: "403", error: "Unauthorized", message: "new row violates row-level security policy" });
    if (p.startsWith(`/storage/v1/object/${EV}/`) && req.method === "POST") {
      const sub = subOf(req), path = decodeURIComponent(p.slice(`/storage/v1/object/${EV}/`.length));
      const chunks = []; for await (const c of req) chunks.push(c);
      if (!writable(sub, path) || path.split("/").length !== 2 || files(path.split("/")[0]).length >= 6) return rls();
      db.objects[`${EV}/${path}`] = Buffer.concat(chunks);
      return send(res, 200, { Key: `${EV}/${path}`, Id: randomUUID() });
    }
    if (p === `/storage/v1/object/list/${EV}` && req.method === "POST") {
      const sub = subOf(req), body = await readBody(req), did = String(body.prefix ?? "").replace(/\/$/, "");
      if (!readable(sub, `${did}/x`)) return send(res, 200, []);
      return send(res, 200, files(did).map((k) => ({ name: k.split("/").pop(), id: randomUUID(), created_at: new Date().toISOString(), metadata: { size: db.objects[k].length } })));
    }
    if (p.startsWith(`/storage/v1/object/sign/${EV}/`) && req.method === "POST") {
      const path = decodeURIComponent(p.slice(`/storage/v1/object/sign/${EV}/`.length));
      if (!readable(subOf(req), path) || !db.objects[`${EV}/${path}`]) return send(res, 400, { statusCode: "404", error: "not_found", message: "Object not found" });
      return send(res, 200, { signedURL: `/object/sign/${EV}/${path}?token=mock` });
    }
    if (p.startsWith(`/storage/v1/object/sign/${EV}/`) && req.method === "GET") {
      res.writeHead(200, { "content-type": "image/png", "access-control-allow-origin": "*" });
      return res.end(PNG);
    }
    if (p === `/storage/v1/object/${EV}` && req.method === "DELETE") {
      const sub = subOf(req), body = await readBody(req), gone = [];
      for (const path of body.prefixes ?? []) if ((writable(sub, path) || isStaff(sub)) && db.objects[`${EV}/${path}`]) { delete db.objects[`${EV}/${path}`]; gone.push({ name: path }); }
      return send(res, 200, gone);
    }
  }
  // D206 (PARTNER-15): staff (or the branch's team) delete a partner-media file.
  if (p === "/storage/v1/object/partner-media" && req.method === "DELETE") {
    const sub = subOf(req), body = await readBody(req), gone = [];
    for (const path of body.prefixes ?? []) if (isStaff(sub) || db.partner.access.some((a) => a.establishment_id === path.split("/")[0] && a.user_id === sub && !a.revoked_at)) { delete db.objects[`partner-media/${path}`]; gone.push({ name: path }); }
    return send(res, 200, gone);
  }
  if (p === "/rest/v1/info_reports") { // emulates the 0017 RLS: anyone inserts a NEW report; reporter reads own; staff read + triage
    const sub = subOf(req), staff = isStaff(sub);
    if (req.method === "POST") {
      if (db.fail) return send(res, 503, { message: "mock outage" });
      const body = await readBody(req);
      for (const r of Array.isArray(body) ? body : [body]) {
        const forged = (r.status && r.status !== "new") || r.reviewed_by || r.reviewed_at || r.resolution_note || (r.reporter_id && r.reporter_id !== sub)
          || (r.evidence_photo_path && (!sub || r.evidence_photo_path.split("/")[0] !== sub));
        if (forged) return send(res, 403, { code: "42501", message: "new row violates row-level security policy for table \"info_reports\"" });
        db.reports.push({ ...r, reporter_id: sub ?? null, status: "new", resolution_note: null, reviewed_by: null, reviewed_at: null, created_at: new Date().toISOString() });
      }
      return send(res, 201);
    }
    const visible = db.reports.filter((r) => staff || (sub && r.reporter_id === sub));
    if (req.method === "GET") return send(res, 200, visible.filter((r) => match(r, filters(url))).sort((a, b) => b.created_at.localeCompare(a.created_at)));
    if (req.method === "PATCH") {
      const body = await readBody(req);
      if (!staff) return send(res, 204); // RLS: zero rows updated
      for (const r of visible.filter((x) => match(x, filters(url)))) Object.assign(r, { status: body.status, resolution_note: body.resolution_note ?? null, reviewed_by: sub, reviewed_at: new Date().toISOString() });
      return send(res, 204);
    }
    return send(res, 403, { code: "42501", message: "permission denied" }); // no delete
  }
  // ---- 0035 D189: booking requests. Emulates the RPC rules; the real RLS + functions are tested in PostgreSQL. -----
  // Test hook: make a signed-up user the test owner of sample-pilates-studio with a published class (every day 07:00 + 18:00).
  if (p === "/__seed-booking-studio") {
    const u = db.users.find((x) => x.email === url.searchParams.get("email"));
    if (!u) return send(res, 404, { message: "no such user" });
    db.partner.access.push({ id: randomUUID(), establishment_id: SAMPLE_PILATES_ID, user_id: u.id, role: "owner", source: "invitation", created_at: new Date().toISOString(), revoked_at: null });
    const slots = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].flatMap((d) => [`${d}-07:00`, `${d}-18:00`]);
    db.partner.pubs[SAMPLE_PILATES_ID] = { establishment_id: SAMPLE_PILATES_ID, published_at: new Date().toISOString(), hidden: false, content: { hours: { mon: [["07:00", "20:00"]], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }, offers: [
      { kind: "class", title: "Reformer nhóm nhỏ", format: "Nhóm nhỏ", max_people: 6, duration_min: 50, price_vnd: 450000, unit: "buổi", slots },
      { kind: "package", title: "Gói 10 buổi", sessions: 10, price_vnd: 4000000 }] } };
    return send(res, 200, { ok: true });
  }
  if (p === "/__bookings") return send(res, 200, db.booking);
  // 0038/0041 (D204): staff settings — anyone reads; the first-visit discount cap is 90 % (PO).
  if (p === "/rest/v1/booking_admin_settings" && req.method === "GET") {
    const r = { max_first_visit_discount_pct: db.booking.admin.max_first_visit_discount_pct };
    return (req.headers.accept ?? "").includes("vnd.pgrst.object") ? send(res, 200, r) : send(res, 200, [r]);
  }
  // D199 test hook: the money "arrived" late — push a waiting booking's payment deadline into the past.
  if (p === "/__expire-payment") { const b = db.booking.rows.find((x) => x.code === url.searchParams.get("code")); if (b) b.pay_deadline = new Date(Date.now() - 60e3).toISOString(); return send(res, 200, { ok: Boolean(b) }); }
  // D205 test hook: SePay calls payment-webhook for a transfer (emulates booking_auto_confirm, migration 0042).
  if (p === "/__sepay") {
    const q = Object.fromEntries(url.searchParams), B = db.booking, sha = (x) => createHash("sha256").update(x).digest("hex");
    const est = Object.keys(B.auto).find((k) => B.auto[k].key_hash && B.auto[k].key_hash === sha(q.key ?? ""));
    if (!est) return send(res, 401, { success: false, error: "bad_api_key" });
    if (B.events.some((e) => e.est === est && e.ref === q.ref)) return send(res, 200, { success: true, outcome: "duplicate" });
    const code = (q.code ?? "").toUpperCase().replace(/[^0-9A-Z]/g, ""), amount = Number(q.amount), b = B.rows.find((x) => x.establishment_id === est && x.code.replace("-", "") === code);
    const outcome = !B.auto[est].enabled ? "disabled" : B.payout[est]?.account_no !== q.account ? "account_mismatch" : !b ? "no_booking"
      : amount !== b.amount_due_vnd ? "amount_mismatch" : b.paid_at ? "already_paid" : !["held", "awaiting_payment"].includes(b.status) ? "refused:bad_transition" : "confirmed";
    if (outcome === "confirmed") Object.assign(b, { status: "confirmed", paid_at: new Date().toISOString() });
    B.events.push({ est, ref: q.ref, at: new Date().toISOString(), outcome, code: b?.code ?? null, amount });
    return send(res, 200, { success: true, outcome });
  }
  if (p.startsWith("/rest/v1/rpc/") && ["booking_offer_settings", "set_booking_settings", "request_booking", "my_bookings", "partner_bookings", "partner_booking_badges",
    "respond_booking", "accept_suggestion", "cancel_booking", "mark_attendance",
    // 0038 D199: prepaid bookings
    "payout_account", "set_payout_account", "set_first_visit_offer", "my_first_visit_offer", "booking_payment", "booking_customer_paid", "mark_booking_paid",
    // 0042 D205: auto-confirm when the money arrives
    "payment_autoconfirm_settings", "new_payment_webhook_key", "set_payment_autoconfirm"].includes(p.slice(13))) {
    const fn = p.slice(13), a = await readBody(req), sub = subOf(req), B = db.booking, P = db.partner;
    const staff = Boolean(sub && ["admin", "editor", "researcher", "reviewer"].includes(db.roles[sub]));
    const isPartner = (est) => P.access.some((x) => x.establishment_id === est && x.user_id === sub && !x.revoked_at);
    const refuse = (code) => send(res, 400, { code: "P0001", message: `booking_refused:${code}`, details: null, hint: null });
    const HOUR = 3600e3, OFF = 7 * HOUR, now = Date.now();
    const key = (t) => createHash("sha256").update(String(t ?? "").trim().toLowerCase()).digest("hex").slice(0, 12);
    const slotOf = (ms) => { const d = new Date(ms + OFF); return `${["sun", "mon", "tue", "wed", "thu", "fri", "sat"][d.getUTCDay()]}-${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };
    const offers = (est) => (P.pubs[est] && !P.pubs[est].hidden ? P.pubs[est].content.offers ?? [] : []).filter((o) => o.kind === "trial" || o.kind === "class");
    const offer = (est, k) => offers(est).find((o) => key(o.title) === k);
    const canSee = (est) => { const r = RESTAURANTS.find((x) => x.id === est); return Boolean(r && (!r.is_sample || isPartner(est) || staff)); };
    const settingsOf = (est, k) => B.settings[`${est}|${k}`];
    const t = (iso) => new Date(iso).getTime();
    const taken = (est, k, ms, except) => B.rows.filter((b) => b.establishment_id === est && b.offer_key === k && b.id !== except
      && ((["requested", "held", "awaiting_payment", "confirmed"].includes(b.status) && t(b.slot_start) === ms) || (b.status === "suggested" && t(b.suggested_start) === ms))).reduce((n, b) => n + b.party_size, 0);
    const expire = () => B.rows.forEach((b) => {
      const cut = (settingsOf(b.establishment_id, b.offer_key)?.cutoff_hours ?? 0) * HOUR;
      if ((b.status === "requested" && (t(b.reply_deadline) <= now || t(b.slot_start) <= now)) || (b.status === "suggested" && t(b.suggested_start) <= now + cut)
        || (["held", "awaiting_payment"].includes(b.status) && (t(b.pay_deadline) <= now || t(b.slot_start) <= now))) b.status = "expired";
    });
    const isOwner = (est) => P.access.some((x) => x.establishment_id === est && x.user_id === sub && !x.revoked_at && x.role === "owner");
    const hcmcDate = (ms) => new Date(ms + OFF).toISOString().slice(0, 10);
    const weekOf = (ms) => { const d = new Date(ms + OFF); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
    const due = (mode, dt, dv, price, party) => mode === "full" ? price * party : mode === "deposit" && dt === "amount" ? Math.min(dv * party, price * party)
      : mode === "deposit" && dt === "percent" ? Math.min(price * party, Math.max(1000, Math.round((price * party * dv) / 100 / 1000) * 1000)) : null;
    const counts = (b) => !["declined", "expired", "cancelled_by_customer", "cancelled_by_studio"].includes(b.status);
    const firstVisit = (est) => {
      const f = B.firstVisit[est]; if (!f || !f.active || f.ends_on < hcmcDate(now)) return null;
      const o = offer(est, f.offer_key), st = settingsOf(est, f.offer_key);
      if (!o || !(o.price_vnd > f.price_vnd) || !st || st.mode === "off" || !B.payout[est]) return null;
      return { offer_key: f.offer_key, title: o.title, price_vnd: f.price_vnd, published_price_vnd: o.price_vnd, unit: o.unit ?? null, discount_pct: Math.round(100 - (f.price_vnd * 100) / o.price_vnd),
        spots_per_week: f.spots_per_week, starts_on: f.starts_on, ends_on: f.ends_on };
    };
    const fvUsed = (est, week) => B.rows.filter((b) => b.establishment_id === est && b.first_visit_offer && weekOf(t(b.slot_start)) === week && counts(b)).length;
    const afterYes = (b) => { if (b.amount_due_vnd == null) return "confirmed"; const st = settingsOf(b.establishment_id, b.offer_key); b.pay_deadline = new Date(Math.min(now + (st?.pay_window_min ?? 30) * 60e3, t(b.suggested_start ?? b.slot_start))).toISOString(); return "awaiting_payment"; };
    const row = (b, studio) => { const r = RESTAURANTS.find((x) => x.id === b.establishment_id); const out = { ...b, establishment_name: P.pubs[b.establishment_id]?.content?.name ?? r?.name, establishment_address: r?.address ?? null, lat: null, lon: null, is_sample: Boolean(r?.is_sample) }; if (studio) delete out.customer_id; return out; };
    expire();
    if (fn === "booking_offer_settings") {
      if (!canSee(a.est)) return send(res, 200, { offers: [], taken: [], first_visit: null });
      const list = offers(a.est).map((o) => { const k = key(o.title), st = settingsOf(a.est, k) ?? {}; return { offer_key: k, title: o.title, kind: o.kind, max_people: o.max_people ?? null, has_times: (o.slots ?? []).length > 0,
        mode: st.mode ?? "off", spots: st.spots ?? o.max_people ?? 1, free_cancel_hours: st.free_cancel_hours ?? 12, reply_hours: st.reply_hours ?? 12, cutoff_hours: st.cutoff_hours ?? 2, payment_mode: st.payment_mode ?? "at_studio",
        price_vnd: o.price_vnd ?? null, deposit_type: st.deposit_type ?? null, deposit_value: st.deposit_value ?? null, pay_window_min: st.pay_window_min ?? 30, hold_min: st.hold_min ?? 15 }; });
      const m = new Map();
      for (const b of B.rows.filter((x) => x.establishment_id === a.est && ["requested", "held", "awaiting_payment", "confirmed", "suggested"].includes(x.status))) { const at = b.suggested_start ?? b.slot_start, k2 = `${b.offer_key}|${t(at)}`; m.set(k2, { offer_key: b.offer_key, slot_start: new Date(t(at)).toISOString(), taken: (m.get(k2)?.taken ?? 0) + b.party_size }); }
      let fv = firstVisit(a.est);
      if (fv) fv = { ...fv, used: [...new Set(Array.from({ length: 16 }, (_, d) => weekOf(now + d * 24 * HOUR)))].map((w) => ({ week: w, n: fvUsed(a.est, w) })),
        mine_used: Boolean(sub && B.rows.some((b) => b.customer_id === sub && b.establishment_id === a.est && ((b.first_visit_offer && counts(b)) || b.status === "attended"))) };
      return send(res, 200, { offers: list, taken: [...m.values()], first_visit: fv });
    }
    if (!sub) return send(res, 401, { message: "not_authenticated" });
    if (fn === "partner_booking_badges") return send(res, 200, P.access.filter((x) => x.user_id === sub && !x.revoked_at).map((x) => ({ establishment_id: x.establishment_id,
      new_requests: B.rows.filter((b) => b.establishment_id === x.establishment_id && b.status === "requested").length, payments_due: B.rows.filter((b) => b.establishment_id === x.establishment_id && ["held", "awaiting_payment"].includes(b.status)).length })));
    if (fn === "payout_account") { if (!isPartner(a.est) && !staff) return send(res, 403, { code: "42501", message: "not_partner" }); const x = B.payout[a.est]; return send(res, 200, x ? { bank_bin: x.bank_bin, account_no: x.account_no, account_name: x.account_name, updated_at: x.updated_at, ...(staff ? { verified_by_ks: false } : {}) } : null); }
    if (fn === "set_payout_account") {
      if (!isOwner(a.est)) return send(res, 403, { code: "42501", message: "not_owner" });
      if (a.bin == null && a.account == null && a.holder == null) {
        if (Object.entries(B.settings).some(([k, v]) => k.startsWith(a.est + "|") && v.payment_mode !== "at_studio") || B.firstVisit[a.est]?.active) return refuse("payout_in_use");
        delete B.payout[a.est]; return send(res, 204);
      }
      if (!/^\d{6}$/.test(a.bin ?? "")) return refuse("bad_bank");
      if (!/^[0-9A-Za-z]{4,19}$/.test((a.account ?? "").trim())) return refuse("bad_account");
      const nm = (a.holder ?? "").trim().toUpperCase(); if (!/^[A-Z0-9 .-]{2,50}$/.test(nm)) return refuse("bad_account_name");
      B.payout[a.est] = { bank_bin: a.bin, account_no: a.account.trim(), account_name: nm, updated_at: new Date().toISOString() };
      return send(res, 204);
    }
    if (fn === "my_first_visit_offer") { if (!isPartner(a.est) && !staff) return send(res, 403, { code: "42501", message: "not_partner" }); const f = B.firstVisit[a.est]; return send(res, 200, f ? { ...f, live: Boolean(firstVisit(a.est)) } : null); }
    if (fn === "set_first_visit_offer") {
      if (!isPartner(a.est)) return send(res, 403, { code: "42501", message: "not_partner" });
      if (!a.details) { if (B.firstVisit[a.est]) B.firstVisit[a.est].active = false; return send(res, 204); }
      const d = a.details, o = offer(a.est, d.offer_key), st = settingsOf(a.est, d.offer_key);
      if (!o) return refuse("offer_not_published");
      if (!st || st.mode === "off") return refuse("booking_off");
      if (!B.payout[a.est]) return refuse("no_payout_account");
      if (!(o.price_vnd > 0)) return refuse("price_unpublished");
      if (!(d.price_vnd >= 1000 && d.price_vnd < o.price_vnd)) return refuse("offer_not_below_price");
      const cap = B.admin.max_first_visit_discount_pct;
      if (cap != null && 100 - (d.price_vnd * 100) / o.price_vnd > cap) return refuse("discount_over_cap");
      if (!d.starts_on || !d.ends_on || d.ends_on < d.starts_on || d.ends_on < hcmcDate(now)) return refuse("bad_dates");
      B.firstVisit[a.est] = { offer_key: d.offer_key, price_vnd: d.price_vnd, spots_per_week: d.spots_per_week, starts_on: d.starts_on, ends_on: d.ends_on, active: true };
      return send(res, 204);
    }
    if (fn === "my_bookings") return send(res, 200, B.rows.filter((b) => b.customer_id === sub).sort((x, y) => y.slot_start.localeCompare(x.slot_start)).map((b) => row(b, false)));
    if (fn === "partner_bookings") return isPartner(a.est) || staff ? send(res, 200, B.rows.filter((b) => b.establishment_id === a.est).sort((x, y) => x.slot_start.localeCompare(y.slot_start)).map((b) => row(b, true))) : send(res, 403, { code: "42501", message: "not_partner" });
    if (fn === "set_booking_settings") {
      if (!isPartner(a.est)) return send(res, 403, { code: "42501", message: "not_partner" });
      const o = offer(a.est, a.okey);
      if (!o) return refuse("offer_not_published");
      if (a.settings.mode === "request" && !(o.slots ?? []).length) return refuse("offer_has_no_times");
      if ((a.settings.payment_mode ?? "at_studio") !== "at_studio") { if (!(o.price_vnd > 0)) return refuse("price_unpublished"); if (!B.payout[a.est]) return refuse("no_payout_account"); }
      B.settings[`${a.est}|${a.okey}`] = { mode: "off", spots: 1, free_cancel_hours: 12, reply_hours: 12, cutoff_hours: 2, payment_mode: "at_studio", pay_window_min: 30, ...a.settings };
      return send(res, 204);
    }
    if (fn === "request_booking") {
      if (!canSee(a.est)) return refuse("unknown_listing");
      const o = offer(a.est, a.okey), st = settingsOf(a.est, a.okey), ms = t(a.slot);
      if (!o || !st || !["request", "instant"].includes(st.mode)) return refuse("booking_off");
      if (!(o.slots ?? []).includes(slotOf(ms))) return refuse("not_a_class_time");
      if (ms <= now + st.cutoff_hours * HOUR) return refuse("too_late");
      if (ms > now + 15 * 24 * HOUR) return refuse("too_far");
      if (!(a.party >= 1 && a.party <= 20)) return refuse("party_size");
      if (a.share && !/^\+?[0-9 .-]{8,20}$/.test(a.phone ?? "")) return refuse("phone");
      if (B.rows.some((b) => b.customer_id === sub && b.establishment_id === a.est && b.offer_key === a.okey && t(b.slot_start) === ms && ["requested", "suggested", "awaiting_payment", "confirmed"].includes(b.status))) return refuse("already_booked");
      let price = o.price_vnd ?? null, pm = st.payment_mode;
      if (a.first_visit) {
        const fv = firstVisit(a.est);
        if (!fv || fv.offer_key !== a.okey) return refuse("offer_unavailable");
        if (hcmcDate(ms) < fv.starts_on || hcmcDate(ms) > fv.ends_on) return refuse("offer_dates");
        if (a.party !== 1) return refuse("offer_one_person");
        if (B.rows.some((b) => b.customer_id === sub && b.establishment_id === a.est && b.status === "attended")) return refuse("not_first_visit");
        if (B.rows.some((b) => b.customer_id === sub && b.establishment_id === a.est && b.first_visit_offer && counts(b))) return refuse("offer_used");
        if (fvUsed(a.est, weekOf(ms)) >= fv.spots_per_week) return refuse("offer_full");
        price = fv.price_vnd; pm = "full";
      } else if (pm !== "at_studio" && !(price > 0)) return refuse("price_unpublished");
      if (taken(a.est, a.okey, ms) + a.party > st.spots) return refuse("full");
      const name = db.tables.user_profiles.find((x) => x.user_id === sub)?.display_name || "Khách";
      const code = "KS-" + Array.from(randomBytes(5)).map((x) => "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[x % 32]).join("");
      const b = { id: randomUUID(), code, establishment_id: a.est, customer_id: sub, customer_name: name, offer_key: a.okey, offer_title: o.title, offer_kind: o.kind,
        slot_start: new Date(ms).toISOString(), slot_end: new Date(ms + (o.duration_min ?? 60) * 60e3).toISOString(), party_size: a.party, first_time: Boolean(a.first), note: a.customer_note?.trim() || null,
        share_phone: Boolean(a.share), customer_phone: a.share ? a.phone.trim() : null, status: "requested", suggested_start: null, suggested_end: null, studio_message: null, payment_mode: pm,
        price_vnd: price, published_price_vnd: o.price_vnd ?? null, amount_due_vnd: due(pm, st.deposit_type, st.deposit_value, price, a.party), first_visit_offer: Boolean(a.first_visit),
        pay_deadline: null, customer_paid_at: null, paid_at: null, price_unit: o.unit ?? null, free_cancel_hours: st.free_cancel_hours, reply_deadline: new Date(Math.min(now + st.reply_hours * HOUR, ms - st.cutoff_hours * HOUR)).toISOString(),
        late_cancel: false, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), decided_at: null };
      // 0039 (D197) Book now: confirmed at once at the studio, otherwise held while paying
      if (st.mode === "instant") {
        b.instant = true; b.decided_at = new Date().toISOString();
        if (b.amount_due_vnd == null) b.status = "confirmed";
        else { if (!B.payout[a.est]) return refuse("no_payout_account"); b.status = "held"; b.pay_deadline = new Date(Math.min(now + (st.hold_min ?? 15) * 60e3, ms)).toISOString(); }
      }
      B.rows.push(b);
      return send(res, 200, { id: b.id, code, status: b.status, reply_deadline: b.reply_deadline, pay_deadline: b.pay_deadline, amount_due_vnd: b.amount_due_vnd, pay_window_min: st.pay_window_min ?? 30 });
    }
    const b = B.rows.find((x) => x.id === a.bid);
    if (fn === "respond_booking") {
      if (!b || !isPartner(b.establishment_id)) return refuse("not_found");
      if (b.status !== "requested") return refuse("bad_transition");
      const msg = a.message?.trim() || null;
      if (a.action === "confirm" || a.action === "decline") { Object.assign(b, { status: a.action === "confirm" ? afterYes(b) : "declined", studio_message: msg, decided_at: new Date().toISOString() }); return send(res, 200, b.status); }
      if (a.action === "suggest") {
        const ms = t(a.suggested), st = settingsOf(b.establishment_id, b.offer_key);
        if (!a.suggested || ms <= now + (st?.cutoff_hours ?? 0) * HOUR || ms === t(b.slot_start)) return refuse("bad_suggestion");
        if (taken(b.establishment_id, b.offer_key, ms, b.id) + b.party_size > (st?.spots ?? 1)) return refuse("full");
        Object.assign(b, { status: "suggested", suggested_start: new Date(ms).toISOString(), suggested_end: new Date(ms + t(b.slot_end) - t(b.slot_start)).toISOString(), studio_message: msg, decided_at: new Date().toISOString() });
        return send(res, 200, "suggested");
      }
      return refuse("bad_action");
    }
    if (fn === "accept_suggestion") {
      if (!b || b.customer_id !== sub) return refuse("not_found");
      if (b.status !== "suggested") return refuse("bad_transition");
      if (!a.accept) { b.status = "cancelled_by_customer"; return send(res, 200, b.status); }
      const st = settingsOf(b.establishment_id, b.offer_key);
      if (taken(b.establishment_id, b.offer_key, t(b.suggested_start), b.id) + b.party_size > (st?.spots ?? 1)) return refuse("full");
      const nxt = afterYes(b);
      Object.assign(b, { status: nxt, slot_start: b.suggested_start, slot_end: b.suggested_end, suggested_start: null, suggested_end: null });
      return send(res, 200, nxt);
    }
    if (fn === "cancel_booking") {
      if (!b || !(b.customer_id === sub || isPartner(b.establishment_id))) return refuse("not_found");
      if (t(b.slot_start) <= now) return refuse("bad_transition");
      if (b.customer_id === sub) {
        if (!["requested", "suggested", "held", "awaiting_payment", "confirmed"].includes(b.status)) return refuse("bad_transition");
        Object.assign(b, { late_cancel: b.status === "confirmed" && now > t(b.slot_start) - b.free_cancel_hours * HOUR, status: "cancelled_by_customer" });
        return send(res, 200, b.status);
      }
      if (!["confirmed", "suggested", "held", "awaiting_payment"].includes(b.status)) return refuse("bad_transition");
      Object.assign(b, { status: "cancelled_by_studio", studio_message: a.message?.trim() || b.studio_message });
      return send(res, 200, b.status);
    }
    if (fn === "booking_payment") {
      if (!b || !(b.customer_id === sub || isPartner(b.establishment_id))) return refuse("not_found");
      if (!["held", "awaiting_payment"].includes(b.status)) return refuse("bad_transition");
      const x = B.payout[b.establishment_id]; if (!x) return refuse("no_payout_account");
      return send(res, 200, { bank_bin: x.bank_bin, account_no: x.account_no, account_name: x.account_name, amount_vnd: b.amount_due_vnd, message: b.code.replace("-", ""), pay_deadline: b.pay_deadline });
    }
    if (fn === "booking_customer_paid") {
      if (!b || b.customer_id !== sub) return refuse("not_found");
      if (!["held", "awaiting_payment"].includes(b.status)) return refuse("bad_transition");
      b.customer_paid_at ??= new Date().toISOString();
      return send(res, 204);
    }
    if (fn === "payment_autoconfirm_settings") {
      if (!isPartner(a.est) && !staff) return send(res, 403, { code: "42501", message: "not_partner" });
      const x = B.auto[a.est], ev = B.events.filter((e) => e.est === a.est).at(-1);
      return send(res, 200, { provider: "sepay", enabled: Boolean(x?.enabled), has_key: Boolean(x?.key_hash), key_hint: x?.key_hint ?? null, key_created_at: x?.key_created_at ?? null,
        last_event: ev ? { at: ev.at, outcome: ev.outcome, code: ev.code, amount: ev.amount } : null });
    }
    if (fn === "new_payment_webhook_key") {
      if (!isOwner(a.est)) return send(res, 403, { code: "42501", message: "not_owner" });
      const k = "ks" + randomBytes(20).toString("hex");
      B.auto[a.est] = { ...(B.auto[a.est] ?? { enabled: false }), key_hash: createHash("sha256").update(k).digest("hex"), key_hint: k.slice(-4), key_created_at: new Date().toISOString() };
      return send(res, 200, k);
    }
    if (fn === "set_payment_autoconfirm") {
      if (!isOwner(a.est)) return send(res, 403, { code: "42501", message: "not_owner" });
      if (a.turn_on && !B.payout[a.est]) return refuse("no_payout_account");
      if (a.turn_on && !B.auto[a.est]?.key_hash) return refuse("no_webhook_key");
      B.auto[a.est] = { ...(B.auto[a.est] ?? {}), enabled: Boolean(a.turn_on) };
      return send(res, 204);
    }
    if (fn === "mark_booking_paid") {
      if (!b || !isPartner(b.establishment_id)) return refuse("not_found");
      if (b.amount_due_vnd == null) return refuse("nothing_to_pay");
      if (!(["held", "awaiting_payment"].includes(b.status) || (b.status === "expired" && b.pay_deadline && !b.paid_at))) return refuse("bad_transition");
      if (b.status === "expired") {
        if (t(b.slot_start) <= now) return refuse("too_late");
        if (taken(b.establishment_id, b.offer_key, t(b.slot_start), b.id) + b.party_size > (settingsOf(b.establishment_id, b.offer_key)?.spots ?? 1)) return refuse("full");
      }
      Object.assign(b, { status: "confirmed", paid_at: new Date().toISOString() });
      return send(res, 200, "confirmed");
    }
    if (fn === "mark_attendance") {
      if (!b || !isPartner(b.establishment_id)) return refuse("not_found");
      if (!(b.status === "confirmed" || (b.status === "no_show" && a.attended))) return refuse("bad_transition");
      if (now < t(b.slot_start) - HOUR) return refuse("not_yet");
      b.status = a.attended ? "attended" : "no_show";
      return send(res, 200, b.status);
    }
  }
  // ---- 0020 Partner Portal (D99). Emulates the RPC rules; the real RLS + functions are tested in PostgreSQL. -------
  if (p === "/__partner") return send(res, 200, db.partner);
  // Test hook (D206): a published page (optionally with photos) whose owner is this signed-up test user.
  if (p === "/__partner-pub") {
    const est = url.searchParams.get("est"), photos = (url.searchParams.get("photos") ?? "").split(",").filter(Boolean), u = db.users.find((x) => x.email === url.searchParams.get("owner"));
    if (u && !db.partner.access.some((a) => a.establishment_id === est && a.user_id === u.id && !a.revoked_at)) db.partner.access.push({ id: randomUUID(), establishment_id: est, user_id: u.id, role: "owner", source: "invitation", created_at: new Date().toISOString(), revoked_at: null });
    db.partner.pubs[est] = { establishment_id: est, content: photos.length ? { photos } : {}, published_at: new Date().toISOString(), hidden: false };
    if (photos.length) db.partner.drafts[est] = { content: { photos }, updated_at: new Date().toISOString(), updated_by: u?.id ?? null };
    return send(res, 200, { ok: true });
  }
  // D101 test hook: another manager of the branch saves its one draft (simulates a concurrent edit).
  if (p === "/__other-draft") { const est = url.searchParams.get("est"); const P = db.partner; P.drafts[est] = { content: { ...(P.drafts[est]?.content ?? {}), phone: "028 0000 0000" }, updated_at: new Date(Date.now() + 1000).toISOString(), updated_by: "00000000-0000-0000-0000-0000000000ff" }; return send(res, 200, { ok: true }); }
  {
    const P = db.partner, sub = subOf(req), staffP = isStaff(sub);
    const me = db.users.find((u) => u.id === sub);
    const refuse = (code) => send(res, 400, { code: "P0001", message: `partner_refused:${code}`, details: null, hint: null });
    const denied = (m) => send(res, 403, { code: "42501", message: m });
    const hash = (t) => createHash("sha256").update(t ?? "").digest("hex");
    const active = (est) => P.access.filter((a) => a.establishment_id === est && !a.revoked_at);
    const isPartner = (est) => active(est).some((a) => a.user_id === sub);
    const listing = (id) => RESTAURANTS.find((r) => r.id === id);
    const notifyAll = (est, kind, payload = {}) => active(est).forEach((a) => P.notes.push({ id: randomUUID(), recipient_id: a.user_id, establishment_id: est, kind, payload, created_at: new Date().toISOString(), read_at: null }));
    const notify = (est, uid, kind, payload = {}) => P.notes.push({ id: randomUUID(), recipient_id: uid, establishment_id: est, kind, payload, created_at: new Date().toISOString(), read_at: null });
    const rows = (list) => one(list.filter((r) => match(r, filters(url))));
    function one(list) { return (req.headers.accept ?? "").includes("vnd.pgrst.object") ? (list.length === 1 ? send(res, 200, list[0]) : list.length === 0 ? send(res, 200, null) : send(res, 406, { code: "PGRST116" })) : send(res, 200, list); }
    if (p.startsWith("/rest/v1/rpc/") && ["my_contact_status", "listing_has_owner", "request_partner_invitation", "set_partner_request_checks", "peek_partner_invitation", "accept_partner_invitation", "my_partner_listings", "publish_partner_page",
      "create_partner_invitation", "decline_partner_invitation_request", "staff_user_emails", "remove_partner_update", "set_partner_page_hidden", "open_partner_dispute", "decide_partner_dispute", "request_partner_transfer", "decide_partner_transfer", "revoke_partner_invitation", "cancel_partner_transfer", "add_partner_dispute_evidence", "invite_partner_manager", "partner_team", "remove_partner_manager", "revoke_partner_manager_invite",
      "submit_partner_business", "cancel_partner_business", "set_partner_business_checks", "link_partner_business", "decline_partner_business", "staff_remove_partner_photo"].includes(p.slice(13))) {
      const fn = p.slice(13), a = await readBody(req);
      const verified = Boolean(me?.email);
      if (fn === "my_contact_status") return me ? send(res, 200, { email_confirmed: verified, phone_confirmed: Boolean(me.phone), phone_required: false, verified }) : send(res, 401, { message: "not_authenticated" });
      if (fn === "listing_has_owner") return send(res, 200, active(a.est).length > 0);
      if (fn === "peek_partner_invitation") {
        const i = P.invitations.find((x) => x.token_hash === hash(a.token));
        if (!i) return send(res, 200, { status: "invalid" });
        return send(res, 200, { status: i.revoked_at ? "revoked" : i.accepted_at ? "used" : "valid", establishment_id: i.establishment_id, establishment_name: listing(i.establishment_id)?.name, role: i.role, expires_at: i.expires_at, email_matches: me?.email === i.email, email_hint: i.email.replace(/^(.).*(@.*)$/, "$1•••$2") });
      }
      if (fn === "staff_user_emails") return staffP ? send(res, 200, db.users.filter((u) => a.ids.includes(u.id)).map((u) => ({ id: u.id, email: u.email }))) : denied("not_staff");
      if (!sub) return send(res, 401, { message: "not_authenticated" });
      const staffOnly = ["set_partner_business_checks", "link_partner_business", "decline_partner_business", "set_partner_request_checks", "create_partner_invitation", "decline_partner_invitation_request", "remove_partner_update", "set_partner_page_hidden", "decide_partner_dispute", "decide_partner_transfer", "revoke_partner_invitation", "staff_remove_partner_photo"];
      if (staffOnly.includes(fn) && !staffP) return denied("not_staff");
      if (!staffOnly.includes(fn) && fn !== "my_partner_listings" && !verified) return refuse("contact_not_verified");
      if (fn === "request_partner_invitation") {
        if (!listing(a.est) || listing(a.est).is_sample) return refuse("unknown_listing");
        if (active(a.est).length) return refuse("listing_has_owner");
        // 0021 (D100): name + phone required; the optional fields follow the same format checks as the database.
        const d = a.details ?? {};
        const v = (k) => (typeof d[k] === "string" && d[k].trim() ? d[k].trim() : null);
        const det = { full_name: v("full_name"), contact_phone: v("contact_phone"), contact_email: v("contact_email")?.toLowerCase() ?? null, call_time: v("call_time"),
          mst: v("mst")?.replace(/\s/g, "") ?? null, licence_name: v("licence_name"), shop_link: v("shop_link"), note: v("note") };
        if (!det.full_name || !det.contact_phone) return refuse("contact_required");
        if (!/^\+?[0-9][0-9 .()-]{7,19}$/.test(det.contact_phone) || (det.mst && !/^[0-9]{10}(-[0-9]{3})?$/.test(det.mst))
          || (det.contact_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(det.contact_email)) || (det.shop_link && !/^https?:\/\//.test(det.shop_link))) return refuse("bad_details");
        let r = P.requests.find((x) => x.establishment_id === a.est && x.requester_id === sub && x.status === "new");
        if (!r) { r = { id: randomUUID(), establishment_id: a.est, requester_id: sub, status: "new", decline_reason: null, created_at: new Date().toISOString(), decided_at: null, checks: [] }; P.requests.push(r); }
        Object.assign(r, det, { role: a.req_role ?? "owner" });
        return send(res, 200, r.id);
      }
      // 0026 (S6-04): "My business isn't listed" — same rules as the database (name/address + name/phone required,
      // https Maps link, ≤ 3 open, possible duplicates by name containment or same address; Admin links → owner invite).
      if (fn === "submit_partner_business") {
        const d = a.details ?? {};
        const v = (k) => (typeof d[k] === "string" && d[k].trim() ? d[k].trim() : null);
        const sub0 = { business_name: v("business_name"), address: v("address"), area: v("area"), experience_id: v("experience_id") ?? "food", maps_link: v("maps_link"), business_phone: v("business_phone"),
          full_name: v("full_name"), contact_phone: v("contact_phone"), contact_email: v("contact_email")?.toLowerCase() ?? null, call_time: v("call_time"), mst: v("mst")?.replace(/\s/g, "") ?? null,
          licence_name: v("licence_name"), shop_link: v("shop_link"), note: v("note"), role: v("role") ?? "owner" };
        if (!sub0.business_name || !sub0.address) return refuse("business_required");
        if (!sub0.full_name || !sub0.contact_phone) return refuse("contact_required");
        const phoneOk = (x) => /^\+?[0-9][0-9 .()-]{7,19}$/.test(x);
        if (!phoneOk(sub0.contact_phone) || (sub0.business_phone && !phoneOk(sub0.business_phone)) || (sub0.maps_link && !/^https:\/\//.test(sub0.maps_link))
          || (sub0.mst && !/^[0-9]{10}(-[0-9]{3})?$/.test(sub0.mst)) || (sub0.contact_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(sub0.contact_email))) return refuse("bad_details");
        if (P.submissions.filter((x) => x.requester_id === sub && x.status === "new").length >= 3) return refuse("too_many_requests");
        const norm = (t) => String(t ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
        const nn = norm(sub0.business_name), na = norm(sub0.address);
        const dups = RESTAURANTS.filter((r) => (nn.length >= 3 && (norm(r.name).includes(nn) || (norm(r.name).length >= 6 && nn.includes(norm(r.name))))) || (na.length >= 8 && norm(r.address) === na)).map((r) => r.id).sort().slice(0, 8);
        const row = { id: randomUUID(), requester_id: sub, status: "new", ...sub0, possible_duplicates: dups, checks: [], establishment_id: null, decline_reason: null, created_at: new Date().toISOString(), decided_at: null };
        P.submissions.push(row);
        return send(res, 200, { id: row.id, possible_duplicates: dups.map((id) => ({ id, name: listing(id).name, address: listing(id).address })) });
      }
      if (fn === "cancel_partner_business") { const x = P.submissions.find((y) => y.id === a.sub && y.requester_id === sub && y.status === "new"); if (!x) return refuse("request_not_open"); x.status = "cancelled"; return send(res, 204); }
      if (fn === "set_partner_business_checks") {
        const x = P.submissions.find((y) => y.id === a.sub && y.status === "new");
        if (!x) return refuse("request_not_open");
        if (!(a.done ?? []).every((c) => ["contacted", "mst_match", "own_channel", "name_match"].includes(c))) return refuse("bad_checks");
        x.checks = [...(a.done ?? [])];
        return send(res, 200, null);
      }
      if (fn === "link_partner_business") {
        if (String(a.note ?? "").trim().length < 5) return refuse("reason_required");
        const x = P.submissions.find((y) => y.id === a.sub && y.status === "new");
        if (!x) return refuse("request_not_open");
        if (!listing(a.est)) return refuse("unknown_listing");
        if (active(a.est).length && x.role === "owner") return refuse("listing_has_owner");
        const token = randomBytes(24).toString("hex");
        const em = db.users.find((u) => u.id === x.requester_id)?.email;
        P.invitations.push({ id: randomUUID(), establishment_id: a.est, email: em, role: x.role, token_hash: hash(token), request_id: null, transfer_id: null, created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 7 * 86400e3).toISOString(), accepted_at: null, revoked_at: null });
        Object.assign(x, { status: "listed", establishment_id: a.est, decided_at: new Date().toISOString() });
        notify(a.est, x.requester_id, "new-business-listed", { submission: x.id });
        return send(res, 200, token);
      }
      if (fn === "decline_partner_business") {
        if (String(a.reason ?? "").trim().length < 5) return refuse("reason_required");
        const x = P.submissions.find((y) => y.id === a.sub && y.status === "new");
        if (!x) return refuse("request_not_open");
        Object.assign(x, { status: "declined", decline_reason: a.reason.trim(), decided_at: new Date().toISOString() });
        notify(null, x.requester_id, "new-business-declined", { reason: a.reason.trim(), business: x.business_name });
        return send(res, 204);
      }
      if (fn === "set_partner_request_checks") {
        const r = P.requests.find((x) => x.id === a.req && x.status === "new");
        if (!r) return refuse("request_not_open");
        if (!(a.done ?? []).every((c) => ["contacted", "mst_match", "own_channel", "name_match"].includes(c))) return refuse("bad_checks");
        r.checks = [...(a.done ?? [])];
        return send(res, 200, null);
      }
      if (fn === "create_partner_invitation") {
        if (!listing(a.est) || (listing(a.est).is_sample && !a.est.startsWith("sample-"))) return refuse("unknown_listing");
        if (!a.from_transfer && active(a.est).length && (a.inv_role ?? "owner") === "owner") return refuse("listing_has_owner");
        const token = randomBytes(24).toString("hex");
        P.invitations.push({ id: randomUUID(), establishment_id: a.est, email: String(a.invite_email).toLowerCase().trim(), role: a.inv_role ?? "owner", token_hash: hash(token), request_id: a.from_request ?? null, transfer_id: a.from_transfer ?? null, created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 7 * 86400e3).toISOString(), accepted_at: null, revoked_at: null });
        const r = P.requests.find((x) => x.id === a.from_request); if (r) { r.status = "invited"; r.decided_at = new Date().toISOString(); }
        return send(res, 200, token);
      }
      if (fn === "decline_partner_invitation_request") { const r = P.requests.find((x) => x.id === a.req && x.status === "new"); if (!r) return refuse("request_not_open"); Object.assign(r, { status: "declined", decline_reason: a.reason, decided_at: new Date().toISOString() }); notify(r.establishment_id, r.requester_id, "invitation-request-declined", { reason: a.reason }); return send(res, 204); }
      if (fn === "revoke_partner_invitation") { const i = P.invitations.find((x) => x.id === a.inv); if (i && !i.accepted_at) i.revoked_at = new Date().toISOString(); return send(res, 204); }
      if (fn === "accept_partner_invitation") {
        const i = P.invitations.find((x) => x.token_hash === hash(a.token));
        if (!i) return refuse("invalid_invitation");
        if (i.revoked_at || i.accepted_at) return refuse("invitation_not_valid");
        if (me.email !== i.email) return refuse("email_mismatch");
        i.accepted_at = new Date().toISOString();
        if (i.transfer_id) { const t = P.transfers.find((x) => x.id === i.transfer_id); P.access.filter((x) => x.establishment_id === i.establishment_id && x.user_id === t.from_user && !x.revoked_at).forEach((x) => (x.revoked_at = new Date().toISOString())); t.status = "completed"; notify(i.establishment_id, t.from_user, "transfer-completed"); }
        if (!isPartner(i.establishment_id)) P.access.push({ id: randomUUID(), establishment_id: i.establishment_id, user_id: sub, role: i.role, source: i.transfer_id ? "transfer" : "invitation", created_at: new Date().toISOString(), revoked_at: null });
        return send(res, 200, i.establishment_id);
      }
      // 0023 (D102) team: the owner invites managers; managers edit but cannot run the team.
      const ownerOf = (est) => P.access.some((x) => x.establishment_id === est && x.user_id === sub && x.role === "owner" && !x.revoked_at);
      if (fn === "invite_partner_manager") {
        if (!ownerOf(a.est)) return denied("not_owner");
        const em = String(a.invite_email ?? "").trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return refuse("bad_email");
        if (active(a.est).some((x) => db.users.find((u) => u.id === x.user_id)?.email === em)) return refuse("already_member");
        P.invitations.filter((x) => x.establishment_id === a.est && x.email === em && x.role === "manager" && !x.accepted_at && !x.revoked_at).forEach((x) => (x.revoked_at = new Date().toISOString()));
        const token = randomBytes(24).toString("hex");
        P.invitations.push({ id: randomUUID(), establishment_id: a.est, email: em, role: "manager", token_hash: hash(token), request_id: null, transfer_id: null, created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 7 * 86400e3).toISOString(), accepted_at: null, revoked_at: null });
        return send(res, 200, token);
      }
      if (fn === "partner_team") {
        if (!isPartner(a.est) && !staffP) return denied("not_partner");
        return send(res, 200, {
          members: active(a.est).map((x) => ({ user_id: x.user_id, email: db.users.find((u) => u.id === x.user_id)?.email, role: x.role, since: x.created_at, is_me: x.user_id === sub })),
          invites: P.invitations.filter((x) => x.establishment_id === a.est && x.role === "manager" && !x.accepted_at && !x.revoked_at).map((x) => ({ id: x.id, email: x.email, created_at: x.created_at, expires_at: x.expires_at })),
        });
      }
      if (fn === "remove_partner_manager") {
        if (!ownerOf(a.est)) return denied("not_owner");
        const x = P.access.find((y) => y.establishment_id === a.est && y.user_id === a.member && y.role === "manager" && !y.revoked_at);
        if (!x) return refuse("not_a_manager");
        x.revoked_at = new Date().toISOString(); notify(a.est, x.user_id, "manager-removed");
        return send(res, 200, null);
      }
      if (fn === "revoke_partner_manager_invite") {
        const i = P.invitations.find((x) => x.id === a.inv && x.role === "manager");
        if (!i || !ownerOf(i.establishment_id)) return denied("not_owner");
        if (!i.accepted_at) i.revoked_at = i.revoked_at ?? new Date().toISOString();
        return send(res, 200, null);
      }
      if (fn === "my_partner_listings") return send(res, 200, P.access.filter((x) => x.user_id === sub && !x.revoked_at).map((x) => ({ establishment_id: x.establishment_id, name: listing(x.establishment_id)?.name, address: listing(x.establishment_id)?.address, role: x.role, has_draft: Boolean(P.drafts[x.establishment_id]), published_at: P.pubs[x.establishment_id]?.published_at ?? null, hidden: Boolean(P.pubs[x.establishment_id]?.hidden), experiences: x.establishment_id === PILATES_ID || x.establishment_id === SAMPLE_PILATES_ID ? ["sport"] : x.establishment_id === SAMPLE_BOUTIQUE_ID ? ["shopping"] : ["food"], draft_updated_at: P.drafts[x.establishment_id]?.updated_at ?? null, draft_by_me: P.drafts[x.establishment_id]?.updated_by === sub })));
      if (fn === "publish_partner_page") {
        if (!isPartner(a.est)) return denied("not_partner");
        const d = P.drafts[a.est]?.content; if (!d) return refuse("no_draft");
        const base = listing(a.est), hours = d.hours ?? base?.opening_hours;
        if (!hours || !Object.values(hours).some((x) => x.length)) return refuse("page_incomplete:hours");
        // 0025 (D107/D108): nail rule + catalogue links must name a real dish
        const miss = [];
        if (/nail/i.test(base.venue_type ?? "")) {
          if (!(d.offers ?? []).some((o) => o.kind === "service" && !o.addon_of && o.duration_min !== undefined)) miss.push("service_duration");
          if (!(d.walk_in || d.phone || base.contact?.phone || d.zalo || d.booking_url)) miss.push("booking_method");
        }
        if ((d.offers ?? []).some((o) => o.catalogue_id && !DISHES.some((x) => x.id === o.catalogue_id))) miss.push("unknown_dish");
        // 0030 (D184): Pilates — format for each trial/class; a time (slots, by appointment or schedule text) except for packages; a booking link; own photos only
        if (a.est === PILATES_ID || a.est === SAMPLE_PILATES_ID) {
          for (const o of d.offers ?? []) {
            if (!["trial", "class", "package"].includes(o.kind)) continue;
            if (o.kind !== "package" && !o.format) miss.push("offer_format");
            if (o.kind !== "package" && !(o.slots?.length || o.by_appointment || o.schedule)) miss.push("offer_schedule");
            // 0037 (D198): "customers book on K's" + weekly times counts as the booking method
            const ksOk = (x) => ["trial", "class"].includes(x.kind) && x.ks_booking && !x.by_appointment && (x.slots ?? []).length > 0;
            // 0041 (D204): a package needs no link once the page has a trial / class booked on K's
            if (!(o.booking_url || d.booking_url || ksOk(o) || (o.kind === "package" && (d.offers ?? []).some(ksOk)))) miss.push("offer_booking");
          }
        }
        // 0030 (D184, every type since D195): photos must be this branch's own uploads
        if ([...(d.photos ?? []), ...(d.offers ?? []).map((o) => o.photo).filter(Boolean)].some((x) => x.split("/")[0] !== a.est)) miss.push("foreign_photo");
        if (miss.length) return refuse("page_incomplete:" + miss.join(","));
        const prev = P.pubs[a.est]?.content ?? {};
        const changed = (d.name ?? base.name) !== (prev.name ?? base.name) || (d.address ?? base.address) !== (prev.address ?? base.address);
        P.pubs[a.est] = { establishment_id: a.est, content: d, published_at: new Date().toISOString(), hidden: false };
        P.history.push({ id: randomUUID(), establishment_id: a.est, action: "publish", content: d, actor: sub, reason: null, created_at: new Date().toISOString() });
        // 0037 (D198): a K's-booking class with weekly times gets booking requests ON the first time it is published
        for (const o of d.offers ?? []) {
          if (!(["trial", "class"].includes(o.kind) && o.ks_booking && !o.by_appointment && (o.slots ?? []).length)) continue;
          const k = `${a.est}|${createHash("sha256").update(String(o.title ?? "").trim().toLowerCase()).digest("hex").slice(0, 12)}`;
          db.booking.settings[k] ??= { mode: "request", spots: Math.min(Math.max(o.max_people ?? 1, 1), 100), free_cancel_hours: 12, reply_hours: 12, cutoff_hours: 2, payment_mode: "at_studio" };
        }
        if (changed) notifyAll(a.est, "name-address-changed", { by: sub });
        return send(res, 200, { published_at: P.pubs[a.est].published_at, name_or_address_changed: changed });
      }
      if (fn === "remove_partner_update") { const pubs = P.history.filter((h) => h.establishment_id === a.est && h.action === "publish"); const prev = pubs[pubs.length - 2]; if (prev) P.pubs[a.est].content = prev.content; else delete P.pubs[a.est]; notifyAll(a.est, "update-removed", { reason: a.reason }); return send(res, 204); }
      // 0043 (D206): one photo off the published page and the draft, with a reason the partners are told
      if (fn === "staff_remove_partner_photo") {
        if ((a.reason ?? "").trim().length < 5) return refuse("reason_required");
        const pub = P.pubs[a.est]; if (!pub) return refuse("nothing_published");
        if (!(pub.content.photos ?? []).includes(a.photo)) return refuse("photo_not_found");
        pub.content = { ...pub.content, photos: pub.content.photos.filter((x) => x !== a.photo) };
        if (!pub.content.photos.length) delete pub.content.photos;
        const d = P.drafts[a.est]; if (d?.content?.photos?.includes(a.photo)) d.content = { ...d.content, photos: d.content.photos.filter((x) => x !== a.photo) };
        P.history.push({ id: randomUUID(), establishment_id: a.est, action: "remove-photo", content: { photo: a.photo }, actor: sub, reason: a.reason.trim(), created_at: new Date().toISOString() });
        notifyAll(a.est, "photo-removed", { reason: a.reason.trim() });
        return send(res, 200, pub.content.photos ?? []);
      }
      if (fn === "set_partner_page_hidden") { if (!P.pubs[a.est]) return refuse("nothing_published"); P.pubs[a.est].hidden = a.hide; notifyAll(a.est, a.hide ? "page-hidden" : "page-unhidden", { reason: a.reason }); return send(res, 204); }
      if (fn === "open_partner_dispute") {
        if (!active(a.est).length) return refuse("listing_has_no_owner");
        if (isPartner(a.est)) return refuse("already_partner");
        const d = { id: randomUUID(), establishment_id: a.est, claimant_id: sub, role: a.claim_role ?? "owner", evidence: a.evidence_text, status: "open", decision_reason: null, created_at: new Date().toISOString() };
        P.disputes.push(d); notifyAll(a.est, "dispute-opened"); return send(res, 200, d.id);
      }
      if (fn === "decide_partner_dispute") {
        const d = P.disputes.find((x) => x.id === a.did && x.status === "open"); if (!d) return refuse("dispute_not_open");
        Object.assign(d, { status: a.outcome, decision_reason: a.reason });
        if (a.outcome === "claimant") { notifyAll(d.establishment_id, "dispute-access-moved", { reason: a.reason }); active(d.establishment_id).forEach((x) => (x.revoked_at = new Date().toISOString())); P.access.push({ id: randomUUID(), establishment_id: d.establishment_id, user_id: d.claimant_id, role: d.role, source: "dispute", created_at: new Date().toISOString(), revoked_at: null }); notify(d.establishment_id, d.claimant_id, "access-granted", { reason: a.reason }); }
        else notify(d.establishment_id, d.claimant_id, a.outcome === "more-evidence" ? "dispute-more-evidence" : "dispute-owner-kept", { reason: a.reason });
        return send(res, 204);
      }
      if (fn === "add_partner_dispute_evidence") { const d = P.disputes.find((x) => x.id === a.did && x.claimant_id === sub && x.status === "more-evidence"); if (!d) return refuse("evidence_not_requested"); d.evidence += `\n---\n${a.evidence_text}`; d.status = "open"; return send(res, 204); }
      if (fn === "request_partner_transfer") {
        if (!active(a.est).some((x) => x.user_id === sub && x.role === "owner")) return denied("not_owner");
        if (P.transfers.some((t) => t.establishment_id === a.est && ["pending", "invited"].includes(t.status))) return refuse("transfer_already_open");
        const t = { id: randomUUID(), establishment_id: a.est, from_user: sub, new_owner_email: String(a.new_email).toLowerCase(), reason: a.why || null, status: "pending", decision_reason: null, created_at: new Date().toISOString() };
        P.transfers.push(t); return send(res, 200, t.id);
      }
      if (fn === "cancel_partner_transfer") { const t = P.transfers.find((x) => x.id === a.tid && x.from_user === sub && x.status === "pending"); if (!t) return refuse("transfer_not_pending"); t.status = "cancelled"; return send(res, 204); }
      if (fn === "decide_partner_transfer") {
        const t = P.transfers.find((x) => x.id === a.tid && x.status === "pending"); if (!t) return refuse("transfer_not_pending");
        if (!a.approve) { Object.assign(t, { status: "declined", decision_reason: a.note }); notify(t.establishment_id, t.from_user, "transfer-declined", { reason: a.note }); return send(res, 200, null); }
        const token = randomBytes(24).toString("hex");
        P.invitations.push({ id: randomUUID(), establishment_id: t.establishment_id, email: t.new_owner_email, role: "owner", token_hash: hash(token), request_id: null, transfer_id: t.id, created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 7 * 86400e3).toISOString(), accepted_at: null, revoked_at: null });
        t.status = "invited"; return send(res, 200, token);
      }
    }
    // ---- 0036 Promotion (D190). Emulates the RPC rules; the real ones (RLS, balance ≥ 0, idempotency) are tested in PostgreSQL.
    {
      const Q = db.promo, S = Q.settings, adminP = db.roles[sub] === "admin";
      const prefuse = (code) => send(res, 400, { code: "P0001", message: `promotion_refused:${code}`, details: null, hint: null });
      const bal = (est) => Q.ledger.filter((l) => l.establishment_id === est).reduce((x, l) => x + l.amount, 0);
      const price = (m) => (m === "per_booking" ? S.price_per_booking : m === "per_tap" ? S.price_per_tap : null);
      const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // Vietnam date
      const spentToday = (cid) => -Q.ledger.filter((l) => l.campaign_id === cid && ["booking", "tap", "refund"].includes(l.kind) && l.created_at.slice(0, 10) === new Date().toISOString().slice(0, 10)).reduce((x, l) => x + l.amount, 0);
      const expOf = (est) => (est === "test-nail-salon" ? "beauty" : est === PILATES_ID || est === SAMPLE_PILATES_ID ? "sport" : "food");
      const listingOk = (est) => S.enabled && listing(est) && !listing(est).is_sample && active(est).some((x) => x.role === "owner") && P.pubs[est] && !P.pubs[est].hidden;
      const campOk = (c) => c.status === "active" && listingOk(c.establishment_id) && price(c.pay_model) && bal(c.establishment_id) >= price(c.pay_model) && spentToday(c.id) + price(c.pay_model) <= c.daily_cap;
      const add = (row) => { if (bal(row.establishment_id) + row.amount < 0) return false; Q.ledger.push({ id: Q.ledger.length + 1, campaign_id: null, ref: null, note: null, created_by: sub, created_at: new Date().toISOString(), ...row }); return true; };
      const nextMonday = () => { const d = new Date(`${today()}T00:00:00Z`); const dow = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 8 - dow); return d.toISOString().slice(0, 10); };
      const plusDays = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
      if (p === "/__promo") return send(res, 200, Q);
      // Test hook (stands in for the PO saving settings in Admin): test values only, never real prices.
      if (p === "/__promo-settings") { Object.assign(S, await readBody(req)); return send(res, 200, S); }
      // Test hook: make a listing promotable (owner, published page, balance, campaign) — what a real owner would do.
      if (p === "/__promo-seed") {
        const est = url.searchParams.get("est"), uid = "00000000-0000-0000-0000-0000000000aa";
        if (!active(est).some((x) => x.role === "owner")) P.access.push({ id: randomUUID(), establishment_id: est, user_id: uid, role: "owner", source: "invitation", created_at: new Date().toISOString(), revoked_at: null });
        P.pubs[est] ??= { establishment_id: est, content: {}, published_at: new Date().toISOString(), hidden: false };
        Q.ledger.push({ id: Q.ledger.length + 1, establishment_id: est, amount: 1000000, kind: "adjustment", campaign_id: null, ref: null, note: "test", created_by: uid, created_at: new Date().toISOString() });
        Q.campaigns = Q.campaigns.filter((c) => c.establishment_id !== est);
        Q.campaigns.push({ id: randomUUID(), establishment_id: est, pay_model: "per_booking", placements: (url.searchParams.get("placements") ?? "nearby,category_list").split(","), neighbourhood: listing(est)?.neighbourhood ?? "", radius_km: 3, daily_cap: 1000000, offer_key: url.searchParams.get("offer"), status: "active", stop_reason: null, stop_note: null, updated_at: new Date().toISOString() });
        return send(res, 200, { ok: true });
      }
      // Test hook (PROMO-06): give a listing a weekly slot for THIS week (owner + published page as a real one would have).
      if (p === "/__promo-slot") {
        const est = url.searchParams.get("est"), uid = "00000000-0000-0000-0000-0000000000ab";
        if (!active(est).some((x) => x.role === "owner")) P.access.push({ id: randomUUID(), establishment_id: est, user_id: uid, role: "owner", source: "invitation", created_at: new Date().toISOString(), revoked_at: null });
        P.pubs[est] ??= { establishment_id: est, content: {}, published_at: new Date().toISOString(), hidden: false };
        const d = new Date(`${today()}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() || 7) - 1));
        Q.slots.push({ id: randomUUID(), establishment_id: est, area: listing(est)?.neighbourhood ?? "", experience_id: expOf(est), week_start: d.toISOString().slice(0, 10), price: 1 });
        return send(res, 200, { ok: true });
      }
      const PROMO_FNS = ["promotion_my_balance", "promotion_stats", "create_topup", "cancel_topup", "staff_credit_topup", "staff_adjust_balance", "staff_save_promotion_settings", "save_campaign", "pause_campaign", "promotion_weekly_grid", "buy_weekly_slot", "get_sponsored", "record_ad_tap", "get_weekly_picks"];
      if (p.startsWith("/rest/v1/rpc/") && PROMO_FNS.includes(p.slice(13))) {
        const fn = p.slice(13), a = await readBody(req);
        if (fn === "get_sponsored") {
          if (!S.enabled || !["nearby", "category_list"].includes(a.placement)) return send(res, 200, null);
          const c = Q.campaigns.find((x) => x.placements.includes(a.placement) && expOf(x.establishment_id) === a.exp && campOk(x));
          if (!c) return send(res, 200, null);
          const r = listing(c.establishment_id), [lon, lat] = COORDS[c.establishment_id] ?? [106.7, 10.77];
          if (a.viewer && !Q.events.some((e) => e.campaign_id === c.id && e.viewer === a.viewer && e.day === today() && e.kind === "view")) Q.events.push({ campaign_id: c.id, establishment_id: c.establishment_id, kind: "view", viewer: a.viewer, day: today() });
          return send(res, 200, { campaign_id: c.id, slot_id: null, kind: "campaign", establishment_id: r.id, name: P.pubs[r.id]?.content?.name ?? r.name, neighbourhood: r.neighbourhood, venue_type: r.venue_type, lat, lon, offer: c.offer_key ?? null, experience: a.exp, radius_km: c.radius_km });
        }
        // 0040 (PROMO-06): this week's weekly-slot holders (eligible, same experience), minus `exclude`, ≤ max per area; one view each.
        if (fn === "get_weekly_picks") {
          if (!S.enabled || !["nearby", "category_list"].includes(a.placement)) return send(res, 200, []);
          const d = new Date(`${today()}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() || 7) - 1));
          const wk = d.toISOString().slice(0, 10);
          const picks = Q.slots.filter((x) => x.week_start === wk && x.experience_id === a.exp && x.establishment_id !== a.exclude && listingOk(x.establishment_id)).slice(0, S.max_weekly_slots_per_area);
          for (const x of picks) if (a.viewer && !Q.events.some((e) => e.slot_id === x.id && e.viewer === a.viewer && e.day === today() && e.kind === "view")) Q.events.push({ slot_id: x.id, establishment_id: x.establishment_id, kind: "view", viewer: a.viewer, day: today() });
          return send(res, 200, picks.map((x) => { const r = listing(x.establishment_id), [lon, lat] = COORDS[r.id] ?? [106.7, 10.77];
            return { campaign_id: null, slot_id: x.id, kind: "weekly", establishment_id: r.id, name: P.pubs[r.id]?.content?.name ?? r.name, neighbourhood: r.neighbourhood, venue_type: r.venue_type, lat, lon, offer: null, experience: a.exp, radius_km: null }; }));
        }
        if (fn === "record_ad_tap") {
          const slot = Q.slots.find((x) => x.id === a.target);
          if (slot) { // a weekly slot is paid when bought: a tap is counted (after a view, once a day), never charged
            if (!Q.events.some((e) => e.slot_id === slot.id && e.viewer === a.viewer && e.kind === "view" && e.day === today()) || Q.events.some((e) => e.slot_id === slot.id && e.viewer === a.viewer && e.kind === "tap" && e.day === today())) return send(res, 200, { counted: false, charged: false });
            Q.events.push({ slot_id: slot.id, establishment_id: slot.establishment_id, kind: "tap", viewer: a.viewer, day: today() });
            return send(res, 200, { counted: true, charged: false });
          }
          const c = Q.campaigns.find((x) => x.id === a.target);
          if (!c || !Q.events.some((e) => e.campaign_id === c.id && e.viewer === a.viewer && e.kind === "view" && e.day === today()) || Q.events.some((e) => e.campaign_id === c.id && e.viewer === a.viewer && e.kind === "tap" && e.day === today())) return send(res, 200, { counted: false, charged: false });
          Q.events.push({ campaign_id: c.id, establishment_id: c.establishment_id, kind: "tap", viewer: a.viewer, day: today() });
          const charged = c.pay_model === "per_tap" && campOk(c) && add({ establishment_id: c.establishment_id, amount: -price("per_tap"), kind: "tap", campaign_id: c.id, ref: randomUUID() });
          return send(res, 200, { counted: true, charged: Boolean(charged) });
        }
        if (!sub) return send(res, 401, { message: "not_authenticated" });
        if (fn === "staff_save_promotion_settings") {
          if (!adminP) return denied("not_admin");
          const v = a.v ?? {}, n = (x) => (x === null || x === undefined || x === "" ? null : Number(x));
          const next = { enabled: Boolean(v.enabled), price_per_booking: n(v.price_per_booking), price_per_tap: n(v.price_per_tap), weekly_slot_price: n(v.weekly_slot_price), max_weekly_slots_per_area: n(v.max_weekly_slots_per_area) ?? 2, default_daily_cap: n(v.default_daily_cap),
            topup_amounts: [...(v.topup_amounts ?? [])].map(Number).sort((x, y) => x - y), bank_bin: v.bank_bin?.trim() || null, bank_account_no: v.bank_account_no?.trim() || null, bank_account_name: v.bank_account_name?.trim().toUpperCase() || null, updated_at: new Date().toISOString() };
          if ((next.bank_bin && !/^\d{6}$/.test(next.bank_bin)) || (next.bank_account_no && !/^[0-9A-Za-z]{4,19}$/.test(next.bank_account_no)) || (next.bank_account_name && !/^[A-Z0-9 .,&()-]{2,70}$/.test(next.bank_account_name))) return prefuse("bad_settings");
          Object.assign(S, next); return send(res, 204);
        }
        if (fn === "staff_credit_topup") {
          if (!adminP) return denied("not_admin");
          const tp = Q.topups.find((x) => x.id === a.tid && x.status === "pending"); if (!tp) return prefuse("topup_not_pending");
          if (isPartner(tp.establishment_id)) return prefuse("own_business");
          Object.assign(tp, { status: "credited", decided_at: new Date().toISOString() });
          add({ establishment_id: tp.establishment_id, amount: tp.amount, kind: "topup", ref: tp.reference, note: "VietQR" });
          notifyAll(tp.establishment_id, "promotion-topup-credited", { amount: tp.amount, reference: tp.reference });
          return send(res, 200, bal(tp.establishment_id));
        }
        if (fn === "staff_adjust_balance") {
          if (!adminP) return denied("not_admin");
          if (String(a.reason ?? "").trim().length < 5) return prefuse("reason_required");
          return add({ establishment_id: a.est, amount: Number(a.amt), kind: "adjustment", note: a.reason }) ? send(res, 200, bal(a.est)) : prefuse("insufficient_balance");
        }
        if (fn === "pause_campaign") {
          if (!isPartner(a.est) && !staffP) return denied("not_partner");
          const c = Q.campaigns.find((x) => x.establishment_id === a.est); if (!c) return prefuse("no_campaign");
          if (a.pause) { if (c.status !== "active") return send(res, 200, c.status); Object.assign(c, { status: "paused", stop_reason: isPartner(a.est) ? "owner" : "staff", stop_note: a.note || null }); return send(res, 200, "paused"); }
          if (!staffP && c.stop_reason !== "owner" && c.status !== "active") return prefuse("staff_must_resume");
          Object.assign(c, { status: "active", stop_reason: null, stop_note: null, updated_at: new Date().toISOString() }); return send(res, 200, "active");
        }
        if (!isPartner(a.est) && !(staffP && ["promotion_my_balance", "promotion_stats", "promotion_weekly_grid"].includes(fn)) && fn !== "cancel_topup") return denied("not_partner");
        if (fn === "promotion_my_balance") return send(res, 200, bal(a.est));
        if (fn === "promotion_stats") {
          const ev = Q.events.filter((e) => e.establishment_id === a.est);
          return send(res, 200, { views: ev.filter((e) => e.kind === "view").length, taps: ev.filter((e) => e.kind === "tap").length, bookings: Q.ledger.filter((l) => l.establishment_id === a.est && l.kind === "booking").length,
            spent: -Q.ledger.filter((l) => l.establishment_id === a.est && ["booking", "tap", "weekly_slot", "refund"].includes(l.kind)).reduce((x, l) => x + l.amount, 0), balance: bal(a.est) });
        }
        if (fn === "create_topup") {
          if (!S.enabled || !S.bank_bin || !S.bank_account_no || !S.bank_account_name) return prefuse("topup_not_open");
          if (!Number.isInteger(a.amt) || a.amt < 10000 || a.amt > 100000000) return prefuse("bad_amount");
          if (Q.topups.filter((x) => x.establishment_id === a.est && x.status === "pending").length >= 3) return prefuse("too_many_topups");
          const AL = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", ref = "KSAD " + [...randomBytes(5)].map((b) => AL[b % 32]).join("");
          const tp = { id: randomUUID(), establishment_id: a.est, amount: a.amt, reference: ref, status: "pending", created_at: new Date().toISOString(), decided_at: null, note: null };
          Q.topups.push(tp); return send(res, 200, { id: tp.id, reference: ref, amount: a.amt });
        }
        if (fn === "cancel_topup") {
          const tp = Q.topups.find((x) => x.id === a.tid); if (!tp || !(isPartner(tp.establishment_id) || adminP)) return denied("not_partner");
          if (tp.status !== "pending") return prefuse("topup_not_pending");
          tp.status = "cancelled"; return send(res, 204);
        }
        if (fn === "save_campaign") {
          const d = a.details ?? {}, m = d.pay_model ?? "per_booking", pl = [...new Set(d.placements ?? [])];
          if (!S.enabled) return prefuse("promotion_off");
          if (!price(m)) return prefuse("price_not_set");
          if (!pl.length || !pl.every((x) => ["nearby", "category_list"].includes(x)) || !(d.daily_cap >= price(m)) || !(d.radius_km >= 0.5 && d.radius_km <= 20)) return prefuse("bad_campaign");
          let c = Q.campaigns.find((x) => x.establishment_id === a.est);
          if (!c) { c = { id: randomUUID(), establishment_id: a.est, status: "active", stop_reason: null, stop_note: null }; Q.campaigns.push(c); }
          Object.assign(c, { pay_model: m, placements: pl, neighbourhood: listing(a.est)?.neighbourhood ?? "", radius_km: d.radius_km, daily_cap: d.daily_cap, offer_key: d.offer_key ?? null, updated_at: new Date().toISOString() });
          return send(res, 200, c.id);
        }
        if (fn === "promotion_weekly_grid") {
          const area = listing(a.est)?.neighbourhood;
          return send(res, 200, [0, 7, 14, 21].map((k) => { const w = plusDays(nextMonday(), k), here = Q.slots.filter((x) => x.area === area && x.experience_id === a.exp && x.week_start === w);
            return { week_start: w, capacity: S.max_weekly_slots_per_area, price: S.weekly_slot_price, taken: here.length, mine: here.some((x) => x.establishment_id === a.est) }; }));
        }
        if (fn === "buy_weekly_slot") {
          if (!S.enabled) return prefuse("promotion_off");
          if (!S.weekly_slot_price) return prefuse("price_not_set");
          if (listing(a.est)?.is_sample) return prefuse("sample_never_promoted");
          const area = listing(a.est)?.neighbourhood, here = Q.slots.filter((x) => x.area === area && x.experience_id === a.exp && x.week_start === a.week);
          if (here.some((x) => x.establishment_id === a.est)) return prefuse("already_bought");
          if (here.length >= S.max_weekly_slots_per_area) return prefuse("week_full");
          if (bal(a.est) < S.weekly_slot_price) return prefuse("insufficient_balance");
          const sid = randomUUID(); Q.slots.push({ id: sid, establishment_id: a.est, area, experience_id: a.exp, week_start: a.week });
          add({ establishment_id: a.est, amount: -S.weekly_slot_price, kind: "weekly_slot", ref: sid }); return send(res, 200, bal(a.est));
        }
      }
      const tq = p.replace("/rest/v1/", "");
      if (tq === "promotion_settings" && req.method === "GET") return sub ? one([S]) : one([]);
      if (tq === "promotion_ledger" && req.method === "GET") return rows([...Q.ledger].filter((l) => isPartner(l.establishment_id) || staffP).reverse());
      if (tq === "promotion_topups" && req.method === "GET") return rows([...Q.topups].filter((x) => isPartner(x.establishment_id) || staffP).reverse());
      if (tq === "promotion_campaigns" && req.method === "GET") return rows(Q.campaigns.filter((x) => isPartner(x.establishment_id) || staffP));
      if (tq.startsWith("promotion_") && req.method !== "GET") return denied(`new row violates row-level security policy for table "${tq}"`);
    }
    const t = p.replace("/rest/v1/", "");
    if (t === "restaurants" && req.method === "GET") {
      let list = RESTAURANTS;
      const or = url.searchParams.get("or"), inIds = url.searchParams.get("id")?.startsWith("in.") ? url.searchParams.get("id").slice(4, -1).split(",").map((x) => x.replace(/"/g, "")) : null;
      if (or) { const term = (or.match(/ilike\.%(.*?)%/) ?? [])[1]?.toLowerCase() ?? ""; list = list.filter((r) => r.name.toLowerCase().includes(term) || r.address.toLowerCase().includes(term)); }
      if (inIds) list = list.filter((r) => inIds.includes(r.id));
      const fs = filters(url).filter(([k, v]) => k !== "or" && !(k === "id" && v.startsWith("in.")));
      return one(page(list.filter((r) => match(r, fs)), url));
    }
    if (t === "establishment_experiences" && req.method === "GET") {
      const est = url.searchParams.get("establishment_id"), exp = url.searchParams.get("experience_id");
      if (exp === "eq.beauty" || est?.startsWith("in.")) return send(res, 200, [...(exp === "eq.beauty" || est.includes("test-nail-salon") ? [NAIL_TAG] : []), ...(est?.includes(PILATES_ID) ? [SPORT_TAG] : []), ...(est?.includes(SAMPLE_PILATES_ID) ? [{ establishment_id: SAMPLE_PILATES_ID, experience_id: "sport" }] : []), ...(est?.includes(SAMPLE_BOUTIQUE_ID) ? [{ establishment_id: SAMPLE_BOUTIQUE_ID, experience_id: "shopping" }] : [])]);
      return send(res, 200, [{ experience_id: est === "eq.test-nail-salon" ? "beauty" : est === `eq.${PILATES_ID}` || est === `eq.${SAMPLE_PILATES_ID}` ? "sport" : est === `eq.${SAMPLE_BOUTIQUE_ID}` ? "shopping" : "food" }]);
    }
    if (t === "experience_items" && req.method === "GET" && url.searchParams.get("experience_id") === "eq.beauty") return send(res, 200, BEAUTY_ITEMS);
    if (t === "restaurant_sources" && req.method === "GET" && url.searchParams.get("restaurant_id")?.includes("test-nail-salon")) return send(res, 200, []);
    if (t === "offerings" && req.method === "GET" && BEAUTY_ITEMS.some((i) => url.searchParams.get("item_id")?.includes(i.id))) return send(res, 200, []);
    if (t === "dishes" && req.method === "GET") {
      let list = DISHES;
      const or = url.searchParams.get("or"), idf = url.searchParams.get("id");
      if (or) { const term = ((or.match(/ilike\.%(.*?)%/) ?? [])[1] ?? "").toLowerCase(); list = list.filter((d) => d.name_vi.toLowerCase().includes(term) || d.name_en.toLowerCase().includes(term)); }
      if (idf?.startsWith("in.")) { const ids = idf.slice(4, -1).split(",").map((x) => x.replace(/"/g, "")); list = list.filter((d) => ids.includes(d.id)); }
      return send(res, 200, page(list, url));
    }
    if (t === "partner_publications" && req.method === "GET") return rows(Object.values(P.pubs).filter((x) => !x.hidden || isPartner(x.establishment_id) || staffP));
    if (t === "partner_drafts") {
      if (req.method === "GET") return rows(Object.entries(P.drafts).filter(([k]) => isPartner(k) || staffP).map(([k, v]) => ({ establishment_id: k, ...v })));
      if (req.method === "POST") { const b = await readBody(req); if (!isPartner(b.establishment_id)) return denied("new row violates row-level security policy for table \"partner_drafts\""); P.drafts[b.establishment_id] = { content: b.content, updated_at: new Date().toISOString(), updated_by: sub }; return send(res, 201); }
    }
    if (t === "partner_notifications") {
      if (req.method === "GET") return rows(P.notes.filter((n) => n.recipient_id === sub || staffP).sort((x, y) => y.created_at.localeCompare(x.created_at)));
      if (req.method === "PATCH") { const b = await readBody(req); P.notes.filter((n) => n.recipient_id === sub && match(n, filters(url))).forEach((n) => (n.read_at = b.read_at)); return send(res, 204); }
    }
    if (t === "partner_invitation_requests" && req.method === "GET") return rows(P.requests.filter((r) => r.requester_id === sub || staffP));
    if (t === "partner_business_submissions" && req.method === "GET") return rows(P.submissions.filter((r) => r.requester_id === sub || staffP));
    if (t === "partner_invitations" && req.method === "GET") return rows(staffP ? P.invitations : []);
    if (t === "partner_access" && req.method === "GET") return rows(P.access.filter((x) => (x.user_id === sub || staffP) && !x.revoked_at));
    if (t === "partner_transfers" && req.method === "GET") return rows(P.transfers.filter((x) => x.from_user === sub || isPartner(x.establishment_id) || staffP));
    if (t === "partner_disputes" && req.method === "GET") return rows(P.disputes.filter((x) => x.claimant_id === sub || staffP));
    if (t === "partner_publication_history" && req.method === "GET") return rows(P.history.filter((x) => isPartner(x.establishment_id) || staffP));
    if (t.startsWith("partner_") && req.method !== "GET") return denied(`new row violates row-level security policy for table "${t}"`);
  }
  // ---- rest ---------------------------------------------------------------------------------
  if (p === "/rest/v1/rpc/delete_my_account") {
    const sub = subOf(req);
    if (!sub) return send(res, 401, { message: "not signed in" });
    db.users = db.users.filter((u) => u.id !== sub);
    for (const t of Object.keys(db.tables)) db.tables[t] = db.tables[t].filter((r) => r.user_id !== sub);
    return send(res, 204);
  }
  // 0016 Founding Member programme (cap 100, 90 days; the real rules are tested in PostgreSQL)
  if (p === "/rest/v1/rpc/founding_places_left") return send(res, 200, 100 - Object.keys(db.founding ?? {}).length);
  if (p === "/rest/v1/rpc/claim_founding_membership") {
    const sub = subOf(req);
    if (!sub) return send(res, 401, { message: "not_authenticated" });
    db.founding ??= {};
    const refuse = (r) => send(res, 400, { code: "P0001", message: `founding_refused:${r}`, details: null, hint: null });
    if (db.founding[sub]) return refuse("already_claimed");
    const m = db.memberships[sub];
    if (m && m.tier !== "free" && (!m.valid_until || new Date(m.valid_until) > new Date())) return refuse("already_member");
    const valid_until = new Date(Date.now() + 90 * 86400e3).toISOString();
    db.founding[sub] = valid_until;
    db.memberships[sub] = { user_id: sub, tier: "premium", source: "founding", valid_until, updated_at: new Date().toISOString() };
    return send(res, 200, { claimed: true, tier: "premium", valid_until });
  }
  if (p === "/rest/v1/rpc/menu_unlock_usage") { // 0016: the member's unlocks this period (the mock records none) + quota
    const sub = subOf(req);
    if (!sub) return send(res, 401, { message: "not_authenticated" });
    const m = db.memberships[sub], tier = m && (!m.valid_until || new Date(m.valid_until) > new Date()) ? m.tier : "plus"; // default tier (0016)
    const now = new Date(Date.now() + 7 * 3600e3); // Ho Chi Minh City calendar month
    return send(res, 200, { used: 0, limit: { free: 5, plus: 30, premium: null }[tier], period_start: `${now.toISOString().slice(0, 7)}-01`, enforced: false });
  }
  const table = p.replace("/rest/v1/", "");
  const one = (rows) => (req.headers.accept ?? "").includes("vnd.pgrst.object")
    ? (rows.length === 1 ? send(res, 200, rows[0]) : send(res, 406, { code: "PGRST116", message: "0 rows", details: "", hint: null })) : send(res, 200, rows);
  if (table === "user_roles" && req.method !== "GET") return send(res, 403, { code: "42501", message: "new row violates row-level security policy for table \"user_roles\"" }); // no client write policy
  if (table === "user_memberships") { // 0013: read own (admins read all); writes by admins only
    const sub = subOf(req), admin = sub && db.roles[sub] === "admin";
    if (req.method === "GET") return one(Object.values(db.memberships).filter((m) => (admin || m.user_id === sub) && match(m, filters(url))));
    if (!admin) return send(res, 403, { code: "42501", message: "new row violates row-level security policy for table \"user_memberships\"" });
    const body = await readBody(req);
    for (const r of Array.isArray(body) ? body : [body]) db.memberships[r.user_id] = { valid_until: null, source: "test", ...r };
    return send(res, 201);
  }
  if (table === "user_roles") { // "read own role" policy: a user sees only their own row
    const sub = subOf(req), role = sub && db.roles[sub];
    const rows = role && match({ user_id: sub }, filters(url)) ? [{ role }] : [];
    if ((req.headers.accept ?? "").includes("vnd.pgrst.object")) return rows.length === 1 ? send(res, 200, rows[0]) : send(res, 406, { code: "PGRST116", message: "0 rows", details: "", hint: null });
    return send(res, 200, rows);
  }
  if (!db.tables[table]) return send(res, 500, { message: `mock: table ${table} not served (catalogue falls back to bundled data)` });
  const sub = subOf(req);
  const own = (r) => sub && r.user_id === sub; // emulates owner-only RLS
  if (req.method === "GET") {
    if (db.delay && table !== "user_profiles") await new Promise((r) => setTimeout(r, db.delay)); // slow account load
    const rows = db.tables[table].filter((r) => own(r) && match(r, filters(url)));
    if ((req.headers.accept ?? "").includes("vnd.pgrst.object")) return rows.length === 1 ? send(res, 200, rows[0]) : send(res, 406, { code: "PGRST116", message: "0 rows", details: "", hint: null });
    return send(res, 200, rows);
  }
  if (req.method === "POST") {
    if (db.fail) return send(res, 503, { message: "mock outage" });
    const body = await readBody(req);
    if (db.delay) await new Promise((r) => setTimeout(r, db.delay)); // a slow write lands late, like a real network
    const rows = Array.isArray(body) ? body : [body];
    if (rows.some((r) => r.user_id !== sub)) return send(res, 403, { code: "42501", message: "new row violates row-level security policy" });
    const ignore = (req.headers.prefer ?? "").includes("ignore-duplicates");
    for (const r of rows) {
      const i = db.tables[table].findIndex((x) => keyOf(table, x) === keyOf(table, r));
      if (i === -1) db.tables[table].push(r); else if (!ignore) db.tables[table][i] = { ...db.tables[table][i], ...r };
    }
    return send(res, 201);
  }
  if (req.method === "DELETE") {
    if (db.fail) return send(res, 503, { message: "mock outage" });
    if (db.delay) await new Promise((r) => setTimeout(r, db.delay));
    db.tables[table] = db.tables[table].filter((r) => !(own(r) && match(r, filters(url))));
    return send(res, 204);
  }
  send(res, 404, { message: "not found" });
}).listen(PORT, () => console.log(`mock supabase on :${PORT}`));
