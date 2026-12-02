/**
 * S6-02 — the pilot research sheet (research-exchange/briefs/S6-02-PILOT.csv) and its conversion into an enrichment
 * batch for `npm run intake`. One row per venue fact set; a second row with the same id adds another dish price.
 * Every filled fact names its own source column, so field-level provenance survives (enrich.ts). Pure: tested in
 * tests/unit/pilot-sheet.test.ts; used by scripts/pilot-sheet-to-batch.ts.
 */
import type { OpeningHours } from "./schema";

export const SHEET_COLUMNS = [
  "area", "id", "name", "address", "missing",
  "share_link", "lat", "lon", "pin_precision", "pin_source",
  "hours", "hours_source",
  "dish_id", "price_min", "price_max", "price_unit", "price_source",
  "checked_on", "notes",
] as const;
export type SheetRow = Partial<Record<(typeof SHEET_COLUMNS)[number], string>>;

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
const RANGE = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-4]):[0-5]\d$/;

/**
 * "mon 06:00-22:00; tue 06:00-14:00,17:00-22:00; wed closed; …" → OpeningHours. All seven days are required
 * (a missing day is an error, never assumed closed or open). "daily 06:00-22:00" sets every day.
 */
export function parseHours(text: string): { hours?: OpeningHours; error?: string } {
  const out: Partial<Record<(typeof DAYS)[number], [string, string][]>> = {};
  for (const part of text.split(";").map((p) => p.trim()).filter(Boolean)) {
    const [day, ...rest] = part.split(/\s+/);
    const spec = rest.join("").toLowerCase();
    const days = day.toLowerCase() === "daily" ? [...DAYS] : DAYS.filter((d) => d === day.toLowerCase());
    if (!days.length) return { error: `hours: unknown day "${day}"` };
    let ranges: [string, string][] = [];
    if (spec !== "closed") {
      for (const r of spec.split(",")) {
        if (!RANGE.test(r)) return { error: `hours: "${r}" is not HH:MM-HH:MM` };
        const [o, c] = r.split("-");
        ranges.push([o, c === "24:00" ? "00:00" : c]);
      }
    } else ranges = [];
    for (const d of days) out[d] = ranges;
  }
  const missing = DAYS.filter((d) => !(d in out));
  if (missing.length) return { error: `hours: missing ${missing.join(", ")} (give every day, "closed" when closed)` };
  return { hours: out as OpeningHours };
}

const num = (s?: string) => (s && s.trim() ? Number(s.replace(/[.,\s]/g, "")) : undefined);
const urls = (...xs: (string | undefined)[]) => [...new Set(xs.map((x) => x?.trim()).filter((x): x is string => Boolean(x)))];

export interface SheetConversion {
  batch: { batchId: string; experience: "food"; kind: "venues"; agent: "chatgpt" | "claude-code" | "codex" | "product-owner"; researchedOn: string; method: string; venues: unknown[] };
  /** Rows that were skipped or partly skipped, with why (so nothing is dropped silently). */
  problems: string[];
}

/** Converts filled sheet rows into one enrichment batch. Empty facts are omitted, never guessed. */
export function sheetToBatch(rows: SheetRow[], o: { batchId: string; agent?: SheetConversion["batch"]["agent"] }): SheetConversion {
  const problems: string[] = [];
  const byId = new Map<string, Record<string, unknown> & { sources: string[]; dishes: unknown[] }>();
  let latest = "";
  for (const [i, r] of rows.entries()) {
    const id = r.id?.trim();
    const line = `row ${i + 2}${id ? ` (${id})` : ""}`;
    if (!id) { problems.push(`${line}: no id`); continue; }
    const checked = r.checked_on?.trim() ?? "";
    const hasFacts = (["lat", "lon", "share_link", "hours", "price_min"] as const).some((k) => r[k]?.trim());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(checked)) { if (hasFacts) problems.push(`${line}: checked_on must be YYYY-MM-DD — row skipped`); continue; }
    if (checked > latest) latest = checked;
    const v = byId.get(id) ?? { id, enrich: true, name: r.name ?? id, address: r.address ?? "", sources: [], dishes: [] as unknown[] };
    // pin + Maps link
    const coord = (x?: string) => (x?.trim() ? Number(x.trim()) : undefined);
    const lat = coord(r.lat), lon = coord(r.lon);
    if (lat !== undefined || lon !== undefined) {
      if (!r.pin_source?.trim() || !r.pin_precision?.trim()) problems.push(`${line}: pin needs pin_precision (exact|building) and pin_source — pin skipped`);
      else if (lat === undefined || lon === undefined || Number.isNaN(lat) || Number.isNaN(lon)) problems.push(`${line}: give both lat and lon as numbers — pin skipped`);
      else Object.assign(v, { lat, lon, coordinatePrecision: r.pin_precision.trim(), coordinateSource: r.pin_source.trim() });
    }
    if (r.share_link?.trim()) v.googleMapsUrl = r.share_link.trim();
    // hours
    if (r.hours?.trim()) {
      const h = parseHours(r.hours);
      if (h.error) problems.push(`${line}: ${h.error} — hours skipped`);
      else if (!r.hours_source?.trim()) problems.push(`${line}: hours need hours_source — hours skipped`);
      else { v.openingHours = h.hours; v.fieldSources = { ...(v.fieldSources as object), openingHours: r.hours_source.trim() }; }
    }
    // price
    const min = num(r.price_min), max = num(r.price_max) ?? min;
    if (min !== undefined) {
      if (!r.dish_id?.trim() || !r.price_source?.trim()) problems.push(`${line}: a price needs dish_id and price_source — price skipped`);
      else if (!Number.isInteger(min) || !Number.isInteger(max!) || min <= 0 || max! < min) problems.push(`${line}: price_min/price_max must be whole VND, max ≥ min — price skipped`);
      else v.dishes.push({ dishId: r.dish_id.trim(), priceVnd: { min, max: max! }, ...(r.price_unit?.trim() ? { priceUnit: r.price_unit.trim() } : {}), url: r.price_source.trim() });
    }
    v.sources = urls(...v.sources, (v.coordinateSource as string) ?? undefined, (v.googleMapsUrl as string) ?? undefined,
      (v.fieldSources as { openingHours?: string } | undefined)?.openingHours, ...v.dishes.map((d) => (d as { url: string }).url));
    if (r.notes?.trim()) v.note = [v.note, r.notes.trim()].filter(Boolean).join(" ");
    byId.set(id, v);
  }
  const venues = [...byId.values()].filter((v) => {
    const adds = v.lat !== undefined || v.googleMapsUrl || v.openingHours || v.dishes.length;
    if (!adds) problems.push(`${v.id}: nothing filled in — left out`);
    return adds;
  }).map((v) => { if (!v.dishes.length) delete (v as { dishes?: unknown }).dishes; return v; });
  return {
    batch: { batchId: o.batchId, experience: "food", kind: "venues", agent: o.agent ?? "chatgpt", researchedOn: latest || new Date().toISOString().slice(0, 10),
      method: "S6-02 pilot sheet: exact pins (Google Maps place page), opening hours and dated dish prices at the same branch, each with its own source URL. Blank = searched, not found.", venues },
    problems,
  };
}
