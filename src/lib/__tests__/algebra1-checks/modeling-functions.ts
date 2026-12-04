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

/** Algebra 1, unit modeling-functions: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "literal-equations": (p) => {
    let m;
    const n = (t: string) => +t.replace(/,/g, "");
    if ((m = p.prompt.match(/^A storage box has volume V = lwh \(length × width × height\)\. Solve for h, then find the height when V = (\d+), l = (\d+) and w = (\d+)\.$/))) return expectAnswer(p, +m[1] / (+m[2] * +m[3]));
    if ((m = p.prompt.match(/^Fahrenheit temperature is F = 1\.8C \+ 32, where C is degrees Celsius\. Solve for C, then find C when F = (-?\d+)\.$/))) return expectAnswer(p, (+m[1] - 32) / 1.8);
    if ((m = p.prompt.match(/^Simple interest is I = Prt: P dollars saved, r the yearly rate, t years\. Solve for t, then find how many years \$([\d,]+) takes to earn \$([\d,]+) at (\d+)%\.$/))) return expectAnswer(p, n(m[2]) / ((n(m[1]) * +m[3]) / 100));
    if ((m = p.prompt.match(/^Distance is d = rt \(speed × time\)\. Solve for r, then find the average speed in miles per hour for a ([\d.]+)-mile trip that takes ([\d.]+) hours\.$/))) return expectAnswer(p, +m[1] / +m[2]);
    if ((m = p.prompt.match(/^A garden is a rectangle with length l and width w, in meters\. Its perimeter is P = 2l \+ 2w\. Solve for w, then find w when P = (\d+) and l = (\d+)\.$/))) return expectAnswer(p, (+m[1] - 2 * +m[2]) / 2);
    if ((m = p.prompt.match(/^A rectangular poster has length l and width w\. Its area is A = lw\. Solve for w, then find w when A = (\d+) and l = (\d+)\.$/))) return expectAnswer(p, +m[1] / +m[2]);
    // A formula in a sentence, then "Solve for v.": the first "X = ..." is the formula.
    if ((m = p.prompt.match(/(?:^| )([A-Za-z]) = (.*?)\. Solve for ([a-zA-Z])\.$/))) {
      // Any rearrangement is right if, with the other letters set, it makes the original formula true.
      const L = m[1].toLowerCase();
      const R = m[2].toLowerCase();
      const v = m[3].toLowerCase();
      const letters = [...new Set((L + R).match(/[a-z]/g) ?? [])].filter((l) => l !== v);
      return onlyRight(p, (c) => {
        const f = c.toLowerCase().match(/^([a-z]) = (.*)$/);
        if (!f || f[1] !== v) return false;
        return [1, 2, 3].every((t) => {
          const env: Record<string, number> = Object.fromEntries(letters.map((l, j) => [l, 1.3 + t * 0.7 + j * 0.9]));
          env[v] = evaluate(f[2], env);
          return close(evaluate(L, env), evaluate(R, env));
        });
      });
    }
    return "unread";
  },
  "function-transformations": (p) => {
    let m;
    const base = (s: string) => (s === "x²" ? (x: number) => x * x : (x: number) => Math.abs(x));
    const same = (c: string, g: (x: number) => number) => {
      const f = c.match(/^y = (.*)$/);
      // Wide on both sides of any corner: |x − 5| + 6 and |x − 6| + 5 agree everywhere left of 5.
      return !!f && [-13, -7.5, -3.5, -1, 0, 0.5, 2, 4.25, 7.5, 9, 13.5].every((x) => close(evaluate(f[1], { x }), g(x)));
    };
    // The turning point of an upward (or, with min = false, downward) V or U, found by sweeping.
    const turn = (e: string, min = true) => {
      let best = { x: 0, y: min ? Infinity : -Infinity };
      for (let x = -30; x <= 30; x += 0.5) {
        const y = evaluate(e, { x });
        if (min ? y < best.y : y > best.y) best = { x, y };
      }
      return best;
    };
    const dir = (v: number, pos: string, neg: string) => `${v > 0 ? pos : neg} ${Math.abs(v)} ${Math.abs(v) === 1 ? "unit" : "units"}`;
    if ((m = p.prompt.match(/^Move y = (x²|\|x\|) (right|left) (\d+) units? and (up|down) (\d+) units?\. Which equation is the result\?$/))) {
      const S = base(m[1]);
      const h = m[2] === "right" ? +m[3] : -m[3];
      const k = m[4] === "up" ? +m[5] : -m[5];
      return onlyRight(p, (c) => same(c, (x) => S(x - h) + k));
    }
    if ((m = p.prompt.match(/^A ball's height in meters after x seconds is y = -(\(x [−+] \d+\)²)( [+−] \d+), the graph of y = x² flipped and moved\. (At what time x, in seconds, is the ball at its highest point|How high, in meters, does the ball get)\?$/))) {
      const t = turn(`-(${m[1]})${m[2]}`, false);
      return expectAnswer(p, m[3].startsWith("At what") ? t.x : t.y);
    }
    if ((m = p.prompt.match(/^y = (.*) is y = (x²|\|x\|) moved\. Its (?:vertex|corner point) is the .+\. What is the (x|y)-coordinate of the (?:vertex|corner point)\?$/))) {
      const t = turn(m[1]);
      return expectAnswer(p, m[3] === "x" ? t.x : t.y);
    }
    if ((m = p.prompt.match(/^Start with the graph of y = (?:x²|\|x\|)\. How is it flipped and moved to make the graph of y = -(.*)\?$/))) {
      const t = turn(`-(${m[1].replace(/ ([+−]) (\d+)$/, "")})`, false);
      const k = (() => {
        const f = m![1].match(/ ([+−]) (\d+)$/);
        return f ? (f[1] === "+" ? +f[2] : -f[2]) : 0;
      })();
      const want = `Flipped over the x-axis, moved ${dir(t.x, "right", "left")} and ${dir(k, "up", "down")}`;
      return onlyRight(p, (c) => c === want);
    }
    if ((m = p.prompt.match(/^f\(x\) = (.*)\. If g\(x\) = f\(([^)]*)\)((?: [+−] \d+)?), find g\((-?\d+)\)\.$/))) {
      const x = +m[4];
      const inner = evaluate(m[2], { x });
      const outer = m[3] ? evaluate(`0${m[3]}`) : 0;
      return expectAnswer(p, evaluate(m[1], { x: inner }) + outer);
    }
    if ((m = p.prompt.match(/^Which function is y = (x²|\|x\|) stretched by a factor of (\d+) and then moved down (\d+) units?\? \(Stretching by \d+ multiplies every y-value by \d+\.\)$/))) {
      const S = base(m[1]);
      return onlyRight(p, (c) => same(c, (x) => +m![2] * S(x) - +m![3]));
    }
    if ((m = p.prompt.match(/^The point \((-?\d+), (\d+)\) is on y = (x²|\|x\|)\. Where does it land on y = (.*)\? Type its new (x|y)-coordinate\.$/))) {
      const [px, py] = [+m[1], +m[2]];
      if (base(m[3])(px) !== py) return "the point is not on the parent function";
      const t = turn(m[4]);
      if (!close(evaluate(m[4], { x: px + t.x }), py + t.y)) return "the moved point is not on the new function";
      return expectAnswer(p, m[5] === "x" ? px + t.x : py + t.y);
    }
    return "unread";
  },
  "linear-vs-exponential": (p) => {
    let m;
    const n = (t: string) => +t.replace(/,/g, "");
    const kindOf = (ys: number[]) => {
      const diffs = ys.slice(1).map((y, k) => y - ys[k]);
      const ratios = ys.slice(1).map((y, k) => y / ys[k]);
      if (diffs.every((d) => close(d, diffs[0]))) return "Linear";
      if (ratios.every((r) => close(r, ratios[0]))) return "Exponential";
      return "Neither";
    };
    // The table: a row of 0, 1, 2, 3 over a row of values.
    const ysOf = () => {
      const t = tablesIn(p.prompt)[0];
      if (!t || t.length !== 2 || t[0].cells.join() !== "0,1,2,3") return null;
      return t[1].cells.map(n);
    };
    if (/ Is it linear \(adds the same amount each \w+\), exponential \(multiplies by the same factor\), or neither\?$/.test(p.prompt)) {
      const ys = ysOf();
      if (!ys) return "the table is not read";
      const want = kindOf(ys);
      return onlyRight(p, (c) => c === want);
    }
    if ((m = p.prompt.match(/ If the pattern continues, what will .+ be in (?:week|day|hour|month) (\d+)\?$/))) {
      const ys = ysOf();
      if (!ys) return "the table is not read";
      const at = +m[1];
      const kind = kindOf(ys);
      if (kind === "Neither") return "the table follows neither pattern";
      return expectAnswer(p, kind === "Linear" ? ys[0] + (ys[1] - ys[0]) * at : ys[0] * (ys[1] / ys[0]) ** at);
    }
    if ((m = p.prompt.match(/^Which situation is modeled by (an exponential|a linear) function \((?:multiplying by the same factor|adding the same amount) each step\)\?$/))) {
      const wantExp = m[1] === "an exponential";
      const isExp = (c: string) => /%|double|triple|halve/.test(c);
      return onlyRight(p, (c) => isExp(c) === wantExp);
    }
    if ((m = p.prompt.match(/^Job A pays \$([\d,]+) a day\. Job B pays \$1 on day 1 and doubles its pay each day\. On which day does Job B first pay more than Job A\?$/))) {
      let day = 1;
      while (2 ** (day - 1) <= n(m[1])) day++;
      return expectAnswer(p, day);
    }
    if ((m = p.prompt.match(/^(.*?)\. If it grows (exponentially|linearly) \(the same (?:factor|amount) each (?:day|month|week|hour)\), how many .+ (?:day|month|week|hour) 3\?$/))) {
      // The two readings, with "day 0" and "week 2" labels set aside.
      const [y0, y2] = (m[1].replace(/(?:day|month|week|hour) \d/g, "").match(/\d+/g) ?? []).map(Number);
      return expectAnswer(p, m[2] === "linearly" ? y0 + ((y2 - y0) / 2) * 3 : y0 * Math.sqrt(y2 / y0) ** 3);
    }
    if ((m = p.prompt.match(/^Two towns each have ([\d,]+) people\. Town A gains ([\d,]+) people a year\. Town B grows (\d+)% a year\. How many more people does Town B have after (\d+) years\? \(round to the nearest whole number\)$/))) {
      const [P, add, r, y] = [BigInt(n(m[1])), n(m[2]), BigInt(m[3]), Number(m[4])];
      let v = P;
      for (let k = 0; k < y; k++) v = v * (100n + r);
      const den = 100n ** BigInt(y);
      const townB = Number((v * 2n + den) / (2n * den));
      return expectAnswer(p, townB - (Number(P) + add * y));
    }
    return "unread";
  },
};
