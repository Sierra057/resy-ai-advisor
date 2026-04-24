import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import { Restaurant } from "@/data/mockData";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

export function RestaurantCardWide({ r }: { r: Restaurant }) {
  const { favorites, toggleFavorite } = useApp();
  const fav = favorites.includes(r.id);
  return (
    <Link
      to={`/restaurant/${r.id}`}
      className="block w-64 shrink-0 group"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-muted">
        <img
          src={r.image}
          alt={r.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavorite(r.id);
          }}
          className="absolute top-2 right-2 p-2 rounded-full bg-background/40 backdrop-blur-sm"
          aria-label="Toggle favorite"
        >
          <Heart className={cn("h-4 w-4", fav ? "fill-primary text-primary" : "text-foreground")} />
        </button>
        {r.badges?.[0] && (
          <span className="absolute top-2 left-2 resy-chip bg-background/80 text-foreground">
            {r.badges[0]}
          </span>
        )}
      </div>
      <div className="pt-3">
        <h3 className="font-serif-display text-lg leading-tight">{r.name}</h3>
        <p className="text-xs text-muted-foreground mt-1">
          {r.cuisine} · {r.price} · {r.neighborhood}
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
          <Star className="h-3 w-3 fill-foreground text-foreground" />
          <span className="text-foreground">{r.rating.toFixed(1)}</span>
          <span>({r.reviews})</span>
        </div>
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {r.slots.slice(0, 3).map((s) => (
            <span key={s} className="resy-chip resy-chip-time">
              {s}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

export function RestaurantRow({ r }: { r: Restaurant }) {
  return (
    <Link to={`/restaurant/${r.id}`} className="flex gap-3 py-4 border-b border-border last:border-0">
      <img
        src={r.image}
        alt={r.name}
        loading="lazy"
        className="h-24 w-24 rounded-md object-cover shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-serif-display text-base leading-tight truncate">{r.name}</h3>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">
          {r.cuisine} · {r.price} · {r.neighborhood}
        </p>
        <div className="flex items-center gap-1 text-xs mt-1">
          <Star className="h-3 w-3 fill-foreground text-foreground" />
          <span>{r.rating.toFixed(1)}</span>
          <span className="text-muted-foreground">({r.reviews})</span>
        </div>
        <div className="flex gap-1.5 mt-2 flex-wrap">
          {r.slots.slice(0, 3).map((s) => (
            <span key={s} className="resy-chip resy-chip-time text-[10px] px-2 py-1">
              {s}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
