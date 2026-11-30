/**
 * VietMap trial — READ-ONLY comparison of our street-level pins with VietMap geocoding (D111).
 *   VIETMAP_API_KEY=… npx tsx scripts/vietmap-trial.ts [--limit 150] [--offset 0] [--max-calls 1400]
 * Run by .github/workflows/vietmap-trial.yml (the key lives in the GitHub secret VIETMAP_API_KEY and is sent only in
 * VietMap's URL, as their API requires; it is never printed). Writes vietmap-trial-report.md (counts + per-venue
 * class, distance moved, VietMap's ward/district) and appends it to the GitHub job summary. VietMap's coordinates are
 * NOT written anywhere: their terms on storing results are unconfirmed. Canonical data is never changed.
 */
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { classify, trialQuery, type TrialClass, type VietmapPlace } from "../src/lib/data/vietmap-trial";

const root = path.resolve(__dirname, "..");
const KEY = process.env.VIETMAP_API_KEY ?? "";
if (!KEY) { console.error("VIETMAP_API_KEY is not set (add it as a GitHub Actions secret)."); process.exit(2); }
const arg = (k: string, d: number) => { const i = process.argv.indexOf(`--${k}`); return i > -1 ? Number(process.argv[i + 1]) : d; };
const LIMIT = arg("limit", 150), OFFSET = arg("offset", 0), MAX_CALLS = arg("max-calls", 1400);
const BASE = process.env.VIETMAP_BASE_URL ?? "https://maps.vietmap.vn"; // override only for local tests
const redact = (s: string) => s.split(KEY).join("***");

type Est = { id: string; name: string; address: string; neighbourhood?: string; coordinates: [number, number]; coordinatePrecision?: string; isSample?: boolean; closure?: unknown };
const read = (p: string) => JSON.parse(readFileSync(path.join(root, p), "utf8"));
const all: (Est & { mode: string })[] = [
  ...(read("data/hcmc-restaurants.json").restaurants as Est[]).map((e) => ({ ...e, mode: "food" })),
  ...["coffee", "bars", "spa", "sport"].flatMap((m) => (read(`data/experiences/${m}.json`).establishments as Est[]).map((e) => ({ ...e, mode: m }))),
];
const seen = new Set<string>();
const targets = all.filter((e) => !e.isSample && !e.closure && (e.coordinatePrecision ?? "exact") === "street" && !seen.has(e.id) && seen.add(e.id))
  .sort((a, b) => a.mode.localeCompare(b.mode) || a.id.localeCompare(b.id)).slice(OFFSET, OFFSET + LIMIT);

let calls = 0;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function get(pathAndQuery: string): Promise<unknown> {
  if (calls >= MAX_CALLS) throw new Error("daily call budget reached");
  calls++;
  await sleep(350); // VietMap trial: 200 calls/minute per API
  const url = `${BASE}${pathAndQuery}${pathAndQuery.includes("?") ? "&" : "?"}apikey=${encodeURIComponent(KEY)}`;
  const res = await fetch(url, { headers: { accept: "application/json" } });
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${pathAndQuery.split("?")[0]}: ${redact(text).slice(0, 200)}`);
  try { return JSON.parse(text); } catch { throw new Error(`non-JSON from ${pathAndQuery.split("?")[0]}: ${redact(text).slice(0, 200)}`); }
}
/** Shape of a response, for the report (keys and types only — no values, no coordinates). */
const shape = (v: unknown, depth = 0): unknown => depth > 2 ? typeof v : Array.isArray(v) ? [v.length ? shape(v[0], depth + 1) : "empty"] : v && typeof v === "object" ? Object.fromEntries(Object.entries(v as object).slice(0, 25).map(([k, x]) => [k, shape(x, depth + 1)])) : typeof v;

interface Row { mode: string; id: string; name: string; query: string; cls: TrialClass; movedM: number | null; vmWard: string; vmDistrict: string; note: string }
const rows: Row[] = [];
let firstSearch: unknown = null, firstPlace: unknown = null, stopped = "";
async function main() {
for (const e of targets) {
  const query = trialQuery(e.address, e.neighbourhood);
  try {
    const found = await get(`/api/search/v4?text=${encodeURIComponent(query)}&focus=${e.coordinates[1]},${e.coordinates[0]}`);
    firstSearch ??= shape(found);
    const list = (Array.isArray(found) ? found : (found as { data?: unknown[] })?.data ?? []) as { ref_id?: string; refid?: string }[];
    const ref = list[0]?.ref_id ?? list[0]?.refid;
    if (!ref) { rows.push({ mode: e.mode, id: e.id, name: e.name, query, cls: "no-result", movedM: null, vmWard: "", vmDistrict: "", note: "" }); continue; }
    const place = (await get(`/api/place/v4?refid=${encodeURIComponent(ref)}`)) as VietmapPlace;
    firstPlace ??= shape(place);
    const { cls, movedM } = classify(e.address, e.coordinates, place);
    rows.push({ mode: e.mode, id: e.id, name: e.name, query, cls, movedM, vmWard: place.ward ?? "", vmDistrict: place.district ?? "", note: "" });
  } catch (err) {
    const msg = redact((err as Error).message);
    if (/budget/.test(msg) || /HTTP (401|403|423|429)/.test(msg)) { stopped = msg; break; }
    rows.push({ mode: e.mode, id: e.id, name: e.name, query, cls: "no-result", movedM: null, vmWard: "", vmDistrict: "", note: msg.slice(0, 120) });
  }
}
report();
}

function report() {

const count = (c: TrialClass) => rows.filter((r) => r.cls === c).length;
const esc = (s: string) => s.replace(/\|/g, "/");
const md = [
  "# VietMap trial — street-level pins compared",
  "",
  `Checked ${rows.length} of ${targets.length} venues in this batch (offset ${OFFSET}); ${calls} VietMap calls.${stopped ? ` **Stopped early:** ${stopped}.` : ""} Next batch: offset ${OFFSET + rows.length}.`,
  "",
  "| Result | Venues | Meaning |", "| --- | --- | --- |",
  `| door-match | ${count("door-match")} | Same street and house number — candidate for an exact pin after review |`,
  `| street-only | ${count("street-only")} | Same street, house number not matched — stays approximate |`,
  `| different-street | ${count("different-street")} | VietMap found another street — review, never applied |`,
  `| far | ${count("far")} | More than 1.5 km from our pin — review the record |`,
  `| no-result | ${count("no-result")} | Nothing found |`,
  "",
  "VietMap's coordinates are not stored or shown (storage terms unconfirmed). Distances are between our pin and VietMap's result.",
  "",
  "| Mode | Venue | Result | Moved | VietMap ward / district | Query | Note |", "| --- | --- | --- | --- | --- | --- | --- |",
  ...rows.map((r) => `| ${r.mode} | ${esc(r.name)} (\`${r.id}\`) | ${r.cls} | ${r.movedM == null ? "—" : `${r.movedM} m`} | ${esc([r.vmWard, r.vmDistrict].filter(Boolean).join(", "))} | ${esc(r.query)} | ${esc(r.note)} |`),
  "",
  "<details><summary>Response shapes (for debugging; keys and types only)</summary>",
  "", "```json", JSON.stringify({ search: firstSearch, place: firstPlace }, null, 1), "```", "</details>", "",
].join("\n");
writeFileSync(path.join(root, "vietmap-trial-report.md"), md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log("\n----- REPORT -----\n" + md + "\n----- END REPORT -----"); // also in the log (the summary and artifact are not readable everywhere)
console.log(`✓ ${rows.length} venues · door-match ${count("door-match")} · street-only ${count("street-only")} · different-street ${count("different-street")} · far ${count("far")} · no-result ${count("no-result")} · calls ${calls}${stopped ? ` · stopped: ${stopped}` : ""}`);
if (stopped && !rows.length) process.exit(1);
}
main().catch((err) => { console.error(redact((err as Error).message)); process.exit(1); });
