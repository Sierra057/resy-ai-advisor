import { useRef, useEffect } from "react";
import { Sparkles, Send, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useData } from "@/context/DataContext";
import { useApp } from "@/context/AppContext";
import { supabase, DEMO_USER_ID } from "@/lib/supabase";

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

function RestaurantResultCard({ id }: { id: string }) {
  const { restaurants } = useData();
  const { setAiDrawerOpen, setAiDrawerReturnPending } = useApp();
  const navigate = useNavigate();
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
        <button
          onClick={() => {
            setAiDrawerReturnPending(true);
            setAiDrawerOpen(false);
            navigate(`/restaurant/${r.id}`);
          }}
          className="inline-block mt-1.5 text-[10px] uppercase tracking-widest bg-primary text-primary-foreground px-2.5 py-1 rounded font-semibold"
        >
          Reserve
        </button>
      </div>
    </div>
  );
}

export default function AskAIDrawer() {
  const {
    aiDrawerOpen,
    setAiDrawerOpen,
    aiDisplayMsgs,
    setAiDisplayMsgs,
    aiApiMsgs,
    setAiApiMsgs,
    aiChatDate,
    setAiChatDate,
    aiChatParty,
    setAiChatParty,
    resetAiChat,
  } = useApp();

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [aiDisplayMsgs]);

  const handleSend = async (text: string) => {
    const q = text.trim();
    if (!q || loadingRef.current) return;
    if (inputRef.current) inputRef.current.value = "";
    loadingRef.current = true;

    const newUserApiMsg = { role: "user" as const, content: q };
    const nextApiMsgs = [...aiApiMsgs, newUserApiMsg];
    setAiApiMsgs(nextApiMsgs);

    setAiDisplayMsgs((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "ai-loading" },
    ]);

    try {
      const { data, error } = await supabase.functions.invoke("smooth-worker", {
        body: {
          messages: nextApiMsgs,
          userId: DEMO_USER_ID,
          date: aiChatDate,
          partySize: aiChatParty,
        },
      });

      if (error) throw error;

      if (data.extractedDate) setAiChatDate(data.extractedDate);
      if (data.extractedPartySize) setAiChatParty(data.extractedPartySize);

      setAiApiMsgs((prev) => [...prev, { role: "assistant", content: data.message }]);

      setAiDisplayMsgs((prev) => {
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
      setAiApiMsgs((prev) => prev.slice(0, -1));
      setAiDisplayMsgs((prev) => [
        ...prev.filter((m) => m.role !== "ai-loading"),
        { role: "ai", text: "Sorry, I couldn't connect right now. Please try again." },
      ]);
    } finally {
      loadingRef.current = false;
    }
  };

  return (
    <>
      {/* Backdrop — only covers the mobile shell width */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 pointer-events-none
          ${aiDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0"}`}
        style={{ background: "rgba(0,0,0,0.5)" }}
        onClick={() => setAiDrawerOpen(false)}
      />

      {/* Drawer — constrained to mobile shell width */}
      <div
        className={`fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50
          h-[85vh] bg-card border-t border-border flex flex-col rounded-t-2xl
          transition-transform duration-300 ease-in-out
          ${aiDrawerOpen ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="px-4 pt-4 pb-3 border-b border-border shrink-0">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-base font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              Ask Resy AI
            </span>
            <div className="flex items-center gap-3">
              {aiApiMsgs.length > 0 && (
                <button
                  onClick={resetAiChat}
                  className="text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                >
                  New chat
                </button>
              )}
              <button
                onClick={() => setAiDrawerOpen(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {aiDisplayMsgs.map((m, i) => {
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

            return (
              <div key={i} className="space-y-2.5">
                <div className="flex justify-start">
                  <div className="max-w-[85%] bg-accent text-foreground rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm leading-relaxed">
                    {m.text}
                  </div>
                </div>
                <div className="space-y-2">
                  {m.ids.map((id) => (
                    <RestaurantResultCard key={id} id={id} />
                  ))}
                </div>
              </div>
            );
          })}

          {aiDisplayMsgs.length === 1 && (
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
              handleSend(inputRef.current?.value ?? "");
            }}
            className="flex items-center gap-2 bg-background border border-border rounded-full px-4 py-2"
          >
            <input
              ref={inputRef}
              placeholder="Tell me what you're craving…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              className="h-8 w-8 flex items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40 transition-opacity"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
