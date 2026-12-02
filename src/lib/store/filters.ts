"use client";
import { create } from "zustand";
import { EMPTY_FILTERS, type DishFilters } from "../food/filters";
import type { LngLat } from "../geo/geo";
import { HCMC_NEIGHBOURHOODS } from "../food/hcmc";
import { DESTINATIONS, type Destination } from "../places/destinations";

const allOrigins = DESTINATIONS.flatMap((d) => d.origins);

/** Session filter state shared between Explore Vietnam, the Food Catalogue and Nearby. */
interface FilterState {
  filters: DishFilters;
  /** Reference point for distance: a neighbourhood id or "me" (browser geolocation). */
  originId: string;
  originCoords: LngLat;
  set: (patch: Partial<DishFilters>) => void;
  replace: (f: DishFilters) => void;
  clear: () => void;
  setOrigin: (id: string, coords?: LngLat) => void;
  /** True once the person picks a starting point themselves; automatic "My location" never overrides that. */
  originPicked: boolean;
  pickOrigin: (id: string, coords?: LngLat) => void;
  /** D179 — a new country: clear filters and start distances from its first reference point. */
  resetFor: (d: Destination) => void;
}

export const useFilters = create<FilterState>()((set, get) => ({
  filters: EMPTY_FILTERS,
  originId: HCMC_NEIGHBOURHOODS[0].id,
  originCoords: HCMC_NEIGHBOURHOODS[0].center,
  set: (patch) => set({ filters: { ...get().filters, ...patch } }),
  replace: (filters) => set({ filters }),
  clear: () => set({ filters: EMPTY_FILTERS }),
  setOrigin: (id, coords) => set({ originId: id, originCoords: coords ?? allOrigins.find((n) => n.id === id)?.center ?? get().originCoords }),
  originPicked: false,
  pickOrigin: (id, coords) => { set({ originPicked: true }); get().setOrigin(id, coords); },
  resetFor: (d) => set({ filters: EMPTY_FILTERS, originId: d.origins[0].id, originCoords: d.origins[0].center, originPicked: false }),
}));
