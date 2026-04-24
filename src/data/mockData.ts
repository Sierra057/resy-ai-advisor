import r1 from "@/assets/restaurant-1.jpg";
import r2 from "@/assets/restaurant-2.jpg";
import r3 from "@/assets/restaurant-3.jpg";
import r4 from "@/assets/restaurant-4.jpg";
import r5 from "@/assets/restaurant-5.jpg";
import r6 from "@/assets/restaurant-6.jpg";
import r7 from "@/assets/restaurant-7.jpg";
import r8 from "@/assets/restaurant-8.jpg";
import cHit from "@/assets/collection-hitlist.jpg";
import cDate from "@/assets/collection-datenight.jpg";
import cHot from "@/assets/collection-hot.jpg";

export type MenuItem = {
  name: string;
  description?: string;
  price: string;
};

export type Restaurant = {
  id: string;
  name: string;
  image: string;
  images?: string[];
  cuisine: string;
  price: string;
  neighborhood: string;
  rating: number;
  reviews: number;
  bookingsToday: number;
  about: string;
  slots: string[];
  seatingTypes: string[];
  badges?: string[];
  menu?: MenuItem[];
};

export type Collection = {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  restaurantIds: string[];
};

export type UserProfile = {
  name: string;
  firstName: string;
  email: string;
  memberSince: string;
  memberTier: string;
  totalDines: number;
  avatarInitial: string;
  city: string;
  tasteProfile: {
    summary: string;
    cuisines: string[];
    vibes: string[];
    spend: string[];
    avoids: string[];
    insights: { icon: "clock" | "pin"; text: string }[];
  };
};

// Local image maps — images live in /assets, not in Supabase
export const restaurantImageMap: Record<string, { image: string; images: string[] }> = {
  carbone:       { image: r6, images: [r6, r3, r1] },
  tatiana:       { image: r1, images: [r1, r2, r7] },
  noda:          { image: r5, images: [r5, r2] },
  lucali:        { image: r3, images: [r3, r6] },
  westbourne:    { image: r4, images: [r4, r1] },
  keens:         { image: r7, images: [r7, r6] },
  "casa-enrique":{ image: r8, images: [r8, r3] },
  atomix:        { image: r2, images: [r2, r5] },
};

export const collectionImageMap: Record<string, string> = {
  "hit-list":             cHit,
  "date-night":           cDate,
  "hot-this-week":        cHot,
  "tasting-menus":        cHit,
  "neighborhood-classics":cDate,
  "splurge-worthy":       cHot,
};

export const cities = ["New York", "Los Angeles", "Miami", "Chicago", "London", "Paris"];
