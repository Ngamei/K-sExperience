"use client";
import { CountrySwitch } from "./country-switch";
import Link from "next/link";
import { NearMeEntry } from "./entry-points";
import { useEffect } from "react";
import { recordPath } from "@/lib/nav-history";
import { usePathname } from "next/navigation";
import { Settings } from "lucide-react";
import { getExperience, loc, moduleForPath, navFor, themeVars } from "@/experiences/registry";
import { useT } from "@/lib/i18n/use-t";
import { useShowSamples, useUser } from "@/lib/store/user";
import { cn } from "@/lib/utils";
import { NAV_ICONS } from "./icons";
import { APPEARANCE_ONLY_VARS, type Appearance, type NeonColour } from "@/lib/appearance";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display text-[22px] leading-none tracking-tight text-forest", className)}>
      K<span className="text-terracotta">’</span>s Experience
    </span>
  );
}

/** Puts the experience's theme variables on <html> (body background, sheets and dialogs rendered in portals). */
function applyTheme(id: string, appearance: Appearance, neon: NeonColour) {
  const el = document.documentElement;
  for (const k of APPEARANCE_ONLY_VARS) el.style.removeProperty(k);
  for (const [k, v] of Object.entries(themeVars(id, appearance, neon))) el.style.setProperty(k, v);
  el.setAttribute("data-experience", id);
  el.setAttribute("data-appearance", appearance); // D179: map, stamps and glows follow (globals.css)
  if (appearance === "neon") el.setAttribute("data-neon", neon); else el.removeAttribute("data-neon");
}

/** URLs that belong to the Food module (historical, unprefixed). */
const FOOD_PATHS = ["/", "/explore", "/discover", "/what-to-eat", "/catalogue", "/dishes", "/nearby", "/places", "/passport"];
const norm = (p: string) => (p.endsWith("/") ? p : p + "/");
/** A module's map slot is its base path, so it matches exactly; other slots match their subtree. */
const isActive = (path: string, href: string, base: string) =>
  href === "/" ? path === "/" || path.startsWith("/explore") : href === base ? norm(path) === href : norm(path).startsWith(norm(href));

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const { t, locale, here } = useT();
  const stored = useUser((s) => s.experience);
  const mod = moduleForPath(path);
  // A module's own URLs decide the module (deep links); Food's URLs mean Food; shared pages (Saved, Settings,
  // account) use the chosen mode.
  const foodPage = FOOD_PATHS.some((p) => (p === "/" ? path === "/" : path === p || path.startsWith(p + "/")));
  const exp = getExperience(mod?.id ?? (foodPage ? "food" : stored));
  const setExperience = useUser((s) => s.setExperience);
  const hydrated = useUser((s) => s.hydrated);
  useEffect(() => { if (hydrated && foodPage && stored !== "food") setExperience("food"); }, [hydrated, foodPage, stored, setExperience]);
  useEffect(() => { recordPath(path); }, [path]);
  const nav = navFor(exp);
  const setLocale = useUser((s) => s.setLocale);
  const showSamples = useShowSamples();
  // Pastel theme of the active experience: shared tokens re-tinted (also on <html> for body + portals).
  const appearance = useUser((s) => s.appearance) ?? "light";
  const neon = useUser((s) => s.neon) ?? "aqua";
  const vars = themeVars(exp.id, appearance, neon);
  useEffect(() => { applyTheme(exp.id, appearance, neon); }, [exp.id, appearance, neon]);
  const onMap = path === "/" || path.startsWith("/explore") || (mod ? norm(path) === mod.routes.map : false);
  const onDiscover = norm(path).startsWith(norm(exp.routes.discover));
  const fullBleed = path === "/" || path.startsWith("/explore") || path.startsWith("/nearby") ||
    Boolean(mod && (norm(path) === mod.routes.map || norm(path).startsWith(mod.routes.nearby))); // module establishment maps

  // D146: Inspo is full screen — no app header and no tab bar; the feed draws its own transparent icons.
  if (path.startsWith("/inspo") || path.startsWith("/watch"))
    return <div className="h-dvh bg-black" style={vars as React.CSSProperties} data-experience={exp.id} data-immersive="1" data-shell="">{children}</div>;

  return (
    <div className={cn("flex flex-col bg-ivory", fullBleed ? "h-dvh" : "min-h-dvh")} style={vars as React.CSSProperties} data-experience={exp.id} data-shell="">
      {/* D179: rimless on phones (no bar or border, a soft fade); it stays in the flow so it never covers the map's own controls. */}
      <header className="rimless-header sticky top-0 z-40 lg:border-b lg:border-line/70 lg:bg-ivory/90 lg:backdrop-blur" data-testid="app-header">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 md:h-16 md:px-6">
          <Link href={exp.routes.map} className="flex shrink-0 items-baseline gap-2 whitespace-nowrap" aria-label="K's Experience home">
            <Wordmark />
            <span className="hidden rounded-full bg-sage-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest whitespace-nowrap sm:inline lg:hidden min-[1680px]:inline">
              {here(loc(exp.name, locale))}
            </span>
          </Link>
          <nav className="ml-2 hidden items-center gap-0.5 lg:flex xl:ml-6 xl:gap-1" aria-label="Main">
            {nav.map((n) => {
              const Icon = NAV_ICONS[n.icon];
              const active = isActive(path, n.href, exp.basePath);
              return (
                <Link
                  key={n.slot}
                  href={n.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm transition-colors xl:px-3",
                    active ? "bg-sage-soft font-medium text-forest" : "text-charcoal/80 hover:bg-ivory-deep",
                  )}
                  data-testid={`nav-${n.slot}`}
                  aria-label={loc(n.label, locale)}
                  aria-current={active ? "page" : undefined}
                >
                  {Icon && <Icon className={cn("size-4 shrink-0", active ? "text-forest" : "text-charcoal/60")} aria-hidden />}
                  {/* Full label on wide screens; the short label (as on the phone bar) on laptop widths so it fits in one line. */}
                  <span className="hidden min-[1440px]:inline">{loc(n.label, locale)}</span>
                  <span className="min-[1440px]:hidden" title={loc(n.label, locale)}>{n.slot === "map" ? (locale === "vi" ? "Bản đồ" : "Map") : loc(n.short, locale)}</span>
                </Link>
              );
            })}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            {exp.id === "food" && <CountrySwitch />}
            <div className="flex h-8 items-center rounded-full border border-line p-0.5 text-xs font-semibold" role="group" aria-label="Language" data-testid="lang-toggle">
              {(["en", "vi"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLocale(l)}
                  aria-pressed={locale === l}
                  className={cn("h-full rounded-full px-2.5 tracking-wide transition-colors", locale === l ? "bg-forest text-ivory" : "text-charcoal/60 hover:text-charcoal")}
                  data-testid={`lang-${l}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <Link href="/saved" className={cn("hidden rounded-full p-2 hover:bg-ivory-deep sm:block lg:hidden", isActive(path, "/saved", exp.basePath) && "text-terracotta")} aria-label={t("nav.saved")}>
              <NAV_ICONS.bookmark className="size-5" />
            </Link>
            <Link href="/settings" className={cn("rounded-full p-2 hover:bg-ivory-deep", isActive(path, "/settings", exp.basePath) && "text-terracotta")} aria-label={t("nav.settings")} data-testid="nav-settings">
              <Settings className="size-5" />
            </Link>
          </div>
        </div>
        {showSamples && ( /* development/test builds only — never in production */
          <div className="border-t border-[#e9d9a6] bg-[#fbf3d9] text-[11.5px] leading-snug text-[#5f4a0f]" data-testid="data-banner">
            <p className="mx-auto max-w-7xl px-4 py-1.5 md:px-6">
              <strong className="mr-1 rounded bg-[#f0d878] px-1 py-px text-[10px] uppercase tracking-wider">Sample</strong>
              {t("sample.banner")}
            </p>
          </div>
        )}
      </header>
      {/* D153 (PO): no Map | Discover switch — Discover is not in the menu any more (its page still works from links). */}

      {exp.id === "food" && onDiscover && (
        /* C5 (Sprint 5): the Atlas answers "where does this dish come from?"; today's meal has its own door. */
        <div className="z-30 border-b border-line/70 bg-ivory/95 px-4 py-2 md:px-6" data-testid="entry-near-bar">
          <div className="mx-auto max-w-lg lg:max-w-7xl"><NearMeEntry className="lg:max-w-md" /></div>
        </div>
      )}
      <main className={cn("group/main relative flex-1", fullBleed ? "min-h-0 pb-[calc(57px+env(safe-area-inset-bottom))] lg:pb-0" : "pb-24 lg:pb-12")}>
        {/* D131: on the Food Map, "Find food near me" floats over the map's bottom-left corner (above the zoom hint, results button and tab bar on phones). */}
        {exp.id === "food" && onMap && (
          /* D149: hidden while a dish card is open so it never covers the food. */
          <div className="pointer-events-none absolute bottom-[calc(57px+env(safe-area-inset-bottom)+7.25rem)] left-3 z-30 group-has-[[data-dish-open]]/main:hidden lg:bottom-4" data-testid="entry-near-bar">
            <NearMeEntry compact className="pointer-events-auto shadow-[0_8px_24px_-10px_rgba(41,45,41,.55)]" />
          </div>
        )}
        {children}
      </main>

      <nav
        className="rimless-fade-b fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] pt-2 lg:hidden"
        aria-label="Main mobile"
      >
        <div className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${nav.filter((n) => n.mobile).length}, minmax(0, 1fr))` }}>
          {nav.filter((n) => n.mobile).map((n) => {
            const Icon = NAV_ICONS[n.icon];
            const active = isActive(path, n.href, exp.basePath) || (n.slot === "map" && onDiscover);
            return (
              /* D179: rimless like Inspo — icon only (named for screen readers), no bar or rim; the active icon is larger. */
              <Link key={n.slot} href={n.href} className={cn("rimless-halo flex h-12 items-center justify-center", active ? "text-forest" : "text-charcoal/70")} aria-label={loc(n.short, locale)} title={loc(n.short, locale)} aria-current={active ? "page" : undefined} data-testid={`tab-${n.slot}`}>
                <Icon className={active ? "size-7" : "size-6"} />
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
