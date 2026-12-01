import type { Metadata } from "next";
import { EatTodayPage } from "@/components/food/eat-today-page";
export const metadata: Metadata = { title: "Hôm nay ăn gì?", description: "What to eat today — daily Vietnamese food suggestions with places in Ho Chi Minh City." };
// D156 (PO): open to everyone again (no sign-in) while it is being fixed.
export default function Page() { return <EatTodayPage />; }
