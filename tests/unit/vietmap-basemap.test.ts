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
