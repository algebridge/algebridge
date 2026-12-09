import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/* Independent solvers for Arithmetic in Base Ten. Each one reads the numbers
   out of the prompt text and works the answer out with ordinary arithmetic
   rounded to 6 places, not with the digit-and-places bookkeeping the
   generators use. */

const NUM = /\d[\d,]*(?:\.\d+)?/g;
const toNum = (s: string) => Number(s.replace(/,/g, ""));
const numsIn = (t: string) => (t.match(NUM) ?? []).map(toNum);
const clean = (x: number) => Math.round(x * 1e6) / 1e6;
const norm = (t: string) => t.replace(/[\u2212\u2013]/g, "-");

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;

  /** The key (numeric card) or the one right choice (multiple choice) must equal `want`. */
  const finish = (p: any, want: number) => (p.type === "multiple-choice" ? onlyRight(p, (c: string) => close(Number(c), clean(want))) : expectAnswer(p, clean(want)));

  return {
    "p6-add-subtract-decimals": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^Find ([\d.]+) ([+-]) ([\d.]+)\.$/))) {
        const a = Number(m[1]);
        const b = Number(m[3]);
        if (m[2] === "-" && a < b) return "the difference would be negative";
        return finish(p, m[2] === "+" ? a + b : a - b);
      }
      const dollars = [...t.matchAll(/\$(\d+(?:\.\d+)?)/g)].map((x) => Number(x[1]));
      if (/spend in all\?$/.test(t)) return dollars.length >= 2 ? finish(p, dollars.reduce((s, v) => s + v, 0)) : "unread";
      if (/of change should/.test(t)) {
        const bill = t.match(/\$(\d+) bill/);
        if (!bill || dollars.length !== 2) return "unread";
        const cost = dollars[0];
        if (cost >= Number(bill[1])) return "the cost is more than the bill";
        return finish(p, Number(bill[1]) - cost);
      }
      if (/How many more dollars does/.test(t)) {
        if (dollars.length !== 2 || dollars[0] <= dollars[1]) return "unread";
        return finish(p, dollars[0] - dollars[1]);
      }
      if ((m = t.match(/in ([\d.]+) seconds\. \w+ \w+ it in ([\d.]+) seconds\. How many seconds faster was/))) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        if (a >= b) return "the first runner is not the faster one";
        return finish(p, b - a);
      }
      const withUnit = [...t.matchAll(/(\d+(?:\.\d+)?) (?:meters?|liters?|kilograms?)/g)].map((x) => Number(x[1]));
      if (/ are left\?$/.test(t)) {
        if (withUnit.length !== 2 || withUnit[0] <= withUnit[1]) return "unread";
        return finish(p, withUnit[0] - withUnit[1]);
      }
      if (/ have now\?$/.test(t)) return withUnit.length === 2 ? finish(p, withUnit[0] + withUnit[1]) : "unread";
      if (/ in all\?$/.test(t)) {
        const data = t.slice(0, t.lastIndexOf(". How"));
        const v = numsIn(data);
        return v.length === 3 ? finish(p, v[0] + v[1] + v[2]) : "unread";
      }
      return "unread";
    },

    "p6-multiply-decimals": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^Find ([\d.]+) × ([\d.]+)\.$/))) return finish(p, Number(m[1]) * Number(m[2]));
      const v = numsIn(t);
      if (/forgets the decimal point/.test(t)) {
        if (v.length !== 3) return "unread";
        const prod = v[0] * v[1];
        if (Math.round(prod * 100) !== v[2]) return "the digits in the prompt are not the product's digits";
        return finish(p, prod);
      }
      if (v.length !== 2) return "unread";
      return finish(p, v[0] * v[1]);
    },

    "p6-divide-decimals": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^Find ([\d.]+) ÷ ([\d.]+)\.$/))) return finish(p, Number(m[1]) / Number(m[2]));
      if ((m = t.match(/same answer as ([\d.]+) ÷ ([\d.]+)\?$/))) {
        const top = Number(m[1]);
        const bottom = Number(m[2]);
        return onlyRight(p, (c: string) => {
          const w = c.match(/^(\d+) ÷ (\d+)$/);
          if (!w) return false;
          // Both whole numbers, and the same quotient: a ÷ b = top ÷ bottom.
          return Math.abs(Number(w[1]) * bottom - top * Number(w[2])) < 1e-6 * Math.max(1, Number(w[1]) * bottom);
        });
      }
      const money = t.match(/\$(\d+(?:\.\d+)?)/);
      if (money) {
        // The bill or price is the total; the one other number is the count of friends or pounds.
        const rest = numsIn(t.replace(money[0], "").replace(/does 1 pound cost/, "does the pound cost"));
        if (rest.length !== 1 || rest[0] === 0) return "unread";
        return finish(p, Number(money[1]) / rest[0]);
      }
      const v = numsIn(t);
      if (v.length !== 2) return "unread";
      if (v[1] === 0) return "divides by zero";
      return finish(p, v[0] / v[1]);
    },
  };
}
