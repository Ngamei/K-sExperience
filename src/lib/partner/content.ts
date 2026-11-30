/**
 * Partner Portal (D99) — the content an owner publishes on top of a researched listing. Mirrors the database rules in
 * migration 0020 (partner_content_valid, partner_page_missing) so the editor can show problems before publishing.
 * The database stays the authority: the client check only explains, it never decides.
 */
import { z } from "zod";

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const range = z.tuple([time, time]).refine(([a, b]) => a < b, { message: "end_before_start" });
export const PartnerHoursSchema = z.object(Object.fromEntries(DAYS.map((d) => [d, z.array(range).max(4)])) as Record<Day, z.ZodArray<typeof range>>);
export type PartnerHours = z.infer<typeof PartnerHoursSchema>;

export const OFFER_KINDS = ["trial", "class", "package", "dish", "drink", "service", "other"] as const;
export const PartnerOfferSchema = z.object({
  kind: z.enum(OFFER_KINDS),
  title: z.string().trim().min(2).max(120),
  price_vnd: z.number().int().min(0).max(100_000_000).optional(),
  unit: z.string().max(30).optional(),
  schedule: z.string().max(300).optional(),
  booking_url: z.url().regex(/^https?:\/\//).max(500).optional(),
  note: z.string().max(300).optional(),
});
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
  offers: z.array(PartnerOfferSchema).max(50).optional(),
}).strict().refine((c) => (c.lat === undefined) === (c.lon === undefined), { message: "pin_needs_both", path: ["lat"] });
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
  if (out.offers) out.offers = (out.offers as PartnerOffer[]).map((o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")) as PartnerOffer);
  return out as PartnerContent;
}

export type MissingItem = "address" | "hours" | "offer_schedule" | "offer_booking";
export interface BaseListing { address?: string | null; hasHours: boolean; sport: boolean }

/** Page complete for this business type (Flow 2 step 7 / Flow 4 step 6). Same rule as partner_page_missing(). */
export function pageMissing(c: PartnerContent, base: BaseListing): MissingItem[] {
  const missing = new Set<MissingItem>();
  if (!(c.address?.trim() || base.address?.trim())) missing.add("address");
  const hours = c.hours ? DAYS.some((d) => (c.hours![d] ?? []).length > 0) : base.hasHours;
  if (!hours) missing.add("hours");
  if (base.sport) {
    for (const o of c.offers ?? []) {
      if (!["trial", "class", "package"].includes(o.kind)) continue;
      if (!o.schedule?.trim()) missing.add("offer_schedule");
      if (!(o.booking_url?.trim() || c.booking_url?.trim())) missing.add("offer_booking");
    }
  }
  return [...missing];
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
