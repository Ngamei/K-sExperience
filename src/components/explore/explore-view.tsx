"use client";
import Link from "next/link";
import { ArrowRight, Beer, Coffee, List, SlidersHorizontal, Utensils, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n/use-t";
import { useFilters } from "@/lib/store/filters";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { DishCard } from "@/components/food/dish-card";
import { DishThumb } from "@/components/food/dish-image";
import { CategoryBadge } from "@/components/food/badges";
import { useFoodData } from "@/components/food/food-data";
import { ActiveChips, CategoryChips, FilterPanel, RegionChips, SearchBox } from "@/components/food/filter-panel";
import { useFilteredDishes } from "@/components/food/use-filtered";
import { statusOf } from "@/lib/food/availability";
import type { MapFocus } from "./vietnam-map";
import { getDestination } from "@/lib/places/destinations";
import { useUser } from "@/lib/store/user";

const VietnamMap = dynamic(() => import("./vietnam-map").then((m) => m.VietnamMap), { ssr: false, loading: () => <div className="h-full w-full bg-sea" /> });

/** D133: the Food Map opens on Tây Nam Bộ (once per visit, only when nothing else is chosen); "Toàn quốc" shows all. */
export const DEFAULT_REGION = "tay-nam-bo";
let defaultRegionApplied = false;

export function ExploreView() {
  const { t, locale } = useT();
  const { provinceById, regionById, dishById } = useFoodData();
  const { dishes: matching, ctx } = useFilteredDishes();
  // D180/D178: the map shows food, coffee & tea, or beer — chosen with three icons.
  const [kind, setKind] = useState<MapKind>("food");
  const dishes = matching.filter((d) => kindOf(d) === kind);
  const filters = useFilters((s) => s.filters);
  const set = useFilters((s) => s.set);
  // D133: decided once, at first render, whether this visit opens on the default region.
  const [openOnDefault] = useState(() => {
    // D182 — Thailand and Malaysia open on the whole country.
    if (defaultRegionApplied || getDestination(useUser.getState().destination).cc !== "vn") return false;
    defaultRegionApplied = true;
    const f = useFilters.getState().filters;
    return !f.query && !f.regions.length && !f.provinces.length && !f.categories.length && !f.dishTypes.length && !f.ingredient;
  });
  const [focus, setFocus] = useState<MapFocus>(openOnDefault ? { kind: "region", id: DEFAULT_REGION } : { kind: "all" });
  const [nonce, setNonce] = useState(0);
  const [selectedDish, setSelectedDish] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const selectedProvince = filters.provinces.length === 1 ? filters.provinces[0] : null;
  const selectedRegion = filters.regions.length === 1 ? filters.regions[0] : null;
  const province = selectedProvince ? provinceById.get(selectedProvince) : null;
  const region = selectedRegion ? regionById.get(selectedRegion) : null;

  const focusOn = (f: MapFocus) => { setFocus(f); setNonce((n) => n + 1); };
  useEffect(() => { if (openOnDefault) set({ regions: [DEFAULT_REGION] }); }, [openOnDefault, set]);
  const onProvinceClick = (id: string) => {
    const p = provinceById.get(id)!;
    set({ provinces: [id], regions: [p.regionId] });
    focusOn({ kind: "province", id });
  };
  const dish = selectedDish ? dishById.get(selectedDish) : null;

  const heading = (() => {
    if (province) return { title: province.nameVi, sub: `${regionById.get(province.regionId)?.nameVi} · ${!province.current ? province.nameEn : province.current.id !== province.id || province.current.nameVi !== province.nameVi ? t("explore.now", { name: province.current.nameVi }) : province.current.nameVi}` };
    if (region) return { title: region.nameVi, sub: locale === "vi" ? region.blurbVi : `${region.nameEn} — ${region.blurbEn}` };
    return { title: t("explore.title"), sub: t("explore.subtitle") };
  })();

  // D134/D149: picking a dish on the map or in the list opens its card over the map and highlights its marker;
  // only "View dish" opens the dish page.
  const listRef = useRef<HTMLDivElement>(null);
  const pick = (id: string) => { setSelectedDish(id); setListOpen(false); };
  const list = (
    <div className="grid gap-2.5" data-testid="explore-list">
      {dishes.map((d) => <DishCard key={d.id} dish={d} status={statusOf(ctx.availability, d.id)} compact onSelect={pick} thumb={72} />)}
      {dishes.length === 0 && <p className="py-8 text-center text-sm text-muted">—</p>}
    </div>
  );

  return (
    <div className="relative flex h-full flex-col lg:flex-row">
      {/* Map column — portrait */}
      <div className="relative min-h-0 flex-1 lg:max-w-[min(54vw,720px)] lg:flex-none lg:basis-[min(54vw,720px)] lg:border-r lg:border-line">
        <VietnamMap
          dishes={dishes}
          focus={focus}
          focusNonce={nonce}
          selectedProvince={selectedProvince}
          selectedRegion={selectedRegion}
          onProvinceClick={onProvinceClick}
          onDishClick={pick}
          selectedDish={selectedDish}
        />
        {/* D180: desktop — Food / Drinks switch floats on the map's top-left corner. */}
        <div className="absolute left-3 top-3 z-10 hidden lg:block"><KindToggle kind={kind} onChange={(k) => { setKind(k); setSelectedDish(null); if (k !== "food") { set({ regions: [], provinces: [] }); focusOn({ kind: "all" }); } }} /></div>
        {/* Mobile overlays */}
        {/* D136: phones — one compact swipeable strip (filters button, region, category) so the map gets the room. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 p-2 lg:hidden">
          <div className="no-scrollbar pointer-events-auto flex items-center gap-1.5 overflow-x-auto">
            <KindToggle kind={kind} onChange={(k) => { setKind(k); setSelectedDish(null); if (k !== "food") { set({ regions: [], provinces: [] }); focusOn({ kind: "all" }); } }} />
            <Button variant="outline" size="sm" className="shrink-0" onClick={() => setFiltersOpen(true)} aria-label={t("common.filters")}><SlidersHorizontal /></Button>
            <RegionChips onPick={(id) => focusOn(id ? { kind: "region", id } : { kind: "all" })} className="shrink-0 gap-1.5 overflow-visible" />
            <CategoryChips className="shrink-0 gap-1.5" />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center lg:hidden">
          {!dish && (
            <Button onClick={() => setListOpen(true)} className="shadow-lg" data-testid="open-list">
              <List /> {t("common.results", { n: dishes.length })}
            </Button>
          )}
        </div>
        {dish && (
          /* D149: the selected dish's card floats over the map on phones and on the web (bottom-left there). */
          <div className="absolute inset-x-3 bottom-3 z-20 lg:inset-x-auto lg:bottom-5 lg:left-5 lg:w-[27rem]" data-testid="dish-preview" data-dish-open="1">
            <DishPreview id={dish.id} onClose={() => setSelectedDish(null)} />
          </div>
        )}
      </div>

      {/* Side panel (desktop) */}
      <aside className="hidden min-h-0 min-w-0 flex-1 flex-col lg:flex">
        <div className="space-y-2.5 border-b border-line px-6 pb-3 pt-4">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-terracotta">{province ? t("explore.selectedProvince") : region ? t("filters.region") : t("nav.explore")}</p>
            <h1 className="font-display text-2xl text-forest" data-testid="explore-heading">{heading.title}</h1>
            <p className="mt-0.5 line-clamp-1 max-w-prose text-[13px] text-muted" title={heading.sub}>{heading.sub}</p>
          </div>
          <SearchBox className="[&_input]:h-10" />
          <RegionChips onPick={(id) => focusOn(id ? { kind: "region", id } : { kind: "all" })} />
          <div className="flex items-center gap-2">
            <CategoryChips />
            <Button variant="outline" size="sm" onClick={() => setFiltersOpen(true)} data-testid="more-filters"><SlidersHorizontal /> {t("common.filters")}</Button>
          </div>
          <ActiveChips count={dishes.length} />
        </div>
        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {list}
        </div>
      </aside>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen} title={t("common.filters")} side="right">
        <div className="mb-4 lg:hidden"><SearchBox /></div>
        <ActiveChips count={dishes.length} className="mb-4" />
        <FilterPanel />
      </Sheet>
      <Sheet open={listOpen} onOpenChange={setListOpen} title={heading.title}>
        <ActiveChips count={dishes.length} className="mb-3" />
        {list}
      </Sheet>
    </div>
  );
}

function DishPreview({ id, onClose }: { id: string; onClose: () => void }) {
  const { t, locale } = useT();
  const { dishById, provinceById, regionById } = useFoodData();
  const d = dishById.get(id)!;
  const o = d.origins.find((x) => x.role === "primary") ?? d.origins[0];
  return (
    <div className="relative flex gap-3.5 rounded-2xl border-2 border-terracotta bg-paper p-3.5 shadow-[0_12px_32px_-12px_rgba(182,107,80,.35)]" data-selected="1">
      <button onClick={onClose} className="absolute right-2 top-2 rounded-full p-1.5 text-muted hover:bg-ivory-deep" aria-label={t("common.close")}><X className="size-4" /></button>
      <DishThumb dish={d} size={112} className="bg-ivory" />
      <div className="min-w-0 flex-1 pr-6">
        <h3 className="font-display text-xl leading-tight">{d.nameVi}</h3>
        <p className="text-xs text-muted">{d.nameEn} · {o.provinceId ? provinceById.get(o.provinceId)?.nameVi : regionById.get(o.regionId)?.nameVi}</p>
        <div className="mt-1"><CategoryBadge category={d.category} /></div>
        <p className="mt-1.5 line-clamp-2 text-[12.5px] text-charcoal/80">{d.description[locale]}</p>
        <Link href={`/dishes/${d.id}/`} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-terracotta hover:underline" data-testid="preview-view-dish">
          {t("common.viewDish")} <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}

type MapKind = "food" | "coffee" | "beer";
const kindOf = (d: { category: string; dishType: string }): MapKind => (d.category !== "drink" ? "food" : d.dishType === "beer" ? "beer" : "coffee");

/** D180/D178: Food / Coffee & tea / Beer switch for the Food Map (icons, with names for screen readers and on hover). */
function KindToggle({ kind, onChange }: { kind: MapKind; onChange: (k: MapKind) => void }) {
  const { locale } = useT();
  // D182: a country with no beer in its catalogue (Malaysia) shows no Beer icon.
  const hasBeer = useFoodData().dishes.some((d) => d.dishType === "beer");
  const opts = [
    { id: "food" as const, Icon: Utensils, label: locale === "vi" ? "Món ăn" : "Food" },
    { id: "coffee" as const, Icon: Coffee, label: locale === "vi" ? "Cà phê & trà" : "Coffee & tea" },
    { id: "beer" as const, Icon: Beer, label: locale === "vi" ? "Bia" : "Beer" },
  ].filter((o) => o.id !== "beer" || hasBeer);
  return (
    <div className="pointer-events-auto inline-flex shrink-0 rounded-full border border-line bg-paper p-0.5 shadow-sm" role="radiogroup" aria-label={locale === "vi" ? "Hiển thị" : "Show"} data-testid="map-kind">
      {opts.map(({ id, Icon, label }) => (
        <button key={id} type="button" role="radio" aria-checked={kind === id} aria-label={label} title={label} onClick={() => onChange(id)}
          className={`grid size-8 place-items-center rounded-full transition-colors ${kind === id ? "bg-forest text-paper" : "text-forest hover:bg-sage-soft"}`} data-testid={`map-kind-${id}`}>
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
