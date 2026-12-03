import { describe, expect, it } from "vitest";
import { alignmentPositions, dataCodewords, formatBits, functionModules, maskHits, qrMatrix, rsRemainder } from "@/lib/payments/qr";
import { cleanNote, crc16, parseEmv, vietQrPayload } from "@/lib/payments/vietqr";

describe("VietQR payload (D190)", () => {
  it("CRC16/CCITT-FALSE matches the standard check value", () => {
    expect(crc16("123456789")).toBe("29B1");
  });
  it("builds the NAPAS transfer-to-account payload with amount and note", () => {
    const p = vietQrPayload({ bin: "970436", account: "0123456789", amount: 500000, note: "KSAD 8F3K2" });
    expect(p).toBe("00020101021238540010A00000072701240006970436011001234567890208QRIBFTTA530370454065000005802VN62140810KSAD 8F3K26304" + crc16("00020101021238540010A00000072701240006970436011001234567890208QRIBFTTA530370454065000005802VN62140810KSAD 8F3K26304"));
    const f = parseEmv(p);
    expect(f["01"]).toBe("12");
    expect(f["38"]).toBe("0010A00000072701240006970436011001234567890208QRIBFTTA");
    expect(f["53"]).toBe("704");
    expect(f["54"]).toBe("500000");
    expect(f["58"]).toBe("VN");
    expect(f["62"]).toBe("0810KSAD 8F3K2");
  });
  it("is static (11) without an amount and rejects bad input", () => {
    expect(parseEmv(vietQrPayload({ bin: "970436", account: "0123456789" }))["01"]).toBe("11");
    expect(() => vietQrPayload({ bin: "97043", account: "0123456789" })).toThrow("vietqr_bad_bin");
    expect(() => vietQrPayload({ bin: "970436", account: "01-23" })).toThrow("vietqr_bad_account");
    expect(() => vietQrPayload({ bin: "970436", account: "0123456789", amount: 1.5 })).toThrow("vietqr_bad_amount");
    expect(() => parseEmv(vietQrPayload({ bin: "970436", account: "0123456789" }).slice(0, -1) + "0")).toThrow("vietqr_bad_crc");
  });
  it("keeps transfer notes to plain ASCII", () => {
    expect(cleanNote("Nạp tiền · KSAD 8F3K2!")).toBe("Nap tien  KSAD 8F3K2");
  });
});

/** Test-only decoder: reads the format bits, unmasks, walks the zig-zag, de-interleaves, checks RS and returns the text. */
function decode(m: boolean[][]): string {
  const size = m.length, ver = (size - 17) / 4;
  let fb = 0;
  for (let i = 0; i <= 5; i++) fb |= (m[i][8] ? 1 : 0) << i;
  fb |= (m[7][8] ? 1 : 0) << 6; fb |= (m[8][8] ? 1 : 0) << 7; fb |= (m[8][7] ? 1 : 0) << 8;
  for (let i = 9; i < 15; i++) fb |= (m[8][14 - i] ? 1 : 0) << i;
  const mask = [0, 1, 2, 3, 4, 5, 6, 7].find((k) => formatBits(k) === fb);
  if (mask === undefined) throw new Error("format bits are not level M");
  // the second copy matches the first
  let fb2 = 0;
  for (let i = 0; i < 8; i++) fb2 |= (m[8][size - 1 - i] ? 1 : 0) << i;
  for (let i = 8; i < 15; i++) fb2 |= (m[size - 15 + i][8] ? 1 : 0) << i;
  if (fb2 !== fb) throw new Error("format copies differ");
  const fn = functionModules(ver);
  const bits: number[] = [];
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let v = 0; v < size; v++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - v : v;
      if (!fn[y][x]) bits.push((m[y][x] !== maskHits(mask, x, y)) ? 1 : 0);
    }
  }
  const raw: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) raw.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
  const blocksN = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5][ver], ecc = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26][ver];
  const numShort = blocksN - (raw.length % blocksN), shortLen = Math.floor(raw.length / blocksN);
  const blocks: number[][] = Array.from({ length: blocksN }, () => []);
  let k = 0;
  for (let i = 0; i < shortLen + 1; i++) for (let j = 0; j < blocksN; j++) {
    if (i === shortLen - ecc && j < numShort) continue;
    blocks[j].push(raw[k++]);
  }
  const data: number[] = [];
  for (const b of blocks) {
    const d = b.slice(0, b.length - ecc);
    expect(rsRemainder(d, ecc)).toEqual(b.slice(b.length - ecc));
    data.push(...d);
  }
  const db: number[] = [];
  data.forEach((byte) => { for (let i = 7; i >= 0; i--) db.push((byte >>> i) & 1); });
  const num = (from: number, n: number) => db.slice(from, from + n).reduce((a, b) => (a << 1) | b, 0);
  expect(num(0, 4)).toBe(0b0100);
  const lenBits = ver <= 9 ? 8 : 16, len = num(4, lenBits);
  const bytes = Array.from({ length: len }, (_, i) => num(4 + lenBits + i * 8, 8));
  return new TextDecoder().decode(new Uint8Array(bytes));
}

describe("QR encoder (D190)", () => {
  it("Reed–Solomon matches the published 1-M example (HELLO WORLD)", () => {
    expect(rsRemainder([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17], 10)).toEqual([196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  });
  it("format bits match the standard table for level M", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map((k) => formatBits(k).toString(2).padStart(15, "0"))).toEqual([
      "101010000010010", "101000100100101", "101111001111100", "101101101001011", "100010111111001", "100000011001110", "100111110010111", "100101010100000"]);
  });
  it("capacities and alignment positions follow the standard", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(dataCodewords)).toEqual([16, 28, 44, 64, 86, 108, 124, 154, 182, 216]);
    expect(alignmentPositions(7)).toEqual([6, 22, 38]);
    expect(alignmentPositions(2)).toEqual([6, 18]);
  });
  it("draws finder patterns and timing lines, and round-trips a VietQR payload", () => {
    const payload = vietQrPayload({ bin: "970436", account: "0123456789", amount: 500000, note: "KSAD 8F3K2" });
    const m = qrMatrix(payload);
    expect(payload.length).toBe(119);
    expect(m.length).toBe(4 * 7 + 17); // 119 bytes > 106 (v6-M byte capacity) → version 7
    const finder = (x0: number, y0: number) => [0, 1, 2, 3, 4, 5, 6].every((i) => m[y0][x0 + i] && m[y0 + 6][x0 + i] && m[y0 + i][x0] && m[y0 + i][x0 + 6]) && m[y0 + 3][x0 + 3] && !m[y0 + 1][x0 + 1];
    expect(finder(0, 0) && finder(m.length - 7, 0) && finder(0, m.length - 7)).toBe(true);
    for (let i = 8; i < m.length - 8; i++) { expect(m[6][i]).toBe(i % 2 === 0); expect(m[i][6]).toBe(i % 2 === 0); }
    expect(decode(m)).toBe(payload);
    for (const t of ["x", "Xin chào K's", "A".repeat(150)]) expect(decode(qrMatrix(t))).toBe(t);
  });
  it("version information is drawn from version 7", () => {
    const m = qrMatrix("B".repeat(115)); // version 7 at level M
    expect(m.length).toBe(45);
    let bits = 0;
    for (let i = 0; i < 18; i++) bits |= (m[Math.floor(i / 3)][45 - 11 + (i % 3)] ? 1 : 0) << i;
    expect(bits).toBe(0x07c94);
  });
});
