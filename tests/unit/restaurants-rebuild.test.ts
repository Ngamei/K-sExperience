/**
 * QA 2026-12-02 — Food must be rebuildable from its sources. `npm run data:restaurants` rebuilds
 * data/hcmc-restaurants.json and data/dish-restaurant-mapping.json from data/source/ (venue-research batches,
 * geocoded.json, the admin-hub overlay). A venue or link written straight into a canonical file is lost on the
 * next rebuild — and then every Food intake is rolled back by the importer's lost-id guard. This test rebuilds
 * into a temporary folder and fails on any canonical id or dish link the sources cannot produce.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
type Link = { dishId: string; restaurantId: string };

describe("Food rebuilds from its sources (no hand-edited canonical venues)", () => {
  const out = mkdtempSync(path.join(tmpdir(), "restaurants-rebuild-"));
  afterAll(() => rmSync(out, { recursive: true, force: true }));
  execFileSync(process.execPath, ["--import", "tsx", "scripts/import-restaurants.ts"], { cwd: root, stdio: "pipe", env: { ...process.env, IMPORT_OUT_DIR: out } });
  const canonical = read(path.join(root, "data/hcmc-restaurants.json")).restaurants as { id: string }[];
  const rebuilt = read(path.join(out, "hcmc-restaurants.json")).restaurants as { id: string }[];
  const key = (l: Link) => `${l.dishId}@${l.restaurantId}`;

  it("keeps every establishment id in data/hcmc-restaurants.json", () => {
    const ids = new Set(rebuilt.map((r) => r.id));
    expect(canonical.filter((r) => !ids.has(r.id)).map((r) => r.id)).toEqual([]);
    expect(rebuilt).toHaveLength(canonical.length);
  });
  it("keeps every dish link in data/dish-restaurant-mapping.json", () => {
    const links = new Set((read(path.join(out, "dish-restaurant-mapping.json")).links as Link[]).map(key));
    expect((read(path.join(root, "data/dish-restaurant-mapping.json")).links as Link[]).map(key).filter((k) => !links.has(k))).toEqual([]);
  });
});
