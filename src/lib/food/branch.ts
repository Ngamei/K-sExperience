/**
 * Sprint 5 C1 — the coherent branch card. Every fact on a lunch option comes from ONE exact branch: its price
 * (and unit), today's hours, the date its evidence was checked and its Google Maps link. Facts are never borrowed
 * from another branch of the same dish (the old card showed Huỳnh Hoa's price next to Như Lan's name).
 */
import type { OpeningHours, Restaurant } from "../data/schema";
import { googleMapsLink, isGoogleMapsPlaceUrl } from "../geo/maps-link";
import { hcmcClock, isOpenAt } from "./hours";

export interface BranchCandidate {
  restaurant: Restaurant;
  km: number;
  status: string;
  priceVnd?: { min: number; max: number };
  priceUnit?: string;
  lastVerified?: string;
  /** Budget fit of this branch's own price (only when a budget is chosen) — see `PriceFit` in what-to-eat. */
  priceFit?: "fits" | "crosses" | "unknown";
  /** Open at the planned meal time today (only when a meal is planned; null = hours not recorded). */
  mealOpen?: boolean | null;
  mealTime?: string;
}

export interface BranchFacts {
  restaurant: Restaurant;
  km: number;
  /** This branch's own recorded price for the dish; null = not recorded at this branch. */
  price: { min: number; max: number; unit: string | null } | null;
  /** Today's opening ranges (HCMC time); [] = closed today; null = hours not recorded. */
  hoursToday: [string, string][] | null;
  openNow: boolean | null;
  /** Date the dish-at-this-branch evidence was last checked. */
  checkedOn: string | null;
  /** exact = a researched Google Maps place link (opens this branch); otherwise a name + address search. */
  maps: { url: string; exact: boolean };
  /** Pin precision as recorded ("street" = approximate). */
  precision: Restaurant["coordinatePrecision"];
  /** Only when a budget is chosen: does this branch's own recorded price sit inside it (S6-01). */
  priceFit: "fits" | "crosses" | "unknown" | null;
  /** Only when a meal is planned: open at that time today (null = hours not recorded). undefined = no meal planned. */
  mealOpen?: boolean | null;
  /** The planned meal time, "HH:MM" HCMC time (with mealOpen). */
  mealTime?: string;
}

/** How many of the facts a lunch decision needs this branch has (price, hours, exact place link / exact pin). */
export const actionability = (c: BranchCandidate) =>
  (c.priceVnd ? 1 : 0) + (c.restaurant.openingHours ? 1 : 0) +
  (isGoogleMapsPlaceUrl(c.restaurant.googleMapsUrl) || c.restaurant.coordinatePrecision === "exact" || c.restaurant.coordinatePrecision === "building" ? 1 : 0);

/** Walking-distance band: a branch this much farther than the nearest one still counts as "nearby". */
export const NEARBY_BAND_KM = 1;

/**
 * The one branch a card shows. Among branches within NEARBY_BAND_KM of the nearest: one known to be closed at the
 * planned meal time goes last; then a branch whose own recorded price fits the budget comes first (S6-01); then the
 * most actionable facts; ties → nearer. A far branch never displaces a near one.
 * Input is expected nearest-first (as the engine returns it); returns undefined when there is no branch.
 */
export function pickBranch<T extends BranchCandidate>(venues: T[]): T | undefined {
  if (!venues.length) return undefined;
  const nearest = Math.min(...venues.map((v) => v.km));
  const closed = (v: T) => (v.mealOpen === false ? 1 : 0);
  const fits = (v: T) => (v.priceFit === "fits" ? 1 : 0);
  return venues
    .filter((v) => v.km <= nearest + NEARBY_BAND_KM)
    .sort((a, b) => closed(a) - closed(b) || fits(b) - fits(a) || actionability(b) - actionability(a) || a.km - b.km)[0];
}

export function hoursOn(hours: OpeningHours | undefined, now: Date): [string, string][] | null {
  if (!hours) return null;
  return hours[hcmcClock(now).day];
}

export function branchFacts(c: BranchCandidate, now: Date): BranchFacts {
  const r = c.restaurant;
  return {
    restaurant: r,
    km: c.km,
    price: c.priceVnd ? { ...c.priceVnd, unit: c.priceUnit ?? null } : null,
    hoursToday: hoursOn(r.openingHours, now),
    openNow: isOpenAt(r.openingHours, now),
    checkedOn: c.lastVerified ?? null,
    // The stored link (place link or researched search link) wins; otherwise build the cleaned search link.
    maps: { url: r.googleMapsUrl ?? googleMapsLink(r.name, r.address), exact: isGoogleMapsPlaceUrl(r.googleMapsUrl) },
    precision: r.coordinatePrecision,
    priceFit: c.priceFit ?? null,
    ...(c.mealOpen !== undefined ? { mealOpen: c.mealOpen, mealTime: c.mealTime } : {}),
  };
}

/**
 * Sprint 5 C4 — "Confirm first": everything a person must check before relying on this option, in one place.
 * Allergen status first (safety), then this branch's own unknowns. Known facts never appear here; nothing is guessed.
 */
export type ConfirmItem =
  | { kind: "allergen"; allergens: string[] }
  /** `overBudget`: a price is recorded here but its range runs past the chosen budget. */
  | { kind: "price"; overBudget?: boolean }
  | { kind: "hours" }
  | { kind: "location" };
export function confirmFirst(facts: BranchFacts | null, allergenUnknown: string[]): ConfirmItem[] {
  const out: ConfirmItem[] = [];
  if (allergenUnknown.length) out.push({ kind: "allergen", allergens: allergenUnknown });
  if (facts) {
    if (!facts.price) out.push({ kind: "price" });
    else if (facts.priceFit === "crosses") out.push({ kind: "price", overBudget: true });
    if (facts.hoursToday === null) out.push({ kind: "hours" });
    if (facts.precision === "street" && !facts.maps.exact) out.push({ kind: "location" });
  }
  return out;
}
