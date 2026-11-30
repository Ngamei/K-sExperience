/**
 * D106: the Partner Portal editor speaks the branch's business type — page label, menu title (BUSINESS_TYPE_DEFS) and
 * the default kind of a new menu item. A non-food experience wins over "food" when a venue is in several.
 */
import { businessTypeOf, type BusinessType } from "@/lib/business/profile";
import { EXPERIENCE_IDS, type ExperienceId } from "@/experiences/registry";
import type { PartnerOffer } from "./content";

export const DEFAULT_OFFER: Record<BusinessType, PartnerOffer["kind"]> = {
  restaurant: "dish", cafe: "drink", bar: "drink", "nail-salon": "service", spa: "service", "head-spa": "service", pilates: "trial", pickleball: "service", boutique: "other",
};
export function editorBusinessType(experiences: string[], venueType: string): BusinessType {
  const exp = (experiences.find((e) => e !== "food" && (EXPERIENCE_IDS as readonly string[]).includes(e)) ?? experiences[0] ?? "food") as ExperienceId;
  return businessTypeOf(exp, venueType ?? "", []);
}
