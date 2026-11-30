import { describe, expect, it } from "vitest";
import { changedFields, cleanContent, nameOrAddressChanged, pageMissing, partnerErrorCode, PartnerContentSchema } from "@/lib/partner/content";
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
