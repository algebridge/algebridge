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

/** Algebra 1, unit quadratic-functions: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "graphing-parabolas": (p) => {
    let m;
    if ((m = p.prompt.match(/^What is the vertex of y = (.*)\?$/))) {
      const [a, b, c] = quadCoeffs(m[1]);
      const h = -b / (2 * a);
      return onlyRight(p, (ch) => {
        const q = point(ch);
        return !!q && close(q.x, h) && close(q.y, a * h * h + b * h + c);
      });
    }
    if ((m = p.prompt.match(/^The parabola y = (.*) crosses the x-axis twice\. What is the (larger|smaller) x-intercept\?$/))) {
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(evaluate(m[1], { x }), 0)) roots.push(x);
      if (roots.length !== 2) return `${roots.length} whole x-intercepts`;
      return expectAnswer(p, m[2] === "larger" ? Math.max(...roots) : Math.min(...roots));
    }
    if ((m = p.prompt.match(/^A ball's height is h = (.*) feet after t seconds\. What is its greatest height, in feet\?$/))) {
      const [a, b, c] = quadCoeffs(m[1].replace(/t/g, "x"));
      const t = -b / (2 * a);
      return expectAnswer(p, a * t * t + b * t + c);
    }
    if ((m = p.prompt.match(/^Does y = (.*) open up or down\?$/))) {
      const [a] = quadCoeffs(m[1]);
      return onlyRight(p, (c) => c === (a > 0 ? "Up" : "Down"));
    }
    if ((m = p.prompt.match(/^What is the (x|y)-coordinate of the vertex of y = (.*)\?$/))) {
      const [a, b, c] = quadCoeffs(m[2]);
      const h = -b / (2 * a);
      return expectAnswer(p, m[1] === "x" ? h : a * h * h + b * h + c);
    }
    if ((m = p.prompt.match(/^The axis of symmetry of y = (.*) is the line x = k\. What is k\?$/))) {
      const [a, b] = quadCoeffs(m[1]);
      return expectAnswer(p, -b / (2 * a));
    }
    return "unread";
  },
  "solving-by-factoring": (p) => {
    let m;
    if ((m = p.prompt.match(/^Solve (.*) = (-?\d+x?)\. What is the (positive|nonzero) root\?$/))) {
      const [l, r] = [m[1], m[2]];
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(evaluate(l, { x }), evaluate(r, { x }))) roots.push(x);
      const want = m[3] === "positive" ? roots.filter((x) => x > 0) : roots.filter((x) => x !== 0);
      if (want.length !== 1) return `${want.length} ${m[3]} roots`;
      return expectAnswer(p, want[0]);
    }
    if ((m = p.prompt.match(/^Solve (.*) = 0\. One root is a fraction\. What is that root\? Give it as a fraction\.$/))) {
      const [a, b, c] = quadCoeffs(m[1]);
      const d = Math.sqrt(b * b - 4 * a * c);
      const roots = [(-b + d) / (2 * a), (-b - d) / (2 * a)];
      const fracs = roots.filter((x) => !close(x, Math.round(x)));
      if (fracs.length !== 1) return `${fracs.length} fraction roots`;
      return expectAnswer(p, fracs[0]);
    }
    if ((m = p.prompt.match(/^A rectangle's length is (\d+) meters more than its width\. Its area is (\d+) square meters\. What is its width, in meters\?$/))) {
      const [d, area] = [+m[1], +m[2]];
      const w = (-d + Math.sqrt(d * d + 4 * area)) / 2;
      return Number.isInteger(w) ? expectAnswer(p, w) : "the width is not whole";
    }
    return rootCheck(p);
  },
  "completing-square": (p) => {
    let n;
    if ((n = p.prompt.match(/^Solve (.*) = 0 by completing the square\. What is the (larger|smaller) root\?$/))) {
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(evaluate(n[1], { x }), 0)) roots.push(x);
      if (roots.length !== 2) return `${roots.length} whole roots`;
      return expectAnswer(p, n[2] === "larger" ? Math.max(...roots) : Math.min(...roots));
    }
    if ((n = p.prompt.match(/^Write (.*) in the form \(x − h\)² \+ k\. What is k\?$/)) || (n = p.prompt.match(/^What is the minimum value of y = (.*)\?$/))) {
      const [a, b, c] = quadCoeffs(n[1]);
      if (a <= 0) return "no minimum";
      const h = -b / (2 * a);
      return expectAnswer(p, a * h * h + b * h + c);
    }
    if ((n = p.prompt.match(/^Which is (.*) written in vertex form\?$/))) {
      const target = n[1];
      return onlyRight(p, (c) => /^\(x [+−] \d+\)²( [+−] \d+)?$/.test(c) && samePoly(c, target));
    }
    const m = p.prompt.match(/^Complete the square: x² (\+|−) (\d+)x \+ ___ = \(x (\+|−) (\d+)\)²$/);
    if (!m) return "unread";
    if (+m[4] * 2 !== +m[2] || m[1] !== m[3]) return "the square shown does not match";
    return onlyRight(p, (c) => close(val(c), (+m[2] / 2) ** 2));
  },
  "quadratic-formula": (p) => {
    let n;
    if ((n = p.prompt.match(/^Solve (.*) = 0 with the quadratic formula\. What is the (larger|smaller) root\? \(round to the hundredths place\)$/))) {
      const [a, b, c] = quadCoeffs(n[1]);
      const d = Math.sqrt(b * b - 4 * a * c);
      const roots = [(-b + d) / (2 * a), (-b - d) / (2 * a)];
      return expectAnswer(p, n[2] === "larger" ? Math.max(...roots) : Math.min(...roots));
    }
    if ((n = p.prompt.match(/^What is the discriminant of (.*) = 0\?$/))) {
      const [a, b, c] = quadCoeffs(n[1]);
      return expectAnswer(p, b * b - 4 * a * c);
    }
    if ((n = p.prompt.match(/^A ball is thrown upward from (\d+) feet with a speed of (\d+) feet per second, so its height is h = (.*)\. After how many seconds does it hit the ground\? \(round to the hundredths place\)$/))) {
      const [a, b, c] = quadCoeffs(n[3].replace(/t/g, "x"));
      if (c !== +n[1] || b !== +n[2]) return "the equation does not match the story";
      const d = Math.sqrt(b * b - 4 * a * c);
      return expectAnswer(p, Math.max((-b + d) / (2 * a), (-b - d) / (2 * a)));
    }
    const m = p.prompt.match(/^For (.*) = 0, how many real solutions\?$/);
    if (m) {
      const [a, b, c] = quadCoeffs(m[1]);
      const d = b * b - 4 * a * c;
      return onlyRight(p, (ch) => ch === (d > 0 ? "2" : d === 0 ? "1" : "0"));
    }
    return rootCheck(p);
  },
};
