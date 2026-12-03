"use client";
import { ArrowLeft, Bookmark, Check, Copy, FolderPlus, Utensils } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFilters } from "@/lib/store/filters";
import { EMPTY_FILTERS } from "@/lib/food/filters";
import { useT } from "@/lib/i18n/use-t";
import { DIETARY_TAG_LABELS, DISH_TYPE_LABELS, lbl, MEAL_LABELS, SPICE_LABELS, TASTE_LABELS, VENUE_LABELS } from "@/lib/i18n/labels";
import { useShowSamples, useUser } from "@/lib/store/user";
import { buildAvailabilityIndex, statusOf } from "@/lib/food/availability";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareButton } from "@/components/ui/share-button";
import { DishArt } from "@/components/food/dish-art";
import { DishHeroArt, DishHeroPhoto } from "@/components/food/dish-image";
import { OfferingPhotoCredits, OfferingRow } from "@/components/engine/offering-row";
import { SearchElsewhere } from "@/components/engine/search-elsewhere";
import { VideosPanel } from "@/components/media/videos-panel";
import { videosForDish } from "@/lib/media/videos";
import { DetailBlock, OfferingsSection } from "@/components/engine/detail";
import { venueCardImage } from "@/lib/food/venue-photo";
import { MyNotes } from "./my-notes";
import { VegBadge, useVegLevels } from "@/components/food/veg-badge";
import { TriedStampButton } from "@/components/passport/tried-stamp-button";
import { DishStamp, primaryRegion } from "@/components/passport/stamps";
import { CategoryBadge, SignatureBadge } from "@/components/food/badges";
import { DishCard } from "@/components/food/dish-card";
import { useFoodData } from "@/components/food/food-data";
import type { Dish, DishRestaurantLink, Restaurant } from "@/lib/data/schema";
import { mapsSearchTerm } from "@/lib/food/maps-search";

const Block = DetailBlock;

/** Food's establishment card = the shared engine OfferingRow fed with a dish ↔ restaurant link. */
function VenueRow({ l, dish: d, restaurant: r }: { l: DishRestaurantLink; dish: Dish; restaurant: Restaurant }) {
  const { locale } = useT();
  return (
    <OfferingRow
      establishment={r}
      typeLabel={lbl(VENUE_LABELS, r.venueType, locale)}
      href={`/places/${r.id}/`}
      offering={l}
      priceText={l.priceVnd ? `${l.priceVnd.min.toLocaleString("vi-VN")}–${l.priceVnd.max.toLocaleString("vi-VN")} ₫` : undefined}
      image={venueCardImage(d, l)}
      itemName={d.nameVi}
      fallback={<DishArt type={d.dishType} category={d.category} size={52} />}
      badge={<VegBadge level={useVegLevels().get(r.id)} />}
    />
  );
}

/** D183 — a dish of another country (shared link) waits while the app switches to that country. */
export function DishDetail({ id, locator }: { id: string; locator: React.ReactNode }) {
  const { dishById } = useFoodData();
  if (!dishById.has(id)) return <OtherCountry />;
  return <DishDetailInner id={id} locator={locator} />;
}

export function OtherCountry() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true" data-testid="other-country">
      <div className="size-8 animate-spin rounded-full border-2 border-sage border-t-forest" />
    </div>
  );
}

function DishDetailInner({ id, locator }: { id: string; locator: React.ReactNode }) {
  const { t, locale, here } = useT();
  const { dishById, provinceById, regionById, dishes, restaurants, links } = useFoodData();
  const d = dishById.get(id)!;
  const saved = useUser((s) => s.saved.includes(id));
  const tried = useUser((s) => s.tried[id]);
  const toggleSaved = useUser((s) => s.toggleSaved);
  const triedAll = useUser((s) => s.tried);
  const [justStamped, setJustStamped] = useState(false);
  const region = primaryRegion(d);
  const showSamples = useShowSamples();
  const collections = useUser((s) => s.collections);
  const toggleInCollection = useUser((s) => s.toggleInCollection);
  const [colOpen, setColOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const replaceFilters = useFilters((s) => s.replace);
  const router = useRouter();

  const real = buildAvailabilityIndex(restaurants, links, { includeSamples: false });
  const sample = buildAvailabilityIndex(restaurants.filter((r) => r.isSample), links, { includeSamples: true });
  const realStatus = statusOf(real, id);
  const realLinks = real.linksByDish.get(id) ?? [];
  const sampleLinks = showSamples ? sample.linksByDish.get(id) ?? [] : [];
  const variants = d.family ? dishes.filter((x) => x.family === d.family && x.id !== d.id) : [];
  const hasPhoto = d.photos.length > 0;
  const originBlock = (
    <Block title={t("dish.origin")} testid="origin-block">
      <div className="flex h-72 justify-center">{locator}</div>
      {d.nationwide && (
        <p className="mt-3 text-sm" data-testid="dish-nationwide">
          <strong className="font-medium">{here(locale === "vi" ? "Ăn khắp Việt Nam" : "Eaten across Vietnam")}</strong>
          <span className="block text-xs text-muted">{locale === "vi" ? "Không gắn với một vùng — trên bản đồ, món nằm gần thủ đô." : "Not tied to one region — on the map it sits by the capital."}</span>
        </p>
      )}
      <ul className={d.nationwide ? "hidden" : "mt-3 space-y-2 text-sm"}>
        {d.origins.map((o, i) => {
          const p = o.provinceId ? provinceById.get(o.provinceId) : null;
          return (
            <li key={i} className="flex gap-2">
              <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${o.role === "primary" ? "bg-terracotta" : "bg-terracotta-soft"}`} />
              <span>
                <span className="text-[11px] uppercase tracking-wider text-muted">{o.role === "primary" ? t("dish.primary") : t("dish.associated")}</span>
                <br />
                <strong className="font-medium">{p ? p.nameVi : `${regionById.get(o.regionId)?.nameVi} (${t("dish.regionWide")})`}</strong>
                {p && <span className="text-muted"> · {regionById.get(p.regionId)?.nameVi}</span>}
                {p?.current && p.current.nameVi !== p.nameVi && <span className="block text-xs text-muted" data-testid="current-admin">{t("explore.now", { name: p.current.nameVi })}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </Block>
  );

  return (
    <article className="mx-auto max-w-6xl px-4 pt-4 md:px-6 md:pt-8" data-testid="dish-detail" data-dish-id={d.id}>
      <button onClick={() => (history.length > 1 ? router.back() : router.push("/catalogue/"))} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-forest">
        <ArrowLeft className="size-4" /> {t("nav.catalogue")}
      </button>

      <div className="mb-6 md:hidden"><DishHeroPhoto dish={d} creditLabel={t("dish.photoCredit")} fallback={<DishHeroArt dish={d} caption={t("dish.photoPending")} />} /></div>
      <div className="grid gap-6 md:grid-cols-[1fr_360px]">
        <div className="paper-grain relative overflow-hidden rounded-3xl border border-line/80 bg-[radial-gradient(ellipse_at_top_left,#fffdf8,#efe9dc)] p-6 md:p-8">
          {tried && <span className="pointer-events-none absolute right-3 top-3 z-10 md:right-5 md:top-5" aria-hidden><DishStamp dish={d} date={tried} size={96} animate={justStamped} /></span>}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative">
              <DishArt type={d.dishType} category={d.category} size={88} className="bg-paper shadow-[0_10px_30px_-14px_rgba(41,45,41,.45)]" />
            </div>
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap gap-1.5">
                <CategoryBadge category={d.category} />
                <SignatureBadge dish={d} />
                <Badge tone="outline">{lbl(DISH_TYPE_LABELS, d.dishType, locale)}</Badge>
                {d.nationwide ? <Badge tone="forest">{here(locale === "vi" ? "Khắp Việt Nam" : "Nationwide")}</Badge> : d.regionIds.map((r) => <Badge key={r} tone="forest">{regionById.get(r)?.nameVi}</Badge>)}
              </div>
              {/* D138: copy the Vietnamese name with a small icon next to it (no separate button). */}
              <div className="flex items-start gap-2">
                <h1 className="font-display text-4xl leading-[1.05] text-charcoal md:text-5xl" data-testid="dish-title">{d.nameVi}</h1>
                <button
                  type="button"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(d.nameVi); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard unavailable */ }
                  }}
                  className="mt-1.5 grid size-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-ivory-deep hover:text-forest md:mt-2.5"
                  aria-label={copied ? t("dish.copied") : t("dish.copyName")}
                  title={copied ? t("dish.copied") : t("dish.copyName")}
                  data-testid="copy-dish-name"
                >
                  {copied ? <Check className="size-4 text-forest" /> : <Copy className="size-4" />}
                </button>
              </div>
              {d.nameScript && <p className="mt-1 text-xl text-charcoal/80" lang="th" data-testid="dish-name-script">{d.nameScript}</p>}
              <p className="mt-1 text-lg text-muted">{d.nameEn}</p>
              {d.halalCommon !== undefined && (
                <p className="mt-1.5 text-sm" data-testid="dish-halal">
                  <Badge tone={d.halalCommon ? "forest" : "outline"}>{d.halalCommon ? (locale === "vi" ? "Thường có bản halal" : "Usually halal") : (locale === "vi" ? "Thường có thịt heo" : "Traditionally made with pork")}</Badge>
                </p>
              )}
              {d.altNames.length > 0 && <p className="mt-1 text-sm text-muted">{d.altNames.join(" · ")}</p>}
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-charcoal/85">{d.description[locale]}</p>
          {d.dishType === "beer" && <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#fff1c2] px-3 py-1 text-xs font-semibold text-[#6b5210] ring-1 ring-[#e4c35a]" data-testid="alcohol-note">18+ · {locale === "vi" ? "Đồ uống có cồn — uống có trách nhiệm, không lái xe sau khi uống" : "Contains alcohol — drink responsibly, never drink and drive"}</p>}
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant={saved ? "accent" : "outline"} onClick={() => toggleSaved(id)} data-testid="save-dish" aria-pressed={saved}>
              <Bookmark className={saved ? "fill-current" : ""} /> {saved ? t("dish.saved") : t("dish.save")}
            </Button>
            {/* D150: "I tried" stamps the dish into the Food Passport (press and hold to remove). */}
            <TriedStampButton dishId={id} regionId={region} onStamped={() => setJustStamped(true)} />
            <ShareButton title={`${d.nameVi} · ${d.nameEn}`} testid="share-dish" />
            {/* D127: quick actions sit with Save / Mark as tried / Share. */}
            {(() => {
              const o = d.origins.find((x) => x.role === "primary" && x.provinceId) ?? d.origins.find((x) => x.provinceId);
              // D186: a dish eaten across the country links to the whole country's catalogue ("More from Malaysia").
              const place = d.nationwide ? here(locale === "vi" ? "Việt Nam" : "Vietnam") : o?.provinceId ? provinceById.get(o.provinceId)?.nameVi : regionById.get(d.origins[0].regionId)?.nameVi;
              return (
                <Button
                  variant="outline"
                  onClick={() => {
                    replaceFilters(d.nationwide ? EMPTY_FILTERS : o?.provinceId ? { ...EMPTY_FILTERS, provinces: [o.provinceId] } : { ...EMPTY_FILTERS, regions: [d.origins[0].regionId] });
                    router.push("/catalogue/");
                  }}
                  data-testid="more-from-origin"
                >
                  <Utensils /> {t("dish.moreFrom", { place: place ?? "" })}
                </Button>
              );
            })()}
            {collections.length > 0 && (
              <div className="relative">
                <Button variant="ghost" onClick={() => setColOpen((o) => !o)}><FolderPlus /> {t("dish.addToCollection")}</Button>
                {colOpen && (
                  <div className="absolute z-10 mt-1 w-56 rounded-2xl border border-line bg-paper p-1.5 shadow-lg">
                    {collections.map((c) => (
                      <button key={c.id} onClick={() => toggleInCollection(c.id, id)} className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-ivory-deep">
                        {c.name} {c.dishIds.includes(id) && <Check className="size-4 text-forest" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          {justStamped && tried && (() => {
            const inRegion = dishes.filter((x) => x.regionIds.includes(region));
            return (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" role="status" data-testid="stamp-collected">
                <span className="font-semibold">{t("stamp.collected", { n: inRegion.filter((x) => triedAll[x.id]).length, total: inRegion.length, region: regionById.get(region)?.nameVi ?? "" })}</span>
                <a href="#my-notes" className="font-medium text-terracotta underline-offset-2 hover:underline">{t("stamp.addNote")}</a>
              </p>
            );
          })()}
          {/* D139: Find it elsewhere sits inside the title card, under Save / Mark as tried / Share / More from. */}
          <SearchElsewhere query={mapsSearchTerm(d)} bare className="mt-5 border-t border-line/70 pt-4" />
        </div>

        {/* With a photo, the photo sits beside the title card (similar heights) and the origin map moves into the grid
            below; without one, the origin map keeps this slot. Avoids a half-empty title card stretched to a tall column. */}
        {/* D128: every dish has the same layout — photo (or our large illustration) beside the title card; origin below. */}
        <div className="hidden md:block">
          {hasPhoto
            ? <DishHeroPhoto dish={d} creditLabel={t("dish.photoCredit")} fallback={<DishHeroArt dish={d} caption={t("dish.photoPending")} />} />
            : <DishHeroArt dish={d} caption={t("dish.photoPending")} />}
        </div>
      </div>


      {/* D143: videos of this dish at places we list (embedded, tap to play). */}
      <VideosPanel videos={videosForDish(d.id)} showPlace className="mt-6" />

      {/* D140: three panels — Culinary origin · About this dish · Regional variations. */}
      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div>{originBlock}</div>
        {/* D129: ingredients, taste and dietary in one card. */}
        <Block title={t("dish.profile")} testid="dish-profile">
          <section data-testid="dish-ingredients">
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t("dish.ingredients")}</h3>
            <ul className="flex flex-wrap gap-1.5">{d.ingredients.map((i) => <li key={i}><Badge tone="neutral" className="text-xs">{i}</Badge></li>)}</ul>
          </section>
          <section className="mt-5 border-t border-line/70 pt-4" data-testid="dish-taste">
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t("dish.taste")}</h3>
            <div className="flex flex-wrap gap-1.5">{d.taste.map((x) => <Badge key={x} tone="terracotta" className="text-xs">{lbl(TASTE_LABELS, x, locale)}</Badge>)}</div>
            <p className="mt-3 text-sm"><span className="text-muted">{t("dish.spice")}: </span>{d.spiceLevel === undefined ? <span data-testid="spice-unknown">{t("dish.spiceUnknown")}</span> : <>{"🌶".repeat(d.spiceLevel) || "○"} {lbl(SPICE_LABELS, String(d.spiceLevel), locale)}</>}</p>
            <p className="mt-1 text-sm"><span className="text-muted">{t("dish.meal")}: </span>{d.mealTimes.map((m) => lbl(MEAL_LABELS, m, locale)).join(", ")}</p>
          </section>
          <section className="mt-5 border-t border-line/70 pt-4" data-testid="dish-dietary">
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{t("dish.dietary")}</h3>
            <div className="flex flex-wrap gap-1.5">{d.dietary.map((x) => <Badge key={x} tone="outline">{lbl(DIETARY_TAG_LABELS, x, locale)}</Badge>)}</div>
            <p className="mt-3 text-xs text-muted">{t("dish.dietaryNote")}</p>
          </section>
        </Block>
        <Block title={t("dish.variants")} testid="variants">
          {variants.length > 0
            ? <div className="grid gap-2.5">{variants.map((v) => <DishCard key={v.id} dish={v} compact />)}</div>
            : <p className="text-sm text-muted" data-testid="no-variants">{t("dish.noVariants")}</p>}
        </Block>
      </div>

      <div className="mt-6"><MyNotes dishId={d.id} /></div>

      <div className="mt-6">
        <OfferingsSection
          title={t("dish.hcmc")}
          rows={realLinks.map((l) => <VenueRow key={l.restaurantId} l={l} dish={d} restaurant={restaurants.find((x) => x.id === l.restaurantId)!} />)}
          status={realStatus}
          noneFoundBody={t("status.noneFoundBody")}
          credits={<OfferingPhotoCredits images={realLinks.map((l) => venueCardImage(d, l))} />}
        >
          {sampleLinks.length > 0 && (
            <div className="mt-4 rounded-2xl bg-[#fff8e1] p-3 ring-1 ring-[#efd98c]" data-testid="sample-venues">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#6b4e00]">Sample venues — fictional, for interface preview only</p>
              <div className="grid gap-2">{sampleLinks.map((l) => <VenueRow key={l.restaurantId} l={l} dish={d} restaurant={restaurants.find((x) => x.id === l.restaurantId)!} />)}</div>
            </div>
          )}
        </OfferingsSection>
      </div>

    </article>
  );
}
