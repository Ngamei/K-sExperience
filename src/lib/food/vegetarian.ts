/**
 * D171 — vegetarian labels for restaurants (derived, never invented):
 *  · "only"    = the restaurant presents itself as vegetarian/vegan (its name says chay / vegetarian / vegan / veggie /
 *                plant-based) AND none of its listed dishes is a meat or seafood dish;
 *  · "options" = it lists at least one vegetarian or vegan savoury dish (e.g. a chay section next to meat dishes), or it
 *                calls itself chay but also lists a non-vegetarian dish.
 * Desserts (chè, kem…) are vegetarian by nature, so they never make a place "vegetarian options" on their own.
 */
import type { Dish } from "../data/schema";

export type VegLevel = "only" | "options";

const SAYS_VEG = /(^|[\s\-–(·&,])(chay|vegetarian|vegan|veggie|plant[\s-]*based|thuần chay)(?=$|[\s\-–)·&,!.])/iu;
const SWEET_CHAY = /bánh\s+(trôi\s+)?chay/iu; // "bánh chay" is a sweet rice ball, not a vegetarian venue

const isVeg = (d: Dish) => d.dietary.includes("vegetarian") || d.dietary.includes("vegan");

export function vegLevel(name: string, dishes: Dish[]): VegLevel | null {
  const saysVeg = SAYS_VEG.test(name) && !SWEET_CHAY.test(name);
  const hasNonVeg = dishes.some((d) => !isVeg(d));
  if (saysVeg && !hasNonVeg) return "only";
  if (saysVeg || dishes.some((d) => isVeg(d) && d.category === "savory")) return "options";
  return null;
}

export const VEG_LABEL: Record<VegLevel, { en: string; vi: string }> = {
  only: { en: "Vegetarian only", vi: "Quán chay" },
  options: { en: "Vegetarian options", vi: "Có món chay" },
};
