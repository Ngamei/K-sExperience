import { describe, expect, it } from "vitest";
import catalogue from "../../data/vietnamese-dishes.json";
import searchTerms from "../../data/maps-search-terms.json";
import { mapsSearchTerm } from "@/lib/food/maps-search";

describe("Google Maps search terms (PO 2026-11-29)", () => {
  const ids = new Set(catalogue.dishes.map((d) => d.id));
  it("every term belongs to a catalogue dish and is a non-empty, shorter name", () => {
    for (const [id, term] of Object.entries(searchTerms.terms)) {
      expect(ids.has(id), id).toBe(true);
      const dish = catalogue.dishes.find((d) => d.id === id)!;
      expect(term.trim().length, id).toBeGreaterThan(2);
      expect(term.length, id).toBeLessThanOrEqual(dish.nameVi.length);
    }
  });
  it("uses the shorter term when set, else the Vietnamese name", () => {
    expect(mapsSearchTerm({ id: "ba-khia-muoi-rach-goc", nameVi: "Ba khía muối Rạch Gốc" })).toBe("Ba khía");
    expect(mapsSearchTerm({ id: "bun-bo-hue", nameVi: "Bún bò Huế" })).toBe("Bún bò Huế");
  });
});
