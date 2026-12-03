import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerPromotion } from "@/components/partner/promotion-tab";
export const metadata: Metadata = { title: "Quảng cáo · Promotion", robots: { index: false } };
export default function Page() { return <Suspense><PartnerPromotion /></Suspense>; }
