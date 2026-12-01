"use client";
import { EatTodaySurprise } from "./eat-today-surprise";
import { WhatToEatView } from "./what-to-eat-view";

/**
 * Eat today: "Surprise me" (a savory dish) first, then the full filters and suggestions. D156 (PO): no staging-only
 * split and no sign-in — everyone sees the same page on every link while the filters are being fixed.
 */
export function EatTodayPage() {
  return (
    <>
      <EatTodaySurprise />
      <div className="border-t border-line/70" data-testid="eat-today-full">
        <WhatToEatView />
      </div>
    </>
  );
}
