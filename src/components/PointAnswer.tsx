"use client";

import { useEffect, useRef, useState } from "react";
import { parsePoint } from "@/lib/grading";
import type { AnswerTone } from "@/components/AnswerField";

/**
 * The answer to a system of two equations: both values.
 *
 * As a point, it is two boxes inside the brackets a point is written with,
 * "( x , y )". Step by step, the student first picks the variable they will
 * solve for, gives it, and only then is asked for the other one; the point
 * they have built is written out under the boxes.
 *
 * Either way the card gets one answer, "(x, y)", and checks it once.
 */
export function PointAnswer({
  steps,
  value,
  onChange,
  onEnter,
  describedBy,
  tone = "idle",
  locked = false,
  note,
  className = "",
}: {
  steps: boolean;
  value: string;
  onChange: (text: string) => void;
  onEnter: () => void;
  describedBy?: string;
  tone?: AnswerTone;
  locked?: boolean;
  note?: string | null;
  className?: string;
}) {
  // The two boxes are read back out of the card's one answer, so an answer
  // put there from outside (Archie checking a typed one) shows in them too.
  const own = value.match(/^\((.*?), (.*)\)$/);
  const read = own ? [own[1], own[2]] : (parsePoint(value) ?? [value, ""]);
  const [x, y] = read;
  const [first, setFirst] = useState<"x" | "y" | null>(null);
  const [second, setSecond] = useState(false);
  const xBox = useRef<HTMLInputElement>(null);
  const yBox = useRef<HTMLInputElement>(null);
  const box = (name: "x" | "y") => (name === "x" ? xBox : yBox);

  const set = (name: "x" | "y", text: string) => {
    const nx = name === "x" ? text : x;
    const ny = name === "y" ? text : y;
    onChange(nx || ny ? `(${nx}, ${ny})` : "");
  };

  // The box that was just asked for takes the caret.
  useEffect(() => {
    if (steps && first) box(second ? other(first) : first).current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, second, steps]);
  useEffect(() => {
    if (!steps) xBox.current?.focus();
  }, [steps]);

  // An answer that arrived whole has both parts: show both.
  const whole = x.trim() !== "" && y.trim() !== "";
  const order: ("x" | "y")[] = steps ? (first ? [first, other(first)] : whole ? ["x", "y"] : []) : ["x", "y"];
  const showSecond = !steps || second || whole || locked;

  const toneClass =
    tone === "right"
      ? "border-emerald-400 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-100"
      : locked
        ? "border-slate-200 bg-slate-50 text-slate-500"
        : tone === "wrong"
          ? "border-amber-400 bg-surface ring-2 ring-amber-100 focus:border-amber-500"
          : "border-slate-300 bg-surface focus:border-bridge-500 focus:ring-2 focus:ring-bridge-200";

  const input = (name: "x" | "y", last: boolean, wide = false) => (
    <input
      ref={box(name)}
      type="text"
      inputMode="text"
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      aria-label={`Value of ${name}`}
      aria-describedby={describedBy}
      value={name === "x" ? x : y}
      disabled={locked}
      onChange={(e) => set(name, e.target.value.replace(/[^0-9.\-−/ ]/g, "").slice(0, 12))}
      onKeyDown={(e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        if (last) onEnter();
        else if (steps) {
          if ((name === "x" ? x : y).trim()) setSecond(true);
        } else yBox.current?.focus();
      }}
      className={`h-12 ${wide ? "w-28" : "w-20"} rounded-xl border px-3 text-center text-[20px] text-slate-900 outline-none transition-colors ${toneClass}`}
    />
  );

  return (
    <div className={className}>
      {!steps && (
        <div className="flex items-center gap-2 text-[26px] text-slate-700">
          <span aria-hidden>(</span>
          {input("x", false)}
          <span aria-hidden>,</span>
          {input("y", true)}
          <span aria-hidden>)</span>
        </div>
      )}

      {steps && order.length === 0 && (
        <div>
          <p className="text-sm font-medium text-slate-700">Which variable will you solve for first?</p>
          <div className="mt-2 flex gap-2">
            {(["x", "y"] as const).map((name) => (
              <button
                key={name}
                type="button"
                disabled={locked}
                onClick={() => setFirst(name)}
                className="h-12 w-20 rounded-xl border border-slate-300 bg-surface text-[20px] italic text-slate-900 transition hover:border-bridge-500 hover:bg-bridge-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500"
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {steps && order.length > 0 && (
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-slate-700">
              What is {order[0]}?
              {!locked && !second && !whole && (
                <button type="button" onClick={() => { setFirst(null); onChange(""); }} className="ml-2 text-xs font-normal text-slate-500 underline underline-offset-2 hover:text-slate-800">
                  Start with {other(order[0])} instead
                </button>
              )}
            </p>
            <div className="mt-1.5 flex items-center gap-2 text-[20px] text-slate-700">
              <span className="italic">{order[0]}</span> = {input(order[0], false, true)}
              {!showSecond && (
                <button
                  type="button"
                  onClick={() => setSecond(true)}
                  disabled={!(order[0] === "x" ? x : y).trim()}
                  className="ml-1 h-12 rounded-xl bg-bridge-600 px-4 text-sm font-semibold text-white transition hover:bg-bridge-700 disabled:bg-slate-200 disabled:text-slate-500"
                >
                  Next
                </button>
              )}
            </div>
          </div>
          {showSecond && (
            <div className="animate-pop-in">
              <p className="text-sm font-medium text-slate-700">Now solve for {order[1]}.</p>
              <div className="mt-1.5 flex items-center gap-2 text-[20px] text-slate-700">
                <span className="italic">{order[1]}</span> = {input(order[1], true, true)}
              </div>
            </div>
          )}
          {whole && (
            <p className="text-sm text-slate-600">
              Your solution, as a point (x, y): <span className="font-semibold text-slate-900">({x.trim()}, {y.trim()})</span>
            </p>
          )}
        </div>
      )}

      {note && !locked && (
        <p role="status" className="animate-pop-in mt-2 text-sm font-medium text-slate-600">
          {note}
        </p>
      )}
    </div>
  );
}

function other(name: "x" | "y"): "x" | "y" {
  return name === "x" ? "y" : "x";
}
