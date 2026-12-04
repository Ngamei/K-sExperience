import { describe, expect, it } from "vitest";
import { changedFields, cleanContent, hasSchedule, nameOrAddressChanged, offerMissing, pageBooksOnKs, pageMissing, partnerErrorCode, PartnerContentSchema } from "@/lib/partner/content";
import { applyPartnerOverlay } from "@/lib/partner/overlay";
import type { BusinessProfileModel } from "@/lib/business/profile";

const week = (r: [string, string][]) => ({ mon: r, tue: r, wed: r, thu: r, fri: r, sat: r, sun: [] });

describe("partner content (D99, mirrors migration 0020)", () => {
  it("accepts a complete page and rejects unknown keys, bad links and half pins", () => {
    expect(PartnerContentSchema.safeParse({ name: "UFiTU Pilates+", hours: week([["06:30", "20:30"]]), booking_url: "https://ufitu.example.com/book" }).success).toBe(true);
    expect(PartnerContentSchema.safeParse({ secret: "x" }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ website: "javascript:alert(1)" }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ lat: 10.8 }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ hours: week([["20:30", "06:30"]]) }).success).toBe(false);
  });

  it("cleanContent drops empty fields so optional values are really absent", () => {
    expect(cleanContent({ name: "  ", phone: "028 3829 7943 ", offers: [] })).toEqual({ phone: "028 3829 7943" });
  });

  it("page complete: address + hours for everyone; schedule and booking for each sport class", () => {
    expect(pageMissing({}, { address: "3/38 Quốc Hương", hasHours: true, sport: false })).toEqual([]);
    expect(pageMissing({}, { address: "3/38 Quốc Hương", hasHours: false, sport: false })).toEqual(["hours"]);
    const cls = { offers: [{ kind: "trial" as const, title: "Buổi tập thử · Reformer" }], hours: week([["06:30", "20:30"]]) };
    expect(pageMissing(cls, { address: "x", hasHours: false, sport: true }).sort()).toEqual(["offer_booking", "offer_schedule"]);
    expect(pageMissing({ ...cls, booking_url: "https://b.example.com", offers: [{ ...cls.offers[0], schedule: "T3, T5 18:00" }] }, { address: "x", hasHours: false, sport: true })).toEqual([]);
    expect(pageMissing({ offers: [{ kind: "dish", title: "Phở" }] }, { address: "x", hasHours: true, sport: false })).toEqual([]);
  });

  it("detects changed fields and name/address changes (change-alert email)", () => {
    expect(changedFields({ phone: "1" }, { phone: "2", website: "https://a.example.com" }).sort()).toEqual(["phone", "website"]);
    expect(nameOrAddressChanged({ name: "A" }, { name: "A", phone: "1" })).toBe(false);
    expect(nameOrAddressChanged({ name: "A" }, { name: "B" })).toBe(true);
    expect(nameOrAddressChanged(null, { lat: 10.8, lon: 106.7 })).toBe(true);
  });

  it("maps database errors to stable codes", () => {
    expect(partnerErrorCode("partner_refused:page_incomplete:hours,address")).toEqual({ code: "page_incomplete", detail: "hours,address" });
    expect(partnerErrorCode("not_partner")).toEqual({ code: "not_partner" });
    expect(partnerErrorCode('new row violates row-level security policy for table "partner_drafts"')).toEqual({ code: "not_allowed" });
  });

  it("overlay: owner facts replace researched ones, offers stay separate, no overlay leaves the page untouched", () => {
    const m = { id: "x", type: "restaurant", name: "Old", address: "A", chips: [], mapsUrl: "", isSample: false, sources: [], offerings: [], management: "platform", phone: undefined } as unknown as BusinessProfileModel;
    expect(applyPartnerOverlay(m, null)).toBe(m);
    const o = applyPartnerOverlay(m, { publishedAt: "2026-12-05T07:00:00Z", content: { name: "New", phone: "028 1234 5678", offers: [{ kind: "dish", title: "Phở" }] } });
    expect(o.name).toBe("New");
    expect(o.phone).toBe("028 1234 5678");
    expect(o.offerings).toEqual([]);
    expect(o.partner).toMatchObject({ publishedAt: "2026-12-05", offers: [{ title: "Phở" }] });
  });
});

import { DEFAULT_OFFER, editorBusinessType } from "@/lib/partner/business-type";
import { BUSINESS_TYPE_DEFS } from "@/lib/business/profile";
describe("D106: the editor speaks the business type", () => {
  it("restaurant → Thực đơn + dish; nail salon → Dịch vụ & mẫu + service; Pilates → trial", () => {
    expect(editorBusinessType(["food"], "restaurant")).toBe("restaurant");
    expect(DEFAULT_OFFER.restaurant).toBe("dish");
    const nail = editorBusinessType(["beauty"], "nail salon");
    expect(nail).toBe("nail-salon");
    expect(BUSINESS_TYPE_DEFS[nail].label.vi).toBe("Tiệm nail");
    expect(BUSINESS_TYPE_DEFS[nail].offeringsTitle.vi).toBe("Dịch vụ & mẫu");
    expect(DEFAULT_OFFER[nail]).toBe("service");
    expect(editorBusinessType(["food", "sport"], "pilates studio")).toBe("pilates");
    expect(editorBusinessType([], "")).toBe("restaurant");
  });
});

import { priceText, pageMissing as pm, PartnerContentSchema as PCS } from "@/lib/partner/content";
describe("D107 nail services + D108 dish links", () => {
  it("price text per type", () => {
    expect(priceText({ price_vnd: 150000, price_type: "from" })).toBe("từ 150.000₫");
    expect(priceText({ price_vnd: 150000, price_max_vnd: 250000, price_type: "range" })).toBe("150.000–250.000₫");
    expect(priceText({ price_vnd: 10000, price_type: "per_nail" }, "en")).toBe("10.000₫ / nail");
    expect(priceText({ price_vnd: 65000, unit: "tô" })).toBe("65.000₫ / tô");
    expect(priceText({})).toBeNull();
  });
  it("schema: range must go up; catalogue id format; zalo forms", () => {
    expect(PCS.safeParse({ offers: [{ kind: "service", title: "Đắp gel", price_vnd: 300000, price_max_vnd: 200000, price_type: "range" }] }).success).toBe(false);
    expect(PCS.safeParse({ offers: [{ kind: "dish", title: "Phở bò tái", catalogue_id: "pho-sai-gon", variant: "Tái" }] }).success).toBe(true);
    expect(PCS.safeParse({ offers: [{ kind: "dish", title: "Phở", catalogue_id: "Pho Bo!" }] }).success).toBe(false);
    expect(PCS.safeParse({ zalo: "0901 234 567" }).success).toBe(true);
    expect(PCS.safeParse({ zalo: "https://zalo.me/0901234567" }).success).toBe(true);
    expect(PCS.safeParse({ zalo: "javascript:alert(1)" }).success).toBe(false);
  });
  it("nail page rule: a main service with a duration and a way to book", () => {
    const base = { address: "x", hasHours: true, sport: false, nail: true };
    expect(pm({}, base).sort()).toEqual(["booking_method", "service_duration"]);
    expect(pm({ offers: [{ kind: "service", title: "Đính đá", addon_of: "Sơn gel", duration_min: 10 }], walk_in: true }, base)).toEqual(["service_duration"]);
    expect(pm({ offers: [{ kind: "service", title: "Sơn gel tay", duration_min: 45 }], zalo: "0901 234 567" }, base)).toEqual([]);
    expect(pm({ offers: [{ kind: "service", title: "Sơn gel tay", duration_min: 45 }] }, { ...base, phone: "028 0000 0000" })).toEqual([]);
  });
});

describe("D184 Pilates studio content (mirrors migration 0030)", () => {
  const pilates = { address: "3/38 Quốc Hương", hasHours: true, sport: true, pilates: true };
  const book = { booking_url: "https://ufitu.example.com/book" };

  it("accepts studio facts, photos, videos and the new class fields; rejects bad slots, hosts and paths", () => {
    const ok = PartnerContentSchema.safeParse({
      studio: { languages: ["Tiếng Việt", "English"], equipment: ["Reformer", "Spine Corrector"], bring: "Tất chống trượt" },
      photos: ["ufitu-pilates-thao-dien-3-38-quoc-huong/0a1b2c3d4e5f.jpg"],
      videos: [{ url: "https://www.youtube.com/watch?v=abc", title: "Một buổi Reformer" }],
      offers: [{ kind: "trial", title: "Buổi tập thử", format: "Nhóm nhỏ", max_people: 6, duration_min: 50, slots: ["tue-18:00", "sat-09:00"], price_vnd: 350000 },
        { kind: "package", title: "Gói 10 buổi", sessions: 10, valid_months: 3, covers: "Reformer nhóm nhỏ", price_vnd: 4000000 }],
    });
    expect(ok.success).toBe(true);
    expect(PartnerContentSchema.safeParse({ offers: [{ kind: "class", title: "Mat", slots: ["monday-7"] }] }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ studio: { secret: ["x"] } }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ videos: [{ url: "https://evil.example.com/v" }] }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ photos: ["../etc/passwd"] }).success).toBe(false);
    expect(PartnerContentSchema.safeParse({ photos: Array.from({ length: 7 }, (_, i) => `a-b/0a1b2c3d4e${i}.jpg`) }).success).toBe(false);
  });

  it("a Pilates trial/class needs a format and a time; a package needs no schedule; pickleball keeps the old rule", () => {
    expect(offerMissing({ kind: "class", title: "Mat" }, book, pilates).sort()).toEqual(["offer_format", "offer_schedule"]);
    expect(offerMissing({ kind: "class", title: "1 kèm 1", format: "1 kèm 1", by_appointment: true }, book, pilates)).toEqual([]);
    expect(offerMissing({ kind: "trial", title: "Thử", format: "Nhóm nhỏ", slots: ["tue-18:00"] }, book, pilates)).toEqual([]);
    expect(offerMissing({ kind: "package", title: "Gói 10", sessions: 10 }, book, pilates)).toEqual([]);
    expect(offerMissing({ kind: "package", title: "Gói 10" }, {}, pilates)).toEqual(["offer_booking"]);
    const pickleball = { ...pilates, pilates: false };
    expect(offerMissing({ kind: "package", title: "10 giờ sân" }, book, pickleball)).toEqual(["offer_schedule"]);
    expect(pageMissing({ ...book, offers: [{ kind: "class", title: "Mat", slots: ["sat-08:00"] }] }, pilates)).toEqual(["offer_format"]);
    expect(hasSchedule({ kind: "class", title: "Old", schedule: "T3, T5 18:00" })).toBe(true);
  });

  it("D198: customers booking on K's counts as the booking method for a trial/class with weekly times", () => {
    const mat = { kind: "class" as const, title: "Mat", format: "Nhóm", slots: ["sat-08:00"] };
    expect(offerMissing({ ...mat, ks_booking: true }, {}, pilates)).toEqual([]);
    expect(offerMissing(mat, {}, pilates)).toEqual(["offer_booking"]);
    expect(offerMissing({ kind: "trial", title: "Thử", format: "Nhóm", ks_booking: true }, {}, pilates)).toContain("offer_booking");
    expect(offerMissing({ kind: "class", title: "1 kèm 1", format: "1 kèm 1", by_appointment: true, ks_booking: true }, {}, pilates)).toEqual(["offer_booking"]);
    expect(offerMissing({ kind: "package", title: "Gói 10", ks_booking: true }, {}, pilates)).toEqual(["offer_booking"]);
    expect(PartnerContentSchema.safeParse({ offers: [{ ...mat, ks_booking: "yes" }] }).success).toBe(false);
    expect(pageMissing({ offers: [{ ...mat, ks_booking: true }] }, pilates)).toEqual([]);
  });

  it("D201: a package needs no link once the page has a trial / class booked on K's", () => {
    const mat = { kind: "class" as const, title: "Mat", format: "Nhóm", slots: ["sat-08:00"] };
    const pack = { kind: "package" as const, title: "Gói 10", sessions: 10 };
    expect(offerMissing(pack, { offers: [{ ...mat, booking_url: "https://example.com" }, pack] }, pilates)).toEqual(["offer_booking"]);
    expect(offerMissing(pack, { offers: [{ ...mat, by_appointment: true, slots: undefined, ks_booking: true }, pack] }, pilates)).toEqual(["offer_booking"]);
    expect(offerMissing(pack, { offers: [{ ...mat, ks_booking: true }, pack] }, pilates)).toEqual([]);
    expect(pageMissing({ offers: [{ ...mat, ks_booking: true }, pack] }, pilates)).toEqual([]);
    expect(pageBooksOnKs({ offers: [pack] })).toBe(false);
  });

  it("cleanContent drops empty studio facts and empty slot lists", () => {
    expect(cleanContent({ studio: { languages: [], bring: " " }, offers: [{ kind: "class", title: "Mat", slots: [] }] })).toEqual({ offers: [{ kind: "class", title: "Mat" }] });
  });

  it("the public overlay carries studio facts, photos and videos", () => {
    const m = applyPartnerOverlay({ id: "x", name: "UFiTU", offerings: [] } as unknown as BusinessProfileModel,
      { publishedAt: "2026-12-02T10:00:00Z", content: { studio: { bring: "Tất" }, photos: ["x/0a1b2c3d4e5f.jpg"], videos: [{ url: "https://youtu.be/abc" }] } });
    expect(m.partner).toMatchObject({ studio: { bring: "Tất" }, photos: ["x/0a1b2c3d4e5f.jpg"], videos: [{ url: "https://youtu.be/abc" }] });
  });
});
