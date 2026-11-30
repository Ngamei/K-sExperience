import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerInvite } from "@/components/partner/partner-views";
export const metadata: Metadata = { title: "Không gian đối tác · Partner workspace", robots: { index: false } };
export default function Page() { return <Suspense><PartnerInvite /></Suspense>; }
