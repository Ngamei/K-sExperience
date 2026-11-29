/** Curated dish photo, as stored in data/source/dish-photos.json and on Dish.photos. */
export interface CuratedPhoto { url: string; credit: string; license: string; sourceUrl?: string }

/**
 * Attach curated photos to dishes that have none (non-destructive; see scripts/apply-dish-photos.ts).
 * `fileExists` checks self-hosted urls ("/images/…"); remote urls are not checked here.
 */
export function attachDishPhotos<D extends { id: string; photos?: CuratedPhoto[] }>(
  dishes: D[], curated: Record<string, CuratedPhoto[]>, fileExists: (url: string) => boolean,
) {
  const ids = new Set(dishes.map((d) => d.id));
  const unknown = Object.keys(curated).filter((id) => !ids.has(id));
  const missingFiles = Object.values(curated).flat().filter((p) => p.url.startsWith("/") && !fileExists(p.url)).map((p) => p.url);
  const added: string[] = [];
  const out = dishes.map((d) => {
    const c = curated[d.id];
    if (!c?.length || d.photos?.length) return d;
    added.push(d.id);
    return { ...d, photos: c };
  });
  return { dishes: out, added, unknown, missingFiles };
}
