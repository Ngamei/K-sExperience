import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATCHMENTS, GATE, pilotReport } from "../../scripts/pilot-readiness";

// docs/pilot-readiness.json must be current with the canonical data (regenerate: npm run data:pilot) — Sprint 5 D5.
const root = path.resolve(__dirname, "../..");
const committed = JSON.parse(readFileSync(path.join(root, "docs/pilot-readiness.json"), "utf8"));

describe("pilot readiness report", () => {
  const live = pilotReport();
  it("covers both pilot catchments, from PO-approved search areas", () => {
    expect(live.map((r) => r.id)).toEqual(CATCHMENTS.map((c) => c.id));
    for (const r of live) expect(r.areaStatus).toBe("approved");
  });
  it("featured-ready means every gate field is recorded — nothing counted without a pin, hours and a price", () => {
    for (const r of live) {
      expect(r.ready).toBe(r.worklist.filter((v) => GATE.every((f) => v.checks[f])).length);
      expect(r.ready).toBeLessThanOrEqual(Math.min(...GATE.map((f) => r.fields[f])));
      for (const v of r.worklist) expect(v.missing.some((f) => (GATE as readonly string[]).includes(f))).toBe(!v.ready);
    }
  });
  it("the committed report is current (regenerate with npm run data:pilot after an import)", () => {
    const strip = live.map(({ worklist, ...r }) => ({ ...r, worklist: worklist.map((v) => ({ id: v.id, ready: v.ready, missing: v.missing })) }));
    expect(committed).toEqual(JSON.parse(JSON.stringify(strip)));
  });
});
