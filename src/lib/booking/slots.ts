/**
 * D189 · booking date helpers. Studios publish weekly class times ("tue-18:00", D184); a customer books one dated
 * occurrence in the coming 2 weeks. Times are HCMC local (UTC+7, no daylight saving), whatever the device's zone.
 * The database re-checks everything (migration 0035: class time, cutoff, 15-day horizon, capacity).
 */
import { DAYS, SLOT_RE, type Day } from "@/lib/partner/content";

export const HCMC_OFFSET_MS = 7 * 60 * 60 * 1000;
export const BOOKING_HORIZON_DAYS = 14;
const DAY_OF_WEEK: Record<Day, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
const HOUR = 60 * 60 * 1000;

/** HCMC wall-clock fields of an instant. */
export function hcmc(d: Date) {
  const x = new Date(d.getTime() + HCMC_OFFSET_MS);
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), dow: x.getUTCDay(), hh: x.getUTCHours(), mm: x.getUTCMinutes() };
}

/** The weekly slot ("tue-18:00") an instant falls on, in HCMC time. */
export function slotOf(at: Date): string {
  const t = hcmc(at);
  const day = DAYS.find((k) => DAY_OF_WEEK[k] === t.dow)!;
  return `${day}-${String(t.hh).padStart(2, "0")}:${String(t.mm).padStart(2, "0")}`;
}

/**
 * Dated occurrences of a weekly slot from `now` for `days` days, skipping those inside the studio's cutoff
 * (no booking later than `cutoffHours` before the class).
 */
export function upcomingOccurrences(slot: string, now: Date = new Date(), days = BOOKING_HORIZON_DAYS, cutoffHours = 0): Date[] {
  if (!SLOT_RE.test(slot)) return [];
  const [day, time] = [slot.slice(0, 3) as Day, slot.slice(4)];
  const [hh, mm] = time.split(":").map(Number);
  const t = hcmc(now);
  const out: Date[] = [];
  for (let i = 0; i <= days; i++) {
    const startUtc = Date.UTC(t.y, t.m - 1, t.d + i, hh, mm) - HCMC_OFFSET_MS;
    const at = new Date(startUtc);
    if (hcmc(at).dow !== DAY_OF_WEEK[day]) continue;
    if (startUtc <= now.getTime() + cutoffHours * HOUR) continue;
    if (startUtc > now.getTime() + days * 24 * HOUR) continue;
    out.push(at);
  }
  return out;
}

/** Every dated occurrence of all of an offer's weekly slots in the window, earliest first. */
export function offerOccurrences(slots: string[], now: Date = new Date(), days = BOOKING_HORIZON_DAYS, cutoffHours = 0): Date[] {
  return slots.flatMap((s) => upcomingOccurrences(s, now, days, cutoffHours)).sort((a, b) => a.getTime() - b.getTime());
}

export interface Taken { offer_key: string; slot_start: string; taken: number }
/** Places already held at one class time (requested + confirmed + pending suggestions), from booking_offer_settings. */
export function takenAt(taken: Taken[], offerKey: string, at: Date): number {
  return taken.filter((t) => t.offer_key === offerKey && new Date(t.slot_start).getTime() === at.getTime()).reduce((n, t) => n + t.taken, 0);
}

/** B2 "Suggest another time": the next class times with room for this party, other than the requested one. */
export function nextFreeTimes(opts: { slots: string[]; spots: number; party: number; offerKey: string; taken: Taken[]; except?: Date; now?: Date; cutoffHours?: number; limit?: number }): { at: Date; left: number }[] {
  const { slots, spots, party, offerKey, taken, except, now = new Date(), cutoffHours = 0, limit = 3 } = opts;
  return offerOccurrences(slots, now, BOOKING_HORIZON_DAYS, cutoffHours)
    .filter((at) => !except || at.getTime() !== except.getTime())
    .map((at) => ({ at, left: spots - takenAt(taken, offerKey, at) }))
    .filter((x) => x.left >= party)
    .slice(0, limit);
}

const VI_DAY = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const EN_DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EN_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const hm = (t: { hh: number; mm: number }) => `${String(t.hh).padStart(2, "0")}:${String(t.mm).padStart(2, "0")}`;

/** "T3, 9/12" · "Tue 9 Dec" (HCMC date). */
export function dateLabel(at: Date, locale: "vi" | "en"): string {
  const t = hcmc(at);
  return locale === "vi" ? `${VI_DAY[t.dow]}, ${t.d}/${t.m}` : `${EN_DAY[t.dow]} ${t.d} ${EN_MONTH[t.m - 1]}`;
}
/** "18:00" (HCMC time). */
export const timeLabel = (at: Date) => hm(hcmc(at));
/** "T3, 9/12 · 18:00–18:50" · "Tue 9 Dec · 18:00–18:50". */
export function whenLabel(start: Date, end: Date | null, locale: "vi" | "en"): string {
  return `${dateLabel(start, locale)} · ${timeLabel(start)}${end ? `–${timeLabel(end)}` : ""}`;
}

/** Free cancellation ends this many hours before the class. */
export const freeCancelUntil = (start: Date, hours: number) => new Date(start.getTime() - hours * HOUR);

// ------------------------------------------------------------ add to calendar (.ics, built in the browser)
const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
export function bookingIcs(b: { code: string; offer_title: string; establishment_name: string; establishment_address?: string | null; slot_start: string; slot_end: string; note?: string | null }, now: Date = new Date()): string {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//K's Experience//Bookings//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.code}@ks-experience`,
    `DTSTAMP:${icsDate(now)}`,
    `DTSTART:${icsDate(new Date(b.slot_start))}`,
    `DTEND:${icsDate(new Date(b.slot_end))}`,
    `SUMMARY:${icsText(`${b.offer_title} · ${b.establishment_name}`)}`,
    ...(b.establishment_address ? [`LOCATION:${icsText(b.establishment_address)}`] : []),
    `DESCRIPTION:${icsText(`${b.code}${b.note ? ` · ${b.note}` : ""}`)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

// ------------------------------------------------------------ statuses
export const BOOKING_STATUSES = ["requested", "suggested", "held", "awaiting_payment", "confirmed", "declined", "expired", "cancelled_by_customer", "cancelled_by_studio", "attended", "no_show"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];
/** Still holding a place (or waiting for an answer). */
export const isOpenBooking = (s: BookingStatus) => s === "requested" || s === "suggested" || s === "held" || s === "awaiting_payment" || s === "confirmed";
/** D197 · waiting for the customer's transfer: a Book now hold, or an accepted request. */
export const isWaitingForPayment = (s: BookingStatus) => s === "held" || s === "awaiting_payment";

/** D197 · places left at the next bookable date of a weekly slot (owner's places minus open bookings), or null. */
export function nextLeft(slot: string, spots: number, offerKey: string, taken: Taken[], now: Date = new Date(), cutoffHours = 0): { at: Date; left: number } | null {
  const at = upcomingOccurrences(slot, now, BOOKING_HORIZON_DAYS, cutoffHours)[0];
  return at ? { at, left: Math.max(0, spots - takenAt(taken, offerKey, at)) } : null;
}

/** D199 · Monday (HCMC date, "2026-12-07") of the week a class falls in: first-visit spots are counted per week. */
export function weekOf(at: Date): string {
  const t = hcmc(at);
  const back = (t.dow + 6) % 7;
  const d = new Date(Date.UTC(t.y, t.m - 1, t.d - back));
  return d.toISOString().slice(0, 10);
}
/** HCMC calendar date of an instant ("2026-12-09"). */
export const hcmcDate = (at: Date) => { const t = hcmc(at); return `${t.y}-${String(t.m).padStart(2, "0")}-${String(t.d).padStart(2, "0")}`; };

/** A `<input type="datetime-local">` value ("2026-12-09T18:00") read as HCMC wall-clock time. */
export function fromHcmcLocal(value: string): Date | null {
  const m = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - HCMC_OFFSET_MS);
}
/** Same HCMC calendar day. */
export const sameHcmcDay = (a: Date, b: Date) => { const x = hcmc(a), y = hcmc(b); return x.y === y.y && x.m === y.m && x.d === y.d; };
