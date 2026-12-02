import { describe, expect, it } from "vitest";
import { vegLevel } from "@/lib/food/vegetarian";
import type { Dish } from "@/lib/data/schema";

const dish = (id: string, dietary: string[], category = "savory") => ({ id, dietary, category }) as unknown as Dish;
const comChay = dish("com-chay", ["vegetarian"]);
const phoChay = dish("pho-chay", ["vegetarian"]);
const phoBo = dish("pho-bo-ha-noi", []);
const che = dish("che-ba-mau", ["vegetarian"], "sweet");

describe("D171 vegetarian level", () => {
  it("a place that calls itself chay / vegetarian / vegan and lists only vegetarian dishes is vegetarian only", () => {
    expect(vegLevel("Cơm Chay Ngọc Ý", [comChay])).toBe("only");
    expect(vegLevel("Hum Vegetarian - Garden & Restaurant", [phoChay])).toBe("only");
    expect(vegLevel("Nhà Hàng Chay Soha Plant - Based", [])).toBe("only");
    expect(vegLevel("Veggie Saigon", [comChay])).toBe("only");
  });
  it("a normal restaurant with a vegetarian savoury dish has vegetarian options", () => {
    expect(vegLevel("Phở SOL - Thảo Điền", [phoBo, phoChay])).toBe("options");
  });
  it("a chay-named place that also lists a meat dish is only 'options'", () => {
    expect(vegLevel("Liên Nhung - Cơm, Hủ Tiếu & Bún Riêu Chay", [comChay, phoBo])).toBe("options");
  });
  it("desserts alone, sweet 'bánh chay' and meat-only places get no label", () => {
    expect(vegLevel("Chè Ba Màu", [che])).toBeNull();
    expect(vegLevel("Bánh Trôi Bánh Chay Hà Nội", [che])).toBeNull();
    expect(vegLevel("Phở Hòa Pasteur", [phoBo])).toBeNull();
  });
});
