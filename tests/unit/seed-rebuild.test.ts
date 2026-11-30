/** CC-PHOTO-01 — `npm run data:seed` must never lose or overwrite master-catalogue dishes. */
import { describe, expect, it } from "vitest";
import catalogue from "../../data/vietnamese-dishes.json";
import { rebuildSeedKeepingMaster } from "@/lib/data/merge";
import type { Dish } from "@/lib/data/schema";

const dishes = catalogue.dishes as unknown as Dish[];

describe("seed rebuild keeps master dishes (CC-PHOTO-01)", () => {
  const seedRows = dishes.filter((d) => d.dataset === "seed").map((d) => ({ ...d, description: { ...d.description, en: d.description.en + " (rebuilt)" } }));
  // a seed row that collides with a master dish id (e.g. the renamed Bánh chay) must not overwrite it
  const master = dishes.filter((d) => d.dataset !== "seed");
  const collision = { ...master[0], dataset: "seed", nameVi: "SEED COPY" } as Dish;
  const out = rebuildSeedKeepingMaster(dishes, [...seedRows, collision]);

  it("keeps every dish id and the catalogue size", () => {
    expect(master.length).toBeGreaterThan(0);
    expect(new Set(out.map((d) => d.id))).toEqual(new Set(dishes.map((d) => d.id)));
    expect(out).toHaveLength(dishes.length);
  });
  it("keeps master dishes exactly as they are", () => {
    for (const m of master) expect(out.find((d) => d.id === m.id)).toEqual(m);
  });
  it("refreshes seed dishes from the new seed rows", () => {
    const s = out.find((d) => d.dataset === "seed")!;
    expect(s.description.en.endsWith("(rebuilt)")).toBe(true);
  });
});
