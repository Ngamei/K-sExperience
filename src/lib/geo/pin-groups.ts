/**
 * Sprint 5 C6 (KEX-06) — venues that share a map pin. Street-level geocodes, food courts and malls put several
 * venues on (almost) the same point, so their markers stack and only the top one can be tapped. Venues within
 * SHARED_PIN_KM of a group's first venue form one group; the map spreads its markers around the point (D119).
 * Greedy and order-stable: the same input always gives the same groups.
 */
import { haversineKm, type LngLat } from "./geo";

/**
 * D172 — screen-space clustering on the HCMC map: pins closer than CLUSTER_RADIUS_PX merge into one cluster marker
 * at zoom levels up to CLUSTER_MAX_ZOOM; above it every place has its own pin (a 56 px pin head is ~44 px wide).
 */
export const CLUSTER_RADIUS_PX = 46;
export const CLUSTER_MAX_ZOOM = 16;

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
 * D119 — every venue keeps its own pin. A shared point is usually a street-level geocode (the geocoder found only the
 * street, so 109 and 144 Ký Con landed together), so a group is spread on a ring around the point (fanOffsets).
 * Street-level pins are drawn with a dashed outline meaning "approximate".
 */
export const isApproximatePin = (v: { coordinatePrecision?: string }) => v.coordinatePrecision === "street";

/** Pixel offsets around a point for n markers of `size` px: a ring that grows with n, starting at the top. */
export function fanOffsets(n: number, size = 50): [number, number][] {
  if (n <= 1) return [[0, 0]];
  const r = Math.max(28, (n * size) / (2 * Math.PI));
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [Math.round(r * Math.cos(a)), Math.round(r * Math.sin(a))] as [number, number];
  });
}
