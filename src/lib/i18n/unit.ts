import type { Locale } from "./dict";

/**
 * Price units the partner editors offer ("người" / "buổi", D184) shown in the reader's language. Anything else is the
 * owner's own text and is shown as typed (rule 1: never rewrite what the business wrote).
 */
const EN: Record<string, string> = { "người": "person", "buổi": "session", "lớp": "class", "giờ": "hour", "tháng": "month", "gói": "package", "lượt": "visit" };

export function unitLabel(unit: string | null | undefined, locale: Locale): string {
  const u = (unit ?? "").trim();
  if (!u || locale !== "en") return u;
  return EN[u.toLowerCase()] ?? u;
}
