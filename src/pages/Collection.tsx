import { useNavigate, useParams } from "react-router-dom";
import MobileShell from "@/components/MobileShell";
import { useData } from "@/context/DataContext";
import { RestaurantRow } from "@/components/RestaurantCard";
import { ChevronLeft } from "lucide-react";

export default function Collection() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCollection, getRestaurant } = useData();
  const c = id ? getCollection(id) : undefined;

  if (!c) {
    return (
      <MobileShell>
        <div className="p-8 text-center text-muted-foreground text-sm">Collection not found.</div>
      </MobileShell>
    );
  }

  return (
    <MobileShell>
      <div className="relative aspect-[4/3]">
        <img src={c.image} alt={c.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/40" />
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 p-2 rounded-full bg-background/60 backdrop-blur"
          aria-label="Back"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="text-[10px] uppercase tracking-widest text-primary mb-1">Collection</p>
          <h1 className="font-serif-display text-3xl leading-tight">{c.title}</h1>
          <p className="text-sm text-muted-foreground mt-2">{c.subtitle}</p>
        </div>
      </div>

      <div className="px-4">
        {c.restaurantIds.map((rid) => {
          const r = getRestaurant(rid);
          if (!r) return null;
          return <RestaurantRow key={rid} r={r} />;
        })}
      </div>
    </MobileShell>
  );
}
