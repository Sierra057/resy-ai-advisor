import { useNavigate, useParams, Link } from "react-router-dom";
import { useMemo, useState } from "react";
import MobileShell from "@/components/MobileShell";
import { useData } from "@/context/DataContext";
import { ChevronLeft, Heart, Share2, Star, Users, Minus, Plus, MapPin } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const TABS = ["About", "Menu", "Photos"] as const;

function buildDates() {
  const out: { iso: string; day: string; date: string; label?: string }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    out.push({
      iso: d.toISOString(),
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      date: d.getDate().toString(),
      label: i === 0 ? "Today" : i === 1 ? "Tmrw" : undefined,
    });
  }
  return out;
}

export default function Restaurant() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getRestaurant } = useData();
  const r = id ? getRestaurant(id) : undefined;
  const { favorites, toggleFavorite, aiDrawerReturnPending, setAiDrawerReturnPending, setAiDrawerOpen } = useApp();
  const [tab, setTab] = useState<typeof TABS[number]>("About");
  const dates = useMemo(buildDates, []);
  const [selectedDate, setSelectedDate] = useState(dates[0].iso);
  const [partySize, setPartySize] = useState(2);
  const [seating, setSeating] = useState(r?.seatingTypes[0] ?? "Indoor");

  if (!r) {
    return (
      <MobileShell>
        <div className="p-8 text-center">Restaurant not found</div>
      </MobileShell>
    );
  }

  const fav = favorites.includes(r.id);

  return (
    <MobileShell>
      {/* Hero */}
      <div className="relative aspect-[4/3] -mx-0">
        <img src={r.image} alt={r.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-transparent to-background" />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <button
            onClick={() => {
              if (aiDrawerReturnPending) {
                setAiDrawerReturnPending(false);
                setAiDrawerOpen(true);
              }
              navigate(-1);
            }}
            className="p-2 rounded-full bg-background/60 backdrop-blur"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            <button className="p-2 rounded-full bg-background/60 backdrop-blur" aria-label="Share">
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => toggleFavorite(r.id)}
              className="p-2 rounded-full bg-background/60 backdrop-blur"
              aria-label="Favorite"
            >
              <Heart className={cn("h-4 w-4", fav && "fill-primary text-primary")} />
            </button>
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="px-4 -mt-6 relative">
        {r.badges?.[0] && (
          <span className="resy-chip bg-primary text-primary-foreground mb-2">
            {r.badges[0]}
          </span>
        )}
        <h1 className="font-serif-display text-3xl leading-tight">{r.name}</h1>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
          <Star className="h-4 w-4 fill-foreground text-foreground" />
          <span className="text-foreground font-medium">{r.rating.toFixed(1)}</span>
          <span>({r.reviews})</span>
          <span>·</span>
          <span>{r.price}</span>
          <span>·</span>
          <span>{r.cuisine}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
          <MapPin className="h-3 w-3" />
          {r.neighborhood}
        </div>
        <p className="text-xs text-primary mt-3 uppercase tracking-widest">
          Booked {r.bookingsToday} times today
        </p>
      </div>

      {/* Tabs */}
      <div className="mt-6 px-4 flex gap-6 border-b border-border">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "pb-2 text-sm font-medium transition-colors border-b-2 -mb-px",
              tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="px-4 mt-4">
        {tab === "About" && <p className="text-sm leading-relaxed text-muted-foreground">{r.about}</p>}
        {tab === "Menu" && (
          <ul className="text-sm space-y-0">
            {(r.menu ?? []).length === 0 ? (
              <li className="text-muted-foreground py-4 text-center">Menu not available</li>
            ) : (
              (r.menu ?? []).map((item) => (
                <li key={item.name} className="border-b border-border py-3 last:border-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium leading-snug">{item.name}</p>
                      {item.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.description}</p>
                      )}
                    </div>
                    <span className="text-muted-foreground shrink-0 text-xs mt-0.5">{item.price}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
        )}
        {tab === "Photos" && (
          <div className="grid grid-cols-2 gap-2">
            {(r.images ?? [r.image]).map((src, i) => (
              <img key={i} src={src} alt="" className="aspect-square object-cover rounded-md" />
            ))}
          </div>
        )}
      </div>

      {/* Booking module */}
      <section className="mt-8 px-4">
        <h2 className="font-serif-display text-xl mb-3">Make a Reservation</h2>

        {/* Party size + seating */}
        <div className="flex items-center justify-between bg-card border border-border rounded-md px-4 py-3 mb-3">
          <div className="flex items-center gap-2 text-sm">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span>Party of</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setPartySize(Math.max(1, partySize - 1))} className="p-1 rounded border border-border">
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center font-medium">{partySize}</span>
            <button onClick={() => setPartySize(Math.min(12, partySize + 1))} className="p-1 rounded border border-border">
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Date strip */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4">
          {dates.map((d) => {
            const active = d.iso === selectedDate;
            return (
              <button
                key={d.iso}
                onClick={() => setSelectedDate(d.iso)}
                className={cn(
                  "shrink-0 flex flex-col items-center justify-center w-14 py-2 rounded-md border transition-colors",
                  active
                    ? "bg-primary border-primary text-primary-foreground"
                    : "border-border bg-card text-foreground"
                )}
              >
                <span className="text-[10px] uppercase tracking-widest opacity-80">
                  {d.label ?? d.day}
                </span>
                <span className="text-lg font-serif-display leading-none mt-1">{d.date}</span>
              </button>
            );
          })}
        </div>

        {/* Seating type selector */}
        <div className="flex gap-2 mt-4">
          {r.seatingTypes.map((s) => (
            <button
              key={s}
              onClick={() => setSeating(s)}
              className={cn(
                "resy-chip",
                seating === s ? "bg-foreground text-background" : "resy-chip-outline"
              )}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Slot grid */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          {r.slots.map((s) => (
            <Link
              key={s}
              to={`/reservation/confirm`}
              state={{ restaurantId: r.id, time: s, date: selectedDate, partySize, seatingType: seating }}
              className="resy-chip resy-chip-time py-3 text-sm"
            >
              {s}
            </Link>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-3 text-center">
          Don't see a time you want?{" "}
          <Link to="/notify" className="text-primary underline">
            Add to Notify
          </Link>
        </p>
      </section>
    </MobileShell>
  );
}
