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

/** Algebra 1, unit data-statistics: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "center-spread": (p) => {
    let m;
    const nums = (t: string) => (t.match(/-?\d+/g) ?? []).map(Number);
    const sorted = (a: number[]) => [...a].sort((x, y) => x - y);
    const median = (a: number[]) => {
      const s = sorted(a);
      const n = s.length;
      return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    };
    // Quartiles with the median left out of both halves.
    const quartiles = (a: number[]) => {
      const s = sorted(a);
      return [median(s.slice(0, Math.floor(s.length / 2))), median(s.slice(Math.ceil(s.length / 2)))];
    };
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    // A data set shown as a one-row table.
    const row = () => {
      const t = tablesIn(p.prompt)[0];
      return t && t.length === 1 ? t[0].cells.map(Number) : null;
    };
    const decimal = (v: number) => (!Number.isInteger(v) && !/ Write your answer as a decimal\.$/.test(p.prompt) ? "a decimal answer with no instruction" : null);
    if (/Find the median, the middle value in order\.( Write your answer as a decimal\.)?$/.test(p.prompt)) {
      const d = row();
      if (!d) return "the data set is not a table";
      const v = median(d);
      return decimal(v) ?? expectAnswer(p, v);
    }
    if ((m = p.prompt.match(/^A student's (four|five|six) quiz scores, out of 50, are (.*)\. What is the mean \(the average\)\?$/))) {
      const v = nums(m[2]);
      if (v.length !== { four: 4, five: 5, six: 6 }[m[1] as "four"]) return "the count in words does not match the scores";
      return expectAnswer(p, mean(v));
    }
    if (/Find the interquartile range \(IQR\): Q3 − Q1, the spread of the middle half of the data\.$/.test(p.prompt)) {
      const d = row();
      if (!d) return "the data set is not a table";
      const [q1, q3] = quartiles(d);
      return expectAnswer(p, q3 - q1);
    }
    if (/Find the upper fence: Q3 plus 1\.5 times the IQR\. Values above it are outliers\.( Write your answer as a decimal\.)?$/.test(p.prompt)) {
      const d = row();
      if (!d) return "the data set is not a table";
      const [q1, q3] = quartiles(d);
      const fence = q3 + 1.5 * (q3 - q1);
      return decimal(fence) ?? expectAnswer(p, fence);
    }
    if ((m = p.prompt.match(/ The (\d+) is an outlier \(far from the rest\)\. How much does the mean go down when it is removed\?$/))) {
      const v = row();
      if (!v) return "the data set is not a table";
      const at = v.indexOf(+m[1]);
      if (at < 0 || +m[1] !== Math.max(...v)) return "the outlier named is not the data's largest value";
      return expectAnswer(p, mean(v) - mean(v.filter((_, k) => k !== at)));
    }
    if ((m = p.prompt.match(/^Four test scores out of 50 are (.*)\. What fifth score makes the mean \(average\) exactly (\d+)\?$/))) {
      const v = nums(m[1]);
      return expectAnswer(p, 5 * +m[2] - v.reduce((x, y) => x + y, 0));
    }
    return "unread";
  },
  "trend-lines": (p) => {
    let m;
    const n = (t: string) => +t.replace(/,/g, "");
    const head = p.prompt.match(/^The line of fit, a line that follows the trend, for .+? is y = (.*?)\. (.*)$/);
    if (head) {
      const [, line, q] = head;
      if ((m = q.match(/^(?:What|How many) .+ does the line predict when x = (-?\d+)\?( Write your answer as a decimal\.)?$/))) {
        const y = evaluate(line, { x: +m[1] });
        if (!Number.isInteger(Math.round(y * 1e9) / 1e9) && !m[2]) return "a decimal answer with no instruction";
        return expectAnswer(p, y);
      }
      if ((m = q.match(/^(?:How many hours of studying does the line say gives a score of|After how many weeks does the line predict a height of|At what age, in years, does the line predict a price of|At what temperature, in °F, does the line predict) \$?(-?[\d,.]+)(?: cm| cups sold)?\?$/))) return expectAnswer(p, solveLinear(line, String(n(m[1]))));
      if ((m = q.match(/^The slope, (-?[\d,.]+), is the number multiplying x\. What does it tell you\?$/))) {
        const slope = lineOf("y = " + line)!.m;
        if (!close(slope, n(m[1]))) return "the slope named is not the line's";
        return onlyRight(p, (c) => {
          const f = c.match(/goes (up|down) about ([\d,.]+) .+ for each extra/);
          return !!f && (f[1] === "up") === slope > 0 && close(n(f[2]), Math.abs(slope));
        });
      }
      const miss = [
        /^A student studied (\d+) hours and scored ([\d,.]+)\./,
        /^A plant (\d+) weeks old measured ([\d,.]+) cm\./,
        /^A (\d+)-year-old car sold for \$([\d,.]+)\./,
        /^On a (\d+)°F day the stand sold ([\d,.]+) cups\./,
      ];
      for (const re of miss) {
        if ((m = q.match(re))) {
          if (!/ Find the residual: actual minus predicted\.$/.test(q)) return "unread";
          return expectAnswer(p, n(m[2]) - evaluate(line, { x: +m[1] }));
        }
      }
      return "unread";
    }
    if ((m = p.prompt.match(/^Four data sets have correlation coefficients \(r, how closely points follow a straight line\): (.*)\. Which shows the strongest linear relationship\?$/))) {
      const rs = (m[1].match(/-?\d*\.\d+/g) ?? []).map(Number);
      const best = rs.reduce((b, r) => (Math.abs(r) > Math.abs(b) ? r : b));
      if (rs.filter((r) => Math.abs(r) === Math.abs(best)).length !== 1) return "two coefficients tie for strongest";
      return onlyRight(p, (c) => c === `r = ${best}`);
    }
    if ((m = p.prompt.match(/^The correlation coefficient, r, tells how closely points follow a straight line\. The correlation between .+ in a data set is r = (-?[\d.]+)\. What does it show\?$/))) {
      const r = +m[1];
      const want = `A ${Math.abs(r) >= 0.7 ? "strong" : "weak"} ${r > 0 ? "positive" : "negative"} linear relationship`;
      return onlyRight(p, (c) => c === want);
    }
    if ((m = p.prompt.match(/^The correlation coefficient, r, tells how closely points follow a straight line\. In a data set, .+ and .+ have r = ([\d.]+)\. Which conclusion is sound\?$/))) return onlyRight(p, (c) => /may drive both/.test(c));
    return "unread";
  },
  "two-way-tables": (p) => {
    // The counts are a table: a header row naming the two groups, then one row per answer.
    const t = tablesIn(p.prompt)[0];
    if (!t || t.length !== 3) return "unread";
    const [g0, g1] = t[0].cells;
    const [a, c] = t[1].cells.map(Number);
    const [b, d] = t[2].cells.map(Number);
    const q = p.prompt.slice(p.prompt.indexOf("]]") + 3);
    const T = a + b + c + d;
    let k;
    if ((k = q.match(new RegExp(`^What fraction of all the students are ${g1} who .+\\? Write it as a fraction\\.$`)))) return expectAnswer(p, c / T);
    if ((k = q.match(/^What fraction of all the students .+\? Write it as a fraction\.$/))) return expectAnswer(p, (a + c) / T);
    if ((k = q.match(new RegExp(`^What fraction of the ${g0} .+\\? Write it as a fraction\\.$`)))) return expectAnswer(p, a / (a + b));
    if ((k = q.match(new RegExp(`^Of the students who .+, what fraction are ${g1}\\? Write it as a fraction\\.$`)))) return expectAnswer(p, c / (a + c));
    if ((k = q.match(/^Which group has the greater share of its own students who .+\?$/))) {
      const [r0, r1] = [a / (a + b), c / (c + d)];
      if (close(r0, r1)) return "the shares are equal";
      return onlyRight(p, (ch) => ch === `The ${r0 > r1 ? g0 : g1}`);
    }
    return "unread";
  },
};
