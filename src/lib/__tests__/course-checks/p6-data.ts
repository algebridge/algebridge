import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Data Sets and Distributions. Each one reads the
   numbers from the prompt text and works the answer out its own way: the
   median by crossing off the smallest and largest values until the middle is
   left, the quartiles by counting positions in the ordered list, the MAD from
   the distances, and the question type from the words of the question. */

const norm = (t: string) => t.replace(/[−–]/g, "-");

const total = (v: number[]) => v.reduce((s, x) => s + x, 0);
const nums = (cells: string[]) => cells.map(Number);
const allFinite = (v: number[]) => v.length > 0 && v.every((x) => Number.isFinite(x));

/** Cross off the smallest and the largest again and again; what is left in the middle is the median. */
function crossOff(sorted: number[]): number {
  let lo = 0;
  let hi = sorted.length - 1;
  while (hi - lo > 1) {
    lo++;
    hi--;
  }
  return (sorted[lo] + sorted[hi]) / 2;
}

/** The value at a position counted from 1, halfway between two values when the position ends in .5. */
function at(sorted: number[], pos: number): number {
  const a = sorted[Math.floor(pos) - 1];
  const b = sorted[Math.ceil(pos) - 1];
  return (a + b) / 2;
}

/** Q1 and Q3 by position: the lower half's middle sits at (n + 1) / 4 for odd n and (n + 2) / 4 for even n, and Q3 mirrors it. */
function quarters(sorted: number[]): { q1: number; q3: number } {
  const n = sorted.length;
  const p = n % 2 === 1 ? (n + 1) / 4 : (n + 2) / 4;
  return { q1: at(sorted, p), q3: at(sorted, n + 1 - p) };
}

const sortedAsc = (v: number[]) => [...v].sort((a, b) => a - b);

/** Total distance of the values from a mean. */
function distances(v: number[], m: number): number {
  let d = 0;
  for (const x of v) d += x > m ? x - m : m - x;
  return d;
}

// A question that only a group can answer. Every statistical question in the bank has one of these words.
const GROUP = /\b(students|kids|players|families|games|friends|runners|classmates|teachers|books|songs|each|every)\b/i;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  return {
    "p6-statistical-questions": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^A statistical question is one where the answers are expected to vary\. Which of these is (NOT )?a statistical question\?$/))) {
        const not = !!m[1];
        return onlyRight(p, (c) => (not ? !GROUP.test(c) : GROUP.test(c)));
      }
      const tabs = tablesIn(t);
      if (tabs.length !== 1 || tabs[0].length !== 2) return "unread";
      const [top, bottom] = tabs[0];
      const counts = nums(bottom.cells);
      if (!allFinite(counts) || top.cells.length !== counts.length) return "unread";
      const tail = t.slice(t.lastIndexOf("]]") + 2).trim();
      const all = total(counts);
      const askTotal = /(were surveyed|were measured|did the team play|were at the pool|did the shop keep count|were checked)\?$/.test(tail);

      // A histogram: the top row holds bins like "20 to 29".
      if (top.cells.every((c) => /^\d+ to \d+$/.test(c))) {
        const bins = top.cells.map((c) => {
          const [lo, hi] = c.split(" to ").map(Number);
          return { lo, hi };
        });
        if (/^Which bin has the most /.test(tail)) {
          const best = counts.indexOf(Math.max(...counts));
          if (counts.filter((c) => c === counts[best]).length !== 1) return "the tallest bar is not clear";
          return onlyRight(p, (c) => c.startsWith(`${bins[best].lo} to ${bins[best].hi} `));
        }
        if (askTotal) return expectAnswer(p, all);
        if ((m = tail.match(/(?:fewer|shorter|younger) than (\d+)/))) {
          const n = Number(m[1]);
          if (!bins.some((b) => b.lo === n)) return "the cut-off is not the start of a bin";
          return expectAnswer(p, total(counts.filter((_, i) => bins[i].hi < n)));
        }
        if ((m = tail.match(/(\d+)\b[^.?]*?\bor (?:more|older)\b/))) {
          const n = Number(m[1]);
          if (!bins.some((b) => b.lo === n)) return "the cut-off is not the start of a bin";
          return expectAnswer(p, total(counts.filter((_, i) => bins[i].lo >= n)));
        }
        if ((m = tail.match(/(\d+) to (\d+)/))) {
          const i = bins.findIndex((b) => b.lo === Number(m![1]) && b.hi === Number(m![2]));
          if (i < 0) return "no bin matches the question";
          return expectAnswer(p, counts[i]);
        }
        return "unread";
      }

      // A dot plot or frequency table: the top row holds the values.
      const vals = nums(top.cells);
      if (!allFinite(vals)) return "unread";
      if (!/^(Dots|Frequency)$/.test(bottom.label)) return "unread";
      if (/in all\?$/.test(tail)) return expectAnswer(p, total(vals.map((v, i) => v * counts[i])));
      if (/most common/.test(tail)) {
        const best = counts.indexOf(Math.max(...counts));
        if (counts.filter((c) => c === counts[best]).length !== 1) return "the most common value is not clear";
        return expectAnswer(p, vals[best]);
      }
      if ((m = tail.match(/exactly (\d+)/))) {
        const i = vals.indexOf(Number(m[1]));
        return i < 0 ? "the value is not on the top row" : expectAnswer(p, counts[i]);
      }
      if ((m = tail.match(/(\d+) or more/))) {
        const k = Number(m[1]);
        return expectAnswer(p, total(counts.filter((_, i) => vals[i] >= k)));
      }
      if (askTotal) return expectAnswer(p, all);
      return "unread";
    },

    "p6-mean-mad": (p) => {
      const t = norm(p.prompt);
      const tabs = tablesIn(t);
      let m: RegExpMatchArray | null;

      // No table: a mean and a count are given, the total is asked.
      if (tabs.length === 0) {
        const first = t.match(/\d+/);
        const mean = t.match(/mean of (\d+)/);
        if (!first || !mean || !/in all\?$/.test(t)) return "unread";
        return expectAnswer(p, Number(first[0]) * Number(mean[1]));
      }
      const tab = tabs[0];

      // Three sets with the same mean: which is the most spread out or the closest together.
      if (tab.length === 3 && /(most spread out|closest together)\?$/.test(t)) {
        const mean = t.match(/mean of (\d+)/);
        if (!mean) return "unread";
        const M = Number(mean[1]);
        const rows = tab.map((r) => nums(r.cells));
        if (rows.some((r) => !allFinite(r) || total(r) !== M * r.length)) return "a set does not have the stated mean";
        const d = rows.map((r) => distances(r, M));
        const wantMost = /most spread out\?$/.test(t);
        const target = wantMost ? Math.max(...d) : Math.min(...d);
        if (d.filter((x) => x === target).length !== 1) return "no single set stands out";
        const name = tab[d.indexOf(target)].label;
        return onlyRight(p, (c) => c === name);
      }

      const last = nums(tab[tab.length - 1].cells);
      if (!allFinite(last)) return "unread";
      const n = last.length;

      if ((m = t.match(/mean of (\d+)[^.?]*? all (\d+) /))) {
        const T = Number(m[1]);
        const N = Number(m[2]);
        if (N !== n + 1) return "the count of values does not match the table";
        return expectAnswer(p, T * N - total(last));
      }
      if (/(does each friend get|does each player get|are on each plate|are in each bag|are in each jar)\?$/.test(t)) return expectAnswer(p, total(last) / n);
      if (/What is the mean .+\?$/.test(t)) return expectAnswer(p, total(last) / n);
      if (/What is the MAD/.test(t)) {
        const mean = total(last) / n;
        if (!Number.isInteger(mean)) return "the mean is not a whole number";
        const given = t.match(/The mean is (\d+) /);
        if (given && Number(given[1]) !== mean) return "the mean given in the prompt is wrong";
        const spread = distances(last, mean) / n;
        if (!Number.isInteger(spread)) return "the MAD is not a whole number";
        return expectAnswer(p, spread);
      }
      return "unread";
    },

    "p6-median-iqr": (p) => {
      const t = norm(p.prompt);
      const tabs = tablesIn(t);
      if (tabs.length !== 1) return "unread";
      const tab = tabs[0];
      let m: RegExpMatchArray | null;

      // A box plot's five numbers.
      if (tab.length === 5) {
        const want = ["Minimum", "Q1", "Median", "Q3", "Maximum"];
        if (tab.some((r, i) => r.label !== want[i] || r.cells.length !== 1)) return "unread";
        const f = tab.map((r) => Number(r.cells[0]));
        if (!allFinite(f) || f.some((x, i) => i > 0 && x <= f[i - 1])) return "the five numbers are not in order";
        if (/What is the IQR \(Q3 minus Q1\)\?$/.test(t)) return expectAnswer(p, f[3] - f[1]);
        if (/What is the range \(maximum minus minimum\)\?$/.test(t)) return expectAnswer(p, f[4] - f[0]);
        return "unread";
      }

      if (tab.length !== 1) return "unread";
      const vals = nums(tab[0].cells);
      if (!allFinite(vals)) return "unread";
      const s = sortedAsc(vals);
      const n = s.length;
      const odd = n % 2 === 1;
      const tail = t.slice(t.lastIndexOf("]]") + 2).trim();

      if (/^What is the median .+\?$/.test(tail)) return expectAnswer(p, crossOff(s));
      if (/^What is the range of the data \(the largest value minus the smallest\)\?$/.test(tail)) return expectAnswer(p, s[n - 1] - s[0]);

      if ((m = tail.match(/^(Q1|Q3) is the median of the (lower|upper) half of the data\.( Leave out the middle value\.)? What is (Q1|Q3)\?$/))) {
        if (m[1] !== m[4] || (m[1] === "Q1") !== (m[2] === "lower")) return "the quartile and the half do not match";
        if (odd !== !!m[3]) return "the note about the middle value does not match the number of values";
        const { q1, q3 } = quarters(s);
        return expectAnswer(p, m[1] === "Q1" ? q1 : q3);
      }
      if ((m = tail.match(/^The IQR is Q3 minus Q1, the medians of the upper and lower halves( \(leave out the middle value\))?\. What is the IQR\?$/))) {
        if (odd !== !!m[1]) return "the note about the middle value does not match the number of values";
        const { q1, q3 } = quarters(s);
        return expectAnswer(p, q3 - q1);
      }
      if (/^Which list gives the five-number summary \(minimum, Q1, median, Q3, maximum\) in order\?$/.test(tail)) {
        const { q1, q3 } = quarters(s);
        const key = [s[0], q1, crossOff(s), q3, s[n - 1]].join(", ");
        return onlyRight(p, (c) => c === key);
      }
      if ((m = tail.match(/^The mean is (-?[\d.]+) and the median is (-?[\d.]+)\. Which describes the typical .+ better, and why\?$/))) {
        const mean = total(vals) / n;
        const med = crossOff(s);
        if (Math.abs(mean - Number(m[1])) > 1e-9 || Math.abs(med - Number(m[2])) > 1e-9) return "the mean or median in the prompt is wrong";
        // One value far from the rest: its gap to its neighbor is more than twice the spread of the others.
        const spreadOthers = Math.max(s[n - 2] - s[1], 1);
        const highGap = s[n - 1] - s[n - 2];
        const lowGap = s[1] - s[0];
        if (!(highGap > 2 * spreadOthers || lowGap > 2 * spreadOthers)) return "no single value stands out";
        return onlyRight(p, (c) => c.startsWith("The median,"));
      }
      return "unread";
    },
  };
}
