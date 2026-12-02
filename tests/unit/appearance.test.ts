import { describe, expect, it } from "vitest";
import { THEMES } from "@/experiences/registry";
import { appearanceVars, contrast, NEON_COLOURS, NEON_ORDER, type Appearance } from "@/lib/appearance";

// D177: every experience × appearance × neon colour keeps the app's common colour pairs readable.
const cases: [string, Appearance, string?][] = Object.keys(THEMES).flatMap((id) => [
  [id, "light"] as [string, Appearance], [id, "dark"] as [string, Appearance], ...NEON_ORDER.map((n) => [id, "neon", n] as [string, Appearance, string]),
]);
const LIGHT = { "--paper": "#fffdf8", "--charcoal": "#292d29", "--muted": "#6b6f68" };

describe("appearance colours", () => {
  it.each(cases)("%s · %s %s: text pairs meet WCAG AA", (id, ap, neon) => {
    const v = { ...LIGHT, ...appearanceVars(THEMES[id], ap, (neon ?? "aqua") as never) };
    const c = (a: string, b: string) => contrast(v[a as keyof typeof v], v[b as keyof typeof v]);
    expect(c("--charcoal", "--ivory")).toBeGreaterThanOrEqual(4.5);
    expect(c("--charcoal", "--paper")).toBeGreaterThanOrEqual(4.5);
    expect(c("--muted", "--paper")).toBeGreaterThanOrEqual(4.5);
    expect(c("--forest", "--ivory")).toBeGreaterThanOrEqual(4.5); // accent text (titles, links)
    expect(c("--ivory", "--forest")).toBeGreaterThanOrEqual(4.5); // text on accent buttons
    expect(c("--forest", "--sage-soft")).toBeGreaterThanOrEqual(3); // chips and icon badges
  });
  it("light is the experience's own pastel theme, unchanged", () => {
    expect(appearanceVars(THEMES.food, "light")["--forest"]).toBe(THEMES.food.accent);
  });
  it("neon colours are one colour family each (accent + pale tint of the same hue)", () => {
    const hue = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (!d) return null; const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (x * 60 + 360) % 360; };
    for (const n of NEON_ORDER) {
      const { accent, tint } = NEON_COLOURS[n];
      const a = hue(accent)!, t = hue(tint)!;
      expect(Math.min(Math.abs(a - t), 360 - Math.abs(a - t)), n).toBeLessThan(25);
    }
  });
});
