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

/** Algebra 1, unit linear-equations-graphs: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "coordinate-plane": (p) => {
    let m;
    const P = String.raw`\((-?\d+), (-?\d+)\)`;
    if ((m = p.prompt.match(new RegExp(`^How far apart are the points ${P} and ${P}\\?$`)))) {
      const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
      if (x1 !== x2 && y1 !== y2) return "the points are not on one grid line";
      return expectAnswer(p, Math.abs(x2 - x1) + Math.abs(y2 - y1));
    }
    if ((m = p.prompt.match(new RegExp(`^What is the midpoint of ${P} and ${P}\\?$`)))) {
      const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && close(q.x, (x1 + x2) / 2) && close(q.y, (y1 + y2) / 2);
      });
    }
    if ((m = p.prompt.match(new RegExp(`^Reflect the point ${P} across the (x|y)-axis\\. Where does it land\\?$`)))) {
      const [x, y] = [+m[1], +m[2]];
      const want = m[3] === "y" ? { x: -x, y } : { x, y: -y };
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && q.x === want.x && q.y === want.y;
      });
    }
    if ((m = p.prompt.match(new RegExp(`^Start at ${P}\\. Move (\\d+) units? (right|left) and (\\d+) units? (up|down)\\. Where do you land\\?$`)))) {
      const x = +m[1] + (m[4] === "right" ? +m[3] : -m[3]);
      const y = +m[2] + (m[6] === "up" ? +m[5] : -m[5]);
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && q.x === x && q.y === y;
      });
    }
    if ((m = p.prompt.match(new RegExp(`^Three corners of a rectangle are ${P}, ${P}, and ${P}\\. What is the (rectangle's area|fourth corner)\\?$`)))) {
      const pts = [0, 1, 2].map((k) => ({ x: +m[1 + 2 * k], y: +m[2 + 2 * k] }));
      const once = (vals: number[]) => vals.find((v) => vals.filter((w) => w === v).length === 1);
      const xs = pts.map((q) => q.x);
      const ys = pts.map((q) => q.y);
      if (new Set(xs).size !== 2 || new Set(ys).size !== 2) return "the three corners are not a grid rectangle's";
      if (m[7] === "rectangle's area") return expectAnswer(p, (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)));
      const fx = once(xs)!;
      const fy = once(ys)!;
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && q.x === fx && q.y === fy;
      });
    }
    if ((m = p.prompt.match(/^In which quadrant is the point \((-?\d+), (-?\d+)\)\?$/))) {
      const [x, y] = [+m[1], +m[2]];
      const q = x > 0 && y > 0 ? "Quadrant I" : x < 0 && y > 0 ? "Quadrant II" : x < 0 && y < 0 ? "Quadrant III" : x > 0 && y < 0 ? "Quadrant IV" : "axis";
      return onlyRight(p, (c) => c === q);
    }
    if ((m = p.prompt.match(/^What is the (x|y)-coordinate of \((-?\d+), (-?\d+)\)\?$/))) return expectAnswer(p, m[1] === "x" ? +m[2] : +m[3]);
    return "unread";
  },
  slope: (p) => {
    let m;
    if ((m = p.prompt.match(/^A table lists points on a line\. When x is (.*), y is (.*)\. What is the slope\? Give it as a whole number or a fraction\.$/))) {
      const xs = m[1].split(", ").map(Number);
      const ys = m[2].split(", ").map(Number);
      const slope = (ys[1] - ys[0]) / (xs[1] - xs[0]);
      if (!xs.every((x, k) => close(ys[k], ys[0] + slope * (x - xs[0])))) return "the table is not a line";
      return expectAnswer(p, slope);
    }
    if ((m = p.prompt.match(/^A plant was ([\d.]+) cm tall on day (\d+) and ([\d.]+) cm tall on day (\d+)\. How many centimeters did it grow per day\?( Write your answer as a decimal\.)?$/))) {
      const rate = (+m[3] - +m[1]) / (+m[4] - +m[2]);
      if (!Number.isInteger(rate) && !m[5]) return "a decimal answer with no instruction";
      return expectAnswer(p, rate);
    }
    if ((m = p.prompt.match(/^The line through \((-?\d+), (-?\d+)\) and \((-?\d+), k\) has slope (-?[\d/]+)\. What is k\?$/))) return expectAnswer(p, +m[2] + val(m[4]) * (+m[3] - +m[1]));
    if ((m = p.prompt.match(/^The line through \((-?\d+), (-?\d+)\) and \(k, (-?\d+)\) has slope (-?\d+)\. What is k\?$/))) return expectAnswer(p, +m[1] + (+m[3] - +m[2]) / +m[4]);
    if ((m = p.prompt.match(/^A car's gas tank held (\d+) gallons at mile (\d+) and (\d+) gallons at mile (\d+)\. What is the rate of change of the gas, in gallons per mile\? Give it as a fraction\.$/))) return expectAnswer(p, (+m[3] - +m[1]) / (+m[4] - +m[2]));
    if ((m = p.prompt.match(/^Find the slope between \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)/))) {
      const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
      return expectAnswer(p, (y2 - y1) / (x2 - x1));
    }
    if ((m = p.prompt.match(/^What is the slope of the line through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\?$/))) {
      const [x1, y1, x2, y2] = m.slice(1, 5).map(Number);
      const want = x1 === x2 ? "Undefined" : String((y2 - y1) / (x2 - x1));
      return onlyRight(p, (c) => (c === "Undefined" ? want === "Undefined" : want !== "Undefined" && close(val(c), +want)));
    }
    return "unread";
  },
  "graphing-lines": (p) => {
    let m;
    if ((m = p.prompt.match(/^The point \(a, (-?\d+)\) is on the line (y = .*)\. What is a\?$/))) {
      const line = lineOf(m[2])!;
      return expectAnswer(p, (+m[1] - line.b) / line.m);
    }
    if ((m = p.prompt.match(/^Where does the line (y = .*) cross the x-axis\? Type the x-value\.$/))) {
      const line = lineOf(m[1])!;
      return expectAnswer(p, -line.b / line.m);
    }
    if ((m = p.prompt.match(/^Start at the y-intercept of (y = .*) and follow the slope for two steps, each one (\d+) to the right and (\d+) (up|down)\. Where do you end up\?$/))) {
      const line = lineOf(m[1])!;
      const rise = m[4] === "up" ? +m[3] : -m[3];
      if (!close(line.m, rise / +m[2])) return "the steps described are not the line's slope";
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && close(q.x, 2 * +m[2]) && close(q.y, line.b + 2 * rise);
      });
    }
    if ((m = p.prompt.match(/^Which point is on the line (y = .*)\?$/))) {
      const line = lineOf(m[1])!;
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && close(q.y, line.m * q.x + line.b);
      });
    }
    if ((m = p.prompt.match(/^What is the y-intercept of (y = .*)\?$/))) {
      const line = lineOf(m[1])!;
      return onlyRight(p, (c) => close(val(c), line.b));
    }
    if ((m = p.prompt.match(/^For (y = .*), what is y when x = (-?\d+)\?$/))) {
      const line = lineOf(m[1])!;
      return expectAnswer(p, line.m * +m[2] + line.b);
    }
    return "unread";
  },
  intercepts: (p) => {
    let m;
    if ((m = p.prompt.match(/^The line (.*) = (-?\d+) makes a triangle with the x-axis and the y-axis\. What is the triangle's area\?$/))) {
      const xi = solveLinear(m[1].replace(/y/g, "(0)"), m[2]);
      const yi = solveLinear(m[1].replace(/x/g, "(0)").replace(/y/g, "x"), m[2]);
      return expectAnswer(p, Math.abs(xi * yi) / 2);
    }
    if ((m = p.prompt.match(/^A line crosses the x-axis at \((-?\d+), 0\) and the y-axis at \(0, (-?\d+)\)\. What is its slope\? Give it as a whole number or a fraction\.$/))) return expectAnswer(p, (+m[2] - 0) / (0 - +m[1]));
    if ((m = p.prompt.match(/^Find the (x|y)-intercept of (.*) = (-?\d+)\. Type its/))) {
      const [which, left, c] = [m[1], m[2], +m[3]];
      const want = which === "x" ? solveLinear(left.replace(/y/g, "(0)"), String(c)) : solveLinear(left.replace(/x/g, "(0)").replace(/y/g, "x"), String(c));
      return expectAnswer(p, want);
    }
    return "unread";
  },
};
