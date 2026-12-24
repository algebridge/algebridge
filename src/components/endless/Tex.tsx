"use client";

import katex from "katex";
import { Fragment, memo, useMemo } from "react";
import { inlines } from "@/lib/rich-text";
import { splitAtRelation, toTex, widthOf } from "@/lib/endless/notation";
import type { Figure as FigureData, Step } from "@/lib/endless/types";

/**
 * Drawing the math of endless practice. KaTeX sets it in the same face a
 * printed textbook does, and carries MathML along for screen readers. This is
 * the only page that loads it.
 */

function draw(tex: string, own: boolean): string {
  // Only our own notation may set a class (the ink); a chat reply may not.
  return katex.renderToString(tex, { throwOnError: false, trust: own, strict: false, displayMode: false });
}

export const Tex = memo(function Tex({ tex, own = false, className = "" }: { tex: string; own?: boolean; className?: string }) {
  const html = useMemo(() => draw(tex, own), [tex, own]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
});

/** A line in the notation of lib/endless/notation.ts, at full textbook size. */
export function MathLine({ math, className }: { math: string; className?: string }) {
  return <Tex tex={`\\displaystyle ${toTex(math)}`} own className={className} />;
}

/** Words with $math$ and **bold words** inside them. `tex` when the math is TeX already, as chat replies are. */
export function Prose({ text, tex = false }: { text: string; tex?: boolean }) {
  const parts = useMemo(() => inlines(text).map((s) => ({ bold: s.bold, bits: s.text.split(/\$([^$]+)\$/) })), [text]);
  return (
    <>
      {parts.map(({ bold, bits }, k) => {
        const drawn = bits.map((bit, i) => (i % 2 ? <Tex key={i} tex={tex ? bit : toTex(bit)} own={!tex} className="ep-inline" /> : <span key={i}>{bit}</span>));
        return bold ? <strong key={k}>{drawn}</strong> : <Fragment key={k}>{drawn}</Fragment>;
      })}
    </>
  );
}

/** About how many em a line draws, so a wide one can be set smaller instead of running off a phone. */
const ems = (math: string): number => widthOf(math) * 0.6 + (math.match(/ [-+=×÷*<>≤≥±] /g)?.length ?? 0) * 0.6 + 0.5;

/** Lines set as large as fits: up to `max` px, down to `min`. */
export function BigMath({ lines, max = 34, min = 17 }: { lines: string[]; max?: number; min?: number }) {
  const w = Math.max(...lines.map(ems));
  return (
    <div className="ep-fit">
      <div className="ep-big" style={{ fontSize: `clamp(${min}px, calc(100cqw / ${w.toFixed(1)}), ${max}px)` }}>
        {lines.map((l, i) => (
          <div key={i}>
            <MathLine math={l} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A drawing with its labels set as math on top of it. */
export function Figure({ fig }: { fig: FigureData }) {
  return (
    <div className="ep-fig" role="img" aria-label={fig.alt} style={{ maxWidth: fig.w * 1.25, aspectRatio: `${fig.w} / ${fig.h}` }}>
      <svg viewBox={`0 0 ${fig.w} ${fig.h}`} aria-hidden="true">
        {fig.fill?.map((d, i) => <path key={`f${i}`} d={d} className="ep-fig-fill" />)}
        {fig.thin?.map((d, i) => <path key={`t${i}`} d={d} className="ep-fig-thin" />)}
        {fig.dashed?.map((d, i) => <path key={`d${i}`} d={d} className="ep-fig-dash" />)}
        {fig.paths.map((d, i) => <path key={`p${i}`} d={d} className="ep-fig-line" />)}
        {fig.dots?.map(([x, y], i) => <circle key={`c${i}`} cx={x} cy={y} r={3} className="ep-fig-dot" />)}
      </svg>
      <div aria-hidden="true">
        {fig.labels.map((l, i) => (
          <span key={i} className={`ep-fig-label ${l.gap ? "ep-fig-gap" : ""}`} style={{ left: `${(l.x / fig.w) * 100}%`, top: `${(l.y / fig.h) * 100}%`, fontSize: `calc(100cqw * ${(15 / fig.w).toFixed(4)})` }}>
            <Tex tex={toTex(l.t)} own />
          </span>
        ))}
      </div>
    </div>
  );
}

interface Layout {
  left: number;
  right: number;
  wide: number;
}

/**
 * Columns that put every equals sign in these lines under the last one, or
 * null when that would set the math much smaller than its widest line needs:
 * on a phone, big enough to read matters more than lined up.
 */
function layoutOf(lines: string[]): Layout | null {
  let [left, right, line] = [1, 1, 1];
  for (const l of lines) {
    const cut = splitAtRelation(l);
    if (cut) [left, right] = [Math.max(left, ems(cut.left)), Math.max(right, ems(cut.right))];
    line = Math.max(line, ems(l));
  }
  const wide = Math.max(left + right + 1.6, line);
  return wide <= Math.max(18, line * 1.1) ? { left, right, wide } : null;
}

/**
 * The working, written down the page the way it is done on paper: every
 * equals sign under the last one, and what each step changed in blue ink.
 * With onPick each step can be tapped to ask about it.
 */
export function Working({
  steps,
  picked = null,
  onPick,
  onAsk,
  small = false,
}: {
  steps: Step[];
  picked?: number | null;
  onPick?: (i: number) => void;
  /** Takes a phone down to the chat, which is under the sheet there. */
  onAsk?: () => void;
  small?: boolean;
}) {
  const layouts = useMemo(() => {
    const all = layoutOf(steps.flatMap((s) => s.lines));
    return steps.map((s) => all ?? layoutOf(s.lines) ?? { left: 0, right: 0, wide: Math.max(...s.lines.map(ems)) });
  }, [steps]);
  const size = small ? [10, 16] : [10.5, 21];

  return (
    <ol className={`ep-work ${small ? "ep-work-small" : ""}`}>
      {steps.map((s, i) => (
        <li key={i} className="ep-step" data-picked={picked === i || undefined} style={{ "--i": i } as React.CSSProperties}>
          <span className="ep-step-n" aria-hidden="true">
            {i + 1}
          </span>
          <div className="min-w-0">
            <p className="ep-do">
              <Prose text={s.do} />
            </p>
            <div className="ep-fit">
              <div className="ep-lines" style={{ fontSize: `clamp(${size[0]}px, calc(100cqw / ${layouts[i].wide.toFixed(1)}), ${size[1]}px)`, gridTemplateColumns: layouts[i].left ? `minmax(0, ${layouts[i].left.toFixed(1)}fr) auto minmax(0, ${layouts[i].right.toFixed(1)}fr)` : "minmax(0, 1fr)" }}>
                {s.lines.map((line, k) => {
                  const cut = layouts[i].left ? splitAtRelation(line) : null;
                  return cut ? (
                    <div key={k} className="contents">
                      <MathLine math={cut.left} className="ep-l" />
                      <Tex tex={`\\mathrel{${toTex(cut.rel)}}`} own className="ep-rel" />
                      <MathLine math={cut.right} className="ep-r" />
                    </div>
                  ) : (
                    <MathLine key={k} math={line} className="ep-whole" />
                  );
                })}
              </div>
            </div>
            <p className="ep-why">
              <Prose text={s.why} />
            </p>
            {onAsk && picked === i && (
              <button type="button" onClick={onAsk} className="btn-secondary ep-ask-here mt-3 min-h-[42px] px-3.5 text-sm lg:hidden">
                Ask Archie about this step
              </button>
            )}
          </div>
          {onPick && (
            <button type="button" className="ep-pick" aria-pressed={picked === i} onClick={() => onPick(i)}>
              <span className="sr-only">Ask about step {i + 1}</span>
            </button>
          )}
        </li>
      ))}
    </ol>
  );
}
