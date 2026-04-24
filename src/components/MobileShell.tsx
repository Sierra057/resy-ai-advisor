import { ReactNode } from "react";
import BottomTabBar from "./BottomTabBar";

export default function MobileShell({
  children,
  hideTabBar = false,
}: {
  children: ReactNode;
  hideTabBar?: boolean;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground flex justify-center">
      <div className="w-full max-w-md relative pb-24">
        {children}
        {!hideTabBar && <BottomTabBar />}
      </div>
    </div>
  );
}
