import { useLocation, useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import MobileShell from "@/components/MobileShell";
import { useData } from "@/context/DataContext";
import { useApp } from "@/context/AppContext";
import { ChevronLeft, Calendar, Clock, Users, MapPin, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReservationConfirm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getRestaurant } = useData();
  const { addReservation } = useApp();
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const state = location.state as
    | { restaurantId: string; time: string; date: string; partySize: number; seatingType: string }
    | null;

  if (!state) {
    return (
      <MobileShell>
        <div className="p-8 text-center">
          No reservation in progress.
          <Button asChild className="mt-4 block"><Link to="/">Back to home</Link></Button>
        </div>
      </MobileShell>
    );
  }

  const r = getRestaurant(state.restaurantId);
  if (!r) return null;

  const dateObj = new Date(state.date);
  const dateStr = dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const handleConfirm = async () => {
    setSubmitting(true);
    await addReservation({
      restaurantId: state.restaurantId,
      date: state.date,
      time: state.time,
      partySize: state.partySize,
      seatingType: state.seatingType,
    });
    setConfirmed(true);
    setSubmitting(false);
  };

  if (confirmed) {
    return (
      <MobileShell>
        <div className="px-6 pt-24 text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/15 mb-6">
            <Check className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-serif-display text-3xl">You're booked.</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            A confirmation has been sent. We'll text you a reminder.
          </p>
          <div className="mt-8 bg-card border border-border rounded-md p-5 text-left">
            <h2 className="font-serif-display text-xl">{r.name}</h2>
            <p className="text-xs text-muted-foreground">{r.neighborhood}</p>
            <div className="border-t border-border my-3" />
            <Row icon={Calendar} label={dateStr} />
            <Row icon={Clock} label={state.time} />
            <Row icon={Users} label={`Party of ${state.partySize} · ${state.seatingType}`} />
          </div>
          <div className="mt-8 space-y-2">
            <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              <Link to="/account">View My Reservations</Link>
            </Button>
            <Button asChild variant="ghost" className="w-full">
              <Link to="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </MobileShell>
    );
  }

  return (
    <MobileShell hideTabBar>
      <header className="px-4 pt-5 pb-3 flex items-center gap-3 border-b border-border">
        <button onClick={() => navigate(-1)} aria-label="Back">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="font-serif-display text-lg">Confirm Reservation</h1>
      </header>

      <div className="px-4 pt-5">
        <div className="flex gap-3 items-center">
          <img src={r.image} alt={r.name} className="h-16 w-16 rounded-md object-cover" />
          <div>
            <h2 className="font-serif-display text-xl leading-tight">{r.name}</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {r.neighborhood}
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-md mt-5 divide-y divide-border">
          <Row icon={Calendar} label={dateStr} />
          <Row icon={Clock} label={state.time} />
          <Row icon={Users} label={`Party of ${state.partySize}`} />
          <Row icon={MapPin} label={state.seatingType} />
        </div>

        <div className="mt-6 text-xs text-muted-foreground leading-relaxed">
          <p className="font-medium text-foreground mb-1">Cancellation Policy</p>
          A $25 fee per person will be charged for cancellations within 24 hours and no-shows.
        </div>

        <div className="mt-8">
          <Button
            onClick={handleConfirm}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12 text-sm uppercase tracking-widest"
          >
            {submitting ? "Saving…" : "Complete Reservation"}
          </Button>
        </div>
      </div>
    </MobileShell>
  );
}

function Row({ icon: Icon, label }: { icon: any; label: string }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 text-sm">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span>{label}</span>
    </div>
  );
}
