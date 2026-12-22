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
    if ((n = p.prompt.match(/^(.+?) charges (y = .*?) dollars for x ([a-z]+)\. (.+?) charges (y = .*?) dollars for x \3\. (After how many \3 do they cost the same\?|Where do the two lines cross\? Give the point \(\3, dollars\)\.)$/))) {
      const l1 = lineOf(n[2]);
      const l2 = lineOf(n[5]);
      if (!l1 || !l2 || l1.m === l2.m) return "cannot read two crossing plans";
      const x = (l2.b - l1.b) / (l1.m - l2.m);
      const y = l1.m * x + l1.b;
      if (x <= 0 || y <= 0) return "the plans never match for a positive time";
      if (n[6].startsWith("After")) return expectAnswer(p, x);
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && close(q.x, x) && close(q.y, y);
      });
    }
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
    const t = p.prompt.match(/^[A-Za-z -]+ \(x\) cost \$(\d+) each and ([a-z ]+) \(y\) cost \$(\d+) each\. There were (\d+) times as many \2 as ([a-z -]+), so y = (\d+)x\. Sales were \$(\d+): (\d+)x \+ (\d+)y = \7\. How many ([a-z -]+) were sold\?$/i);
    if (t) {
      const [pa, pb, k, k2, total, ca, cb] = [+t[1], +t[3], +t[4], +t[6], +t[7], +t[8], +t[9]];
      if (k !== k2 || ca !== pa || cb !== pb) return "the equations do not match the story";
      const x = total / (pa + pb * k);
      if (!Number.isInteger(x)) return "the counts do not come out whole";
      return expectAnswer(p, t[10] === t[5] ? x : k * x);
    }
    const m = p.prompt.match(/^(\w+) is (\d+) times as old as (\w+)\. In (\d+) years, their ages will add up to (\d+)\. How old is \1 now\?$/);
    if (m) {
      const [k, later, sum] = [+m[2], +m[4], +m[5]];
      const young = (sum - 2 * later) / (k + 1);
      return Number.isInteger(young) ? expectAnswer(p, k * young) : "the ages do not come out whole";
    }
    return systemCheck(p);
  },
  elimination: (p) => {
    const e = p.prompt.match(/^(\d+) ([a-z ]+) \(x\) and (\d+) ([a-z ]+) \(y\) cost \$(\d+), so (\d+)x \+ (\d+)y = \5\. (\d+) \2 and (\d+) \4 cost \$(\d+), so (\d+)x \+ (\d+)y = \10\. How many dollars does one ([a-z ]+) cost\?$/);
    if (e) {
      const [a1, b1, t1, ca1, cb1, a2, b2, t2, ca2, cb2] = [+e[1], +e[3], +e[5], +e[6], +e[7], +e[8], +e[9], +e[10], +e[11], +e[12]];
      if (a1 !== ca1 || b1 !== cb1 || a2 !== ca2 || b2 !== cb2) return "the equations do not match the receipts";
      const det = a1 * b2 - a2 * b1;
      if (det === 0) return "the two orders do not pin down the prices";
      const x = (t1 * b2 - t2 * b1) / det;
      const y = (a1 * t2 - a2 * t1) / det;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x <= 0 || y <= 0) return "the prices do not come out whole";
      const word = e[13];
      const singular = (s: string) => ({ "slices of pizza": "slice of pizza", sandwiches: "sandwich", juices: "juice", sodas: "soda", "movie tickets": "movie ticket", popcorns: "popcorn", notebooks: "notebook", pens: "pen" })[s];
      // The level a card claims, from its counts alone: 1 when an item already matches, 2 when one count divides its partner.
      const divides = (a: number, b: number) => a % b === 0 || b % a === 0;
      const level = a1 === a2 || b1 === b2 ? 1 : divides(a1, a2) || divides(b1, b2) ? 2 : 3;
      if (p.level !== undefined && p.level !== level) return `it says level ${p.level}, and the counts make it level ${level}`;
      return expectAnswer(p, word === singular(e[2]) ? x : word === singular(e[4]) ? y : NaN);
    }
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
