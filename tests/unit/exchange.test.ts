/** Research exchange: batch schema + venue validation against the real data (no fixtures for existing records). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BatchSchema, establishmentId, geocodeProblem, pinKey, wardKey, wardProblem, resolvePins, selectPin, snapshotMismatches, validateVenues, type Batch } from "@/lib/data/exchange";
import { RestaurantSchema } from "@/lib/data/schema";
import { overlaps, type Queue } from "@/lib/data/exchange-queue";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const food = read("data/vietnamese-dishes.json");
const rest = read("data/hcmc-restaurants.json").restaurants;
const coffee = read("data/experiences/coffee.json");
const ctx = {
  dishIds: new Set<string>(food.dishes.map((d: { id: string }) => d.id)),
  moduleItems: { coffee: new Set<string>(coffee.items.map((i: { id: string }) => i.id)) },
  establishments: [...rest.map((r: object) => ({ ...r, experience: "food" })), ...coffee.establishments.map((e: object) => ({ ...e, experience: "coffee" }))],
  hcmc: read("data/hcmc-boundary.geojson").features.map((f: { geometry: unknown }) => f.geometry),
};
const base = { batchId: "GPT-FOOD-901", experience: "food", kind: "venues", agent: "chatgpt", researchedOn: "2026-11-28", method: "Test batch from official menus." } as const;
const batch = (venues: unknown[], extra: object = {}): Batch => BatchSchema.parse({ ...base, ...extra, venues });

describe("research exchange — batch validation", () => {
  it("schema: batch id format, https sources, price sanity", () => {
    expect(BatchSchema.safeParse({ ...base, batchId: "food-1", venues: [] }).success).toBe(false);
    expect(BatchSchema.safeParse({ ...base, venues: [{ name: "Quán A", address: "1 Lê Lợi", sources: ["http://x.vn"], dishes: ["pho-sai-gon"] }] }).success).toBe(false);
    expect(BatchSchema.safeParse({ ...base, venues: [{ name: "Quán A", address: "1 Lê Lợi", sources: ["https://x.vn/a"], dishes: [{ dishId: "pho-sai-gon", priceVnd: { min: 90000, max: 50000 } }] }] }).success).toBe(false);
  });

  it("accepts a new venue with known dishes; rejects unknown dish ids and coordinates outside HCMC", () => {
    const [ok, bad, out] = validateVenues(batch([
      { name: "Quán Thử Nghiệm", address: "999 Đường Không Tồn Tại", sources: ["https://example.vn/a"], dishes: [{ dishId: "pho-sai-gon", evidence: "Menu lists phở bò tái.", priceVnd: { min: 55000, max: 75000 } }] },
      { name: "Quán Lạ", address: "998 Đường Không Tồn Tại", sources: ["https://example.vn/b"], dishes: ["mon-khong-co"] },
      { name: "Quán Hà Nội", address: "1 Phố Huế", sources: ["https://example.vn/c"], dishes: ["pho-sai-gon"], lon: 105.85, lat: 21.02, coordinatePrecision: "exact", coordinateSource: "https://www.openstreetmap.org/node/1" },
    ]), ctx);
    expect(ok).toMatchObject({ decision: "accept", action: "new", offerings: 1, priced: 1 });
    expect(bad.decision).toBe("reject");
    expect(bad.reasons.join()).toMatch(/unknown dish id "mon-khong-co"/);
    expect(out.reasons.join()).toMatch(/outside Ho Chi Minh City/);
  });

  it("same name + address merges into the existing id; same address under another name is flagged as a duplicate", () => {
    const existing = rest[0];
    const [merge, dup] = validateVenues(batch([
      { name: existing.name, address: existing.address.split(",")[0], sources: ["https://example.vn/d"], dishes: ["pho-sai-gon"] },
      { name: "Tên Khác", address: existing.address.split(",")[0], sources: ["https://example.vn/e"], dishes: ["pho-sai-gon"] },
    ]), ctx);
    expect(merge.id).toBe(existing.id); // legacy id kept, not a new slug
    expect(establishmentId(existing.name, existing.address.split(",")[0])).not.toBe(existing.id);
    expect(merge.action).toBe("merge");
    expect(dup.decision).toBe("reject");
    expect(dup.reasons.join()).toMatch(/possible duplicate of existing establishment/);
    const [ok] = validateVenues(batch([{ name: "Tên Khác", address: existing.address.split(",")[0], sources: ["https://example.vn/e"], dishes: ["pho-sai-gon"], confirmDistinct: true }]), ctx);
    expect(ok.decision).toBe("accept");
  });

  it("module batches need known items; photo metadata must be complete", () => {
    const [v] = validateVenues(batch([{ name: "Cà phê Thử", address: "5 Hẻm Thử", sources: ["https://example.vn/f"],
      offerings: [{ item: "ca-phe-trung", evidence: "Menu lists egg coffee.", url: "https://example.vn/f", photo: { url: "https://example.vn/p.jpg", kind: "menu-photo" } }] }], { batchId: "CC-COFFEE-901", experience: "coffee" }), ctx);
    expect(v.decision).toBe("reject");
    expect(v.reasons.join()).toMatch(/photo for ca-phe-trung/);
  });

  it("geocode sanity: wrong street or far from the stated district is rejected", () => {
    const centres = { "Quận 7": [106.722, 10.734] as [number, number] };
    expect(geocodeProblem({ address: "Shophouse 7, Hưng Phúc Premier", district: "Quận 7" }, { lon: 106.7087, lat: 10.7305, displayName: "Nhà Thuốc An Khang, 7, Bùi Bằng Đoàn, Tân Hưng" }, centres)).toMatch(/not on/);
    expect(geocodeProblem({ address: "10 Nguyễn Văn Linh", district: "Quận 7" }, { lon: 106.9, lat: 10.9, displayName: "Nguyễn Văn Linh, …" }, centres)).toMatch(/km from Quận 7/);
    expect(geocodeProblem({ address: "10 Nguyễn Văn Linh", district: "Quận 7" }, { lon: 106.72, lat: 10.735, displayName: "Nguyễn Văn Linh, Tân Phong" }, centres)).toBeNull();
    expect(geocodeProblem({ address: "1 A" }, { failed: true, reason: "ambiguous" }, centres)).toMatch(/ambiguous/);
    // street-level pin of "393/7 Hai Bà Trưng" (stated Quận 3) that lands in Quận 1
    const two = { "Quận 1": [106.700, 10.776] as [number, number], "Quận 3": [106.684, 10.783] as [number, number] };
    expect(geocodeProblem({ address: "393/7 Hai Bà Trưng", district: "Quận 3" }, { lon: 106.7004, lat: 10.7808, displayName: "Hai Bà Trưng, Sài Gòn", precision: "street" }, two)).toMatch(/nearer Quận 1/);
    expect(geocodeProblem({ address: "393/7 Hai Bà Trưng", district: "Quận 3" }, { lon: 106.7004, lat: 10.7808, displayName: "Hai Bà Trưng, Sài Gòn", precision: "exact" }, two)).toBeNull();
  });

  it("KEX-QA-04 ward check: a pin in another ward than the source names is rejected, exact pins included", () => {
    const q = { "Quận 1": [106.700, 10.776] as [number, number], "Quận 5": [106.667, 10.755] as [number, number] };
    // CC-SHOP-004: "52 Nguyễn Trãi, Phường Bến Thành" geocoded exact onto Nguyễn Trãi in former Quận 5 (Phường An Đông)
    expect(geocodeProblem({ address: "52 Nguyễn Trãi", district: "Quận 1", ward: "Phường Bến Thành" },
      { lon: 106.6805, lat: 10.7583, displayName: "52, Nguyễn Trãi, Phường An Đông", precision: "exact", ward: "Phường An Đông" }, q)).toMatch(/pin is in Phường An Đông, but the source names Phường Bến Thành/);
    expect(geocodeProblem({ address: "52 Nguyễn Trãi", district: "Quận 1", ward: "P. Bến Thành" },
      { lon: 106.6917, lat: 10.7702, displayName: "Nguyễn Trãi, Phường Bến Thành", precision: "street", ward: "Phường Bến Thành" }, q)).toBeNull();
    // no ward in the batch, or a numbered pre-2025 ward: not compared
    expect(geocodeProblem({ address: "52 Nguyễn Trãi", district: "Quận 1" }, { lon: 106.6917, lat: 10.7702, displayName: "Nguyễn Trãi", precision: "street", ward: "Phường An Đông" }, q)).toBeNull();
    expect(wardProblem("Phường 6", "Phường Xuân Hòa")).toBeNull();
    expect(wardKey("Phường Thông Tây Hội")).toBe("thong tay hoi");
    expect(wardKey("Thao Dien Ward")).toBe("thao dien");
    expect(wardProblem("Phường Gò Vấp", "Phường Thông Tây Hội")).toMatch(/Thông Tây Hội/);
  });

  it("queue: another agent's active claim on the same item + district is reported", () => {
    const q: Queue = { batches: [
      { batchId: "CC-FOOD-009", experience: "food", kind: "venues", scope: "central districts", claims: { items: ["ca-kho-to"], districts: ["Quận 1"] }, assignedTo: "claude-code", status: "in-progress", sources: [], importStatus: "", updatedAt: "2026-11-28" },
      { batchId: "GPT-FOOD-901", experience: "food", kind: "venues", scope: "test batch", assignedTo: "chatgpt", status: "planned", sources: [], importStatus: "", updatedAt: "2026-11-28" },
    ] };
    expect(overlaps(q, "GPT-FOOD-901", "food", [{ item: "ca-kho-to", district: "Quận 1" }])).toHaveLength(1);
    expect(overlaps(q, "GPT-FOOD-901", "food", [{ item: "ca-kho-to", district: "Gò Vấp" }])).toHaveLength(0);
  });

  it("the shared queue file is valid", () => {
    const q = read("research-exchange/queue.json");
    expect(q.batches.length).toBeGreaterThan(10);
    expect(new Set(q.batches.map((b: { batchId: string }) => b.batchId)).size).toBe(q.batches.length);
  });
});

describe("KEX-QA-03 · pin precision and repeatable intake", () => {
  const bv = (o: Record<string, unknown>) => BatchSchema.parse({ ...base, experience: "bars", batchId: "CC-BARS-901", venues: [{ name: "Pasteur Street Craft Beer – Bùi Viện", address: "212 Đề Thám", district: "Quận 1", sources: ["https://www.pasteurstreet.com/taprooms"], offerings: [{ item: "craft-beer", evidence: "Official directory lists this taproom.", url: "https://www.pasteurstreet.com/taprooms" }], ...o }] }).venues![0];
  const poi = { lon: 106.6940607, lat: 10.7673944, coordinatePrecision: "exact", coordinateSource: "https://www.openstreetmap.org/node/13541335701" };
  const building = { lon: 106.7208204, lat: 10.7248058, coordinatePrecision: "building", coordinateSource: "https://www.openstreetmap.org/way/1510577907" };
  // the stale street-level point that the 1b6a1be dry-run snapshot held for the same key (from GPT-BARS-001's cache)
  const staleCache = { lon: 106.696052, lat: 10.762988, precision: "street", ward: "Phường Cầu Ông Lãnh", displayName: "Đề Thám, …" };

  it("supplied coordinates need a precision and a source", () => {
    expect(BatchSchema.safeParse({ ...base, venues: [{ name: "Quán A", address: "1 Lê Lợi", sources: ["https://x.vn/a"], dishes: ["pho-sai-gon"], lon: 106.7, lat: 10.77 }] }).success).toBe(false);
    expect(BatchSchema.safeParse({ ...base, venues: [{ name: "Quán A", address: "1 Lê Lợi", sources: ["https://x.vn/a"], dishes: ["pho-sai-gon"], lon: 106.7, lat: 10.77, coordinatePrecision: "exact", coordinateSource: "https://www.openstreetmap.org/node/1" }] }).success).toBe(true);
  });

  it("a supplied POI is exact; a supplied building pin stays building (never promoted to exact)", () => {
    expect(selectPin(bv(poi), undefined)).toMatchObject({ precision: "exact", origin: "supplied", lon: poi.lon, lat: poi.lat, sourceRef: poi.coordinateSource });
    expect(selectPin(bv(building), undefined)).toMatchObject({ precision: "building", origin: "supplied", lon: building.lon });
  });

  it("supplied coordinates take precedence over a conflicting cached/geocoded point for the same key", () => {
    const v = bv(poi);
    expect(selectPin(v, staleCache)).toMatchObject({ origin: "supplied", lon: poi.lon, lat: poi.lat, precision: "exact" });
    const pins = resolvePins([v], { [pinKey(v)]: staleCache });
    expect(pins[pinKey(v)]).toMatchObject({ lon: poi.lon, lat: poi.lat });
  });

  it("geocoder pins keep their own precision; unknown precision is treated as street", () => {
    const v = bv({});
    expect(selectPin(v, staleCache)).toMatchObject({ origin: "geocoder", precision: "street" });
    expect(selectPin(v, { lon: 1, lat: 2 })).toMatchObject({ precision: "street" });
    expect(selectPin(v, { failed: true, reason: "not found" })).toEqual({ failed: true, reason: "not found" });
  });

  it("dry-run/apply parity: apply uses the snapshot pins; stale or changed snapshots are refused", () => {
    const v1 = bv(poi), v2 = bv({ name: "Other bar", address: "1 Đề Thám" });
    const dry = resolvePins([v1, v2], { [pinKey(v1)]: staleCache, [pinKey(v2)]: { ...staleCache, lon: 106.6941 } });
    expect(snapshotMismatches([v1, v2], dry)).toEqual([]); // the apply would reuse exactly these pins
    // a later, different geocoder answer does not matter: apply reads the snapshot, not the cache
    const later = resolvePins([v1, v2], { [pinKey(v2)]: { ...staleCache, lon: 106.70 } });
    expect(later[pinKey(v2)]).not.toEqual(dry[pinKey(v2)]);
    // the 1b6a1be snapshot (street point stored for a supplied venue) is refused
    const stale = { [pinKey(v1)]: { ...staleCache, origin: "geocoder" as const, ward: null, displayName: "", precision: "street" as const }, [pinKey(v2)]: dry[pinKey(v2)] };
    expect(snapshotMismatches([v1, v2], stale).join()).toMatch(/dry-run snapshot has geocoder street/);
    // changing the supplied coordinates/precision after the dry run is refused
    expect(snapshotMismatches([bv({ ...poi, coordinatePrecision: "building" }), v2], dry)).toHaveLength(1);
  });

  it("establishments accept building precision", () => {
    expect(RestaurantSchema.shape.coordinatePrecision.safeParse("building").success).toBe(true);
    expect(RestaurantSchema.shape.coordinatePrecision.safeParse("unit").success).toBe(false);
  });
});
