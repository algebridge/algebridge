import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/*
 * Independent solvers for the Conditional Probability unit (IM Geometry 8).
 * Each one reads the card's text, rebuilds the sample space or the table
 * itself, and counts or computes the probability without the generator.
 */

/** "3/8", "1", "0" → a number; anything else → null. */
function readFrac(text: string): { n: number; d: number } | null {
  const s = String(text).trim();
  let m = s.match(/^(\d+)\/(\d+)$/);
  if (m) return Number(m[2]) > 0 ? { n: Number(m[1]), d: Number(m[2]) } : null;
  m = s.match(/^(\d+)$/);
  return m ? { n: Number(m[1]), d: 1 } : null;
}

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return Math.abs(a);
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** A choice that is the fraction `want` written in lowest terms. */
function isLowestFrac(choice: string, want: number): boolean {
  const f = readFrac(choice);
  return !!f && gcd(f.n, f.d) === 1 && near(f.n / f.d, want);
}

/** A card event: "an even number", "a multiple of 4", "a number greater than 9", "a number less than 5". */
function cardEvent(text: string): ((n: number) => boolean) | null {
  const t = text.trim();
  if (t === "an even number") return (n) => n % 2 === 0;
  if (t === "an odd number") return (n) => n % 2 !== 0;
  let m;
  if ((m = t.match(/^a multiple of (\d+)$/))) return (n) => n % Number(m[1]) === 0;
  if ((m = t.match(/^a number greater than (\d+)$/))) return (n) => n > Number(m[1]);
  if ((m = t.match(/^a number less than (\d+)$/))) return (n) => n < Number(m[1]);
  return null;
}

/** The survey phrases and the short table labels they stand for (rows are the first attribute, columns the second). */
const PHRASES: Record<string, { row?: string; col?: string }> = {
  "play a sport": { row: "Sport" }, "play no sport": { row: "No sport" }, "have a pet": { col: "Yes" }, "have no pet": { col: "No" },
  "ride the bus": { row: "Bus" }, "walk or bike": { row: "Walk" }, "eat breakfast": { col: "Yes" }, "skip breakfast": { col: "No" },
  "are in 9th grade": { row: "9th" }, "are in 10th grade": { row: "10th" }, "like video games": { col: "Video" }, "like board games": { col: "Board" },
  "bought a drink": { row: "Drink" }, "bought no drink": { row: "No drink" }, "bought a snack": { col: "Yes" }, "bought no snack": { col: "No" },
  "read for fun": { row: "Read" }, "do not read": { row: "No read" }, "play an instrument": { col: "Yes" }, "do not play one": { col: "No" },
  "chose swimming": { row: "Swim" }, "chose hiking": { row: "Hike" }, "sleep in a cabin": { col: "Cabin" }, "sleep in a tent": { col: "Tent" },
  "have a job": { row: "Job" }, "have no job": { row: "No job" }, "drive to school": { col: "Yes" }, "do not drive": { col: "No" },
};

/** The two-way table of a survey: counts keyed by [row label, column label]; phrases are turned into labels by `label`. */
function readGroups(prompt: string): { count: (f: string, s: string) => number; firsts: string[]; seconds: string[]; total: number; stated: number; label: (phrase: string) => string } | null {
  const m = prompt.match(/^Made-up survey of (\d+) [a-z ]+: \[\[/);
  const tables = tablesIn(prompt);
  if (!m || tables.length !== 1) return null;
  const [head, ...body] = tables[0];
  if (head.cells.length !== 2 || body.length !== 2) return null;
  const rows: { n: number; f: string; s: string }[] = [];
  for (const r of body) {
    for (let j = 0; j < 2; j++) {
      if (!/^\d+$/.test(r.cells[j])) return null;
      rows.push({ n: Number(r.cells[j]), f: r.label, s: head.cells[j] });
    }
  }
  const firsts = body.map((r) => r.label);
  const seconds = head.cells;
  const count = (f: string, s: string) => rows.filter((r) => r.f === f && r.s === s).reduce((a, r) => a + r.n, 0);
  const label = (phrase: string) => {
    const x = PHRASES[phrase];
    return x ? (x.row ?? x.col ?? phrase) : phrase;
  };
  return { count, firsts, seconds, total: rows.reduce((a, r) => a + r.n, 0), stated: Number(m[1]), label };
}

/** P(target | given) from the groups, whichever attribute each phrase belongs to. */
function tableConditional(g: NonNullable<ReturnType<typeof readGroups>>, given: string, target: string): number | null {
  if (g.firsts.includes(given) && g.seconds.includes(target)) {
    const all = g.seconds.reduce((a, s) => a + g.count(given, s), 0);
    return g.count(given, target) / all;
  }
  if (g.seconds.includes(given) && g.firsts.includes(target)) {
    const all = g.firsts.reduce((a, f) => a + g.count(f, given), 0);
    return g.count(target, given) / all;
  }
  return null;
}

/** The probability of a phrase across the whole survey. */
function tableMarginal(g: NonNullable<ReturnType<typeof readGroups>>, phrase: string): number | null {
  if (g.firsts.includes(phrase)) return g.seconds.reduce((a, s) => a + g.count(phrase, s), 0) / g.total;
  if (g.seconds.includes(phrase)) return g.firsts.reduce((a, f) => a + g.count(f, phrase), 0) / g.total;
  return null;
}

const DICE: [number, number][] = [];
for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) DICE.push([a, b]);

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  return {
    "geo-probability-basics": (p) => {
      let m;
      if ((m = p.prompt.match(/^Two fair six-sided dice are rolled\. What is the probability that the sum is (at least |less than )?(\d+)\? Write it as a fraction\.$/))) {
        const S = Number(m[2]);
        const fits = (s: number) => (m[1] === "at least " ? s >= S : m[1] === "less than " ? s < S : s === S);
        return expectAnswer(p, DICE.filter(([a, b]) => fits(a + b)).length / 36);
      }
      if ((m = p.prompt.match(/^A fair coin is flipped (\d+) times\. What is the probability of getting (?:exactly (\d+) heads?|(at least one head))\? Write it as a fraction\.$/))) {
        const n = Number(m[1]);
        let hits = 0;
        for (let mask = 0; mask < 2 ** n; mask++) {
          let heads = 0;
          for (let j = 0; j < n; j++) if (mask & (1 << j)) heads++;
          if (m[3] ? heads >= 1 : heads === Number(m[2])) hits++;
        }
        return expectAnswer(p, hits / 2 ** n);
      }
      if ((m = p.prompt.match(/^A spinner has (\d+) equal sections: (\d+) (\w+), (\d+) (\w+), and (\d+) (\w+)\. What is the probability that it (does not land|lands) on (\w+)\? Write it as a fraction in lowest terms\.$/))) {
        const n = Number(m[1]);
        const parts: Record<string, number> = { [m[3]]: Number(m[2]), [m[5]]: Number(m[4]), [m[7]]: Number(m[6]) };
        if (Number(m[2]) + Number(m[4]) + Number(m[6]) !== n) return "the sections do not add up";
        if (!(m[9] in parts)) return "the asked color is not on the spinner";
        const want = m[8] === "lands" ? parts[m[9]] / n : 1 - parts[m[9]] / n;
        return onlyRight(p, (c) => isLowestFrac(c, want));
      }
      if ((m = p.prompt.match(/^A coin is flipped (twice|3 times), and then a spinner with (\d+) equal sections is spun once\. How many different results are possible in total \(the sample space\)\?$/))) {
        return expectAnswer(p, (m[1] === "twice" ? 4 : 8) * Number(m[2]));
      }
      if ((m = p.prompt.match(/^A [A-Za-z ]+ offers (.+)\. A (\w+) uses exactly one of each\. How many different \w+ are possible\?$/))) {
        const counts = [...m[1].matchAll(/(\d+) [a-z]+/g)].map((x) => Number(x[1]));
        if (counts.length < 2) return "could not read the menu";
        return expectAnswer(p, counts.reduce((a, b) => a * b, 1));
      }
      if ((m = p.prompt.match(/^A bag holds (\d+) (\w+), (\d+) (\w+), and (\d+) (\w+) marbles\. One marble is drawn at random\. What is the probability that it is (not )?(\w+)\? Write it as a percent\.$/))) {
        const bag: Record<string, number> = { [m[2]]: Number(m[1]), [m[4]]: Number(m[3]), [m[6]]: Number(m[5]) };
        const total = Number(m[1]) + Number(m[3]) + Number(m[5]);
        if (!(m[8] in bag)) return "the asked color is not in the bag";
        const share = bag[m[8]] / total;
        return expectAnswer(p, 100 * (m[7] ? 1 - share : share));
      }
      if ((m = p.prompt.match(/^In a made-up model, the probability that (.+) is (\d(?:\.\d+)?)\. What is the probability that (.+)\? Write it as a decimal\.$/))) {
        if (!/\b(not|misses)\b/.test(m[3])) return "the question is not the complement";
        const q = Number(m[2]);
        if (!(q >= 0 && q <= 1)) return "the probability is not between 0 and 1";
        return expectAnswer(p, 1 - q);
      }
      return "unread";
    },

    "geo-conditional-probability": (p) => {
      let m;
      if ((m = p.prompt.match(/ Given that they (.+), what is the chance they (.+)\? Give a fraction( in lowest terms)?\.$/))) {
        const g = readGroups(p.prompt);
        if (!g) return "unread";
        if (g.total !== g.stated) return `the groups add to ${g.total}, the survey says ${g.stated}`;
        const want = tableConditional(g, g.label(m[1]), g.label(m[2]));
        if (want === null) return "the phrases do not match the groups";
        return p.type === "multiple-choice" ? onlyRight(p, (c) => isLowestFrac(c, want)) : expectAnswer(p, want);
      }
      if ((m = p.prompt.match(/^A bag holds (\d+) (\w+) and (\d+) (\w+) (\w+)\. Two are drawn, one at a time, without putting the first back\. What is the chance (?:both are (\w+)|the first is (\w+) and the second is (\w+))\? Give a fraction\.$/))) {
        const items: string[] = [...Array(Number(m[1])).fill(m[2]), ...Array(Number(m[3])).fill(m[4])];
        let hits = 0;
        let all = 0;
        for (let x = 0; x < items.length; x++)
          for (let y = 0; y < items.length; y++) {
            if (x === y) continue;
            all++;
            if (m[6] ? items[x] === m[6] && items[y] === m[6] : items[x] === m[7] && items[y] === m[8]) hits++;
          }
        return expectAnswer(p, hits / all);
      }
      if ((m = p.prompt.match(/^In a made-up model, (\d+)% of .+? and (\d+)% of those .+\. What is the chance .+\? Give a decimal\.$/))) {
        return expectAnswer(p, (Number(m[1]) / 100) * (Number(m[2]) / 100));
      }
      if ((m = p.prompt.match(/^In a made-up town, a (\w+) (.+?) with probability ([\d.]+), (.+?) with ([\d.]+), and (.+?) with ([\d.]+)\. Given that a \1 (.+?), what is the chance \1 (.+?)\? Give a decimal\.$/))) {
        const [pa, pb, j] = [Number(m[3]), Number(m[5]), Number(m[7])];
        if (j > Math.min(pa, pb) + 1e-9 || pa + pb - j > 1 + 1e-9) return "these probabilities cannot all be true";
        if (m[8] === m[9]) return "the condition names the same event";
        const prob: Record<string, number> = { [m[2]]: pa, [m[4]]: pb };
        if (!(m[8] in prob) || !(m[9] in prob)) return "the question names other events";
        return expectAnswer(p, j / prob[m[8]]);
      }
      if ((m = p.prompt.match(/^Two fair six-sided dice, one red and one blue, are rolled\. Given that (?:the sum is (\d+), what is the chance the red die shows (\d+)|the red die shows (\d+), what is the chance the sum is (at least )?(\d+))\? Give a fraction\.$/))) {
        const given = m[1] ? DICE.filter(([a, b]) => a + b === Number(m[1])) : DICE.filter(([a]) => a === Number(m[3]));
        const hit = m[1] ? given.filter(([a]) => a === Number(m[2])) : given.filter(([a, b]) => (m[4] ? a + b >= Number(m[5]) : a + b === Number(m[5])));
        if (!given.length) return "the condition cannot happen";
        return expectAnswer(p, hit.length / given.length);
      }
      return "unread";
    },

    "geo-independence-addition": (p) => {
      let m;
      if ((m = p.prompt.match(/^In a made-up town, a (\w+) (.+?) with probability ([\d.]+), (.+?) with ([\d.]+), and (.+?) with ([\d.]+)\. What is the chance a \1 (.+?) or (.+?), or both\? Give a decimal\.$/))) {
        const [a, b, c] = [Number(m[3]), Number(m[5]), Number(m[7])];
        if (m[8] !== m[2] || m[9] !== m[4]) return "the question names other events";
        if (c > Math.min(a, b) || a + b - c > 1 + 1e-9) return "these probabilities cannot all be true";
        return expectAnswer(p, a + b - c);
      }
      if ((m = p.prompt.match(/^Cards numbered 1 to (\d+) are shuffled and one is drawn\. What is the chance the card shows (.+?) or (.+)\? Give a fraction\.$/))) {
        const N = Number(m[1]);
        const A = cardEvent(m[2]);
        const B = cardEvent(m[3]);
        if (!A || !B) return "unread";
        let hits = 0;
        for (let x = 1; x <= N; x++) if (A(x) || B(x)) hits++;
        return expectAnswer(p, hits / N);
      }
      if ((m = p.prompt.match(/^Cards numbered 1 to (\d+) are shuffled and one is drawn\. Event A: the card shows (.+)\. Event B: the card shows (.+)\. Are A and B mutually exclusive \(no card fits both\)\?$/))) {
        const N = Number(m[1]);
        const A = cardEvent(m[2]);
        const B = cardEvent(m[3]);
        if (!A || !B) return "unread";
        const shared: number[] = [];
        for (let x = 1; x <= N; x++) if (A(x) && B(x)) shared.push(x);
        return onlyRight(p, (c) => {
          const t = c.trim();
          if (t === "Yes. No card fits both events.") return shared.length === 0;
          const k = t.match(/^No\. Card (\d+) fits both events\.$/);
          return !!k && shared.includes(Number(k[1]));
        });
      }
      if ((m = p.prompt.match(/ A: they (.+)\. B: they (.+)\. Are A and B independent \(does B change A's chance\)\?$/))) {
        const g = readGroups(p.prompt);
        if (!g) return "unread";
        if (g.total !== g.stated) return `the groups add to ${g.total}, the survey says ${g.stated}`;
        const cond = tableConditional(g, g.label(m[2]), g.label(m[1]));
        const marg = tableMarginal(g, g.label(m[1]));
        if (cond === null || marg === null) return "the events do not match the groups";
        const independent = near(cond, marg);
        return onlyRight(p, (c) => {
          const k = c.trim().match(/^(Yes|No)\. P\(A \| B\) = (\S+) and P\(A\) = (\S+)\.$/);
          if (!k) return false;
          const fc = readFrac(k[2]);
          const fm = readFrac(k[3]);
          return !!fc && !!fm && near(fc.n / fc.d, cond) && near(fm.n / fm.d, marg) && (k[1] === "Yes") === independent;
        });
      }
      if ((m = p.prompt.match(/^(.+?\.) (.+?) with chance ([\d.]+) and (.+?) with ([\d.]+), and they are independent \(neither affects the other\)\. What is the chance that (.+)\? Give a decimal\.$/))) {
        const [a, b] = [Number(m[3]), Number(m[5])];
        const asked = m[6];
        // "both ..." asks for P(A and B); "at least one ..." asks for P(A or B).
        if (/^both /.test(asked)) return expectAnswer(p, a * b);
        if (/^(?:at least one|one or both) /.test(asked)) return expectAnswer(p, 1 - (1 - a) * (1 - b));
        return "could not tell and from or";
      }
      if ((m = p.prompt.match(/^In a made-up town, a (\w+) (.+?) with probability ([\d.]+) and (.+?) with ([\d.]+)\. A \1 \2 or \4, or both, with ([\d.]+)\. What is the chance a \1 (.+?)\? Give a decimal\.$/))) {
        const [a, b, o] = [Number(m[3]), Number(m[5]), Number(m[6])];
        const both = a + b - o;
        if (both < -1e-9 || both > Math.min(a, b) + 1e-9 || o > 1) return "these probabilities cannot all be true";
        if (!/ both$/.test(m[7]) && !/^(takes|plays|has|orders|does) both$/.test(m[7])) return "the question does not ask for both";
        return expectAnswer(p, both);
      }
      return "unread";
    },
  };
}
