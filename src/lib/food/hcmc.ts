import type { LngLat } from "../geo/geo";
import { DESTINATIONS } from "../places/destinations";

/**
 * HCMC neighbourhood reference points for the Nearby "distance from" selector.
 * Since 1 July 2025 the district level was abolished; these familiar former-district names
 * are kept as neighbourhood labels because they remain how residents describe the city.
 * Coordinates are APPROXIMATE centre points used only for distance sorting.
 * D179 — the lists now live on each destination (src/lib/places/destinations.ts); these names stay for Vietnam.
 */
export const HCMC_NEIGHBOURHOODS: { id: string; name: string; center: LngLat }[] = DESTINATIONS[0].origins;
/** Default map centre: Bến Thành area. */
export const HCMC_CENTER: LngLat = HCMC_NEIGHBOURHOODS[0].center;
