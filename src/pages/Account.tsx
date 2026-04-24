import MobileShell from "@/components/MobileShell";
import { useApp } from "@/context/AppContext";
import { useData } from "@/context/DataContext";
import { Settings, ChevronRight, Calendar, Clock, Users, X, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import TasteProfile from "@/components/TasteProfile";
import YourReviews from "@/components/YourReviews";

export default function Account() {
  const { user, reservations, cancelReservation, favorites } = useApp();
  const { getRestaurant } = useData();
  const now = Date.now();
  const upcoming = reservations.filter((r) => new Date(r.date).getTime() >= now - 3600000);
  const past = reservations.filter((r) => new Date(r.date).getTime() < now - 3600000);

  if (!user) {
    return (
      <MobileShell>
        <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading…</div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      {/* Profile header */}
      <header className="px-4 pt-6 pb-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0">
            <span className="font-serif-display text-2xl text-primary">{user.avatarInitial}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-serif-display text-2xl leading-tight">{user.name}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>
            <p className="text-[10px] uppercase tracking-widest text-primary mt-1">{user.memberTier}</p>
          </div>
          <button aria-label="Settings" className="text-muted-foreground shrink-0">
            <Settings className="h-5 w-5" />
          </button>
        </div>
        <div className="flex gap-6 mt-5">
          <div className="text-center">
            <p className="font-serif-display text-2xl">{user.totalDines}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Dines</p>
          </div>
          <div className="text-center">
            <p className="font-serif-display text-2xl">{favorites.length}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Saved</p>
          </div>
          <div className="text-center">
            <p className="font-serif-display text-2xl">{upcoming.length}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Upcoming</p>
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground mt-4">
          Member since {user.memberSince} · {user.city}
        </p>
      </header>

      {/* Upcoming */}
      <section className="px-4 pt-6">
        <h2 className="font-serif-display text-xl mb-3">Upcoming Reservations</h2>
        {upcoming.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-border rounded-md text-sm text-muted-foreground">
            No upcoming bookings.{" "}
            <Link to="/" className="text-primary underline">Book one</Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((res) => {
              const r = getRestaurant(res.restaurantId);
              if (!r) return null;
              const date = new Date(res.date);
              return (
                <li key={res.id} className="bg-card border border-border rounded-md overflow-hidden">
                  <div className="flex">
                    <img src={r.image} alt={r.name} className="h-28 w-28 object-cover" />
                    <div className="flex-1 p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif-display text-lg leading-tight">{r.name}</h3>
                        <button
                          onClick={() => cancelReservation(res.id)}
                          aria-label="Cancel"
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">{r.neighborhood}</p>
                      <div className="text-xs mt-2 space-y-1">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-muted-foreground" />
                          {res.time}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3 w-3 text-muted-foreground" />
                          Party of {res.partySize} · {res.seatingType}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Saved */}
      <section className="px-4 pt-8">
        <div className="flex items-baseline justify-between mb-3">
          <h2 className="font-serif-display text-xl">Hearted</h2>
          <span className="text-xs text-muted-foreground">{favorites.length} saved</span>
        </div>
        {favorites.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-border rounded-md text-sm text-muted-foreground">
            <Heart className="h-6 w-6 mx-auto mb-2" />
            Tap the heart on any restaurant to save it.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {favorites.map((id) => {
              const r = getRestaurant(id);
              if (!r) return null;
              return (
                <Link key={id} to={`/restaurant/${id}`} className="block">
                  <div className="aspect-square rounded-md overflow-hidden">
                    <img src={r.image} alt={r.name} className="h-full w-full object-cover" />
                  </div>
                  <p className="font-serif-display text-sm mt-2 leading-tight">{r.name}</p>
                  <p className="text-[10px] text-muted-foreground">{r.neighborhood}</p>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Past */}
      {past.length > 0 && (
        <section className="px-4 pt-8">
          <h2 className="font-serif-display text-xl mb-3">Past Reservations</h2>
          <ul className="divide-y divide-border">
            {past.map((res) => {
              const r = getRestaurant(res.restaurantId);
              if (!r) return null;
              return (
                <li key={res.id} className="py-3 flex items-center gap-3">
                  <img src={r.image} alt={r.name} className="h-12 w-12 rounded object-cover opacity-70" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(res.date).toLocaleDateString()} · {res.time}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <TasteProfile hasHistory={reservations.length > 0} />

      <YourReviews />

      {/* Settings */}
      <section className="px-4 pt-8">
        <ul className="bg-card border border-border rounded-md divide-y divide-border">
          {["Notifications", "Payment Methods", "Dining Preferences", "About Resy"].map((s) => (
            <li key={s}>
              <button className="w-full flex items-center justify-between px-4 py-3.5 text-sm">
                {s}
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </MobileShell>
  );
}
