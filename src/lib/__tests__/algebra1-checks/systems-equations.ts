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

/** Algebra 1, unit systems-equations: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "graphing-systems": (p) => {
    let n;
    if ((n = p.prompt.match(/^Candle A is (\d+) cm tall and burns down (\d+) cm an hour\. Candle B is (\d+) cm tall and burns down (\d+) cm an hour\. After how many hours are they the same height\?$/))) {
      const [h1, r1, h2, r2] = n.slice(1, 5).map(Number);
      const t = (h1 - h2) / (r1 - r2);
      if (h1 - r1 * t <= 0) return "the candles are gone before they match";
      return expectAnswer(p, t);
    }
    if ((n = p.prompt.match(/^How many solutions does the system (y = .*) and (.* = -?\d+) have\?$/))) {
      const [a, b] = [lineOf(n[1])!, lineOf(n[2])];
      const want = !b ? "One" : sameLine(a, b) ? "Infinitely many" : close(a.m, b.m) ? "None" : "One";
      return onlyRight(p, (c) => c === want);
    }
    const m = p.prompt.match(/^Where do (y = .*) and (y = .*) intersect\?$/);
    if (!m) return "unread";
    const [a, b] = [lineOf(m[1])!, lineOf(m[2])!];
    const x = (b.b - a.b) / (a.m - b.m);
    const y = a.m * x + a.b;
    return onlyRight(p, (c) => {
      const q = point(c);
      return !!q && close(q.x, x) && close(q.y, y);
    });
  },
  substitution: (p) => {
    const m = p.prompt.match(/^(\w+) is (\d+) times as old as (\w+)\. In (\d+) years, their ages will add up to (\d+)\. How old is \1 now\?$/);
    if (m) {
      const [k, later, sum] = [+m[2], +m[4], +m[5]];
      const young = (sum - 2 * later) / (k + 1);
      return Number.isInteger(young) ? expectAnswer(p, k * young) : "the ages do not come out whole";
    }
    return systemCheck(p);
  },
  elimination: (p) => {
    if (p.type === "step-order") {
      const m = p.prompt.match(/x \+ y = (-?\d+) and x − y = (-?\d+)/);
      if (!m) return "unread";
      const x = (+m[1] + +m[2]) / 2;
      const y = +m[1] - x;
      const ok = p.steps[0] === `Add the equations: 2x = ${2 * x}` && p.steps[1] === `Solve: x = ${x}` && p.steps[3] === `Solve for y: y = ${y}`;
      return ok && JSON.stringify(p.correctOrder) === "[0,1,2,3]" ? null : "step-order steps do not solve the system";
    }
    const m = p.prompt.match(/^(\d+) pens and (\d+) notebooks cost \$(\d+)\. (\d+) pens? and \2 notebooks cost \$(\d+)\. How many dollars does one (notebook|pen) cost\?$/);
    if (m) {
      const [p1, n, t1, p2, t2] = m.slice(1, 6).map(Number);
      const pen = (t1 - t2) / (p1 - p2);
      const book = (t1 - p1 * pen) / n;
      return expectAnswer(p, m[6] === "pen" ? pen : book);
    }
    return systemCheck(p);
  },
  "systems-word-problems": (p) => {
    let m;
    if ((m = p.prompt.match(/^A coffee shop mixes beans that cost \$(\d+) a pound with beans that cost \$(\d+) a pound\. It makes (\d+) pounds of a blend worth \$([\d.]+) a pound\. How many pounds of the \$\1 beans go in\?$/))) {
      const [cheap, dear, pounds, price] = m.slice(1, 5).map(Number);
      const a = (pounds * (dear - price)) / (dear - cheap);
      return Number.isInteger(Math.round(a * 1e6) / 1e6) ? expectAnswer(p, a) : "the pounds do not come out whole";
    }
    if ((m = p.prompt.match(/^A boat travels (\d+) miles downstream in (\d+) hours? and the same \1 miles back upstream in (\d+) hours\. What is the speed of the (current|boat in still water), in miles per hour\?$/))) {
      const [d, t1, t2] = m.slice(1, 4).map(Number);
      const [down, up] = [d / t1, d / t2];
      return expectAnswer(p, m[4] === "current" ? (down - up) / 2 : (down + up) / 2);
    }
    if ((m = p.prompt.match(/^Tickets cost \$(\d+) \(adult\) and \$(\d+) \(child\)\. (\d+) tickets sold for \$(\d+)\. How many adult/))) {
      const [a, c, n, total] = m.slice(1, 5).map(Number);
      const adults = (total - c * n) / (a - c);
      if (adults % 1 || adults < 0 || adults > n) return "no whole answer";
      return expectAnswer(p, adults);
    }
    if ((m = p.prompt.match(/^A player made (\d+) baskets, all 2-pointers and 3-pointers, for (\d+) points\. How many 3-pointers\?$/))) {
      const [n, pts] = [+m[1], +m[2]];
      const threes = pts - 2 * n;
      if (threes < 0 || threes > n) return "no whole answer";
      return expectAnswer(p, threes);
    }
    if ((m = p.prompt.match(/^You have (\d+) coins, all quarters and dimes, worth \$([\d.]+)\. How many quarters\?$/))) {
      const [n, cents] = [+m[1], Math.round(+m[2] * 100)];
      const q = (cents - 10 * n) / 15;
      if (q % 1 || q < 0 || q > n) return "no whole answer";
      return expectAnswer(p, q);
    }
    return "unread";
  },
};
