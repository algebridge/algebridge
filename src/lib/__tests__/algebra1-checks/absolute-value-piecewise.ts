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

/** Algebra 1, unit absolute-value-piecewise: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "absolute-value": (p) => {
    let m;
    const absRoots = (inside: string, target: number) => {
      const out: number[] = [];
      for (let x = -60; x <= 60; x += 0.25) if (close(Math.abs(evaluate(inside, { x })), target)) out.push(x);
      return out;
    };
    // The symbols in brackets at the end are the equation; the question words say which solution.
    if ((m = p.prompt.match(/^The (.*) is at mile marker (\d+) on a straight road\. [A-Z][a-z]+'s house is exactly (\d+) miles from it\. In symbols: \|(.*)\| = (\d+)\. Which mile marker could the house be at\? Give the (larger|smaller) one\.$/))) {
      if (+m[3] !== +m[5] || evaluate(m[4], { x: +m[2] }) !== 0) return "the symbols do not match the story";
      const sols = absRoots(m[4], +m[5]);
      if (sols.length !== 2 || Math.min(...sols) <= 0) return `${sols.length} solutions, or one is behind mile marker 0`;
      return expectAnswer(p, m[6] === "larger" ? Math.max(...sols) : Math.min(...sols));
    }
    if ((m = p.prompt.match(/^A tow (?:truck )?depot is at mile marker (\d+)\. A tow costs \$(\d+) plus \$(\d+) per mile, either direction\. The bill is \$(\d+)\. In symbols: (\d+)\|(.*)\| \+ (\d+) = (\d+)\. (At which mile marker was the car\? Give the (larger|smaller) one\.|How many solutions does it have\? \(That is how many mile markers fit\.\))$/))) {
      const [c, fee, per, bill, k, inside, mm, n, , which] = [+m[1], +m[2], +m[3], +m[4], +m[5], m[6], +m[7], +m[8], m[9], m[10]];
      if (fee !== mm || per !== k || bill !== n || evaluate(inside, { x: c }) !== 0) return "the symbols do not match the story";
      const A = (n - mm) / k;
      const sols = absRoots(inside, A);
      if (which) {
        if (sols.length !== 2 || Math.min(...sols) <= 0) return `${sols.length} solutions, or one is behind mile marker 0`;
        return expectAnswer(p, which === "larger" ? Math.max(...sols) : Math.min(...sols));
      }
      const count = A < 0 ? 0 : A === 0 ? 1 : 2;
      return onlyRight(p, (ch) => ch === String(count));
    }
    if ((m = p.prompt.match(/^A tent's height is -(\d+)\|(.*)\| \+ (\d+) feet at x feet along its floor\. In symbols: -(\d+)\|(.*)\| \+ (\d+) = (\d+)\. At which x is the tent (\d+) feet high\? Give the (larger|smaller) one\.$/))) {
      if (m[1] !== m[4] || m[2] !== m[5] || m[3] !== m[6] || m[7] !== m[8]) return "the symbols do not match the story";
      const A = (+m[7] - +m[3]) / -+m[1];
      const sols = absRoots(m[2], A);
      if (sols.length !== 2 || Math.min(...sols) <= 0 || +m[7] < 0) return `${sols.length} solutions, or one is off the floor`;
      return expectAnswer(p, m[9] === "larger" ? Math.max(...sols) : Math.min(...sols));
    }
    if ((m = p.prompt.match(/^A cart is (.*) meters from the start line after x seconds \(negative: behind it\)\. In symbols: \|(.*)\| = (\d+)\. When is it (\d+) meters from the line\? Give the (earlier|later) time as a whole number or a fraction\.$/))) {
      if (m[1] !== m[2] || m[3] !== m[4]) return "the symbols do not match the story";
      const sols = [solveLinear(m[1], m[3]), solveLinear(m[1], String(-m[3]))];
      if (Math.min(...sols) < 0) return "a time before the start";
      return expectAnswer(p, m[5] === "later" ? Math.max(...sols) : Math.min(...sols));
    }
    if ((m = p.prompt.match(/^A hiker's elevation x, in meters, is exactly (\d+) meters from sea level\. In symbols: \|x\| = (\d+)\. What is x when the hiker is (above|below) sea level\?$/))) {
      if (m[1] !== m[2]) return "the symbols do not match the story";
      return expectAnswer(p, m[3] === "above" ? +m[1] : -m[1]);
    }
    return "unread";
  },
  "absolute-value-inequalities": (p0) => {
    let n;
    // The story around the symbols is read by the pattern; the symbols are what get solved.
    let p = p0;
    if ((n = p0.prompt.match(/^A scale's error x is its reading minus the true weight, in grams\. The scale passes when it is off by less than (\d+) grams\. In symbols: (\|x\| < (\d+))\. Which values of x are possible\?$/))) {
      if (n[1] !== n[3]) return "the symbols do not match the story";
      p = { ...p0, prompt: `Solve ${n[2]}` };
    } else if ((n = p0.prompt.match(/^A runner's position x, in meters, is measured from the start line \(ahead is positive, behind is negative\)\. The runner is more than (\d+) meters from the line\. In symbols: (\|x\| > (\d+))\. Which values of x are possible\?$/))) {
      if (n[1] !== n[3]) return "the symbols do not match the story";
      p = { ...p0, prompt: `Solve ${n[2]}` };
    } else if ((n = p0.prompt.match(/^An oven is set to (\d+) degrees\. It is fine when its temperature x is at most (\d+) degrees off\. In symbols: (\|x − (\d+)\| ≤ (\d+))\. Which values of x are fine\?$/))) {
      if (n[1] !== n[4] || n[2] !== n[5]) return "the symbols do not match the story";
      // The numbers are large, so read the choices around the set point instead of around 0.
      const [h, a] = [+n[1], +n[2]];
      return onlyRight(p0, (c) => {
        const f = setOf(c);
        if (!f) return false;
        for (let x = h - 40; x <= h + 40; x += 0.25) if (f(x) !== Math.abs(x - h) <= a) return false;
        return true;
      });
    } else {
      p = { ...p0, prompt: p0.prompt.replace(/\. Which values of x make it true\?$/, "") };
    }
    if ((n = p.prompt.match(/^Solve (\d+)\|(.*)\| − (\d+) > (-?\d+)$/))) {
      const [k, e, mm, rhs] = [+n[1], n[2], +n[3], +n[4]];
      const holds = (x: number) => k * Math.abs(evaluate(e, { x })) - mm > rhs;
      return onlyRight(p, (c) => {
        const f = setOf(c);
        return !!f && sameSet(f, holds);
      });
    }
    if ((n = p.prompt.match(/^A machine fills bags with (\d+) grams of rice, give or take (\d+) grams\. Which inequality shows the weights w that pass\?$/))) {
      const [t, tol] = [+n[1], +n[2]];
      return onlyRight(p, (c) => {
        const f = c.match(/^\|w ([+−]) (\d+)\| (≤|≥|<|>) (\d+)$/);
        if (!f) return false;
        const shiftBy = (f[1] === "+" ? -1 : 1) * +f[2];
        const test = (w: number) => {
          const d = Math.abs(w - shiftBy);
          return f[3] === "≤" ? d <= +f[4] : f[3] === "≥" ? d >= +f[4] : f[3] === "<" ? d < +f[4] : d > +f[4];
        };
        for (let w = 0; w <= 2000; w += 0.5) if (test(w) !== (Math.abs(w - t) <= tol)) return false;
        return true;
      });
    }
    const m = p.prompt.match(/^Solve \|(.*)\| (<|>|≤|≥) (\d+)$/);
    if (!m) return "unread";
    const [e, op, a] = [m[1], m[2], +m[3]];
    const holds = (x: number) => {
      const v = Math.abs(evaluate(e, { x }));
      return op === "<" ? v < a : op === ">" ? v > a : op === "≤" ? v <= a : v >= a;
    };
    return onlyRight(p, (c) => {
      const f = setOf(c);
      return !!f && sameSet(f, holds);
    });
  },
  "piecewise-functions": (p) => {
    let n;
    // A rule is "expression if condition"; read the pieces and pick by the condition on the input.
    const pieces = (body: string) => body.split("; ").map((t) => t.match(/^(.*?) if (.*)$/)!);
    const holds = (cond: string, x: number): boolean => {
      let c;
      if ((c = cond.match(/^x (<|≤) (-?\d+)$/))) return c[1] === "<" ? x < +c[2] : x <= +c[2];
      if ((c = cond.match(/^x (>|≥) (-?\d+)$/))) return c[1] === ">" ? x > +c[2] : x >= +c[2];
      if ((c = cond.match(/^(-?\d+) (<|≤) x (<|≤) (-?\d+)$/))) return (c[2] === "<" ? x > +c[1] : x >= +c[1]) && (c[3] === "<" ? x < +c[4] : x <= +c[4]);
      throw new Error(`cannot read ${cond}`);
    };
    const f = (body: string) => (x: number) => {
      const hit = pieces(body).filter((pc) => holds(pc[2], x));
      if (hit.length !== 1) throw new Error(`${hit.length} rules for ${x}`);
      return evaluate(hit[0][1], { x });
    };
    try {
      if ((n = p.prompt.match(/^A phone plan costs \$(\d+) a month for up to (\d+) GB of data, then \$(\d+) for each extra GB\. With x GB used, the cost is f\(x\) = \{ (.*) \}\. What is f\((\d+)\), in dollars\?$/))) {
        const g = f(n[4]);
        if (g(+n[2]) !== +n[1] || g(+n[2] + 1) - g(+n[2]) !== +n[3] || g(1) !== +n[1]) return "the rules do not match the story";
        return expectAnswer(p, g(+n[5]));
      }
      if ((n = p.prompt.match(/^A (?:bike shop rents bikes by the hour|parking garage charges by the hour|print shop charges per copy)\. The price for x (?:hours|copies) is f\(x\) = \{ (.*) \}, in dollars\. (?:[A-Z][a-z]+ (?:uses it for (\d+) hours on Monday and (\d+) hours on Tuesday|orders (\d+) copies on Monday and (\d+) copies on Tuesday)\. What is f\(\d+\) \+ f\(\d+\)\?|What is f\((\d+)\)\?)$/))) {
        const g = f(n[1]);
        if (n[6] !== undefined) return expectAnswer(p, g(+n[6]));
        const [u, v] = n[2] !== undefined ? [+n[2], +n[3]] : [+n[4], +n[5]];
        const asked = p.prompt.match(/What is f\((\d+)\) \+ f\((\d+)\)\?$/)!;
        if (+asked[1] !== u || +asked[2] !== v) return "the amounts do not match the story";
        return expectAnswer(p, g(u) + g(v));
      }
      if ((n = p.prompt.match(/^A shipping company charges by weight\. The price for x pounds is f\(x\) = \{ (.*) \}, in dollars\. What is f\((\d+)\)\?$/))) {
        return expectAnswer(p, f(n[1])(+n[2]));
      }
      if ((n = p.prompt.match(/^A function can use a different rule for different inputs\. For f\(x\) = \{ (.*) \}, find f\((-?\d+)\)\.$/))) {
        return expectAnswer(p, f(n[1].replace(/−x/, "-x"))(+n[2]));
      }
    } catch (e) {
      return String(e);
    }
    return "unread";
  },
};
