/**
 * Experience registry — the single typed configuration for every K's Experience module.
 *
 * Principle: one discovery engine, six experiences. Every module reuses the same shell, navigation
 * positions, catalogue → detail → "where to find it in HCMC" → passport pattern, accounts and admin;
 * a module only supplies configuration (names, terminology, categories, filters, pricing units,
 * passport terms) plus specialised extensions. Vietnamese Food is the reference implementation.
 *
 * Only modules that are implemented AND enabled can be selected (see isSelectable). Feature flags can
 * never make an unfinished module look functional. See docs/EXPERIENCE_ENGINE.md.
 */
import { appearanceVars, type Appearance, type NeonColour } from "@/lib/appearance";
import type { DictKey } from "@/lib/i18n/dict";
import type { Locale } from "@/lib/i18n/dict";

export const EXPERIENCE_IDS = ["food", "bars", "coffee", "spa", "beauty", "shopping", "sport"] as const;
export type ExperienceId = (typeof EXPERIENCE_IDS)[number];

/** Bilingual text (EN default, VI). */
export interface L { en: string; vi: string }
export const loc = (l: L, locale: Locale) => l[locale];

export type ExperienceStatus = "active" | "coming-soon" | "pilot-planned";


/** Navigation slots shared by every module — same positions, module-specific labels. */
export const EXPLORE_SHORT = { en: "Explore", vi: "Khám phá" };
export const NAV_SLOTS = ["map", "discover", "catalogue", "nearby", "passport", "saved"] as const;
export type NavSlot = (typeof NAV_SLOTS)[number];

/** A module-specific attribute shown on cards, detail pages and filters (values live on items/offerings). */
export interface AttributeDef {
  id: string; label: L; kind: "text" | "list" | "number" | "boolean"; unit?: L;
  /** Controlled vocabulary (validated on import/admin; rendered as filter chips). */
  options?: { id: string; label: L }[];
  /** Shown in the module's filter drawer. */
  filterable?: boolean;
}
const o = (id: string, en: string, vi: string) => ({ id, label: { en, vi } });

export interface ExperienceModule {
  id: ExperienceId;
  /** Kept for existing callers (header chip, Settings). */
  labelKey: DictKey;
  name: L;
  status: ExperienceStatus;
  /** D176: folded into another module (Coffee → Vietnamese Food). Hidden everywhere unless its flag is on (test builds). */
  retired?: boolean;
  icon: string;
  /** true once the module's screens exist. Unimplemented modules are never selectable, whatever the flag says. */
  implemented: boolean;
  /** Env flag that must be "1" to enable an implemented, not-yet-active module (null = no flag needed). */
  featureFlag: string | null;
  /** Extra navigation entries for this module only. */
  extraNav?: ExtraNav[];
  /** Visual identity: accent colour for markers, medallion rings and category dots (= theme.accent). */
  accent: string;
  /** PO decision: open this pilot to everyone without a flag (shown with a "Pilot" badge). */
  enabledByDefault?: boolean;
  /** Route prefix for the module's screens ("/" for Food; planned prefixes for the others). */
  basePath: string;
  /** Module-specific labels for the shared navigation slots (and short labels for the mobile tab bar). */
  navLabels: Record<NavSlot, L>;
  navShort: Partial<Record<NavSlot, L>>;
  /** Routes of the shared slots. Food keeps its historical URLs; other modules live under basePath. */
  routes: Record<NavSlot, string> & { item: string; establishment: string };
  /** Item fields the shared search matches (accent-insensitive). */
  searchable: ("nameVi" | "nameEn" | "altNames" | "description" | `attr:${string}`)[];
  /** Item attributes (definitions; values live on items — e.g. a drink's preparation). */
  attributes: AttributeDef[];
  /** Establishment attributes (values live on establishments — e.g. a café's Wi-Fi). Never mixed with item attributes. */
  establishmentAttributes: AttributeDef[];
  /** Catalogue configuration: attributes shown on cards, sort options. */
  catalogue: { cardAttributes: string[]; sorts: ("name" | "availability")[] };
  /** Detail-page sections, in order. "offerings" = the shared "where to find it in HCMC" block. */
  detailSections: { id: string; title: L; attributes?: string[] }[];
  /** What establishments offer in this module. */
  offerings: L[];
  /** Terminology used by shared components (catalogue cards, establishment cards, passport). */
  terms: { item: L; items: L; establishment: L; establishments: L; findIn: L; completed: L; note: L };
  /** "vietnam-origins" = culinary origin map (Food only); "hcmc" = HCMC establishment map. */
  map: { layers: ("vietnam-origins" | "hcmc-establishments")[] };
  /** Planned top-level categories (structure only — no items are invented here). */
  categories: { id: string; name: L }[];
  /** Pilot sub-categories (Sport: Pickleball, Pilates). */
  pilots?: { id: string; name: L; offerings: L }[];
  /** Filter definition ids (shared ids where possible; specialised ones prefixed by module). */
  filters: string[];
  /** Price units an offering can be quoted in. */
  pricingUnits: ("item" | "drink" | "cup" | "session" | "hour" | "class" | "package" | "court-hour")[];
  passport: { name: L; summary: L };
}

/** A rendered navigation entry (built from the shared slots — same positions in every module). */
export interface NavItem { slot: NavSlot | string; href: string; label: L; short: L; icon: string; mobile: boolean }
/** A module-specific navigation entry inserted after a shared slot (Food: Hôm nay ăn gì?). */
/**
 * Pastel experience themes (PO decision): subtle background tint, soft selection colour, readable darker accent.
 * Applied by the app shell as CSS variables over the shared design tokens (globals.css), so every component
 * (buttons, chips, navigation, cards, markers) follows the active experience. Accents keep ≥ 4.5:1 contrast on the tint.
 */
export interface ExperienceTheme { name: string; accent: string; accentSoft: string; tint: string; tintDeep: string; soft: string; mid: string; line: string }
export const THEMES: Record<string, ExperienceTheme> = {
  food: { name: "sage green", accent: "#2F5A45", accentSoft: "#46705A", tint: "#F3F5EF", tintDeep: "#E8EDE2", soft: "#E0E9DA", mid: "#C3D2BC", line: "#DDE3D5" },
  bars: { name: "dusty lilac", accent: "#5E4B78", accentSoft: "#77639A", tint: "#F6F3F8", tintDeep: "#ECE6F1", soft: "#E8E1F0", mid: "#CFC3DD", line: "#E2DAEA" },
  coffee: { name: "warm milk-tea beige", accent: "#6E4F35", accentSoft: "#8A6A4E", tint: "#F8F3EC", tintDeep: "#EFE6DA", soft: "#EFE4D4", mid: "#DCCBB4", line: "#E6DACA" },
  beauty: { name: "peach rose", accent: "#8C4A3C", accentSoft: "#A6644F", tint: "#FCF4F0", tintDeep: "#F6E6DF", soft: "#F7E2D9", mid: "#E8C2B2", line: "#EEDAD1" },
  spa: { name: "pastel aqua", accent: "#2E6664", accentSoft: "#47817E", tint: "#F1F8F7", tintDeep: "#E3F0EE", soft: "#DDF0EE", mid: "#B7DCD9", line: "#D3E6E3" },
  shopping: { name: "soft blush", accent: "#8A4954", accentSoft: "#A6636E", tint: "#FBF4F4", tintDeep: "#F4E8E8", soft: "#F7E6E7", mid: "#EBC9CD", line: "#EDDCDD" },
  sport: { name: "fresh mint-cyan", accent: "#22665A", accentSoft: "#3A8274", tint: "#F0F8F6", tintDeep: "#E1F1ED", soft: "#DDF3EE", mid: "#B3E3D8", line: "#D0E8E2" },
};
/** CSS variables that re-tint the shared tokens for one experience. */
/** The experience's colour variables; Dark and Neon appearances (D177) re-tint the same variables. */
export const themeVars = (id: string, appearance: Appearance = "light", neon: NeonColour = "aqua"): Record<string, string> =>
  appearanceVars(THEMES[id] ?? THEMES.food, appearance, neon);

/** Slots kept in the module model (routes, labels) but not shown in the menu. */
export const HIDDEN_NAV_SLOTS: readonly NavSlot[] = ["discover", "catalogue"];

export interface ExtraNav { id: string; after: NavSlot; href: string; label: L; short: L; icon: string }
const SLOT_ICON: Record<NavSlot, string> = { map: "map", discover: "compass", catalogue: "book", nearby: "pin", passport: "stamp", saved: "bookmark" };

/** The module's navigation: shared slots and icons, module labels and routes. Saved stays shared. */
export const navFor = (m: ExperienceModule): NavItem[] =>
  NAV_SLOTS.flatMap((slot) => [
    // Mobile (PO decision): Discover lives inside Explore (Map | Discover switch), so the bottom bar is
    // Explore · [module extras, e.g. Eat today] · Catalogue · Nearby · Passport. Desktop keeps every slot.
    // D153 (PO): Discover and the Catalogue are not in the menu any more (its pages still work from links).
    ...(HIDDEN_NAV_SLOTS.includes(slot) ? [] : [{ slot, href: m.routes[slot], label: m.navLabels[slot], short: slot === "map" ? EXPLORE_SHORT : m.navShort[slot] ?? m.navLabels[slot], icon: SLOT_ICON[slot], mobile: slot !== "saved" && slot !== "discover" }]),
    ...(m.extraNav ?? []).filter((x) => x.after === slot).map((x) => ({ slot: x.id, href: x.href, label: x.label, short: x.short, icon: x.icon, mobile: true })),
  ]);


const routesFor = (base: string) => ({
  map: base, discover: `${base}discover/`, catalogue: `${base}catalogue/`, nearby: `${base}nearby/`, passport: `${base}passport/`,
  saved: "/saved/", item: `${base}item/`, establishment: `${base}nearby/`,
});
const SHORT = { map: { en: "Map", vi: "Bản đồ" }, catalogue: { en: "Catalogue", vi: "Danh mục" }, passport: { en: "Passport", vi: "Hộ chiếu" } };
const OFFERINGS_SECTION = (title: L) => ({ id: "offerings", title });

const SHARED_FILTERS = ["search", "category", "hcmc-area", "distance", "budget", "open-now", "verified-only"];
const nav = (map: L, catalogue: L, passport: L): Record<NavSlot, L> => ({
  map, discover: { en: "Discover", vi: "Khám phá" }, catalogue, nearby: { en: "Nearby", vi: "Gần đây" }, passport, saved: { en: "Saved", vi: "Đã lưu" },
});

export const EXPERIENCES: ExperienceModule[] = [
  {
    id: "food", labelKey: "exp.food", name: { en: "Vietnamese Food", vi: "Ẩm thực Việt Nam" }, status: "active", icon: "utensils",
    implemented: true, featureFlag: null, accent: "#2F5A45", /* D154: Eat today is not in the menu (its page works from links, e.g. "Find food near me") */ extraNav: [{ id: "inspo", after: "discover", href: "/inspo/", label: { en: "Inspo", vi: "Inspo" }, short: { en: "Inspo", vi: "Inspo" }, icon: "play" }], basePath: "/",
    navLabels: nav({ en: "Food Map", vi: "Bản đồ ẩm thực" }, { en: "Food Catalogue", vi: "Danh mục món ăn" }, { en: "Food Passport", vi: "Hộ chiếu ẩm thực" }),
    navShort: { map: { en: "Explore", vi: "Bản đồ" }, catalogue: { en: "Catalogue", vi: "Món ăn" }, passport: SHORT.passport },
    routes: { map: "/", discover: "/discover/", catalogue: "/catalogue/", nearby: "/nearby/", passport: "/passport/", saved: "/saved/", item: "/dishes/", establishment: "/places/" },
    searchable: ["nameVi", "nameEn", "altNames", "attr:ingredients"],
    attributes: [
      { id: "ingredients", label: { en: "Ingredients", vi: "Nguyên liệu" }, kind: "list" },
      { id: "taste", label: { en: "Taste", vi: "Hương vị" }, kind: "list" },
      { id: "spice", label: { en: "Spice", vi: "Độ cay" }, kind: "number" },
      { id: "dietary", label: { en: "Dietary", vi: "Chế độ ăn" }, kind: "list" },
      { id: "origin", label: { en: "Origin", vi: "Xuất xứ" }, kind: "text" },
    ],
    // Food's establishment fields (venue type, price range, hours) are typed columns of the Food extension.
    establishmentAttributes: [],
    catalogue: { cardAttributes: ["origin"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "origin", title: { en: "Origin", vi: "Xuất xứ" }, attributes: ["origin"] },
      { id: "profile", title: { en: "Ingredients & taste", vi: "Nguyên liệu & hương vị" }, attributes: ["ingredients", "taste", "spice", "dietary"] },
      OFFERINGS_SECTION({ en: "Where to eat it in Ho Chi Minh City", vi: "Ăn ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Dishes served", vi: "Món phục vụ" }],
    terms: {
      item: { en: "dish", vi: "món" }, items: { en: "dishes", vi: "món ăn" }, establishment: { en: "restaurant", vi: "quán" }, establishments: { en: "restaurants", vi: "quán ăn" },
      findIn: { en: "Where to eat it in Ho Chi Minh City", vi: "Ăn ở đâu tại TP.HCM" }, completed: { en: "Tried", vi: "Đã thử" }, note: { en: "Tasting note", vi: "Ghi chú nếm thử" },
    },
    map: { layers: ["vietnam-origins", "hcmc-establishments"] },
    categories: [{ id: "savory", name: { en: "Savory", vi: "Món mặn" } }, { id: "sweet", name: { en: "Sweet", vi: "Món ngọt" } }, { id: "snack", name: { en: "Snack", vi: "Ăn vặt" } }],
    filters: [...SHARED_FILTERS, "food:region", "food:province", "food:dish-type", "food:taste", "food:spice", "food:dietary", "food:meal-time"],
    pricingUnits: ["item"],
    passport: { name: { en: "Food Passport", vi: "Hộ chiếu ẩm thực" }, summary: { en: "Dishes tried · culinary regions", vi: "Món đã thử · vùng ẩm thực" } },
  },
  {
    id: "bars", labelKey: "exp.bars", name: { en: "Bars", vi: "Quán bar" }, status: "coming-soon", icon: "wine",
    implemented: true, featureFlag: "NEXT_PUBLIC_FEATURE_BARS", enabledByDefault: true, accent: "#5E4B78", basePath: "/bars/",
    navLabels: nav({ en: "Bar Map", vi: "Bản đồ quán bar" }, { en: "Drinks Catalogue", vi: "Danh mục đồ uống" }, { en: "Bar Passport", vi: "Hộ chiếu quán bar" }),
    navShort: SHORT,
    routes: routesFor("/bars/"),
    searchable: ["nameVi", "nameEn", "altNames", "attr:ingredients"],
    attributes: [
      { id: "ingredients", label: { en: "Ingredients", vi: "Thành phần" }, kind: "list" },
      { id: "taste", label: { en: "Taste", vi: "Hương vị" }, kind: "list", filterable: true, options: [o("sweet", "Sweet", "Ngọt"), o("sour", "Sour", "Chua"), o("bitter", "Bitter", "Đắng"), o("herbal", "Herbal", "Thảo mộc"), o("fruity", "Fruity", "Trái cây"), o("strong", "Strong", "Đậm"), o("creamy", "Creamy", "Béo")] },
      { id: "abv", label: { en: "Alcohol content", vi: "Nồng độ cồn" }, kind: "text", unit: { en: "", vi: "" }, filterable: true, options: [o("none", "Alcohol-free", "Không cồn"), o("low", "Low", "Nhẹ"), o("medium", "Medium", "Vừa"), o("high", "High", "Mạnh")] },
    ],
    establishmentAttributes: [
      { id: "barTypes", label: { en: "Bar type", vi: "Loại quán" }, kind: "list", filterable: true, options: [o("cocktail-bar", "Cocktail bar", "Cocktail bar"), o("wine-bar", "Wine bar", "Quán rượu vang"), o("craft-beer", "Craft beer", "Bia thủ công"), o("rooftop", "Rooftop", "Sân thượng"), o("speakeasy", "Speakeasy", "Speakeasy"), o("hotel-bar", "Hotel bar", "Bar khách sạn")] },
      { id: "atmosphere", label: { en: "Atmosphere", vi: "Không khí" }, kind: "list", filterable: true, options: [o("quiet", "Quiet", "Yên tĩnh"), o("lively", "Lively", "Sôi động"), o("live-music", "Live music", "Nhạc sống"), o("view", "City view", "View thành phố")] },
      { id: "smoking", label: { en: "Smoking policy", vi: "Hút thuốc" }, kind: "text", options: [o("no-smoking", "No smoking", "Không hút thuốc"), o("smoking-area", "Smoking area", "Khu hút thuốc"), o("smoking-allowed", "Smoking allowed", "Cho phép hút thuốc")] },
      /** Parent brand of a branch (each physical branch is its own establishment). */
      { id: "brand", label: { en: "Brand", vi: "Thương hiệu" }, kind: "text" },
    ],
    catalogue: { cardAttributes: ["taste", "abv"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "profile", title: { en: "Ingredients & taste", vi: "Thành phần & hương vị" }, attributes: ["ingredients", "taste", "abv"] },
      OFFERINGS_SECTION({ en: "Where to drink it in Ho Chi Minh City", vi: "Uống ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Drinks", vi: "Đồ uống" }],
    terms: {
      item: { en: "drink", vi: "đồ uống" }, items: { en: "drinks", vi: "đồ uống" }, establishment: { en: "bar", vi: "quán bar" }, establishments: { en: "bars", vi: "quán bar" },
      findIn: { en: "Where to drink it in Ho Chi Minh City", vi: "Uống ở đâu tại TP.HCM" }, completed: { en: "Tasted", vi: "Đã thử" }, note: { en: "Tasting note", vi: "Ghi chú nếm thử" },
    },
    map: { layers: ["hcmc-establishments"] },
    categories: [
      { id: "classic-cocktail", name: { en: "Classic cocktails", vi: "Cocktail kinh điển" } }, { id: "signature-cocktail", name: { en: "Signature cocktails", vi: "Cocktail đặc trưng" } },
      { id: "wine", name: { en: "Wine", vi: "Rượu vang" } }, { id: "beer", name: { en: "Beer", vi: "Bia" } }, { id: "mocktail", name: { en: "Mocktails", vi: "Mocktail" } },
    ],
    filters: [...SHARED_FILTERS, "bars:drink-type", "bars:taste", "bars:alcohol-content", "bars:atmosphere"],
    pricingUnits: ["drink"],
    passport: { name: { en: "Bar Passport", vi: "Hộ chiếu quán bar" }, summary: { en: "Drinks tasted · bars visited", vi: "Đồ uống đã thử · quán đã ghé" } },
  },
  {
    id: "coffee", labelKey: "exp.coffee", name: { en: "Coffee", vi: "Cà phê" }, status: "coming-soon", icon: "coffee",
    // Reference pilot of the shared engine: screens exist; selectable only with NEXT_PUBLIC_FEATURE_COFFEE=1.
    // D176 (PO): coffee is now part of Vietnamese Food (Drinks); this module is retired on the live site.
    implemented: true, featureFlag: "NEXT_PUBLIC_FEATURE_COFFEE", enabledByDefault: false, retired: true, accent: "#6E4F35", basePath: "/coffee/",
    navLabels: nav({ en: "Café Map", vi: "Bản đồ cà phê" }, { en: "Coffee Catalogue", vi: "Danh mục cà phê" }, { en: "Coffee Passport", vi: "Hộ chiếu cà phê" }),
    navShort: SHORT,
    routes: routesFor("/coffee/"),
    searchable: ["nameVi", "nameEn", "altNames", "attr:preparation"],
    // Drinks are catalogue items; café characteristics are establishment attributes (below). Never mix them.
    attributes: [
      { id: "coffeeType", label: { en: "Base", vi: "Thành phần chính" }, kind: "text", filterable: true, options: [o("robusta", "Robusta", "Robusta"), o("arabica", "Arabica", "Arabica"), o("blend", "Blend", "Pha trộn"), o("matcha", "Matcha", "Matcha"), o("tea", "Tea", "Trà"), o("none", "No coffee", "Không cà phê")] },
      { id: "flavour", label: { en: "Flavour", vi: "Hương vị" }, kind: "list", filterable: true, options: [o("strong", "Strong", "Đậm"), o("sweet", "Sweet", "Ngọt"), o("milky", "Milky", "Nhiều sữa"), o("salty", "Salty", "Mặn"), o("fruity", "Fruity", "Trái cây"), o("creamy", "Creamy", "Béo"), o("bitter", "Bitter", "Đắng")] },
      { id: "preparation", label: { en: "Preparation", vi: "Cách pha" }, kind: "text", filterable: true, options: [o("phin", "Phin filter", "Pha phin"), o("espresso", "Espresso machine", "Pha máy"), o("pour-over", "Pour-over", "Pour-over"), o("cold-brew", "Cold brew", "Ủ lạnh"), o("whisked", "Whisked", "Đánh bọt"), o("brewed", "Brewed / steeped", "Pha / ủ")] },
      { id: "served", label: { en: "Served", vi: "Phục vụ" }, kind: "list", filterable: true, options: [o("hot", "Hot", "Nóng"), o("iced", "Iced", "Đá")] },
    ],
    establishmentAttributes: [
      { id: "cafeTypes", label: { en: "Café type", vi: "Loại quán" }, kind: "list", filterable: true, options: [o("book", "Book café", "Cà phê sách"), o("working", "Working café", "Cà phê làm việc"), o("garden", "Garden café", "Cà phê sân vườn"), o("concept", "Concept café", "Cà phê concept"), o("scenic", "Scenic café", "Cà phê view đẹp"), o("specialty", "Speciality coffee shop", "Cà phê đặc sản"), o("traditional", "Traditional café", "Cà phê truyền thống")] },
      { id: "wifi", label: { en: "Wi-Fi", vi: "Wi-Fi" }, kind: "boolean", filterable: true },
      { id: "powerSockets", label: { en: "Power sockets", vi: "Ổ cắm điện" }, kind: "boolean", filterable: true },
      { id: "seating", label: { en: "Seating", vi: "Chỗ ngồi" }, kind: "list", filterable: true, options: [o("indoor", "Indoor", "Trong nhà"), o("outdoor", "Outdoor", "Ngoài trời"), o("rooftop", "Rooftop", "Sân thượng"), o("sidewalk", "Sidewalk", "Vỉa hè"), o("large-tables", "Large tables", "Bàn lớn")] },
      { id: "noise", label: { en: "Noise level", vi: "Độ ồn" }, kind: "text", filterable: true, options: [o("quiet", "Quiet", "Yên tĩnh"), o("moderate", "Moderate", "Vừa phải"), o("lively", "Lively", "Nhộn nhịp")] },
      { id: "smoking", label: { en: "Smoking policy", vi: "Hút thuốc" }, kind: "text", options: [o("no-smoking", "No smoking", "Không hút thuốc"), o("smoking-area", "Smoking area", "Khu hút thuốc"), o("smoking-allowed", "Smoking allowed", "Cho phép hút thuốc")] },
    ],
    catalogue: { cardAttributes: ["coffeeType", "preparation"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "profile", title: { en: "Coffee type & flavour", vi: "Loại & hương vị" }, attributes: ["coffeeType", "flavour"] },
      { id: "preparation", title: { en: "Preparation", vi: "Cách pha" }, attributes: ["preparation", "served"] },
      OFFERINGS_SECTION({ en: "Where to try it in Ho Chi Minh City", vi: "Thưởng thức ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Coffee drinks", vi: "Đồ uống cà phê" }, { en: "Work-friendly seating", vi: "Chỗ ngồi làm việc" }],
    terms: {
      item: { en: "coffee", vi: "món cà phê" }, items: { en: "coffees", vi: "món cà phê" }, establishment: { en: "café", vi: "quán cà phê" }, establishments: { en: "cafés", vi: "quán cà phê" },
      findIn: { en: "Where to try it in Ho Chi Minh City", vi: "Thưởng thức ở đâu tại TP.HCM" }, completed: { en: "Tried", vi: "Đã thử" }, note: { en: "Tasting note", vi: "Ghi chú nếm thử" },
    },
    map: { layers: ["hcmc-establishments"] },
    categories: [
      { id: "vietnamese-coffee", name: { en: "Traditional Vietnamese coffee", vi: "Cà phê Việt truyền thống" } }, { id: "espresso", name: { en: "Espresso-based", vi: "Pha máy" } },
      { id: "specialty", name: { en: "Speciality coffee", vi: "Cà phê đặc sản" } }, { id: "cold-brew", name: { en: "Cold brew", vi: "Cold brew" } },
      { id: "matcha", name: { en: "Matcha", vi: "Matcha" } }, { id: "tea", name: { en: "Tea", vi: "Trà" } }, { id: "non-coffee", name: { en: "Non-coffee", vi: "Không cà phê" } },
    ],
    filters: [...SHARED_FILTERS, "coffee:drink-type", "coffee:preparation", "coffee:work-friendly", "coffee:ambience"],
    pricingUnits: ["cup"],
    passport: { name: { en: "Coffee Passport", vi: "Hộ chiếu cà phê" }, summary: { en: "Coffees tried · cafés visited", vi: "Cà phê đã thử · quán đã ghé" } },
  },
  {
    id: "spa", labelKey: "exp.spa", name: { en: "Spa & wellness", vi: "Spa & chăm sóc sức khỏe" }, status: "coming-soon", icon: "flower",
    implemented: true, featureFlag: "NEXT_PUBLIC_FEATURE_SPA", enabledByDefault: true, accent: "#2E6664", basePath: "/spa/",
    navLabels: nav({ en: "Spa Map", vi: "Bản đồ spa" }, { en: "Treatment Catalogue", vi: "Danh mục liệu trình" }, { en: "Wellness Passport", vi: "Hộ chiếu chăm sóc" }),
    navShort: SHORT,
    routes: routesFor("/spa/"),
    searchable: ["nameVi", "nameEn", "altNames", "description"],
    attributes: [
      { id: "treatmentType", label: { en: "Treatment", vi: "Liệu trình" }, kind: "text" },
      { id: "durationMin", label: { en: "Typical duration", vi: "Thời lượng thường gặp" }, kind: "text", unit: { en: "min", vi: "phút" } },
      { id: "focus", label: { en: "Focus", vi: "Tác dụng" }, kind: "list", filterable: true, options: [o("relaxation", "Relaxation", "Thư giãn"), o("pain-relief", "Muscle relief", "Giảm đau cơ"), o("skin", "Skin", "Da"), o("hair-scalp", "Hair & scalp", "Tóc & da đầu"), o("nails", "Nails", "Móng"), o("wellbeing", "Wellbeing", "Sức khỏe tổng thể")] },
    ],
    establishmentAttributes: [
      { id: "spaTypes", label: { en: "Venue type", vi: "Loại cơ sở" }, kind: "list", filterable: true, options: [o("day-spa", "Day spa", "Day spa"), o("hotel-spa", "Hotel spa", "Spa khách sạn"), o("head-spa", "Head spa", "Gội đầu dưỡng sinh"), o("wellness-centre", "Wellness centre", "Trung tâm chăm sóc sức khỏe")] },
      { id: "privateRooms", label: { en: "Private rooms", vi: "Phòng riêng" }, kind: "boolean", filterable: true },
      { id: "couplesRoom", label: { en: "Couples' room", vi: "Phòng đôi" }, kind: "boolean", filterable: true },
      { id: "shower", label: { en: "Shower", vi: "Phòng tắm" }, kind: "boolean" },
    ],
    catalogue: { cardAttributes: ["durationMin"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "treatment", title: { en: "Treatment", vi: "Liệu trình" }, attributes: ["treatmentType", "durationMin", "focus"] },
      OFFERINGS_SECTION({ en: "Where to experience it in Ho Chi Minh City", vi: "Trải nghiệm ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Treatments", vi: "Liệu trình" }, { en: "Packages", vi: "Gói dịch vụ" }],
    terms: {
      item: { en: "treatment", vi: "liệu trình" }, items: { en: "treatments", vi: "liệu trình" }, establishment: { en: "spa", vi: "spa" }, establishments: { en: "spas", vi: "spa" },
      findIn: { en: "Where to experience it in Ho Chi Minh City", vi: "Trải nghiệm ở đâu tại TP.HCM" }, completed: { en: "Experienced", vi: "Đã trải nghiệm" }, note: { en: "Personal note", vi: "Ghi chú cá nhân" },
    },
    map: { layers: ["hcmc-establishments"] },
    categories: [
      { id: "massage", name: { en: "Massage", vi: "Massage" } }, { id: "head-spa", name: { en: "Head spa", vi: "Gội đầu dưỡng sinh" } }, { id: "facial", name: { en: "Facial", vi: "Chăm sóc da mặt" } },
      { id: "nails", name: { en: "Nail treatments", vi: "Làm móng" } }, { id: "hair", name: { en: "Hair treatments", vi: "Chăm sóc tóc" } }, { id: "body-care", name: { en: "Body care", vi: "Chăm sóc cơ thể" } },
      { id: "wellness", name: { en: "Wellness treatments", vi: "Liệu pháp sức khỏe" } },
    ],
    filters: [...SHARED_FILTERS, "spa:treatment-type", "spa:duration", "spa:package"],
    pricingUnits: ["session", "package"],
    passport: { name: { en: "Wellness Passport", vi: "Hộ chiếu chăm sóc" }, summary: { en: "Treatments · spas visited", vi: "Liệu trình · spa đã ghé" } },
  },
  {
    // D103 split from Spa & wellness; D109 (PO 2026-11-30 "build nail and beauty"): built as an open pilot like Spa —
    // sourced service catalogue, no researched venues yet (empty map/nearby until research adds them; never invented).
    id: "beauty", labelKey: "exp.beauty", name: { en: "Nail & beauty", vi: "Làm móng & làm đẹp" }, status: "coming-soon", icon: "sparkles",
    implemented: true, featureFlag: "NEXT_PUBLIC_FEATURE_BEAUTY", enabledByDefault: true, accent: "#8C4A3C", basePath: "/beauty/",
    navLabels: nav({ en: "Beauty Map", vi: "Bản đồ làm đẹp" }, { en: "Service Catalogue", vi: "Danh mục dịch vụ" }, { en: "Beauty Passport", vi: "Hộ chiếu làm đẹp" }),
    navShort: SHORT,
    routes: routesFor("/beauty/"),
    searchable: ["nameVi", "nameEn", "altNames", "description"],
    attributes: [
      { id: "serviceType", label: { en: "Service", vi: "Dịch vụ" }, kind: "text" },
    ],
    establishmentAttributes: [
      { id: "beautyTypes", label: { en: "Venue type", vi: "Loại cơ sở" }, kind: "list", filterable: true, options: [o("nail-salon", "Nail salon", "Tiệm nail"), o("hair-salon", "Hair salon", "Salon tóc"), o("lash-brow", "Lashes & brows", "Nối mi & chân mày")] },
      { id: "walkIn", label: { en: "Walk-ins welcome", vi: "Nhận khách vãng lai" }, kind: "boolean", filterable: true },
    ],
    catalogue: { cardAttributes: ["serviceType"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "service", title: { en: "Service", vi: "Dịch vụ" }, attributes: ["serviceType"] },
      OFFERINGS_SECTION({ en: "Where to get it in Ho Chi Minh City", vi: "Làm ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Services", vi: "Dịch vụ" }],
    terms: {
      item: { en: "service", vi: "dịch vụ" }, items: { en: "services", vi: "dịch vụ" }, establishment: { en: "salon", vi: "tiệm" }, establishments: { en: "salons", vi: "tiệm" },
      findIn: { en: "Where to get it in Ho Chi Minh City", vi: "Làm ở đâu tại TP.HCM" }, completed: { en: "Tried", vi: "Đã thử" }, note: { en: "Personal note", vi: "Ghi chú cá nhân" },
    },
    map: { layers: ["hcmc-establishments"] },
    categories: [
      { id: "nails", name: { en: "Nails", vi: "Làm móng" } }, { id: "hair", name: { en: "Hair", vi: "Làm tóc" } }, { id: "lash-brow", name: { en: "Lashes & brows", vi: "Mi & chân mày" } },
    ],
    filters: SHARED_FILTERS,
    pricingUnits: ["session", "package"],
    passport: { name: { en: "Beauty Passport", vi: "Hộ chiếu làm đẹp" }, summary: { en: "Services tried · salons visited", vi: "Dịch vụ đã thử · tiệm đã ghé" } },
  },
  {
    // D110 (PO 2026-11-30 "build other experience module as well if it missing"): built as an open pilot like Nail &
    // beauty — Vietnamese-made things to buy, each from a published reference; no researched stores yet (none invented).
    id: "shopping", labelKey: "exp.shopping", name: { en: "Shopping", vi: "Mua sắm" }, status: "coming-soon", icon: "bag",
    implemented: true, featureFlag: "NEXT_PUBLIC_FEATURE_SHOPPING", enabledByDefault: true, accent: "#8A4954", basePath: "/shopping/",
    navLabels: nav({ en: "Shopping Map", vi: "Bản đồ mua sắm" }, { en: "Shopping Catalogue", vi: "Danh mục mua sắm" }, { en: "Shopping Passport", vi: "Hộ chiếu mua sắm" }),
    navShort: SHORT,
    routes: routesFor("/shopping/"),
    searchable: ["nameVi", "nameEn", "altNames", "description"],
    attributes: [
      { id: "productType", label: { en: "What it is", vi: "Là gì" }, kind: "text" },
      { id: "madeIn", label: { en: "Traditionally from", vi: "Xuất xứ truyền thống" }, kind: "text" },
    ],
    establishmentAttributes: [
      { id: "storeTypes", label: { en: "Store type", vi: "Loại cửa hàng" }, kind: "list", filterable: true, options: [o("market", "Market", "Chợ"), o("boutique", "Boutique", "Cửa hàng thời trang"), o("craft-shop", "Craft shop", "Cửa hàng thủ công"), o("speciality-food", "Speciality food", "Đặc sản")] },
    ],
    catalogue: { cardAttributes: ["productType"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "product", title: { en: "About it", vi: "Giới thiệu" }, attributes: ["productType", "madeIn"] },
      OFFERINGS_SECTION({ en: "Where to find it in Ho Chi Minh City", vi: "Tìm ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Products", vi: "Sản phẩm" }],
    terms: {
      item: { en: "product", vi: "sản phẩm" }, items: { en: "products", vi: "sản phẩm" }, establishment: { en: "store", vi: "cửa hàng" }, establishments: { en: "stores", vi: "cửa hàng" },
      findIn: { en: "Where to find it in Ho Chi Minh City", vi: "Tìm ở đâu tại TP.HCM" }, completed: { en: "Bought", vi: "Đã mua" }, note: { en: "Personal note", vi: "Ghi chú cá nhân" },
    },
    map: { layers: ["hcmc-establishments"] },
    categories: [
      { id: "fashion", name: { en: "Fashion & textiles", vi: "Thời trang & vải" } }, { id: "crafts", name: { en: "Crafts & art", vi: "Thủ công & nghệ thuật" } },
      { id: "food-gifts", name: { en: "Food gifts", vi: "Đặc sản làm quà" } },
    ],
    filters: SHARED_FILTERS,
    pricingUnits: ["item"],
    passport: { name: { en: "Shopping Passport", vi: "Hộ chiếu mua sắm" }, summary: { en: "Things bought · stores visited", vi: "Đã mua · cửa hàng đã ghé" } },
  },
  {
    id: "sport", labelKey: "exp.sport", name: { en: "Sport", vi: "Thể thao" }, status: "pilot-planned", icon: "activity",
    implemented: true, featureFlag: "NEXT_PUBLIC_FEATURE_SPORT", enabledByDefault: true, accent: "#22665A", basePath: "/sport/",
    navLabels: nav({ en: "Sport Map", vi: "Bản đồ thể thao" }, { en: "Activity Catalogue", vi: "Danh mục hoạt động" }, { en: "Sport Passport", vi: "Hộ chiếu thể thao" }),
    navShort: SHORT,
    routes: routesFor("/sport/"),
    searchable: ["nameVi", "nameEn", "altNames", "attr:equipment"],
    attributes: [
      { id: "sport", label: { en: "Sport", vi: "Môn" }, kind: "text", options: [o("pickleball", "Pickleball", "Pickleball"), o("pilates", "Pilates", "Pilates")] },
      { id: "format", label: { en: "Format", vi: "Hình thức" }, kind: "list", filterable: true, options: [o("court-rental", "Court rental", "Thuê sân"), o("coaching", "Coaching", "Huấn luyện"), o("social", "Social sessions", "Giao lưu"), o("equipment-rental", "Equipment rental", "Thuê dụng cụ"), o("trial", "Trial session", "Buổi tập thử"), o("private", "Private session", "Tập riêng"), o("group", "Group class", "Lớp nhóm")] },
      { id: "equipment", label: { en: "Equipment", vi: "Dụng cụ" }, kind: "list", filterable: true, options: [o("reformer", "Reformer", "Reformer"), o("mat", "Mat", "Mat"), o("cadillac", "Cadillac", "Cadillac"), o("chair", "Chair", "Chair"), o("barrel", "Barrel", "Barrel"), o("paddle-ball", "Paddle & ball", "Vợt & bóng")] },
      { id: "level", label: { en: "Level", vi: "Trình độ" }, kind: "list", filterable: true, options: [o("beginner", "Beginner", "Mới bắt đầu"), o("intermediate", "Intermediate", "Trung bình"), o("advanced", "Advanced", "Nâng cao"), o("all-levels", "All levels", "Mọi trình độ")] },
    ],
    establishmentAttributes: [
      { id: "venueKinds", label: { en: "Venue", vi: "Cơ sở" }, kind: "list", filterable: true, options: [o("pickleball-courts", "Pickleball courts", "Sân pickleball"), o("sports-club", "Sports club", "Câu lạc bộ thể thao"), o("pilates-studio", "Pilates studio", "Studio Pilates")] },
      { id: "indoorOutdoor", label: { en: "Indoor / outdoor", vi: "Trong nhà / ngoài trời" }, kind: "list", filterable: true, options: [o("indoor", "Indoor", "Trong nhà"), o("outdoor", "Outdoor", "Ngoài trời")] },
      { id: "courtSurface", label: { en: "Court surface", vi: "Mặt sân" }, kind: "text", options: [o("acrylic", "Acrylic", "Acrylic"), o("concrete", "Concrete", "Bê tông"), o("modular", "Modular tiles", "Tấm ghép"), o("other", "Other", "Khác")] },
      { id: "facilities", label: { en: "Facilities", vi: "Tiện ích" }, kind: "list", filterable: true, options: [o("shower", "Shower", "Phòng tắm"), o("changing-room", "Changing room", "Phòng thay đồ"), o("parking", "Parking", "Chỗ đậu xe"), o("lockers", "Lockers", "Tủ đồ")] },
      { id: "instructorLanguages", label: { en: "Instructor languages", vi: "Ngôn ngữ huấn luyện viên" }, kind: "list", filterable: true, options: [o("vi", "Vietnamese", "Tiếng Việt"), o("en", "English", "Tiếng Anh")] },
    ],
    catalogue: { cardAttributes: ["sport", "level"], sorts: ["name", "availability"] },
    detailSections: [
      { id: "activity", title: { en: "Format, equipment & level", vi: "Hình thức, dụng cụ & trình độ" }, attributes: ["sport", "format", "equipment", "level"] },
      OFFERINGS_SECTION({ en: "Where to practise it in Ho Chi Minh City", vi: "Tập ở đâu tại TP.HCM" }),
    ],
    offerings: [{ en: "Courts", vi: "Sân" }, { en: "Coaching", vi: "Huấn luyện" }, { en: "Classes", vi: "Lớp học" }, { en: "Trial sessions", vi: "Buổi tập thử" }],
    terms: {
      item: { en: "activity", vi: "hoạt động" }, items: { en: "activities", vi: "hoạt động" }, establishment: { en: "studio or court", vi: "phòng tập hoặc sân" }, establishments: { en: "studios and courts", vi: "phòng tập và sân" },
      findIn: { en: "Where to practise it in Ho Chi Minh City", vi: "Tập ở đâu tại TP.HCM" }, completed: { en: "Attended", vi: "Đã tham gia" }, note: { en: "Training note", vi: "Ghi chú tập luyện" },
    },
    map: { layers: ["hcmc-establishments"] },
    categories: [{ id: "pickleball", name: { en: "Pickleball", vi: "Pickleball" } }, { id: "pilates", name: { en: "Pilates", vi: "Pilates" } }],
    pilots: [
      { id: "pickleball", name: { en: "Pickleball", vi: "Pickleball" }, offerings: { en: "Courts · Coaching · Social games · Equipment rental", vi: "Sân · Huấn luyện · Giao lưu · Thuê dụng cụ" } },
      { id: "pilates", name: { en: "Pilates", vi: "Pilates" }, offerings: { en: "Studios · Instructors · Classes · Trial sessions", vi: "Studio · Huấn luyện viên · Lớp học · Buổi tập thử" } },
    ],
    filters: [
      ...SHARED_FILTERS, "sport:type", "sport:level", "sport:trial", "sport:private-or-group", "sport:facilities", "sport:instructor-language", "sport:instructor-certification",
      "pickleball:equipment-rental", "pickleball:indoor-outdoor", "pickleball:court-surface", "pickleball:court-availability",
      "pilates:reformer", "pilates:mat", "pilates:cadillac-chair-barrel", "pilates:class-size",
    ],
    pricingUnits: ["session", "class", "package", "court-hour"],
    passport: { name: { en: "Sport Passport", vi: "Hộ chiếu thể thao" }, summary: { en: "Sports tried · studios & courts", vi: "Môn đã thử · phòng tập & sân" } },
  },
];

/** Reads a public feature flag (only NEXT_PUBLIC_* flags reach the browser). */
function flagOn(name: string | null): boolean {
  if (!name) return false;
  const v: Record<string, string | undefined> = {
    NEXT_PUBLIC_FEATURE_BARS: process.env.NEXT_PUBLIC_FEATURE_BARS,
    NEXT_PUBLIC_FEATURE_COFFEE: process.env.NEXT_PUBLIC_FEATURE_COFFEE,
    NEXT_PUBLIC_FEATURE_SPA: process.env.NEXT_PUBLIC_FEATURE_SPA,
    NEXT_PUBLIC_FEATURE_SPORT: process.env.NEXT_PUBLIC_FEATURE_SPORT,
  };
  return v[name] === "1";
}

/**
 * A module can be chosen only when it is implemented AND (active, opened by the PO as a pilot, or switched on
 * by its flag). Unimplemented modules are never selectable.
 */
export const isSelectable = (e: ExperienceModule, flags: (name: string | null) => boolean = flagOn) =>
  e.implemented && (e.status === "active" || Boolean(e.enabledByDefault) || flags(e.featureFlag));

/** Selectable but not yet a full module → labelled "Pilot" in Settings. */
export const isPilot = (e: ExperienceModule, flags: (name: string | null) => boolean = flagOn) => isSelectable(e, flags) && e.status !== "active";

/**
 * S6-06 — the ONE release state of a module, as people meet it. The app (Settings badges, module pages) and the
 * public status feed (`/hub/snapshot.json`) both read this, so they can never disagree. `status` on the registry
 * entry is only the planned lifecycle; on its own it is not what the build ships (a coming-soon module the PO opened
 * as a pilot is a pilot).
 *   live        — a full module, selectable (Food)
 *   pilot       — selectable, labelled "Pilot"
 *   planned     — not selectable yet; a pilot is planned
 *   coming-soon — not selectable yet
 */
export type ReleaseState = "live" | "pilot" | "planned" | "coming-soon";
export const releaseState = (e: ExperienceModule, flags: (name: string | null) => boolean = flagOn): ReleaseState =>
  !isSelectable(e, flags) ? (e.status === "pilot-planned" ? "planned" : "coming-soon") : e.status === "active" ? "live" : "pilot";

/** The non-Food module whose basePath starts this path (e.g. "/coffee/catalogue/" → coffee), if any. */
export const moduleForPath = (path: string) => EXPERIENCES.find((e) => e.basePath !== "/" && path.startsWith(e.basePath));

/** The module to render: falls back to Food if the stored id is unknown or not selectable. */
/** D176: retired modules are not listed anywhere unless switched on by their flag. */
export const isListed = (e: ExperienceModule, flags: (name: string | null) => boolean = flagOn) => !e.retired || isSelectable(e, flags);

export const getExperience = (id: ExperienceId | string) => {
  const e = EXPERIENCES.find((x) => x.id === id);
  return e && isSelectable(e) ? e : EXPERIENCES[0];
};
