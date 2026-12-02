"use client";
import { useCallback } from "react";
import { useUser } from "../store/user";
import { type DictKey, translate } from "./dict";
import { getDestination } from "../places/destinations";
import { forDestination } from "./destination-copy";

export function useT() {
  const locale = useUser((s) => s.locale);
  const destination = useUser((s) => s.destination);
  const t = useCallback(
    (key: DictKey, vars?: Record<string, string | number>) => forDestination(translate(locale, key, vars), getDestination(destination), locale),
    [locale, destination],
  );
  /** D179 — swap Vietnam/HCMC in a string for the chosen destination's country/city. */
  const here = useCallback((s: string) => forDestination(s, getDestination(destination), locale), [locale, destination]);
  return { t, locale, here };
}
