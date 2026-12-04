/**
 * D202 · booking e-mails, Vietnamese + English (pure; used by the Edge Function notify-email and tests/unit/email-templates.test.ts).
 * No Deno / Node APIs and no imports. Facts only from the booking row (rule 1: nothing invented); every value that a
 * person typed (names, class titles, studio messages) is HTML-escaped.
 */

export type EmailLocale = "vi" | "en";
export type EmailKind =
  | "studio-requested" | "studio-accepted" | "studio-cancelled" | "studio-paid" | "studio-instant" | "studio-auto-paid"
  | "customer-confirmed" | "customer-suggested" | "customer-declined" | "customer-awaiting-payment" | "customer-expired" | "customer-cancelled";

export interface EmailBooking {
  code: string; status?: string; offer_title: string; customer_name?: string | null;
  slot_start: string; slot_end?: string | null; suggested_start?: string | null; party_size?: number | null;
  amount_due_vnd?: number | null; pay_deadline?: string | null; studio_message?: string | null;
  establishment_id?: string | null; establishment_name?: string | null; establishment_address?: string | null;
}
export interface EmailInput { kind: string; locale?: string | null; booking: EmailBooking; siteUrl?: string | null }
export interface RenderedEmail { subject: string; text: string; html: string }

export const EMAIL_KINDS: EmailKind[] = ["studio-requested", "studio-accepted", "studio-cancelled", "studio-paid", "studio-instant", "studio-auto-paid",
  "customer-confirmed", "customer-suggested", "customer-declined", "customer-awaiting-payment", "customer-expired", "customer-cancelled"];

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}₫`;
function when(iso: string | null | undefined, locale: EmailLocale): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    timeZone: "Asia/Ho_Chi_Minh", weekday: "short", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(d);
}

type Copy = { subject: string; lead: string; action?: string };
type Facts = { name: string; place: string; code: string; cls: string; at: string; newAt: string; amount: string; deadline: string };

const COPY: Record<EmailLocale, Record<EmailKind, (f: Facts) => Copy>> = {
  vi: {
    "studio-requested": (f) => ({ subject: `Yêu cầu đặt chỗ mới ${f.code} · ${f.cls}`, lead: `${f.name} muốn đặt ${f.cls} lúc ${f.at}. Hãy xác nhận, đề xuất giờ khác hoặc từ chối trước khi hết hạn.`, action: "Trả lời yêu cầu" }),
    "studio-instant": (f) => ({ subject: `Đặt ngay ${f.code} · ${f.cls}`, lead: `${f.name} vừa đặt ngay ${f.cls} lúc ${f.at}.`, action: "Xem lượt đặt" }),
    "studio-accepted": (f) => ({ subject: `Khách đã nhận giờ mới ${f.code}`, lead: `${f.name} đã đồng ý giờ bạn đề xuất cho ${f.cls}: ${f.at}.`, action: "Xem lượt đặt" }),
    "studio-cancelled": (f) => ({ subject: `Khách đã hủy ${f.code}`, lead: `${f.name} đã hủy ${f.cls} lúc ${f.at}. Chỗ đã được trả lại.`, action: "Xem lượt đặt" }),
    "studio-paid": (f) => ({ subject: `Khách báo đã chuyển khoản ${f.code}`, lead: `${f.name} báo đã chuyển ${f.amount} cho ${f.cls} lúc ${f.at}. Kiểm tra app ngân hàng (đúng số tiền + nội dung ${f.code.replace("-", "")}) rồi bấm “Đã nhận tiền”.`, action: "Mở Chờ thanh toán" }),
    "studio-auto-paid": (f) => ({ subject: `Tiền đã về · ${f.code} tự xác nhận`, lead: `Đã nhận ${f.amount} (nội dung ${f.code.replace("-", "")}) vào tài khoản của bạn. Lượt đặt ${f.cls} lúc ${f.at} của ${f.name} đã được xác nhận tự động.`, action: "Xem lượt đặt" }),
    "customer-confirmed": (f) => ({ subject: `Đã xác nhận ${f.code} · ${f.place}`, lead: `Chỗ của bạn tại ${f.place} đã được xác nhận: ${f.cls}, ${f.at}.`, action: "Xem lượt đặt" }),
    "customer-suggested": (f) => ({ subject: `${f.place} đề xuất giờ khác · ${f.code}`, lead: `${f.place} không nhận được giờ ${f.at}, và đề xuất ${f.newAt} cho ${f.cls}. Hãy đồng ý hoặc từ chối.`, action: "Trả lời đề xuất" }),
    "customer-declined": (f) => ({ subject: `${f.place} chưa nhận lượt đặt ${f.code}`, lead: `Rất tiếc, ${f.place} không nhận được ${f.cls} lúc ${f.at}. Bạn chưa phải trả tiền.`, action: "Chọn giờ khác" }),
    "customer-awaiting-payment": (f) => ({ subject: `Thanh toán để giữ chỗ ${f.code}`, lead: `${f.place} đã nhận lời ${f.cls} lúc ${f.at}. Chuyển ${f.amount} qua VietQR (nội dung ${f.code.replace("-", "")}) trước ${f.deadline} để giữ chỗ. Tiền vào thẳng tài khoản của studio.`, action: "Thanh toán" }),
    "customer-expired": (f) => ({ subject: `Lượt đặt ${f.code} đã hết hạn`, lead: `Lượt đặt ${f.cls} lúc ${f.at} tại ${f.place} đã hết hạn và chỗ đã được trả lại. Nếu bạn đã chuyển khoản, hãy liên hệ studio.`, action: "Đặt lại" }),
    "customer-cancelled": (f) => ({ subject: `${f.place} đã hủy ${f.code}`, lead: `${f.place} đã hủy ${f.cls} lúc ${f.at}. Hoàn tiền (nếu có) do studio thực hiện theo quy định của studio.`, action: "Xem lượt đặt" }),
  },
  en: {
    "studio-requested": (f) => ({ subject: `New booking request ${f.code} · ${f.cls}`, lead: `${f.name} would like ${f.cls} at ${f.at}. Confirm, suggest another time or decline before it expires.`, action: "Answer the request" }),
    "studio-instant": (f) => ({ subject: `Booked now ${f.code} · ${f.cls}`, lead: `${f.name} just booked ${f.cls} at ${f.at}.`, action: "View booking" }),
    "studio-accepted": (f) => ({ subject: `Customer accepted the new time ${f.code}`, lead: `${f.name} accepted your suggested time for ${f.cls}: ${f.at}.`, action: "View booking" }),
    "studio-cancelled": (f) => ({ subject: `Customer cancelled ${f.code}`, lead: `${f.name} cancelled ${f.cls} at ${f.at}. The place is free again.`, action: "View booking" }),
    "studio-paid": (f) => ({ subject: `Customer says they paid ${f.code}`, lead: `${f.name} says they transferred ${f.amount} for ${f.cls} at ${f.at}. Check your bank app (amount + message ${f.code.replace("-", "")}), then tap “Received”.`, action: "Open Payment due" }),
    "studio-auto-paid": (f) => ({ subject: `Money received · ${f.code} confirmed automatically`, lead: `${f.amount} (message ${f.code.replace("-", "")}) reached your account. ${f.name}'s booking for ${f.cls} at ${f.at} is confirmed automatically.`, action: "View booking" }),
    "customer-confirmed": (f) => ({ subject: `Confirmed ${f.code} · ${f.place}`, lead: `Your place at ${f.place} is confirmed: ${f.cls}, ${f.at}.`, action: "View booking" }),
    "customer-suggested": (f) => ({ subject: `${f.place} suggested another time · ${f.code}`, lead: `${f.place} can't take ${f.at} and suggests ${f.newAt} for ${f.cls}. Please accept or decline.`, action: "Answer" }),
    "customer-declined": (f) => ({ subject: `${f.place} couldn't take booking ${f.code}`, lead: `Sorry — ${f.place} couldn't take ${f.cls} at ${f.at}. You haven't paid anything.`, action: "Pick another time" }),
    "customer-awaiting-payment": (f) => ({ subject: `Pay to keep your place ${f.code}`, lead: `${f.place} accepted ${f.cls} at ${f.at}. Transfer ${f.amount} by VietQR (message ${f.code.replace("-", "")}) before ${f.deadline} to keep the place. The money goes straight to the studio's account.`, action: "Pay now" }),
    "customer-expired": (f) => ({ subject: `Booking ${f.code} expired`, lead: `Your booking for ${f.cls} at ${f.at} at ${f.place} expired and the place was released. If you already transferred, please contact the studio.`, action: "Book again" }),
    "customer-cancelled": (f) => ({ subject: `${f.place} cancelled ${f.code}`, lead: `${f.place} cancelled ${f.cls} at ${f.at}. Any refund is made by the studio under its own policy.`, action: "View booking" }),
  },
};

const FOOT: Record<EmailLocale, string> = {
  vi: "Bạn nhận e-mail này vì có lượt đặt trên K’s Experience. Tắt e-mail thông báo trong Tài khoản → Hồ sơ.",
  en: "You get this e-mail because of a booking on K’s Experience. Turn booking e-mails off in Account → Profile.",
};

/** The e-mail for an outbox row, or null for an unknown kind. */
export function renderBookingEmail(input: EmailInput): RenderedEmail | null {
  const locale: EmailLocale = input.locale === "en" ? "en" : "vi";
  const kind = input.kind as EmailKind;
  const make = COPY[locale][kind];
  if (!make) return null;
  const b = input.booking;
  const facts: Facts = {
    name: (b.customer_name ?? "").trim() || (locale === "vi" ? "Khách" : "A customer"),
    place: (b.establishment_name ?? "").trim() || "studio",
    code: b.code, cls: b.offer_title, at: when(b.slot_start, locale), newAt: when(b.suggested_start, locale),
    amount: b.amount_due_vnd ? vnd(b.amount_due_vnd) : "", deadline: when(b.pay_deadline, locale),
  };
  const c = make(facts);
  const base = (input.siteUrl ?? "").replace(/\/+$/, "");
  const link = base ? (kind.startsWith("studio-") ? `${base}/partner/bookings/?id=${encodeURIComponent(b.establishment_id ?? "")}` : `${base}/bookings/`) : null;
  const msg = (b.studio_message ?? "").trim();
  const msgLabel = locale === "vi" ? "Lời nhắn của studio" : "Message from the studio";
  const lines = [c.lead];
  if (msg && !kind.startsWith("studio-")) lines.push(`${msgLabel}: ${msg}`);
  if (link && c.action) lines.push(`${c.action}: ${link}`);
  const text = [...lines, "", FOOT[locale]].join("\n");
  const html = `<!doctype html><html lang="${locale}"><body style="font-family:Arial,Helvetica,sans-serif;color:#1f2a24;line-height:1.5;max-width:560px;margin:0 auto;padding:16px">`
    + `<p style="font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#2f5d50;margin:0 0 8px">K’s Experience · ${escapeHtml(b.code)}</p>`
    + `<p style="font-size:16px;margin:0 0 12px">${escapeHtml(c.lead)}</p>`
    + (msg && !kind.startsWith("studio-") ? `<p style="margin:0 0 12px;padding:8px 12px;background:#f3f1ea;border-radius:8px"><strong>${msgLabel}:</strong> ${escapeHtml(msg)}</p>` : "")
    + (link && c.action ? `<p style="margin:16px 0"><a href="${escapeHtml(link)}" style="background:#2f5d50;color:#fff;padding:10px 16px;border-radius:999px;text-decoration:none">${escapeHtml(c.action)}</a></p>` : "")
    + `<p style="font-size:12px;color:#6b7280;margin-top:24px">${escapeHtml(FOOT[locale])}</p></body></html>`;
  return { subject: c.subject.replace(/[\r\n]+/g, " ").slice(0, 200), text, html };
}
