/**
 * Imports researched HCMC establishments into the canonical files.
 *
 *   npm run data:restaurants   (reads data/source/hcmc-restaurants.source.json)
 *
 * Writes data/hcmc-restaurants.json and data/dish-restaurant-mapping.json.
 * IMPORT_OUT_DIR=<dir> writes the two files there instead (tests/unit/restaurants-rebuild.test.ts rebuilds without touching data/).
 * Rejects: venues outside the current HCMC boundary, unknown dish ids, missing sources,
 * and any link whose evidence cannot justify its status (src/lib/data/evidence.ts). Exits non-zero on error.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { slugify } from "../src/lib/search/normalize";
import path from "node:path";
import { DishRestaurantLinkSchema, RestaurantSchema, type DishRestaurantLink, type Restaurant } from "../src/lib/data/schema";
import { pointInGeometry, type GeoJsonGeometry } from "../src/lib/geo/geo";
import { googleMapsLink, isGoogleMapsPlaceUrl } from "../src/lib/geo/maps-link";
import { applyEnrichment, pinProblem, type EnrichableRecord, type EnrichVenue } from "../src/lib/data/enrich";
import { AdminHubOverlaySchema, applyOverlay } from "../src/lib/data/admin-hub";

const root = path.resolve(__dirname, "..");
const outDir = process.env.IMPORT_OUT_DIR ? path.resolve(process.env.IMPORT_OUT_DIR) : path.join(root, "data");
const read = (p: string) => JSON.parse(readFileSync(path.join(root, p), "utf8"));
const src = read("data/source/hcmc-restaurants.source.json");
const hcmc = read("data/hcmc-boundary.geojson").features.map((f: { geometry: GeoJsonGeometry }) => f.geometry);
const dishIds = new Set(read("data/vietnamese-dishes.json").dishes.map((d: { id: string }) => d.id));
const date: string = src.metadata.researchedOn;

const errors: string[] = [];

// ---- Merge research batches (data/source/venue-research/batch-*.json) -------------------------
/** A dish entry is a dish id (generic evidence) or an object with its own evidence, price and photo (research exchange format). */
type BatchDish = string | { dishId: string; evidence?: string; url?: string; priceVnd?: { min: number; max: number }; priceUnit?: string; photo?: unknown; status?: string; evidenceType?: string };
type BatchVenue = { id?: string; name: string; address: string; district?: string; dishes: BatchDish[]; sources: string[]; note?: string; styleNote?: boolean; excluded?: string;
  venueType?: string; priceRange?: string; openingHours?: unknown; contact?: unknown; highlights?: string[]; googleMapsUrl?: string; closure?: unknown; enrich?: boolean;
  /** Optional: the record's address verbatim, when its first comma part is not the street (e.g. "CR5-01, Crescent Residence 5, 8 Trần Văn Trà"). */
  fullAddress?: string;
  /** Optional: sources cited verbatim with their own access dates (venues moved from a module batch keep their provenance). Replaces the generated list. */
  sourceRecords?: { title: string; url: string; accessed: string }[] };
const geocoded = read("data/source/venue-research/geocoded.json") as Record<string, { failed?: boolean; reason?: string; lon: number; lat: number; precision: "exact" | "building" | "street"; ward: string | null }>;
const batchFiles = readdirSync(path.join(root, "data/source/venue-research")).filter((f) => /^batch-[\w-]+\.json$/.test(f)).sort();
const skipped: string[] = [];
const byId = new Map<string, Record<string, unknown> & { dishes: { dishId: string; evidence: string; url: string }[] }>();
for (const r of src.restaurants) byId.set(r.id, r);
for (const f of batchFiles) {
  const batch = read(`data/source/venue-research/${f}`) as { researchedOn: string; venues: BatchVenue[] };
  for (const v of batch.venues) {
    if (v.excluded) { skipped.push(`${v.name} (${v.address}) — ${v.excluded}`); continue; }
    if (v.enrich) continue; // second pass, after every batch has created its venues
    const g = geocoded[`${v.name}|${v.address}|${v.district ?? ""}`];
    if (!g || g.failed) { skipped.push(`${v.name} (${v.address}) — ${g?.reason ?? "not geocoded yet"}`); continue; }
    const id = v.id ?? slugify(`${v.name} ${v.address.split(",")[0]}`); // intake sets id (e.g. a legacy id it merges into)
    const fullAddress = v.fullAddress ?? `${v.address.split(",")[0]}${v.district ? `, ${v.district}` : ""}, TP. Hồ Chí Minh`;
    const existing = byId.get(id);
    const dishes = v.dishes.map((d) => typeof d === "string" ? {
      dishId: d,
      evidence: `Listed for this dish by a published HCMC food guide${v.styleNote ? " (regional style not confirmed)" : ""}.${v.note ? " " + v.note : ""}`,
      url: v.sources[0],
    } : { ...d, evidence: d.evidence ?? `Listed for this dish by a published source.${v.note ? " " + v.note : ""}`, url: d.url ?? v.sources[0] })
      // A link was last checked when its batch was researched (QA 2026-12-01: every link used to say 2026-11-27).
      .map((d) => ({ ...d, checkedOn: batch.researchedOn }));
    if (existing) { existing.dishes.push(...dishes.filter((d) => !existing.dishes.some((e) => e.dishId === d.dishId))); continue; }
    byId.set(id, {
      id,
      name: v.name,
      address: fullAddress,
      neighbourhood: g.ward ?? v.district ?? "TP. Hồ Chí Minh",
      coordinates: [g.lon, g.lat],
      coordinatePrecision: g.precision,
      venueType: v.venueType ?? "eatery",
      ...(v.priceRange ? { priceRange: v.priceRange } : {}),
      ...(v.openingHours ? { openingHours: v.openingHours } : {}),
      ...(v.contact ? { contact: v.contact } : {}),
      ...(v.googleMapsUrl ? { googleMapsPlaceUrl: v.googleMapsUrl } : {}),
      ...(v.closure ? { closure: v.closure } : {}),
      ...(v.highlights ? { highlights: v.highlights } : {}),
      sources: v.sourceRecords ?? [
        ...v.sources.map((url) => ({ title: new URL(url).hostname.replace(/^www\./, ""), url, accessed: batch.researchedOn })),
        { title: "OpenStreetMap / Nominatim (coordinates)", url: "https://www.openstreetmap.org/", accessed: batch.researchedOn },
      ],
      lastVerified: batch.researchedOn,
      dishes,
    });
  }
}
// ---- Second pass: enrichment of existing venues (contact, hours, price range, closure, dish prices, pin, Maps link) ----
const enriched: string[] = [];
for (const f of batchFiles) {
  const batch = read(`data/source/venue-research/${f}`) as { researchedOn: string; venues: BatchVenue[] };
  for (const v of batch.venues) {
    if (!v.enrich || v.excluded) continue;
    const existing = v.id ? byId.get(v.id) : undefined;
    if (!existing) { errors.push(`${f}: enrich venue ${v.name} — no existing establishment "${v.id}"`); continue; }
    const pinWhy = pinProblem(existing as unknown as EnrichableRecord, v as unknown as EnrichVenue);
    if (pinWhy) { errors.push(`${f}: enrich venue ${v.id} — ${pinWhy}`); continue; }
    const changes = applyEnrichment(existing as unknown as EnrichableRecord, v as unknown as EnrichVenue, batch.researchedOn);
    if (changes.length) enriched.push(`${v.id}: ${changes.join(", ")}`);
  }
}
src.restaurants = [...byId.values()];
const restaurants: Restaurant[] = [];
const links: DishRestaurantLink[] = [];

for (const r of src.restaurants) {
  const { dishes, googleMapsPlaceUrl, ...venue } = r;
  const candidate = {
    ...venue,
    isSample: false,
    // exact place link from research (Google Maps → Share) when supplied; otherwise a cleaned search link
    googleMapsUrl: googleMapsLink(venue.name, venue.address, { placeUrl: googleMapsPlaceUrl ?? (isGoogleMapsPlaceUrl(venue.googleMapsUrl) ? venue.googleMapsUrl : null) }),
    deliveryLinks: venue.deliveryLinks ?? [],
    lastVerified: venue.lastVerified ?? date,
  };
  const parsed = RestaurantSchema.safeParse(candidate);
  if (!parsed.success) { errors.push(`${r.id}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`); continue; }
  if (!hcmc.some((g: GeoJsonGeometry) => pointInGeometry(parsed.data.coordinates, g))) errors.push(`${r.id}: coordinates outside Ho Chi Minh City`);
  if (!parsed.data.sources.some((s) => s.url)) errors.push(`${r.id}: needs at least one source URL`);
  restaurants.push(parsed.data);
  for (const d of dishes ?? []) {
    if (!dishIds.has(d.dishId)) { errors.push(`${r.id}: unknown dish ${d.dishId}`); continue; }
    const link = DishRestaurantLinkSchema.safeParse({
      dishId: d.dishId,
      restaurantId: r.id,
      status: d.status ?? "source-listed",
      isSample: false,
      menuEvidence: { type: d.evidenceType ?? "published-source", note: d.evidence, url: d.url },
      priceVnd: d.priceVnd,
      ...(d.priceVnd && d.priceUnit ? { priceUnit: d.priceUnit } : {}),
      lastVerified: (d as { checkedOn?: string }).checkedOn ?? date,
      // Optional dish-at-place photo (LinkPhotoSchema): must show this exact dish; licence + source required.
      ...((d as { photo?: unknown }).photo ? { photo: (d as { photo?: unknown }).photo } : {}),
    });
    if (!link.success) { errors.push(`${r.id}/${d.dishId}: ${link.error.message}`); continue; }
    links.push(link.data);
  }
}

// ---- D112: admin-hub overlay (data/source/admin-hub.json, written by `npm run db:pull`) is applied last --------
{
  const overlay = AdminHubOverlaySchema.parse(read("data/source/admin-hub.json"));
  const merged = applyOverlay({ dishes: [], restaurants, links }, { ...overlay, dishes: [] });
  for (const r of overlay.restaurants) {
    if (!hcmc.some((g: GeoJsonGeometry) => pointInGeometry(r.coordinates, g))) errors.push(`admin-hub ${r.id}: coordinates outside Ho Chi Minh City`);
    if (!r.sources.some((s) => s.url)) errors.push(`admin-hub ${r.id}: needs at least one source URL`);
  }
  const venueIds = new Set(merged.restaurants.map((r) => r.id));
  for (const l of overlay.links) {
    if (!dishIds.has(l.dishId)) errors.push(`admin-hub link ${l.dishId}@${l.restaurantId}: unknown dish`);
    if (!venueIds.has(l.restaurantId)) errors.push(`admin-hub link ${l.dishId}@${l.restaurantId}: unknown establishment`);
  }
  restaurants.splice(0, restaurants.length, ...merged.restaurants);
  links.splice(0, links.length, ...merged.links);
  if (overlay.restaurants.length || overlay.links.length || overlay.removedLinks.length) console.log(`+ admin hub: ${overlay.restaurants.length} establishments, ${overlay.links.length} links, ${overlay.removedLinks.length} removed links`);
}

skipped.forEach((e) => console.log("· skipped", e));
enriched.forEach((e) => console.log("+ enriched", e));
errors.forEach((e) => console.log("✗", e));
if (errors.length) process.exit(1);

writeFileSync(path.join(outDir, "hcmc-restaurants.json"), JSON.stringify({
  metadata: {
    note: "Canonical list of REAL Ho Chi Minh City establishments, generated by scripts/import-restaurants.ts from data/source/hcmc-restaurants.source.json. Every record cites its sources; lastVerified is the date of the desk check. Demonstration venues live in data/samples/ and are never mixed in here.",
    coverage: "Ho Chi Minh City administrative boundary as of 1 July 2025 (former HCMC, Bình Dương and Bà Rịa – Vũng Tàu). Enforced by the importer and `npm run data:validate`.",
  },
  restaurants,
}, null, 2) + "\n");
writeFileSync(path.join(outDir, "dish-restaurant-mapping.json"), JSON.stringify({
  metadata: { note: "Links between dishes and REAL HCMC establishments with evidence levels (src/lib/data/evidence.ts): source-listed = a published source links venue and exact dish; menu-confirmed / directly-confirmed / visit-confirmed require official menu or delivery listing / phone or message / visit evidence. lastVerified = last-checked date." },
  links,
}, null, 2) + "\n");
const perDish = new Map<string, number>();
links.forEach((l) => perDish.set(l.dishId, (perDish.get(l.dishId) ?? 0) + 1));
console.log(`✓ ${restaurants.length} restaurants, ${links.length} dish links, ${perDish.size} dishes covered, ${[...perDish.values()].filter((n) => n >= 5).length} dishes with ≥5 venues`);
