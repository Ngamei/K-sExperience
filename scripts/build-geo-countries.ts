/**
 * D183 — geography for the countries after Vietnam (Thailand, Malaysia), built like scripts/build-geo.ts.
 *
 *   npm run data:geo-countries
 *
 * Inputs : data/source/geoBoundaries-THA-ADM1.geojson, data/source/geoBoundaries-MYS-ADM1.geojson
 *          (geoBoundaries gbOpen ADM1, from OpenStreetMap — ODbL 1.0, "© OpenStreetMap contributors")
 * Outputs: data/countries/<cc>/country.geojson   — provinces/states, full precision, our ids
 *          data/countries/<cc>/regions.json       — culinary regions
 *          data/countries/<cc>/provinces.json     — provinces/states (label point, bbox)
 *          data/countries/<cc>/city-boundary.geojson — the city we cover (Bangkok / Kuala Lumpur)
 *          public/geo/<cc>/{country,regions,locator,city}.json — simplified for the browser
 *
 * Regions:
 *  - Thailand: the four-region system (North 17, Northeast 20, Central 26 incl. Bangkok, South 14) —
 *    https://en.wikipedia.org/wiki/Regions_of_Thailand ("also as a loose cultural grouping").
 *  - Malaysia: the Peninsular regions (Northern, Central, Southern, East Coast) plus East Malaysia (Borneo) —
 *    https://en.wikipedia.org/wiki/Peninsular_Malaysia
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

type Ring = [number, number][];
type Poly = Ring[];
type Geometry = { type: string; coordinates: unknown };
type Feature = { type: "Feature"; properties: Record<string, unknown>; geometry: Geometry };

const root = path.resolve(__dirname, "..");
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const polysOf = (g: Geometry): Poly[] => (g.type === "Polygon" ? [g.coordinates as Poly] : (g.coordinates as Poly[]));
const ringArea = (r: Ring) => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); };
const inRing = (x: number, y: number, r: Ring) => { let inside = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i]; const [xj, yj] = r[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside; } return inside; };
const inPoly = (x: number, y: number, p: Poly) => inRing(x, y, p[0]) && !p.slice(1).some((h) => inRing(x, y, h));
const segDist = (x: number, y: number, a: [number, number], b: [number, number]) => { const dx = b[0] - a[0]; const dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - (a[0] + t * dx), y - (a[1] + t * dy)); };
function labelPoint(p: Poly): [number, number] {
  const r = p[0]; const xs = r.map((c) => c[0]); const ys = r.map((c) => c[1]);
  const [minx, maxx, miny, maxy] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let best: [number, number] = [(minx + maxx) / 2, (miny + maxy) / 2]; let bestD = -1; const N = 40;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
    const x = minx + ((maxx - minx) * i) / N; const y = miny + ((maxy - miny) * j) / N;
    if (!inPoly(x, y, p)) continue;
    let d = Infinity; for (const ring of p) for (let k = 0; k < ring.length - 1; k++) d = Math.min(d, segDist(x, y, ring[k], ring[k + 1]));
    if (d > bestD) { bestD = d; best = [x, y]; }
  }
  return [Number(best[0].toFixed(4)), Number(best[1].toFixed(4))];
}
const bboxOf = (polys: Poly[]) => { let [a, b, c, d] = [Infinity, Infinity, -Infinity, -Infinity]; for (const p of polys) for (const [x, y] of p[0]) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d].map((v) => Number(v.toFixed(4))); };

interface RegionDef { id: string; nameEn: string; nameVi: string; color: string; blurbEn: string; blurbVi: string; members: string[] }
interface CountryDef { cc: string; iso3: string; nameEn: string; cityProvince: string; cityName: string; rename?: Record<string, string>; regions: RegionDef[]; regionSource: string }

const COUNTRIES: CountryDef[] = [
  {
    cc: "th", iso3: "THA", nameEn: "Thailand", cityProvince: "th-bangkok", cityName: "Bangkok",
    rename: { "Nong Bua Lam Phu": "Nong Bua Lamphu", "Phangnga": "Phang Nga", "Lopburi": "Lop Buri" },
    regionSource: "https://en.wikipedia.org/wiki/Regions_of_Thailand",
    regions: [
      { id: "th-north", nameEn: "Northern Thailand", nameVi: "Miền Bắc Thái Lan", color: "#C9D4C1", blurbEn: "Lanna cooking of the mountain valleys around Chiang Mai.", blurbVi: "Ẩm thực Lanna của các thung lũng quanh Chiang Mai.",
        members: ["Chiang Mai", "Chiang Rai", "Lampang", "Lamphun", "Mae Hong Son", "Nan", "Phayao", "Phrae", "Uttaradit", "Tak", "Kamphaeng Phet", "Phetchabun", "Phichit", "Phitsanulok", "Sukhothai", "Nakhon Sawan", "Uthai Thani"] },
      { id: "th-northeast", nameEn: "Northeast (Isan)", nameVi: "Đông Bắc (Isan)", color: "#E3C9B4", blurbEn: "Isan: the Khorat Plateau, home of som tam, larb and grilled chicken with sticky rice.", blurbVi: "Isan: cao nguyên Khorat, quê của som tam, larb và gà nướng ăn với xôi.",
        members: ["Amnat Charoen", "Bueng Kan", "Buri Ram", "Chaiyaphum", "Kalasin", "Khon Kaen", "Loei", "Maha Sarakham", "Mukdahan", "Nakhon Phanom", "Nakhon Ratchasima", "Nong Bua Lamphu", "Nong Khai", "Roi Et", "Sakon Nakhon", "Si Sa Ket", "Surin", "Ubon Ratchathani", "Udon Thani", "Yasothon"] },
      { id: "th-central", nameEn: "Central Thailand", nameVi: "Miền Trung Thái Lan", color: "#D8C9DE", blurbEn: "The Chao Phraya plain around Bangkok, including the east and west.", blurbVi: "Đồng bằng sông Chao Phraya quanh Bangkok, gồm cả miền đông và miền tây.",
        members: ["Ang Thong", "Bangkok", "Chai Nat", "Lop Buri", "Nakhon Pathom", "Nonthaburi", "Pathum Thani", "Phra Nakhon Si Ayutthaya", "Samut Prakan", "Samut Sakhon", "Samut Songkhram", "Saraburi", "Sing Buri", "Suphan Buri", "Nakhon Nayok", "Chachoengsao", "Chanthaburi", "Chon Buri", "Prachin Buri", "Rayong", "Sa Kaeo", "Trat", "Kanchanaburi", "Phetchaburi", "Prachuap Khiri Khan", "Ratchaburi"] },
      { id: "th-south", nameEn: "Southern Thailand", nameVi: "Miền Nam Thái Lan", color: "#BFD6D6", blurbEn: "The peninsula between the Andaman Sea and the Gulf of Thailand.", blurbVi: "Bán đảo giữa biển Andaman và vịnh Thái Lan.",
        members: ["Chumphon", "Krabi", "Nakhon Si Thammarat", "Narathiwat", "Pattani", "Phang Nga", "Phatthalung", "Phuket", "Ranong", "Satun", "Songkhla", "Surat Thani", "Trang", "Yala"] },
    ],
  },
  {
    cc: "my", iso3: "MYS", nameEn: "Malaysia", cityProvince: "my-kuala-lumpur", cityName: "Kuala Lumpur",
    rename: { Malacca: "Melaka" },
    regionSource: "https://en.wikipedia.org/wiki/Peninsular_Malaysia",
    regions: [
      { id: "my-northern", nameEn: "Northern Peninsula", nameVi: "Miền Bắc bán đảo", color: "#C9D4C1", blurbEn: "Perlis, Kedah, Penang and Perak.", blurbVi: "Perlis, Kedah, Penang và Perak.", members: ["Perlis", "Kedah", "Penang", "Perak"] },
      { id: "my-central", nameEn: "Central Peninsula", nameVi: "Miền Trung bán đảo", color: "#D8C9DE", blurbEn: "Selangor with Kuala Lumpur and Putrajaya.", blurbVi: "Selangor cùng Kuala Lumpur và Putrajaya.", members: ["Selangor", "Kuala Lumpur", "Putrajaya"] },
      { id: "my-southern", nameEn: "Southern Peninsula", nameVi: "Miền Nam bán đảo", color: "#E3C9B4", blurbEn: "Negeri Sembilan, Melaka and Johor.", blurbVi: "Negeri Sembilan, Melaka và Johor.", members: ["Negeri Sembilan", "Melaka", "Johor"] },
      { id: "my-east-coast", nameEn: "East Coast", nameVi: "Bờ Đông", color: "#E8D9A8", blurbEn: "Kelantan, Terengganu and Pahang on the South China Sea.", blurbVi: "Kelantan, Terengganu và Pahang bên Biển Đông.", members: ["Kelantan", "Terengganu", "Pahang"] },
      { id: "my-borneo", nameEn: "East Malaysia (Borneo)", nameVi: "Đông Malaysia (Borneo)", color: "#BFD6D6", blurbEn: "Sabah, Sarawak and Labuan on the island of Borneo.", blurbVi: "Sabah, Sarawak và Labuan trên đảo Borneo.", members: ["Sabah", "Sarawak", "Labuan"] },
    ],
  },
];

const SHORT: Record<string, string> = {"th-north": "North", "th-northeast": "Isan", "th-central": "Central", "th-south": "South", "my-northern": "Northern", "my-central": "Central", "my-southern": "Southern", "my-east-coast": "East Coast", "my-borneo": "Borneo"};
const out = (rel: string, data: unknown, compact = false) => {
  const file = path.join(root, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, compact || rel.startsWith("public") ? 0 : 2) + "\n");
};
const ms = path.join(root, "node_modules/mapshaper/bin/mapshaper");
const run = (args: string[]) => execFileSync(process.execPath, [ms, ...args], { stdio: "pipe" });

for (const c of COUNTRIES) {
  const srcFile = `data/source/geoBoundaries-${c.iso3}-ADM1.geojson`;
  const src = JSON.parse(readFileSync(path.join(root, srcFile), "utf8"));
  const meta = JSON.parse(readFileSync(path.join(root, `data/source/geoBoundaries-${c.iso3}-ADM1-metaData.json`), "utf8"));
  const regionOf = new Map<string, string>();
  for (const r of c.regions) for (const m of r.members) { if (regionOf.has(m)) throw new Error(`${m} in two regions`); regionOf.set(m, r.id); }
  const features: Feature[] = [];
  const provinces = (src.features as Feature[]).map((f) => {
    const raw = String(f.properties.shapeName).replace(/ Province$/, "").trim();
    const nameEn = c.rename?.[raw] ?? raw;
    const regionId = regionOf.get(nameEn);
    if (!regionId) throw new Error(`${c.nameEn}: no region for ${nameEn}`);
    const id = `${c.cc}-${slug(nameEn)}`;
    const polys = polysOf(f.geometry);
    const main = [...polys].sort((a, b) => ringArea(b[0]) - ringArea(a[0]))[0];
    const iso = String(f.properties.shapeISO ?? "");
    features.push({ type: "Feature", properties: { id, kind: "province", nameVi: nameEn, nameEn, regionId, iso }, geometry: f.geometry });
    const kind = /^(Bangkok|Kuala Lumpur|Putrajaya|Labuan)$/.test(nameEn) ? "city" : "province";
    return { id, nameVi: nameEn, nameEn, iso, regionId, kind, labelPoint: labelPoint(main), bbox: bboxOf(polys) };
  }).sort((a, b) => a.id.localeCompare(b.id));
  const expected = c.regions.reduce((n, r) => n + r.members.length, 0);
  if (provinces.length !== expected) throw new Error(`${c.nameEn}: ${provinces.length} units, expected ${expected}`);
  const source = { source: `geoBoundaries gbOpen ${c.iso3} ADM1 (${meta.boundarySource}, boundaryYear ${meta.boundaryYear}, build ${meta.buildDate})`, sourceUrl: `https://github.com/wmgeolab/geoBoundaries/tree/main/releaseData/gbOpen/${c.iso3}/ADM1`, license: meta.boundaryLicense, attribution: "© OpenStreetMap contributors" };
  const dir = `data/countries/${c.cc}`;
  out(`${dir}/country.geojson`, { type: "FeatureCollection", metadata: source, features }, true);
  // `nameVi` is the name shown first (Vietnam: the Vietnamese name). For other countries it is a short English name;
  // the Vietnamese translation stays in `nameViTranslation` for reference.
  out(`${dir}/regions.json`, { metadata: { note: `Culinary regions of ${c.nameEn} (D183).`, source: c.regionSource }, regions: c.regions.map(({ nameVi, ...full }, i) => { const r = Object.fromEntries(Object.entries(full).filter(([k]) => k !== "members")) as Omit<RegionDef, "members" | "nameVi">; return { ...r, nameVi: SHORT[r.id], nameViTranslation: nameVi, order: i + 1, provinceIds: provinces.filter((p) => p.regionId === r.id).map((p) => p.id) }; }) });
  out(`${dir}/provinces.json`, { metadata: source, provinces, archipelagos: [] });
  const city = features.find((f) => f.properties.id === c.cityProvince);
  if (!city) throw new Error(`${c.nameEn}: no ${c.cityProvince}`);
  out(`${dir}/city-boundary.geojson`, { type: "FeatureCollection", metadata: { ...source, note: `${c.cityName} administrative area (ADM1 unit).` }, features: [{ type: "Feature", properties: { name: c.cityName }, geometry: city.geometry }] }, true);
  mkdirSync(path.join(root, `public/geo/${c.cc}`), { recursive: true });
  run([`${dir}/country.geojson`, "-simplify", "3%", "keep-shapes", "-o", `public/geo/${c.cc}/country.json`, "precision=0.001", "format=geojson"]);
  run([`${dir}/country.geojson`, "-dissolve", "regionId", "-simplify", "3%", "keep-shapes", "-o", `public/geo/${c.cc}/regions.json`, "precision=0.001", "format=geojson"]);
  run([`${dir}/country.geojson`, "-simplify", "0.4%", "keep-shapes", "-o", `public/geo/${c.cc}/locator.json`, "precision=0.02", "format=geojson"]);
  run([`${dir}/city-boundary.geojson`, "-simplify", "10%", "keep-shapes", "-o", `public/geo/${c.cc}/city.json`, "precision=0.0002", "format=geojson"]);
  console.log(`✓ ${c.nameEn}: ${provinces.length} units in ${c.regions.length} regions; city ${c.cityName}`);
}
