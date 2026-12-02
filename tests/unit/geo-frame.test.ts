import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { frameBox, unionBox } from "@/lib/geo/frame";

const geo = JSON.parse(readFileSync("public/geo/vietnam.json", "utf8")) as { features: { properties: { id: string }; geometry: { type: string; coordinates: unknown } }[] };
const g = (id: string) => geo.features.find((f) => f.properties.id === id)!.geometry;

describe("map framing (frameBox)", () => {
  it("leaves Côn Đảo out of Bà Rịa–Vũng Tàu's frame (no zoom-out to open sea)", () => {
    const b = frameBox(g("ba-ria-vung-tau"))!;
    expect(b[1]).toBeGreaterThan(10); // Côn Đảo is at ~8.7°N
  });
  it("keeps Phú Quốc in Kiên Giang's frame", () => {
    expect(frameBox(g("kien-giang"))![0]).toBeLessThan(104.1); // Phú Quốc west coast ~103.85°E
  });
  it("a single-polygon province frames its full extent", () => {
    const geom = { type: "Polygon", coordinates: [[[0, 0], [2, 0], [2, 1], [0, 1], [0, 0]]] };
    expect(frameBox(geom)).toEqual([0, 0, 2, 1]);
  });
  it("Đông Nam Bộ's region frame stays on the mainland", () => {
    const ids = ["ho-chi-minh", "binh-duong", "binh-phuoc", "tay-ninh", "dong-nai", "ba-ria-vung-tau"];
    expect(unionBox(ids.map((id) => frameBox(g(id))!))[1]).toBeGreaterThan(10);
  });
});
