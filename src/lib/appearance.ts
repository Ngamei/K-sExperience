/**
 * D178 — Appearance (PO, 2026-12-02): Light (today's cream), Dark (charcoal) and Neon (near-black with one glowing
 * colour family). The app's colours are CSS variables re-tinted per experience (`themeVars`); an appearance swaps the
 * same variables, so every screen and component follows without per-component changes. Neon pairs are one colour
 * family each (bright accent + pale tint of the same hue) — the PO rejected mixed pairs such as cyan + pink.
 */
export type Appearance = "light" | "dark" | "neon";
export const APPEARANCES: Appearance[] = ["light", "dark", "neon"];

export type NeonColour = "aqua" | "lime" | "sunset" | "ice" | "violet" | "rose";
export const NEON_COLOURS: Record<NeonColour, { name: { en: string; vi: string }; accent: string; tint: string }> = {
  aqua: { name: { en: "Aqua", vi: "Xanh ngọc" }, accent: "#22e4ff", tint: "#bff6ff" },
  lime: { name: { en: "Lime", vi: "Xanh chanh" }, accent: "#b6ff3b", tint: "#e4ffbf" },
  sunset: { name: { en: "Sunset", vi: "Hoàng hôn" }, accent: "#ffb02e", tint: "#ffdcae" },
  ice: { name: { en: "Ice", vi: "Băng" }, accent: "#4fa3ff", tint: "#e9f3ff" },
  violet: { name: { en: "Violet", vi: "Tím" }, accent: "#b47cff", tint: "#e8dcff" },
  rose: { name: { en: "Rose", vi: "Hồng" }, accent: "#ff5fa8", tint: "#ffd9ea" },
};
export const NEON_ORDER = Object.keys(NEON_COLOURS) as NeonColour[];

export const isAppearance = (x: unknown): x is Appearance => typeof x === "string" && (APPEARANCES as string[]).includes(x);
export const isNeonColour = (x: unknown): x is NeonColour => typeof x === "string" && x in NEON_COLOURS;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb: number[]) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
/** a mixed towards b by t (0 = a, 1 = b). */
export const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };

/** WCAG relative luminance and contrast ratio (used by the unit tests to keep every pair readable). */
export const luminance = (h: string) => {
  const [r, g, b] = hex(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

export interface ThemeColours { accent: string; accentSoft: string; tint: string; tintDeep: string; soft: string; mid: string; line: string }

const DARK_BG = "#161917";
const NEON_BG = "#07070d";

/**
 * The colour variables for an experience theme in an appearance. Light returns the experience's own pastel theme
 * (unchanged); Dark keeps the experience's hue in a lightened accent; Neon replaces it with the chosen neon colour.
 * Pairs used across the app stay readable: `text-forest` on `bg-ivory`/`bg-paper`, `text-ivory` on `bg-forest`,
 * `text-charcoal` and `text-muted` on `bg-paper` (checked in tests/unit/appearance.test.ts).
 */
export function appearanceVars(t: ThemeColours, appearance: Appearance, neon: NeonColour = "aqua"): Record<string, string> {
  if (appearance === "dark") {
    return {
      "--ivory": DARK_BG, "--ivory-deep": "#1e2320", "--paper": "#222724", "--sea": "#1e2320",
      "--charcoal": "#ece8df", "--muted": "#b2b6ad", "--line": "#363d39",
      "--forest": mix(t.accent, "#ffffff", 0.58), "--forest-soft": mix(t.accent, "#ffffff", 0.42),
      "--sage-soft": mix(t.accent, DARK_BG, 0.72), "--sage": mix(t.accent, DARK_BG, 0.5),
      "--terracotta": "#e0a58f", "--terracotta-soft": "#8a5644", "--ochre": "#d9ab55",
    };
  }
  if (appearance === "neon") {
    const n = NEON_COLOURS[neon] ?? NEON_COLOURS.aqua;
    return {
      "--ivory": NEON_BG, "--ivory-deep": "#0e0e18", "--paper": "#12121e", "--sea": "#0e0e18",
      "--charcoal": "#f2f3ff", "--muted": "#a9adc8", "--line": mix(n.accent, NEON_BG, 0.74),
      "--forest": n.accent, "--forest-soft": n.tint,
      "--sage-soft": mix(n.accent, NEON_BG, 0.84), "--sage": mix(n.accent, NEON_BG, 0.6),
      "--terracotta": n.tint, "--terracotta-soft": mix(n.accent, NEON_BG, 0.5), "--ochre": n.tint,
      "--neon": n.accent, "--neon-tint": n.tint,
    };
  }
  return {
    "--forest": t.accent, "--forest-soft": t.accentSoft, "--ivory": t.tint, "--ivory-deep": t.tintDeep,
    "--sage-soft": t.soft, "--sage": t.mid, "--line": t.line, "--sea": t.tintDeep,
  };
}

/** Variables an appearance sets that Light leaves to the stylesheet (removed again when switching back to Light). */
export const APPEARANCE_ONLY_VARS = ["--paper", "--charcoal", "--muted", "--terracotta", "--terracotta-soft", "--ochre", "--neon", "--neon-tint"];
