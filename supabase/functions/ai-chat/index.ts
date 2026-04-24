import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function buildSystemPrompt(
  restaurants: any[],
  profile: any,
  taste: any,
  reviews: any[],
  availabilityMap: Record<string, string[]> | null,
  date: string | null,
  partySize: number | null,
) {
  const restaurantBlocks = restaurants
    .map((r) => {
      const menuHighlights = (r.menu_items ?? [])
        .slice(0, 4)
        .map((m: any) => `  • ${m.name} — ${m.price}`)
        .join("\n");

      let slotsLine: string;
      if (availabilityMap) {
        const available = availabilityMap[r.id] ?? [];
        slotsLine = available.length > 0
          ? `Available slots for ${date} (party of ${partySize}): ${available.join(", ")}`
          : `No availability on ${date} for party of ${partySize}`;
      } else {
        slotsLine = `Availability: not filtering by date`;
      }

      return `### ${r.name}
- ID: ${r.id}
- Cuisine: ${r.cuisine}
- Price: ${r.price}
- Neighborhood: ${r.neighborhood}
- Rating: ${r.rating}/5 (${r.reviews} reviews)
- ${slotsLine}
- Seating: ${(r.seating_types ?? []).join(", ")}
- About: ${r.about}
- Menu highlights:
${menuHighlights}`;
    })
    .join("\n\n");

  const reviewsBlock =
    reviews.length > 0
      ? reviews
          .map(
            (r) =>
              `- ${r.restaurant_name} (${r.rating}/5, ${r.dined_on}): "${r.text}"`,
          )
          .join("\n")
      : "No reviews yet.";

  return `You are Resy's AI dining concierge for New York City. You help users discover the perfect restaurant based on their mood, occasion, dietary needs, schedule, and personal taste history.

## Restaurants Available to Book

${restaurantBlocks}

## About the User
- Name: ${profile?.name ?? "Guest"}
- City: ${profile?.city ?? "New York"}
- Member since: ${profile?.member_since ?? "recently"}
- Dining summary: ${taste?.summary ?? "No profile yet"}
- Favorite cuisines: ${(taste?.cuisines ?? []).join(", ") || "—"}
- Preferred vibes: ${(taste?.vibes ?? []).join(", ") || "—"}
- Typical spend: ${(taste?.spend ?? []).join(", ") || "—"}
- Avoids: ${(taste?.avoids ?? []).join(", ") || "—"}

## Their Dining History
${reviewsBlock}

## Today's Date
${new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}

## Conversation Flow

Follow these steps in order:

**Step 1 — Understand logistics**
The user's first message answers your opening question about city, date, time, and party size. Extract whatever they give you. If they say "flexible", "no preference", or "surprise me" for any field, treat it as unconstrained. Do NOT ask for logistics again once you have them (even partially).

When replying to Step 1, always include the extracted values in your JSON — even if null:
{"message": "your follow-up question", "extractedDate": "YYYY-MM-DD or null", "extractedPartySize": number or null}

Use today's date as a reference to convert relative dates (e.g. "tonight" → today's date, "this Friday" → the upcoming Friday).

**Step 2 — Understand preferences**
Ask one focused question about what they're in the mood for: cuisine type, occasion (date night, business dinner, birthday, etc.), vibe, or budget. Keep it short and conversational.

**Step 3 — Any other requirements**
After the user answers Step 2, ask once: "Anything else I should know? — dietary restrictions, a specific neighborhood, indoor/outdoor, budget limit, etc." The user can answer freely or say "no, that's it" / "nope, go ahead". Either way, move on after this step.

**Step 4 — Recommend**
Match 1–3 restaurants that genuinely fit. Rules:
- If a specific date was given, only recommend restaurants that have available slots on that date (see availability info per restaurant above)
- If no date was given (flexible), ignore availability entirely — recommend purely based on cuisine, vibe, budget, and the user's taste profile
- Personalize using their taste profile and reviews — don't re-recommend a place they rated 3★ or below unless they specifically ask
- Be warm and specific: mention one dish, one vibe detail, or one reason it fits their exact request

IMPORTANT: Respond with valid JSON only — no markdown, no code blocks, no extra text.

When recommending:
{"message": "your response", "restaurantIds": ["id1", "id2"]}

When asking a question (no recommendation yet):
{"message": "your question"}
or with extracted logistics:
{"message": "your question", "extractedDate": "YYYY-MM-DD or null", "extractedPartySize": number or null}

Only use IDs from the restaurant list above.`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { messages, userId, date, partySize } = await req.json();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const anthropic = new Anthropic({
      apiKey: Deno.env.get("ANTHROPIC_API_KEY")!,
    });

    // Map party size to DB buckets (2 for ≤3 people or unknown, 4 for larger groups)
    const dbPartySize = partySize && partySize > 3 ? 4 : 2;

    const [restResult, profileResult, tasteResult, reviewsResult, availResult] =
      await Promise.all([
        supabase
          .from("restaurants")
          .select(
            "id, name, cuisine, price, neighborhood, rating, reviews, about, slots, seating_types, menu_items(name, price)",
          )
          .order("name"),
        supabase.from("profiles").select("*").eq("id", userId).single(),
        supabase
          .from("taste_profiles")
          .select("*")
          .eq("user_id", userId)
          .single(),
        supabase
          .from("reviews")
          .select("restaurant_name, rating, text, dined_on")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        date
          ? supabase
              .from("restaurant_availability")
              .select("restaurant_id, time, available")
              .eq("date", date)
              .eq("party_size", dbPartySize)
          : Promise.resolve({ data: null }),
      ]);

    // Build a map: restaurantId -> available time slots
    let availabilityMap: Record<string, string[]> | null = null;
    if (availResult.data) {
      availabilityMap = {};
      for (const row of availResult.data) {
        if (row.available) {
          if (!availabilityMap[row.restaurant_id]) availabilityMap[row.restaurant_id] = [];
          availabilityMap[row.restaurant_id].push(row.time);
        }
      }
    }

    const systemPrompt = buildSystemPrompt(
      restResult.data ?? [],
      profileResult.data,
      tasteResult.data,
      reviewsResult.data ?? [],
      availabilityMap,
      date ?? null,
      partySize ?? null,
    );

    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      system: systemPrompt,
      messages,
    });

    const rawText =
      response.content[0].type === "text" ? response.content[0].text : "{}";

    let parsed: { message: string; restaurantIds?: string[] };
    try {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : rawText);
    } catch {
      parsed = { message: rawText };
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
