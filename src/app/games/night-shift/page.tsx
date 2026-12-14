import { NightShift } from "@/components/night-shift/NightShift";
import { GameGate } from "@/components/SchoolModePanel";
import "./night-shift.css";

export const metadata = { title: "Night Shift", description: "Build the bridge before sunrise and find the imposter on your crew. A math game of trust for 4 to 12 players." };

/** /games/night-shift: start a crew or join one with a code (components/night-shift/NightShift.tsx). */
export default function NightShiftPage() {
  return (
    <GameGate slug="night-shift" name="Night Shift">
      <NightShift />
    </GameGate>
  );
}
