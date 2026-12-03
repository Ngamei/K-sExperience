import { describe, expect, it } from "vitest";
import { insertSponsored } from "@/lib/promotion/sponsored";

const org = (n: number) => Array.from({ length: n }, (_, i) => `v${i}`);
const shape = (xs: ReturnType<typeof insertSponsored<string, string>>) => xs.map((x) => (x.kind === "ad" ? `AD:${x.ad}` : x.item));

describe("sponsored slot insertion (D190)", () => {
  it("puts the ad first and keeps the organic order unchanged", () => {
    const out = insertSponsored(org(6), ["a"]);
    expect(shape(out)).toEqual(["AD:a", "v0", "v1", "v2", "v3", "v4", "v5"]);
    expect(out.filter((x) => x.kind === "organic").map((x) => (x as { item: string }).item)).toEqual(org(6));
  });
  it("never more than 1 ad per 5 results", () => {
    expect(shape(insertSponsored(org(3), ["a"]))).toEqual(["v0", "v1", "v2"]); // too few results: no ad
    expect(shape(insertSponsored(org(4), ["a"]))).toEqual(["AD:a", "v0", "v1", "v2", "v3"]);
    const many = shape(insertSponsored(org(9), ["a", "b", "c"]));
    expect(many).toEqual(["AD:a", "v0", "v1", "v2", "v3", "AD:b", "v4", "v5", "v6", "v7", "v8"]);
    for (let i = 0; i + 5 <= many.length; i++) expect(many.slice(i, i + 5).filter((x) => x.startsWith("AD:")).length).toBeLessThanOrEqual(1);
  });
  it("no ad → the list as it was", () => {
    expect(shape(insertSponsored(org(5), []))).toEqual(org(5));
    expect(insertSponsored([], ["a"])).toEqual([]);
  });
  it("the same venue may also appear organically", () => {
    expect(shape(insertSponsored(["x", "y", "z", "w"], ["x"]))).toEqual(["AD:x", "x", "y", "z", "w"]);
  });
});
