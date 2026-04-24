import MobileShell from "@/components/MobileShell";
import { useData } from "@/context/DataContext";
import { Link } from "react-router-dom";

export default function Hits() {
  const { collections, dataLoading } = useData();

  return (
    <MobileShell>
      <header className="px-4 pt-6 pb-4">
        <p className="text-xs uppercase tracking-widest text-primary">Editorial</p>
        <h1 className="font-serif-display text-3xl mt-1">Hits</h1>
        <p className="text-sm text-muted-foreground mt-2">
          The restaurants and stories we're talking about, hand-picked by the Resy team.
        </p>
      </header>

      {dataLoading ? (
        <div className="flex items-center justify-center h-40 text-muted-foreground text-sm">Loading…</div>
      ) : (
        <div className="px-4 space-y-4 mt-2">
          {collections.map((c) => (
            <Link
              key={c.id}
              to={`/collection/${c.id}`}
              className="block relative aspect-[4/5] rounded-md overflow-hidden group"
            >
              <img
                src={c.image}
                alt={c.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-[10px] uppercase tracking-widest text-primary mb-2">Collection</p>
                <h2 className="font-serif-display text-3xl leading-tight">{c.title}</h2>
                <p className="text-sm text-muted-foreground mt-2">{c.subtitle}</p>
                <p className="text-xs text-foreground mt-3 uppercase tracking-widest">
                  {c.restaurantIds.length} restaurants →
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </MobileShell>
  );
}
