/**
 * Sprint 5 D5 — pilot readiness for the two pilot catchments (plan D91): District 1 – CBD and Thảo Điền.
 *   npm run data:pilot  →  docs/PILOT_READINESS.md + docs/pilot-readiness.json
 *
 * Counts real, open Food venues inside each catchment's PO-approved search area (data/neighbourhoods) and measures
 * each against the pilot gate: "a validated pin, verified hours and at least one confirmed price, all sourced and
 * dated" — plus the D1 extras research must capture (Google Maps share link, price unit, contact, source date).
 * The per-venue worklist is what research fills next. Nothing is inferred; regenerate after every import.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pointInGeometry, type GeoJsonGeometry, type LngLat } from "../src/lib/geo/geo";
import { isGoogleMapsPlaceUrl } from "../src/lib/geo/maps-link";

const root = path.resolve(__dirname, "..");
const read = (p: string) => JSON.parse(readFileSync(path.join(root, p), "utf8"));

/** Pilot catchments and their featured-branch targets (plan D91; proposed, not measured). */
export const CATCHMENTS = [
  { id: "q1-cbd", label: "District 1 – CBD", target: [20, 25] as const },
  { id: "thao-dien", label: "Thảo Điền", target: [10, 15] as const },
] as const;

export const GATE = ["pin", "hours", "price"] as const;      // the pilot gate (all three = featured-ready)
export const EXTRA = ["shareLink", "priceUnit", "contact", "sourceDate"] as const; // D1 capture list
type Field = (typeof GATE)[number] | (typeof EXTRA)[number];
const LABEL: Record<Field, string> = {
  pin: "Validated pin (exact/building)", hours: "Opening hours", price: "≥ 1 confirmed dish price",
  shareLink: "Google Maps share link", priceUnit: "Price unit", contact: "Phone / contact", sourceDate: "Source date (lastVerified)",
};

type Raw = { id: string; name: string; isSample?: boolean; address: string; coordinates: LngLat; coordinatePrecision?: string; openingHours?: unknown;
  contact?: { phone?: string; website?: string; social?: string }; deliveryLinks?: unknown[]; googleMapsUrl?: string; lastVerified?: string; closure?: unknown };
type Link = { restaurantId: string; dishId: string; isSample?: boolean; status: string; priceVnd?: unknown; priceUnit?: string };

export interface PilotVenue { id: string; name: string; address: string; links: number; checks: Record<Field, boolean>; ready: boolean; missing: Field[] }

export function venueChecks(r: Raw, links: Link[]): PilotVenue {
  const real = links.filter((l) => !l.isSample && l.status !== "candidate");
  const priced = real.filter((l) => l.priceVnd);
  const checks: Record<Field, boolean> = {
    pin: r.coordinatePrecision === "exact" || r.coordinatePrecision === "building" || r.coordinatePrecision === undefined,
    hours: Boolean(r.openingHours),
    price: priced.length > 0,
    shareLink: isGoogleMapsPlaceUrl(r.googleMapsUrl),
    priceUnit: priced.some((l) => l.priceUnit),
    contact: Boolean(r.contact?.phone || r.contact?.website || r.contact?.social || (r.deliveryLinks?.length ?? 0) > 0),
    sourceDate: Boolean(r.lastVerified),
  };
  const missing = ([...GATE, ...EXTRA] as Field[]).filter((f) => !checks[f]);
  return { id: r.id, name: r.name, address: r.address, links: real.length, checks, ready: GATE.every((f) => checks[f]), missing };
}

export function pilotReport() {
  const areas = new Map((read("data/neighbourhoods/neighbourhoods.json").neighbourhoods as { id: string; searchArea: GeoJsonGeometry & { status?: string } }[]).map((n) => [n.id, n]));
  const links = read("data/dish-restaurant-mapping.json").links as Link[];
  const venues = (read("data/hcmc-restaurants.json").restaurants as Raw[]).filter((r) => !r.isSample && !r.closure);
  return CATCHMENTS.map((c) => {
    const area = areas.get(c.id);
    if (!area) throw new Error(`catchment ${c.id} missing from data/neighbourhoods`);
    const inside = venues.filter((v) => pointInGeometry(v.coordinates, area.searchArea))
      .map((v) => venueChecks(v, links.filter((l) => l.restaurantId === v.id)))
      .filter((v) => v.links > 0) // a lunch option needs at least one real dish link
      .sort((a, b) => a.missing.length - b.missing.length || b.links - a.links || a.id.localeCompare(b.id));
    const count = (f: Field) => inside.filter((v) => v.checks[f]).length;
    return {
      id: c.id, label: c.label, areaStatus: area.searchArea.status ?? "unknown", target: c.target,
      venues: inside.length, ready: inside.filter((v) => v.ready).length,
      fields: Object.fromEntries(([...GATE, ...EXTRA] as Field[]).map((f) => [f, count(f)])) as Record<Field, number>,
      worklist: inside,
    };
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const report = pilotReport();
  const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)} %` : "—");
  const md: string[] = [
    "# Pilot readiness — District 1 – CBD and Thảo Điền",
    "",
    "_Generated by `npm run data:pilot` (Sprint 5 D5). Do not edit by hand; regenerate after every import._",
    "",
    "Pilot gate (plan D91): **20–25 featured branches in District 1 and 10–15 in Thảo Điền, each with a validated pin, verified hours and at least one confirmed price, all sourced and dated.** Venues counted: real, open Food venues with ≥ 1 real dish link, inside the catchment's PO-approved search area (`data/neighbourhoods`). The two named anchors are still a PO decision; the search areas stand in until then.",
    "",
    "| Catchment | Venues | Featured-ready (pin + hours + price) | Target | Gap |",
    "| --- | ---: | ---: | ---: | ---: |",
    ...report.map((r) => `| ${r.label} | ${r.venues} | **${r.ready}** | ${r.target[0]}–${r.target[1]} | ${Math.max(0, r.target[0] - r.ready)} |`),
    "",
    "## Field coverage",
    "",
    `| Field | ${report.map((r) => r.label).join(" | ")} |`,
    `| --- | ${report.map(() => "---:").join(" | ")} |`,
    ...([...GATE, ...EXTRA] as Field[]).map((f) => `| ${LABEL[f]}${(GATE as readonly string[]).includes(f) ? " *(gate)*" : ""} | ${report.map((r) => `${r.fields[f]}/${r.venues} (${pct(r.fields[f], r.venues)})`).join(" | ")} |`),
    "",
  ];
  for (const r of report) {
    md.push(`## Worklist — ${r.label}`, "", "Closest to ready first. ✓ = recorded · · = missing.", "",
      "| Venue | Dish links | Pin | Hours | Price | Share link | Unit | Contact | Source date | Missing |",
      "| --- | ---: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | --- |",
      ...r.worklist.map((v) => `| ${v.name} \`${v.id}\` | ${v.links} | ${(["pin", "hours", "price", "shareLink", "priceUnit", "contact", "sourceDate"] as Field[]).map((f) => (v.checks[f] ? "✓" : "·")).join(" | ")} | ${v.missing.length ? v.missing.join(", ") : "—"} |`),
      r.worklist.length ? "" : "_No Food venues with dish links inside this catchment yet — D1 surveys and adds them._", "");
  }
  writeFileSync(path.join(root, "docs/PILOT_READINESS.md"), md.join("\n"));
  writeFileSync(path.join(root, "docs/pilot-readiness.json"), JSON.stringify(report.map(({ worklist, ...r }) => ({ ...r, worklist: worklist.map((v) => ({ id: v.id, ready: v.ready, missing: v.missing })) })), null, 2) + "\n");
  for (const r of report) console.log(`✓ ${r.label}: ${r.venues} venues · ${r.ready} featured-ready (target ${r.target[0]}–${r.target[1]})`);
}
