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
}

/** How many of the facts a lunch decision needs this branch has (price, hours, exact place link / exact pin). */
export const actionability = (c: BranchCandidate) =>
  (c.priceVnd ? 1 : 0) + (c.restaurant.openingHours ? 1 : 0) +
  (isGoogleMapsPlaceUrl(c.restaurant.googleMapsUrl) || c.restaurant.coordinatePrecision === "exact" || c.restaurant.coordinatePrecision === "building" ? 1 : 0);

/** Walking-distance band: a branch this much farther than the nearest one still counts as "nearby". */
export const NEARBY_BAND_KM = 1;

/**
 * The one branch a card shows. Among branches within NEARBY_BAND_KM of the nearest, the one with the most
 * actionable facts wins (ties → nearer). A far branch never displaces a near one just for having more facts.
 * Input is expected nearest-first (as the engine returns it); returns undefined when there is no branch.
 */
export function pickBranch<T extends BranchCandidate>(venues: T[]): T | undefined {
  if (!venues.length) return undefined;
  const nearest = Math.min(...venues.map((v) => v.km));
  return venues
    .filter((v) => v.km <= nearest + NEARBY_BAND_KM)
    .sort((a, b) => actionability(b) - actionability(a) || a.km - b.km)[0];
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
  };
}

/**
 * Sprint 5 C4 — "Confirm first": everything a person must check before relying on this option, in one place.
 * Allergen status first (safety), then this branch's own unknowns. Known facts never appear here; nothing is guessed.
 */
export type ConfirmItem =
  | { kind: "allergen"; allergens: string[] }
  | { kind: "price" }
  | { kind: "hours" }
  | { kind: "location" };
export function confirmFirst(facts: BranchFacts | null, allergenUnknown: string[]): ConfirmItem[] {
  const out: ConfirmItem[] = [];
  if (allergenUnknown.length) out.push({ kind: "allergen", allergens: allergenUnknown });
  if (facts) {
    if (!facts.price) out.push({ kind: "price" });
    if (facts.hoursToday === null) out.push({ kind: "hours" });
    if (facts.precision === "street" && !facts.maps.exact) out.push({ kind: "location" });
  }
  return out;
}
