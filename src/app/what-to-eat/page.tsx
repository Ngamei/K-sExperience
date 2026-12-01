import type { Metadata } from "next";
import { EatTodayPage } from "@/components/food/eat-today-page";
import { EatTodayGate } from "@/components/auth/auth-gate";
export const metadata: Metadata = { title: "Hôm nay ăn gì?", description: "What to eat today — daily Vietnamese food suggestions with places in Ho Chi Minh City." };
export default function Page() { return <EatTodayGate><EatTodayPage /></EatTodayGate>; }
