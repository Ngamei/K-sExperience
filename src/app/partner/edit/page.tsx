import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerEditor } from "@/components/partner/partner-editor";
export const metadata: Metadata = { title: "Không gian đối tác · Partner workspace", robots: { index: false } };
export default function Page() { return <Suspense><PartnerEditor /></Suspense>; }
