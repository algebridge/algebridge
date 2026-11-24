import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/** One kind of minus. */
const norm = (t: string) => t.replace(/[−–]/g, "-");

type Pair = [number, number];

/** The (first row, second row) pairs of the one table in a prompt. */
function tablePairs(prompt: string): Pair[] | null {
  const tabs = tablesIn(prompt);
  if (tabs.length !== 1 || tabs[0].length !== 2) return null;
  const [r0, r1] = tabs[0];
  const ps = r0.cells.map((c, i) => [Number(norm(c)), Number(norm(r1.cells[i]))] as Pair);
  return ps.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y)) ? null : ps;
}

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
  if (/spher|basketball/.test(name)) return "sphere";
  return null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, evaluate } = h;
  return {
    "pa-function-basics": (p) => {
      let m;
      if ((m = p.prompt.match(/^[^\[]*\[\[[^\]]+\]\] Is the .+ a function of the .+\? \(A function gives each input exactly one output\.\)$/))) {
        const ps = tablePairs(p.prompt);
        if (!ps) return "could not read the table";
        const yes = isFunction(ps);
        return onlyRight(p, (c) => (c.startsWith("Yes,") ? yes : c.startsWith("No, one input") ? !yes : false));
      }
      if ((m = p.prompt.match(/^[^\[]*\[\[[^\]]+\]\] One input is listed with two different outputs\. Which .+\?$/))) {
        const ps = tablePairs(p.prompt);
        if (!ps) return "could not read the table";
        const outs = new Map<number, Set<number>>();
        for (const [x, y] of ps) outs.set(x, (outs.get(x) ?? new Set()).add(y));
        const bad = [...outs].filter(([, ys]) => ys.size > 1).map(([x]) => x);
        if (bad.length !== 1) return `${bad.length} inputs break the rule`;
        return expectAnswer(p, bad[0]);
      }
      if ((m = p.prompt.match(/^A taxi's fare is a function of the miles ridden \(the input\)\. The rule: multiply the miles by \$(\d+), then add a \$(\d+) pickup fee\. What is the fare, the output, for a (\d+)-mile ride, in dollars\?$/))) return expectAnswer(p, Number(m[1]) * Number(m[3]) + Number(m[2]));
      if ((m = p.prompt.match(/^A store's total is a function of the items bought \(the input\)\. The rule: multiply the items by \$(\d+), then subtract a \$(\d+) coupon\. What is the total, the output, for (\d+) items, in dollars\?$/))) {
        const v = Number(m[1]) * Number(m[3]) - Number(m[2]);
        return v > 0 ? expectAnswer(p, v) : "the coupon is bigger than the bill";
      }
      if ((m = p.prompt.match(/^A party's pizza need is a function of the friends coming \(the input\)\. The rule: add (\d+) extra guests, then multiply by (\d+) slices each\. How many slices, the output, are needed for (\d+) friends\?$/))) return expectAnswer(p, (Number(m[3]) + Number(m[1])) * Number(m[2]));
      if ((m = p.prompt.match(/^A bakery's cookies for sale are a function of the trays baked \(the input\)\. The rule: set aside (\d+) trays?, then multiply the rest by (\d+) cookies each\. How many cookies, the output, for (\d+) trays\?$/))) {
        const v = (Number(m[3]) - Number(m[1])) * Number(m[2]);
        return v > 0 ? expectAnswer(p, v) : "no trays are left";
      }
      if ((m = p.prompt.match(/^A garden's land use is a function of its side length \(the input\)\. The rule: square the side in meters, then add (\d+) square meters for a shed\. How much land, the output, for a (\d+) m side, in square meters\?$/))) return expectAnswer(p, Number(m[2]) ** 2 + Number(m[1]));
      if ((m = p.prompt.match(/^For the function y = (.*), what is y when x = (-?\d+)\?$/))) return expectAnswer(p, evaluate(m[1], { x: Number(m[2]) }));
      if ((m = p.prompt.match(/^A taxi's fare is found by multiplying the miles by \$(\d+), then adding a \$(\d+) pickup fee\. One ride cost \$(\d+)\. How many miles was the ride\?$/))) return expectAnswer(p, (Number(m[3]) - Number(m[2])) / Number(m[1]));
      if ((m = p.prompt.match(/^A store's total is found by multiplying the items by \$(\d+), then subtracting a \$(\d+) coupon\. One bill was \$(\d+)\. How many items were bought\?$/))) return expectAnswer(p, (Number(m[3]) + Number(m[2])) / Number(m[1]));
      if ((m = p.prompt.match(/^\[\[[^\]]+\]\] Which rule gives the .+ y from the .+ x\?$/))) {
        const ps = tablePairs(p.prompt);
        if (!ps || ps.length < 2) return "could not read the table";
        return onlyRight(p, (c) => {
          const r = c.match(/^y = (.+)$/);
          return !!r && ps.every(([x, y]) => h.close(evaluate(r[1], { x }), y));
        });
      }
      return "unread";
    },

    "pa-comparing-functions": (p) => {
      let m;
      if ((m = p.prompt.match(/^(\[\[[^\]]+\]\]) .+ What is the rate of change, in ([a-z ]+)\? \(It is how much .+\)$/))) {
        const line = lineThrough(tablePairs(m[1]) ?? []);
        if (!line) return "the table is not on one line";
        return expectAnswer(p, line.m);
      }
      if ((m = p.prompt.match(/^(\[\[[^\]]+\]\]) .+ What is the initial value, which is the .+ (?:for|at) 0 (\w+(?: \w+)?), in (\w+)\?$/))) {
        const line = lineThrough(tablePairs(m[1]) ?? []);
        if (!line) return "the table is not on one line";
        return expectAnswer(p, line.b);
      }
      if ((m = p.prompt.match(/^(Gym|Taxi|Plant) A: y = (.*), where x is [a-z]+ and y is [a-z ]+\. (\[\[[^\]]+\]\]) Which .+\? \(That is the (rate of change|initial value)\.\)$/))) {
        const bA = evaluate(m[2], { x: 0 });
        const mA = evaluate(m[2], { x: 1 }) - bA;
        const B = lineThrough(tablePairs(m[3]) ?? []);
        if (!B) return "the table is not on one line";
        const [a, b] = m[4] === "rate of change" ? [mA, B.m] : [bA, B.b];
        const want = h.close(a, b) ? "They are the same" : a > b ? `${m[1]} A` : `${m[1]} B`;
        return onlyRight(p, (c) => c === want);
      }
      if (
        (m = p.prompt.match(/^\w+ has \$(\d+) and saves \$(\d+) each week\. \w+ also saves at a steady rate: (\[\[[^\]]+\]\]) After (\d+) weeks, how many more dollars does the one with more money have\?$/)) ||
        (m = p.prompt.match(/^Tank A holds (\d+) liters and fills at (\d+) liters each minute\. Tank B also fills at a steady rate: (\[\[[^\]]+\]\]) After (\d+) minutes, how many more liters are in the fuller tank\?$/))
      ) {
        const B = lineThrough(tablePairs(m[3]) ?? []);
        if (!B) return "the table is not linear";
        const t = Number(m[4]);
        const one = Number(m[1]) + Number(m[2]) * t;
        const two = B.b + B.m * t;
        if (h.close(one, two)) return "the two are equal";
        return expectAnswer(p, Math.abs(one - two));
      }
      if ((m = p.prompt.match(/^[A-Za-z' ]+\. (\[\[[^\]]+\]\]) How does it change from one (week|month|hour) to the next\? \(If the change is the same every time, the function is linear\.\)$/))) {
        const ps = tablePairs(m[1]);
        if (!ps) return "could not read the table";
        const d = ps.slice(1).map(([, y], k) => y - ps[k][1]);
        const steady = d.every((v) => v === d[0]);
        const growing = d.every((v, k) => k === 0 || v > d[k - 1]);
        return onlyRight(p, (c) => {
          if (c.includes("(linear)")) return steady;
          if (c.includes("bigger amount")) return !steady && growing;
          if (c.includes("uneven")) return !steady && !growing;
          return false;
        });
      }
      if ((m = p.prompt.match(/^A candle is (\d+) cm tall and burns down (\d+) cm each hour\. How tall is it, in cm, after (\d+) hours\?$/))) {
        const v = Number(m[1]) - Number(m[2]) * Number(m[3]);
        return v > 0 ? expectAnswer(p, v) : "the candle burns out";
      }
      if ((m = p.prompt.match(/^A taxi ride costs \$(\d+) to start plus \$(\d+) for each mile\. What does a (\d+)-mile ride cost, in dollars\?$/))) return expectAnswer(p, Number(m[1]) + Number(m[2]) * Number(m[3]));
      if ((m = p.prompt.match(/^A water tank holds (\d+) liters and drains (\d+) liters each minute\. How many liters are left after (\d+) minutes\?$/))) {
        const v = Number(m[1]) - Number(m[2]) * Number(m[3]);
        return v >= 0 ? expectAnswer(p, v) : "the tank runs dry";
      }
      if ((m = p.prompt.match(/^An elevator is (\d+) feet above the ground and rises (\d+) feet each second\. How high is it, in feet, after (\d+) seconds\?$/))) return expectAnswer(p, Number(m[1]) + Number(m[2]) * Number(m[3]));
      if ((m = p.prompt.match(/^(\[\[[^\]]+\]\]) .+ (?:What will the (?:bill|total paid) be (?:for|after) (\d+) (?:hours|months), in dollars|How tall will it be after (\d+) weeks, in cm|How many liters will be left after (\d+) minutes|What percent of charge will be left after (\d+) hours)\?$/))) {
        const line = lineThrough(tablePairs(m[1]) ?? []);
        if (!line) return "the table is not on one line";
        const x = Number(m[2] ?? m[3] ?? m[4] ?? m[5]);
        const v = line.m * x + line.b;
        return v > 0 ? expectAnswer(p, v) : "the prediction goes below 0";
      }
      return "unread";
    },

    "pa-volume": (p) => {
      let m;
      if ((m = p.prompt.match(/^An? ([a-z -]+?) has a (radius|diameter) of (\d+) (cm|in|ft|m)(?: and a height of (\d+) (cm|in|ft|m))?\. What is its volume in cubic (\w+)\? (Use 3\.14 and round to the nearest tenth\.|Leave your answer in terms of π \(write π as a symbol, like 12π\)\.)$/))) {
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
      if ((m = p.prompt.match(/^An? ([a-z -]+?) has a volume of (\d+)π cubic (\w+) and a (radius|height) of (\d+) (cm|in|ft|m)\. What is its (height|radius) in (\w+)\?$/))) {
        const shape = shapeOf(m[1]);
        if (shape !== "cylinder" && shape !== "cone") return "unread";
        if (m[4] === m[7]) return "asks for what it gives";
        if (UNIT_WORD[m[6]] !== m[3] || m[3] !== m[8]) return "the units do not match";
        const top = Number(m[2]) * (shape === "cone" ? 3 : 1);
        const given = Number(m[5]);
        return m[7] === "height" ? expectAnswer(p, top / (given * given)) : expectAnswer(p, Math.sqrt(top / given));
      }
      if ((m = p.prompt.match(/^An? ([a-z -]+?) has a volume of (\d+)π cubic (\w+)\. What is its radius in (\w+)\?$/))) {
        if (shapeOf(m[1]) !== "sphere") return "unread";
        return expectAnswer(p, Math.cbrt((3 * Number(m[2])) / 4));
      }
      if ((m = p.prompt.match(/^A cone-shaped paper cup and a cylindrical glass have the same radius and the same height\. The (cone-shaped cup|cylindrical glass) holds (\d+) cubic centimeters\. How many cubic centimeters does the (cone-shaped cup|cylindrical glass) hold\?$/))) {
        if (m[1] === m[3]) return "asks for what it gives";
        return expectAnswer(p, m[1] === "cone-shaped cup" ? Number(m[2]) * 3 : Number(m[2]) / 3);
      }
      return "unread";
    },
  };
}
