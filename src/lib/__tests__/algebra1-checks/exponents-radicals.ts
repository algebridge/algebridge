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

/** Algebra 1, unit exponents-radicals: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "exponent-rules": (p) => {
    let m;
    if (p.type === "multiple-choice" && (m = p.prompt.match(/^Simplify: (.*[xy].*)$/)) && !/\^0/.test(m[1])) {
      const e = m[1].replace(/·/g, "*");
      const pts = [{ x: 1.3, y: 0.7 }, { x: 2, y: 1.5 }, { x: 0.6, y: 2.2 }];
      return onlyRight(p, (c) => pts.every((env) => close(evaluate(c, env), evaluate(e, env))));
    }
    if ((m = p.prompt.match(/^Simplify \((\d+)\^(\d+) × \1\^(\d+)\) ÷ \1\^(\d+), then write the answer as a number\.$/))) return expectAnswer(p, (+m[1]) ** (+m[2] + +m[3] - +m[4]));
    if ((m = p.prompt.match(/^\(x\^(\d+)\)\^(\d+) ÷ x\^(\d+) = x\^n\. What is n\?$/))) return expectAnswer(p, +m[1] * +m[2] - +m[3]);
    if ((m = p.prompt.match(/^Simplify (\d+)x\^0 \+ \(\1x\)\^0, for any x other than 0\.$/))) return expectAnswer(p, +m[1] + 1);
    if ((m = p.prompt.match(/^(\d+)\^(\d+) × \1\^(\d+) = \1\^n\. What is n\?$/))) return expectAnswer(p, +m[2] + +m[3]);
    if ((m = p.prompt.match(/^(\d+)\^(\d+) ÷ \1\^(\d+) = \1\^n\. What is n\?$/))) return expectAnswer(p, +m[2] - +m[3]);
    if ((m = p.prompt.match(/^A (square has sides|cube has edges) of length x\^(\d+) meters\. Which expression gives its (?:area in square|volume in cubic) meters\?$/))) return onlyRight(p, (c) => c === `x^${+m[2] * (m[1][0] === "s" ? 2 : 3)}`);
    if ((m = p.prompt.match(/^Simplify: \(x\^(\d+)\)\^(\d+)$/))) return onlyRight(p, (c) => c === `x^${+m[1] * +m[2]}`);
    if ((m = p.prompt.match(/^Simplify: \(?(\d+)x?\)?\^0/))) return expectAnswer(p, 1);
    if ((m = p.prompt.match(/^Simplify (\d+)\^(\d+) × \1\^(\d+), then write the answer as a number\.$/))) return expectAnswer(p, (+m[1]) ** (+m[2] + +m[3]));
    return "unread";
  },
  "negative-fractional-exponents": (p) => {
    let m;
    if ((m = p.prompt.match(/^Evaluate \(1\/(\d+)\)\^\(-(\d+)\)\.$/))) return expectAnswer(p, (+m[1]) ** +m[2]);
    if ((m = p.prompt.match(/^x\^\((\d+)\/(\d+)\) · x\^\((\d+)\/\2\) = x\^n\. What is n\?$/))) return expectAnswer(p, (+m[1] + +m[3]) / +m[2]);
    if ((m = p.prompt.match(/^Evaluate (\d+)\^\((-?\d+(?:\/\d+)?)\)\./))) return expectAnswer(p, (+m[1]) ** val(m[2]));
    if ((m = p.prompt.match(/^Rewrite (√x|³√x|⁴√x|⁵√x) using a fractional exponent\.$/))) {
      const n = { "√x": 2, "³√x": 3, "⁴√x": 4, "⁵√x": 5 }[m[1]]!;
      return onlyRight(p, (c) => c === `x^(1/${n})`);
    }
    if ((m = p.prompt.match(/^Rewrite x\^\(1\/(\d)\) as a root\.$/))) {
      const want = { 2: "√x", 3: "³√x", 4: "⁴√x", 5: "⁵√x" }[+m[1] as 2 | 3 | 4 | 5];
      return onlyRight(p, (c) => c === want);
    }
    return "unread";
  },
  "scientific-notation": (p) => {
    let m;
    const sci = (c: string) => {
      const f = c.replace(/[−–]/g, "-").match(/^([\d.]+) × 10\^(-?\d+)$/);
      return f ? { coeff: +f[1], value: +f[1] * 10 ** +f[2] } : null;
    };
    if ((m = p.prompt.match(/^(?:A video was watched|A game was downloaded|A company sold|A lab measures a part that is) ([\d,.]+) (?:times|pens|meters wide)\. Write that (?:number|width) in scientific notation \(a number from 1 up to 10, times a power of 10\)\.$/))) {
      const n = +m[1].replace(/,/g, "");
      return onlyRight(p, (c) => {
        const s = sci(c);
        return !!s && s.coeff >= 1 && s.coeff < 10 && close(s.value, n);
      });
    }
    if ((m = p.prompt.match(/^A website had ([\d.]+) × 10\^(\d+) visits in a year\. How many visits is that, written as a regular number\?$/))) return expectAnswer(p, Math.round(+m[1] * 10 ** +m[2]));
    const proper = (value: number) =>
      onlyRight(p, (c) => {
        const s = sci(c);
        return !!s && s.coeff >= 1 && s.coeff < 10 && close(s.value, value);
      });
    if ((m = p.prompt.match(/^A (?:jar holds|warehouse has) ([\d.]+) × 10\^(-?\d+) (?:grains of sand|boxes), and each (?:grain weighs|box holds) ([\d.]+) × 10\^(-?\d+) (?:grams|pens)\. How many (?:grams do all the grains weigh|pens is that in all)\? Write it in scientific notation \(a number from 1 up to 10, times a power of 10\)\.$/))) return proper(+m[1] * 10 ** +m[2] * +m[3] * 10 ** +m[4]);
    if ((m = p.prompt.match(/^A big company earned ([\d.]+) × 10\^(-?\d+) dollars and has ([\d.]+) × 10\^(-?\d+) shares\. How many dollars is that per share\? Write it in scientific notation \(a number from 1 up to 10, times a power of 10\)\.$/))) return proper((+m[1] * 10 ** +m[2]) / (+m[3] * 10 ** +m[4]));
    if ((m = p.prompt.match(/^Light travels about ([\d.]+) × 10\^(\d+) meters per second\. How far does it travel in ([\d,]+) seconds\?$/))) return proper(+m[1] * 10 ** +m[2] * +m[3].replace(/,/g, ""));
    return "unread";
  },
  "simplifying-radicals": (p) => {
    let m;
    const byValue = (want: number, env: Record<string, number> = {}) => onlyRight(p, (c) => close(evaluate(c, env), want));
    if ((m = p.prompt.match(/^Simplify (\d+)√(\d+)\. Write it with the smallest possible number under the root\.$/))) return byValue(+m[1] * Math.sqrt(+m[2]));
    if ((m = p.prompt.match(/^Simplify √(\d+) \+ √(\d+)\. Write it with the smallest possible number under the root\.$/))) return byValue(Math.sqrt(+m[1]) + Math.sqrt(+m[2]));
    if ((m = p.prompt.match(/^Simplify √(\d+) · √(\d+)\. Write it with the smallest possible number under the root\.$/))) return byValue(Math.sqrt(+m[1] * +m[2]));
    if ((m = p.prompt.match(/^Simplify √\((\d+)x²\), for x > 0\. Write it with the smallest possible number under the root\.$/))) {
      const n = +m[1];
      return onlyRight(p, (c) => [2, 3.5].every((x) => close(evaluate(c, { x }), Math.sqrt(n * x * x))));
    }
    if ((m = p.prompt.match(/^A square has an area of (\d+) square inches\. How long is each side, in inches\? Give it in simplest radical form\.$/))) return byValue(Math.sqrt(+m[1]));
    if ((m = p.prompt.match(/^Write √(\d+) with the smallest possible number under the root\.$/))) {
      const n = +m[1];
      return onlyRight(p, (c) => close(evaluate(c), Math.sqrt(n)));
    }
    if ((m = p.prompt.match(/^Simplify √(\d+)$/))) return expectAnswer(p, Math.sqrt(+m[1]));
    return "unread";
  },
};
