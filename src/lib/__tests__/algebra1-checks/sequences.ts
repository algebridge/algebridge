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

/** Algebra 1, unit sequences: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "arithmetic-sequences": (p) => {
    let m;
    const subNum = (t: string) => +[...t].map((ch) => "₀₁₂₃₄₅₆₇₈₉".indexOf(ch)).join("");
    if ((m = p.prompt.match(/^An arithmetic sequence has a₁ = (-?\d+) and d = (-?\d+)\. What is a([₀-₉]+)\?$/))) return expectAnswer(p, +m[1] + (subNum(m[3]) - 1) * +m[2]);
    if ((m = p.prompt.match(/^In an arithmetic sequence, the (\d+)(?:st|nd|rd|th) term is (-?\d+) and the (\d+)(?:st|nd|rd|th) term is (-?\d+)\. What is the (common difference|first term)\?$/))) {
      const [pp, tp, q, tq] = m.slice(1, 5).map(Number);
      const d = (tq - tp) / (q - pp);
      return expectAnswer(p, m[5] === "common difference" ? d : tp - (pp - 1) * d);
    }
    if ((m = p.prompt.match(/^Which term of (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\. is (-?\d+)\? Type its position n\.$/))) {
      const [a, b, , , t] = m.slice(1, 6).map(Number);
      const n = (t - a) / (b - a) + 1;
      return Number.isInteger(n) && n > 0 ? expectAnswer(p, n) : "that number is not in the sequence";
    }
    if ((m = p.prompt.match(/^Row 1 of a theater has (\d+) seats, and each row has (\d+) more seats than the row in front of it\. How many seats are in row (\d+)\?$/))) return expectAnswer(p, +m[1] + (+m[3] - 1) * +m[2]);
    if ((m = p.prompt.match(/^Sequence: (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\. What is the (\d+)(st|nd|rd|th) term\?$/))) {
      const [a, b, c, d, n] = m.slice(1, 6).map(Number);
      if (b - a !== c - b || c - b !== d - c) return "not arithmetic";
      if (["st", "nd", "rd"][n % 10 - 1] && !(n % 100 >= 11 && n % 100 <= 13) ? m[6] !== ["st", "nd", "rd"][n % 10 - 1] : m[6] !== "th") return "wrong ordinal";
      return expectAnswer(p, a + (n - 1) * (b - a));
    }
    if ((m = p.prompt.match(/^What is the common difference in (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\.\?$/))) return expectAnswer(p, +m[2] - +m[1]);
    return "unread";
  },
  "geometric-sequences": (p) => {
    let m;
    if ((m = p.prompt.match(/^Sequence: (-?\d+), (-?\d+), (-?\d+), (-?\d+), \.\.\. What is the (\d+)(?:st|nd|rd|th) term\?$/))) {
      const t = m.slice(1, 5).map(Number);
      const r = t[1] / t[0];
      if (!t.every((v, k) => k === 0 || close(v / t[k - 1], r))) return "not geometric";
      return expectAnswer(p, t[0] * r ** (+m[5] - 1));
    }
    if ((m = p.prompt.match(/^A geometric sequence has a₁ = (\d+) and r = (\d+)\. Which term is ([\d,]+)\? Type its position n\.$/))) {
      const [a, r, t] = [+m[1], +m[2], +m[3].replace(/,/g, "")];
      const n = Math.round(Math.log(t / a) / Math.log(r)) + 1;
      return close(a * r ** (n - 1), t) ? expectAnswer(p, n) : "that number is not in the sequence";
    }
    if ((m = p.prompt.match(/^A ball is dropped from (\d+) feet\. Each bounce reaches (\d+)\/(\d+) of the height before it\. How high, in feet, does it go on bounce (\d+)\?$/))) return expectAnswer(p, +m[1] * (+m[2] / +m[3]) ** +m[4]);
    if ((m = p.prompt.match(/^Sequence: ([\d, ]+?),? \.\.\. What is the common ratio\?/))) {
      const t = m[1].split(",").map((s) => +s.trim());
      const r = t[1] / t[0];
      if (!t.every((v, i) => i === 0 || close(v / t[i - 1], r))) return "not geometric";
      return expectAnswer(p, r);
    }
    if ((m = p.prompt.match(/^What is the (\d+)th term of ([\d, ]+), \.\.\.\?$/))) {
      const n = +m[1];
      const t = m[2].split(",").map((s) => +s.trim());
      const r = t[1] / t[0];
      if (n <= t.length) return "the term asked for is already shown";
      return expectAnswer(p, t[0] * r ** (n - 1));
    }
    return "unread";
  },
};
