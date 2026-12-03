"use client";
/**
 * D187: the private page of one of K's labelled test businesses ("sample-…"). Customers never see these (RLS hides
 * sample rows, every list filters them); the business's own test owner / managers open it here to see what they
 * published — the same Business Profile page a real listing gets, with the [SAMPLE] warning on top.
 */
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { getListing, isTestBusiness } from "@/lib/partner/api";
import { businessTypeOf, type BusinessProfileModel } from "@/lib/business/profile";
import { BusinessProfile } from "@/components/business/business-profile";
import { EXPERIENCE_IDS, type ExperienceId } from "@/experiences/registry";
import type { OpeningHours } from "@/lib/data/schema";
import { card, PartnerGate, usePartnerStrings } from "./partner-common";

export function TestBusinessPage() {
  const id = useSearchParams().get("id") ?? "";
  return (
    <PartnerGate next={`/partner/sample/?id=${encodeURIComponent(id)}`} requireVerified={false}>
      {() => <TestBusiness id={id} />}
    </PartnerGate>
  );
}

function TestBusiness({ id }: { id: string }) {
  const s = usePartnerStrings();
  const sb = getSupabase()!;
  const q = useQuery({ queryKey: ["partner-test-business", id], queryFn: () => getListing(sb, id), enabled: isTestBusiness(id) });
  if (!isTestBusiness(id)) return <p className={card} role="alert">{s.errors.unknown_listing}</p>;
  if (q.isLoading) return <p className="p-6 text-sm text-muted">…</p>;
  // RLS: only the sample's own test owner / managers (and K's editors) can read it.
  if (!q.data) return <p className={card + " m-4"} role="alert" data-testid="test-business-denied">{s.errors.not_partner}</p>;
  const l = q.data as typeof q.data & { venue_type?: string };
  const exp = (l.experiences.find((e) => e !== "food" && (EXPERIENCE_IDS as readonly string[]).includes(e)) ?? "food") as ExperienceId;
  const model: BusinessProfileModel = {
    id: l.id, type: businessTypeOf(exp, l.venue_type ?? "", []), name: l.name, area: l.neighbourhood, address: l.address, chips: [],
    phone: l.contact?.phone, website: l.contact?.website, hours: (l.opening_hours as OpeningHours | null) ?? undefined,
    mapsUrl: "https://www.google.com/maps", isSample: true, sources: [], management: "platform", offerings: [],
  };
  return (
    <div data-testid="test-business-page">
      <BusinessProfile model={model} testid="test-business-detail" back={{ href: "/settings/#your-business", label: s.settings }}
        actions={{ saved: false, onSave: () => {}, saveTestId: "test-business-save", onVisited: () => {}, visitedTestId: "test-business-visited" }} />
    </div>
  );
}
