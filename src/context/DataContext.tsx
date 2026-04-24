import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { restaurantImageMap, collectionImageMap } from "@/data/mockData";
import type { Restaurant, Collection } from "@/data/mockData";

type DataContextValue = {
  dataLoading: boolean;
  restaurants: Restaurant[];
  collections: Collection[];
  getRestaurant: (id: string) => Restaurant | undefined;
  getCollection: (id: string) => Collection | undefined;
};

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [dataLoading, setDataLoading] = useState(true);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);

  useEffect(() => {
    async function load() {
      const [restResult, collResult] = await Promise.all([
        supabase
          .from("restaurants")
          .select("*, menu_items(name, description, price, sort_order)")
          .order("name"),
        supabase
          .from("collections")
          .select("*, collection_restaurants(restaurant_id, sort_order)")
          .order("id"),
      ]);

      if (restResult.data) {
        const mapped: Restaurant[] = restResult.data.map((r: any) => ({
          id: r.id,
          name: r.name,
          cuisine: r.cuisine,
          price: r.price,
          neighborhood: r.neighborhood,
          rating: Number(r.rating),
          reviews: r.reviews,
          bookingsToday: r.bookings_today,
          about: r.about ?? "",
          slots: r.slots ?? [],
          seatingTypes: r.seating_types ?? [],
          badges: r.badges ?? [],
          image: restaurantImageMap[r.id]?.image ?? "",
          images: restaurantImageMap[r.id]?.images ?? [],
          menu: [...(r.menu_items ?? [])]
            .sort((a: any, b: any) => a.sort_order - b.sort_order)
            .map((m: any) => ({ name: m.name, description: m.description, price: m.price })),
        }));
        setRestaurants(mapped);
      }

      if (collResult.data) {
        const mapped: Collection[] = collResult.data.map((c: any) => ({
          id: c.id,
          title: c.title,
          subtitle: c.subtitle ?? "",
          image: collectionImageMap[c.id] ?? "",
          restaurantIds: [...(c.collection_restaurants ?? [])]
            .sort((a: any, b: any) => a.sort_order - b.sort_order)
            .map((cr: any) => cr.restaurant_id),
        }));
        setCollections(mapped);
      }

      setDataLoading(false);
    }
    load();
  }, []);

  const getRestaurant = (id: string) => restaurants.find((r) => r.id === id);
  const getCollection = (id: string) => collections.find((c) => c.id === id);

  return (
    <DataContext.Provider value={{ dataLoading, restaurants, collections, getRestaurant, getCollection }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
