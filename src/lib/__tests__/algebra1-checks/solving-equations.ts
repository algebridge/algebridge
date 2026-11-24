import {
  evaluate,
  close,
  num,
  val,
  quadCoeffs,
  samePoly,
  lineOf,
  sameLine,
  solveLinear,
  setOf,
  sameSet,
  onlyRight,
  expectAnswer,
  point,
  UNITS_ABBR,
  wordEquation,
  wordOrLinear,
  linearOrError,
  systemCheck,
  expandCheck,
  factorCheck,
  rootCheck,
} from "./harness.ts";
import type { Check } from "./harness.ts";

/** Algebra 1, unit solving-equations: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "one-step-equations": (p) => wordOrLinear(p),
  "two-step-equations": (p) => wordOrLinear(p),
  "multi-step-equations": (p) => wordOrLinear(p),
  "equations-with-fractions": (p) => {
    const m = p.prompt.match(/^What is the least common denominator of (.*)\?$/);
    if (m) {
      const ds = [...m[1].matchAll(/1\/(\d+)/g)].map((d) => +d[1]);
      const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
      const lcd = ds.reduce((acc, d) => (acc * d) / g(acc, d), 1);
      return onlyRight(p, (c) => +c === lcd);
    }
    return linearOrError(p);
  },
  "linear-inequalities": (p) => {
    if (p.prompt === "When do you flip the inequality sign?") return p.answer === "When multiplying or dividing by a negative" ? null : "wrong key";
    let m;
    if ((m = p.prompt.match(/^Solve for x: (.*) (>|<) (-?\d+)\. What number does x have to be (greater|less) than\?/))) {
      const boundary = solveLinear(m[1], m[3]);
      const dir = evaluate(m[1], { x: boundary + 1 }) > +m[3] === (m[2] === ">") ? "greater" : "less";
      if (dir !== m[4]) return `the prompt says ${m[4]}, the solution is ${dir}`;
      return expectAnswer(p, boundary);
    }
    if ((m = p.prompt.match(/^Solve: (.*) (>|<|≥|≤) (.*)$/))) {
      const [left, op, right] = [m[1], m[2], m[3]];
      const holds = (x: number) => {
        const v = evaluate(left, { x });
        const c = evaluate(right, { x });
        return op === ">" ? v > c : op === "<" ? v < c : op === "≥" ? v >= c : v <= c;
      };
      return onlyRight(p, (choice) => {
        const f = setOf(choice);
        return !!f && sameSet(f, holds);
      });
    }
    if ((m = p.prompt.match(/^\w+ has \$(\d+) to spend on a \$(\d+) shirt and some pairs of socks at \$(\d+) a pair\. What is the greatest number of pairs of socks \w+ can buy\?$/))) return expectAnswer(p, Math.floor((+m[1] - +m[2]) / +m[3]));
    if ((m = p.prompt.match(/^A streaming plan costs \$(\d+) a month plus \$(\d+) for each movie rental\. \w+ can spend at most \$(\d+) a month\. What is the greatest number of movies \w+ can rent in a month\?$/))) return expectAnswer(p, Math.floor((+m[3] - +m[1]) / +m[2]));
    return "unread";
  },
};
