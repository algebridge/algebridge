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

/** Algebra 1, unit sequences: an independent solver per skill. */
const ORD = (n: number, w: string) => (["st", "nd", "rd"][n % 10 - 1] && !(n % 100 >= 11 && n % 100 <= 13) ? w === ["st", "nd", "rd"][n % 10 - 1] : w === "th");
const numsOf = (t: string) => (t.match(/\d[\d,]*/g) ?? []).map((v) => +v.replace(/,/g, ""));

export const checks: Record<string, Check> = {
  "arithmetic-sequences": (p) => {
    let m;
    const subNum = (t: string) => +[...t].map((ch) => "₀₁₂₃₄₅₆₇₈₉".indexOf(ch)).join("");
    if ((m = p.prompt.match(/^An arithmetic sequence starts at a₁ = (-?\d+) and changes by d = (-?\d+) each step\. What is the (\d+)(st|nd|rd|th) term, a([₀-₉]+)\?$/))) {
      if (+m[3] !== subNum(m[5]) || !ORD(+m[3], m[4])) return "ordinal and subscript disagree";
      return expectAnswer(p, +m[1] + (+m[3] - 1) * +m[2]);
    }
    if ((m = p.prompt.match(/^Each term of (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\. is the one before it plus the same number\. What is the (\d+)(st|nd|rd|th) term\?$/))) {
      const [a, b, c, d, n] = m.slice(1, 6).map(Number);
      if (b - a !== c - b || c - b !== d - c) return "not arithmetic";
      if (!ORD(n, m[6])) return "wrong ordinal";
      return expectAnswer(p, a + (n - 1) * (b - a));
    }
    if ((m = p.prompt.match(/^What is the common difference, the number added each time, in (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\.\?$/))) return expectAnswer(p, +m[2] - +m[1]);
    // Stories: the same amount more or fewer at every step.
    const dir = /fewer|loses/.test(p.prompt) ? -1 : 1;
    const ints = numsOf(p.prompt);
    if (/Type the (row|week|day) number/.test(p.prompt) && ints.length === 3) {
      const [a, d, target] = ints;
      const n = (target - a) / (dir * d) + 1;
      return Number.isInteger(n) && n > 0 ? expectAnswer(p, n) : "that value is not in the sequence";
    }
    if (ints.length === 3 && /^(The first row|A jar|A tank|Sam runs|A stack)/.test(p.prompt)) {
      const [a, d, n] = ints;
      return expectAnswer(p, a + (n - 1) * dir * d);
    }
    if (ints.length === 4 && /^(Row|In week|On day|Counting from the bottom)/i.test(p.prompt)) {
      const [pp, vp, q, vq] = ints;
      const d = (vq - vp) / (q - pp);
      if (!Number.isInteger(d)) return "no whole change per step";
      if (/common difference/.test(p.prompt)) return expectAnswer(p, d);
      return expectAnswer(p, vp - (pp - 1) * d);
    }
    return "unread";
  },
  "geometric-sequences": (p) => {
    let m;
    if ((m = p.prompt.match(/^Each term of (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\. is the one before it times the same number( r)?\. What is the (\d+)(?:st|nd|rd|th) term\?$/))) {
      const t = m.slice(1, 5).map(Number);
      const r = t[1] / t[0];
      if (!t.every((v, k) => k === 0 || close(v / t[k - 1], r))) return "not geometric";
      if (+m[6] <= 4) return "the term asked for is already shown";
      return expectAnswer(p, t[0] * r ** (+m[6] - 1));
    }
    if ((m = p.prompt.match(/^A colony has (\d+) bacteria in the first hour, and each hour has (\d+) times as many as the hour before\. In which hour are there ([\d,]+) bacteria\? Type the hour number\.$/))) {
      const [a, r, t] = [+m[1], +m[2], +m[3].replace(/,/g, "")];
      const n = Math.round(Math.log(t / a) / Math.log(r)) + 1;
      return close(a * r ** (n - 1), t) ? expectAnswer(p, n) : "that number is not in the sequence";
    }
    if ((m = p.prompt.match(/^A rumor is known by (\d+) students on the first day\. Each day, (\d+) times as many students know it as the day before\. How many know it on day (\d+)\?$/))) return expectAnswer(p, Number(m[1]) * Number(m[2]) ** (Number(m[3]) - 1));
    if ((m = p.prompt.match(/^A patient takes a (\d+) mg dose\. Each hour, half of the medicine in the body leaves\. How many mg are left after (\d+) hours\?$/))) return expectAnswer(p, Number(m[1]) / 2 ** Number(m[2]));
    if ((m = p.prompt.match(/^A ball is dropped from (\d+) feet\. Each bounce reaches (\d+)\/(\d+) of the height before it\. How high, in feet, does it go on bounce (\d+)\?$/))) return expectAnswer(p, +m[1] * (+m[2] / +m[3]) ** +m[4]);
    // A table of counts or heights: the number each is multiplied by.
    const t = tablesIn(p.prompt)[0];
    if (t && t.length === 2 && /common ratio/.test(p.prompt)) {
      const v = t[1].cells.map(Number);
      const r = v[1] / v[0];
      if (!v.every((x, k) => k === 0 || close(x / v[k - 1], r))) return "not geometric";
      if (r < 1 && !/fraction/.test(p.prompt)) return "a ratio below 1 with no instruction to write a fraction";
      return expectAnswer(p, r);
    }
    return "unread";
  },
};
