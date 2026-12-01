/**
 * Admin hub ↔ repository sync (D112).
 *
 * The admin hub (/admin) writes straight to the production database, while every data merge re-runs the seed built
 * from the repository. Admin-hub work therefore has to come back into the repository before the next seed, or the
 * seed would overwrite it. `npm run db:pull` reads the live catalogue, diffs it against the repository and records
 * every admin-hub change in `data/source/admin-hub.json` (the overlay). The canonical builders apply the overlay last
 * (scripts/import-restaurants.ts, scripts/import-catalogue.ts) so later rebuilds keep it, and the deploy guard
 * (scripts/db-deploy.sh) refuses to seed while the database holds admin-hub changes newer than the overlay's `pulledAt`.
 *
 * Pure functions only: used by scripts/db-pull.ts, the builders and tests/unit/admin-hub.test.ts.
 */
import { z } from "zod";
import { DishRestaurantLinkSchema, DishSchema, RestaurantSchema, type Dish, type DishRestaurantLink, type Restaurant } from "./schema";
import { toDishRow, toDishSourceRows, toLinkRow, toOriginRows, toPhotoRows, toRestaurantRow, toRestaurantSourceRows } from "./db-rows";

export const AdminHubOverlaySchema = z.object({
  /** Server time captured before the live read: every admin-hub change up to this moment is in the overlay. */
  pulledAt: z.string().nullable(),
  note: z.string().optional(),
  dishes: z.array(DishSchema),
  restaurants: z.array(RestaurantSchema),
  links: z.array(DishRestaurantLinkSchema),
  /** "dishId@restaurantId" of links deleted in the admin hub. */
  removedLinks: z.array(z.string()),
});
export type AdminHubOverlay = z.infer<typeof AdminHubOverlaySchema>;
export const EMPTY_OVERLAY: AdminHubOverlay = { pulledAt: null, dishes: [], restaurants: [], links: [], removedLinks: [] };

export type FoodRecords = { dishes: Dish[]; restaurants: Restaurant[]; links: DishRestaurantLink[] };
export const linkKey = (l: { dishId: string; restaurantId: string }) => `${l.dishId}@${l.restaurantId}`;

/** Canonical form for comparison: sorted keys, no null/undefined, coordinates rounded to ~1 cm. */
function canon(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canon);
  if (typeof v === "number") return Math.round(v * 1e7) / 1e7;
  if (v && typeof v === "object") {
    return Object.fromEntries(Object.entries(v as Record<string, unknown>).filter(([, x]) => x !== null && x !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, canon(x)]));
  }
  return v;
}
const same = (a: unknown, b: unknown) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
/** Source rows have no order in the database (no sort column): compare them as a set. Photos keep their sort_order. */
const unordered = (rows: unknown[]) => rows.map((r) => JSON.stringify(canon(r))).sort();

/** Field names (database columns + child tables) that differ between two records with the same key. */
export function changedFields(kind: "dish", a: Dish, b: Dish): string[];
export function changedFields(kind: "venue", a: Restaurant, b: Restaurant): string[];
export function changedFields(kind: "link", a: DishRestaurantLink, b: DishRestaurantLink): string[];
export function changedFields(kind: "dish" | "venue" | "link", a: Dish | Restaurant | DishRestaurantLink, b: Dish | Restaurant | DishRestaurantLink): string[] {
  const out: string[] = [];
  const rows = (x: typeof a): Record<string, unknown> =>
    kind === "dish" ? { ...toDishRow(x as Dish), origins: toOriginRows(x as Dish), photos: toPhotoRows(x as Dish), sources: unordered(toDishSourceRows(x as Dish)) }
      : kind === "venue" ? { ...toRestaurantRow(x as Restaurant), sources: unordered(toRestaurantSourceRows(x as Restaurant)) }
        : { ...toLinkRow(x as DishRestaurantLink) };
  const ra = rows(a), rb = rows(b);
  for (const k of new Set([...Object.keys(ra), ...Object.keys(rb)])) if (!same(ra[k], rb[k])) out.push(k);
  return out;
}

export interface AdminChange { kind: "dish" | "venue" | "link"; key: string; action: "added" | "changed" | "removed"; fields: string[] }

/**
 * Differences between the live database (as the public sees it) and the repository.
 * Only what the live read can see is compared: real Food establishments, and links that are not `candidate`
 * (RLS hides candidates from the public read, so a repository candidate missing from it is not a removal).
 */
export function diffLiveAgainstRepo(repo: FoodRecords, live: FoodRecords): AdminChange[] {
  const out: AdminChange[] = [];
  const cmp = <T,>(kind: AdminChange["kind"], key: (x: T) => string, repoList: T[], liveList: T[], fields: (a: T, b: T) => string[]) => {
    const r = new Map(repoList.map((x) => [key(x), x]));
    const l = new Map(liveList.map((x) => [key(x), x]));
    for (const [k, x] of l) {
      const prev = r.get(k);
      if (!prev) out.push({ kind, key: k, action: "added", fields: [] });
      else { const f = fields(prev, x); if (f.length) out.push({ kind, key: k, action: "changed", fields: f }); }
    }
    for (const k of r.keys()) if (!l.has(k)) out.push({ kind, key: k, action: "removed", fields: [] });
  };
  cmp<Dish>("dish", (d) => d.id, repo.dishes, live.dishes, (a, b) => changedFields("dish", a, b));
  cmp<Restaurant>("venue", (r) => r.id, repo.restaurants.filter((r) => !r.isSample), live.restaurants.filter((r) => !r.isSample), (a, b) => changedFields("venue", a, b));
  cmp<DishRestaurantLink>("link", linkKey, repo.links.filter((l) => !l.isSample && l.status !== "candidate"), live.links.filter((l) => !l.isSample && l.status !== "candidate"), (a, b) => changedFields("link", a, b));
  return out;
}

/**
 * Folds a diff into the overlay. Added/changed records are stored whole (the live version wins); removed links are
 * recorded; a removed dish or venue cannot be expressed (the admin hub has no delete for them) and is returned as
 * `unsupported` so a person decides.
 */
export function foldIntoOverlay(overlay: AdminHubOverlay, changes: AdminChange[], live: FoodRecords, pulledAt: string): { overlay: AdminHubOverlay; unsupported: AdminChange[] } {
  const dishes = new Map(overlay.dishes.map((d) => [d.id, d]));
  const restaurants = new Map(overlay.restaurants.map((r) => [r.id, r]));
  const links = new Map(overlay.links.map((l) => [linkKey(l), l]));
  const removed = new Set(overlay.removedLinks);
  const liveDish = new Map(live.dishes.map((d) => [d.id, d]));
  const liveVenue = new Map(live.restaurants.map((r) => [r.id, r]));
  const liveLink = new Map(live.links.map((l) => [linkKey(l), l]));
  const unsupported: AdminChange[] = [];
  for (const c of changes) {
    if (c.action === "removed") {
      if (c.kind === "link") { removed.add(c.key); links.delete(c.key); } else unsupported.push(c);
      continue;
    }
    if (c.kind === "dish") dishes.set(c.key, liveDish.get(c.key)!);
    if (c.kind === "venue") restaurants.set(c.key, liveVenue.get(c.key)!);
    if (c.kind === "link") { links.set(c.key, liveLink.get(c.key)!); removed.delete(c.key); }
  }
  const byKey = <T,>(m: Map<string, T>) => [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
  return {
    overlay: { ...overlay, pulledAt, dishes: byKey(dishes), restaurants: byKey(restaurants), links: byKey(links), removedLinks: [...removed].sort() },
    unsupported,
  };
}

/** Applies the overlay to canonical records: overlay records replace or add by key; removed links are dropped. */
export function applyOverlay(food: FoodRecords, overlay: AdminHubOverlay): FoodRecords {
  const put = <T,>(list: T[], add: T[], key: (x: T) => string) => {
    const m = new Map(list.map((x) => [key(x), x]));
    for (const x of add) m.set(key(x), x);
    return [...m.values()];
  };
  const removed = new Set(overlay.removedLinks);
  return {
    dishes: put(food.dishes, overlay.dishes, (d) => d.id),
    restaurants: put(food.restaurants, overlay.restaurants, (r) => r.id),
    links: put(food.links, overlay.links, linkKey).filter((l) => !removed.has(linkKey(l))),
  };
}

/** Links in the overlay must point at known dishes and establishments. Returns problems; empty = ok. */
export function overlayProblems(overlay: AdminHubOverlay, food: FoodRecords): string[] {
  const dishIds = new Set([...food.dishes, ...overlay.dishes].map((d) => d.id));
  const venueIds = new Set([...food.restaurants, ...overlay.restaurants].map((r) => r.id));
  return overlay.links.flatMap((l) => [
    ...(dishIds.has(l.dishId) ? [] : [`admin-hub link ${linkKey(l)}: unknown dish`]),
    ...(venueIds.has(l.restaurantId) ? [] : [`admin-hub link ${linkKey(l)}: unknown establishment`]),
  ]);
}
