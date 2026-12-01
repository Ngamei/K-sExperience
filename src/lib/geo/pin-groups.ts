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

/**
 * D119 — street-level pins are not real co-location: the geocoder found only the street, so different house numbers
 * landed on one point (e.g. 109 and 144 Ký Con). Such a group is fanned out — each venue keeps its own marker,
 * placed around the shared point — instead of being merged behind a count. Only exact/building pins merge.
 */
export const isApproximatePin = (v: { coordinatePrecision?: string }) => v.coordinatePrecision === "street";
export const fansOut = <V extends { coordinatePrecision?: string }>(g: PinGroup<V>) => g.venues.length > 1 && g.venues.some(isApproximatePin);

/** Pixel offsets around a point for n markers of `size` px: a ring that grows with n, starting at the top. */
export function fanOffsets(n: number, size = 50): [number, number][] {
  if (n <= 1) return [[0, 0]];
  const r = Math.max(28, (n * size) / (2 * Math.PI));
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))] as [number, number];
  });
}
