/**
 * D202 · SePay webhook parsing for supabase/functions/payment-webhook (pure module, shared with the Edge Function).
 * DOC SAMPLE: the payload below is copied verbatim from SePay's own GitHub (github.com/sepayvn/laravel-sepay, README
 * "Kiểm tra với Postman", checked 04/12/2026); docs.sepay.vn / developer.sepay.vn list the same fields. Variants below it
 * are derived from that sample and labelled as such.
 */
import { describe, expect, it } from "vitest";
import { bookingCodeIn, parseSepay, SEPAY_OK, sepayKey } from "../../supabase/functions/_shared/sepay";

// DOC SAMPLE (verbatim, sepayvn/laravel-sepay README)
const DOC_SAMPLE = {
  gateway: "MBBank",
  transactionDate: "2024-05-25 21:11:02",
  accountNumber: "0359123456",
  subAccount: null,
  code: null,
  content: "Thanh toan QR SE123456",
  transferType: "out",
  description: "Thanh toan QR SE123456",
  transferAmount: 1700000,
  referenceCode: "FT123456789",
  accumulated: 0,
  id: 123456,
};

describe("sepayKey (API Key auth header)", () => {
  it("reads 'Apikey <key>' (docs) and 'Bearer Apikey <key>' (SePay's README sample)", () => {
    expect(sepayKey("Apikey ks0123abcd")).toBe("ks0123abcd");
    expect(sepayKey("apikey   ks0123abcd ")).toBe("ks0123abcd");
    expect(sepayKey("Bearer Apikey đây_là_khóa_bí_mật")).toBe("đây_là_khóa_bí_mật");
  });
  it("refuses anything else", () => {
    for (const h of [null, undefined, "", "Bearer eyJhbGciOi", "Apikey", "Apikey a b", "Basic dXNlcjpwYXNz"]) expect(sepayKey(h)).toBeNull();
  });
});

describe("bookingCodeIn", () => {
  it("finds the K's booking code without or with the dash, any case, inside bank text", () => {
    expect(bookingCodeIn("KS8F3K2")).toBe("KS8F3K2");
    expect(bookingCodeIn("MBVCB.1234.ks8f3k2.CT tu 0123")).toBe("KS8F3K2");
    expect(bookingCodeIn("Chuyen tien KS-8F3K2 lop pilates")).toBe("KS8F3K2");
    expect(bookingCodeIn(null, "", "ND: KS8F3K2-0987")).toBe("KS8F3K2");
  });
  it("never reads a code out of a longer word or with letters booking codes never use", () => {
    expect(bookingCodeIn("THANKS8F3K2")).toBeNull();
    expect(bookingCodeIn("KS8F3K2X")).toBeNull();
    expect(bookingCodeIn("KS8F3I2")).toBeNull();   // I / O / 0 / 1 are not in booking_new_code()'s alphabet
    expect(bookingCodeIn("Thanh toan QR SE123456")).toBeNull();
  });
  it("prefers SePay's own `code` field, then content, then description", () => {
    expect(bookingCodeIn("KSAAAAA", "KSBBBBB")).toBe("KSAAAAA");
  });
});

describe("parseSepay", () => {
  it("parses the doc sample (money out: the Edge Function ignores it)", () => {
    const r = parseSepay(DOC_SAMPLE);
    expect(r).toEqual({ ok: true, transfer: { ref: "123456", amount: 1700000, account: "0359123456", code: null, direction: "out" } });
  });
  it("parses an incoming transfer for a booking (derived from the doc sample)", () => {
    const r = parseSepay({ ...DOC_SAMPLE, transferType: "in", transferAmount: 450000, content: "NGUYEN VAN B chuyen tien KS8F3K2", description: "BankAPINotify NGUYEN VAN B chuyen tien KS8F3K2", id: 92704 });
    expect(r).toEqual({ ok: true, transfer: { ref: "92704", amount: 450000, account: "0359123456", code: "KS8F3K2", direction: "in" } });
  });
  it("uses SePay's detected payment code when the studio configured the KS prefix (derived)", () => {
    const r = parseSepay({ ...DOC_SAMPLE, transferType: "in", code: "KS8F3K2", content: "chuyen khoan" });
    expect(r.ok && r.transfer.code).toBe("KS8F3K2");
  });
  it("refuses payloads it cannot trust", () => {
    expect(parseSepay(null)).toEqual({ ok: false, error: "not_json_object" });
    expect(parseSepay([DOC_SAMPLE])).toEqual({ ok: false, error: "not_json_object" });
    expect(parseSepay({ ...DOC_SAMPLE, id: undefined })).toEqual({ ok: false, error: "missing_id" });
    expect(parseSepay({ ...DOC_SAMPLE, transferAmount: 1.5 })).toEqual({ ok: false, error: "bad_amount" });
    expect(parseSepay({ ...DOC_SAMPLE, transferAmount: -1 })).toEqual({ ok: false, error: "bad_amount" });
    expect(parseSepay({ ...DOC_SAMPLE, transferType: "IN" })).toEqual({ ok: false, error: "bad_direction" });
  });
  it("answers SePay with {success: true} so it stops retrying", () => {
    expect(SEPAY_OK).toEqual({ success: true });
  });
});
