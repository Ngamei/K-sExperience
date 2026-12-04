/**
 * Partner Portal (D99) — the content an owner publishes on top of a researched listing. Mirrors the database rules in
 * migration 0020 (partner_content_valid, partner_page_missing) so the editor can show problems before publishing.
 * The database stays the authority: the client check only explains, it never decides.
 */
import { z } from "zod";
import { QA_A_MAX, QA_KEY_RE, QA_MAX, QA_Q_MAX, QA_Q_MIN, qaProblems } from "./qa";

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const range = z.tuple([time, time]).refine(([a, b]) => a < b, { message: "end_before_start" });
export const PartnerHoursSchema = z.object(Object.fromEntries(DAYS.map((d) => [d, z.array(range).max(4)])) as Record<Day, z.ZodArray<typeof range>>);
export type PartnerHours = z.infer<typeof PartnerHoursSchema>;

export const OFFER_KINDS = ["trial", "class", "package", "dish", "drink", "service", "other"] as const;
export const PRICE_TYPES = ["fixed", "from", "range", "per_nail"] as const;
/** D184 · Pilates studios: format presets, equipment presets, studio-fact presets (owners can add their own: "Khác"). */
export const PILATES_FORMATS = ["Nhóm nhỏ", "1 kèm 1", "Nhóm"] as const;
export const PILATES_EQUIPMENT = ["Reformer", "Mat", "Cadillac / Tower", "Chair", "Barrel"] as const;
export const STUDIO_FACT_OPTIONS = {
  languages: ["Tiếng Việt", "English", "한국어", "日本語", "中文"],
  equipment: PILATES_EQUIPMENT as readonly string[],
  audience: ["Người mới", "Bà bầu / sau sinh", "Có huấn luyện viên nam"],
  amenities: ["Phòng tắm", "Tủ đồ", "Chỗ để xe máy", "Đậu ô tô", "Nước uống"],
} as const;
export type StudioFactList = keyof typeof STUDIO_FACT_OPTIONS;
/** A weekly class time: day + start, e.g. "tue-18:00". */
export const SLOT_RE = /^(mon|tue|wed|thu|fri|sat|sun)-([01]\d|2[0-3]):[0-5]\d$/;
/** Partner photos live in the public `partner-media` bucket under the branch's own folder. */
export const PHOTO_PATH_RE = /^[a-z0-9][a-z0-9-]{1,119}\/[a-z0-9-]{8,64}\.(jpg|png|webp)$/;
/** Video links: the studio's own posts on YouTube, TikTok, Facebook or Instagram (no uploads). */
export const VIDEO_URL_RE = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|tiktok\.com|vt\.tiktok\.com|facebook\.com|fb\.watch|instagram\.com)\/\S+$/;
/** D107: default service groups for a nail salon menu (owners can type their own). */
export const NAIL_GROUPS = ["Tay", "Chân", "Đắp & nối móng", "Vẽ móng", "Combo"] as const;
export const PartnerOfferSchema = z.object({
  kind: z.enum(OFFER_KINDS),
  title: z.string().trim().min(2).max(120),
  price_vnd: z.number().int().min(0).max(100_000_000).optional(),
  unit: z.string().max(30).optional(),
  schedule: z.string().max(300).optional(),
  booking_url: z.url().regex(/^https?:\/\//).max(500).optional(),
  note: z.string().max(300).optional(),
  // D108 · restaurants: link to K's dish catalogue (dishes.id) + the shop's variant (Tái, Chín…)
  catalogue_id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,119}$/).optional(),
  variant: z.string().max(60).optional(),
  // D107 · nail salons (any service business): group, duration, price type, add-ons
  group: z.string().max(40).optional(),
  duration_min: z.number().int().min(5).max(600).optional(),
  price_type: z.enum(PRICE_TYPES).optional(),
  price_max_vnd: z.number().int().min(0).max(100_000_000).optional(),
  addon_of: z.string().max(120).optional(),
  // D184 · Pilates: format (+ max people), equipment, weekly times or by appointment, package sessions/validity, photo
  format: z.string().trim().min(1).max(40).optional(),
  max_people: z.number().int().min(1).max(100).optional(),
  equipment: z.string().trim().min(1).max(40).optional(),
  slots: z.array(z.string().regex(SLOT_RE)).max(50).optional(),
  by_appointment: z.boolean().optional(),
  // D198 · "customers book on K's" (D189 booking requests): with weekly times it counts as the booking method
  ks_booking: z.boolean().optional(),
  sessions: z.number().int().min(0).max(200).optional(),
  valid_months: z.number().int().min(1).max(24).optional(),
  covers: z.string().max(120).optional(),
  photo: z.string().regex(PHOTO_PATH_RE).optional(),
}).refine((o) => o.price_max_vnd === undefined || (o.price_vnd !== undefined && o.price_max_vnd > o.price_vnd), { message: "range_goes_up", path: ["price_max_vnd"] });
export type PartnerOffer = z.infer<typeof PartnerOfferSchema>;

export const PartnerContentSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  address: z.string().trim().min(5).max(300).optional(),
  lat: z.number().min(-90).max(90).optional(),
  lon: z.number().min(-180).max(180).optional(),
  phone: z.string().regex(/^\+?[0-9 .-]{8,20}$/).optional(),
  website: z.url().regex(/^https?:\/\//).max(500).optional(),
  booking_url: z.url().regex(/^https?:\/\//).max(500).optional(),
  description: z.string().max(2000).optional(),
  hours: PartnerHoursSchema.optional(),
  offers: z.array(PartnerOfferSchema).max(80).optional(),
  // D107 · how to book: walk-in, and a Zalo number or zalo.me link (phone and booking_url above count too)
  walk_in: z.boolean().optional(),
  zalo: z.string().regex(/^(\+?[0-9 .-]{8,20}|https:\/\/(zalo\.me|oa\.zalo\.me)\/\S+)$/).max(200).optional(),
  // D184 · studio facts (Pilates), photos (up to 6, the first is the banner) and video links (up to 6)
  studio: z.object({
    languages: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    equipment: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    audience: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    amenities: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
    bring: z.string().trim().min(1).max(200).optional(),
  }).strict().optional(),
  photos: z.array(z.string().regex(PHOTO_PATH_RE)).max(6).optional(),
  videos: z.array(z.object({ url: z.string().max(500).regex(VIDEO_URL_RE), title: z.string().trim().min(1).max(80).optional() }).strict()).max(6).optional(),
  // D191 · Q&A: suggested questions (key) or the owner's own (q), answered in a (optional while drafting)
  qa: z.array(z.object({
    key: z.string().regex(QA_KEY_RE).optional(),
    q: z.string().trim().min(QA_Q_MIN).max(QA_Q_MAX).optional(),
    a: z.string().trim().min(1).max(QA_A_MAX).optional(),
  }).strict()).max(QA_MAX).optional(),
}).strict().refine((c) => (c.lat === undefined) === (c.lon === undefined), { message: "pin_needs_both", path: ["lat"] })
  .refine((c) => qaProblems(c.qa).length === 0, { message: "qa_rules", path: ["qa"] });
export type PartnerContent = z.infer<typeof PartnerContentSchema>;

/** Remove empty strings / empty arrays so optional fields are really absent (the database rejects "" for most). */
export function cleanContent(c: PartnerContent): PartnerContent {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(c)) {
    if (v === undefined || v === null) continue;
    if (typeof v === "string" && v.trim() === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = typeof v === "string" ? v.trim() : v;
  }
  if (out.offers) out.offers = (out.offers as PartnerOffer[]).map((o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0))) as PartnerOffer);
  if (out.studio) {
    const st = Object.fromEntries(Object.entries(out.studio as Record<string, unknown>).filter(([, v]) => v !== undefined && !(typeof v === "string" && !v.trim()) && !(Array.isArray(v) && v.length === 0)));
    if (Object.keys(st).length) out.studio = st; else delete out.studio;
  }
  // D191: a blank answer means "not answered yet" (the field is dropped, the picked question stays in the draft).
  if (out.qa) out.qa = (out.qa as NonNullable<PartnerContent["qa"]>).map((x) => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined && !(typeof v === "string" && !v.trim())).map(([k, v]) => [k, (v as string).trim()])));
  return out as PartnerContent;
}

export type MissingItem = "address" | "hours" | "offer_schedule" | "offer_booking" | "offer_format" | "service_duration" | "booking_method" | "unknown_dish";
export interface BaseListing { address?: string | null; hasHours: boolean; sport: boolean; nail?: boolean; pilates?: boolean; phone?: string | null }

/** D184: a class has a time when it has weekly slots, is by appointment, or (older pages) a schedule text. */
export const hasSchedule = (o: PartnerOffer) => Boolean(o.slots?.length || o.by_appointment || o.schedule?.trim());

/** D198: a trial / class with weekly times whose customers book on K's (no outside link needed). */
export const booksOnKs = (o: PartnerOffer) => Boolean((o.kind === "trial" || o.kind === "class") && o.ks_booking && !o.by_appointment && o.slots?.length);
/** D204 package rule: a page where at least one trial / class is booked on K's sells its packages at the studio — no link needed. */
export const pageBooksOnKs = (c: Pick<PartnerContent, "offers">) => (c.offers ?? []).some(booksOnKs);

/** D184: what is still missing on one Pilates trial / class / package (shown on that row in the editor). */
export function offerMissing(o: PartnerOffer, c: PartnerContent, base: BaseListing): MissingItem[] {
  const out: MissingItem[] = [];
  if (!["trial", "class", "package"].includes(o.kind)) return out;
  if (base.pilates && o.kind !== "package" && !o.format?.trim()) out.push("offer_format");
  if (o.kind !== "package" || !base.pilates) { if (!hasSchedule(o)) out.push("offer_schedule"); }
  if (!(o.booking_url?.trim() || c.booking_url?.trim() || booksOnKs(o) || (o.kind === "package" && pageBooksOnKs(c)))) out.push("offer_booking");
  return out;
}

/** Page complete for this business type (Flow 2 step 7 / Flow 4 step 6). Same rule as partner_page_missing(). */
export function pageMissing(c: PartnerContent, base: BaseListing): MissingItem[] {
  const missing = new Set<MissingItem>();
  if (!(c.address?.trim() || base.address?.trim())) missing.add("address");
  const hours = c.hours ? DAYS.some((d) => (c.hours![d] ?? []).length > 0) : base.hasHours;
  if (!hours) missing.add("hours");
  if (base.sport) {
    for (const o of c.offers ?? []) for (const m of offerMissing(o, c, base)) missing.add(m);
  }
  if (base.nail) {
    if (!(c.offers ?? []).some((o) => o.kind === "service" && !o.addon_of && o.duration_min !== undefined)) missing.add("service_duration");
    if (!(c.walk_in || c.phone?.trim() || base.phone?.trim() || c.zalo?.trim() || c.booking_url?.trim())) missing.add("booking_method");
  }
  return [...missing];
}

/** D107: how a service price reads on the page — "150.000₫", "từ 150.000₫", "150.000–250.000₫", "10.000₫ / ngón". */
export function priceText(o: Pick<PartnerOffer, "price_vnd" | "price_max_vnd" | "price_type" | "unit">, locale: "vi" | "en" = "vi"): string | null {
  if (o.price_vnd === undefined) return null;
  const v = (n: number) => n.toLocaleString("vi-VN");
  if (o.price_type === "range" && o.price_max_vnd !== undefined) return `${v(o.price_vnd)}–${v(o.price_max_vnd)}₫`;
  if (o.price_type === "from") return `${locale === "vi" ? "từ" : "from"} ${v(o.price_vnd)}₫`;
  if (o.price_type === "per_nail") return `${v(o.price_vnd)}₫ / ${locale === "vi" ? "ngón" : "nail"}`;
  return `${v(o.price_vnd)}₫${o.unit ? ` / ${o.unit}` : ""}`;
}

/** Fields that differ between the published version and the draft (preview "changed fields highlighted"). */
export function changedFields(before: PartnerContent | null, after: PartnerContent): (keyof PartnerContent)[] {
  const keys = new Set<keyof PartnerContent>([...Object.keys(before ?? {}), ...Object.keys(after)] as (keyof PartnerContent)[]);
  return [...keys].filter((k) => JSON.stringify((before ?? {})[k] ?? null) !== JSON.stringify(after[k] ?? null));
}

/** Name, address or pin changed → every partner on the branch is emailed (Flow 4 steps 11–12). */
export const nameOrAddressChanged = (before: PartnerContent | null, after: PartnerContent) =>
  changedFields(before, after).some((k) => k === "name" || k === "address" || k === "lat" || k === "lon");

/** Database error → stable code the UI translates. `partner_refused:<code>[:detail]`, `not_partner`, `not_staff`… */
export function partnerErrorCode(message: string | undefined): { code: string; detail?: string } {
  const m = message ?? "";
  const refused = m.match(/partner_refused:([a-z_]+)(?::([a-z_,]+))?/);
  if (refused) return { code: refused[1], detail: refused[2] };
  for (const c of ["not_partner", "not_owner", "not_staff", "not_authenticated"]) if (m.includes(c)) return { code: c };
  if (/row-level security|permission denied/i.test(m)) return { code: "not_allowed" };
  if (/check constraint|violates check/i.test(m)) return { code: "invalid_content" };
  return { code: "unknown" };
}
