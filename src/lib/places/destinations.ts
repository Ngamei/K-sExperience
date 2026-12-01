/**
 * D130 — countries & cities the app covers. Only Ho Chi Minh City has researched data; the others are listed as
 * "coming soon" and cannot be chosen until real places there are researched (never invented). PO chose Malaysia
 * (Kuala Lumpur) and Thailand (Bangkok) as the first next cities.
 */
import type { L } from "@/experiences/registry";

export interface Destination { id: string; country: L; city: L; countryCode: string; status: "active" | "coming-soon" }

export const DESTINATIONS: Destination[] = [
  { id: "vn-hcmc", country: { en: "Vietnam", vi: "Việt Nam" }, city: { en: "Ho Chi Minh City", vi: "TP. Hồ Chí Minh" }, countryCode: "VN", status: "active" },
  { id: "my-kl", country: { en: "Malaysia", vi: "Malaysia" }, city: { en: "Kuala Lumpur", vi: "Kuala Lumpur" }, countryCode: "MY", status: "coming-soon" },
  { id: "th-bkk", country: { en: "Thailand", vi: "Thái Lan" }, city: { en: "Bangkok", vi: "Bangkok" }, countryCode: "TH", status: "coming-soon" },
];
export const ACTIVE_DESTINATION = DESTINATIONS.find((d) => d.status === "active")!;
