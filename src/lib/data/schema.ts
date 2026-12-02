import { z } from "zod";

/* ---------------------------------------------------------------------------------------------
 * Controlled vocabularies
 * ------------------------------------------------------------------------------------------- */
/** Vietnam's six culinary regions. D179: other countries' regions are prefixed by their country ("th-north", "my-borneo"). */
export const REGION_IDS = ["mien-bac", "bac-trung-bo", "nam-trung-bo", "tay-nguyen", "dong-nam-bo", "tay-nam-bo"] as const;
const regionIdSchema = z.string().regex(/^[a-z0-9-]+$/);
export const CATEGORIES = ["savory", "sweet", "snack", "drink"] as const;
export const DISH_TYPES = [
  "noodle-soup", "noodles", "rice", "banh", "bread", "rolls", "hotpot", "grilled", "salad",
  "stew", "porridge", "soup", "che", "dessert", "fried", "cured", "seafood", "confection", "coffee", "tea", "beer", "curry", "skewer",
] as const;
export const TASTES = [
  "savory", "sweet", "sour", "salty", "spicy", "bitter", "umami", "herbal", "rich", "light",
  "smoky", "fermented", "fresh", "creamy", "crunchy", "chewy", "nutty", "fragrant",
] as const;
export const DIETARY = [
  "contains-pork", "contains-beef", "contains-poultry", "contains-seafood", "contains-fish",
  "contains-egg", "contains-dairy", "contains-peanut", "contains-offal", "contains-goat",
  "contains-game", "vegetarian", "vegan", "vegetarian-version-common",
] as const;
export const MEAL_TIMES = ["breakfast", "lunch", "afternoon", "dinner", "late-night"] as const;
export const VERIFICATION_STATUSES = ["seed-unverified", "pending-review", "verified", "rejected"] as const;
export const DATASETS = ["seed", "master"] as const;

export type RegionId = string;
export type Category = (typeof CATEGORIES)[number];
export type DishType = (typeof DISH_TYPES)[number];
export type Taste = (typeof TASTES)[number];
export type Dietary = (typeof DIETARY)[number];
export type MealTime = (typeof MEAL_TIMES)[number];

const lonLat = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);
const localized = z.object({ vi: z.string(), en: z.string() });
const sourceRef = z.object({
  title: z.string().min(1),
  url: z.url().optional(),
  accessed: z.string().optional(),
  note: z.string().optional(),
});
const photo = z.object({
  url: z.string().min(1),
  credit: z.string().min(1),
  license: z.string().min(1),
  sourceUrl: z.url().optional(),
});

/* ---------------------------------------------------------------------------------------------
 * Geography
 * ------------------------------------------------------------------------------------------- */
export const RegionSchema = z.object({
  id: regionIdSchema,
  nameVi: z.string(),
  nameEn: z.string(),
  color: z.string(),
  order: z.number(),
  blurbEn: z.string(),
  blurbVi: z.string(),
  provinceIds: z.array(z.string()),
});
export type Region = z.infer<typeof RegionSchema>;

export const ProvinceSchema = z.object({
  id: z.string(),
  nameVi: z.string(),
  nameEn: z.string(),
  iso: z.string(),
  regionId: regionIdSchema,
  kind: z.enum(["city", "province"]),
  labelPoint: lonLat,
  bbox: z.array(z.number()).length(4),
  /** Vietnam only: the province-level unit after the 2025 reform. */
  current: z.object({ id: z.string(), nameVi: z.string(), nameEn: z.string(), kind: z.enum(["city", "province"]) }).optional(),
});
export type Province = z.infer<typeof ProvinceSchema>;

export const ArchipelagoSchema = z.object({
  id: z.string(),
  nameVi: z.string(),
  nameEn: z.string(),
  parentProvinceId: z.string(),
  labelPoint: lonLat,
  islandCount: z.number(),
});
export type Archipelago = z.infer<typeof ArchipelagoSchema>;

/* ---------------------------------------------------------------------------------------------
 * Dishes (canonical form, produced by scripts/import-catalogue.ts)
 * ------------------------------------------------------------------------------------------- */
export const DishOriginSchema = z.object({
  /** Historical province (one of 63). Omitted when the origin is region-wide. */
  provinceId: z.string().optional(),
  regionId: regionIdSchema,
  role: z.enum(["primary", "associated"]),
});
export type DishOrigin = z.infer<typeof DishOriginSchema>;

/* ---------------------------------------------------------------------------------------------
 * Hôm nay ăn gì? — optional eating attributes (sourced or estimated; never assumed).
 * Anything not recorded here is UNKNOWN; src/lib/food/eating.ts may derive a few facts from existing
 * tags and labels them "derived".
 * ------------------------------------------------------------------------------------------- */
export const COOKING_METHODS = ["grilled", "fried", "simmered", "steamed", "braised", "stir-fried", "raw-fresh", "baked"] as const;
export const PROTEINS = ["pork", "beef", "poultry", "seafood", "fish", "egg", "tofu", "goat", "offal"] as const;
export const ALLERGENS = ["peanut", "egg", "dairy", "fish", "shellfish", "soy", "gluten", "sesame"] as const;
export const OCCASIONS = ["everyday", "office-lunch", "date", "family", "group", "business", "celebration", "late-night"] as const;
export const SERVICE_STYLES = ["dine-in", "takeaway", "delivery", "home-cooking"] as const;
const provenance = z.enum(["sourced", "estimate"]);
export const DishEatingSchema = z.object({
  cookingMethods: z.array(z.enum(COOKING_METHODS)).optional(),
  proteins: z.array(z.enum(PROTEINS)).optional(),
  /** Allergens present. `allergensComplete: true` only when a source lists all allergens. */
  allergens: z.array(z.enum(ALLERGENS)).optional(),
  allergensComplete: z.boolean().optional(),
  vegetables: z.enum(["low", "medium", "high"]).optional(),
  portion: z.enum(["light", "regular", "hearty"]).optional(),
  occasions: z.array(z.enum(OCCASIONS)).optional(),
  serviceStyles: z.array(z.enum(SERVICE_STYLES)).optional(),
  customisation: z.array(z.string()).optional(),
  /** Per serving; must cite its source and say whether it is sourced or an estimate. */
  nutrition: z.object({ kcal: z.number().positive().optional(), proteinG: z.number().nonnegative().optional(), source: z.string().min(1), confidence: provenance }).optional(),
  /** Where the non-nutrition fields above come from. */
  source: z.object({ title: z.string().min(1), url: z.url().optional(), confidence: provenance }).optional(),
});
export type DishEating = z.infer<typeof DishEatingSchema>;

export const DishSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  nameVi: z.string().min(1),
  nameEn: z.string().min(1),
  altNames: z.array(z.string()),
  category: z.enum(CATEGORIES),
  dishType: z.enum(DISH_TYPES),
  /** Groups meaningful regional variants (e.g. all phở) without merging them into one record. */
  family: z.string().optional(),
  origins: z.array(DishOriginSchema).min(1),
  regionIds: z.array(regionIdSchema).min(1),
  /** D179 — the dish's country (absent = Vietnam). */
  country: z.enum(["vn", "th", "my"]).optional(),
  /** D179 — the name in the local script when it is not Latin (Thai). `nameVi` holds the local name in Latin script. */
  nameScript: z.string().optional(),
  /** D179 — eaten across the whole country (no single origin); shown by the capital on the map. */
  nationwide: z.boolean().optional(),
  /** D179 (Malaysia) — true when it is typically halal / widely sold halal, false when traditionally pork-based. */
  halalCommon: z.boolean().optional(),
  ingredients: z.array(z.string()),
  taste: z.array(z.enum(TASTES)),
  /** 0–3, or absent when the intensity is not recorded (unknown). Never defaulted to 0: unknown must not pass "no spice". */
  spiceLevel: z.number().int().min(0).max(3).optional(),
  dietary: z.array(z.enum(DIETARY)),
  mealTimes: z.array(z.enum(MEAL_TIMES)),
  description: localized,
  photos: z.array(photo),
  sources: z.array(sourceRef),
  verification: z.object({
    status: z.enum(VERIFICATION_STATUSES),
    notes: z.string().optional(),
    verifiedAt: z.string().optional(),
  }),
  dataset: z.enum(DATASETS),
  /** 1 = shown at national zoom, 2 = regional zoom, 3 = provincial zoom. */
  prominence: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** Optional eating/recommendation attributes (Hôm nay ăn gì?). */
  eating: DishEatingSchema.optional(),
});
export type Dish = z.infer<typeof DishSchema>;

export const DishCatalogueSchema = z.object({
  metadata: z.object({
    /** "mixed" = master import merged into the seed catalogue (seed dishes kept). */
    dataset: z.enum([...DATASETS, "mixed"]),
    label: z.string(),
    seedCount: z.number().optional(),
    generatedAt: z.string(),
    sourceFile: z.string(),
    recordCount: z.number(),
  }),
  dishes: z.array(DishSchema),
});
export type DishCatalogue = z.infer<typeof DishCatalogueSchema>;

/* ---------------------------------------------------------------------------------------------
 * HCMC establishments
 * ------------------------------------------------------------------------------------------- */
export { LINK_STATUSES as AVAILABILITY_STATUSES } from "./evidence";
import { EVIDENCE_TYPES, LINK_STATUSES, evidenceProblem, type LinkStatus } from "./evidence";
export type AvailabilityStatus = LinkStatus | "none-found";

export const VENUE_TYPES = ["street-stall", "eatery", "restaurant", "market-stall", "cafe-dessert", "food-court", "bar"] as const;
export const PRICE_RANGES = ["$", "$$", "$$$", "$$$$"] as const;

const dayHours = z.array(z.tuple([z.string().regex(/^\d{2}:\d{2}$/), z.string().regex(/^\d{2}:\d{2}$/)]));
export const OpeningHoursSchema = z.object({
  mon: dayHours, tue: dayHours, wed: dayHours, thu: dayHours, fri: dayHours, sat: dayHours, sun: dayHours,
});
export type OpeningHours = z.infer<typeof OpeningHoursSchema>;

export const RestaurantSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  /** true for clearly-labelled demonstration records. Never shown in real recommendations. */
  isSample: z.boolean(),
  address: z.string().min(1),
  neighbourhood: z.string().min(1),
  coordinates: lonLat,
  /** "exact" = building/POI match; "street" = only the street could be geocoded (shown as approximate). */
  /** exact = POI/house number of this venue · building = the building containing the unit (not the unit) · street = street point (approximate). */
  coordinatePrecision: z.enum(["exact", "building", "street"]).optional(),
  /** Google Maps link: an exact place link (Google Maps → Share) when researched, else a search link (name + address). */
  googleMapsUrl: z.url().optional(),
  /**
   * D67 — reported closure. The record stays (saved items, Passport history and notes still resolve) but a closed
   * establishment is never recommended or listed as a place to go. `source` = where the closure was seen.
   */
  closure: z.object({ status: z.enum(["temporarily-closed", "permanently-closed"]), reportedOn: z.string(), source: z.string().min(3) }).optional(),
  /** Short factual notes attributed to a cited source (e.g. guide distinctions). */
  highlights: z.array(z.string()).optional(),
  venueType: z.enum(VENUE_TYPES),
  priceRange: z.enum(PRICE_RANGES).optional(),
  openingHours: OpeningHoursSchema.optional(),
  contact: z.object({ phone: z.string().optional(), website: z.url().optional(), social: z.url().optional() }).optional(),
  deliveryLinks: z.array(z.object({ provider: z.string(), url: z.url() })),
  sources: z.array(sourceRef),
  lastVerified: z.string().optional(),
  /** Optional dining attributes for special-occasion recommendations (only when sourced). */
  dining: z.object({
    atmosphere: z.array(z.enum(["casual", "lively", "quiet", "romantic", "family-friendly", "upscale", "outdoor"])).optional(),
    serviceStyles: z.array(z.enum(SERVICE_STYLES)).optional(),
    occasions: z.array(z.enum(OCCASIONS)).optional(),
    maxGroupSize: z.number().int().positive().optional(),
    source: z.object({ title: z.string().min(1), url: z.url().optional() }),
  }).optional(),
});
export type Restaurant = z.infer<typeof RestaurantSchema>;

/**
 * Dish-at-place imagery (stored on the dish ↔ establishment link, never on the establishment alone,
 * so a venue photo can only ever be shown for the exact dish it depicts).
 *   venue-specific   — photo of this dish taken at / published by this venue
 *   menu-photo       — this venue's own menu image of this dish
 *   delivery-listing — this venue's delivery-app listing image of this dish
 *   generic-dish     — a representative photo of the dish, not from this venue
 */
export const LINK_PHOTO_KINDS = ["venue-specific", "menu-photo", "delivery-listing", "generic-dish"] as const;
export type LinkPhotoKind = (typeof LINK_PHOTO_KINDS)[number];
export const LinkPhotoSchema = z.object({
  /** DB: primary_photo_url */
  url: z.url(),
  /** DB: photo_kind */
  kind: z.enum(LINK_PHOTO_KINDS),
  /** DB: photo_source_url — page where the photo was found (venue post, menu, delivery listing, Commons page). */
  sourceUrl: z.url(),
  /** DB: photo_attribution */
  attribution: z.string().min(1),
  /** DB: photo_license — licence or written permission under which we may show it. */
  license: z.string().min(1),
  /** DB: photo_last_checked_at — date the photo was last confirmed to show this dish at this venue. */
  lastCheckedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
});
export type LinkPhoto = z.infer<typeof LinkPhotoSchema>;

export const DishRestaurantLinkSchema = z.object({
  dishId: z.string(),
  restaurantId: z.string(),
  status: z.enum(LINK_STATUSES),
  isSample: z.boolean(),
  menuEvidence: z.object({ type: z.enum(EVIDENCE_TYPES), note: z.string(), url: z.url().optional() }).optional(),
  priceVnd: z.object({ min: z.number(), max: z.number() }).optional(),
  /**
   * What the recorded price buys at this branch, as the source states it (e.g. "bowl", "plate", "portion", "piece",
   * "set", "person"). Only with `priceVnd`; never guessed — omitted when the source does not say. DB: price_unit.
   */
  priceUnit: z.string().trim().min(1).max(40).optional(),
  /** Date the evidence was last checked (shown as "Last checked"). */
  lastVerified: z.string().optional(),
  /** Photo of this exact dish for this venue (see LinkPhotoSchema). */
  photo: LinkPhotoSchema.optional(),
}).superRefine((l, ctx) => {
  const problem = evidenceProblem(l.status, l.menuEvidence?.type, l.isSample);
  if (problem) ctx.addIssue({ code: "custom", message: problem, path: ["menuEvidence"] });
  if (l.priceUnit && !l.priceVnd) ctx.addIssue({ code: "custom", message: "priceUnit needs priceVnd (a unit without a price)", path: ["priceUnit"] });
  if (l.status !== "candidate" && !l.isSample && !l.lastVerified) ctx.addIssue({ code: "custom", message: "lastVerified (last-checked date) is required", path: ["lastVerified"] });
});
export type DishRestaurantLink = z.infer<typeof DishRestaurantLinkSchema>;

export const RestaurantFileSchema = z.object({
  metadata: z.object({ note: z.string(), coverage: z.string() }),
  restaurants: z.array(RestaurantSchema),
});
export const MappingFileSchema = z.object({
  metadata: z.object({ note: z.string() }),
  links: z.array(DishRestaurantLinkSchema),
});
