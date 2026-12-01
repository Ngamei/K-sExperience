import { describe, expect, it } from "vitest";
import { autoRadiusKm, venuePinPhoto } from "@/lib/food/nearby";

const dish = (id: string, photo?: string) => ({ id, nameVi: id, photos: photo ? [{ url: photo, credit: "c", license: "CC BY-SA 4.0" }] : [] });
describe("Nearby defaults", () => {
  it("opens at 1 km when at least 5 places are that close, else 3 km", () => {
    expect(autoRadiusKm([0.2, 0.4, 0.5, 0.8, 0.9, 2])).toBe(1);
    expect(autoRadiusKm([0.2, 0.4, 2, 2.5])).toBe(3);
    expect(autoRadiusKm([])).toBe(3);
  });
  it("pin photo: a photo taken at the venue first, then a dish reference photo, else none", () => {
    const dishes = new Map([["a", dish("a", "https://x/a.jpg")], ["b", dish("b")]]);
    const own = { url: "https://x/own.jpg", kind: "venue-specific", sourceUrl: "https://x", attribution: "V", license: "Permission", lastCheckedAt: "2026-12-01" } as const;
    expect(venuePinPhoto([{ dishId: "a", status: "source-listed" }, { dishId: "b", status: "source-listed", photo: { ...own } as never }], dishes as never)).toEqual({ url: "https://x/own.jpg", label: "b" });
    expect(venuePinPhoto([{ dishId: "a", status: "source-listed" }], dishes as never)).toEqual({ url: "https://x/a.jpg", label: "a (reference photo)" });
    expect(venuePinPhoto([{ dishId: "b", status: "source-listed" }], dishes as never)).toBeNull();
    expect(venuePinPhoto([{ dishId: "a", status: "candidate" }], dishes as never)).toBeNull();
  });
});
