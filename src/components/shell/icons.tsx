import { Activity, Sparkles, Play, Passport, Bag, BookOpen, Bookmark, Coffee, Compass, Flower2, Map, MapPin, Utensils, Wine } from "./lucide";
export const NAV_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  compass: Compass, map: Map, book: BookOpen, pin: MapPin, stamp: Passport, bookmark: Bookmark,
  utensils: Utensils, wine: Wine, coffee: Coffee, flower: Flower2, bag: Bag, activity: Activity, sparkles: Sparkles, play: Play,
};
