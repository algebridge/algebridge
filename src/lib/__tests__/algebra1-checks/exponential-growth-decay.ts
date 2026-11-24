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

/** Algebra 1, unit exponential-growth-decay: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "exponential-functions": (p) => {
    let m;
    if ((m = p.prompt.match(/^Which exponential function passes through \(0, (\d+)\) and \(1, (\d+)\)\?$/))) {
      const [y0, y1] = [+m[1], +m[2]];
      return onlyRight(p, (c) => {
        const f = (x: number) => evaluate(c.replace(/^y = /, ""), { x });
        return close(f(0), y0) && close(f(1), y1);
      });
    }
    if ((m = p.prompt.match(/^For y = (\d+)\((\d+)\)\^x, what value of x gives y = ([\d,]+)\?$/))) {
      const [a, b, y] = [+m[1], +m[2], +m[3].replace(/,/g, "")];
      const x = Math.round(Math.log(y / a) / Math.log(b));
      return close(a * b ** x, y) ? expectAnswer(p, x) : "no whole x gives that y";
    }
    if ((m = p.prompt.match(/^f\(x\) = (\d+)\((\d+)\)\^x\. How many times bigger is f\((\d+)\) than f\((\d+)\)\?$/))) {
      const f = (x: number) => +m![1] * (+m![2]) ** x;
      return expectAnswer(p, f(+m[3]) / f(+m[4]));
    }
    if ((m = p.prompt.match(/^Which function starts at (\d+) and multiplies by (\d+) each time x goes up by 1\?$/))) {
      const [a, b] = [+m[1], +m[2]];
      return onlyRight(p, (c) => {
        const f = (x: number) => evaluate(c.replace(/^y = /, ""), { x });
        return [0, 1, 2, 3].every((x) => close(f(x), a * b ** x));
      });
    }
    if ((m = p.prompt.match(/^Is y = \d+\(([\d.]+)\)\^x exponential growth or decay\?$/))) return onlyRight(p, (c) => c === (+m[1] > 1 ? "Growth" : "Decay"));
    if ((m = p.prompt.match(/^What is the starting value \(the y-intercept\) of y = (.*)\?$/))) return expectAnswer(p, evaluate(m[1], { x: 0 }));
    if ((m = p.prompt.match(/^Evaluate f\(x\) = (.*) at x = (\d+)\.$/))) return expectAnswer(p, evaluate(m[1], { x: +m[2] }));
    return "unread";
  },
  "exponential-growth": (p) => {
    let n;
    if ((n = p.prompt.match(/^A colony of (\d+) bacteria doubles every (\d+) minutes\. How many bacteria are there after (\d+) hours?\?$/))) {
      const doublings = (+n[3] * 60) / +n[2];
      return Number.isInteger(doublings) ? expectAnswer(p, +n[1] * 2 ** doublings) : "the doublings do not come out whole";
    }
    if ((n = p.prompt.match(/^A town of ([\d,]+) people grows by (\d+)% each year\. About how many people live there after (\d+) years\? \(round to the nearest whole number\)$/))) {
      const [P, r, y] = [BigInt(n[1].replace(/,/g, "")), BigInt(n[2]), Number(n[3])];
      let v = P;
      for (let k = 0; k < y; k++) v = v * (100n + r);
      const den = 100n ** BigInt(y);
      const people = (v * 2n + den) / (2n * den);
      return Number(p.answer) === Number(people) ? null : `key ${p.answer}, should be ${people}`;
    }
    if ((n = p.prompt.match(/^\$(\d+) is invested at (\d+)% annual interest compounded annually\. How much interest does it earn in (\d+) years\?/))) {
      const [P, r, y] = [BigInt(n[1]), BigInt(n[2]), Number(n[3])];
      let v = P * 100n;
      for (let k = 0; k < y; k++) v = v * (100n + r);
      const den = 100n ** BigInt(y);
      const cents = (v * 2n + den) / (2n * den) - P * 100n;
      return close(Number(p.answer), Number(cents) / 100) ? null : `key ${p.answer}, should be ${Number(cents) / 100}`;
    }
    const m = p.prompt.match(/^\$(\d+) invested at (\d+)% annual interest compounded annually\. Value after (\d+) years\?/);
    if (!m) return "unread";
    const [P, r, y] = [BigInt(m[1]), BigInt(m[2]), Number(m[3])];
    // Exact, in hundred-thousandths of a cent, then half up.
    let v = P * 100n;
    for (let i = 0; i < y; i++) v = v * (100n + r);
    const den = 100n ** BigInt(y);
    const cents = (v * 2n + den) / (2n * den);
    return close(Number(p.answer), Number(cents) / 100) ? null : `key ${p.answer}, should be ${Number(cents) / 100}`;
  },
  "exponential-decay": (p) => {
    let n;
    if ((n = p.prompt.match(/^A (\d+) mg dose of medicine is half gone every (\d+) hours\. How many mg are left after (\d+) hours\?( Write your answer as a decimal\.)?$/))) {
      const left = +n[1] / 2 ** (+n[3] / +n[2]);
      if (!Number.isInteger(left) && !n[4]) return "a decimal answer with no instruction";
      return expectAnswer(p, left);
    }
    if ((n = p.prompt.match(/^A phone worth \$([\d,]+) loses (\d+)% of its value each year\. How much value has it lost after (\d+) years\? \(round to the nearest whole dollar\)$/))) {
      const [V, r, y] = [BigInt(n[1].replace(/,/g, "")), BigInt(n[2]), Number(n[3])];
      let kept = V;
      for (let k = 0; k < y; k++) kept = kept * (100n - r);
      const den = 100n ** BigInt(y);
      const lostNum = V * den - kept;
      const lost = (lostNum * 2n + den) / (2n * den);
      return Number(p.answer) === Number(lost) ? null : `key ${p.answer}, should be ${lost}`;
    }
    if ((n = p.prompt.match(/^A car that cost \$([\d,]+) loses (\d+)% of its value each year\. After how many full years is it first worth less than half of what it cost\?$/))) {
      const keep = 100n - BigInt(n[2]);
      let years = 0;
      let num = 1n;
      let den = 1n;
      while (2n * num >= den) {
        years++;
        num *= keep;
        den *= 100n;
      }
      return expectAnswer(p, years);
    }
    const m = p.prompt.replace(/,/g, "").match(/^A car worth \$(\d+) loses (\d+)% of its value each year\. What is it worth after (\d+) years?\?/);
    if (!m) return "unread";
    const [V, r, y] = [BigInt(m[1]), BigInt(m[2]), Number(m[3])];
    let v = V;
    for (let i = 0; i < y; i++) v = v * (100n - r);
    const den = 100n ** BigInt(y);
    const dollars = (v * 2n + den) / (2n * den);
    if ((y === 1) !== / year\?/.test(p.prompt)) return "year/years does not match the count";
    return Number(p.answer) === Number(dollars) ? null : `key ${p.answer}, should be ${dollars}`;
  },
};
