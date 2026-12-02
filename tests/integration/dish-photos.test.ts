import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Every dish photo is credited and licensed; self-hosted files exist, are WebP and stay small.
const root = path.resolve(__dirname, "../..");
const dishes = JSON.parse(readFileSync(path.join(root, "data/vietnamese-dishes.json"), "utf8")).dishes as { id: string; photos: { url: string; credit: string; license: string; sourceUrl?: string }[] }[];
describe("dish photos", () => {
  const photos = dishes.flatMap((d) => d.photos.map((p) => ({ id: d.id, ...p })));
  it("each photo has a credit, a licence and a source page", () => {
    for (const p of photos) {
      expect(p.credit.length, p.id).toBeGreaterThan(2);
      expect(p.license.length, p.id).toBeGreaterThan(1);
      if (/AI-generated/.test(p.credit)) expect(p.sourceUrl, p.id).toBeUndefined(); // D175: no outside source; labelled AI
      else expect(p.sourceUrl, p.id).toMatch(/^https:\/\//);
    }
  });
  it("self-hosted photos exist as WebP files under 600 KB", () => {
    const local = photos.filter((p) => p.url.startsWith("/"));
    expect(local.length).toBeGreaterThan(0);
    for (const p of local) {
      const f = path.join(root, "public", p.url);
      expect(existsSync(f), p.url).toBe(true);
      expect(p.url.endsWith(".webp"), p.url).toBe(true);
      expect(statSync(f).size, p.url).toBeLessThan(600_000);
    }
  });
});
