"use client";
/**
 * D189 · booking requests (migration 0032). Every change is a SECURITY DEFINER RPC with an explicit transition check;
 * the database decides (class time, cutoff, capacity, sample rule). The client only explains.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingStatus, Taken } from "./slots";

export class BookingError extends Error {}
const fail = (e: { message: string } | null) => { if (e) throw new BookingError(e.message); };

export type BookingMode = "off" | "request";
export type PaymentMode = "at_studio";
export interface OfferBooking {
  offer_key: string; title: string; kind: "trial" | "class"; max_people: number | null; has_times: boolean;
  mode: BookingMode; spots: number; free_cancel_hours: number; reply_hours: 2 | 12 | 24; cutoff_hours: number; payment_mode: PaymentMode;
}
export interface BookingFacts { offers: OfferBooking[]; taken: Taken[] }
export interface Booking {
  id: string; code: string; establishment_id: string; establishment_name: string; establishment_address: string | null; lat: number | null; lon: number | null; is_sample: boolean;
  customer_name: string; offer_key: string; offer_title: string; offer_kind: "trial" | "class";
  slot_start: string; slot_end: string; party_size: number; first_time: boolean; note: string | null; share_phone: boolean; customer_phone: string | null;
  status: BookingStatus; suggested_start: string | null; suggested_end: string | null; studio_message: string | null;
  payment_mode: PaymentMode; price_vnd: number | null; price_unit: string | null; free_cancel_hours: number; reply_deadline: string; late_cancel: boolean;
  created_at: string; updated_at: string; decided_at: string | null;
}
export type BookingSettingsInput = Pick<OfferBooking, "mode" | "spots" | "free_cancel_hours" | "reply_hours" | "cutoff_hours" | "payment_mode">;

/** Error code from a refused call: booking_refused:<code>, or the generic access codes. */
export function bookingErrorCode(message: string | undefined): string {
  const m = message ?? "";
  const r = m.match(/booking_refused:([a-z_]+)/);
  if (r) return r[1];
  for (const c of ["not_partner", "not_authenticated"]) if (m.includes(c)) return c;
  return "unknown";
}

export async function bookingFacts(sb: SupabaseClient, est: string): Promise<BookingFacts> {
  const { data, error } = await sb.rpc("booking_offer_settings", { est }); fail(error);
  const d = (data ?? {}) as Partial<BookingFacts>;
  return { offers: d.offers ?? [], taken: d.taken ?? [] };
}
export async function requestBooking(sb: SupabaseClient, a: { est: string; offerKey: string; slot: Date; party: number; firstTime: boolean; note?: string; sharePhone: boolean; phone?: string }): Promise<{ id: string; code: string; reply_deadline: string }> {
  const { data, error } = await sb.rpc("request_booking", {
    est: a.est, okey: a.offerKey, slot: a.slot.toISOString(), party: a.party, first: a.firstTime,
    customer_note: a.note?.trim() || null, share: a.sharePhone, phone: a.sharePhone ? a.phone?.trim() || null : null,
  }); fail(error);
  return data as { id: string; code: string; reply_deadline: string };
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
  return new Map(((data ?? []) as { establishment_id: string; new_requests: number }[]).map((r) => [r.establishment_id, r.new_requests]));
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
