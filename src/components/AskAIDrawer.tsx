import { useState, useRef, useEffect } from "react";
import { Sparkles, Send } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Link } from "react-router-dom";
import { useData } from "@/context/DataContext";
import { supabase, DEMO_USER_ID } from "@/lib/supabase";

type ApiMessage = { role: "user" | "assistant"; content: string };

type ChatMsg =
  | { role: "user"; text: string }
  | { role: "ai"; text: string }
  | { role: "ai-results"; text: string; ids: string[] }
  | { role: "ai-loading" };

const STARTER: ChatMsg = {
  role: "ai",
  text: "Let's find you the perfect table. What city, date, and time are you thinking — and how many people? You can say something like 'NYC, this Friday around 8pm, 2 people' or just pick one of the options below.",
};

const SUGGESTIONS = [
  "NYC · Tonight · around 8pm · 2 people",
  "NYC · This weekend · flexible time · 2 people",
  "Flexible on everything — just surprise me",
];

function TypingDots() {
  return (
    <div className="flex justify-start">
      <div className="bg-accent rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5 items-center">
        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" />
      </div>
    </div>
  );
}

function RestaurantResultCard({
  id,
  restaurants,
  onClose,
}: {
  id: string;
  restaurants: ReturnType<typeof useData>["restaurants"];
  onClose: () => void;
}) {
  const r = restaurants.find((x) => x.id === id);
  if (!r) return null;
  return (
    <div className="flex gap-3 p-2.5 rounded-xl border border-border bg-background">
      <img
        src={r.image}
        alt={r.name}
        className="h-16 w-16 rounded-lg object-cover shrink-0"
        loading="lazy"
      />
      <div className="flex-1 min-w-0">
        <p className="font-serif-display text-sm leading-tight truncate">{r.name}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
          {r.cuisine} · {r.neighborhood} · {r.price}
        </p>
        <p className="text-[11px] text-muted-foreground truncate">
          {r.slots.slice(0, 3).join("  ·  ")}
        </p>
        <Link
          to={`/restaurant/${r.id}`}
          onClick={onClose}
          className="inline-block mt-1.5 text-[10px] uppercase tracking-widest bg-primary text-primary-foreground px-2.5 py-1 rounded font-semibold"
        >
          Reserve
        </Link>
      </div>
    </div>
  );
}

export default function AskAIDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { restaurants } = useData();
  const [displayMsgs, setDisplayMsgs] = useState<ChatMsg[]>([STARTER]);
  const [apiMsgs, setApiMsgs] = useState<ApiMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatDate, setChatDate] = useState<string | null>(null);
  const [chatParty, setChatParty] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayMsgs]);

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => {
        setDisplayMsgs([STARTER]);
        setApiMsgs([]);
        setInput("");
        setLoading(false);
        setChatDate(null);
        setChatParty(null);
      }, 300);
      return () => clearTimeout(t);
    }
  }, [open]);

  const handleSend = async (text: string) => {
    const q = text.trim();
    if (!q || loading) return;
    setInput("");
    setLoading(true);

    const newUserApiMsg: ApiMessage = { role: "user", content: q };
    const nextApiMsgs = [...apiMsgs, newUserApiMsg];
    setApiMsgs(nextApiMsgs);

    setDisplayMsgs((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "ai-loading" },
    ]);

    try {
      const { data, error } = await supabase.functions.invoke("smooth-worker", {
        body: {
          messages: nextApiMsgs,
          userId: DEMO_USER_ID,
          date: chatDate,
          partySize: chatParty,
        },
      });

      if (error) throw error;

      // Store date/party extracted by Claude for use in subsequent turns
      if (data.extractedDate) setChatDate(data.extractedDate);
      if (data.extractedPartySize) setChatParty(data.extractedPartySize);

      const assistantApiMsg: ApiMessage = {
        role: "assistant",
        content: data.message,
      };
      setApiMsgs((prev) => [...prev, assistantApiMsg]);

      setDisplayMsgs((prev) => {
        const withoutLoader = prev.filter((m) => m.role !== "ai-loading");
        if (data.restaurantIds?.length > 0) {
          return [
            ...withoutLoader,
            { role: "ai-results", text: data.message, ids: data.restaurantIds },
          ];
        }
        return [...withoutLoader, { role: "ai", text: data.message }];
      });
    } catch (err) {
      console.error("AI chat error:", err);
      setApiMsgs((prev) => prev.slice(0, -1));
      setDisplayMsgs((prev) => [
        ...prev.filter((m) => m.role !== "ai-loading"),
        {
          role: "ai",
          text: "Sorry, I couldn't connect right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-[85vh] bg-card border-border p-0 flex flex-col rounded-t-2xl"
      >
        <SheetHeader className="px-4 pt-4 pb-3 border-b border-border shrink-0">
          <SheetTitle className="flex items-center gap-2 text-base font-medium">
            <Sparkles className="h-4 w-4 text-primary" />
            Ask Resy AI
          </SheetTitle>
        </SheetHeader>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {displayMsgs.map((m, i) => {
            if (m.role === "user") {
              return (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[80%] bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-3.5 py-2 text-sm">
                    {m.text}
                  </div>
                </div>
              );
            }

            if (m.role === "ai-loading") {
              return <TypingDots key={i} />;
            }

            if (m.role === "ai") {
              return (
                <div key={i} className="flex justify-start">
                  <div className="max-w-[85%] bg-accent text-foreground rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm leading-relaxed">
                    {m.text}
                  </div>
                </div>
              );
            }

            // ai-results
            return (
              <div key={i} className="space-y-2.5">
                <div className="flex justify-start">
                  <div className="max-w-[85%] bg-accent text-foreground rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm leading-relaxed">
                    {m.text}
                  </div>
                </div>
                <div className="space-y-2">
                  {m.ids.map((id) => (
                    <RestaurantResultCard
                      key={id}
                      id={id}
                      restaurants={restaurants}
                      onClose={() => onOpenChange(false)}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {displayMsgs.length === 1 && (
            <div className="pt-1 space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                Try asking
              </p>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  className="w-full text-left text-xs text-foreground/90 px-3 py-2.5 rounded-xl border border-border hover:bg-accent transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border p-3 pb-4 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 bg-background border border-border rounded-full px-4 py-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tell me what you're craving…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-8 w-8 flex items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40 transition-opacity"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
