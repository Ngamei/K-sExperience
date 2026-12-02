"use client";
import { MapPin } from "lucide-react";
import { useEffect } from "react";
import { getDestination } from "@/lib/places/destinations";
import { useDestination } from "@/lib/places/use-destination";
import { useUser } from "@/lib/store/user";
import { haversineKm } from "@/lib/geo/geo";
import { useT } from "@/lib/i18n/use-t";
import { useFilters } from "@/lib/store/filters";
import { cn } from "@/lib/utils";

/**
 * Sprint 5 C3 — the one "Distance from …" control (What to eat, Nearby, Catalogue filters share it and its state).
 * Defaults to Bến Thành, shown as text, so distances work with no GPS. "My location" is last and asks the browser for
 * a position only when chosen; if that is refused the previous area stays selected.
 * D120 — with `autoLocate` (Nearby) "My location" is the default: the browser is asked once per visit; if the person
 * allows it and is within the city, distances start from where they are; otherwise Bến Thành stays. A starting point
 * the person picked themselves is never overridden.
 */
let autoLocateTried = false;
const IN_CITY_KM = 40;

/** D120/D159 — ask once per visit for "My location" as the default starting point (never overrides a person's pick). */
export function useAutoLocate(enabled = true) {
  useEffect(() => {
    if (!enabled || autoLocateTried || useFilters.getState().originPicked || !navigator.geolocation) return;
    autoLocateTried = true;
    navigator.geolocation.getCurrentPosition((p) => {
      const here: [number, number] = [p.coords.longitude, p.coords.latitude];
      if (useFilters.getState().originPicked || haversineKm(here, getDestination(useUser.getState().destination).cityCenter) > IN_CITY_KM) return;
      useFilters.getState().setOrigin("me", here);
    }, () => { /* refused or unavailable: keep Bến Thành */ }, { timeout: 10000, maximumAge: 300000 });
  }, [enabled]);
}

export function OriginSelect({ className, testid = "origin-select", autoLocate = false, compact = false }: { className?: string; testid?: string; autoLocate?: boolean; /** Phones: hide the "Distance from" words (the pin icon stays). */ compact?: boolean }) {
  const { t } = useT();
  const originId = useFilters((s) => s.originId);
  const setOrigin = useFilters((s) => s.pickOrigin);
  const dest = useDestination();
  useAutoLocate(autoLocate);
  return (
    <label className={cn("inline-flex shrink-0 items-center gap-1 text-xs text-muted", className)} data-testid={testid}>
      <MapPin className="size-3.5 text-forest" aria-hidden />
      <span className={compact ? "hidden lg:inline" : undefined}>{t("nearby.from")}</span>
      <select
        className="h-8 rounded-full border border-line bg-paper px-2.5 text-xs font-medium text-charcoal"
        value={originId}
        aria-label={t("nearby.from")}
        data-testid={`${testid}-input`}
        onChange={(e) => {
          if (e.target.value !== "me") return setOrigin(e.target.value);
          navigator.geolocation?.getCurrentPosition((p) => setOrigin("me", [p.coords.longitude, p.coords.latitude]));
        }}
      >
        {dest.origins.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
        <option value="me">{t("nearby.myLocation")}</option>
      </select>
    </label>
  );
}
