/**
 * VietMap trial (read-only): compare our street-level pins with VietMap's geocoding.
 * Pure helpers here (unit-tested); the network part is scripts/vietmap-trial.ts, run by
 * .github/workflows/vietmap-trial.yml with the VIETMAP_API_KEY secret.
 * Nothing VietMap returns is stored in our data: their terms on storing results are unconfirmed (D111).
 */
import { normalizeVi } from "../search/normalize";
import { numberOf, streetOf } from "./exchange";
import { haversineKm, type LngLat } from "../geo/geo";

export type TrialClass = "door-match" | "street-only" | "different-street" | "far" | "no-result";

export interface VietmapPlace { lat?: number; lng?: number; hs_num?: string; street?: string; ward?: string; district?: string; city?: string; display?: string; address?: string }

/** The text we ask VietMap to find: house number + street, any district in the address (else our ward name), the city. */
export function trialQuery(address: string, ward?: string | null): string {
  const parts = address.split(",").map((s) => s.trim()).filter(Boolean);
  const first = parts[0] ?? "";
  const districts = parts.slice(1).filter((s) => /quận|huyện|thủ đức|bình thạnh|phú nhuận|gò vấp|tân bình|tân phú|bình tân|nhà bè|bình chánh/i.test(s) && !/^\(/.test(s));
  const extra = districts.length ? districts : ward && !/hồ chí minh/i.test(ward) ? [ward.replace(/\s*\(.*\)\s*/g, "").trim()] : [];
  return [first, ...extra, "Hồ Chí Minh"].join(", ");
}

/**
 * How VietMap's best result relates to our record:
 *  door-match       — same street and same house number (a candidate for an exact pin, after review)
 *  street-only      — same street, house number missing or different
 *  different-street — VietMap found another street (never applied; review)
 *  far              — more than 1.5 km from our pin (review: likely a different place or a wrong record)
 */
export function classify(ourAddress: string, ours: LngLat, place: VietmapPlace | null): { cls: TrialClass; movedM: number | null } {
  if (!place || place.lat == null || place.lng == null) return { cls: "no-result", movedM: null };
  const movedM = Math.round(haversineKm(ours, [place.lng, place.lat]) * 1000);
  const ourStreet = streetOf(ourAddress);
  const theirStreet = normalizeVi(place.street ?? "").replace(/^(duong|so)\s+/, "").trim();
  const sameStreet = !!ourStreet && !!theirStreet && (theirStreet.includes(ourStreet) || ourStreet.includes(theirStreet));
  if (movedM > 1500) return { cls: "far", movedM };
  if (!sameStreet) return { cls: "different-street", movedM };
  const ourNo = numberOf(ourAddress);
  const theirNo = ((place.hs_num ?? "").match(/^\d+/) ?? [""])[0];
  return { cls: ourNo && theirNo && ourNo === theirNo ? "door-match" : "street-only", movedM };
}
