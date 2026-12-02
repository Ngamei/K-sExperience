import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { geometryToPath, makeProjector } from "./svg";
import { destinationOfCc } from "../places/destinations";

interface F { properties: { id: string; kind: string; regionId?: string }; geometry: { type: string; coordinates: unknown } }
type Locator = { width: number; height: number; paths: { id: string; kind: string; regionId?: string; d: string }[]; project: (p: [number, number]) => [number, number] };
const cache = new Map<string, Locator>();
const FILES: Record<string, string> = { vn: "public/geo/vietnam-locator.json", th: "public/geo/th/locator.json", my: "public/geo/my/locator.json" };

/** Pre-projected SVG paths of a country (Vietnam by default) for static locator maps (computed at build time). */
export function getLocatorPaths(cc = "vn"): Locator {
  const hit = cache.get(cc);
  if (hit) return hit;
  const geo = JSON.parse(readFileSync(path.join(process.cwd(), FILES[cc] ?? FILES.vn), "utf8")) as { features: F[] };
  const { project, width, height } = makeProjector(destinationOfCc(cc).bbox, 240);
  const out: Locator = {
    width, height, project,
    paths: geo.features.map((f) => ({ id: f.properties.id, kind: f.properties.kind, regionId: f.properties.regionId, d: geometryToPath(f.geometry, project, 0) })),
  };
  cache.set(cc, out);
  return out;
}
