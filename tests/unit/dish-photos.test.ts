import { describe, expect, it } from "vitest";
import { attachDishPhotos } from "@/lib/data/dish-photos";

const p = (url: string) => ({ url, credit: "A / Wikimedia Commons", license: "CC0", sourceUrl: "https://commons.wikimedia.org/wiki/File:X.jpg" });
describe("attachDishPhotos", () => {
  it("adds photos only to dishes without one and never replaces existing photos", () => {
    const dishes = [{ id: "a", photos: [] }, { id: "b", photos: [p("https://x/old.jpg")] }, { id: "c" }];
    const r = attachDishPhotos(dishes, { a: [p("/images/dishes/a.webp")], b: [p("/images/dishes/b.webp")] }, () => true);
    expect(r.added).toEqual(["a"]);
    expect(r.dishes[0].photos?.[0].url).toBe("/images/dishes/a.webp");
    expect(r.dishes[1].photos?.[0].url).toBe("https://x/old.jpg");
    expect(r.dishes[2]).toBe(dishes[2]);
  });
  it("reports unknown dish ids and missing self-hosted files", () => {
    const r = attachDishPhotos([{ id: "a" }], { zz: [p("/images/dishes/zz.webp")] }, () => false);
    expect(r.unknown).toEqual(["zz"]);
    expect(r.missingFiles).toEqual(["/images/dishes/zz.webp"]);
  });
});
