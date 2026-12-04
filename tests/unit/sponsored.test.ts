import { describe, expect, it } from "vitest";
import { insertSponsored, withWeeklyBlock, WEEKLY_BLOCK_AFTER } from "@/lib/promotion/sponsored";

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

const shapeW = (xs: ReturnType<typeof withWeeklyBlock<string, string>>) => xs.map((x) => (x.kind === "ad" ? `AD:${x.ad}` : x.kind === "weekly" ? `WEEK:${x.ads.join("+")}` : x.item));

describe("Gợi ý tuần này block (PROMO-06, D200)", () => {
  it("goes after the 8th organic result, never first, and keeps the organic order", () => {
    const out = shapeW(withWeeklyBlock(insertSponsored(org(12), ["a"]), ["w1", "w2"]));
    expect(out).toEqual(["AD:a", "v0", "v1", "v2", "v3", "v4", "v5", "v6", "v7", "WEEK:w1+w2", "v8", "v9", "v10", "v11"]);
    expect(out.filter((x) => x.startsWith("v"))).toEqual(org(12));
  });
  it("keeps at most one ad per 4 organic results, counting the top ad", () => {
    expect(shapeW(withWeeklyBlock(insertSponsored(org(8), ["a"]), ["w1", "w2"]))).toContain("WEEK:w1"); // 8 organic → 2 ads in all
    expect(shapeW(withWeeklyBlock(insertSponsored(org(8), []), ["w1", "w2"]))).toContain("WEEK:w1+w2");
    expect(shapeW(withWeeklyBlock(insertSponsored(org(11), ["a"]), ["w1", "w2", "w3"]))).toContain("WEEK:w1"); // floor(11/4) − 1 = 1
  });
  it("no block when the list is short or there are no picks", () => {
    expect(shapeW(withWeeklyBlock(insertSponsored(org(WEEKLY_BLOCK_AFTER - 1), []), ["w1"]))).toEqual(org(WEEKLY_BLOCK_AFTER - 1));
    expect(shapeW(withWeeklyBlock(insertSponsored(org(12), ["a"]), []))).toEqual(shapeW(insertSponsored(org(12), ["a"])));
  });
});
