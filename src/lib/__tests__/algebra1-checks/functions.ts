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
import { tablesIn } from "../../prompt-table.ts";

/** Algebra 1, unit functions: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "function-notation": (p) => {
    let n;
    // A real rule F(v) = p v + c, run forward or backward.
    if ((n = p.prompt.match(/so ([A-Z])\((\w)\) = (\d+)\2 \+ (\d+)\. Find \1\((\d+)\): /))) return expectAnswer(p, +n[3] * +n[5] + +n[4]);
    if ((n = p.prompt.match(/so ([A-Z])\((\w)\) = (\d+)\2 \+ (\d+)\. For how many .* is \1\(\2\) = (\d+), /))) {
      const v = (+n[5] - +n[4]) / +n[3];
      return Number.isInteger(v) && v > 0 ? expectAnswer(p, v) : "no whole answer";
    }
    if ((n = p.prompt.match(/^f\(x\) = (.*) gives an output for every input x\. Find f\((-?\d+)\) \+ f\((-?\d+)\), the sum of two outputs\.$/))) return expectAnswer(p, evaluate(n[1], { x: +n[2] }) + evaluate(n[1], { x: +n[3] }));
    if ((n = p.prompt.match(/^f\(x\) = (.*) gives an output for every input x\. For what value of x is f\(x\) = (-?\d+)\?$/))) return expectAnswer(p, solveLinear(n[1], n[2]));
    const m = p.prompt.match(/^([fgh])\(x\) = (.*) gives an output for every input x\. Find the output when the input is (-?\d+), written \1\(\3\)\.$/);
    if (!m) return "unread";
    return expectAnswer(p, evaluate(m[2], { x: +m[3] }));
  },
  "domain-range": (p) => {
    let m;
    if ((m = p.prompt.match(/^f\(x\) = (.*) for (-?\d+) ≤ x ≤ (-?\d+)\. The range is the set of outputs f\(x\) gives\. What is the range\?$/))) {
      const [e, lo, hi] = [m[1], +m[2], +m[3]];
      const ys = [evaluate(e, { x: lo }), evaluate(e, { x: hi })];
      return onlyRight(p, (c) => c === `${Math.min(...ys)} ≤ y ≤ ${Math.max(...ys)}`);
    }
    if ((m = p.prompt.match(/^f\(x\) = (.*) only takes the inputs -2, -1, 0, 1 and 2, its domain\. What is its range, the set of outputs\?$/))) {
      const e = m[1];
      const want = Array.from(new Set([-2, -1, 0, 1, 2].map((x) => evaluate(e, { x })))).sort((a, b) => a - b);
      return onlyRight(p, (c) => c === `{${want.join(", ")}}`);
    }
    if ((m = p.prompt.match(/^A phone's battery starts at 100% and drops (\d+)% each hour, so B\(t\) = 100 − \1t\. The model works until the battery is empty\. How many hours is that, the end of its domain\?( Write it as a decimal\.)?$/))) {
      const t = 100 / +m[1];
      if (!Number.isInteger(t) && !m[2]) return "a decimal answer with no instruction";
      return expectAnswer(p, t);
    }
    if ((m = p.prompt.match(/^The domain is the set of inputs x a function allows\. What is the domain of f\(x\) = 1\/\(x (−|\+) (\d+)\)\?$/))) {
      const bad = m[1] === "−" ? +m[2] : -m[2];
      return onlyRight(p, (c) => c === `All real numbers except ${bad}`);
    }
    if ((m = p.prompt.match(/^The domain is the set of inputs x a function allows\. What is the domain of f\(x\) = √\(x − (\d+)\)\?$/))) return onlyRight(p, (c) => c === `x ≥ ${m[1]}`);
    if ((m = p.prompt.match(/^The domain is the set of inputs x a function allows\. What is the domain of f\(x\) = 1\/\(\(x − (\d+)\)\(x − (\d+)\)\)\?$/))) return onlyRight(p, (c) => c === `All real numbers except ${m[1]} and ${m[2]}`);
    if ((m = p.prompt.match(/^A candle is (\d+) cm tall and burns down (\d+) cm each hour, so H\(t\) = \1 − \2t for 0 ≤ t ≤ (\d+)\. What are the possible heights, in cm\? That set of outputs is the range\.$/)) ||
      (m = p.prompt.match(/^A tank holds (\d+) gallons and a hose adds (\d+) gallons each minute, so G\(t\) = \1 \+ \2t for 0 ≤ t ≤ (\d+)\. What are the possible amounts of water, in gallons\? That set of outputs is the range\.$/))) {
      const sign = /candle/.test(p.prompt) ? -1 : 1;
      const ys = [+m[1], +m[1] + sign * +m[2] * +m[3]];
      return onlyRight(p, (c) => c === `${Math.min(...ys)} ≤ y ≤ ${Math.max(...ys)}`);
    }
    if ((m = p.prompt.match(/^Tickets cost \$(\d+) each, so the money taken in is M\(n\) = \1n\. A theater has (\d+) seats\. What is a sensible domain for n, the tickets sold\? \(The domain is the set of inputs that make sense\.\)$/)) ||
      (m = p.prompt.match(/^A bus ride costs \$(\d+), so the fares collected are F\(n\) = \1n\. The bus has (\d+) seats\. What is a sensible domain for n, the riders on one trip\? \(The domain is the set of inputs that make sense\.\)$/))) return onlyRight(p, (c) => c === `0 ≤ n ≤ ${m[2]}`);
    return "unread";
  },
  "function-graphs": (p) => {
    let n;
    const rateOf = (x: number[], y: number[]) => (y[y.length - 1] - y[0]) / (x[x.length - 1] - x[0]);
    if ((n = p.prompt.match(/^f\(x\) = (.*)\. The average rate of change from x = (-?\d+) to x = (-?\d+) is the change in f divided by the change in x\. What is it\?$/))) {
      const [e, a, b] = [n[1], +n[2], +n[3]];
      return expectAnswer(p, (evaluate(e, { x: b }) - evaluate(e, { x: a })) / (b - a));
    }
    if ((n = p.prompt.match(/^A ball's height is h\(t\) = (.*) feet after t seconds\. What is its average rate of change from t = (\d+) to t = (\d+), in feet per second\? \(Change in height divided by change in time\.\)$/))) {
      const [e, a, b] = [n[1], +n[2], +n[3]];
      return expectAnswer(p, (evaluate(e, { t: b }) - evaluate(e, { t: a })) / (b - a));
    }
    if ((n = p.prompt.match(/^Average rate of change is the change in output divided by the change in input\. From x = (-?\d+) to x = (-?\d+), which is greater: f\(x\) = (.*) or g\(x\) = x²\?$/))) {
      const [a, b, e] = [+n[1], +n[2], n[3]];
      const rf = (evaluate(e, { x: b }) - evaluate(e, { x: a })) / (b - a);
      const rg = (b * b - a * a) / (b - a);
      const want = close(rf, rg) ? "They are equal" : rf > rg ? "f" : "g";
      return onlyRight(p, (c) => c === want);
    }
    // Measurements in a real situation, drawn as a table.
    const t = tablesIn(p.prompt)[0];
    if (!t || t.length !== 2 || !/average rate of change/.test(p.prompt)) return "unread";
    const [xs, ys] = [t[0].cells.map(Number), t[1].cells.map(Number)];
    if (xs.some((v) => !Number.isFinite(v)) || ys.some((v) => !Number.isFinite(v))) return "unread";
    const pts = [...p.prompt.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((q) => [+q[1], +q[2]]);
    const ends = [[xs[0], ys[0]], [xs[xs.length - 1], ys[ys.length - 1]]];
    if (pts.length !== 2 || pts.some((q, k) => q[0] !== ends[k][0] || q[1] !== ends[k][1])) return "the points in the question do not match the table ends";
    if (xs.length === 3 && !/from the first point/.test(p.prompt)) return "unread";
    if (xs.length === 2 && !/ ÷ change in/.test(p.prompt)) return "unread";
    return onlyRight(p, (c) => close(val(c), rateOf(xs, ys)));
  },
};
