import { useEffect, useMemo, useState } from "react";
import { Star } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { supabase, DEMO_USER_ID } from "@/lib/supabase";

type Review = {
  id: string;
  restaurantName: string;
  date: string;
  rating: number;
  text: string;
};

const Stars = ({ n }: { n: number }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        className={`h-3.5 w-3.5 ${i <= n ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`}
      />
    ))}
  </div>
);

export default function YourReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<"all" | 5 | 4 | 3>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    supabase
      .from("reviews")
      .select("*")
      .eq("user_id", DEMO_USER_ID)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) {
          setReviews(
            data.map((r: any) => ({
              id: r.id,
              restaurantName: r.restaurant_name,
              date: r.dined_on ?? new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
              rating: r.rating,
              text: r.text,
            }))
          );
        }
      });
  }, []);

  const filtered = useMemo(
    () => (filter === "all" ? reviews : reviews.filter((r) => r.rating === filter)),
    [reviews, filter]
  );

  const startEdit = (r: Review) => { setEditingId(r.id); setDraft(r.text); };

  const saveEdit = async () => {
    await supabase.from("reviews").update({ text: draft }).eq("id", editingId);
    setReviews((prev) => prev.map((r) => (r.id === editingId ? { ...r, text: draft } : r)));
    setEditingId(null);
  };

  const remove = async (id: string) => {
    await supabase.from("reviews").delete().eq("id", id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const chips: Array<{ key: "all" | 5 | 4 | 3; label: string }> = [
    { key: "all", label: "All" },
    { key: 5, label: "5★" },
    { key: 4, label: "4★" },
    { key: 3, label: "3★ and below" },
  ];

  return (
    <section className="px-4 pt-8 pb-4">
      <h2 className="font-serif-display text-xl mb-3">Your reviews</h2>

      <div className="flex flex-wrap gap-2 mb-4">
        {chips.map((c) => {
          const active = filter === c.key;
          return (
            <button
              key={String(c.key)}
              onClick={() => setFilter(c.key)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground/80 border-border hover:border-foreground/40"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-border rounded-md text-sm text-muted-foreground">
          {reviews.length === 0 ? "You haven't written any reviews yet" : "No reviews match this filter"}
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((r) => {
            const isEditing = editingId === r.id;
            const isExpanded = expanded[r.id];
            const isLong = r.text.length > 140;
            return (
              <li key={r.id} className="bg-card border border-border rounded-md p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif-display text-base leading-tight">{r.restaurantName}</h3>
                  <span className="text-[11px] text-muted-foreground shrink-0">{r.date}</span>
                </div>
                <div className="mt-1.5">
                  <Stars n={r.rating} />
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2">
                    <Textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      className="text-sm bg-background min-h-[90px]"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={saveEdit}
                        className="text-xs px-3 py-1.5 rounded bg-primary text-primary-foreground font-medium"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-xs px-3 py-1.5 rounded border border-border text-foreground/80"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className={`text-sm text-foreground/85 mt-2 leading-relaxed ${!isExpanded && isLong ? "line-clamp-2" : ""}`}>
                      {r.text}
                    </p>
                    {isLong && (
                      <button
                        onClick={() => setExpanded((p) => ({ ...p, [r.id]: !isExpanded }))}
                        className="text-xs text-primary mt-1"
                      >
                        {isExpanded ? "show less" : "read more"}
                      </button>
                    )}
                    <div className="flex gap-3 mt-3">
                      <button onClick={() => startEdit(r)} className="text-xs text-muted-foreground hover:text-foreground">Edit</button>
                      <button onClick={() => remove(r.id)} className="text-xs text-muted-foreground hover:text-destructive">Delete</button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
