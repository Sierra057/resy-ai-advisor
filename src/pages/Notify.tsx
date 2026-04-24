import MobileShell from "@/components/MobileShell";
import { useApp } from "@/context/AppContext";
import { useData } from "@/context/DataContext";
import { Bell, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Notify() {
  const { notifies, addNotify, removeNotify } = useApp();
  const { restaurants } = useData();
  const [open, setOpen] = useState(false);

  return (
    <MobileShell>
      <header className="px-4 pt-6 pb-2">
        <p className="text-xs uppercase tracking-widest text-primary">Notify</p>
        <h1 className="font-serif-display text-3xl mt-1">Get a Table</h1>
        <p className="text-sm text-muted-foreground mt-2">
          We'll text you the moment a table opens up at a hard-to-book spot.
        </p>
      </header>

      <div className="px-4 mt-4">
        <Button
          onClick={() => setOpen(true)}
          className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-12"
        >
          <Plus className="h-4 w-4 mr-2" /> Add a Notify
        </Button>
      </div>

      <section className="px-4 mt-8">
        <h2 className="font-serif-display text-xl mb-3">Your Notifies</h2>
        {notifies.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-border rounded-md">
            <Bell className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No active notifies yet.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {notifies.map((n) => {
              const r = restaurants.find((x) => x.id === n.restaurantId);
              if (!r) return null;
              const date = new Date(n.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
              return (
                <li key={n.id} className="bg-card border border-border rounded-md p-4 flex gap-3">
                  <img src={r.image} alt={r.name} className="h-16 w-16 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif-display text-lg leading-tight truncate">{r.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {date} · {n.time} · Party of {n.partySize}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-primary mt-2">Watching</p>
                  </div>
                  <button
                    onClick={() => removeNotify(n.id)}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Remove"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-serif-display text-2xl">Add a Notify</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Pick a restaurant we'll watch for you:</p>
          <ul className="max-h-72 overflow-y-auto divide-y divide-border">
            {restaurants.slice(0, 6).map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => {
                    addNotify({
                      restaurantId: r.id,
                      date: new Date(Date.now() + 86400000 * 5).toISOString(),
                      time: "8:00 PM",
                      partySize: 2,
                    });
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-3 py-3 text-left hover:bg-accent transition-colors px-2 rounded"
                >
                  <img src={r.image} alt="" className="h-10 w-10 rounded object-cover" />
                  <div>
                    <p className="font-medium text-sm">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.cuisine} · {r.neighborhood}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </MobileShell>
  );
}
