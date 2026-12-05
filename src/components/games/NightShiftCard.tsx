import Link from "next/link";
import { Icon } from "@/components/Icon";

/** The way into Night Shift (components/night-shift/NightShift.tsx), on the games page. */
export function NightShiftCard() {
  return (
    <Link
      href="/games/night-shift"
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4 text-slate-50 shadow-sm transition hover:brightness-110"
      style={{ background: "radial-gradient(120% 140% at 85% 0%, #1c2b5a 0%, #0c1330 55%, #070b1d 100%)" }}
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2 font-display text-2xl tracking-wide">
          Night Shift
          <span className="rounded-full bg-amber-400 px-2 py-0.5 font-body text-[11px] font-bold text-slate-900">New</span>
        </span>
        <span className="mt-0.5 block text-sm opacity-85">Build the bridge before sunrise. One of your crew is an imposter. 4 to 12 players, bots can fill in.</span>
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-900">
        Play
        <Icon name="arrow-right" size={14} />
      </span>
    </Link>
  );
}
