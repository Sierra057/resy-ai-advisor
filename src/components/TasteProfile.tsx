import { Sparkles, Clock, MapPin, UtensilsCrossed } from "lucide-react";
import { useApp } from "@/context/AppContext";

type Props = { hasHistory: boolean };

const Pill = ({ label, tone }: { label: string; tone: "purple" | "green" | "amber" | "red" }) => {
  const tones: Record<string, string> = {
    purple: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    green: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    amber: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    red: "bg-red-500/15 text-red-300 border-red-500/30",
  };
  return (
    <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full border ${tones[tone]}`}>
      {label}
    </span>
  );
};

const IconMap = {
  clock: Clock,
  pin: MapPin,
};

export default function TasteProfile({ hasHistory }: Props) {
  const { user } = useApp();
  if (!user) return null;
  const tp = user.tasteProfile;

  return (
    <section className="px-4 pt-8">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="font-serif-display text-xl">Taste Profile</h2>
        <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
          <Sparkles className="h-3 w-3 text-primary" />
          AI · Updated Apr 22
        </span>
      </div>

      {!hasHistory ? (
        <div className="bg-card border border-dashed border-border rounded-md py-10 px-6 text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center mb-3">
            <UtensilsCrossed className="h-5 w-5 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">
            Make your first reservation to start building your taste profile
          </p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-md p-4 space-y-5">
          <p className="text-sm text-foreground/90 leading-relaxed">{tp.summary}</p>

          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
              Cuisines you love
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tp.cuisines.map((c) => <Pill key={c} label={c} tone="purple" />)}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
              Vibes you seek
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tp.vibes.map((v) => <Pill key={v} label={v} tone="green" />)}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
              Typical spend
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tp.spend.map((s) => <Pill key={s} label={s} tone="amber" />)}
            </div>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2">
              You tend to avoid
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tp.avoids.map((a) => <Pill key={a} label={a} tone="red" />)}
            </div>
          </div>

          <div className="pt-3 border-t border-border space-y-2.5">
            {tp.insights.map((ins, i) => {
              const Icon = IconMap[ins.icon];
              return (
                <div key={i} className="flex items-start gap-2.5">
                  <Icon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-foreground/85">{ins.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
