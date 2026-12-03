/**
 * VietQR payload (NAPAS "QR Code chuyển nhanh 24/7" on EMVCo Merchant-Presented Mode). Built locally from the bank
 * BIN, account number, amount and transfer note; no network call, no third-party QR service.
 *   00 payload format "01" · 01 "12" (dynamic, with amount) or "11" (static) · 38 NAPAS account
 *   (00 GUID A000000727 · 01 [00 BIN · 01 account] · 02 QRIBFTTA = transfer to account) · 53 currency 704 (VND) ·
 *   54 amount · 58 country VN · 62 additional data (08 purpose = the transfer note) · 63 CRC16/CCITT-FALSE.
 */
export interface VietQrInput { bin: string; account: string; amount?: number; note?: string }

const tlv = (id: string, value: string) => {
  if (value.length > 99) throw new Error("vietqr_field_too_long");
  return id + String(value.length).padStart(2, "0") + value;
};

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF), as EMVCo requires; "123456789" → 29B1. */
export function crc16(s: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(s)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/** Transfer notes are kept to plain ASCII letters, digits and spaces (banks drop the rest), at most 25 characters. */
export const cleanNote = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").replace(/[^A-Za-z0-9 ]/g, "").trim().slice(0, 25);

export function vietQrPayload({ bin, account, amount, note }: VietQrInput): string {
  if (!/^\d{6}$/.test(bin)) throw new Error("vietqr_bad_bin");
  if (!/^[0-9A-Za-z]{4,19}$/.test(account)) throw new Error("vietqr_bad_account");
  if (amount !== undefined && (!Number.isInteger(amount) || amount <= 0 || amount > 9_999_999_999)) throw new Error("vietqr_bad_amount");
  const n = note ? cleanNote(note) : "";
  const body = tlv("00", "01") + tlv("01", amount ? "12" : "11")
    + tlv("38", tlv("00", "A000000727") + tlv("01", tlv("00", bin) + tlv("01", account)) + tlv("02", "QRIBFTTA"))
    + tlv("53", "704") + (amount ? tlv("54", String(amount)) : "") + tlv("58", "VN")
    + (n ? tlv("62", tlv("08", n)) : "") + "6304";
  return body + crc16(body);
}

/** Reads a payload back into its top-level fields (tests and display); throws on a bad CRC. */
export function parseEmv(payload: string): Record<string, string> {
  if (crc16(payload.slice(0, -4)) !== payload.slice(-4)) throw new Error("vietqr_bad_crc");
  const out: Record<string, string> = {};
  for (let i = 0; i < payload.length;) {
    const id = payload.slice(i, i + 2), len = Number(payload.slice(i + 2, i + 4));
    out[id] = payload.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return out;
}
