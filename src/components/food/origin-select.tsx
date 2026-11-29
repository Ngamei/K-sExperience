"use client";
import { MapPin } from "lucide-react";
import { HCMC_NEIGHBOURHOODS } from "@/lib/food/hcmc";
import { useT } from "@/lib/i18n/use-t";
import { useFilters } from "@/lib/store/filters";
import { cn } from "@/lib/utils";

/**
 * Sprint 5 C3 — the one "Distance from …" control (What to eat, Nearby, Catalogue filters share it and its state).
 * Defaults to Bến Thành, shown as text, so distances work with no GPS. "My location" is last and asks the browser for
 * a position only when chosen; if that is refused the previous area stays selected.
 */
export function OriginSelect({ className, testid = "origin-select" }: { className?: string; testid?: string }) {
  const { t } = useT();
  const originId = useFilters((s) => s.originId);
  const setOrigin = useFilters((s) => s.setOrigin);
  return (
    <label className={cn("inline-flex items-center gap-1 text-xs text-muted", className)} data-testid={testid}>
      <MapPin className="size-3.5 text-forest" aria-hidden />
      <span>{t("nearby.from")}</span>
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
        {HCMC_NEIGHBOURHOODS.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
        <option value="me">{t("nearby.myLocation")}</option>
      </select>
    </label>
  );
}
