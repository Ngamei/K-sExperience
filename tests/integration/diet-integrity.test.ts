import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Dish } from "@/lib/data/schema";

/**
 * D170 (PO 2026-12-02): vegetarian and vegan must never contain anything against their standard. The filters trust the
 * dietary tags, so the tags themselves are checked against each dish's ingredient list here: a dish tagged vegetarian
 * or vegan that lists an animal ingredient fails the build until the data is corrected.
 */
const dishes = (JSON.parse(readFileSync("data/vietnamese-dishes.json", "utf8")) as { dishes: Dish[] }).dishes;
const FLESH = /(?<!\p{L})(pork|beef|chicken|duck|goose|poultry|fish|shrimp|prawn|crab|squid|octopus|clam|oyster|mussel|snail|seafood|pâté|pate|lard|bacon|ham|sausage|meat|offal|liver|blood|bone broth|anchov\w*|nước mắm|mắm|tôm|thịt|cá|cua|giò|chả|huyết|lòng)(?!\p{L})/iu;
const NOT_VEGAN = /(?<!\p{L})(egg|eggs|milk|butter|cream|cheese|yogh?urt|honey|gelatin|condensed|trứng|sữa|mật ong)(?!\p{L})/iu;
const PLANT = /(?<!\p{L})(mock|plant[- ]based|vegetarian|vegan|chay|coconut|soy|rice milk|tofu)(?!\p{L})/iu;

const offending = (d: Dish, rx: RegExp) => d.ingredients.filter((i) => rx.test(i) && !PLANT.test(i));

describe("dietary tags agree with ingredients (D170)", () => {
  it("no vegetarian or vegan dish lists meat, fish or seafood", () => {
    const bad = dishes.filter((d) => d.dietary.includes("vegetarian") || d.dietary.includes("vegan"))
      .map((d) => ({ id: d.id, found: offending(d, FLESH) })).filter((x) => x.found.length);
    expect(bad).toEqual([]);
  });
  it("no vegan dish lists egg, dairy or honey", () => {
    const bad = dishes.filter((d) => d.dietary.includes("vegan")).map((d) => ({ id: d.id, found: offending(d, NOT_VEGAN) })).filter((x) => x.found.length);
    expect(bad).toEqual([]);
  });
  it("no dish is tagged both vegetarian/vegan and as containing meat or fish", () => {
    const flesh = ["contains-pork", "contains-beef", "contains-poultry", "contains-seafood", "contains-fish", "contains-offal", "contains-goat", "contains-game"];
    const bad = dishes.filter((d) => (d.dietary.includes("vegetarian") || d.dietary.includes("vegan")) && d.dietary.some((t) => flesh.includes(t))).map((d) => d.id);
    expect(bad).toEqual([]);
  });
});
