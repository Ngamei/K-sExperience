import type { Destination } from "../places/destinations";
import type { Locale } from "./dict";

/**
 * D179 — the UI copy was written for Vietnam / Ho Chi Minh City. For another destination the country and city names
 * in a string are swapped for that destination's (e.g. "Explore Vietnam" → "Explore Thailand", "HCMC places" →
 * "Bangkok places"). Vietnam is returned unchanged.
 */
const ADJ: Record<string, { en: string; vi: string }> = { th: { en: "Thai", vi: "Thái" }, my: { en: "Malaysian", vi: "Malaysia" } };

export function forDestination(s: string, d: Destination, locale: Locale): string {
  if (d.cc === "vn") return s;
  const country = d.country[locale];
  const city = d.city[locale];
  const adj = ADJ[d.cc][locale];
  if (locale === "vi")
    return s
      .replace(/Ẩm thực Việt Nam/g, `Ẩm thực ${country}`)
      .replace(/Ẩm thực Việt\b/g, `Ẩm thực ${adj}`)
      .replace(/món Việt/g, `món ${adj}`)
      .replace(/Việt Nam/g, country)
      .replace(/TP\. ?Hồ Chí Minh|TP\.HCM|Sài Gòn/g, city);
  return s
    .replace(/Vietnamese/g, adj)
    .replace(/Viet Nam|Vietnam/g, country)
    .replace(/Ho Chi Minh City|HCMC|Saigon|Sài Gòn/g, city);
}
