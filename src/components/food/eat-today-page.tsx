"use client";
import { STAGING } from "@/lib/env";
import { EatTodaySurprise } from "./eat-today-surprise";
import { WhatToEatView } from "./what-to-eat-view";
import { EatTodayComingSoon } from "./eat-today-coming-soon";

/**
 * D152 — Eat today. Live site: just "Surprise me" (a savory dish). The full filters and categories are not accurate
 * enough yet, so they show only on staging (preview links and test builds), under the surprise, clearly labelled.
 */
export function EatTodayPage() {
  return (
    <>
      <EatTodaySurprise />
      {!STAGING && <EatTodayComingSoon />}
      {STAGING && (
        <div className="border-t-4 border-dashed border-[#e4c35a]" data-testid="eat-today-staging">
          <p className="mx-auto max-w-6xl px-4 pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6420] md:px-6">Staging only · filters &amp; categories (not on the live site)</p>
          <WhatToEatView />
        </div>
      )}
    </>
  );
}
