/** Sprint 5 C3 — distances default to Bến Thành, with no GPS. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HCMC_CENTER, HCMC_NEIGHBOURHOODS } from "@/lib/food/hcmc";
import { useFilters } from "@/lib/store/filters";

describe("default distance origin (C3)", () => {
  it("is Bến Thành, the first area, and the shared store starts there", () => {
    expect(HCMC_NEIGHBOURHOODS[0]).toEqual({ id: "ben-thanh", name: "Bến Thành", center: HCMC_CENTER });
    expect(useFilters.getState().originId).toBe("ben-thanh");
    expect(useFilters.getState().originCoords).toEqual(HCMC_CENTER);
  });
  it("area ids are unique and 'me' (GPS) is never an area", () => {
    const ids = HCMC_NEIGHBOURHOODS.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).not.toContain("me");
  });
  it("Thảo Điền is the centre of its PO-approved search area", () => {
    const nb = JSON.parse(readFileSync("data/neighbourhoods/neighbourhoods.json", "utf8")).neighbourhoods.find((n: { id: string }) => n.id === "thao-dien");
    expect(nb.searchArea.status).toBe("approved");
    const ring: [number, number][] = nb.searchArea.coordinates[0];
    const mid = (k: 0 | 1) => (Math.min(...ring.map((p) => p[k])) + Math.max(...ring.map((p) => p[k]))) / 2;
    const td = HCMC_NEIGHBOURHOODS.find((n) => n.id === "thao-dien")!;
    expect(td.center[0]).toBeCloseTo(mid(0), 3);
    expect(td.center[1]).toBeCloseTo(mid(1), 3);
  });
});
