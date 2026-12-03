import type { Metadata } from "next";
import { MyBookingsPage } from "@/components/booking/my-bookings";
export const metadata: Metadata = { title: "Đặt chỗ của tôi · My bookings", robots: { index: false } };
export default function Page() { return <MyBookingsPage />; }
