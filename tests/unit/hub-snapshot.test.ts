import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EXPERIENCES, isSelectable, releaseState } from "@/experiences/registry";

// The public project status read by FIRSTLAB Agent Hub: stable schema, counts that match the data, no secrets.
const root = path.resolve(__dirname, "../..");
describe("hub snapshot", () => {
  execFileSync(process.execPath, ["--import", "tsx", "scripts/hub-snapshot.ts"], { cwd: root, stdio: "pipe" });
  const raw = readFileSync(path.join(root, "public/hub/snapshot.json"), "utf8");
  const s = JSON.parse(raw);
  it("has the versioned schema and the project identity", () => {
    expect(s.schema).toBe("ks-experience.hub-snapshot/2");
    expect(s.project.id).toBe("ks-experience");
    expect(s.project.summary).not.toMatch(/salon/i);
  });
  it("counts match the canonical data", () => {
    const dishes = JSON.parse(readFileSync(path.join(root, "data/vietnamese-dishes.json"), "utf8")).dishes;
    expect(s.metrics.dishes).toBe(dishes.length);
    const b = s.metrics.foodCoverageBuckets;
    expect(b["0"] + b["1-4"] + b["5+"]).toBe(dishes.length);
    expect(s.metrics.modules.find((m: { id: string }) => m.id === "food").items).toBe(dishes.length);
  });
  it("S6-06: each module's status is the app's release state — a module people can open is never 'coming-soon'", () => {
    for (const e of EXPERIENCES) {
      const m = s.metrics.modules.find((x: { id: string }) => x.id === e.id);
      expect(m.status, e.id).toBe(releaseState(e));
      expect(["live", "pilot"].includes(m.status), e.id).toBe(isSelectable(e));
    }
    expect(s.metrics.modules.find((m: { id: string }) => m.id === "shopping").status).toBe("pilot"); // audit 30 Nov: opened with 8 products, feed said coming-soon
  });
  it("lists only unfinished work and contains no secrets", () => {
    expect(s.openWork.every((t: { status: string; note: string }) => t.status !== "done" && t.note === "")).toBe(true);
    expect(raw).not.toMatch(/service[_-]?role|sb_secret|SUPABASE_DB_URL=|postgres(ql)?:\/\/|password/i);
  });
});

describe("release state (S6-06)", () => {
  const mod = (over: Partial<(typeof EXPERIENCES)[number]>) => ({ ...EXPERIENCES.find((e) => e.id === "shopping")!, ...over });
  const off = () => false;
  const on = () => true;
  it("derives one state from implemented / lifecycle / PO opening / flag", () => {
    expect(releaseState(EXPERIENCES.find((e) => e.id === "food")!)).toBe("live");
    expect(releaseState(mod({ status: "coming-soon", enabledByDefault: true }), off)).toBe("pilot");
    expect(releaseState(mod({ status: "coming-soon", enabledByDefault: false }), off)).toBe("coming-soon");
    expect(releaseState(mod({ status: "coming-soon", enabledByDefault: false }), on)).toBe("pilot"); // switched on by its flag
    expect(releaseState(mod({ status: "pilot-planned", enabledByDefault: false }), off)).toBe("planned");
    expect(releaseState(mod({ implemented: false, enabledByDefault: true }), on)).toBe("coming-soon"); // never without screens
  });
});
