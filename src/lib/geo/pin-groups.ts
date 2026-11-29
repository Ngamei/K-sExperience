/**
 * Sprint 5 C6 (KEX-06) — venues that share a map pin. Street-level geocodes, food courts and malls put several
 * venues on (almost) the same point, so their markers stack and only the top one can be tapped. Venues within
 * SHARED_PIN_KM of a group's first venue form one group; the map shows one marker with a count and a picker.
 * Greedy and order-stable: the same input always gives the same groups.
 */
import { haversineKm, type LngLat } from "./geo";

/** ~15 m: closer than two markers can be told apart at street zoom. */
export const SHARED_PIN_KM = 0.015;

export interface PinGroup<V> { coordinates: LngLat; venues: V[] }

export function groupSharedPins<V extends { id: string; coordinates: LngLat }>(venues: V[], km = SHARED_PIN_KM): PinGroup<V>[] {
  const groups: PinGroup<V>[] = [];
  for (const v of venues) {
    const g = groups.find((x) => haversineKm(x.coordinates, v.coordinates) <= km);
    if (g) g.venues.push(v);
    else groups.push({ coordinates: v.coordinates, venues: [v] });
  }
  return groups;
}
