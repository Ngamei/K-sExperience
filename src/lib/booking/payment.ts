/**
 * D196 · prepaid bookings: what the customer pays the studio up front, the transfer message, the first-visit
 * discount. Same rules as booking_amount_due() / set_first_visit_offer() in migration 0038; the database re-checks.
 * The money goes straight to the studio's own account (VietQR); K's never holds it.
 */
export type PaymentMode = "at_studio" | "deposit" | "full";
export type DepositType = "amount" | "percent";

/**
 * Up-front amount for `party` people at `price` per person, or null when paid at the studio. A % deposit rounds to
 * the nearest 1.000₫, is at least 1.000₫ and never more than the full price.
 */
export function amountDue(mode: PaymentMode, price: number, party: number, deposit?: { type: DepositType | null; value: number | null }): number | null {
  const total = price * party;
  if (mode === "full") return total;
  if (mode !== "deposit" || !deposit?.type || deposit.value == null) return null;
  if (deposit.type === "amount") return Math.min(deposit.value * party, total);
  // Postgres round() rounds halves away from zero; Math.round rounds them up — the same for positive amounts.
  return Math.min(total, Math.max(1000, Math.round((total * deposit.value) / 100 / 1000) * 1000));
}

/** Whole-percent discount of an offer price against the studio's own published price ("−90%"). */
export const discountPct = (offer: number, published: number) => Math.round(100 - (offer * 100) / published);

/** First-visit offer price check (rule 1: the "before" price is real and the offer is really lower). */
export function offerPriceProblem(offer: number, published: number | null | undefined, capPct?: number | null): "price_unpublished" | "offer_not_below_price" | "discount_over_cap" | null {
  if (!published || published <= 0) return "price_unpublished";
  if (!Number.isInteger(offer) || offer < 1000 || offer >= published) return "offer_not_below_price";
  if (capPct != null && 100 - (offer * 100) / published > capPct) return "discount_over_cap";
  return null;
}

/** The transfer message the studio looks for in its bank app: the booking code without the dash ("KS-8F3K2" → "KS8F3K2"). */
export const transferMessage = (code: string) => code.replace(/-/g, "");

/** Bank account holder names are plain upper-case ASCII ("Nguyễn Thị Hà" → "NGUYEN THI HA"). */
export const accountHolder = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D")
  .toUpperCase().replace(/[^A-Z0-9 .-]/g, "").replace(/\s+/g, " ").trim().slice(0, 50);

/** "29:58" left until a deadline (never negative). */
export function countdown(deadline: Date, now: Date = new Date()): string {
  const s = Math.max(0, Math.floor((deadline.getTime() - now.getTime()) / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(x).padStart(2, "0")}`;
}
