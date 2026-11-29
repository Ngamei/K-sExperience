/**
 * Shared filter logic for every non-Food module (Food keeps its richer DishFilters as its extension).
 * Filters come from the registry: category, filterable ITEM attributes (e.g. a drink's preparation),
 * filterable ESTABLISHMENT attributes (e.g. a café's Wi-Fi — an item matches when a verified HCMC
 * establishment offering it has that attribute), availability and personal filters.
 */
import type { ExperienceModule } from "@/experiences/registry";
import { matchesQuery } from "@/lib/search/normalize";
import type { OfferingIndex } from "./offering-index";
import type { Establishment, ExperienceItem, Offering } from "./schema";

export interface ModuleFilters {
  query: string;
  categories: string[];
  /** item attribute id → accepted values ("yes" for boolean attributes) */
  item: Record<string, string[]>;
  /** establishment attribute id → accepted values */
  est: Record<string, string[]>;
  availableOnly: boolean;
  tried: "any" | "tried" | "untried";
  savedOnly: boolean;
}
export const EMPTY_MODULE_FILTERS: ModuleFilters = { query: "", categories: [], item: {}, est: {}, availableOnly: false, tried: "any", savedOnly: false };

type Val = ExperienceItem["attributes"][string] | undefined;
const valueMatches = (v: Val, accepted: string[]) => {
  if (!accepted.length) return true;
  if (v === undefined) return false;
  if (typeof v === "boolean") return accepted.includes(v ? "yes" : "no");
  const vs = Array.isArray(v) ? v : [String(v)];
  return vs.some((x) => accepted.includes(x));
};

export function itemHaystack(m: ExperienceModule, i: ExperienceItem) {
  return m.searchable.map((f) => {
    if (f === "nameVi") return i.nameVi;
    if (f === "nameEn") return i.nameEn;
    if (f === "altNames") return i.altNames.join(" ");
    if (f === "description") return `${i.description.en} ${i.description.vi}`;
    const v = i.attributes[f.slice(5)];
    return Array.isArray(v) ? v.join(" ") : String(v ?? "");
  }).join(" ");
}

export function filterItems(
  m: ExperienceModule, items: ExperienceItem[], f: ModuleFilters,
  ctx: { index: OfferingIndex<Offering, Establishment>; saved: string[]; tried: Record<string, string> },
): ExperienceItem[] {
  const estFilters = Object.entries(f.est).filter(([, v]) => v.length);
  return items.filter((i) => {
    if (f.categories.length && !f.categories.includes(i.category)) return false;
    if (f.query.trim() && !matchesQuery(itemHaystack(m, i), f.query)) return false;
    for (const [k, acc] of Object.entries(f.item)) if (!valueMatches(i.attributes[k], acc)) return false;
    const offers = ctx.index.byItem.get(i.id) ?? [];
    if ((f.availableOnly || estFilters.length) && !offers.length) return false;
    if (estFilters.length && !offers.some((o) => {
      const e = ctx.index.establishments.get(o.establishmentId);
      return e && estFilters.every(([k, acc]) => valueMatches(e.attributes?.[k], acc));
    })) return false;
    if (f.tried === "tried" && !ctx.tried[i.id]) return false;
    if (f.tried === "untried" && ctx.tried[i.id]) return false;
    if (f.savedOnly && !ctx.saved.includes(i.id)) return false;
    return true;
  });
}

/** Establishments matching the establishment-attribute filters (map / Nearby). */
export const filterEstablishments = (es: Establishment[], f: ModuleFilters) =>
  es.filter((e) => Object.entries(f.est).every(([k, acc]) => valueMatches(e.attributes?.[k], acc)));

/**
 * KEX-08: why an establishment list is empty — never "none in HCMC" when venues exist but the filters hide them.
 *  · "no-venues"      — the experience lists no establishments at all.
 *  · "no-evidence"    — an active filter's feature is recorded for NONE of the listed establishments (unknown ≠ no);
 *                       `attributes` names those filters.
 *  · "too-narrow"     — establishments record the features, but none matches every active filter together.
 * Returns null when the filtered list is not empty.
 */
export type EmptyEstablishments = { kind: "no-venues" } | { kind: "no-evidence"; attributes: string[] } | { kind: "too-narrow" };
export function establishmentsEmptyState(es: Establishment[], f: ModuleFilters): EmptyEstablishments | null {
  if (!es.length) return { kind: "no-venues" };
  if (filterEstablishments(es, f).length) return null;
  const active = Object.entries(f.est).filter(([, acc]) => acc.length).map(([k]) => k);
  const unrecorded = active.filter((k) => es.every((e) => e.attributes?.[k] === undefined));
  return unrecorded.length ? { kind: "no-evidence", attributes: unrecorded } : { kind: "too-narrow" };
}

/**
 * Sprint 5 C4 — hide unsupported chips. An option is offered only when at least one record carries that value
 * ("yes" for a boolean recorded as true); a feature nobody has recorded (e.g. Wi-Fi today) offers no chip at all,
 * because filtering on it could only ever return nothing. Values the user already selected always stay visible
 * so they can be switched off.
 */
export function suppliedValues(values: Val[]): Set<string> {
  const out = new Set<string>();
  for (const v of values) {
    if (v === undefined) continue;
    if (typeof v === "boolean") { if (v) out.add("yes"); continue; }
    for (const x of Array.isArray(v) ? v : [String(v)]) out.add(x);
  }
  return out;
}
export const keepSupplied = <O extends { value: string }>(options: O[], values: Val[], selected: string[] = []): O[] => {
  const have = suppliedValues(values);
  return options.filter((o) => have.has(o.value) || selected.includes(o.value));
};
