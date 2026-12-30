"use client";

import { useState } from "react";

const PUZZLES = [
  { a: 3, b: 2, c: 14 },
  { a: 2, b: 5, c: 19 },
  { a: 4, b: 3, c: 27 },
];

/** Slide x until the scale is level. The same idea as solving, without the steps. */
export function Balance() {
  const [n, setN] = useState(0);
  const [x, setX] = useState(1);
  const { a, b, c } = PUZZLES[n];
  const left = a * x + b;
  const even = left === c;
  const tilt = Math.max(-11, Math.min(11, (c - left) * 0.9));

  return (
    <div className="pr-toy">
      <p key={n} className="pr-toy-eq pr-swap">
        {a}x + {b} = {c}
      </p>
      <svg viewBox="0 -18 320 182" className="w-full" aria-hidden="true">
        <path d="M160 62 L190 160 H130 Z" fill="currentColor" />
        <g className={even ? "pr-beam is-even" : "pr-beam"} style={{ transform: `rotate(${tilt}deg)` }}>
          <rect x="24" y="56" width="272" height="10" rx="5" fill="currentColor" />
          <rect x="30" y="10" width="84" height="46" rx="8" fill={even ? "#059669" : "#2563eb"} />
          <rect x="206" y="10" width="84" height="46" rx="8" fill={even ? "#059669" : "#f59e0b"} />
          <text x="72" y="42">{left}</text>
          <text x="248" y="42" style={{ fill: even ? "#fff" : "#0f172a" }}>{c}</text>
        </g>
        <circle cx="160" cy="61" r="9" fill="#fbbf24" />
      </svg>
      <label className="pr-toy-label">
        <span>x = {x}</span>
        <input type="range" min={0} max={10} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Value of x" />
      </label>
      <div className="pr-toy-foot" aria-live="polite">
        {even ? (
          <>
            <span className="pr-good pr-pop">Level. x is {x}.</span>
            <button
              type="button"
              className="pr-btn"
              onClick={() => {
                setN((n + 1) % PUZZLES.length);
                setX(1);
              }}
            >
              Next one
            </button>
          </>
        ) : (
          <span>{left < c ? "The left side is too light." : "The left side is too heavy."}</span>
        )}
      </div>
    </div>
  );
}
