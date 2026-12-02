"use client";
/**
 * D183 — header country switch: a flag button that opens the three destinations (Vietnam · HCMC, Thailand · Bangkok,
 * Malaysia · Kuala Lumpur). The Food Map, catalogue, Nearby, Eat today and Passport follow the choice; it is kept on
 * this device (Settings → Country & city shows the same choice).
 */
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DESTINATIONS } from "@/lib/places/destinations";
import { useDestination } from "@/lib/places/use-destination";
import { useUser } from "@/lib/store/user";
import { useT } from "@/lib/i18n/use-t";
import { loc } from "@/experiences/registry";
import { Flag } from "@/components/settings/flag";
import { cn } from "@/lib/utils";

export function CountrySwitch() {
  const { locale } = useT();
  const dest = useDestination();
  const setDestination = useUser((s) => s.setDestination);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  const label = locale === "vi" ? "Quốc gia" : "Country";
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${label}: ${loc(dest.country, locale)}`}
        title={`${loc(dest.city, locale)}, ${loc(dest.country, locale)}`}
        className="flex h-8 items-center gap-1 rounded-full border border-line pl-1 pr-1.5 hover:bg-ivory-deep"
        data-testid="country-switch"
        data-destination={dest.id}
      >
        <span className="flex size-6 overflow-hidden rounded-full ring-1 ring-line"><Flag code={dest.countryCode} className="size-full" /></span>
        <ChevronDown className="size-3.5 text-charcoal/60" aria-hidden />
      </button>
      {open && (
        <div role="menu" aria-label={label} className="absolute right-0 top-full z-50 mt-1.5 w-60 rounded-2xl border border-line bg-paper p-1.5 shadow-lg" data-testid="country-menu">
          {DESTINATIONS.filter((d) => d.status === "active").map((d) => (
            <button
              key={d.id}
              type="button"
              role="menuitemradio"
              aria-checked={d.id === dest.id}
              onClick={() => { setDestination(d.id); setOpen(false); }}
              className={cn("flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-ivory-deep", d.id === dest.id && "bg-sage-soft/60")}
              data-testid={`country-${d.id}`}
            >
              <span className="flex size-7 shrink-0 overflow-hidden rounded-full ring-1 ring-line"><Flag code={d.countryCode} className="size-full" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{loc(d.city, locale)}</span>
                <span className="block text-xs text-muted">{loc(d.country, locale)}</span>
              </span>
              {d.id === dest.id && <Check className="size-4 text-forest" aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
