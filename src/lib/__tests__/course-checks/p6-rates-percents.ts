import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Unit Rates and Percentages. Each one reads the
   numbers out of the prompt text and works the answer out its own way: a
   scale factor for conversions, "how much for one" for rates, and a
   fraction of 100 for percents. */

const num = (s: string) => Number(s);
const NUM = "(\\d+(?:\\.\\d+)?)";
const tidy = (x: number) => Math.round(x * 1e6) / 1e6;

/** "feet" to "foot", "miles" to "mile": the way a singular unit is written after "per". */
const singular = (u: string) => (u === "feet" ? "foot" : u.endsWith("ies") ? `${u.slice(0, -3)}y` : u.replace(/s$/, ""));

/** A proportional table with one "?": every known column has the same ratio of the second row to the first. */
function tableAnswer(prompt: string): number | string {
  const tab = tablesIn(prompt)[0];
  if (!tab || tab.length !== 2) return "could not read the table";
  const [top, bottom] = tab;
  const spots = top.cells.concat(bottom.cells).filter((c) => c === "?").length;
  if (spots !== 1) return "not exactly one ?";
  const ratios: number[] = [];
  let at = -1;
  top.cells.forEach((c, i) => {
    if (c === "?" || bottom.cells[i] === "?") at = i;
    else ratios.push(num(bottom.cells[i]) / num(c));
  });
  if (ratios.length < 2 || ratios.some((r) => !Number.isFinite(r))) return "could not read the known columns";
  if (ratios.some((r) => Math.abs(r - ratios[0]) > 1e-9)) return "the known columns do not share one ratio";
  const k = ratios[0];
  return top.cells[at] === "?" ? num(bottom.cells[at]) / k : num(top.cells[at]) * k;
}

/** "36 miles in 3 hours" read from a sentence. */
function ratePair(text: string): { a: number; u1: string; b: number; u2: string } | null {
  const m = text.match(new RegExp(`${NUM} (\\w+) in ${NUM} (\\w+)\\.`));
  return m ? { a: num(m[1]), u1: m[2], b: num(m[3]), u2: m[4] } : null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;

  const answerNumber = (p: any, want: number) =>
    p.type === "multiple-choice" ? onlyRight(p, (c) => /^\d+(\.\d+)?$/.test(c) && close(num(c), want)) : expectAnswer(p, tidy(want));

  return {
    "p6-unit-conversion": (p) => {
      const t: string = p.prompt;
      // A table to complete.
      if (/What number replaces the \? in the table\?$/.test(t)) {
        const v = tableAnswer(t);
        return typeof v === "string" ? v : expectAnswer(p, tidy(v));
      }
      // Two conversions in a row.
      let m = t.match(new RegExp(`^(.*?)${NUM} \\w+[^.]*\\. Use 1 (\\w+) = (\\d+) (\\w+) and 1 (\\w+) = (\\d+) (\\w+)\\. How many (\\w+) is that\\?$`));
      if (m) {
        if (singular(m[5]) !== m[6]) return "the second fact does not start where the first ends";
        if (m[9] !== m[8]) return "the question does not ask for the last unit";
        return expectAnswer(p, num(m[2]) * num(m[4]) * num(m[7]));
      }
      // One conversion fact.
      const fact = t.match(/Use 1 (\w+) = (\d+) (\w+)\./);
      if (!fact) return "unread";
      const f = num(fact[2]);
      const smallWord = fact[3];
      const before = t.slice(0, t.indexOf(" Use 1 "));
      // Which plan.
      if ((m = t.match(/To find how many (\w+) that is, which plan is best\?$/))) {
        const nums = before.match(new RegExp(NUM, "g"));
        if (!nums || nums.length !== 1) return "unread";
        const N = num(nums[0]);
        const toSmall = m[1] === smallWord;
        return onlyRight(p, (c) => {
          const x = c.match(new RegExp(`^(Multiply|Divide) ${NUM} by ${NUM}\\. The answer will be (bigger|smaller) than ${NUM}\\.$`));
          if (!x) return false;
          return x[1] === (toSmall ? "Multiply" : "Divide") && x[4] === (toSmall ? "bigger" : "smaller") && num(x[2]) === N && num(x[3]) === f && num(x[5]) === N;
        });
      }
      // Who has more.
      if (/\. (Whose|Who) [^.]*\?$/.test(t)) {
        const people = before.split(/(?<=\.) (?=[A-Z])/).map((s) => {
          const nm = s.match(/^([A-Z][a-z]+)/);
          const q = s.match(new RegExp(`${NUM} ([a-z]+)`));
          return nm && q ? { name: nm[1], inSmall: q[2] === smallWord ? num(q[1]) : num(q[1]) * f } : null;
        });
        if (people.length !== 2 || people.some((x) => !x)) return "could not read the two people";
        const [u, v] = people as { name: string; inSmall: number }[];
        const want = u.inSmall === v.inSmall ? "They are the same." : u.inSmall > v.inSmall ? u.name : v.name;
        return onlyRight(p, (c) => c === want);
      }
      // One quantity, one question.
      const ask = t.match(/How many (\w+) is that\?$/);
      const nums = before.match(new RegExp(NUM, "g"));
      if (!ask || !nums || nums.length !== 1) return "unread";
      const q = num(nums[0]);
      return answerNumber(p, ask[1] === smallWord ? q * f : q / f);
    },

    "p6-unit-rates": (p) => {
      const t: string = p.prompt;
      let m: RegExpMatchArray | null;
      if (/What number replaces the \? in the table\?$/.test(t)) {
        const v = tableAnswer(t);
        return typeof v === "string" ? v : expectAnswer(p, tidy(v));
      }
      // Price of one.
      if ((m = t.match(new RegExp(`^[A-Z][a-z]+ buys ${NUM} .* for \\$${NUM}\\. What is the price of 1 .*, in dollars\\?$`)))) {
        return expectAnswer(p, tidy(num(m[2]) / num(m[1])));
      }
      // Better deal.
      if ((m = t.match(new RegExp(`^At Store A, ${NUM} .*? cost \\$${NUM}\\. At Store B, ${NUM} .*? cost \\$${NUM}\\. Which store has the better deal`)))) {
        const a = num(m[2]) / num(m[1]);
        const b = num(m[4]) / num(m[3]);
        const want = Math.abs(a - b) < 1e-9 ? "They are the same deal." : a < b ? "Store A" : "Store B";
        return onlyRight(p, (c) => c === want);
      }
      // Scale up a price.
      if ((m = t.match(new RegExp(`^At the store, ${NUM} .*? cost \\$${NUM}\\. At that price, how many dollars do ${NUM} .* cost\\?$`)))) {
        return expectAnswer(p, tidy((num(m[2]) / num(m[1])) * num(m[3])));
      }
      // Scale up a rate.
      if ((m = t.match(new RegExp(`${NUM} (\\w+) in ${NUM} (\\w+)\\. At that rate, how many (\\w+) in ${NUM} (\\w+)\\?$`)))) {
        if (m[5] !== m[2] || m[7] !== m[4]) return "the question uses other units than the sentence";
        return expectAnswer(p, tidy((num(m[1]) / num(m[3])) * num(m[6])));
      }
      // The unit rate, either way around.
      if ((m = t.match(/How many (\w+) per (\w+) is that\?$/))) {
        const r = ratePair(t);
        if (!r) return "unread";
        if (m[1] === r.u1 && singular(r.u2) === m[2]) return expectAnswer(p, tidy(r.a / r.b));
        if (m[1] === r.u2 && singular(r.u1) === m[2]) return expectAnswer(p, tidy(r.b / r.a));
        return "the question uses other units than the sentence";
      }
      // Which statement is true.
      if (/Which statement is true\?$/.test(t)) {
        const r = ratePair(t);
        if (!r) return "unread";
        return onlyRight(p, (c) => {
          const x = c.match(new RegExp(`^The unit rate is ${NUM} (\\w+) per (\\w+)\\.$`));
          if (!x) return false;
          const v = num(x[1]);
          const rightWay = x[2] === r.u1 && x[3] === singular(r.u2) && close(v, r.a / r.b);
          const otherWay = x[2] === r.u2 && x[3] === singular(r.u1) && close(v, r.b / r.a);
          return rightWay || otherWay;
        });
      }
      // Who is faster.
      const people = [...t.matchAll(new RegExp(`([A-Z][a-z]+)(?:'s)? [^.]*?${NUM} \\w+ in ${NUM} \\w+\\.`, "g"))];
      if (people.length === 2 && /^(Who|Whose)\b.*\?$/.test(t.slice(t.lastIndexOf(". ") + 2))) {
        const [u, v] = people.map((x) => ({ name: x[1], rate: num(x[2]) / num(x[3]) }));
        const want = Math.abs(u.rate - v.rate) < 1e-9 ? "They go at the same rate." : u.rate > v.rate ? u.name : v.name;
        return onlyRight(p, (c) => c === want);
      }
      return "unread";
    },

    "p6-percentages": (p) => {
      const t: string = p.prompt;
      let m: RegExpMatchArray | null;
      if (/What number replaces the \? in the table\?$/.test(t)) {
        const v = tableAnswer(t);
        return typeof v === "string" ? v : expectAnswer(p, tidy(v));
      }
      // Two sales.
      if ((m = t.match(new RegExp(`Store A takes ${NUM}% off a \\$${NUM} .*? Store B takes ${NUM}% off a \\$${NUM} `)))) {
        const a = (num(m[1]) * num(m[2])) / 100;
        const b = (num(m[3]) * num(m[4])) / 100;
        const want = a === b ? "They take off the same amount." : a > b ? "Store A" : "Store B";
        return onlyRight(p, (c) => c === want);
      }
      const pctTokens = [...t.matchAll(new RegExp(`${NUM}%`, "g"))];
      // What percent: no percent in the prompt, a part and a whole.
      if (pctTokens.length === 0 && /What percent/.test(t)) {
        const all = (t.match(new RegExp(NUM, "g")) ?? []).map(num);
        if (all.length !== 2) return "unread";
        const pct = (100 * Math.min(...all)) / Math.max(...all);
        return p.type === "multiple-choice" ? onlyRight(p, (c) => /^\d+(\.\d+)?%$/.test(c) && close(num(c.slice(0, -1)), pct)) : expectAnswer(p, tidy(pct));
      }
      if (pctTokens.length !== 1) return "unread";
      const pct = num(pctTokens[0][1]);
      const rest = t.replace(pctTokens[0][0], " ");
      const others = (rest.match(new RegExp(NUM, "g")) ?? []).map(num);
      if (others.length !== 1) return "unread";
      const X = others[0];
      // A quick plan.
      if (/Which is a quick way to find/.test(t)) {
        const d = 100 / pct;
        return onlyRight(p, (c) => c === `Divide ${X} by ${d}`);
      }
      // The percent is of the whole, which is asked for.
      if (/(?:That is|That was|which is) \d+(?:\.\d+)?% of/.test(t)) return expectAnswer(p, tidy((100 * X) / pct));
      // The percent is of a whole, and the part is asked for.
      return expectAnswer(p, tidy((pct * X) / 100));
    },
  };
}
