/**
 * D130 / D182 — countries & cities the app covers. Each destination carries everything the app needs to show it:
 * its data file, map geometry, map frame, city centre, "distance from" reference points, time zone and copy.
 * Vietnam (Ho Chi Minh City) keeps its original files and URLs; Thailand (Bangkok) and Malaysia (Kuala Lumpur)
 * live under data/countries/<cc> and public/geo/<cc> (scripts/build-geo-countries.ts, scripts/countries/).
 */
import type { L } from "@/experiences/registry";
import type { LngLat } from "@/lib/geo/geo";

export type DestinationId = "vn-hcmc" | "th-bkk" | "my-kl";
type BBox = [number, number, number, number];

export interface Destination {
  id: DestinationId;
  /** Lower-case ISO country code; also the data folder (data/countries/<cc>) for non-Vietnam countries. */
  cc: "vn" | "th" | "my";
  country: L;
  city: L;
  countryCode: string;
  status: "active" | "coming-soon";
  /** The country's food, e.g. "Vietnamese food" (map title, Passport). */
  cuisine: L;
  /** Static dataset served by the app (src/app/data). */
  dataUrl: string;
  geo: { country: string; regions: string; city: string };
  /** Frame for "all of the country" and the map's pan limits. */
  bbox: BBox;
  maxBounds: [[number, number], [number, number]];
  /** Map attribution for the boundary data. */
  attribution: string;
  /** City centre (default map centre for Nearby, distance fallback). */
  cityCenter: LngLat;
  cityZoom: number;
  /** "Distance from …" reference points; the first is the default. Approximate centres, for distance sorting only. */
  origins: { id: string; name: string; center: LngLat }[];
  /** Hours offset from UTC (no daylight saving in these countries). */
  utcOffset: number;
  timeZone: string;
  /** Appended to Google Maps searches. */
  mapsSuffix: string;
  /** Opening region on the Food Map (D133). */
  defaultRegion: string;
}

const VN_ORIGINS: Destination["origins"] = [
  { id: "ben-thanh", name: "Bến Thành", center: [106.6983, 10.7725] },
  { id: "thao-dien", name: "Thảo Điền", center: [106.735, 10.809] },
  { id: "quan-1", name: "Quận 1", center: [106.7009, 10.7769] },
  { id: "quan-3", name: "Quận 3", center: [106.6842, 10.7838] },
  { id: "quan-4", name: "Quận 4", center: [106.7040, 10.7590] },
  { id: "quan-5", name: "Quận 5", center: [106.6667, 10.7547] },
  { id: "quan-7", name: "Quận 7", center: [106.7218, 10.7340] },
  { id: "quan-10", name: "Quận 10", center: [106.6675, 10.7730] },
  { id: "binh-thanh", name: "Bình Thạnh", center: [106.7094, 10.8106] },
  { id: "phu-nhuan", name: "Phú Nhuận", center: [106.6800, 10.8000] },
  { id: "tan-binh", name: "Tân Bình", center: [106.6525, 10.8015] },
  { id: "go-vap", name: "Gò Vấp", center: [106.6650, 10.8380] },
  { id: "thu-duc", name: "Thủ Đức", center: [106.7620, 10.8500] },
];

export const DESTINATIONS: Destination[] = [
  {
    id: "vn-hcmc", cc: "vn", country: { en: "Vietnam", vi: "Việt Nam" }, city: { en: "Ho Chi Minh City", vi: "TP. Hồ Chí Minh" }, countryCode: "VN", status: "active",
    cuisine: { en: "Vietnamese food", vi: "Ẩm thực Việt Nam" }, dataUrl: "/data/food.json",
    geo: { country: "/geo/vietnam.json", regions: "/geo/regions.json", city: "/geo/hcmc.json" },
    bbox: [102.1, 8.2, 115.2, 23.45], maxBounds: [[96, 4], [121, 27]], attribution: "Boundaries: geoBoundaries (Public Domain)",
    cityCenter: VN_ORIGINS[0].center, cityZoom: 12, origins: VN_ORIGINS, utcOffset: 7, timeZone: "Asia/Ho_Chi_Minh", mapsSuffix: "Hồ Chí Minh",
    defaultRegion: "tay-nam-bo",
  },
  {
    id: "th-bkk", cc: "th", country: { en: "Thailand", vi: "Thái Lan" }, city: { en: "Bangkok", vi: "Bangkok" }, countryCode: "TH", status: "active",
    cuisine: { en: "Thai food", vi: "Ẩm thực Thái Lan" }, dataUrl: "/data/food-th.json",
    geo: { country: "/geo/th/country.json", regions: "/geo/th/regions.json", city: "/geo/th/city.json" },
    bbox: [97.34, 5.61, 105.64, 20.46], maxBounds: [[84, -6], [119, 32]], attribution: "Boundaries: geoBoundaries · © OpenStreetMap contributors (ODbL)",
    cityCenter: [100.5331, 13.7446], cityZoom: 11.5, utcOffset: 7, timeZone: "Asia/Bangkok", mapsSuffix: "Bangkok",
    origins: [
      { id: "bkk-siam", name: "Siam", center: [100.5331, 13.7446] },
      { id: "bkk-silom", name: "Silom", center: [100.5312, 13.7285] },
      { id: "bkk-asok", name: "Sukhumvit (Asok)", center: [100.5614, 13.7366] },
      { id: "bkk-thong-lo", name: "Thong Lo", center: [100.5785, 13.7242] },
      { id: "bkk-yaowarat", name: "Yaowarat (Chinatown)", center: [100.5083, 13.7412] },
      { id: "bkk-khao-san", name: "Khao San", center: [100.4973, 13.7589] },
      { id: "bkk-ari", name: "Ari", center: [100.5446, 13.7797] },
      { id: "bkk-chatuchak", name: "Chatuchak", center: [100.5511, 13.8003] },
    ],
    defaultRegion: "th-central",
  },
  {
    id: "my-kl", cc: "my", country: { en: "Malaysia", vi: "Malaysia" }, city: { en: "Kuala Lumpur", vi: "Kuala Lumpur" }, countryCode: "MY", status: "active",
    cuisine: { en: "Malaysian food", vi: "Ẩm thực Malaysia" }, dataUrl: "/data/food-my.json",
    geo: { country: "/geo/my/country.json", regions: "/geo/my/regions.json", city: "/geo/my/city.json" },
    bbox: [99.64, 0.85, 119.27, 7.36], maxBounds: [[88, -14], [131, 22]], attribution: "Boundaries: geoBoundaries · © OpenStreetMap contributors (ODbL)",
    cityCenter: [101.7112, 3.158], cityZoom: 12, utcOffset: 8, timeZone: "Asia/Kuala_Lumpur", mapsSuffix: "Kuala Lumpur",
    origins: [
      { id: "kl-klcc", name: "KLCC", center: [101.7112, 3.158] },
      { id: "kl-bukit-bintang", name: "Bukit Bintang", center: [101.7114, 3.146] },
      { id: "kl-chinatown", name: "Chinatown (Petaling Street)", center: [101.6977, 3.1435] },
      { id: "kl-kampung-baru", name: "Kampung Baru", center: [101.7066, 3.1613] },
      { id: "kl-chow-kit", name: "Chow Kit", center: [101.6984, 3.1674] },
      { id: "kl-brickfields", name: "Brickfields", center: [101.6846, 3.1289] },
      { id: "kl-bangsar", name: "Bangsar", center: [101.6791, 3.1276] },
      { id: "kl-mont-kiara", name: "Mont Kiara", center: [101.6521, 3.17] },
    ],
    defaultRegion: "my-central",
  },
];

export const DEFAULT_DESTINATION = DESTINATIONS[0];
/** @deprecated kept for older imports; the current destination comes from useDestination(). */
export const ACTIVE_DESTINATION = DEFAULT_DESTINATION;
export const getDestination = (id: string | null | undefined): Destination => DESTINATIONS.find((d) => d.id === id) ?? DEFAULT_DESTINATION;
export const destinationOfCc = (cc: string | undefined): Destination => DESTINATIONS.find((d) => d.cc === cc) ?? DEFAULT_DESTINATION;
