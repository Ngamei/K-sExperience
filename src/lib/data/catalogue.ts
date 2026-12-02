/**
 * Local (JSON-file) data access. This is the "local development mode" data source used
 * when Supabase credentials are absent, and for the offline static preview.
 * Server components call these; client components receive the data as props.
 *
 * D183 — one dataset per country: Vietnam keeps its original files; Thailand and Malaysia live in data/countries/<cc>.
 * Dish and establishment ids are unique across countries (checked in tests), so /dishes/<id> and /places/<id> resolve
 * to exactly one country.
 */
import dishesFile from "@data/vietnamese-dishes.json";
import provincesFile from "@data/provinces.json";
import regionsFile from "@data/regions.json";
import restaurantsFile from "@data/hcmc-restaurants.json";
import mappingFile from "@data/dish-restaurant-mapping.json";
import sampleRestaurantsFile from "@data/samples/hcmc-restaurants.sample.json";
import sampleMappingFile from "@data/samples/dish-restaurant-mapping.sample.json";
import thDishes from "@data/countries/th/dishes.json";
import thProvinces from "@data/countries/th/provinces.json";
import thRegions from "@data/countries/th/regions.json";
import thRestaurants from "@data/countries/th/restaurants.json";
import thMapping from "@data/countries/th/mapping.json";
import myDishes from "@data/countries/my/dishes.json";
import myProvinces from "@data/countries/my/provinces.json";
import myRegions from "@data/countries/my/regions.json";
import myRestaurants from "@data/countries/my/restaurants.json";
import myMapping from "@data/countries/my/mapping.json";
import type { Archipelago, Dish, DishCatalogue, DishRestaurantLink, Province, Region, Restaurant } from "./schema";

export type CountryCode = "vn" | "th" | "my";
export const COUNTRY_CODES: CountryCode[] = ["vn", "th", "my"];

export interface FoodData {
  /** Where the catalogue came from at runtime. */
  source?: "local" | "supabase" | "local-fallback";
  /** D183 — which country this dataset is. */
  country?: CountryCode;
  catalogue: DishCatalogue["metadata"];
  dishes: Dish[];
  regions: Region[];
  provinces: Province[];
  archipelagos: Archipelago[];
  /** Real establishments + clearly-flagged samples (isSample). UI decides what to show. */
  restaurants: Restaurant[];
  links: DishRestaurantLink[];
}

type Files = { dishes: unknown; provinces: unknown; regions: unknown; restaurants: unknown[]; links: unknown[] };
const FILES: Record<CountryCode, Files> = {
  vn: { dishes: dishesFile, provinces: provincesFile, regions: regionsFile, restaurants: [restaurantsFile, sampleRestaurantsFile], links: [mappingFile, sampleMappingFile] },
  th: { dishes: thDishes, provinces: thProvinces, regions: thRegions, restaurants: [thRestaurants], links: [thMapping] },
  my: { dishes: myDishes, provinces: myProvinces, regions: myRegions, restaurants: [myRestaurants], links: [myMapping] },
};

const cache = new Map<CountryCode, FoodData>();

export function getFoodData(country: CountryCode = "vn"): FoodData {
  const hit = cache.get(country);
  if (hit) return hit;
  const f = FILES[country];
  const cat = f.dishes as DishCatalogue;
  const data: FoodData = {
    country,
    catalogue: cat.metadata,
    dishes: cat.dishes,
    regions: (f.regions as { regions: Region[] }).regions,
    provinces: (f.provinces as { provinces: Province[] }).provinces,
    archipelagos: (f.provinces as { archipelagos?: Archipelago[] }).archipelagos ?? [],
    restaurants: f.restaurants.flatMap((x) => (x as { restaurants: Restaurant[] }).restaurants),
    links: f.links.flatMap((x) => (x as { links: DishRestaurantLink[] }).links),
  };
  cache.set(country, data);
  return data;
}

/** The country a dish belongs to (null when unknown). */
export const countryOfDish = (id: string): CountryCode | null => COUNTRY_CODES.find((c) => getFoodData(c).dishes.some((d) => d.id === id)) ?? null;
export const countryOfRestaurant = (id: string): CountryCode | null => COUNTRY_CODES.find((c) => getFoodData(c).restaurants.some((r) => r.id === id)) ?? null;
export const allDishes = () => COUNTRY_CODES.flatMap((c) => getFoodData(c).dishes);
export const allRestaurants = () => COUNTRY_CODES.flatMap((c) => getFoodData(c).restaurants);

export const getDish = (id: string) => allDishes().find((d) => d.id === id);
export const getRestaurant = (id: string) => allRestaurants().find((r) => r.id === id);
