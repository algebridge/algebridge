"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useGlide } from "./Flow";

interface Order {
  eq: string;
  /** The line before the answer, for the reveal. */
  step?: string;
  n: number;
  d: number;
}

/** Five guests, easiest first. Every answer is a share of one pie. */
export const ORDERS: Order[][] = [
  [
    { eq: "2x = 1", n: 1, d: 2 },
    { eq: "4x = 1", n: 1, d: 4 },
    { eq: "4x = 3", n: 3, d: 4 },
    { eq: "3x = 1", n: 1, d: 3 },
  ],
  [
    { eq: "3x + 1 = 3", step: "3x = 2", n: 2, d: 3 },
    { eq: "5x + 2 = 3", step: "5x = 1", n: 1, d: 5 },
    { eq: "8x + 1 = 4", step: "8x = 3", n: 3, d: 8 },
    { eq: "6x + 4 = 5", step: "6x = 1", n: 1, d: 6 },
  ],
  [
    { eq: "8x − 2 = 3", step: "8x = 5", n: 5, d: 8 },
    { eq: "6x − 1 = 4", step: "6x = 5", n: 5, d: 6 },
    { eq: "5x − 1 = 1", step: "5x = 2", n: 2, d: 5 },
    { eq: "10x − 3 = 4", step: "10x = 7", n: 7, d: 10 },
  ],
  [
    { eq: "5x = 2x + 2", step: "3x = 2", n: 2, d: 3 },
    { eq: "9x = x + 6", step: "8x = 6", n: 3, d: 4 },
    { eq: "7x = 2x + 3", step: "5x = 3", n: 3, d: 5 },
    { eq: "11x = 3x + 1", step: "8x = 1", n: 1, d: 8 },
  ],
  [
    { eq: "3(x + 1) = 4", step: "3x = 1", n: 1, d: 3 },
    { eq: "2(4x − 1) = 5", step: "8x = 7", n: 7, d: 8 },
    { eq: "5(2x − 1) = 4", step: "10x = 9", n: 9, d: 10 },
    { eq: "4(3x − 1) = 1", step: "12x = 5", n: 5, d: 12 },
  ],
];

const PIE = 158;
const MIN = 3;
const MAX = 357;

/** 100 for a perfect cut, and about 4 points off for every 1% of the pie. */
export function cutPoints(cut: number, target: number) {
  const off = Math.abs(cut - target);
  return off < 0.005 ? 100 : Math.max(0, Math.round(100 - off * 400));
}

function title(total: number) {
  if (total >= 470) return "Pi royalty";
  if (total >= 400) return "Royal baker";
  if (total >= 280) return "Baker";
  return "Kitchen hand";
}

function pick() {
  return ORDERS.map((tier) => tier[Math.floor(Math.random() * tier.length)]);
}

/** A point on the pie, measured clockwise from the top. */
function at(deg: number, r: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
}
function wedge(from: number, to: number, r: number) {
  return `M0 0 L${at(from, r)} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to, r)} Z`;
}
const percent = (share: number) => `${Math.round(share * 100)}%`;

/** Solve for x, then cut exactly that much of the pie. */
export function CutGame({ children }: { children: ReactNode }) {
  const svg = useRef<SVGSVGElement>(null);
  // The first round is fixed, so the server and the browser draw the same page.
  const [orders, setOrders] = useState(() => ORDERS.map((tier) => tier[0]));
  const [guest, setGuest] = useState(0);
  const [deg, setDeg] = useState(48);
  const [points, setPoints] = useState<number[]>([]);
  const [best, setBest] = useState(0);

  const done = guest >= orders.length;
  const order = orders[Math.min(guest, orders.length - 1)];
  const target = order.n / order.d;
  const cut = points.length > guest;
  const total = points.reduce((a, b) => a + b, 0);
  const got = points[guest] ?? 0;
  // What is drawn follows the real numbers smoothly. Scoring uses the real ones.
  const drawn = useGlide(done ? 360 : deg, 26);
  const tally = Math.round(useGlide(total, 11));

  const aim = (e: PointerEvent<SVGSVGElement>, first: boolean) => {
    const box = svg.current?.getBoundingClientRect();
    if (!box || cut || done) return;
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < 8) return;
    const next = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360;
    setDeg((now) => {
      // Dragging past the top stops at the first cut, instead of jumping around.
      if (!first && now > 270 && next < 90) return MAX;
      if (!first && now < 90 && next > 270) return MIN;
      return Math.max(MIN, Math.min(MAX, next));
    });
  };

  const slice = () => {
    if (!cut && !done) setPoints([...points, cutPoints(deg / 360, target)]);
  };
  const next = () => {
    if (guest === orders.length - 1) setBest(Math.max(best, total));
    setGuest(guest + 1);
    setDeg(48);
  };
  const again = () => {
    setOrders(pick());
    setPoints([]);
    setGuest(0);
    setDeg(48);
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 15, PageDown: -15 }[e.key];
    if (step && !cut && !done) {
      e.preventDefault();
      setDeg(Math.max(MIN, Math.min(MAX, deg + step * (e.shiftKey ? 5 : 1))));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!cut) slice();
      else next();
    }
  };

  const mid = ((drawn / 2 - 90) * Math.PI) / 180;
  const out = cut && !done ? 24 : 0;
  const shown = Math.min(360, drawn);

  return (
    <div className="pr-cut">
      <div className="pr-cut-head">
        {children}
        <p className="pr-cut-guest">
          {done ? "All five guests are served" : `Guest ${guest + 1} of ${orders.length}`}
          <span>{tally} points</span>
        </p>
        <p key={`${guest}${order.eq}`} className="pr-cut-eq pr-swap">{done ? title(total) : order.eq}</p>
      </div>

      <svg
        ref={svg}
        viewBox="-215 -215 430 430"
        className="pr-cut-pie"
        tabIndex={0}
        role="slider"
        aria-label="Size of the slice"
        aria-valuemin={1}
        aria-valuemax={99}
        aria-valuenow={Math.round((deg / 360) * 100)}
        aria-valuetext={`${percent(deg / 360)} of the pie`}
        aria-disabled={cut || done}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          aim(e, true);
        }}
        onPointerMove={(e) => {
          if (e.buttons) aim(e, false);
        }}
        onKeyDown={onKey}
      >
        <defs>
          <clipPath id="pr-cut-slice">
            {shown === 360 ? <circle r={PIE + 8} /> : <path d={wedge(0, shown, PIE + 8)} />}
          </clipPath>
          <clipPath id="pr-cut-rest">{shown < 360 && <path d={wedge(shown, 360, PIE + 8)} />}</clipPath>
        </defs>
        <circle r={186} fill="#fff" />
        <circle r={176} fill="none" stroke="#1d4ed8" strokeWidth={3} />

        <g clipPath="url(#pr-cut-rest)">
          <image href="/competition/pie-top.webp" x={-PIE - 6} y={-PIE - 6} width={PIE * 2 + 12} height={PIE * 2 + 12} />
        </g>
        <g
          className="pr-cut-slice"
          style={{ transform: `translate(${Math.cos(mid) * out}px, ${Math.sin(mid) * out}px)` }}
        >
          <g clipPath="url(#pr-cut-slice)">
            <image href="/competition/pie-top.webp" x={-PIE - 6} y={-PIE - 6} width={PIE * 2 + 12} height={PIE * 2 + 12} />
          </g>
          {!cut && !done && <path d={wedge(0, shown, PIE + 2)} fill="#fff" fillOpacity={0.28} />}
        </g>

        {cut && !done && (
          <path className="pr-cut-target" d={wedge(0, target * 360, PIE + 4)} fill="none" stroke="#1d4ed8" strokeWidth={4} strokeDasharray="9 7" strokeLinejoin="round" />
        )}

        {!cut && !done && (
          <>
            <path d={`M0 0 L${at(0, PIE + 4)}`} stroke="#0b1437" strokeWidth={4} strokeLinecap="round" />
            <g transform={`rotate(${shown})`} className="pr-cut-knife">
              <path d="M0 6 L0 -160 L11 -160 L11 -30 Q10 -8 0 6 Z" fill="#eef2f9" stroke="#0b1437" strokeWidth={2.5} strokeLinejoin="round" />
              <rect x={-3} y={-212} width={17} height={54} rx={7} fill="#0b1437" />
              <circle cx={5.5} cy={-198} r={2.4} fill="#fbc53a" />
              <circle cx={5.5} cy={-172} r={2.4} fill="#fbc53a" />
            </g>
          </>
        )}
      </svg>

      <div className="pr-cut-foot">
        <p aria-live="polite">
          {done ? (
            <>
              You scored <strong>{total}</strong> out of 500.{" "}
              {total >= 470 ? "That is as close as it gets." : "The closer the cut, the more points."}
              {best > total && ` Your best so far is ${best}.`}
            </>
          ) : cut ? (
            <>
              <strong key={guest} className="pr-cut-points pr-pop">{got === 100 ? "Perfect. +100" : got === 0 ? "No points this time" : `+${got}`}</strong>
              {order.step ? `${order.step}, so x = ${order.n}/${order.d}. ` : `x = ${order.n}/${order.d}. `}
              That is {percent(target)} of the pie, and you cut {percent(deg / 360)}.
            </>
          ) : (
            "Drag the knife around the pie, then cut."
          )}
        </p>
        <button type="button" className="pr-btn" onClick={done ? again : cut ? next : slice}>
          {done ? "Bake another pie" : !cut ? "Cut" : guest === orders.length - 1 ? "See your title" : "Next guest"}
        </button>
      </div>
    </div>
  );
}
