/**
 * Camera framing for a province or region: the bounding box of its main landmass plus nearby islands, leaving out
 * small polygons far offshore (e.g. Côn Đảo, ~1.6° south of Bà Rịa–Vũng Tàu), which otherwise make the map zoom out
 * to mostly open sea. Phú Quốc (≈0.35° off Kiên Giang) stays in. Drawing is unaffected — this only picks the view.
 */
export type BBox = [number, number, number, number];
type Ring = [number, number][];
type Geometry = { type: string; coordinates: unknown };

const ringArea = (r: Ring) => Math.abs(r.reduce((s, [x, y], i) => { const [px, py] = r[(i || r.length) - 1]; return s + (px * y - x * py); }, 0)) / 2;
const ringBox = (r: Ring): BBox => [Math.min(...r.map((c) => c[0])), Math.min(...r.map((c) => c[1])), Math.max(...r.map((c) => c[0])), Math.max(...r.map((c) => c[1]))];
const gap = (a: BBox, b: BBox) => Math.max(0, a[0] - b[2], b[0] - a[2], a[1] - b[3], b[1] - a[3]);
export const unionBox = (bs: BBox[]): BBox => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];

/** Frame box of one (Multi)Polygon: drops polygons smaller than `smallShare` of the largest AND more than `maxGapDeg` away from it. */
export function frameBox(g: Geometry, { smallShare = 0.2, maxGapDeg = 1 } = {}): BBox | null {
  const polys = (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []) as Ring[][];
  const outer = polys.map((p) => p[0]).filter((r) => r?.length);
  if (!outer.length) return null;
  const areas = outer.map(ringArea);
  const main = areas.indexOf(Math.max(...areas));
  const mainBox = ringBox(outer[main]);
  const kept = outer.filter((r, i) => i === main || areas[i] >= smallShare * areas[main] || gap(ringBox(r), mainBox) <= maxGapDeg);
  return unionBox(kept.map(ringBox));
}
