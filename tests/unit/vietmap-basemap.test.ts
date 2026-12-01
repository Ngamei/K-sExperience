import { describe, expect, it } from "vitest";
import { withVietmapKey } from "@/components/nearby/hcmc-map";

describe("VietMap basemap key", () => {
  it("adds the key only to VietMap map requests that lack it", () => {
    expect(withVietmapKey("https://maps.vietmap.vn/maps/tiles/tm/1/2/3.pbf", "K").url).toBe("https://maps.vietmap.vn/maps/tiles/tm/1/2/3.pbf?apikey=K");
    expect(withVietmapKey("https://maps.vietmap.vn/x.json?v=2", "K").url).toBe("https://maps.vietmap.vn/x.json?v=2&apikey=K");
    expect(withVietmapKey("https://maps.vietmap.vn/x.json?apikey=OLD", "K").url).toBe("https://maps.vietmap.vn/x.json?apikey=OLD");
    expect(withVietmapKey("https://tiles.openfreemap.org/styles/positron", "K").url).toBe("https://tiles.openfreemap.org/styles/positron");
    expect(withVietmapKey("https://maps.vietmap.vn/x.json", "").url).toBe("https://maps.vietmap.vn/x.json");
  });
});

import { absolutizeStyle } from "@/components/nearby/hcmc-map";
describe("style URLs", () => {
  it("makes relative source, sprite and glyph URLs absolute against the style URL, keeping {braces}", () => {
    const st = absolutizeStyle({
      version: 8, glyphs: "/maps/fonts/{fontstack}/{range}.pbf", sprite: "sprite",
      sources: { v: { type: "vector", url: "/maps/tiles/tm.json" }, r: { type: "raster", tiles: ["tiles/{z}/{x}/{y}.png", "https://a.example/{z}.png"] }, g: { type: "geojson", data: {} } },
    }, "https://maps.vietmap.vn/maps/styles/tm/style.json?apikey=K");
    expect(st.glyphs).toBe("https://maps.vietmap.vn/maps/fonts/{fontstack}/{range}.pbf");
    expect(st.sprite).toBe("https://maps.vietmap.vn/maps/styles/tm/sprite");
    const src = st.sources as Record<string, { url?: string; tiles?: string[] }>;
    expect(src.v.url).toBe("https://maps.vietmap.vn/maps/tiles/tm.json");
    expect(src.r.tiles).toEqual(["https://maps.vietmap.vn/maps/styles/tm/tiles/{z}/{x}/{y}.png", "https://a.example/{z}.png"]);
    expect(src.g).toEqual({ type: "geojson", data: {} });
  });
});
