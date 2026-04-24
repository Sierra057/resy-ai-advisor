import { supabase, DEMO_USER_ID } from "./supabase";
import { format } from "date-fns";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

export type FreeSlot = {
  date: string;        // "2026-04-25"
  startTime: string;   // "7:00 PM"
  endTime: string;     // "11:00 PM"
  title: string;
};

export type AvailableOption = {
  restaurantId: string;
  date: string;
  time: string;
  partySize: number;
};

export type AIRecommendationContext = {
  user: {
    name: string;
    city: string;
    tasteProfile: {
      summary: string;
      cuisines: string[];
      vibes: string[];
      spend: string[];
      avoids: string[];
    };
  };
  freeSlots: FreeSlot[];
  availableOptions: AvailableOption[];  // free slot + available restaurant combinations
  recentDines: { restaurantId: string; date: string }[];
};

// ─────────────────────────────────────────────
// 1. Get user's free evenings from user_calendar
// ─────────────────────────────────────────────

export async function getUserFreeSlots(userId = DEMO_USER_ID): Promise<FreeSlot[]> {
  const today = format(new Date(), "yyyy-MM-dd");
  const { data } = await supabase
    .from("user_calendar")
    .select("*")
    .eq("user_id", userId)
    .eq("busy", false)
    .gte("date", today)
    .order("date");

  return (data ?? []).map((row: any) => ({
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    title: row.title ?? "Free",
  }));
}

// ─────────────────────────────────────────────
// 2. Get restaurants available on a specific date/time/party
// ─────────────────────────────────────────────

export async function getAvailableRestaurants(
  date: string,
  partySize: number
): Promise<{ restaurantId: string; time: string }[]> {
  const dbPartySize = partySize <= 3 ? 2 : 4;
  const { data } = await supabase
    .from("restaurant_availability")
    .select("restaurant_id, time")
    .eq("date", date)
    .eq("party_size", dbPartySize)
    .eq("available", true);

  return (data ?? []).map((row: any) => ({
    restaurantId: row.restaurant_id,
    time: row.time,
  }));
}

// ─────────────────────────────────────────────
// 3. Build full AI context — combines everything
//    the AI needs to make a smart recommendation
// ─────────────────────────────────────────────

export async function buildAIContext(partySize = 2): Promise<AIRecommendationContext> {
  const [profileRes, tasteRes, calendarRes, recentRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", DEMO_USER_ID).single(),
    supabase.from("taste_profiles").select("*").eq("user_id", DEMO_USER_ID).single(),
    supabase
      .from("user_calendar")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .eq("busy", false)
      .gte("date", format(new Date(), "yyyy-MM-dd"))
      .order("date"),
    supabase
      .from("reservations")
      .select("restaurant_id, date")
      .eq("user_id", DEMO_USER_ID)
      .lt("date", new Date().toISOString())
      .order("date", { ascending: false })
      .limit(5),
  ]);

  const freeSlots: FreeSlot[] = (calendarRes.data ?? []).map((row: any) => ({
    date: row.date,
    startTime: row.start_time,
    endTime: row.end_time,
    title: row.title ?? "Free",
  }));

  // For each free slot, find restaurants with availability
  const availableOptions: AvailableOption[] = [];
  await Promise.all(
    freeSlots.map(async (slot) => {
      const options = await getAvailableRestaurants(slot.date, partySize);
      options.forEach((opt) => {
        availableOptions.push({ ...opt, date: slot.date, partySize });
      });
    })
  );

  const profile = profileRes.data;
  const taste = tasteRes.data;

  return {
    user: {
      name: profile?.name ?? "Guest",
      city: profile?.city ?? "New York",
      tasteProfile: {
        summary: taste?.summary ?? "",
        cuisines: taste?.cuisines ?? [],
        vibes: taste?.vibes ?? [],
        spend: taste?.spend ?? [],
        avoids: taste?.avoids ?? [],
      },
    },
    freeSlots,
    availableOptions,
    recentDines: (recentRes.data ?? []).map((r: any) => ({
      restaurantId: r.restaurant_id,
      date: r.date,
    })),
  };
}

// ─────────────────────────────────────────────
// 4. Format context as a prompt string for Claude
// ─────────────────────────────────────────────

export function formatContextForAI(ctx: AIRecommendationContext, userQuery: string): string {
  const freeDates = ctx.freeSlots
    .map((s) => `  - ${s.date} from ${s.startTime} to ${s.endTime}`)
    .join("\n");

  const available = ctx.availableOptions.slice(0, 20)
    .map((o) => `  - ${o.restaurantId} on ${o.date} at ${o.time} (party of ${o.partySize})`)
    .join("\n");

  const recentDines = ctx.recentDines
    .map((r) => `  - ${r.restaurantId} (${r.date.split("T")[0]})`)
    .join("\n");

  return `You are Resy AI, a restaurant concierge for ${ctx.user.name} in ${ctx.user.city}.

USER TASTE PROFILE:
${ctx.user.tasteProfile.summary}
- Favorite cuisines: ${ctx.user.tasteProfile.cuisines.join(", ")}
- Preferred vibes: ${ctx.user.tasteProfile.vibes.join(", ")}
- Typical spend: ${ctx.user.tasteProfile.spend.join(", ")}
- Avoids: ${ctx.user.tasteProfile.avoids.join(", ")}

USER'S FREE EVENINGS (next 2 weeks):
${freeDates || "  No free slots found"}

AVAILABLE TABLES MATCHING FREE SLOTS:
${available || "  No availability found"}

RECENT DINING HISTORY:
${recentDines || "  No recent dines"}

USER'S REQUEST: "${userQuery}"

Recommend 2–3 restaurants from the available options above. For each, explain why it matches this user's taste and confirm the exact date and time. Be concise and conversational.`;
}
