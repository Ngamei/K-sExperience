import { describe, expect, it } from "vitest";
import { accountHolder, amountDue, countdown, discountPct, offerPriceProblem, transferMessage } from "@/lib/booking/payment";
import { hcmcDate, weekOf } from "@/lib/booking/slots";
import { BANKS, bankByBin } from "@/lib/payments/banks";
import { parseEmv, vietQrPayload } from "@/lib/payments/vietqr";

describe("prepaid booking amounts (D199, same rule as booking_amount_due in 0038)", () => {
  it("full = price × people; at the studio = nothing up front", () => {
    expect(amountDue("full", 450000, 2)).toBe(900000);
    expect(amountDue("at_studio", 450000, 2)).toBeNull();
  });
  it("fixed deposit per person, never above the full price", () => {
    expect(amountDue("deposit", 450000, 2, { type: "amount", value: 100000 })).toBe(200000);
    expect(amountDue("deposit", 80000, 1, { type: "amount", value: 100000 })).toBe(80000);
  });
  it("% deposit rounds to the nearest 1.000₫, at least 1.000₫, at most the full price", () => {
    expect(amountDue("deposit", 450000, 1, { type: "percent", value: 30 })).toBe(135000);
    expect(amountDue("deposit", 333333, 1, { type: "percent", value: 30 })).toBe(100000);   // 99 999.9 → 100 000
    expect(amountDue("deposit", 351500, 1, { type: "percent", value: 10 })).toBe(35000);    // 35 150 → 35 000
    expect(amountDue("deposit", 355000, 1, { type: "percent", value: 10 })).toBe(36000);    // 35 500 → 36 000 (half up)
    expect(amountDue("deposit", 2000, 1, { type: "percent", value: 10 })).toBe(1000);       // floor of 1 000
    expect(amountDue("deposit", 500, 1, { type: "percent", value: 10 })).toBe(500);         // never above the price
    expect(amountDue("deposit", 450000, 1, { type: "percent", value: 100 })).toBe(450000);
    expect(amountDue("deposit", 450000, 1, { type: null, value: null })).toBeNull();
  });
});

describe("first-visit offer price (rule 1: real published price, really lower)", () => {
  it("shows the discount against the studio's own price", () => {
    expect(discountPct(35000, 350000)).toBe(90);
    expect(discountPct(299000, 450000)).toBe(34);
  });
  it("refuses a missing published price, an offer not below it, and a discount over the staff cap", () => {
    expect(offerPriceProblem(35000, undefined)).toBe("price_unpublished");
    expect(offerPriceProblem(35000, 0)).toBe("price_unpublished");
    expect(offerPriceProblem(350000, 350000)).toBe("offer_not_below_price");
    expect(offerPriceProblem(400000, 350000)).toBe("offer_not_below_price");
    expect(offerPriceProblem(500, 350000)).toBe("offer_not_below_price");
    expect(offerPriceProblem(35000, 350000)).toBeNull();          // no cap by default
    expect(offerPriceProblem(35000, 350000, 50)).toBe("discount_over_cap");
    expect(offerPriceProblem(175000, 350000, 50)).toBeNull();
  });
});

describe("VietQR to the studio's own account", () => {
  it("uses the booking code without the dash as the transfer message", () => {
    expect(transferMessage("KS-8F3K2")).toBe("KS8F3K2");
    const f = parseEmv(vietQrPayload({ bin: "970436", account: "0123456789", amount: 135000, note: transferMessage("KS-8F3K2") }));
    expect(f["54"]).toBe("135000");
    expect(f["62"]).toBe("0807KS8F3K2");
    expect(f["38"]).toContain("0006970436");
  });
  it("account names are upper-case ASCII as banks show them", () => {
    expect(accountHolder("Nguyễn Thị Hà")).toBe("NGUYEN THI HA");
    expect(accountHolder("  đặng   văn  Ổn ")).toBe("DANG VAN ON");
  });
  it("the NAPAS bank list has unique 6-digit BINs and finds Vietcombank", () => {
    expect(BANKS.every((b) => /^\d{6}$/.test(b.bin))).toBe(true);
    expect(new Set(BANKS.map((b) => b.bin)).size).toBe(BANKS.length);
    expect(bankByBin("970436")?.short).toBe("Vietcombank");
    expect(bankByBin("000000")).toBeUndefined();
  });
});

describe("helpers", () => {
  it("countdown to the payment deadline", () => {
    const now = new Date("2026-12-03T10:00:00Z");
    expect(countdown(new Date("2026-12-03T10:29:58Z"), now)).toBe("29:58");
    expect(countdown(new Date("2026-12-03T11:05:09Z"), now)).toBe("1:05:09");
    expect(countdown(new Date("2026-12-03T09:00:00Z"), now)).toBe("0:00");
  });
  it("first-visit places are counted per HCMC week (Monday)", () => {
    // Sunday 6 Dec 2026, 23:30 in HCMC is still the week of Monday 30 Nov; Monday 7 Dec 00:30 HCMC starts the next.
    expect(weekOf(new Date("2026-12-06T16:30:00Z"))).toBe("2026-11-30");
    expect(weekOf(new Date("2026-12-06T17:30:00Z"))).toBe("2026-12-07");
    expect(hcmcDate(new Date("2026-12-06T17:30:00Z"))).toBe("2026-12-07");
  });
});

describe("Book now places left (D197)", () => {
  it("the owner's places minus open bookings, at the slot's next bookable date", async () => {
    const { nextLeft, isWaitingForPayment, isOpenBooking } = await import("@/lib/booking/slots");
    const now = new Date("2026-12-03T05:00:00Z"); // Thu 3 Dec, 12:00 HCMC
    const next = new Date("2026-12-08T11:00:00Z"); // Tue 8 Dec, 18:00 HCMC
    expect(nextLeft("tue-18:00", 2, "k", [], now)).toEqual({ at: next, left: 2 });
    expect(nextLeft("tue-18:00", 2, "k", [{ offer_key: "k", slot_start: next.toISOString(), taken: 1 }, { offer_key: "x", slot_start: next.toISOString(), taken: 5 }], now)?.left).toBe(1);
    expect(nextLeft("tue-18:00", 1, "k", [{ offer_key: "k", slot_start: next.toISOString(), taken: 3 }], now)?.left).toBe(0); // never negative
    expect(nextLeft("bad", 2, "k", [], now)).toBeNull();
    expect(isWaitingForPayment("held") && isWaitingForPayment("awaiting_payment") && !isWaitingForPayment("confirmed")).toBe(true);
    expect(isOpenBooking("held")).toBe(true);
  });
});
