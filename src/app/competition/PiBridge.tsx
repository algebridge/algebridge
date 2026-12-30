"use client";

import { useEffect, useRef, useState } from "react";
import { Archie } from "@/components/archie/Archie";
import { prefersReducedMotion } from "@/lib/display";

const DIGITS = "3.14159265358979323846264";
const ARCH = "M-60 300 C 210 70, 790 70, 1060 300";
const CROWN = "M0 26 L-3 5 L9 14 L17 0 L25 14 L37 5 L34 26 Z";

/** The crown used across the page: on the leading 3 and on Archie. */
export function Crown({ className }: { className?: string }) {
  return (
    <svg viewBox="-4 -2 42 30" className={className} aria-hidden="true">
      <path d={CROWN} fill="#fbc53a" />
    </svg>
  );
}

/** The royal procession: pi walks over the bridge, and the 3 leads it in a crown. */
export function PiBridge() {
  const path = useRef<SVGPathElement>(null);
  const digits = useRef<SVGGElement>(null);

  useEffect(() => {
    const p = path.current;
    const g = digits.current;
    if (!p || !g) return;
    const len = p.getTotalLength();
    const gap = 58;
    const nodes = Array.from(g.children) as SVGGElement[];
    const loop = nodes.length * gap;
    let raf = 0;
    let visible = true;

    const place = (shift: number, walking: boolean) => {
      nodes.forEach((n, i) => {
        // The first digit leads, so the number reads left to right.
        const at = (((len * 0.24 + i * gap - shift) % loop) + loop) % loop;
        if (at > len) {
          n.style.display = "none";
          return;
        }
        n.style.display = "";
        const a = p.getPointAtLength(at);
        const b = p.getPointAtLength(Math.min(len, at + 1));
        const angle = at + 1 > len ? 0 : (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const hop = walking ? Math.abs(Math.sin((shift + i * 23) / 15)) * 7 : 0;
        n.setAttribute("transform", `translate(${a.x} ${a.y - hop}) rotate(${angle})`);
      });
    };

    place(0, false);
    if (prefersReducedMotion()) return;
    const start = performance.now();
    const tick = (now: number) => {
      if (visible) place(((now - start) / 1000) * 30, true);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(p);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
    };
  }, []);

  return (
    <div className="pr-bridge" aria-hidden="true">
      <svg viewBox="0 32 1000 298" preserveAspectRatio="xMidYMin slice">
        <path d="M120 330 C 260 190, 740 190, 880 330 Z" fill="#bfdbfe" />
        <path d="M-60 330 L-60 312 C 210 82, 790 82, 1060 312 L1060 330 L880 330 C 740 190, 260 190, 120 330 Z" fill="#0b1437" />
        {[300, 390, 610, 700].map((x) => (
          <line key={x} x1={x} x2={x} y1={240} y2={330} stroke="#0b1437" strokeWidth={9} />
        ))}
        <path ref={path} d={ARCH} fill="none" stroke="#fbc53a" strokeWidth={9} />
        <g ref={digits} className="pr-walkers">
          {DIGITS.split("").map((d, i) => (
            <g key={i} style={{ display: "none" }}>
              {i === 0 && <path d={CROWN} fill="#fbc53a" transform="translate(-17 -98)" />}
              <text textAnchor="middle" y={-8} fill={i < 4 ? "#fbc53a" : "#fff"}>
                {d}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <div className="pr-archie">
        <Crown className="pr-archie-crown" />
        <Archie pose="wave" size={120} blink costume="none" />
      </div>
    </div>
  );
}

/** Whole days left until the competition, counted in the visitor's own time zone. */
export function DaysLeft() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    setDays(Math.round((Date.UTC(2027, 2, 14) - today) / 86_400_000));
  }, []);
  if (days === null || days < 0) return null;
  return <span className="pr-days pr-pop">{days === 0 ? "Today" : days === 1 ? "1 day to go" : `${days} days to go`}</span>;
}
