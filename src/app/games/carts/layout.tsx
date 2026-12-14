import type { ReactNode } from "react";
import { GameGate } from "@/components/SchoolModePanel";

export const metadata = { title: "Alge Carts" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <GameGate slug="carts" name="Alge Carts">
      {children}
    </GameGate>
  );
}
