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

/** "Expand X. Multiply it out and combine like terms." back to "Expand X". */
const stripAsk = (p: any) => ({ ...p, prompt: p.prompt.replace(/\. Multiply it out and combine like terms\.$/, "") });

/** Algebra 1, unit quadratics-factoring: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "multiplying-binomials": (p) => {
    let m;
    if ((m = p.prompt.match(/^When (.*) is multiplied out, what is the coefficient of x\? \(That is the number in front of x\.\)$/))) {
      const [, b] = quadCoeffs(m[1]);
      return expectAnswer(p, b);
    }
    if ((m = p.prompt.match(/^A garden is (\(.*\)) feet long and (\(.*\)) feet wide\. Which expression gives its area, in square feet\?$/))) {
      const area = `${m[1]}${m[2]}`;
      return onlyRight(p, (c) => samePoly(c, area));
    }
    return expandCheck(stripAsk(p));
  },
  "special-products": (p) => {
    let m;
    if ((m = p.prompt.match(/^Use \(a − b\)\(a \+ b\) = a² − b² to work out (\d+) × (\d+)\. Write it as a difference of two squares first\.$/))) return expectAnswer(p, +m[1] * +m[2]);
    if ((m = p.prompt.match(/^Use \(a [+−] b\)² = a² [+−] 2ab \+ b² to work out (\d+)²\.$/))) return expectAnswer(p, +m[1] * +m[1]);
    return expandCheck(stripAsk(p));
  },
  "factoring-trinomials": (p) => {
    const m = p.prompt.match(/^A rectangle has area (.*) and width (\(x [+−] \d+\))\. Which expression is its length\?$/);
    if (m) return onlyRight(p, (c) => samePoly(`${m[2]}${c}`, m[1]));
    return factorCheck(p);
  },
  "factoring-special": (p) => {
    const m = p.prompt.match(/^A rectangle has area (.*) and width (\(x [+−] \d+\))\. Which expression is its length\?$/);
    if (m) return onlyRight(p, (c) => samePoly(`${m[2]}${c}`, m[1]));
    return factorCheck(p);
  },
};
