import type { Metadata } from "next";
import { PartnerDashboard } from "@/components/partner/partner-views";
export const metadata: Metadata = { title: "Không gian đối tác · Partner workspace", robots: { index: false } };
export default function Page() { return <PartnerDashboard />; }
