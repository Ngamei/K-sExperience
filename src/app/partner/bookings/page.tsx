import type { Metadata } from "next";
import { Suspense } from "react";
import { PartnerBookings } from "@/components/partner/partner-bookings";
export const metadata: Metadata = { title: "Đặt chỗ · Bookings · Partner workspace", robots: { index: false } };
export default function Page() { return <Suspense><PartnerBookings /></Suspense>; }
