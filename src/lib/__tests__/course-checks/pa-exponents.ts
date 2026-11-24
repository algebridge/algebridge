import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus, single spaces. */
const norm = (t: string) => t.replace(/[−–]/g, "-").replace(/\s+/g, " ").trim();

/** Equal as values, relative to their size (tiny powers like 9^-20 must not all look like 0). */
const same = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));

/** "4,700" or "0.00032" → 4700, 0.00032. */
const ordinary = (t: string) => Number(t.replace(/,/g, ""));

/** "c × 10^p" → its parts and value; anything else → null. */
function sciOf(t: string): { coeff: number; exp: number; value: number } | null {
  const m = norm(t).match(/^(\d+(?:\.\d+)?) × 10\^(-?\d+)$/);
  if (!m) return null;
  const coeff = Number(m[1]);
  const exp = Number(m[2]);
  return { coeff, exp, value: coeff * 10 ** exp };
}

/** Correct scientific notation: a front number from 1 up to (not including) 10. */
const proper = (s: { coeff: number } | null) => !!s && s.coeff >= 1 && s.coeff < 10;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, evaluate } = h;
  const ev = (t: string) => evaluate(norm(t));
  return {
    "pa-exponent-rules": (p) => {
      const q = norm(p.prompt);
      let m;
      // b^m × b^n = b^k or b^m ÷ b^n = b^k: k from the value of the left side.
      if ((m = q.match(/^(\d+\^-?\d+ [×÷] \d+\^-?\d+) = (\d+)\^k\. What is k\?$/))) {
        const v = ev(m[1]);
        const b = Number(m[2]);
        const k = Math.round(Math.log(v) / Math.log(b));
        if (!same(b ** k, v)) return "the left side is not a power of the base";
        return expectAnswer(p, k);
      }
      if ((m = q.match(/^Which is equal to (\(\d+\^-?\d+\)\^-?\d+)\?$/)) || (m = q.match(/^Write (.+) as a single power(?: of \d+)?\.$/))) {
        const want = ev(m[1]);
        return onlyRight(p, (c) => /^\d+\^-?\d+$/.test(norm(c)) && same(ev(c), want));
      }
      if ((m = q.match(/^Evaluate (.+?)\.(?: Write the answer as (?:a fraction|a whole number or a fraction)\.)?$/))) return expectAnswer(p, ev(m[1]));
      return "unread";
    },

    "pa-scientific-notation": (p) => {
      const q = norm(p.prompt);
      let m;
      if ((m = q.match(/^Which is ([\d,.]+) written in scientific notation\?$/)) || (m = q.match(/^Which shows ([\d,.]+) written correctly in scientific notation\?$/))) {
        const n = ordinary(m[1]);
        return onlyRight(p, (c) => {
          const s = sciOf(c);
          return proper(s) && same(s!.value, n);
        });
      }
      if ((m = q.match(/^Which is (.+) written as an ordinary number\?$/))) {
        const s = sciOf(m[1]);
        if (!s) return "could not read the number";
        return onlyRight(p, (c) => /^[\d,.]+$/.test(c) && same(ordinary(c), s.value));
      }
      if ((m = q.match(/^Which is (greater|less): (.+) or (.+)\?$/))) {
        const x = sciOf(m[2]);
        const y = sciOf(m[3]);
        if (!x || !y) return "could not read the two numbers";
        const pickX = m[1] === "greater" ? x.value > y.value : x.value < y.value;
        const want = x.value === y.value ? "They are equal" : pickX ? norm(m[2]) : norm(m[3]);
        return onlyRight(p, (c) => norm(c) === want);
      }
      if ((m = q.match(/^([\d,.]+) = (\d+(?:\.\d+)?) × 10\^k\. What is k\?$/))) {
        const k = Math.round(Math.log10(ordinary(m[1]) / Number(m[2])));
        if (!same(Number(m[2]) * 10 ** k, ordinary(m[1]))) return "no whole power of 10 works";
        return expectAnswer(p, k);
      }
      if ((m = q.match(/^([\d,.]+) = 10\^k\. What is k\?$/))) {
        const k = Math.round(Math.log10(ordinary(m[1])));
        if (!same(10 ** k, ordinary(m[1]))) return "not a power of 10";
        return expectAnswer(p, k);
      }
      return "unread";
    },

    "pa-sci-notation-operations": (p) => {
      const q = norm(p.prompt);
      let m;
      if ((m = q.match(/^(Multiply|Divide|Add|Subtract) and write the answer in scientific notation: \((.+)\) [×÷+-] \((.+)\)$/))) {
        const x = sciOf(m[2]);
        const y = sciOf(m[3]);
        if (!x || !y) return "could not read the two numbers";
        const want = { Multiply: x.value * y.value, Divide: x.value / y.value, Add: x.value + y.value, Subtract: x.value - y.value }[m[1]]!;
        return onlyRight(p, (c) => {
          const s = sciOf(c);
          return proper(s) && same(s!.value, want);
        });
      }
      if ((m = q.match(/^How many times as large as (.+) is (.+)\?$/)) || (m = q.match(/^\w+'s phone has (.+) bytes of free space\. Each photo takes about (.+) bytes\. How many photos fit in the free space\?$/))) {
        const phone = q.includes("phone");
        const big = sciOf(phone ? m[1] : m[2]);
        const small = sciOf(phone ? m[2] : m[1]);
        if (!big || !small) return "could not read the two numbers";
        return expectAnswer(p, big.value / small.value);
      }
      if ((m = q.match(/^\((.+)\) ([×÷]) \((.+)\) = c × 10\^(-?\d+), where c is at least 1 and less than 10\. What is c\?$/))) {
        const x = sciOf(m[1]);
        const y = sciOf(m[3]);
        if (!x || !y) return "could not read the two numbers";
        const v = m[2] === "×" ? x.value * y.value : x.value / y.value;
        const c = v / 10 ** Number(m[4]);
        if (!(c >= 1 && c < 10)) return `c would be ${c}, outside 1 to 10`;
        return expectAnswer(p, Number(c.toPrecision(10)));
      }
      return "unread";
    },
  };
}
