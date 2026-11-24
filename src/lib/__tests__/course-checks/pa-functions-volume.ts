import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus. */
const norm = (t: string) => t.replace(/[−–]/g, "-");

type Pair = [number, number];

/** Every "(x, y)" in a piece of text, in order. */
function pairsIn(text: string): Pair[] {
  return [...norm(text).matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])] as Pair);
}

/** Lettered lists "A: (..), (..). B: ..." → letter → pairs. */
function letteredLists(text: string): Map<string, Pair[]> {
  const out = new Map<string, Pair[]>();
  for (const m of norm(text).matchAll(/([A-D]): ((?:\(-?\d+, -?\d+\)(?:, )?)+)\./g)) out.set(m[1], pairsIn(m[2]));
  return out;
}

/** No input with two different outputs. */
function isFunction(ps: Pair[]): boolean {
  const seen = new Map<number, number>();
  for (const [x, y] of ps) {
    if (seen.has(x) && seen.get(x) !== y) return false;
    seen.set(x, y);
  }
  return true;
}

/** The slope through every pair if they all lie on one line, else null. */
function lineThrough(ps: Pair[]): { m: number; b: number } | null {
  if (ps.length < 2) return null;
  const [[x0, y0], [x1, y1]] = ps;
  if (x1 === x0) return null;
  const m = (y1 - y0) / (x1 - x0);
  const b = y0 - m * x0;
  return ps.every(([x, y]) => Math.abs(m * x + b - y) < 1e-9) ? { m, b } : null;
}

const UNIT_WORD: Record<string, string> = { cm: "centimeters", in: "inches", ft: "feet", m: "meters" };

/** cylinder, cone or sphere, read from a name like "cone-shaped paper cup". */
function shapeOf(name: string): "cylinder" | "cone" | "sphere" | null {
  if (/cylind/.test(name)) return "cylinder";
  if (/\bcone\b/.test(name)) return "cone";
  if (/spher/.test(name)) return "sphere";
  return null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, evaluate } = h;
  return {
    "pa-function-basics": (p) => {
      let m;
      if ((m = p.prompt.match(/^Which list of \(input, output\) pairs is (a function|NOT a function)\? (.*)$/))) {
        const lists = letteredLists(m[2]);
        if (lists.size !== 4) return "could not read four lists";
        const want = m[1] === "a function";
        return onlyRight(p, (c) => lists.has(c) && isFunction(lists.get(c)!) === want);
      }
      if ((m = p.prompt.match(/^These \(input, output\) pairs were meant to make a function: (.*)\. One input breaks the rule\. Which input is it\?$/))) {
        const outs = new Map<number, Set<number>>();
        for (const [x, y] of pairsIn(m[1])) outs.set(x, (outs.get(x) ?? new Set()).add(y));
        const bad = [...outs].filter(([, ys]) => ys.size > 1).map(([x]) => x);
        if (bad.length !== 1) return `${bad.length} inputs break the rule`;
        return expectAnswer(p, bad[0]);
      }
      if ((m = p.prompt.match(/^A function takes its input, (.*)\. What is the output when the input is (-?\d+)\?$/))) {
        let v = Number(m[2]);
        for (const clause of m[1].split(/, then |, /)) {
          let c;
          if ((c = clause.match(/^multiplies it by (\d+)$/))) v *= Number(c[1]);
          else if ((c = clause.match(/^adds (\d+)$/))) v += Number(c[1]);
          else if ((c = clause.match(/^subtracts (\d+)$/))) v -= Number(c[1]);
          else if (clause === "squares it") v *= v;
          else return "unread";
        }
        return expectAnswer(p, v);
      }
      if ((m = p.prompt.match(/^For the function y = (.*), what is y when x = (-?\d+)\?$/))) return expectAnswer(p, evaluate(m[1], { x: Number(m[2]) }));
      if ((m = p.prompt.match(/^A function multiplies its input by (\d+), then (adds|subtracts) (\d+)\. The output is (-?\d+)\. What was the input\?$/))) {
        const [a, b, y] = [Number(m[1]), Number(m[3]), Number(m[4])];
        return expectAnswer(p, (m[2] === "adds" ? y - b : y + b) / a);
      }
      if ((m = p.prompt.match(/^Which rule gives all of these \(input, output\) pairs: (.*)\?$/))) {
        const ps = pairsIn(m[1]);
        if (ps.length < 2) return "could not read the pairs";
        return onlyRight(p, (c) => {
          const r = c.match(/^y = (.+)$/);
          return !!r && ps.every(([x, y]) => h.close(evaluate(r[1], { x }), y));
        });
      }
      return "unread";
    },

    "pa-comparing-functions": (p) => {
      let m;
      if ((m = p.prompt.match(/^A linear function has these \(x, y\) pairs: (.*)\. What is its (rate of change|initial value, the value of y when x = 0)\?$/))) {
        const line = lineThrough(pairsIn(m[1]));
        if (!line) return "the pairs are not on one line";
        return expectAnswer(p, m[2] === "rate of change" ? line.m : line.b);
      }
      if ((m = p.prompt.match(/^Function A is y = (.*)\. Function B has the \(x, y\) pairs (.*)\. Which function has the greater (rate of change|initial value)\?$/))) {
        const bA = evaluate(m[1], { x: 0 });
        const mA = evaluate(m[1], { x: 1 }) - bA;
        const B = lineThrough(pairsIn(m[2]));
        if (!B) return "Function B is not linear";
        const [a, b] = m[3] === "rate of change" ? [mA, B.m] : [bA, B.b];
        const want = h.close(a, b) ? "They are the same" : a > b ? "Function A" : "Function B";
        return onlyRight(p, (c) => c === want);
      }
      if (
        (m = p.prompt.match(/^\w+ has \$(\d+) and saves \$(\d+) each week\. \w+'s savings follow these \(week, dollars\) pairs: (.*)\. Both save at a steady rate\. After (\d+) weeks, how many more dollars does the one with more money have\?$/)) ||
        (m = p.prompt.match(/^Tank A holds (\d+) liters and fills at (\d+) liters each minute\. Tank B follows these \(minute, liters\) pairs: (.*)\. Both fill at a steady rate\. After (\d+) minutes, how many more liters are in the fuller tank\?$/))
      ) {
        const B = lineThrough(pairsIn(m[3]));
        if (!B) return "the table is not linear";
        const t = Number(m[4]);
        const one = Number(m[1]) + Number(m[2]) * t;
        const two = B.b + B.m * t;
        if (h.close(one, two)) return "the two are equal";
        return expectAnswer(p, Math.abs(one - two));
      }
      if ((m = p.prompt.match(/^Which table shows a (linear|nonlinear) function\? (.*)$/))) {
        const lists = letteredLists(m[2]);
        if (lists.size !== 4) return "could not read four tables";
        const want = m[1] === "linear";
        return onlyRight(p, (c) => lists.has(c) && !!lineThrough(lists.get(c)!) === want);
      }
      if ((m = p.prompt.match(/^A candle is (\d+) cm tall and burns down (\d+) cm each hour\. Its height is a linear function of time\. How tall is it, in cm, after (\d+) hours\?$/))) {
        const v = Number(m[1]) - Number(m[2]) * Number(m[3]);
        return v > 0 ? expectAnswer(p, v) : "the candle burns out";
      }
      if ((m = p.prompt.match(/^A taxi ride costs \$(\d+) to start plus \$(\d+) for each mile\. The cost is a linear function of distance\. What does a (\d+)-mile ride cost, in dollars\?$/))) return expectAnswer(p, Number(m[1]) + Number(m[2]) * Number(m[3]));
      if ((m = p.prompt.match(/^A water tank holds (\d+) liters and drains (\d+) liters each minute\. The amount left is a linear function of time\. How many liters are left after (\d+) minutes\?$/))) {
        const v = Number(m[1]) - Number(m[2]) * Number(m[3]);
        return v >= 0 ? expectAnswer(p, v) : "the tank runs dry";
      }
      if ((m = p.prompt.match(/^An elevator is (\d+) feet above the ground and rises (\d+) feet each second\. Its height is a linear function of time\. How high is it, in feet, after (\d+) seconds\?$/))) return expectAnswer(p, Number(m[1]) + Number(m[2]) * Number(m[3]));
      if ((m = p.prompt.match(/^A linear function goes through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\. What is y when x = (-?\d+)\?$/))) {
        const [x1, y1, x2, y2, x] = m.slice(1, 6).map(Number);
        if (x1 === x2) return "the two points share an x";
        return expectAnswer(p, y1 + ((y2 - y1) / (x2 - x1)) * (x - x1));
      }
      return "unread";
    },

    "pa-volume": (p) => {
      let m;
      if ((m = p.prompt.match(/^A ([a-z -]+?) has a (radius|diameter) of (\d+) (cm|in|ft|m)(?: and a height of (\d+) (cm|in|ft|m))?\. What is its volume in cubic (\w+)\? (Use 3\.14 and round to the nearest tenth\.|Leave your answer in terms of π\.)$/))) {
        const shape = shapeOf(m[1]);
        if (!shape) return "unread";
        if (m[6] && m[6] !== m[4]) return "mixed units";
        if (UNIT_WORD[m[4]] !== m[7]) return "the answer unit does not match";
        const r = m[2] === "diameter" ? Number(m[3]) / 2 : Number(m[3]);
        const ht = m[5] ? Number(m[5]) : NaN;
        if ((shape === "sphere") !== !m[5]) return "a height is missing or extra";
        const k = shape === "cylinder" ? r * r * ht : shape === "cone" ? (r * r * ht) / 3 : (4 * r ** 3) / 3;
        if (m[8].startsWith("Use 3.14")) {
          if (p.type === "numeric" && p.decimalPlaces !== 1) return "rounds to the tenth without decimalPlaces 1";
          return expectAnswer(p, 3.14 * k);
        }
        return onlyRight(p, (c) => {
          const t = c.match(/^(\d+(?:\.\d+)?)π$/);
          return !!t && h.close(Number(t[1]), k);
        });
      }
      if ((m = p.prompt.match(/^A ([a-z -]+?) has a volume of (\d+)π cubic (\w+) and a (radius|height) of (\d+) (cm|in|ft|m)\. What is its (height|radius) in (\w+)\?$/))) {
        const shape = shapeOf(m[1]);
        if (shape !== "cylinder" && shape !== "cone") return "unread";
        if (m[4] === m[7]) return "asks for what it gives";
        if (UNIT_WORD[m[6]] !== m[3] || m[3] !== m[8]) return "the units do not match";
        const top = Number(m[2]) * (shape === "cone" ? 3 : 1);
        const given = Number(m[5]);
        return m[7] === "height" ? expectAnswer(p, top / (given * given)) : expectAnswer(p, Math.sqrt(top / given));
      }
      if ((m = p.prompt.match(/^A ([a-z -]+?) has a volume of (\d+)π cubic (\w+)\. What is its radius in (\w+)\?$/))) {
        if (shapeOf(m[1]) !== "sphere") return "unread";
        return expectAnswer(p, Math.cbrt((3 * Number(m[2])) / 4));
      }
      if ((m = p.prompt.match(/^A cone and a cylinder have the same radius and the same height\. The (cone|cylinder) holds (\d+) cubic (\w+)\. How many cubic (\w+) does the (cone|cylinder) hold\?$/))) {
        if (m[1] === m[5]) return "asks for what it gives";
        return expectAnswer(p, m[1] === "cone" ? Number(m[2]) * 3 : Number(m[2]) / 3);
      }
      return "unread";
    },
  };
}
