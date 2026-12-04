/**
 * D202 · SePay webhook parsing (pure; used by the Edge Function payment-webhook and by tests/unit/sepay.test.ts).
 * No Deno / Node APIs and no imports, so both runtimes load it unchanged.
 *
 * What SePay sends (developer.sepay.vn → SePay Webhooks → "Tích hợp Webhook"; sample in SePay's own GitHub
 * sepayvn/laravel-sepay README): a JSON POST with id, gateway, transactionDate, accountNumber, subAccount, code, content,
 * transferType ("in" | "out"), transferAmount, accumulated, referenceCode, description. With "API Key" authentication
 * SePay adds the header `Authorization: Apikey <key>` (the key the studio typed into my.sepay.vn → Webhooks).
 * The same `id` is sent again on every retry → our idempotency key. SePay counts a delivery as done only on HTTP 200/201
 * with a JSON body containing {"success": true}; anything else is retried.
 */

export interface SepayTransfer {
  /** SePay transaction id (string form), the idempotency key */
  ref: string;
  amount: number;
  /** the receiving bank account SePay reports */
  account: string;
  /** "KS8F3K2" when one is found in `code`, `content` or `description`, else null */
  code: string | null;
  direction: "in" | "out";
}

export type SepayParse = { ok: true; transfer: SepayTransfer } | { ok: false; error: "not_json_object" | "missing_id" | "bad_amount" | "bad_direction" };

/** The studio's key from the Authorization header: "Apikey <key>" (docs) or "Bearer Apikey <key>" (seen in SePay's sample). */
export function sepayKey(header: string | null | undefined): string | null {
  const m = (header ?? "").trim().match(/^(?:Bearer\s+)?Apikey\s+(\S+)$/i);
  return m ? m[1] : null;
}

// Booking codes are "KS-" + 5 characters from booking_new_code()'s alphabet (no 0/1/I/O). In the transfer message the
// dash is dropped ("KS8F3K2"); banks may add text before or after, change case, or put the dash back.
const CODE = /(?:^|[^A-Z0-9])KS-?([2-9A-HJ-NP-Z]{5})(?![A-Z0-9])/;

/** The first booking code in any of the texts, normalised to "KS8F3K2"; null when none. */
export function bookingCodeIn(...texts: (string | null | undefined)[]): string | null {
  for (const t of texts) {
    const m = (t ?? "").toUpperCase().match(CODE);
    if (m) return `KS${m[1]}`;
  }
  return null;
}

export function parseSepay(body: unknown): SepayParse {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "not_json_object" };
  const b = body as Record<string, unknown>;
  const id = b.id;
  if (!(typeof id === "number" && Number.isFinite(id)) && !(typeof id === "string" && id.trim() !== "")) return { ok: false, error: "missing_id" };
  const amount = typeof b.transferAmount === "string" ? Number(b.transferAmount) : b.transferAmount;
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount < 0) return { ok: false, error: "bad_amount" };
  const dir = b.transferType;
  if (dir !== "in" && dir !== "out") return { ok: false, error: "bad_direction" };
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  return {
    ok: true,
    transfer: {
      ref: String(id).trim(),
      amount,
      account: (str(b.accountNumber) ?? "").replace(/[^0-9A-Za-z]/g, ""),
      code: bookingCodeIn(str(b.code), str(b.content), str(b.description)),
      direction: dir,
    },
  };
}

/** The body SePay needs to stop retrying. */
export const SEPAY_OK = { success: true } as const;
