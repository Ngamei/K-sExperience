/** D205 · booking e-mail templates (supabase/functions/_shared/email-templates.ts, used by the notify-email Edge Function). */
import { describe, expect, it } from "vitest";
import { EMAIL_KINDS, escapeHtml, renderBookingEmail, type EmailBooking } from "../../supabase/functions/_shared/email-templates";

const booking: EmailBooking = {
  code: "KS-8F3K2", offer_title: "Reformer nhóm nhỏ", customer_name: "Minh Anh", slot_start: "2026-12-10T11:00:00Z", slot_end: "2026-12-10T11:50:00Z",
  suggested_start: "2026-12-11T11:00:00Z", party_size: 1, amount_due_vnd: 450000, pay_deadline: "2026-12-04T10:30:00Z",
  studio_message: null, establishment_id: "sample-pilates-studio", establishment_name: "Ufitu Pilates",
};

describe("renderBookingEmail", () => {
  it("has a Vietnamese and an English e-mail for every outbox kind", () => {
    for (const kind of EMAIL_KINDS) for (const locale of ["vi", "en"]) {
      const m = renderBookingEmail({ kind, locale, booking, siteUrl: "https://example.test" });
      expect(m, `${kind}/${locale}`).not.toBeNull();
      expect(m!.subject).toContain("KS-8F3K2");
      expect(m!.html).toContain("KS-8F3K2");
      expect(m!.text.length).toBeGreaterThan(20);
    }
  });
  it("defaults to Vietnamese and shows HCMC time", () => {
    const m = renderBookingEmail({ kind: "customer-confirmed", locale: null, booking })!;
    expect(m.subject).toBe("Đã xác nhận KS-8F3K2 · Ufitu Pilates");
    expect(m.text).toContain("18:00");   // 11:00Z = 18:00 in Ho Chi Minh City
  });
  it("tells the customer what to pay, to whom and with which message", () => {
    const m = renderBookingEmail({ kind: "customer-awaiting-payment", locale: "en", booking, siteUrl: "https://example.test/" })!;
    expect(m.text).toContain("450.000₫");
    expect(m.text).toContain("message KS8F3K2");
    expect(m.text).toContain("https://example.test/bookings/");
  });
  it("links the studio to its own bookings page", () => {
    const m = renderBookingEmail({ kind: "studio-auto-paid", locale: "vi", booking, siteUrl: "https://example.test" })!;
    expect(m.subject).toBe("Tiền đã về · KS-8F3K2 tự xác nhận");
    expect(m.html).toContain("https://example.test/partner/bookings/?id=sample-pilates-studio");
  });
  it("escapes what people typed and keeps subjects on one line", () => {
    const m = renderBookingEmail({ kind: "customer-declined", locale: "en", booking: { ...booking, establishment_name: "<b>X</b>", studio_message: "Full <script>", offer_title: "A\r\nBcc: x@y" } })!;
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;b&gt;X&lt;/b&gt;");
    expect(m.text).toContain("Message from the studio: Full <script>");
    expect(m.subject).not.toMatch(/[\r\n]/);
  });
  it("has no link without a site URL and nothing for an unknown kind", () => {
    expect(renderBookingEmail({ kind: "customer-confirmed", locale: "en", booking })!.html).not.toContain("<a ");
    expect(renderBookingEmail({ kind: "studio-unknown", locale: "en", booking })).toBeNull();
    expect(escapeHtml(`"'&`)).toBe("&quot;&#39;&amp;");
  });
});
