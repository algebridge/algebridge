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

/** Algebra 1, unit functions: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "function-notation": (p) => {
    let n;
    if ((n = p.prompt.match(/^If h\(x\) = (.*), find h\((-?\d+)\)\.$/))) return expectAnswer(p, evaluate(n[1], { x: +n[2] }));
    if ((n = p.prompt.match(/^If f\(x\) = (.*), find f\((-?\d+)\) \+ f\((-?\d+)\)\.$/))) return expectAnswer(p, evaluate(n[1], { x: +n[2] }) + evaluate(n[1], { x: +n[3] }));
    if ((n = p.prompt.match(/^If f\(x\) = (.*), for what value of x is f\(x\) = (-?\d+)\?$/))) return expectAnswer(p, solveLinear(n[1], n[2]));
    if ((n = p.prompt.match(/^Concert tickets cost \$(\d+) each, plus a \$(\d+) fee for the whole order, so C\(n\) = \1n \+ \2\. For how many tickets is C\(n\) = (\d+)\?$/))) {
      const tickets = (+n[3] - +n[2]) / +n[1];
      return Number.isInteger(tickets) ? expectAnswer(p, tickets) : "no whole number of tickets";
    }
    const m = p.prompt.match(/^If ([fg])\(x\) = (.*), find [fg]\((-?\d+)\)\.$/);
    if (!m) return "unread";
    return expectAnswer(p, evaluate(m[2], { x: +m[3] }));
  },
  "domain-range": (p) => {
    let m;
    if ((m = p.prompt.match(/^f\(x\) = (.*) for (-?\d+) ≤ x ≤ (-?\d+)\. What is the range\?$/))) {
      const [e, lo, hi] = [m[1], +m[2], +m[3]];
      const ys = [evaluate(e, { x: lo }), evaluate(e, { x: hi })];
      return onlyRight(p, (c) => c === `${Math.min(...ys)} ≤ y ≤ ${Math.max(...ys)}`);
    }
    if ((m = p.prompt.match(/^f\(x\) = (.*) has the domain \{-2, -1, 0, 1, 2\}\. What is its range\?$/))) {
      const e = m[1];
      const want = Array.from(new Set([-2, -1, 0, 1, 2].map((x) => evaluate(e, { x })))).sort((a, b) => a - b);
      return onlyRight(p, (c) => c === `{${want.join(", ")}}`);
    }
    if ((m = p.prompt.match(/^A phone's battery starts at 100% and drops (\d+)% each hour, so B\(t\) = 100 − \1t\. The model makes sense until the battery is empty\. What is the greatest t in its domain, in hours\?( Write it as a decimal\.)?$/))) {
      const t = 100 / +m[1];
      if (!Number.isInteger(t) && !m[2]) return "a decimal answer with no instruction";
      return expectAnswer(p, t);
    }
    if ((m = p.prompt.match(/^What is the domain of f\(x\) = 1\/\(x (−|\+) (\d+)\)\?$/))) {
      const bad = m[1] === "−" ? +m[2] : -m[2];
      return onlyRight(p, (c) => c === `All real numbers except ${bad}`);
    }
    if ((m = p.prompt.match(/^What is the domain of f\(x\) = √\(x − (\d+)\)\?$/))) return onlyRight(p, (c) => c === `x ≥ ${m[1]}`);
    if ((m = p.prompt.match(/^What is the domain of f\(x\) = 1\/\(\(x − (\d+)\)\(x − (\d+)\)\)\?$/))) return onlyRight(p, (c) => c === `All real numbers except ${m[1]} and ${m[2]}`);
    return "unread";
  },
  "function-graphs": (p) => {
    let n;
    if ((n = p.prompt.match(/^f\(x\) = (.*)\. What is the average rate of change of f from x = (-?\d+) to x = (-?\d+)\?$/))) {
      const [e, a, b] = [n[1], +n[2], +n[3]];
      return expectAnswer(p, (evaluate(e, { x: b }) - evaluate(e, { x: a })) / (b - a));
    }
    if ((n = p.prompt.match(/^A ball's height is h\(t\) = (.*) feet after t seconds\. What is its average rate of change from t = (\d+) to t = (\d+), in feet per second\?$/))) {
      const [e, a, b] = [n[1], +n[2], +n[3]];
      return expectAnswer(p, (evaluate(e, { t: b }) - evaluate(e, { t: a })) / (b - a));
    }
    if ((n = p.prompt.match(/^Which function has the greater average rate of change from x = (-?\d+) to x = (-?\d+): f\(x\) = (.*) or g\(x\) = x²\?$/))) {
      const [a, b, e] = [+n[1], +n[2], n[3]];
      const rf = (evaluate(e, { x: b }) - evaluate(e, { x: a })) / (b - a);
      const rg = (b * b - a * a) / (b - a);
      const want = close(rf, rg) ? "They are equal" : rf > rg ? "f" : "g";
      return onlyRight(p, (c) => c === want);
    }
    const m = p.prompt.match(/passes through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\. What is its average rate of change/);
    if (!m) return "unread";
    const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
    return onlyRight(p, (c) => close(val(c), (y2 - y1) / (x2 - x1)));
  },
};
