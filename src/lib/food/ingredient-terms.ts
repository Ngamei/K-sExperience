/**
 * D207 — "Exclude ingredients" understands Vietnamese. Dish ingredients are recorded in English ("grilled pork chop"),
 * so a typed "thịt heo" or "nghêu" used to match almost nothing. Each typed word is looked up here (with its accents
 * first — "bò" beef vs "bơ" avocado — then without, for people who type without accents) and the dish is excluded
 * when the word or any of its English terms appears in its ingredients or names, as a whole word (so "tôm" no longer
 * matches "tomato", and "egg" still matches "eggs").
 */
import { normalizeVi } from "../search/normalize";

const PORK = ["pork", "ham", "bacon", "lard", "char siu", "trotters", "crackling", "sausage"];
const SHELLFISH = ["clam", "cockle", "mussel", "scallop", "oyster", "shellfish"];
const FISH = ["fish", "anchovy", "tuna", "carp", "eel", "snakehead", "goby", "mackerel"];
const OFFAL = ["offal", "liver", "intestine", "tripe", "blood"];

/** Vietnamese ingredient word (lower case, with accents) → English terms used in the dish data. */
export const VI_INGREDIENTS: Record<string, string[]> = {
  "heo": PORK, "lợn": PORK, "thịt heo": PORK, "thịt lợn": PORK, "giò": ["pork", "ham"], "chả lụa": ["pork", "ham"], "lạp xưởng": ["sausage", "pork"],
  "bò": ["beef"], "thịt bò": ["beef"],
  "gà": ["chicken", "poultry"], "thịt gà": ["chicken", "poultry"], "vịt": ["duck"], "dê": ["goat"], "trâu": ["buffalo"], "ếch": ["frog"],
  "tôm": ["shrimp", "prawn"], "tép": ["shrimp"], "cua": ["crab"], "ghẹ": ["crab"], "mực": ["squid"], "bạch tuộc": ["octopus"],
  "nghêu": SHELLFISH, "ngao": SHELLFISH, "sò": SHELLFISH, "hến": SHELLFISH, "sò điệp": ["scallop"], "hàu": ["oyster"], "ốc": ["snail"],
  "cá": FISH, "lươn": ["eel"],
  "hải sản": ["seafood", "shrimp", "prawn", "crab", "squid", ...SHELLFISH, "snail", ...FISH],
  "mắm tôm": ["shrimp paste"], "nước mắm": ["fish sauce"], "mắm": ["fish sauce", "shrimp paste", "fermented fish"],
  "trứng": ["egg", "yolk"], "sữa": ["milk", "cream", "butter", "condensed"], "bơ": ["avocado", "butter"],
  "đậu phộng": ["peanut"], "lạc": ["peanut"], "mè": ["sesame"], "vừng": ["sesame"], "đậu phụ": ["tofu"], "đậu hũ": ["tofu"],
  "nấm": ["mushroom"], "hành": ["onion", "scallion", "shallot", "chives"], "tỏi": ["garlic"], "ớt": ["chilli", "chili"], "gừng": ["ginger"], "sả": ["lemongrass"],
  "ngò": ["coriander", "cilantro"], "rau mùi": ["coriander", "cilantro"], "dừa": ["coconut"], "cà chua": ["tomato"],
  "lòng": OFFAL, "nội tạng": OFFAL, "gan": ["liver"], "huyết": ["blood"], "tiết": ["blood"],
};
// Without accents: the first entry wins ("bo" → bò beef, "ca" → cá fish), so the common reading is used.
const PLAIN = new Map<string, string[]>();
for (const [k, v] of Object.entries(VI_INGREDIENTS)) if (!PLAIN.has(normalizeVi(k))) PLAIN.set(normalizeVi(k), v);

/** The normalised terms one typed word stands for: the word itself plus its English ingredient terms. */
export function excludeTerms(typed: string): string[] {
  const w = typed.trim().toLowerCase().normalize("NFC");
  if (!w) return [];
  const en = VI_INGREDIENTS[w] ?? PLAIN.get(normalizeVi(w)) ?? [];
  return [...new Set([normalizeVi(w), ...en.map(normalizeVi)])];
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** True when `term` appears in `text` (both normalised) as a whole word or phrase, plural allowed. */
export const hasTerm = (text: string, term: string) => new RegExp(`(^|[^a-z0-9])${esc(term)}(e?s)?([^a-z0-9]|$)`).test(text);
