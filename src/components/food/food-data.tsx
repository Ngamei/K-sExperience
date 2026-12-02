"use client";
import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import type { FoodData } from "@/lib/data/catalogue";
import { getSupabase } from "@/lib/supabase/client";
import { fetchSupabaseFood } from "@/lib/supabase/food";
import { buildAvailabilityIndex } from "@/lib/food/availability";
import type { FilterContext } from "@/lib/food/filters";
import { useShowSamples, useUser } from "@/lib/store/user";
import type { Dish, Province, Region } from "@/lib/data/schema";
import { useDestination } from "@/lib/places/use-destination";
import type { Destination } from "@/lib/places/destinations";
import { useFilters } from "@/lib/store/filters";

interface Ctx extends FoodData {
  dishById: Map<string, Dish>;
  provinceById: Map<string, Province>;
  regionById: Map<string, Region>;
}
const FoodDataContext = createContext<Ctx | null>(null);

async function fetchFoodData(dest: Destination): Promise<FoodData> {
  const r = await fetch(dest.dataUrl);
  if (!r.ok) throw new Error(`Failed to load catalogue (${r.status})`);
  const local = (await r.json()) as FoodData;
  const sb = getSupabase();
  // D182 — the database holds Vietnam only for now; Thailand and Malaysia are served from the bundled, sourced files.
  if (!sb || dest.cc !== "vn") return { ...local, source: "local" };
  try {
    // Supabase is the source of truth for the catalogue and real venues; bundled samples and archipelago labels stay local.
    const remote = await fetchSupabaseFood(sb);
    const seedCount = remote.dishes.filter((d) => d.dataset === "seed").length;
    return {
      ...local,
      ...remote,
      restaurants: [...remote.restaurants, ...local.restaurants.filter((x) => x.isSample)],
      links: [...remote.links, ...local.links.filter((x) => x.isSample)],
      catalogue: { ...local.catalogue, dataset: seedCount === remote.dishes.length ? "seed" : seedCount ? "mixed" : "master", recordCount: remote.dishes.length, seedCount, sourceFile: "supabase" },
      source: "supabase",
    };
  } catch (e) {
    console.warn("[K's Experience] Supabase unavailable, using bundled data:", e);
    return { ...local, source: "local-fallback" };
  }
}

/** Loads the dataset once (client-side, cached) and provides indexed lookups to the app. */
export function FoodDataProvider({ children }: { children: React.ReactNode }) {
  const dest = useDestination();
  const { data, error, refetch } = useQuery({ queryKey: ["food-data", dest.id], queryFn: () => fetchFoodData(dest), staleTime: Infinity });
  // D182 — switching country starts its filters and "distance from" afresh (regions and places differ per country).
  const prev = useRef(dest.id);
  useEffect(() => {
    const f = useFilters.getState();
    const foreignOrigin = f.originId !== "me" && !dest.origins.some((o) => o.id === f.originId);
    if (prev.current === dest.id && !foreignOrigin) return;
    prev.current = dest.id;
    f.resetFor(dest);
  }, [dest]);
  const value = useMemo(
    () =>
      data && {
        ...data,
        dishById: new Map(data.dishes.map((d) => [d.id, d])),
        provinceById: new Map(data.provinces.map((p) => [p.id, p])),
        regionById: new Map(data.regions.map((r) => [r.id, r])),
      },
    [data],
  );
  if (error)
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-muted" role="alert">
        Could not load the catalogue. <button className="text-terracotta underline" onClick={() => refetch()}>Retry</button>
      </div>
    );
  if (!value)
    return (
      <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true" data-testid="loading">
        <div className="size-8 animate-spin rounded-full border-2 border-sage border-t-forest" />
      </div>
    );
  return <FoodDataContext.Provider value={value}>{children}</FoodDataContext.Provider>;
}

export function useFoodData() {
  const v = useContext(FoodDataContext);
  if (!v) throw new Error("FoodDataProvider missing");
  return v;
}

/** Availability index for browsing (samples only when the user enabled them). */
export function useBrowseAvailability() {
  const { restaurants, links } = useFoodData();
  const showSamples = useShowSamples();
  return useMemo(() => buildAvailabilityIndex(restaurants, links, { includeSamples: showSamples }), [restaurants, links, showSamples]);
}

/** Availability index for recommendations — NEVER includes samples. */
export function useRealAvailability() {
  const { restaurants, links } = useFoodData();
  return useMemo(() => buildAvailabilityIndex(restaurants, links, { includeSamples: false }), [restaurants, links]);
}

export function useFilterContext(extra?: Partial<FilterContext>): FilterContext {
  const availability = useBrowseAvailability();
  const { provinceById } = useFoodData();
  const savedArr = useUser((s) => s.saved);
  const triedObj = useUser((s) => s.tried);
  return useMemo(
    () => ({ availability, saved: new Set(savedArr), tried: new Set(Object.keys(triedObj)), provincesById: provinceById, ...extra }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [availability, savedArr, triedObj, provinceById, extra?.origin, extra?.now],
  );
}
