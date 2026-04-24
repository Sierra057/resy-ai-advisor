import { Search, Sparkles, Bell, User } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/", label: "Search", icon: Search, match: (p: string) => p === "/" || p.startsWith("/restaurant") },
  { to: "/hits", label: "Hits", icon: Sparkles, match: (p: string) => p.startsWith("/hits") || p.startsWith("/collection") },
  { to: "/notify", label: "Notify", icon: Bell, match: (p: string) => p.startsWith("/notify") },
  { to: "/account", label: "Account", icon: User, match: (p: string) => p.startsWith("/account") || p.startsWith("/reservation") },
];

export default function BottomTabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-background/95 backdrop-blur border-t border-border z-40">
      <ul className="grid grid-cols-4">
        {tabs.map(({ to, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={to}>
              <NavLink
                to={to}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 py-3 text-[10px] uppercase tracking-widest transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                <span className="font-medium">{label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
