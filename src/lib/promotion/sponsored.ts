/**
 * Sponsored slot rules (D190, mockup B4). The organic list is never reordered or filtered: an ad is *inserted* as its
 * own labelled card ("Quảng cáo"), first position, and at most 1 ad per 5 results — an ad needs at least 4 organic
 * results after it in its block of 5. The same venue may also appear organically. Pure, so it is unit-tested.
 */
export const ADS_PER_RESULTS = 5;

export type Slotted<T, A> = { kind: "organic"; item: T } | { kind: "ad"; ad: A };

export function insertSponsored<T, A>(organic: readonly T[], ads: readonly A[]): Slotted<T, A>[] {
  const out: Slotted<T, A>[] = [];
  let a = 0;
  for (let i = 0; i < organic.length; i++) {
    // an ad opens each block of 5 cards (1 ad + 4 organic), only if that block is full
    if (i % (ADS_PER_RESULTS - 1) === 0 && a < ads.length && organic.length - i >= ADS_PER_RESULTS - 1) out.push({ kind: "ad", ad: ads[a++] });
    out.push({ kind: "organic", item: organic[i] });
  }
  return out;
}

export interface SponsoredPick {
  campaign_id: string | null; slot_id: string | null; kind: "campaign" | "weekly"; establishment_id: string; name: string;
  neighbourhood: string; venue_type: string; lat: number; lon: number; offer: string | null; experience: string; radius_km: number | null;
}
export type Placement = "nearby" | "category_list";

/** A random id for counting ad views / taps once per day. Made here, kept in this browser only, never tied to an account. */
export function adViewerId(): string {
  const KEY = "ks-ad-viewer";
  try {
    const v = localStorage.getItem(KEY);
    if (v && /^[A-Za-z0-9-]{8,64}$/.test(v)) return v;
    const n = crypto.randomUUID();
    localStorage.setItem(KEY, n);
    return n;
  } catch { return crypto.randomUUID(); }
}
