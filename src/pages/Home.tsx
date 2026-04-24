import { useState, useEffect } from "react";
import MobileShell from "@/components/MobileShell";
import SearchBar, { type SearchFilters } from "@/components/SearchBar";
import { RestaurantCardWide, RestaurantRow } from "@/components/RestaurantCard";
import AskAIDrawer from "@/components/AskAIDrawer";
import { useData } from "@/context/DataContext";
import { supabase } from "@/lib/supabase";
import { Link } from "react-router-dom";
import { ChevronRight, Sparkles } from "lucide-react";
import { format, isToday } from "date-fns";

function parseTime(t: string): number {
  const [time, meridiem] = t.split(" ");
  const [h, m] = time.split(":").map(Number);
  const hours = meridiem === "PM" && h !== 12 ? h + 12 : meridiem === "AM" && h === 12 ? 0 : h;
  return hours * 60 + m;
}

export default function Home() {
  const { restaurants, collections, dataLoading } = useData();
  const [applied, setApplied] = useState<SearchFilters | null>(null);
  const [askOpen, setAskOpen] = useState(false);
  const [availableIds, setAvailableIds] = useState<Set<string> | null>(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);

  // When filters change, query restaurant_availability from Supabase
  useEffect(() => {
    if (!applied) {
      setAvailableIds(null);
      return;
    }

    setAvailabilityLoading(true);
    const dateStr = format(applied.date, "yyyy-MM-dd");
    const dbPartySize = applied.party <= 3 ? 2 : 4;

    supabase
      .from("restaurant_availability")
      .select("restaurant_id")
      .eq("date", dateStr)
      .eq("party_size", dbPartySize)
      .eq("available", true)
      .then(({ data }) => {
        setAvailableIds(new Set((data ?? []).map((d: any) => d.restaurant_id)));
        setAvailabilityLoading(false);
      });
  }, [applied]);

  const filtered = !applied
    ? restaurants
    : restaurants.filter((r) => {
        // Filter by date + party availability from DB
        if (availableIds !== null && !availableIds.has(r.id)) return false;
        // Filter by time range
        return r.slots.some((slot) => {
          const slotMin = parseTime(slot);
          const startMin = parseTime(applied.startTime);
          const endMin = parseTime(applied.endTime);
          return slotMin >= startMin && slotMin <= endMin;
        });
      });

  const tonight = (filtered.length > 0 ? filtered : restaurants).slice(0, 5);
  const nearby = restaurants.filter((r) => !tonight.find((t) => t.id === r.id)).slice(0, 5);

  const sectionTitle = !applied
    ? "Available near you"
    : `Available ${isToday(applied.date) ? "tonight" : format(applied.date, "MMM d")} near you`;

  const sectionMeta = applied
    ? `${applied.startTime === applied.endTime ? applied.startTime : `${applied.startTime} – ${applied.endTime}`} · ${applied.party} ${applied.party === 1 ? "person" : "people"} · ${applied.city}`
    : null;

  if (dataLoading) {
    return (
      <MobileShell>
        <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
          Loading…
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <header className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-5">
          <h1 className="font-serif-display text-3xl tracking-tight">
            <span className="text-primary">Resy</span>
          </h1>
          <button className="text-xs uppercase tracking-widest text-muted-foreground">Help</button>
        </div>
        <SearchBar onSearch={setApplied} />
        <button
          onClick={() => setAskOpen(true)}
          className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-md bg-card border border-white/10 text-sm text-foreground hover:bg-accent transition-colors"
        >
          <Sparkles className="h-4 w-4 text-primary" />
          Not sure where to go? Ask AI
        </button>
      </header>

      <AskAIDrawer open={askOpen} onOpenChange={setAskOpen} />

      <section className="mt-2">
        <div className="px-4 mb-3">
          <h2 className="font-serif-display text-xl">{sectionTitle}</h2>
          {sectionMeta && <p className="text-xs text-muted-foreground mt-1">{sectionMeta}</p>}
        </div>
        {availabilityLoading ? (
          <div className="px-4 text-sm text-muted-foreground py-6 text-center">Checking availability…</div>
        ) : filtered.length === 0 && applied ? (
          <div className="px-4 text-sm text-muted-foreground py-6 text-center">
            No tables available for those filters. Try a different date or time.
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto px-4 pb-4 no-scrollbar">
            {tonight.map((r) => <RestaurantCardWide key={r.id} r={r} />)}
          </div>
        )}
      </section>

      <section className="mt-4">
        <div className="flex items-baseline justify-between px-4 mb-3">
          <h2 className="font-serif-display text-xl">Featured Collections</h2>
          <Link to="/hits" className="text-xs uppercase tracking-widest text-muted-foreground">
            <ChevronRight className="inline h-3 w-3" /> See all
          </Link>
        </div>
        <div className="space-y-3 px-4">
          {collections.slice(0, 3).map((c) => (
            <Link
              key={c.id}
              to={`/collection/${c.id}`}
              className="block relative aspect-[16/9] rounded-md overflow-hidden group"
            >
              <img
                src={c.image}
                alt={c.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-[10px] uppercase tracking-widest text-primary mb-1">Collection</p>
                <h3 className="font-serif-display text-2xl leading-tight">{c.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{c.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-8 px-4">
        <div className="flex items-baseline justify-between mb-1">
          <h2 className="font-serif-display text-xl">Notable Nearby</h2>
        </div>
        <div>
          {nearby.map((r) => <RestaurantRow key={r.id} r={r} />)}
        </div>
      </section>
    </MobileShell>
  );
}
