"use client";
/**
 * D189 · booking requests (migration 0035). Every change is a SECURITY DEFINER RPC with an explicit transition check;
 * the database decides (class time, cutoff, capacity, sample rule). The client only explains.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingStatus, Taken } from "./slots";
import type { DepositType, PaymentMode } from "./payment";
export type { DepositType, PaymentMode } from "./payment";

export class BookingError extends Error {}
const fail = (e: { message: string } | null) => { if (e) throw new BookingError(e.message); };

export type BookingMode = "off" | "request" | "instant";
export interface OfferBooking {
  offer_key: string; title: string; kind: "trial" | "class"; max_people: number | null; has_times: boolean;
  mode: BookingMode; spots: number; free_cancel_hours: number; reply_hours: 2 | 12 | 24; cutoff_hours: number; payment_mode: PaymentMode;
  /** D199 */ price_vnd: number | null; deposit_type: DepositType | null; deposit_value: number | null; pay_window_min: number;
  /** D197 Book now: minutes a place is held while the customer pays */ hold_min: number;
}
/** D199 · the business's first-visit offer when it can be booked now (always prepaid, one per customer). */
export interface FirstVisitOffer {
  offer_key: string; title: string; price_vnd: number; published_price_vnd: number; unit: string | null; discount_pct: number;
  spots_per_week: number; starts_on: string; ends_on: string; used: { week: string; n: number }[]; mine_used: boolean;
}
/** request_booking result: a request ("requested"), or Book now — "confirmed" at once (at the studio) or "held" while paying (D197). */
export interface BookingResult { id: string; code: string; status: "requested" | "confirmed" | "held"; reply_deadline: string; pay_deadline: string | null; amount_due_vnd: number | null; pay_window_min: number }
export interface BookingFacts { offers: OfferBooking[]; taken: Taken[]; first_visit: FirstVisitOffer | null }
export interface Booking {
  id: string; code: string; establishment_id: string; establishment_name: string; establishment_address: string | null; lat: number | null; lon: number | null; is_sample: boolean;
  customer_name: string; offer_key: string; offer_title: string; offer_kind: "trial" | "class";
  slot_start: string; slot_end: string; party_size: number; first_time: boolean; note: string | null; share_phone: boolean; customer_phone: string | null;
  status: BookingStatus; suggested_start: string | null; suggested_end: string | null; studio_message: string | null;
  payment_mode: PaymentMode; price_vnd: number | null; price_unit: string | null; free_cancel_hours: number; reply_deadline: string; late_cancel: boolean;
  /** D199 */ amount_due_vnd: number | null; published_price_vnd: number | null; first_visit_offer: boolean; pay_deadline: string | null;
  customer_paid_at: string | null; paid_at: string | null; instant?: boolean;
  created_at: string; updated_at: string; decided_at: string | null;
}
export type BookingSettingsInput = Pick<OfferBooking, "mode" | "spots" | "free_cancel_hours" | "reply_hours" | "cutoff_hours" | "payment_mode" | "deposit_type" | "deposit_value" | "pay_window_min" | "hold_min">;

/** Error code from a refused call: booking_refused:<code>, or the generic access codes. */
export function bookingErrorCode(message: string | undefined): string {
  const m = message ?? "";
  const r = m.match(/booking_refused:([a-z_]+)/);
  if (r) return r[1];
  for (const c of ["not_partner", "not_owner", "not_authenticated"]) if (m.includes(c)) return c;
  return "unknown";
}

export async function bookingFacts(sb: SupabaseClient, est: string): Promise<BookingFacts> {
  const { data, error } = await sb.rpc("booking_offer_settings", { est }); fail(error);
  const d = (data ?? {}) as Partial<BookingFacts>;
  return { offers: d.offers ?? [], taken: d.taken ?? [], first_visit: d.first_visit ?? null };
}
export async function requestBooking(sb: SupabaseClient, a: { est: string; offerKey: string; slot: Date; party: number; firstTime: boolean; note?: string; sharePhone: boolean; phone?: string; firstVisit?: boolean }): Promise<BookingResult> {
  const { data, error } = await sb.rpc("request_booking", {
    est: a.est, okey: a.offerKey, slot: a.slot.toISOString(), party: a.party, first: a.firstTime,
    customer_note: a.note?.trim() || null, share: a.sharePhone, phone: a.sharePhone ? a.phone?.trim() || null : null, first_visit: Boolean(a.firstVisit),
  }); fail(error);
  return data as BookingResult;
}
export async function myBookings(sb: SupabaseClient): Promise<Booking[]> {
  const { data, error } = await sb.rpc("my_bookings"); fail(error);
  return (data ?? []) as Booking[];
}
export async function partnerBookings(sb: SupabaseClient, est: string): Promise<Booking[]> {
  const { data, error } = await sb.rpc("partner_bookings", { est }); fail(error);
  return (data ?? []) as Booking[];
}
/** New requests waiting for an answer, per branch the caller manages (the in-app badge). */
export async function bookingBadges(sb: SupabaseClient): Promise<Map<string, number>> {
  const { data, error } = await sb.rpc("partner_booking_badges"); fail(error);
  return new Map(((data ?? []) as { establishment_id: string; new_requests: number; payments_due?: number }[]).map((r) => [r.establishment_id, r.new_requests + (r.payments_due ?? 0)]));
}
export async function setBookingSettings(sb: SupabaseClient, est: string, offerKey: string, settings: BookingSettingsInput) {
  const { error } = await sb.rpc("set_booking_settings", { est, okey: offerKey, settings }); fail(error);
}
export async function respondBooking(sb: SupabaseClient, id: string, action: "confirm" | "suggest" | "decline", opts: { suggested?: Date; message?: string } = {}) {
  const { error } = await sb.rpc("respond_booking", { bid: id, action, suggested: opts.suggested?.toISOString() ?? null, message: opts.message?.trim() || null }); fail(error);
}
export async function acceptSuggestion(sb: SupabaseClient, id: string, accept: boolean) {
  const { error } = await sb.rpc("accept_suggestion", { bid: id, accept }); fail(error);
}
export async function cancelBooking(sb: SupabaseClient, id: string, message?: string) {
  const { error } = await sb.rpc("cancel_booking", { bid: id, message: message?.trim() || null }); fail(error);
}
export async function markAttendance(sb: SupabaseClient, id: string, attended: boolean) {
  const { error } = await sb.rpc("mark_attendance", { bid: id, attended }); fail(error);
}

// ------------------------------------------------------------ D199 · prepaid bookings (migration 0038)
export interface PayoutAccount { bank_bin: string; account_no: string; account_name: string; updated_at: string; verified_by_ks?: boolean }
export interface BookingPayment { bank_bin: string; account_no: string; account_name: string; amount_vnd: number; message: string; pay_deadline: string }
export interface SavedFirstVisit { offer_key: string; price_vnd: number; spots_per_week: number; starts_on: string; ends_on: string; active: boolean; live: boolean }

/** The branch's own payout account (owners + managers; K's staff also see the "verified" flag). */
export async function payoutAccount(sb: SupabaseClient, est: string): Promise<PayoutAccount | null> {
  const { data, error } = await sb.rpc("payout_account", { est }); fail(error);
  return (data ?? null) as PayoutAccount | null;
}
/** Owners only. All null removes the account (refused while a class takes prepayment). */
export async function setPayoutAccount(sb: SupabaseClient, est: string, v: { bin: string; account: string; holder: string } | null) {
  const { error } = await sb.rpc("set_payout_account", { est, bin: v?.bin ?? null, account: v?.account.trim() ?? null, holder: v?.holder ?? null }); fail(error);
}
/** D204 · K's cap on the first-visit discount (PO: 90 %); null = no cap. Anyone may read it (0038 policy). */
export async function firstVisitDiscountCap(sb: SupabaseClient): Promise<number | null> {
  const { data, error } = await sb.from("booking_admin_settings").select("max_first_visit_discount_pct").maybeSingle(); fail(error);
  return (data as { max_first_visit_discount_pct: number | null } | null)?.max_first_visit_discount_pct ?? null;
}
export async function myFirstVisitOffer(sb: SupabaseClient, est: string): Promise<SavedFirstVisit | null> {
  const { data, error } = await sb.rpc("my_first_visit_offer", { est }); fail(error);
  return (data ?? null) as SavedFirstVisit | null;
}
export async function setFirstVisitOffer(sb: SupabaseClient, est: string, v: { offer_key: string; price_vnd: number; spots_per_week: number; starts_on: string; ends_on: string } | null) {
  const { error } = await sb.rpc("set_first_visit_offer", { est, details: v }); fail(error);
}
/** What to pay and to whom — only for the customer of a booking waiting for payment (and the studio). */
export async function bookingPayment(sb: SupabaseClient, id: string): Promise<BookingPayment> {
  const { data, error } = await sb.rpc("booking_payment", { bid: id }); fail(error);
  return data as BookingPayment;
}
/** "I've paid": tells the studio to look in its bank app; the studio still confirms. */
export async function customerPaid(sb: SupabaseClient, id: string) {
  const { error } = await sb.rpc("booking_customer_paid", { bid: id }); fail(error);
}
/** "Đã nhận tiền / Received" (studio). */
export async function markPaid(sb: SupabaseClient, id: string) {
  const { error } = await sb.rpc("mark_booking_paid", { bid: id }); fail(error);
}

// ------------------------------------------------------------ D205 · auto-confirm when the money arrives (migration 0042)
export interface AutoConfirm {
  provider: "sepay"; enabled: boolean; has_key: boolean; key_hint: string | null; key_created_at: string | null;
  last_event: { at: string; outcome: string; code: string | null; amount: number | null } | null;
}
/** The branch's auto-confirm setting (owners + managers + K's staff; never the key). */
export async function autoConfirmSettings(sb: SupabaseClient, est: string): Promise<AutoConfirm> {
  const { data, error } = await sb.rpc("payment_autoconfirm_settings", { est }); fail(error);
  return data as AutoConfirm;
}
/** Owners only: a new webhook key, returned once (only its hash is stored). */
export async function newWebhookKey(sb: SupabaseClient, est: string): Promise<string> {
  const { data, error } = await sb.rpc("new_payment_webhook_key", { est }); fail(error);
  return data as string;
}
/** Owners only. On needs a payout account and a key. */
export async function setAutoConfirm(sb: SupabaseClient, est: string, on: boolean) {
  const { error } = await sb.rpc("set_payment_autoconfirm", { est, turn_on: on }); fail(error);
}
/** The URL each studio pastes into SePay → Webhooks (the payment-webhook Edge Function of this Supabase project). */
export const paymentWebhookUrl = (supabaseUrl: string) => (supabaseUrl ? `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/payment-webhook` : "");
