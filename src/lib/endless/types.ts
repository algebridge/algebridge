import type { CourseId } from "@/data/curriculum";

/** One line of the worked solution: what to do, the math it makes, and the reason it is allowed. */
export interface Step {
  do: string;
  lines: string[];
  why: string;
}

/** Math in `text` and `alts` is in the notation of lib/endless/notation.ts. */
export type Answer =
  /** A number, several, a point, an inequality, "no solution": compared as sets. */
  | { kind: "set"; text: string; alts?: string[]; form?: "decimal" | "fraction" | "scientific" }
  /** Rounded on purpose: `exact` is the value before rounding to `places`. */
  | { kind: "round"; text: string; exact: number; places: number }
  /** An expression, or y = an expression. `factors` counts the factors with a letter in a finished factoring. */
  | { kind: "expr"; text: string; form: "expanded" | "simplest" | "factored"; factors?: number; of?: string }
  | { kind: "complex"; text: string }
  | { kind: "choice"; text: string; options: string[] };

export interface FigureLabel {
  x: number;
  y: number;
  t: string;
  /** Sits across a line, which breaks to make room for it. */
  gap?: boolean;
}
export interface Figure {
  w: number;
  h: number;
  /** SVG path data, drawn as ink lines. */
  paths: string[];
  dashed?: string[];
  /** Angle marks and other lighter lines. */
  thin?: string[];
  /** Filled tint, under the lines. */
  fill?: string[];
  dots?: [number, number][];
  labels: FigureLabel[];
  /** What the picture shows, in words. */
  alt: string;
}

export interface Problem {
  /** The instruction. Math inside $...$. */
  ask: string;
  /** The problem itself, drawn large. Two lines make a system. */
  math: string[];
  fig?: Figure;
  answer: Answer;
  steps: Step[];
  /** What the tests may hold the working to: see endless.test.ts. */
  check?: "solve" | "same" | "none";
  /** A line under the answer box on how to type this kind of answer. */
  typing?: string;
  /** Extra keys over the answer box for this kind of answer. */
  keys?: string[];
}

export interface Topic {
  id: string;
  course: CourseId;
  unit: string;
  title: string;
  /** The one idea behind the whole type. */
  idea: string;
  /** Each kind of problem in the topic. A missed problem comes back as the same kind. */
  kinds: Record<string, (r: Rng) => Problem>;
}

export interface Rng {
  /** A whole number from a to b, both included. */
  int(a: number, b: number): number;
  /** The same, never 0. */
  nz(a: number, b: number): number;
  pick<T>(list: readonly T[]): T;
  chance(p: number): boolean;
}

/** A dealt problem and where it came from, enough to make it again. */
export interface Dealt extends Problem {
  topic: string;
  kind: string;
  seed: number;
}
