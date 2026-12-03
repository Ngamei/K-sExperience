/**
 * D195: the business's own photo list (`photos` content key, every business type). Up to 6; the first is the cover
 * (the page banner). Pure helpers so the editor's hero "Change photo" and the gallery share one rule.
 */
export const MAX_PARTNER_PHOTOS = 6;

/**
 * A new cover from the hero: it goes first and the previous cover stays in the gallery as photo 2. When the gallery is
 * already full, the new photo replaces the old cover (that is what "Change photo" means; the others are kept).
 */
export function withNewCover(photos: readonly string[], path: string): string[] {
  const rest = photos.filter((p) => p !== path);
  return rest.length >= MAX_PARTNER_PHOTOS ? [path, ...rest.slice(1)] : [path, ...rest];
}

/** Adds a photo at the end of the gallery (ignored when full or already there). */
export function withAddedPhoto(photos: readonly string[], path: string): string[] {
  if (photos.includes(path) || photos.length >= MAX_PARTNER_PHOTOS) return [...photos];
  return [...photos, path];
}

/** Moves photo `i` one place left (-1) or right (+1); moving to place 0 makes it the cover. */
export function movePhoto(photos: readonly string[], i: number, dir: -1 | 1): string[] {
  const j = i + dir;
  if (i < 0 || i >= photos.length || j < 0 || j >= photos.length) return [...photos];
  const out = [...photos];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/** Makes photo `i` the cover, keeping the order of the others. */
export function makeCover(photos: readonly string[], i: number): string[] {
  if (i <= 0 || i >= photos.length) return [...photos];
  return [photos[i], ...photos.slice(0, i), ...photos.slice(i + 1)];
}
