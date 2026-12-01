import type { Dish, DishRestaurantLink } from "../data/schema";
import { venueCardImage } from "./venue-photo";

/** Nearby's automatic radius: 1 km when at least `min` places are that close, else 3 km (never empty-looking at start). */
export function autoRadiusKm(distancesKm: number[], min = 5): 1 | 3 {
  return distancesKm.filter((km) => km <= 1).length >= min ? 1 : 3;
}

/**
 * The food photo for a venue's map pin: a photo of a dish AT this venue first, else a reference photo of a dish it
 * serves (labelled as a reference, never as the venue's own), else null (the pin keeps its dot).
 */
export function venuePinPhoto(links: Pick<DishRestaurantLink, "dishId" | "photo" | "status">[], dishById: Map<string, Pick<Dish, "id" | "photos" | "nameVi">>): { url: string; label: string } | null {
  const usable = links.filter((l) => l.status !== "candidate" && l.status !== "temporarily-unavailable");
  for (const own of [true, false]) {
    for (const l of usable) {
      const dish = dishById.get(l.dishId);
      if (!dish) continue;
      const img = venueCardImage(dish, l);
      if (!img || (own ? img.kind === "generic-dish" : img.kind !== "generic-dish")) continue;
      return { url: img.url.includes("Special:FilePath") ? img.url.replace(/width=\d+/, "width=120") : img.url, label: own ? dish.nameVi : `${dish.nameVi} (reference photo)` };
    }
  }
  return null;
}
