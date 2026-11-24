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

/** Algebra 1, unit forms-linear-equations: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "slope-intercept": (p) => {
    let m;
    if ((m = p.prompt.match(/^.*?\. Its graph \(x = [a-z]+, y = [^)]+\) has slope (-?\d+) \([^)]+\) and (y-intercept (-?\d+) \([^)]+\)\. Which equation is it\?|passes through \((-?\d+), (-?\d+)\)\. What is the y-intercept \([^)]+\)\?)$/))) {
      if (m[3] !== undefined) {
        const target = { m: +m[1], b: +m[3] };
        return onlyRight(p, (c) => sameLine(lineOf(c), target));
      }
      return expectAnswer(p, +m[5] - +m[1] * +m[4]);
    }
    if ((m = p.prompt.match(/^.*?\. The points \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\) are on its graph \(x = [a-z]+, y = [^)]+\)\. Which equation is it\?$/))) {
      const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
      const slope = (y2 - y1) / (x2 - x1);
      return onlyRight(p, (c) => sameLine(lineOf(c), { m: slope, b: y1 - slope * x1 }));
    }
    if ((m = p.prompt.match(/^A line has slope (-?\d+) and passes through \((-?\d+), (-?\d+)\)\. What is its y-intercept\?$/))) return expectAnswer(p, +m[3] - +m[1] * +m[2]);
    if ((m = p.prompt.match(/^A line passes through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\. Which equation is it\?$/))) {
      const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
      const slope = (y2 - y1) / (x2 - x1);
      return onlyRight(p, (c) => sameLine(lineOf(c), { m: slope, b: y1 - slope * x1 }));
    }
    if ((m = p.prompt.match(/^Rewrite (.* = -?\d+) in slope-intercept form\. What is the slope\? Give it as a whole number or a fraction\.$/))) return expectAnswer(p, lineOf(m[1])!.m);
    if ((m = p.prompt.match(/^A pool holds ([\d,]+) gallons of water and drains (\d+) gallons each minute\. Which equation gives g, the gallons left after t minutes\?$/))) {
      const [start, rate] = [+m[1].replace(/,/g, ""), +m[2]];
      return onlyRight(p, (c) => {
        const f = c.match(/^g = (.*)$/);
        return !!f && [0, 1, 5].every((t) => close(evaluate(f[1], { t }), start - rate * t));
      });
    }
    if ((m = p.prompt.match(/^A ride-share charges a flat fee plus a price per mile\. A (\d+)-mile ride costs \$(\d+), and a (\d+)-mile ride costs \$(\d+)\. What is the flat fee, in dollars\?$/))) {
      const [d1, c1, d2, c2] = m.slice(1, 5).map(Number);
      const per = (c2 - c1) / (d2 - d1);
      return expectAnswer(p, c1 - per * d1);
    }
    if ((m = p.prompt.match(/^Which line has the same y-intercept as (y = .*) and passes through \((-?\d+), (-?\d+)\)\?$/))) {
      const b = lineOf(m[1])!.b;
      const slope = (+m[3] - b) / +m[2];
      return onlyRight(p, (c) => sameLine(lineOf(c), { m: slope, b }));
    }
    if ((m = p.prompt.match(/^Which equation has slope (-?\d+) and y-intercept (-?\d+)\?$/))) {
      const target = { m: +m[1], b: +m[2] };
      return onlyRight(p, (c) => sameLine(lineOf(c), target));
    }
    if ((m = p.prompt.match(/^In (y = .*), what is the (slope|y-intercept)\?$/))) {
      const line = lineOf(m[1])!;
      return expectAnswer(p, m[2] === "slope" ? line.m : line.b);
    }
    return "unread";
  },
  "point-slope": (p) => {
    let n;
    const HEAD = String.raw`^.*?\. Its graph \(x = [a-z]+, y = [^)]+\)`;
    if ((n = p.prompt.match(new RegExp(`${HEAD} has slope (-?\\d+) \\([^)]+\\) and passes through \\((-?\\d+), (-?\\d+)\\)\\. (Which equation is it, in point-slope form\\?|After how many [a-z]+ does it reach 0\\? \\(That is the x-intercept\\.\\))$`)))) {
      const [s, x1, y1] = [+n[1], +n[2], +n[3]];
      if (n[4].startsWith("After")) return expectAnswer(p, x1 - y1 / s);
      return onlyRight(p, (c) => sameLine(lineOf(c), { m: s, b: y1 - s * x1 }));
    }
    if ((n = p.prompt.match(new RegExp(`${HEAD} is (.*)\\. What is y, the [^,]+, when x = (-?\\d+)\\?$`)))) {
      const line = lineOf(n[1]);
      if (!line) return "cannot read the equation";
      return expectAnswer(p, line.m * +n[2] + line.b);
    }
    if ((n = p.prompt.match(/^Which equation is the line through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\), in point-slope form with the first point\?$/))) {
      const [x1, y1, x2, y2] = n.slice(1, 5).map(Number);
      const slope = (y2 - y1) / (x2 - x1);
      return onlyRight(p, (c) => sameLine(lineOf(c), { m: slope, b: y1 - slope * x1 }));
    }
    if ((n = p.prompt.match(/^A line is written (.*)\. What is its y-intercept\?$/))) return expectAnswer(p, lineOf(n[1])!.b);
    if ((n = p.prompt.match(/^A line is written (.*)\. What is y when x = (-?\d+)\?$/))) {
      const line = lineOf(n[1])!;
      return expectAnswer(p, line.m * +n[2] + line.b);
    }
    if ((n = p.prompt.match(/^A line passes through \((-?\d+), (-?\d+)\) with slope (-?\d+)\. Where does it cross the x-axis\? Type the x-value\.$/))) return expectAnswer(p, +n[1] - +n[2] / +n[3]);
    const m = p.prompt.match(/^Which equation is the line through \((-?\d+), (-?\d+)\) with slope (-?\d+), written in point-slope form\?$/);
    if (!m) return "unread";
    const [x1, y1, s] = [+m[1], +m[2], +m[3]];
    const target = { m: s, b: y1 - s * x1 };
    return onlyRight(p, (c) => sameLine(lineOf(c), target));
  },
  "standard-form": (p) => {
    let n;
    if ((n = p.prompt.match(/^[A-Za-z-]+ \(x\) cost \$(\d+) each and [A-Za-z-]+ \(y\) cost \$(\d+) each\. Spending exactly \$(\d+) gives (\d+)x \+ (\d+)y = (\d+)\. What is this line's slope \(the change in [A-Za-z-]+ for each extra [A-Za-z-]+\)\? Give it as a whole number or a fraction\.$/))) {
      if (n[4] !== n[1] || n[5] !== n[2] || n[6] !== n[3]) return "the equation does not match the prices";
      return expectAnswer(p, -(+n[1]) / +n[2]);
    }
    if ((n = p.prompt.match(/^What is the slope of the line (.* = -?\d+)\? Give it as a whole number or a fraction\.$/))) return expectAnswer(p, lineOf(n[1])!.m);
    if ((n = p.prompt.match(/^Adult tickets cost \$(\d+) and student tickets cost \$(\d+)\. Ticket sales came to \$(\d+), so (\d+)a \+ (\d+)s = \3\. If (\d+) adult tickets were sold, how many student tickets were sold\?$/))) {
      if (n[4] !== n[1] || n[5] !== n[2]) return "the equation does not match the prices";
      const s = (+n[3] - +n[1] * +n[6]) / +n[2];
      return Number.isInteger(s) && s >= 0 ? expectAnswer(p, s) : "no whole number of student tickets";
    }
    if ((n = p.prompt.match(/^Write (y = .*) in standard form, Ax \+ By = C, with whole numbers and A positive\.$/))) {
      const target = lineOf(n[1]);
      return onlyRight(p, (c) => /^\d*x [+−] \d*y = -?\d+$/.test(c) && sameLine(lineOf(c), target));
    }
    if ((n = p.prompt.match(/^The point \((-?\d+), k\) is on the line (.*) = (-?\d+)\. What is k\?$/))) {
      const left = n[2].replace(/x/g, `(${n[1]})`).replace(/y/g, "x");
      return expectAnswer(p, solveLinear(left, n[3]));
    }
    const m = p.prompt.match(/^Convert (.* = -?\d+) to slope-intercept form\.$/);
    if (!m) return "unread";
    const target = lineOf(m[1]);
    return onlyRight(p, (c) => sameLine(lineOf(c), target));
  },
  "parallel-perpendicular": (p) => {
    // The map stories ask the same questions about the same lines; read them as those questions.
    p = {
      ...p,
      prompt: p.prompt
        .replace(/^On a city map, Pine Road is the line (.* = -?\d+)\. A new street runs parallel to it through the fire station at \((-?\d+), (-?\d+)\)\. Which equation is the new street\?$/, "Which line is parallel to $1 and passes through ($2, $3)?")
        .replace(/^On a city map, Oak Avenue is the line (y = .*)\. A new street crosses it at a right angle through the school at \((-?\d+), (-?\d+)\)\. Where does the new street cross the y-axis\? Type the y-value\.$/, "A line passes through ($2, $3) and is perpendicular to $1. What is its y-intercept?")
        .replace(/^Two bike paths on a map are the lines (y = .*) and (.* = -?\d+)\. Are the paths parallel, perpendicular, or neither\?$/, "Are the lines $1 and $2 parallel, perpendicular, or neither?"),
    };
    let m;
    if ((m = p.prompt.match(/^Which line is parallel to (.* = -?\d+) and passes through \((-?\d+), (-?\d+)\)\?$/))) {
      const slope = lineOf(m[1])!.m;
      return onlyRight(p, (c) => sameLine(lineOf(c), { m: slope, b: +m[3] - slope * +m[2] }));
    }
    if ((m = p.prompt.match(/^A line passes through \((-?\d+), (-?\d+)\) and is perpendicular to (y = .*)\. What is its y-intercept\?$/))) {
      const slope = -1 / lineOf(m[3])!.m;
      return expectAnswer(p, +m[2] - slope * +m[1]);
    }
    if ((m = p.prompt.match(/^Are the lines (y = .*) and (.* = -?\d+) parallel, perpendicular, or neither\?$/))) {
      const [a, b] = [lineOf(m[1])!, lineOf(m[2])!];
      const want = sameLine(a, b) ? "The same line" : close(a.m, b.m) ? "Parallel" : close(a.m * b.m, -1) ? "Perpendicular" : "Neither";
      return onlyRight(p, (c) => c === want);
    }
    if ((m = p.prompt.match(/^For what value of k is the line y = kx.* perpendicular to (y = .*)\? Give it as a whole number or a fraction\.$/))) return expectAnswer(p, -1 / lineOf(m[1])!.m);
    if ((m = p.prompt.match(/^Line A has slope (-?[\d/]+)\. What is the slope of a line perpendicular/))) return expectAnswer(p, -1 / val(m[1]));
    if ((m = p.prompt.match(/^Which line is parallel to (y = .*)\?$/))) {
      const given = lineOf(m[1])!;
      return onlyRight(p, (c) => {
        const l = lineOf(c.replace(/\((-?\d+)\/(\d+)\)x/, "($1/$2)x"));
        return !!l && close(l.m, given.m) && !close(l.b, given.b);
      });
    }
    if ((m = p.prompt.match(/^A line has slope (-?\d+)\. Which slope makes a line perpendicular to it\?$/))) {
      const want = -1 / +m[1];
      return onlyRight(p, (c) => close(val(c), want));
    }
    return "unread";
  },
};
