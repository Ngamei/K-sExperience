"use client";
import { useUser } from "@/lib/store/user";
import { getDestination, type Destination } from "./destinations";

/** D182 — the country/city the person is looking at (Settings → Destination; defaults to Vietnam · HCMC). */
export function useDestination(): Destination {
  return getDestination(useUser((s) => s.destination));
}
