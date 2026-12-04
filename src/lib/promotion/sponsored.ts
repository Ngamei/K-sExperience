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

/**
 * "Gợi ý tuần này / Suggested this week" (PROMO-06, D203): this week's weekly-slot holders as one labelled block further
 * down the list. The block never opens the list (that is the single top slot) and the whole list keeps the D190 density:
 * at most one ad per 4 organic results, counting the top ad. So the block needs 8 organic results before it (4 after the
 * top ad's own block) and holds at most floor(organic / 4) − top cards. The organic order is never changed.
 */
export const WEEKLY_BLOCK_AFTER = 8;

export type WithWeekly<T, A> = Slotted<T, A> | { kind: "weekly"; ads: A[] };

export function withWeeklyBlock<T, A>(rows: readonly Slotted<T, A>[], picks: readonly A[]): WithWeekly<T, A>[] {
  const organic = rows.filter((r) => r.kind === "organic").length;
  const top = rows.length - organic;
  const take = Math.min(picks.length, Math.floor(organic / (ADS_PER_RESULTS - 1)) - top);
  if (take <= 0 || organic < WEEKLY_BLOCK_AFTER) return [...rows];
  const out: WithWeekly<T, A>[] = [];
  let seen = 0;
  for (const r of rows) {
    out.push(r);
    if (r.kind === "organic" && ++seen === WEEKLY_BLOCK_AFTER) out.push({ kind: "weekly", ads: picks.slice(0, take) });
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
