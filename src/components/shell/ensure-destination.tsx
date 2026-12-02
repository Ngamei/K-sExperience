"use client";
import { useEffect, useRef } from "react";
import { useUser } from "@/lib/store/user";
import { destinationOfCc } from "@/lib/places/destinations";

/**
 * D182 — a dish or place page belongs to one country. Opening it (e.g. from a shared link) switches the app to that
 * country, so its data loads and the page resolves. Done once per page visit: switching country afterwards (header)
 * is respected.
 */
export function EnsureDestination({ cc }: { cc: string | null }) {
  const current = useUser((s) => s.destination);
  const hydrated = useUser((s) => s.hydrated);
  const setDestination = useUser((s) => s.setDestination);
  const done = useRef(false);
  useEffect(() => {
    if (!cc || !hydrated || done.current) return;
    done.current = true;
    const want = destinationOfCc(cc).id;
    if (want !== current) setDestination(want);
  }, [cc, current, hydrated, setDestination]);
  return null;
}
