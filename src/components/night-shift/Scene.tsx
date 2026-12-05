"use client";

import { useEffect, useRef, useState } from "react";

/** Twelve crew colors, far enough apart to tell at a glance on a phone. */
export const CREW_COLORS = ["#fbbf24", "#38bdf8", "#f472b6", "#4ade80", "#fb923c", "#a78bfa", "#f87171", "#2dd4bf", "#e2e8f0", "#facc15", "#60a5fa", "#c084fc"] as const;

/** A hard hat in the player's color: the crew's face in this game. */
export function Helmet({ color, size = 36, out = false }: { color: number; size?: number; out?: boolean }) {
  const fill = out ? "#64748b" : CREW_COLORS[color % CREW_COLORS.length];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0" style={{ opacity: out ? 0.6 : 1 }}>
      <path d="M6 27 a14 15 0 0 1 28 0 z" fill={fill} />
      <rect x="17.5" y="9" width="5" height="18" rx="2.5" fill="rgb(255 255 255 / 0.45)" />
      <rect x="2.5" y="26" width="35" height="6" rx="3" fill={fill} />
      <rect x="2.5" y="26" width="35" height="6" rx="3" fill="rgb(0 0 0 / 0.18)" />
      {out && <path d="M9 9 L31 33 M31 9 L9 33" stroke="#f87171" strokeWidth="3.5" strokeLinecap="round" />}
    </svg>
  );
}

const STARS: readonly (readonly [number, number, number])[] = [
  [40, 30, 1.2], [95, 62, 0.9], [150, 22, 1.4], [205, 78, 0.8], [262, 34, 1.1], [318, 14, 0.9], [372, 58, 1.3], [430, 26, 0.9], [486, 70, 1.1],
  [540, 18, 1.3], [598, 48, 0.9], [652, 24, 1.2], [704, 66, 0.8], [760, 36, 1.3], [128, 96, 0.8], [690, 100, 0.9], [342, 92, 0.7], [470, 104, 0.8],
];

const DECK_X0 = 96;
const DECK_X1 = 704;
const DECK_Y = 150;

/**
 * The bridge over the river. One slot a plank, lit as the crew bolts them
 * on; a cut cable shakes the span and drops its planks into the water. The
 * moon crosses the sky a little each shift, so the night visibly runs out.
 */
export function BridgeScene({ planks, target, round, rounds }: { planks: number; target: number; round: number; rounds: number }) {
  const slots = Math.max(1, target);
  const w = (DECK_X1 - DECK_X0) / slots;
  const prev = useRef(planks);
  const [fall, setFall] = useState<{ key: number; from: number; to: number } | null>(null);
  const [fresh, setFresh] = useState(-1);
  useEffect(() => {
    const was = prev.current;
    prev.current = planks;
    if (planks < was) {
      setFall({ key: Date.now(), from: planks, to: was });
      const t = window.setTimeout(() => setFall(null), 1200);
      return () => window.clearTimeout(t);
    }
    if (planks > was) setFresh(planks - 1);
  }, [planks]);

  const t = rounds > 1 ? Math.max(0, Math.min(1, (Math.max(1, round) - 1) / (rounds - 1))) : 0;
  const moonX = 110 + t * 580;
  const moonY = 62 - Math.sin(t * Math.PI) * 30;
  const cable = `M${DECK_X0} ${DECK_Y - 2} Q170 120 250 52 Q400 150 550 52 Q630 120 ${DECK_X1} ${DECK_Y - 2}`;
  // Hangers from the main cable down to the deck.
  const hangers: [number, number][] = [];
  for (let x = 130; x <= 670; x += 30) {
    let y: number;
    if (x < 250) {
      const u = (x - DECK_X0) / (250 - DECK_X0);
      y = (1 - u) * (1 - u) * (DECK_Y - 2) + 2 * (1 - u) * u * 120 + u * u * 52;
    } else if (x <= 550) {
      const u = (x - 250) / 300;
      y = (1 - u) * (1 - u) * 52 + 2 * (1 - u) * u * 150 + u * u * 52;
    } else {
      const u = (x - 550) / (DECK_X1 - 550);
      y = (1 - u) * (1 - u) * 52 + 2 * (1 - u) * u * 120 + u * u * (DECK_Y - 2);
    }
    if (y < DECK_Y - 6) hangers.push([x, y]);
  }

  return (
    <div className={fall ? "ns-shake" : undefined} key={fall ? `s${fall.key}` : "still"}>
      <svg viewBox="0 0 800 236" className="ns-scene" role="img" aria-label={`The bridge: ${planks} of ${target} planks in place.`}>
        <defs>
          <linearGradient id="ns-water-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d4ed8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#0b1026" stopOpacity="0.9" />
          </linearGradient>
          <radialGradient id="ns-moon-glow">
            <stop offset="0" stopColor="#fef3c7" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fef3c7" stopOpacity="0" />
          </radialGradient>
        </defs>
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className="ns-star" cx={x} cy={y} r={r} fill="#e2e8f0" style={{ animationDelay: `${(i % 7) * -0.5}s` }} />
        ))}
        <g className="ns-moon" style={{ transform: `translate(${moonX}px, ${moonY}px)` }}>
          <circle r="46" fill="url(#ns-moon-glow)" />
          <circle r="17" fill="#fef3c7" />
          <circle cx="-5" cy="-4" r="3.5" fill="#fde68a" opacity="0.7" />
          <circle cx="6" cy="5" r="2.5" fill="#fde68a" opacity="0.7" />
        </g>

        {/* The river. */}
        <rect x="0" y="198" width="800" height="38" fill="url(#ns-water-fill)" />
        <path className="ns-water" d="M0 204 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="1.5" />

        {/* Towers and the cables. */}
        <g stroke="#94a3b8" strokeLinecap="round">
          <path d="M250 46 V202 M550 46 V202" strokeWidth="9" stroke="#475569" />
          <path d="M238 96 H262 M538 96 H562 M238 128 H262 M538 128 H562" strokeWidth="4" stroke="#64748b" />
          <path d={cable} fill="none" strokeWidth="3" />
          {hangers.map(([x, y]) => (
            <path key={x} d={`M${x} ${y} V${DECK_Y}`} strokeWidth="1" strokeOpacity="0.55" />
          ))}
        </g>
        <circle cx="250" cy="44" r="3.5" fill="#f87171" />
        <circle cx="550" cy="44" r="3.5" fill="#f87171" />

        {/* The banks. */}
        <path d="M0 148 H96 L112 236 H0 Z" fill="#111827" />
        <path d="M800 148 H704 L688 236 H800 Z" fill="#111827" />
        <path d="M0 148 H96 M704 148 H800" stroke="#334155" strokeWidth="3" />

        {/* The deck: a slot for every plank the bridge needs. */}
        <rect x={DECK_X0} y={DECK_Y + 9} width={DECK_X1 - DECK_X0} height="3" fill="#334155" />
        {Array.from({ length: slots }, (_, i) => {
          const on = i < planks;
          return (
            <rect
              key={i}
              className={`ns-plank ${on && i === fresh ? "ns-plank-new" : ""}`}
              x={DECK_X0 + i * w + Math.min(0.6, w * 0.08)}
              y={DECK_Y}
              width={Math.max(0.8, w - Math.min(1.2, w * 0.16))}
              height="9"
              rx={Math.min(1.5, w / 4)}
              fill={on ? (i % 2 ? "#f59e0b" : "#fbbf24") : "rgb(255 255 255 / 0.08)"}
            />
          );
        })}
        {fall &&
          Array.from({ length: fall.to - fall.from }, (_, k) => {
            const i = fall.from + k;
            return <rect key={`${fall.key}-${i}`} className="ns-plank-fall" x={DECK_X0 + i * w} y={DECK_Y} width={Math.max(1.5, w - 1)} height="9" rx="1.5" fill="#ef4444" style={{ animationDelay: `${k * 70}ms` }} />;
          })}
        {fall && <rect key={`f${fall.key}`} className="ns-cutflash" x="0" y="0" width="800" height="236" fill="#ef4444" />}
      </svg>
    </div>
  );
}
