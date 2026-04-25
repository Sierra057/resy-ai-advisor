import { createContext, useContext, useState, useEffect, useRef, ReactNode } from "react";
import { supabase, DEMO_USER_ID } from "@/lib/supabase";
import type { UserProfile } from "@/data/mockData";

export type Reservation = {
  id: string;
  restaurantId: string;
  date: string;
  time: string;
  partySize: number;
  seatingType: string;
};

export type NotifyRequest = {
  id: string;
  restaurantId: string;
  date: string;
  time: string;
  partySize: number;
};

export type ApiMessage = { role: "user" | "assistant"; content: string };
export type ChatMsg =
  | { role: "user"; text: string }
  | { role: "ai"; text: string }
  | { role: "ai-results"; text: string; ids: string[] }
  | { role: "ai-loading" };

export const AI_STARTER: ChatMsg = {
  role: "ai",
  text: "Let's find you the perfect table. What city, date, and time are you thinking — and how many people? You can say something like 'NYC, this Friday around 8pm, 2 people' or just pick one of the options below.",
};

type AppContextValue = {
  user: UserProfile | null;
  loading: boolean;
  reservations: Reservation[];
  addReservation: (r: Omit<Reservation, "id">) => Promise<void>;
  cancelReservation: (id: string) => Promise<void>;
  favorites: string[];
  toggleFavorite: (id: string) => Promise<void>;
  notifies: NotifyRequest[];
  addNotify: (n: Omit<NotifyRequest, "id">) => Promise<void>;
  removeNotify: (id: string) => Promise<void>;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (v: boolean) => void;
  aiDisplayMsgs: ChatMsg[];
  setAiDisplayMsgs: React.Dispatch<React.SetStateAction<ChatMsg[]>>;
  aiApiMsgs: ApiMessage[];
  setAiApiMsgs: React.Dispatch<React.SetStateAction<ApiMessage[]>>;
  aiChatDate: string | null;
  setAiChatDate: (v: string | null) => void;
  aiChatParty: number | null;
  setAiChatParty: (v: number | null) => void;
  resetAiChat: () => void;
  aiDrawerReturnPending: boolean;
  setAiDrawerReturnPending: (v: boolean) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [notifies, setNotifies] = useState<NotifyRequest[]>([]);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [aiDisplayMsgs, setAiDisplayMsgs] = useState<ChatMsg[]>([AI_STARTER]);
  const [aiApiMsgs, setAiApiMsgs] = useState<ApiMessage[]>([]);
  const [aiChatDate, setAiChatDate] = useState<string | null>(null);
  const [aiChatParty, setAiChatParty] = useState<number | null>(null);

  const [aiDrawerReturnPending, setAiDrawerReturnPending] = useState(false);

  const resetAiChat = () => {
    setAiDisplayMsgs([AI_STARTER]);
    setAiApiMsgs([]);
    setAiChatDate(null);
    setAiChatParty(null);
  };

  useEffect(() => {
    async function load() {
      const [profileRes, tasteRes, resRes, favRes, notifyRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", DEMO_USER_ID).single(),
        supabase.from("taste_profiles").select("*").eq("user_id", DEMO_USER_ID).single(),
        supabase.from("reservations").select("*").eq("user_id", DEMO_USER_ID).order("date"),
        supabase.from("favorites").select("restaurant_id").eq("user_id", DEMO_USER_ID),
        supabase.from("notify_requests").select("*").eq("user_id", DEMO_USER_ID).order("created_at", { ascending: false }),
      ]);

      if (profileRes.data && tasteRes.data) {
        const p = profileRes.data;
        const t = tasteRes.data;
        setUser({
          name: p.name,
          firstName: p.name.split(" ")[0],
          email: p.email,
          memberSince: p.member_since,
          memberTier: p.member_tier,
          totalDines: p.total_dines,
          avatarInitial: p.avatar_initial,
          city: p.city,
          tasteProfile: {
            summary: t.summary ?? "",
            cuisines: t.cuisines ?? [],
            vibes: t.vibes ?? [],
            spend: t.spend ?? [],
            avoids: t.avoids ?? [],
            insights: (t.insights ?? []) as { icon: "clock" | "pin"; text: string }[],
          },
        });
      }

      if (resRes.data) {
        setReservations(
          resRes.data.map((r: any) => ({
            id: r.id,
            restaurantId: r.restaurant_id,
            date: r.date,
            time: r.time,
            partySize: r.party_size,
            seatingType: r.seating_type,
          }))
        );
      }

      if (favRes.data) setFavorites(favRes.data.map((f: any) => f.restaurant_id));
      if (notifyRes.data) {
        setNotifies(
          notifyRes.data.map((n: any) => ({
            id: n.id,
            restaurantId: n.restaurant_id,
            date: n.date,
            time: n.time,
            partySize: n.party_size,
          }))
        );
      }

      setLoading(false);
    }
    load();
  }, []);

  const addReservation = async (r: Omit<Reservation, "id">) => {
    const { data } = await supabase
      .from("reservations")
      .insert({
        user_id: DEMO_USER_ID,
        restaurant_id: r.restaurantId,
        date: r.date,
        time: r.time,
        party_size: r.partySize,
        seating_type: r.seatingType,
      })
      .select()
      .single();
    if (data)
      setReservations((prev) => [
        { id: data.id, restaurantId: data.restaurant_id, date: data.date, time: data.time, partySize: data.party_size, seatingType: data.seating_type },
        ...prev,
      ]);
  };

  const cancelReservation = async (id: string) => {
    await supabase.from("reservations").delete().eq("id", id);
    setReservations((prev) => prev.filter((r) => r.id !== id));
  };

  const toggleFavorite = async (restaurantId: string) => {
    if (favorites.includes(restaurantId)) {
      await supabase.from("favorites").delete().eq("user_id", DEMO_USER_ID).eq("restaurant_id", restaurantId);
      setFavorites((prev) => prev.filter((id) => id !== restaurantId));
    } else {
      await supabase.from("favorites").insert({ user_id: DEMO_USER_ID, restaurant_id: restaurantId });
      setFavorites((prev) => [...prev, restaurantId]);
    }
  };

  const addNotify = async (n: Omit<NotifyRequest, "id">) => {
    const { data } = await supabase
      .from("notify_requests")
      .insert({ user_id: DEMO_USER_ID, restaurant_id: n.restaurantId, date: n.date, time: n.time, party_size: n.partySize })
      .select()
      .single();
    if (data)
      setNotifies((prev) => [
        { id: data.id, restaurantId: data.restaurant_id, date: data.date, time: data.time, partySize: data.party_size },
        ...prev,
      ]);
  };

  const removeNotify = async (id: string) => {
    await supabase.from("notify_requests").delete().eq("id", id);
    setNotifies((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <AppContext.Provider value={{ user, loading, reservations, addReservation, cancelReservation, favorites, toggleFavorite, notifies, addNotify, removeNotify, aiDrawerOpen, setAiDrawerOpen, aiDisplayMsgs, setAiDisplayMsgs, aiApiMsgs, setAiApiMsgs, aiChatDate, setAiChatDate, aiChatParty, setAiChatParty, resetAiChat, aiDrawerReturnPending, setAiDrawerReturnPending }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
