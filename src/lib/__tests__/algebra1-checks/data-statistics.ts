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
    if ((m = p.prompt.match(/^Find the median of ([\d, ]+)\.( Write your answer as a decimal\.)?$/))) {
      const v = median(nums(m[1]));
      if (!Number.isInteger(v) && !m[2]) return "a decimal answer with no instruction";
      return expectAnswer(p, v);
    }
    if ((m = p.prompt.match(/^(Four|Five|Six) quiz scores are (.*)\. What is the mean score\?$/))) {
      const v = nums(m[2]);
      if (v.length !== { Four: 4, Five: 5, Six: 6 }[m[1] as "Four"]) return "the count in words does not match the scores";
      return expectAnswer(p, mean(v));
    }
    if ((m = p.prompt.match(/^Find the interquartile range \(IQR\) of ([\d, ]+)\.$/))) {
      const [q1, q3] = quartiles(nums(m[1]));
      return expectAnswer(p, q3 - q1);
    }
    if ((m = p.prompt.match(/^For the data ([\d, ]+), what is the upper fence: Q3 plus 1\.5 times the IQR\? Values above it count as outliers\.( Write your answer as a decimal\.)?$/))) {
      const [q1, q3] = quartiles(nums(m[1]));
      const fence = q3 + 1.5 * (q3 - q1);
      if (!Number.isInteger(fence) && !m[2]) return "a decimal answer with no instruction";
      return expectAnswer(p, fence);
    }
    if ((m = p.prompt.match(/^The data set is ([\d, ]+)\. How much does the mean go down when the outlier, (\d+), is removed\?$/))) {
      const v = nums(m[1]);
      const at = v.indexOf(+m[2]);
      if (at < 0 || +m[2] !== Math.max(...v)) return "the outlier named is not the data's largest value";
      return expectAnswer(p, mean(v) - mean(v.filter((_, k) => k !== at)));
    }
    if ((m = p.prompt.match(/^Four test scores are (.*)\. What score on the fifth test makes the mean exactly (\d+)\?$/))) {
      const v = nums(m[1]);
      return expectAnswer(p, 5 * +m[2] - v.reduce((x, y) => x + y, 0));
    }
    return "unread";
  },
  "trend-lines": (p) => {
    let m;
    const n = (t: string) => +t.replace(/,/g, "");
    if ((m = p.prompt.match(/^A line of fit for .+, x, and .+, y, is y = (.*)\. What does the line predict when x = (-?\d+)\?( Write your answer as a decimal\.)?$/))) {
      const y = evaluate(m[1], { x: +m[2] });
      if (!Number.isInteger(Math.round(y * 1e9) / 1e9) && !m[3]) return "a decimal answer with no instruction";
      return expectAnswer(p, y);
    }
    if ((m = p.prompt.match(/^A line of fit for .+, x, and .+, y, is y = (.*)\. For what value of x does the line predict y = (-?[\d,.]+)\?$/))) return expectAnswer(p, solveLinear(m[1], String(n(m[2]))));
    if ((m = p.prompt.match(/^A line of fit for .+, x, and .+, y, is y = (.*)\. What does the slope, (-?[\d,.]+), mean\?$/))) {
      const slope = lineOf(`y = ${m[1]}`)!.m;
      if (!close(slope, n(m[2]))) return "the slope named is not the line's";
      return onlyRight(p, (c) => {
        const f = c.match(/goes (up|down) about ([\d,.]+) .+ for each extra/);
        return !!f && (f[1] === "up") === slope > 0 && close(n(f[2]), Math.abs(slope));
      });
    }
    if ((m = p.prompt.match(/^A line of fit for .+, x, and .+, y, is y = (.*)\. When x = (-?\d+), the actual value was (-?[\d,.]+)\. What is the residual, actual minus predicted\?$/))) return expectAnswer(p, n(m[3]) - evaluate(m[1], { x: +m[2] }));
    if ((m = p.prompt.match(/^Which correlation coefficient shows the strongest linear relationship: (.*)\?$/))) {
      const rs = (m[1].match(/-?\d*\.\d+/g) ?? []).map(Number);
      const best = rs.reduce((b, r) => (Math.abs(r) > Math.abs(b) ? r : b));
      if (rs.filter((r) => Math.abs(r) === Math.abs(best)).length !== 1) return "two coefficients tie for strongest";
      return onlyRight(p, (c) => c === `r = ${best}`);
    }
    if ((m = p.prompt.match(/^The correlation coefficient between .+ is r = (-?[\d.]+)\. What does it show\?$/))) {
      const r = +m[1];
      const want = `A ${Math.abs(r) >= 0.7 ? "strong" : "weak"} ${r > 0 ? "positive" : "negative"} linear relationship`;
      return onlyRight(p, (c) => c === want);
    }
    if ((m = p.prompt.match(/^In a data set, .+ and .+ have r = ([\d.]+)\. Which conclusion is sound\?$/))) return onlyRight(p, (c) => /may drive both/.test(c));
    return "unread";
  },
  "two-way-tables": (p) => {
    const m = p.prompt.match(/^A survey asked (.+?) and (.+?) whether .+?\. (\d+) of the \1 (.+?) and (\d+) (.+?); (\d+) of the \2 \4 and (\d+) \6\. (.*)$/);
    if (!m) return "unread";
    const [g0, g1, a, , b, , c, d, q] = [m[1], m[2], +m[3], m[4], +m[5], m[6], +m[7], +m[8], m[9]];
    const T = a + b + c + d;
    let k;
    if ((k = q.match(new RegExp(`^What fraction of all the students surveyed are ${g1} who .+\\? Give it as a fraction\\.$`)))) return expectAnswer(p, c / T);
    if ((k = q.match(/^What fraction of all the students surveyed .+\? Give it as a fraction\.$/))) return expectAnswer(p, (a + c) / T);
    if ((k = q.match(new RegExp(`^What fraction of the ${g0} .+\\? Give it as a fraction\\.$`)))) return expectAnswer(p, a / (a + b));
    if ((k = q.match(new RegExp(`^Of the students who .+, what fraction are ${g1}\\? Give it as a fraction\\.$`)))) return expectAnswer(p, c / (a + c));
    if ((k = q.match(/^Which group has the greater share of students who .+\?$/))) {
      const [r0, r1] = [a / (a + b), c / (c + d)];
      if (close(r0, r1)) return "the shares are equal";
      return onlyRight(p, (ch) => ch === `The ${r0 > r1 ? g0 : g1}`);
    }
    return "unread";
  },
};
