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
    // A scene: the equation sits between "y = " and the unit that follows it.
    if ((m = p.prompt.match(/^.*? y = (.+?) (?:dollars|meters|feet) .*?The vertex is the (lowest|highest) point of the curve\. (.*)$/))) {
      const [a, b, c] = quadCoeffs(m[1]);
      if (m[2] === "lowest" ? a <= 0 : a >= 0) return "the vertex is not the extreme the scene says";
      const h = -b / (2 * a);
      const k = a * h * h + b * h + c;
      if (c < 0 || h <= 0) return "a scene needs a start and a position that are not negative";
      const ask = m[3].match(/\(That is the (x|y)-coordinate of the vertex\.\)$/);
      if (ask) return expectAnswer(p, ask[1] === "x" ? h : k);
      if (m[3] === "Which point (x, y) is the vertex?") {
        return onlyRight(p, (ch) => {
          const q = point(ch);
          return !!q && close(q.x, h) && close(q.y, k);
        });
      }
      return "unread";
    }
    if ((m = p.prompt.match(/^A bridge arch is y = (.*) meters high at x meters from a post on the left shore\. It meets the water where y = 0 \(the x-intercepts\)\. How far from the post is its (right|left) end\?$/))) {
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(evaluate(m[1], { x }), 0)) roots.push(x);
      if (roots.length !== 2 || Math.min(...roots) <= 0) return `${roots.length} whole x-intercepts, or one is not on the shore side`;
      return expectAnswer(p, m[2] === "right" ? Math.max(...roots) : Math.min(...roots));
    }
    if ((m = p.prompt.match(/^A ball's height is h = (.*) feet after t seconds\. What is its greatest height, in feet\?$/))) {
      const [a, b, c] = quadCoeffs(m[1].replace(/t/g, "x"));
      const t = -b / (2 * a);
      return expectAnswer(p, a * t * t + b * t + c);
    }
    if ((m = p.prompt.match(/^A parabola is a U-shaped curve\. Does y = (.*) open up \(like a bowl\) or down \(like a hill\)\?$/))) {
      const [a] = quadCoeffs(m[1]);
      return onlyRight(p, (c) => c === (a > 0 ? "Up" : "Down"));
    }
    if ((m = p.prompt.match(/^The axis of symmetry of y = (.*) is the line x = k\. \(It splits the parabola into two mirror halves\.\) What is k\?$/))) {
      const [a, b] = quadCoeffs(m[1]);
      return expectAnswer(p, -b / (2 * a));
    }
    return "unread";
  },
  "solving-by-factoring": (p0) => {
    let m;
    const p = { ...p0, prompt: p0.prompt.replace(/ \(A root is a value of x that makes the equation true\.\)$/, "").replace("One root (a value of x that makes it true) is a fraction", "One root is a fraction") };
    if ((m = p.prompt.match(/^A ball is thrown up from a balcony\. Its height is h = (.*) feet after t seconds\. It lands when h = 0\. After how many seconds does it land\?$/))) {
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(evaluate(m[1].replace(/t/g, "x"), { x }), 0)) roots.push(x);
      const pos = roots.filter((x) => x > 0);
      if (roots.length !== 2 || pos.length !== 1) return `${roots.length} whole roots, ${pos.length} positive`;
      return expectAnswer(p, pos[0]);
    }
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
    if ((n = p.prompt.match(/^.*? y = (.+?) (?:dollars|meters|feet) .*? \(Complete the square to find it\.\)$/))) {
      const [a, b, c] = quadCoeffs(n[1]);
      const h = -b / (2 * a);
      if (a !== 1 || h <= 0) return "the lowest point must be at a positive x";
      return expectAnswer(p, a * h * h + b * h + c);
    }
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
    if ((n = p.prompt.match(/^Which is (.*) written in vertex form\? \(Vertex form is \(x − h\)² \+ k\.\)$/))) {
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
    if ((n = p.prompt.match(/^A toy rocket's height is h = (.*) feet after t seconds\. At how many different times is it exactly (\d+) feet high\?$/))) {
      const [a, b, c] = quadCoeffs(n[1].replace(/t/g, "x"));
      const d = b * b - 4 * a * (c - +n[2]);
      return onlyRight(p, (ch) => ch === (d > 0 ? "2" : d === 0 ? "1" : "0"));
    }
    if ((n = p.prompt.match(/^A toy rocket's height is h = (.*) feet after t seconds\. After how many seconds is it (first )?(\d+) feet high(?: again)?, on the way (up|down)\? \(round to the hundredths place\)$/))) {
      const [a, b, c] = quadCoeffs(n[1].replace(/t/g, "x"));
      if (!!n[2] !== (n[4] === "up")) return "the wording and the direction disagree";
      const c2 = c - +n[3];
      const d = Math.sqrt(b * b - 4 * a * c2);
      const roots = [(-b + d) / (2 * a), (-b - d) / (2 * a)];
      return expectAnswer(p, n[4] === "down" ? Math.max(...roots) : Math.min(...roots));
    }
    if ((n = p.prompt.match(/^A bridge arch is y = (.*) meters high at x meters from a post on the left shore\. The arch meets the water where y = 0\. Use the quadratic formula to find how far from the post its (right|left) end is\.$/))) {
      const roots: number[] = [];
      for (let x = -60; x <= 60; x++) if (close(evaluate(n[1], { x }), 0)) roots.push(x);
      if (roots.length !== 2 || Math.min(...roots) <= 0) return `${roots.length} whole x-intercepts, or one is not on the shore side`;
      return expectAnswer(p, n[2] === "right" ? Math.max(...roots) : Math.min(...roots));
    }
    if ((n = p.prompt.match(/^What is the discriminant of (.*) = 0\? \(That is b² − 4ac, the part under the square root in the quadratic formula\.\)$/))) {
      const [a, b, c] = quadCoeffs(n[1]);
      return expectAnswer(p, b * b - 4 * a * c);
    }
    if ((n = p.prompt.match(/^A ball is thrown upward from (\d+) feet with a speed of (\d+) feet per second, so its height is h = (.*)\. After how many seconds does it hit the ground\? \(round to the hundredths place\)$/))) {
      const [a, b, c] = quadCoeffs(n[3].replace(/t/g, "x"));
      if (c !== +n[1] || b !== +n[2]) return "the equation does not match the story";
      const d = Math.sqrt(b * b - 4 * a * c);
      return expectAnswer(p, Math.max((-b + d) / (2 * a), (-b - d) / (2 * a)));
    }
    if ((n = p.prompt.match(/^Solve (.*) = 0 with the quadratic formula\. What is the (larger|smaller) root\? \(round to the hundredths place\)$/))) {
      const [a, b, c] = quadCoeffs(n[1]);
      const d = Math.sqrt(b * b - 4 * a * c);
      const roots = [(-b + d) / (2 * a), (-b - d) / (2 * a)];
      return expectAnswer(p, n[2] === "larger" ? Math.max(...roots) : Math.min(...roots));
    }
    return "unread";
  },
};
