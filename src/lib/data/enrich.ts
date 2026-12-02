/**
 * Business-profile enrichment of EXISTING establishments (research-exchange batches with `enrich: true` venues).
 *
 * A normal venues batch creates a venue or, when the id already exists, only adds new dish links. An enrichment
 * venue must name an existing id; it never creates a record and never removes anything. It may add or update:
 *   contact {phone, website, social} · openingHours · priceRange · closure · priceVnd on dish links
 *   · a better map pin (S6-02: lon/lat + coordinatePrecision exact|building + coordinateSource; see `pinProblem`)
 *   · the Google Maps place link (googleMapsUrl, Google Maps → Share)
 * Every changed profile field must name the URL it came from (`fieldSources`); that URL is added to the venue's
 * `sources` with a note listing the fields it supports, so field-level provenance survives in the canonical data.
 * Pure: used by scripts/import-restaurants.ts and the unit tests.
 */
export const ENRICH_FIELDS = ["phone", "website", "social", "openingHours", "priceRange", "closure"] as const;
export type EnrichField = (typeof ENRICH_FIELDS)[number];

import { haversineKm, type LngLat } from "../geo/geo";
import { isGoogleMapsPlaceUrl } from "../geo/maps-link";

type Source = { title: string; url?: string; accessed?: string; note?: string };
type Precision = "exact" | "building" | "street";
type DishEntry = { dishId: string; evidence?: string; url?: string; priceVnd?: { min: number; max: number }; priceUnit?: string; [k: string]: unknown };
export type EnrichableRecord = {
  id: string;
  contact?: { phone?: string; website?: string; social?: string };
  openingHours?: unknown; priceRange?: string; closure?: unknown;
  sources: Source[]; lastVerified?: string; dishes: DishEntry[];
  coordinates?: LngLat; coordinatePrecision?: Precision; googleMapsPlaceUrl?: string;
  [k: string]: unknown;
};
export type EnrichVenue = {
  sources: string[];
  contact?: { phone?: string; website?: string; social?: string };
  openingHours?: unknown; priceRange?: string | null; closure?: unknown;
  fieldSources?: Partial<Record<EnrichField, string>>;
  dishes?: (string | DishEntry)[];
  note?: string;
  /** S6-02: a better pin for the existing venue, read from `coordinateSource` (its Google Maps place page). */
  lon?: number | null; lat?: number | null; coordinatePrecision?: Precision; coordinateSource?: string;
  /** Google Maps place link (Share) — its own evidence. */
  googleMapsUrl?: string;
};

/** A corrected pin may move at most this far from the recorded one (further = a different place; a person checks). */
export const PIN_MOVE_LIMIT_KM = 1.5;
const RANK: Record<Precision, number> = { street: 1, building: 2, exact: 3 };

/**
 * Why a supplied pin cannot replace the recorded one (null = it can). Never a downgrade (exact → building → street),
 * never a jump of more than PIN_MOVE_LIMIT_KM. The HCMC boundary is checked by the importer and the intake validator.
 */
export function pinProblem(current: { coordinates?: LngLat; coordinatePrecision?: Precision }, v: Pick<EnrichVenue, "lon" | "lat" | "coordinatePrecision">): string | null {
  if (v.lon == null || v.lat == null || !v.coordinatePrecision) return null;
  const was = current.coordinatePrecision ?? "exact";
  if (RANK[v.coordinatePrecision] < RANK[was]) return `pin: ${v.coordinatePrecision} would downgrade the recorded ${was} pin`;
  if (current.coordinates) {
    const km = haversineKm(current.coordinates, [v.lon, v.lat]);
    if (km > PIN_MOVE_LIMIT_KM) return `pin: ${km.toFixed(1)} km from the recorded pin (limit ${PIN_MOVE_LIMIT_KM} km) — check it is the same place`;
  }
  return null;
}

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const fmt = (n: number) => n.toLocaleString("en-US").replace(/,/g, ".");

/** Applies one enrichment venue to an existing record (mutates and returns the list of changes). */
export function applyEnrichment(rec: EnrichableRecord, v: EnrichVenue, checkedOn: string): string[] {
  const changes: string[] = [];
  const supports = new Map<string, string[]>(); // url → fields it supports
  const cite = (url: string | undefined, what: string) => { if (url) supports.set(url, [...(supports.get(url) ?? []), what]); };

  for (const k of ["phone", "website", "social"] as const) {
    const val = v.contact?.[k];
    if (!val || rec.contact?.[k] === val) continue;
    rec.contact = { ...rec.contact, [k]: val };
    changes.push(k); cite(v.fieldSources?.[k], k);
  }
  if (v.openingHours && JSON.stringify(rec.openingHours) !== JSON.stringify(v.openingHours)) {
    rec.openingHours = v.openingHours; changes.push("openingHours"); cite(v.fieldSources?.openingHours, "opening hours");
  }
  if (v.priceRange && rec.priceRange !== v.priceRange) {
    rec.priceRange = v.priceRange; changes.push("priceRange"); cite(v.fieldSources?.priceRange, "price range");
  }
  if (v.closure && JSON.stringify(rec.closure) !== JSON.stringify(v.closure)) {
    rec.closure = v.closure; changes.push("closure"); cite(v.fieldSources?.closure, "closure");
  }
  // S6-02: a better pin (callers check pinProblem first; this never applies a refused one)
  if (v.lon != null && v.lat != null && v.coordinatePrecision && !pinProblem(rec, v)
      && (rec.coordinates?.[0] !== v.lon || rec.coordinates?.[1] !== v.lat || rec.coordinatePrecision !== v.coordinatePrecision)) {
    rec.coordinates = [v.lon, v.lat]; rec.coordinatePrecision = v.coordinatePrecision;
    changes.push("pin"); cite(v.coordinateSource, `map pin (${v.coordinatePrecision})`);
  }
  if (v.googleMapsUrl && isGoogleMapsPlaceUrl(v.googleMapsUrl) && rec.googleMapsPlaceUrl !== v.googleMapsUrl) {
    rec.googleMapsPlaceUrl = v.googleMapsUrl; changes.push("mapsLink"); cite(v.googleMapsUrl, "Google Maps place link");
  }
  for (const d of v.dishes ?? []) {
    const entry: DishEntry = typeof d === "string" ? { dishId: d } : d;
    const cur = rec.dishes.find((e) => e.dishId === entry.dishId);
    if (!cur) {
      rec.dishes.push({ ...entry, evidence: entry.evidence ?? `Listed for this dish by a published source.${v.note ? " " + v.note : ""}`, url: entry.url ?? v.sources[0] });
      changes.push(`link:${entry.dishId}`); cite(entry.url ?? v.sources[0], `dish ${entry.dishId}`);
      continue;
    }
    if (entry.priceVnd && (cur.priceVnd?.min !== entry.priceVnd.min || cur.priceVnd?.max !== entry.priceVnd.max || (entry.priceUnit ?? null) !== (cur.priceUnit ?? null))) {
      cur.priceVnd = entry.priceVnd;
      // The unit travels with the price it was read with: a new price without a unit drops the old unit (never kept stale).
      if (entry.priceUnit) cur.priceUnit = entry.priceUnit; else delete cur.priceUnit;
      const p = (entry.priceVnd.min === entry.priceVnd.max ? `${fmt(entry.priceVnd.min)} VND` : `${fmt(entry.priceVnd.min)}–${fmt(entry.priceVnd.max)} VND`) + (entry.priceUnit ? ` / ${entry.priceUnit}` : "");
      cur.evidence = `${cur.evidence ?? ""} Price ${p} per ${host(entry.url ?? v.sources[0])} (checked ${checkedOn}).`.trim();
      changes.push(`price:${entry.dishId}`); cite(entry.url ?? v.sources[0], `price of ${entry.dishId}`);
    }
  }
  // provenance: every supporting URL is a venue source, with the fields it supports in its note
  for (const [url, fields] of supports) {
    const note = `Source for: ${fields.join(", ")} (checked ${checkedOn})`;
    const s = rec.sources.find((x) => x.url === url);
    if (s) s.note = s.note ? `${s.note}; ${note}` : note;
    else rec.sources.push({ title: host(url), url, accessed: checkedOn, note });
  }
  // the batch's other sources corroborate the change (e.g. a second listing with the same phone)
  if (changes.length) for (const url of v.sources) {
    if (!rec.sources.some((x) => x.url === url)) rec.sources.push({ title: host(url), url, accessed: checkedOn, note: `Corroborating source for this venue's enrichment (checked ${checkedOn})` });
  }
  if (changes.length) rec.lastVerified = checkedOn;
  return changes;
}

/** Contract checks for an enrichment venue (beyond the zod shape). Returns problems; empty = ok. */
export function enrichProblems(v: EnrichVenue & { id?: string; enrich?: boolean }): string[] {
  const out: string[] = [];
  if (!v.id) out.push("enrich venues must give the existing establishment id");
  const pin = v.lon != null || v.lat != null;
  if (pin) {
    if (v.lon == null || v.lat == null) out.push("pin: give both lon and lat");
    if (v.coordinatePrecision !== "exact" && v.coordinatePrecision !== "building") out.push("pin: coordinatePrecision must be exact or building (a street point does not improve a pin)");
    if (!v.coordinateSource) out.push("pin: needs coordinateSource (the place page it was read from)");
    else if (!v.sources.includes(v.coordinateSource)) out.push("pin: coordinateSource must also be listed in sources");
  }
  if (v.googleMapsUrl && !isGoogleMapsPlaceUrl(v.googleMapsUrl)) out.push("googleMapsUrl must be a Google Maps place link (Share), not a search");
  const given: EnrichField[] = [
    ...(["phone", "website", "social"] as const).filter((k) => v.contact?.[k]),
    ...(v.openingHours ? (["openingHours"] as const) : []),
    ...(v.priceRange ? (["priceRange"] as const) : []),
    ...(v.closure ? (["closure"] as const) : []),
  ];
  for (const f of given) {
    const u = v.fieldSources?.[f];
    if (!u) out.push(`${f}: needs fieldSources.${f} (the URL it was read from)`);
    else if (!v.sources.includes(u)) out.push(`${f}: fieldSources.${f} must also be listed in sources`);
  }
  for (const d of v.dishes ?? []) if (typeof d !== "string" && d.priceVnd && !d.url) out.push(`price for ${d.dishId}: needs the url it was read from`);
  if (!given.length && !(v.dishes ?? []).length && !pin && !v.googleMapsUrl) out.push("enrich venue adds nothing (no contact, hours, price range, closure, dish prices, pin or Maps link)");
  return out;
}
