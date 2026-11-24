import type { PracticeProblem, Trap } from "@/types";
import {
  coef,
  fillToCount,
  fmtNum,
  frac,
  hashString,
  lin,
  mcChoices,
  plusTerm,
  PROBLEM_NAMES,
  PROBLEMS_PER_SKILL,
  quad,
  randInt,
  seededShuffle,
  trapsFor,
  twoVar,
  withSeededGeneration,
  withUniqueChoices,
} from "@/lib/problem-utils";

/*
 * Every generator draws its numbers from the seeded random source (randInt),
 * never Math.random: the server rebuilds a student's bank from its seed to
 * write stories for it, and the two must agree problem for problem.
 *
 * Rules every problem here keeps (and practice.test.ts checks):
 *  - exactly one choice is right, and no two choices are the same answer
 *    written differently;
 *  - the answer is something the box can take: one number, or one choice;
 *  - a non-whole answer says how to write it (a fraction, or a rounding place);
 *  - equations print the way a textbook prints them: "x", never "1x";
 *    "x − 3", never "x + -3"; nothing added or multiplied by zero.
 */

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export function lcm(a: number, b: number): number {
  return (a / gcd(a, b)) * b;
}

/** One of these, chosen with the seeded generator. */
export function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

/** Two different ones of these. */
export function pickTwo<T>(items: readonly T[]): [T, T] {
  const first = randInt(0, items.length - 1);
  let second = randInt(0, items.length - 2);
  if (second >= first) second += 1;
  return [items[first], items[second]];
}

/** A whole number in [lo, hi] other than 0. */
export function nonZero(lo: number, hi: number): number {
  let v = 0;
  while (v === 0) v = randInt(lo, hi);
  return v;
}

/** Numbers written the American way whatever the browser's language: 42,240. */
export function usNum(n: number): string {
  return n.toLocaleString("en-US");
}

/** Dollars and cents: 1,157.63. */
export function money(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** A number inside an expression, bracketed when negative: -2 → "(-2)". */
export function par(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

/** a − b as a step of working: "5 − (-3)", or just "5" when b is 0. */
export function less(a: number, b: number): string {
  return b === 0 ? `${a}` : `${a} − ${par(b)}`;
}

/** A shift inside a bracket or a point-slope side: ("x", 3) → "x − 3", ("x", -3) → "x + 3". */
export function shift(v: string, h: number): string {
  if (h === 0) return v;
  return h > 0 ? `${v} − ${h}` : `${v} + ${-h}`;
}

/** A factor (x + u), with its sign right: 3 → "(x + 3)", -3 → "(x − 3)". */
export function factor(u: number, v = "x"): string {
  return `(${shift(v, -u)})`;
}

/** m times a bracket: (1, "x − 2") → "x − 2", (-1, ...) → "-(x − 2)", (3, ...) → "3(x − 2)". */
export function times(m: number, inner: string): string {
  if (m === 1) return inner;
  if (m === -1) return `-(${inner})`;
  return `${m}(${inner})`;
}

/** m(x) + b worked out for a student: (2, -3, 4) → "2(4) − 3 = 5". */
export function evalLin(m: number, b: number, x: number): string {
  const mult = m === 1 ? `(${x})` : m === -1 ? `-(${x})` : `${m}(${x})`;
  if (b === 0) return `${mult} = ${m * x}`;
  return `${mult}${plusTerm(b)} = ${m * x}${plusTerm(b)} = ${m * x + b}`;
}

export const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";
export function sub(n: number): string {
  return String(n)
    .split("")
    .map((d) => SUBSCRIPTS[Number(d)])
    .join("");
}

export function ordinal(n: number): string {
  const teen = n % 100;
  if (teen >= 11 && teen <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** "1/2 and 1/3", "1/2, 1/3, and 1/6". */
export function listOf(items: string[]): string {
  if (items.length <= 2) return items.join(" and ");
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

/** A fraction times x, the way a textbook writes it: (−2, 3) → "-(2/3)x", (4, 2) → "2x". */
export function fracX(n: number, d: number): string {
  const g = gcd(n, d);
  const [top, bottom] = [n / g, d / g];
  if (bottom === 1 || bottom === -1) return coef(top * bottom);
  const neg = top * bottom < 0;
  return `${neg ? "-" : ""}(${Math.abs(top)}/${Math.abs(bottom)})x`;
}

/** A monomial with caret powers: (4, 10) → "4x^10", (1, 1) → "x", (3, 2, 1) → "3x^2y", (3, 2, 2) → "3x^2y^2". */
export function mono(c: number, xe: number, ye = 0): string {
  const x = xe === 0 ? "" : xe === 1 ? "x" : `x^${xe}`;
  const y = ye === 0 ? "" : ye === 1 ? "y" : `y^${ye}`;
  const body = `${x}${y}`;
  if (!body) return `${c}`;
  return `${c === 1 ? "" : c === -1 ? "-" : c}${body}`;
}

/** A polynomial from its coefficients, highest power first: [1, -1, -5, 2] → "x³ − x² − 5x + 2". */
export function poly(coeffs: number[]): string {
  const POW = ["", "", "²", "³", "⁴"];
  const top = coeffs.length - 1;
  let out = "";
  coeffs.forEach((c, k) => {
    const deg = top - k;
    if (c === 0) return;
    const v = deg === 0 ? "" : `x${POW[deg]}`;
    if (!out) out = deg === 0 ? fmtNum(c) : coef(c, v);
    else out += plusTerm(c, v);
  });
  return out || "0";
}

/** n whole numbers in [lo, hi], sorted; all different when `distinct`. */
export function sortedData(n: number, lo: number, hi: number, distinct = false): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = randInt(lo, hi);
    if (distinct && out.includes(v)) continue;
    out.push(v);
  }
  return out.sort((a, b) => a - b);
}

/** A radical k√f, with k = 1 written as √f. */
export function rad(k: number, f: number): string {
  return k === 1 ? `√${f}` : `${k}√${f}`;
}

/**
 * A wrong answer this shape invites, and the slip behind it, written to the
 * student without the right answer in it. Listed on each problem as `traps`
 * (see lib/diagnose.ts); trapsFor drops any that land on the key.
 */
export function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

/** Why each wrong conversion factor is wrong, in the order the table lists them: upside down, numbers on the wrong units, both. */
export const FACTOR_WHY = [
  "That factor is upside down. The unit you are leaving goes on the bottom so it cancels, and the unit you want goes on top.",
  "The numbers are on the wrong units: the bigger number goes with the smaller unit, since it takes many of them to make one of the other.",
  "Both the numbers and the units are switched. The unit you are leaving goes on the bottom, and the bigger number goes with the smaller unit.",
];

/** Everyday unit pairs for "which conversion factor" cards: the right one has the old unit on the bottom. */
export const CONVERSION_FACTORS = [
  { from: "pounds", to: "ounces", fact: "1 lb = 16 oz", right: "16 oz / 1 lb", wrong: ["1 lb / 16 oz", "16 lb / 1 oz", "1 oz / 16 lb"] },
  { from: "feet", to: "inches", fact: "1 ft = 12 in", right: "12 in / 1 ft", wrong: ["1 ft / 12 in", "12 ft / 1 in", "1 in / 12 ft"] },
  { from: "hours", to: "minutes", fact: "1 h = 60 min", right: "60 min / 1 h", wrong: ["1 h / 60 min", "60 h / 1 min", "1 min / 60 h"] },
  { from: "minutes", to: "hours", fact: "1 h = 60 min", right: "1 h / 60 min", wrong: ["60 min / 1 h", "60 h / 1 min", "1 min / 60 h"] },
  { from: "meters", to: "centimeters", fact: "1 m = 100 cm", right: "100 cm / 1 m", wrong: ["1 m / 100 cm", "100 m / 1 cm", "1 cm / 100 m"] },
  { from: "kilograms", to: "grams", fact: "1 kg = 1000 g", right: "1000 g / 1 kg", wrong: ["1 kg / 1000 g", "1000 kg / 1 g", "1 g / 1000 kg"] },
  { from: "yards", to: "feet", fact: "1 yd = 3 ft", right: "3 ft / 1 yd", wrong: ["1 yd / 3 ft", "3 yd / 1 ft", "1 ft / 3 yd"] },
  { from: "gallons", to: "quarts", fact: "1 gal = 4 qt", right: "4 qt / 1 gal", wrong: ["1 gal / 4 qt", "4 gal / 1 qt", "1 qt / 4 gal"] },
] as const;

export type SkillGenerator = (seeds: PracticeProblem[]) => PracticeProblem[];

/**
 * The hand-written car card (curriculum.ts) comes with no traps, and it is
 * the first card of the demo on algebridge.org, so its classic slips are
 * named here: stopping at feet per hour or per minute, leaving the miles as
 * miles, or multiplying by the 3,600 seconds instead of dividing.
 */
export function withSpeedTraps(p: PracticeProblem): PracticeProblem {
  const m = /^A car travels (\d+) miles in 1 hour\. How many feet per second is that\?$/.exec(p.prompt);
  if (!m || p.traps?.length || typeof p.answer !== "number") return p;
  const mph = Number(m[1]);
  return {
    ...p,
    traps: trapsFor(p.answer, [
      trap(mph * 5280, "That is feet per hour. An hour is 3,600 seconds, so divide by 3,600 as well.", 1),
      trap(mph * 88, "That is feet per minute. A minute is 60 seconds, so divide by 60 once more.", 1),
      trap(mph / 3600, "That is miles per second. Change the miles to feet too: 1 mile is 5,280 feet.", 0),
      trap(mph * 5280 * 3600, "A second is shorter than an hour, so fewer feet go by in it: divide by 3,600 instead of multiplying.", 1),
    ]),
  };
}

/** First names for word problems, picked with the seeded generator. */
export const NAMES = PROBLEM_NAMES;

