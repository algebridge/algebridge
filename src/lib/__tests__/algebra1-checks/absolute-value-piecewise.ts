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

/** Algebra 1, unit absolute-value-piecewise: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "absolute-value": (p) => {
    let m;
    const absRoots = (inside: string, target: number) => {
      const out: number[] = [];
      for (let x = -60; x <= 60; x += 0.25) if (close(Math.abs(evaluate(inside, { x })), target)) out.push(x);
      return out;
    };
    if ((m = p.prompt.match(/^Solve (-?\d+)\|(.*)\| ([+−]) (\d+) = (-?\d+)\. What is the (larger|smaller) solution\?$/))) {
      const [k, inside, sign, mm, n] = [+m[1], m[2], m[3], +m[4], +m[5]];
      const A = (n - (sign === "+" ? mm : -mm)) / k;
      const sols = absRoots(inside, A);
      if (sols.length !== 2) return `${sols.length} solutions`;
      return expectAnswer(p, m[6] === "larger" ? Math.max(...sols) : Math.min(...sols));
    }
    if ((m = p.prompt.match(/^Solve \|(.*)\| = (\d+)\. What is the (smaller|larger) solution\? Give it as a whole number or a fraction\.$/))) {
      const sols = [solveLinear(m[1], m[2]), solveLinear(m[1], String(-m[2]))];
      return expectAnswer(p, m[3] === "larger" ? Math.max(...sols) : Math.min(...sols));
    }
    if ((m = p.prompt.match(/^How many solutions does (\d+)\|(.*)\| \+ (\d+) = (-?\d+) have\?$/))) {
      const A = (+m[4] - +m[3]) / +m[1];
      const count = A < 0 ? 0 : A === 0 ? 1 : 2;
      return onlyRight(p, (c) => c === String(count));
    }
    if ((m = p.prompt.match(/^Solve \|(.*)\| = (\d+)\. What is the (positive|negative|larger|smaller) solution\?$/))) {
      const sols: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(Math.abs(evaluate(m[1], { x })), +m[2])) sols.push(x);
      if (sols.length !== 2) return `${sols.length} whole solutions`;
      const want = m[3] === "positive" || m[3] === "larger" ? Math.max(...sols) : Math.min(...sols);
      if (m[3] === "positive" && want <= 0) return "no positive solution";
      if (m[3] === "negative" && want >= 0) return "no negative solution";
      return expectAnswer(p, want);
    }
    if ((m = p.prompt.match(/^How many solutions does \|(.*)\| = (-?\d+) have\?$/))) {
      const rhs = +m[2];
      const count = rhs < 0 ? 0 : rhs === 0 ? 1 : 2;
      return onlyRight(p, (c) => c === String(count));
    }
    return "unread";
  },
  "absolute-value-inequalities": (p) => {
    let n;
    if ((n = p.prompt.match(/^Solve (\d+)\|(.*)\| − (\d+) > (-?\d+)$/))) {
      const [k, e, mm, rhs] = [+n[1], n[2], +n[3], +n[4]];
      const holds = (x: number) => k * Math.abs(evaluate(e, { x })) - mm > rhs;
      return onlyRight(p, (c) => {
        const f = setOf(c);
        return !!f && sameSet(f, holds);
      });
    }
    if ((n = p.prompt.match(/^A machine fills bags with (\d+) grams of rice, give or take (\d+) grams\. Which inequality shows the weights w that pass\?$/))) {
      const [t, tol] = [+n[1], +n[2]];
      return onlyRight(p, (c) => {
        const f = c.match(/^\|w ([+−]) (\d+)\| (≤|≥|<|>) (\d+)$/);
        if (!f) return false;
        const shiftBy = (f[1] === "+" ? -1 : 1) * +f[2];
        const test = (w: number) => {
          const d = Math.abs(w - shiftBy);
          return f[3] === "≤" ? d <= +f[4] : f[3] === "≥" ? d >= +f[4] : f[3] === "<" ? d < +f[4] : d > +f[4];
        };
        for (let w = 0; w <= 2000; w += 0.5) if (test(w) !== (Math.abs(w - t) <= tol)) return false;
        return true;
      });
    }
    const m = p.prompt.match(/^Solve \|(.*)\| (<|>|≤|≥) (\d+)$/);
    if (!m) return "unread";
    const [e, op, a] = [m[1], m[2], +m[3]];
    const holds = (x: number) => {
      const v = Math.abs(evaluate(e, { x }));
      return op === "<" ? v < a : op === ">" ? v > a : op === "≤" ? v <= a : v >= a;
    };
    return onlyRight(p, (c) => {
      const f = setOf(c);
      return !!f && sameSet(f, holds);
    });
  },
  "piecewise-functions": (p) => {
    let n;
    if ((n = p.prompt.match(/^f\(x\) = \{ (.*) if x < (-?\d+); (.*) if \2 ≤ x ≤ (-?\d+); (.*) if x > \4 \}\. Find f\((-?\d+)\)\.$/))) {
      const [p1, lo, p2, hi, p3, x] = [n[1], +n[2], n[3], +n[4], n[5], +n[6]];
      return expectAnswer(p, evaluate(x < lo ? p1 : x <= hi ? p2 : p3, { x }));
    }
    if ((n = p.prompt.match(/^f\(x\) = \{ (.*) if x < (-?\d+); (.*) if x ≥ \2 \}\. Find f\((-?\d+)\) \+ f\((-?\d+)\)\.$/))) {
      const [p1, b, p2] = [n[1], +n[2], n[3]];
      const f = (x: number) => evaluate(x < b ? p1 : p2, { x });
      return expectAnswer(p, f(+n[4]) + f(+n[5]));
    }
    const m = p.prompt.match(/^f\(x\) = \{ (.*) if x < (-?\d+); (.*) if x ≥ \2 \}\. Find f\((-?\d+)\)\.$/);
    if (!m) return "unread";
    const [first, b, second, x] = [m[1], +m[2], m[3], +m[4]];
    return expectAnswer(p, evaluate(x < b ? first : second, { x }));
  },
};
