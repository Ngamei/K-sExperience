/**
 * D150 — Food Passport stamps. Each region has its own ink (so a full page shows where you ate at a glance), and
 * each stamp gets a small, stable tilt from its id: it looks hand-stamped, and stays the same every time you look.
 */
export const REGION_INK: Record<string, string> = {
  "mien-bac": "#9E2B25",
  "bac-trung-bo": "#6B3FA0",
  "nam-trung-bo": "#1F5FA8",
  "tay-nguyen": "#8A5A1F",
  "dong-nam-bo": "#294C3D",
  "tay-nam-bo": "#0F766E",
  // D179 — Thailand and Malaysia reuse the same inks.
  "th-north": "#9E2B25", "th-northeast": "#8A5A1F", "th-central": "#1F5FA8", "th-south": "#0F766E",
  "my-northern": "#9E2B25", "my-central": "#1F5FA8", "my-southern": "#6B3FA0", "my-east-coast": "#8A5A1F", "my-borneo": "#0F766E",
};
export const DEFAULT_INK = "#7A2333";
export const inkFor = (regionId?: string) => (regionId && REGION_INK[regionId]) || DEFAULT_INK;

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
/** A stable tilt between -9° and +9°. */
export const tiltFor = (id: string) => (hash(id) % 19) - 9;
/** A stable ink for a restaurant (they are all in HCMC, so the region ink would always be the same). */
export const placeInk = (id: string) => Object.values(REGION_INK)[hash(id) % 6]; // the six Vietnamese inks

/** "2026-12-01" → "01 · 12 · 2026" */
export const stampDate = (iso: string) => { const [y, m, d] = iso.split("-"); return `${d} · ${m} · ${y}`; };
