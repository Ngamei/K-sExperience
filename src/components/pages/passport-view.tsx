"use client";
import { useMemo } from "react";
import { useUser } from "@/lib/store/user";
import { passportProgress } from "@/lib/food/passport";
import { PassportAccountBar, ExperienceModules } from "@/components/auth/passport-account";
import { useFoodData } from "@/components/food/food-data";
import { PassportBook } from "@/components/passport/passport-book";

/** D150: the Food Passport is a booklet (cover, identity, region stamp pages, visa page, memories). */
export function PassportView() {
  const { dishes, regions } = useFoodData();
  const triedObj = useUser((s) => s.tried);
  const tried = useMemo(() => new Set(Object.keys(triedObj)), [triedObj]);
  const p = passportProgress(dishes, regions, tried);
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <ExperienceModules />
      <PassportAccountBar stats={{ tried: p.triedCount, provinces: p.provincesTried, regions: p.regionsExplored }} />
      <PassportBook />
    </div>
  );
}
