"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import type { ProblemGraph } from "@/types";
import { AXIS, FONT, GRID, INK, TEXT, TINT } from "@/components/ProblemPictureMore";
import { curveOf, describeGraph, drawingNeeds, GRAPH_SPAN, pointsNeeded, readDrawing, writeDrawing, type Drawing, type GraphCurve, type GraphForm } from "@/lib/graph-answer";
import { vertexOf } from "@/lib/graph-answer";

/**
 * Graph paper for practice: a graph to read, and a grid to draw on.
 *
 * Unlike "Visualize it", nothing here says where a point is unless the student
 * put it there. Reading the graph is the question.
 */

const W = 340;
const L = 22;
const R = 10;
const T = 10;
const B = 20;
const PLOT = W - L - R;

interface Frame {
  x: [number, number];
  y: [number, number];
  xStep: number;
  yStep: number;
  left: number;
  /** Full height: numbers printed under the paper need room, numbers along a middle axis do not. */
  h: number;
  sx: (x: number) => number;
  sy: (y: number) => number;
}

function frameOf(g?: ProblemGraph): Frame {
  const x = g?.x ?? [-GRAPH_SPAN, GRAPH_SPAN];
  const y = g?.y ?? [-GRAPH_SPAN, GRAPH_SPAN];
  // Labels like 120 need more room at the left than -6 does.
  const left = x[0] < 0 ? L : 34;
  return {
    x,
    y,
    xStep: g?.xStep ?? 1,
    yStep: g?.yStep ?? 1,
    left,
    h: T + PLOT + (y[0] < 0 ? T : B),
    sx: (v) => left + ((v - x[0]) / (x[1] - x[0])) * (W - left - R),
    sy: (v) => T + PLOT - ((v - y[0]) / (y[1] - y[0])) * PLOT,
  };
}

function steps(lo: number, hi: number, step: number): number[] {
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}

function Paper({ f, axes }: { f: Frame; axes?: [string, string] }) {
  const axisX = f.x[0] <= 0 && f.x[1] >= 0 ? f.sx(0) : f.left;
  const axisY = f.y[0] <= 0 && f.y[1] >= 0 ? f.sy(0) : f.sy(f.y[0]);
  const every = (lo: number, hi: number, step: number) => ((hi - lo) / step > 10 ? step * 2 : step);
  return (
    <>
      <rect x={f.left} y={T} width={W - f.left - R} height={PLOT} fill="#ffffff" />
      <g stroke={GRID} strokeWidth="1">
        {steps(f.x[0], f.x[1], f.xStep).map((v) => (
          <line key={`x${v}`} x1={f.sx(v)} y1={T} x2={f.sx(v)} y2={T + PLOT} />
        ))}
        {steps(f.y[0], f.y[1], f.yStep).map((v) => (
          <line key={`y${v}`} x1={f.left} y1={f.sy(v)} x2={W - R} y2={f.sy(v)} />
        ))}
      </g>
      <g stroke={AXIS} strokeWidth="1.5">
        <line x1={f.left} y1={axisY} x2={W - R} y2={axisY} />
        <line x1={axisX} y1={T} x2={axisX} y2={T + PLOT} />
      </g>
      <g fontSize="10.5" fill={TEXT} stroke="#ffffff" strokeWidth="2.5" paintOrder="stroke">
        {steps(f.x[0], f.x[1], every(f.x[0], f.x[1], f.xStep)).map((v) =>
          v === 0 && f.x[0] < 0 ? null : (
            <text key={`tx${v}`} x={f.sx(v)} y={axisY + 13} textAnchor="middle">
              {v}
            </text>
          )
        )}
        {steps(f.y[0], f.y[1], every(f.y[0], f.y[1], f.yStep)).map((v) =>
          v === 0 ? null : (
            <text key={`ty${v}`} x={axisX - 5} y={f.sy(v) + 3.5} textAnchor="end">
              {v}
            </text>
          )
        )}
        {!axes && (
          <>
            <text x={W - R - 3} y={axisY - 6} textAnchor="end" fontStyle="italic" fontSize="12">
              x
            </text>
            <text x={axisX + 7} y={T + 11} fontStyle="italic" fontSize="12">
              y
            </text>
          </>
        )}
      </g>
    </>
  );
}

/** A line, curve or shaded region across the whole window. */
function Curve({ c, f, tone, soft }: { c: GraphCurve; f: Frame; tone: 0 | 1 | 2; soft?: boolean }) {
  const stroke = { stroke: INK[tone], strokeWidth: soft ? 2 : 2.6, strokeDasharray: c.dashed ? "8 6" : undefined, strokeLinecap: "round" as const };
  if (c.vertical !== null) return <line x1={f.sx(c.vertical)} y1={T} x2={f.sx(c.vertical)} y2={T + PLOT} {...stroke} />;
  const bent = vertexOf(c) !== null;
  const n = bent ? 160 : 1;
  const path = Array.from({ length: n + 1 }, (_, i) => {
    const x = f.x[0] + ((f.x[1] - f.x[0]) * i) / n;
    return `${i ? "L" : "M"}${f.sx(x).toFixed(1)} ${f.sy(c.y(x)).toFixed(1)}`;
  }).join("");
  const edge = c.shade === "above" ? -4000 : 4000;
  return (
    <>
      {c.shade && <path d={`${path}L${f.sx(f.x[1])} ${edge}L${f.sx(f.x[0])} ${edge}Z`} fill={TINT[tone]} />}
      <path d={path} fill="none" {...stroke} />
    </>
  );
}

const givenTone = (i: number) => (i % 2 ? 1 : 0) as 0 | 1;

function GivenLines({ g, f, soft }: { g: ProblemGraph; f: Frame; soft?: boolean }) {
  return (
    <>
      {(g.lines ?? []).map((line, i) => {
        const c = curveOf(line.rel);
        return c && <Curve key={i} c={c} f={f} tone={givenTone(i)} soft={soft} />;
      })}
    </>
  );
}

/** Dots and labels, drawn over the paper's edge so one at the end of the grid is whole. */
function GivenDots({ g, f }: { g: ProblemGraph; f: Frame }) {
  return (
    <>
      {(g.lines ?? []).flatMap((line, i) =>
        (line.marks ?? []).map(([x, y]) => (
          <circle key={`${i}:${x},${y}`} cx={f.sx(x)} cy={f.sy(y)} r="4.6" fill={INK[givenTone(i)]} stroke="#ffffff" strokeWidth="1.5" />
        ))
      )}
      {(g.points ?? []).map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={f.sx(p.x)} cy={f.sy(p.y)} r="4.8" fill={INK[2]} stroke="#ffffff" strokeWidth="1.5" />
          {p.label && (
            <text x={f.sx(p.x) + 8} y={f.sy(p.y) - 7} fontSize="13" fontWeight="700" fill={TEXT} stroke="#ffffff" strokeWidth="3" paintOrder="stroke">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </>
  );
}

/** A graph to read. It never says a coordinate: that is what the card asks. */
export function GraphFigure({ graph, className = "" }: { graph: ProblemGraph; className?: string }) {
  const f = frameOf(graph);
  const clip = useId();
  return (
    <figure className={`m-0 w-full max-w-[400px] rounded-xl border border-slate-200 bg-white p-2 ${className}`}>
      {graph.axes && <p className="px-1 text-xs font-semibold text-[#334155]">{graph.axes[1]}</p>}
      <svg viewBox={`0 0 ${W} ${f.h}`} className="block h-auto w-full select-none" role="img" aria-label={`Graph: ${describeGraph(graph)}.`} style={{ fontFamily: FONT }}>
        <clipPath id={clip}>
          <rect x={f.left} y={T} width={W - f.left - R} height={PLOT} />
        </clipPath>
        <Paper f={f} axes={graph.axes} />
        <g clipPath={`url(#${clip})`}>
          <GivenLines g={graph} f={f} />
        </g>
        <GivenDots g={graph} f={f} />
      </svg>
      {graph.axes && <p className="px-1 text-right text-xs font-semibold text-[#334155]">{graph.axes[0]}</p>}
    </figure>
  );
}

const f0 = frameOf();
const NONE: Drawing = { points: [], edge: null, side: null };
const clampSpan = (v: number) => Math.max(-GRAPH_SPAN, Math.min(GRAPH_SPAN, Math.round(v)));

/** The line or curve the student's points make, as an equation the paper can draw. */
function drawnCurve(form: GraphForm, d: Drawing): GraphCurve | null {
  const [a, b] = d.points;
  if (!a || !b || form === "graph-point") return null;
  if (form === "graph-parabola") {
    if (a[0] === b[0]) return null;
    const lead = (b[1] - a[1]) / (b[0] - a[0]) ** 2;
    return { rel: null as never, vertical: null, dashed: false, shade: null, y: (x) => lead * (x - a[0]) ** 2 + a[1] };
  }
  const look = { rel: null as never, dashed: d.edge === "dashed", shade: d.side };
  if (a[0] === b[0]) return a[1] === b[1] ? null : { ...look, shade: null, vertical: a[0], y: () => NaN };
  const m = (b[1] - a[1]) / (b[0] - a[0]);
  return { ...look, vertical: null, y: (x) => m * (x - a[0]) + a[1] };
}

const POINT_NAMES: Record<GraphForm, [string, string]> = {
  "graph-point": ["Your point", ""],
  "graph-line": ["First point", "Second point"],
  "graph-parabola": ["Vertex", "Point on the curve"],
  "graph-inequality": ["First point", "Second point"],
};

/**
 * The grid a student draws on. Tap a crossing to place a point, drag a point
 * to move it. With a keyboard, the arrows move a marker and Space places it.
 * The card holds the drawing as text (see writeDrawing), so there is nothing
 * here to lose or to keep in step.
 */
export function GraphGrid({
  form,
  value,
  onChange,
  onEnter,
  given,
  answer,
  tone = "idle",
  locked = false,
  note,
  describedBy,
  className = "",
}: {
  form: GraphForm;
  value: string;
  onChange: (text: string) => void;
  onEnter: () => void;
  /** Already on the paper: the first line of a system, say. */
  given?: ProblemGraph;
  /** The right drawing, laid over the student's once the problem is over. */
  answer?: string;
  tone?: "idle" | "right" | "wrong";
  locked?: boolean;
  note?: string | null;
  describedBy?: string;
  className?: string;
}) {
  const clip = useId();
  const svg = useRef<SVGSVGElement>(null);
  const d = value ? readDrawing(value) : NONE;
  const need = pointsNeeded(form);
  const [cursor, setCursor] = useState<[number, number]>([0, 0]);
  const [focused, setFocused] = useState(false);
  const [hover, setHover] = useState<[number, number] | null>(null);
  /** The point being dragged, or the one a full grid moves next. */
  const [active, setActive] = useState(0);
  const dragging = useRef<number | null>(null);

  const save = (next: Drawing) => onChange(writeDrawing(form, next));
  const same = (a: [number, number], b: [number, number]) => a[0] === b[0] && a[1] === b[1];

  const place = (spot: [number, number]) => {
    if (locked) return;
    const at = d.points.findIndex((p) => same(p, spot));
    if (at >= 0) {
      setActive(at);
      return;
    }
    if (d.points.length < need) {
      setActive(d.points.length);
      save({ ...d, points: [...d.points, spot] });
      return;
    }
    // Every point is down: this one moves, the one touched last.
    const i = Math.min(active, need - 1);
    save({ ...d, points: d.points.map((p, k) => (k === i ? spot : p)) });
  };
  const move = (i: number, spot: [number, number]) => {
    if (d.points.some((p, k) => k !== i && same(p, spot)) || !d.points[i] || same(d.points[i], spot)) return;
    save({ ...d, points: d.points.map((p, k) => (k === i ? spot : p)) });
  };

  /** The crossing under a pointer. */
  const spotAt = (e: PointerEvent): [number, number] | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * f0.h;
    if (px < f0.left - 8 || px > W - R + 8 || py < T - 8 || py > T + PLOT + 8) return null;
    const unit = PLOT / (2 * GRAPH_SPAN);
    return [clampSpan((px - f0.left) / unit - GRAPH_SPAN), clampSpan(GRAPH_SPAN - (py - T) / unit)];
  };

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (step) {
      e.preventDefault();
      setCursor(([x, y]) => [clampSpan(x + step[0]), clampSpan(y + step[1])]);
    } else if (e.key === " ") {
      e.preventDefault();
      place(cursor);
    } else if (e.key === "Enter") {
      e.preventDefault();
      onEnter();
    } else if (e.key === "Backspace" && d.points.length) {
      e.preventDefault();
      if (!locked) save({ ...d, points: d.points.slice(0, -1) });
    }
  };

  const mine = drawnCurve(form, d);
  const key = answer && form !== "graph-point" ? curveOf(answer) : null;
  const keySpot = answer && form === "graph-point" ? readDrawing(answer).points[0] : null;
  const ink: 0 | 1 | 2 = tone === "right" ? 2 : given?.lines?.length ? 1 : 0;
  const ghost = locked ? null : focused ? cursor : hover;
  const border = tone === "right" ? "border-emerald-400 ring-2 ring-emerald-100" : tone === "wrong" && !locked ? "border-amber-400 ring-2 ring-amber-100" : "border-slate-300";
  const names = POINT_NAMES[form];

  const pill = (on: boolean) =>
    `inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 disabled:cursor-default ${
      on ? "border-bridge-600 bg-bridge-50 text-bridge-800" : "border-slate-300 bg-surface text-slate-700 enabled:hover:border-bridge-400"
    }`;

  return (
    <div className={`max-w-[400px] ${className}`}>
      <div className={`rounded-xl border bg-white p-2 transition-colors ${border}`}>
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${f0.h}`}
          tabIndex={locked ? -1 : 0}
          role="application"
          aria-roledescription="graph grid"
          aria-label={`Grid from -${GRAPH_SPAN} to ${GRAPH_SPAN} both ways. Arrow keys move the marker, Space places a point, Backspace takes the last one off, Enter checks.${given ? ` Already drawn: ${describeGraph(given)}.` : ""}`}
          aria-describedby={describedBy}
          className={`block h-auto w-full select-none rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 ${locked ? "" : "cursor-crosshair"}`}
          // A finger can still scroll the page from the paper; a tap places, and only a point drags.
          style={{ fontFamily: FONT, touchAction: "pan-y" }}
          onKeyDown={onKey}
          onFocus={(e) => setFocused(e.currentTarget.matches(":focus-visible"))}
          onBlur={() => setFocused(false)}
          onPointerMove={(e) => {
            const spot = spotAt(e);
            if (dragging.current !== null && spot) move(dragging.current, spot);
            else if (e.pointerType === "mouse") setHover(spot);
          }}
          onPointerLeave={() => setHover(null)}
          onPointerUp={() => {
            dragging.current = null;
          }}
          onPointerCancel={() => {
            dragging.current = null;
          }}
          onClick={(e) => {
            const spot = spotAt(e as unknown as PointerEvent);
            if (!spot) return;
            setFocused(false);
            setCursor(spot);
            place(spot);
          }}
        >
          <clipPath id={clip}>
            <rect x={f0.left} y={T} width={W - f0.left - R} height={PLOT} />
          </clipPath>
          <Paper f={f0} />
          <g clipPath={`url(#${clip})`}>
            {given && <GivenLines g={given} f={f0} soft />}
            {key && tone !== "right" && <Curve c={key} f={f0} tone={2} />}
            {/* Beside the right one, only the student's line stays: two shadings would read as a system. */}
            {mine && <Curve c={key && tone !== "right" ? { ...mine, shade: null } : mine} f={f0} tone={ink} soft={!!key && tone !== "right"} />}
          </g>
          {given && <GivenDots g={given} f={f0} />}
          {keySpot && tone !== "right" && <circle cx={f0.sx(keySpot[0])} cy={f0.sy(keySpot[1])} r="6.5" fill={INK[2]} stroke="#ffffff" strokeWidth="2" />}
          {ghost && !d.points.some((p) => same(p, ghost)) && (
            <g pointerEvents="none">
              <circle cx={f0.sx(ghost[0])} cy={f0.sy(ghost[1])} r="6.5" fill="none" stroke={INK[ink]} strokeWidth="2" strokeDasharray="3 2.5" />
            </g>
          )}
          {d.points.map((p, i) => (
            <g
              key={i}
              style={{ touchAction: "none" }}
              className={locked ? "" : "cursor-grab active:cursor-grabbing"}
              onPointerDown={(e) => {
                if (locked) return;
                dragging.current = i;
                setActive(i);
                svg.current?.setPointerCapture(e.pointerId);
              }}
            >
              <circle cx={f0.sx(p[0])} cy={f0.sy(p[1])} r="17" fill="transparent" />
              <circle cx={f0.sx(p[0])} cy={f0.sy(p[1])} r="7" fill={INK[ink]} stroke="#ffffff" strokeWidth="2" />
              {focused && same(p, cursor) && <circle cx={f0.sx(p[0])} cy={f0.sy(p[1])} r="11" fill="none" stroke={INK[ink]} strokeWidth="2" />}
            </g>
          ))}
        </svg>
      </div>

      {form === "graph-inequality" && (
        <div className="mt-2 flex flex-wrap gap-2">
          <div role="group" aria-label="Line style" className="flex gap-1.5">
            {(["solid", "dashed"] as const).map((edge) => (
              <button key={edge} type="button" aria-pressed={d.edge === edge} disabled={locked} onClick={() => save({ ...d, edge })} className={pill(d.edge === edge)}>
                <svg width="22" height="6" aria-hidden>
                  <line x1="1" y1="3" x2="21" y2="3" stroke="currentColor" strokeWidth="2.4" strokeDasharray={edge === "dashed" ? "5 4" : undefined} />
                </svg>
                {edge === "solid" ? "Solid" : "Dashed"}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Side to shade" className="flex gap-1.5">
            {(["above", "below"] as const).map((side) => (
              <button key={side} type="button" aria-pressed={d.side === side} disabled={locked} onClick={() => save({ ...d, side })} className={pill(d.side === side)}>
                {side === "above" ? "Shade above" : "Shade below"}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-2 flex min-h-[28px] flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
        {d.points.length === 0 ? (
          <p>{locked ? "" : drawingNeeds(form, value)}</p>
        ) : (
          d.points.map((p, i) => (
            <p key={i}>
              {names[i]}: <span className="font-semibold tabular-nums text-slate-900">({p[0]}, {p[1]})</span>
            </p>
          ))
        )}
        {!locked && value && (
          <button type="button" onClick={() => save(NONE)} className="-my-1 rounded px-1 py-1 font-semibold text-bridge-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500">
            Clear
          </button>
        )}
      </div>
      <p role="status" className="sr-only">
        {locked ? "" : focused ? `Marker at (${cursor[0]}, ${cursor[1]}). ${value ? `Drawn: ${value}.` : ""}` : value}
      </p>
      {answer && tone !== "right" && <p className="mt-1 text-sm font-medium text-emerald-700">The right one is in green.</p>}
      {note && !locked && (
        <p role="status" className="animate-pop-in mt-1 text-sm font-medium text-slate-600">
          {note}
        </p>
      )}
    </div>
  );
}
