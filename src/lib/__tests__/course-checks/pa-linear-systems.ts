import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** Independent solvers for Pre-Algebra unit 4 (linear equations and systems), keyed by skill id. */

const LABEL = { one: "One solution", none: "No solution", infinite: "Infinitely many solutions" } as const;
type Count = keyof typeof LABEL;
const ASKED: Record<string, Count> = { "exactly one solution": "one", "no solution": "none", "infinitely many solutions": "infinite" };
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const wordNum = (w: string) => WORDS.indexOf(w.toLowerCase());

const CHECK = ["Yes, it makes both equations true", "No, it makes only the first equation true", "No, it makes only the second equation true", "No, it makes neither equation true"];

/** The short plain-words notes added to the end of some prompts. */
const GLOSS_RE = / \((?:The solution is the x and y|A solution is a value of x|A solution is an x)[^()]*\)$/;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close, evaluate } = h;

  /** L − R of an equation in x (and maybe k), as a function. */
  const diff = (eq: string) => {
    const parts = eq.split("=");
    if (parts.length !== 2) throw new Error(`not one equation: ${eq}`);
    return (x: number, k = 0) => evaluate(parts[0], { x, k }) - evaluate(parts[1], { x, k });
  };

  /** An equation in x read as a·x + b = 0, checked to be linear. */
  const linear = (eq: string) => {
    const g = diff(eq);
    const b = g(0);
    const a = g(1) - b;
    if (!close(g(-7), b - 7 * a) || !close(g(3), b + 3 * a)) throw new Error(`not linear: ${eq}`);
    return { a, b };
  };

  const classify = (eq: string): Count => {
    const { a, b } = linear(eq);
    if (!close(a, 0)) return "one";
    return close(b, 0) ? "infinite" : "none";
  };

  const solveX = (eq: string) => {
    const { a, b } = linear(eq);
    if (close(a, 0)) throw new Error(`no single solution: ${eq}`);
    return -b / a;
  };

  /** An equation in x and y read as a·x + b·y = c. */
  const line = (eq: string) => {
    const parts = eq.split("=");
    if (parts.length !== 2) throw new Error(`not one equation: ${eq}`);
    const g = (x: number, y: number) => evaluate(parts[0], { x, y }) - evaluate(parts[1], { x, y });
    const g0 = g(0, 0);
    const a = g(1, 0) - g0;
    const b = g(0, 1) - g0;
    if (!close(g(2, -3), g0 + 2 * a - 3 * b)) throw new Error(`not linear: ${eq}`);
    return { a, b, c: -g0, holds: (x: number, y: number) => close(g(x, y), 0) };
  };

  const solveSystem = (e1: string, e2: string) => {
    const p = line(e1);
    const q = line(e2);
    const det = p.a * q.b - q.a * p.b;
    if (close(det, 0)) {
      const same = close(p.a * q.c - q.a * p.c, 0) && close(p.b * q.c - q.b * p.c, 0);
      return { count: (same ? "infinite" : "none") as Count, x: NaN, y: NaN };
    }
    return { count: "one" as Count, x: (p.c * q.b - q.c * p.b) / det, y: (p.a * q.c - q.a * p.c) / det };
  };

  const point = (t: string) => {
    const m = t.replace(/[−–]/g, "-").match(/^\((-?\d+), (-?\d+)\)$/);
    return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
  };

  /** The k that gives the asked count, from L − R = s(k)·x + c(k), both linear in k. */
  const solveK = (eq: string, want: Count): number | string => {
    const g = diff(eq);
    const s = (k: number) => g(1, k) - g(0, k);
    const c = (k: number) => g(0, k);
    const [s0, s1] = [s(0), s(1) - s(0)];
    const [c0, c1] = [c(0), c(1) - c(0)];
    if (want === "none") {
      if (close(s1, 0)) return "k does not set the x-coefficient";
      const k = -s0 / s1;
      return close(c(k), 0) ? "that k gives infinitely many, not none" : k;
    }
    if (!close(s1, 0)) {
      const k = -s0 / s1;
      return close(c(k), 0) ? k : "no k gives infinitely many";
    }
    if (!close(s0, 0) || close(c1, 0)) return "no single k gives infinitely many";
    return -c0 / c1;
  };

  return {
    "pa-variables-both-sides": (p0) => {
      const p = { ...p0, prompt: p0.prompt.replace(GLOSS_RE, "") };
      let m;
      if ((m = p.prompt.match(/^Solve for x: (.+ = .+?)\.( Write your answer as a fraction\.)?$/))) {
        const x = solveX(m[1]);
        if (m[2] && Number.isInteger(Math.round(x * 1e9) / 1e9)) return "asks for a fraction but x is whole";
        if (!m[2] && !Number.isInteger(Math.round(x * 1e9) / 1e9)) return "x is not whole and the prompt does not say how to write it";
        return expectAnswer(p, x);
      }
      if ((m = p.prompt.match(/^(?:Gym|Plan) A costs [^.]*\. (?:Gym|Plan) B costs [^.]*\. They cost the same after x \w+, when (.+ = .+)\. What is x\?$/))) {
        return expectAnswer(p, solveX(m[1]));
      }
      if ((m = p.prompt.match(/^Which value of x makes (.+ = .+) true\?$/))) {
        const x = solveX(m[1]);
        return onlyRight(p, (c) => close(Number(c.replace(/[−–]/g, "-")), x));
      }
      if ((m = p.prompt.match(/^(\w+) times a number, (plus|minus) (\d+), is the same as (?:the number|(\w+) times the number), (plus|minus) (\d+)\. What is the number\?$/))) {
        const a = wordNum(m[1]);
        const c = m[4] ? wordNum(m[4]) : 1;
        if (a < 0 || c < 0) return "unread";
        const b = (m[2] === "plus" ? 1 : -1) * Number(m[3]);
        const d = (m[5] === "plus" ? 1 : -1) * Number(m[6]);
        return expectAnswer(p, (d - b) / (a - c));
      }
      return "unread";
    },

    "pa-solution-count": (p0) => {
      const p = { ...p0, prompt: p0.prompt.replace(GLOSS_RE, "") };
      let m;
      if ((m = p.prompt.match(/^Gym A costs [^.]*\. Gym B costs [^.]*\. They cost the same when (.+ = .+) \(x is visits\)\. How many solutions does that have\?$/))) {
        const want = LABEL[classify(m[1])];
        return onlyRight(p, (c) => c === want);
      }
      if ((m = p.prompt.match(/^How many solutions does (.+ = .+) have\?$/))) {
        const want = LABEL[classify(m[1])];
        return onlyRight(p, (c) => c === want);
      }
      if ((m = p.prompt.match(/^What value of k makes (.+ = .+) have (no solution|infinitely many solutions)\?$/))) {
        const k = solveK(m[1], ASKED[m[2]]);
        return typeof k === "string" ? k : expectAnswer(p, k);
      }
      if ((m = p.prompt.match(/^Which equation has (no solution|infinitely many solutions|exactly one solution)\?$/))) {
        const want = ASKED[m[1]];
        return onlyRight(p, (c) => classify(c) === want);
      }
      if ((m = p.prompt.match(/^Which expression can go in the blank so that (.+) = ___ has (no solution|infinitely many solutions|exactly one solution)\?$/))) {
        const left = m[1];
        const want = ASKED[m[2]];
        return onlyRight(p, (c) => classify(`${left} = ${c}`) === want);
      }
      if ((m = p.prompt.match(/^\w+ simplified an equation and ended with (.+ = .+)\. How many solutions does the original equation have\?$/))) {
        const want = LABEL[classify(m[1])];
        return onlyRight(p, (c) => c === want);
      }
      return "unread";
    },

    "pa-systems": (p0) => {
      const p = { ...p0, prompt: p0.prompt.replace(GLOSS_RE, "") };
      let m;
      if ((m = p.prompt.match(/^Solve the system: (.+ = .+) and (.+ = .+)\.$/))) {
        const s = solveSystem(m[1], m[2]);
        if (s.count !== "one") return "the system has no single solution";
        return onlyRight(p, (c) => {
          const pt = point(c);
          return !!pt && close(pt.x, s.x) && close(pt.y, s.y);
        });
      }
      if ((m = p.prompt.match(/^Solve the system (.+ = .+) and (.+ = .+)\. What is the value of (x|y)\?$/))) {
        const s = solveSystem(m[1], m[2]);
        if (s.count !== "one") return "the system has no single solution";
        return expectAnswer(p, m[3] === "x" ? s.x : s.y);
      }
      if ((m = p.prompt.match(/^Is \((-?\d+), (-?\d+)\) a solution of the system (.+ = .+) and (.+ = .+)\?$/))) {
        const [x, y] = [Number(m[1]), Number(m[2])];
        const ok1 = line(m[3]).holds(x, y);
        const ok2 = line(m[4]).holds(x, y);
        const want = ok1 && ok2 ? CHECK[0] : ok1 ? CHECK[1] : ok2 ? CHECK[2] : CHECK[3];
        return onlyRight(p, (c) => c === want);
      }
      if ((m = p.prompt.match(/^How many solutions does the system (.+ = .+) and (.+ = .+) have\?$/))) {
        const want = LABEL[solveSystem(m[1], m[2]).count];
        return onlyRight(p, (c) => c === want);
      }
      // A claimed match between two plans.
      if ((m = p.prompt.match(/^(Gym|Plan) A costs \$(\d+) (?:to join|to start), plus \$(\d+) (?:per visit|each month)\. \1 B costs \$(\d+) (?:to join|to start), plus \$(\d+) (?:per visit|each month)\. \w+ says they cost the same, \$(\d+), after (\d+) \w+\. Is \w+ right\?$/))) {
        const [a1, r1, a2, r2, cost, v] = m.slice(2).map(Number);
        const okA = a1 + r1 * v === cost;
        const okB = a2 + r2 * v === cost;
        return onlyRight(p, (c) => (okA && okB ? c.startsWith("Yes") : okA ? /^No, only \w+ A /.test(c) : okB ? /^No, only \w+ B /.test(c) : c.startsWith("No, neither")));
      }
      // Will two plans ever cost the same?
      if ((m = p.prompt.match(/^(Gym|Plan) A costs \$(\d+) (?:to join|to start), plus \$(\d+) (?:per visit|each month)\. \1 B costs \$(\d+) (?:to join|to start), plus \$(\d+) (?:per visit|each month)\. Will the two \w+ ever cost the same\?$/))) {
        const [a1, r1, a2, r2] = m.slice(2).map(Number);
        const t = r1 === r2 ? (a1 === a2 ? Infinity : -1) : (a2 - a1) / (r1 - r2);
        return onlyRight(p, (c) => (t === Infinity ? / always /.test(c) : t > 0 ? /exactly one number/.test(c) : / never /.test(c)));
      }
      // Two plans: start + rate · x each; the count, or the matching total.
      const plans =
        p.prompt.match(/^Phone plan A costs \$(\d+) a month plus \$(\d+) for each gigabyte of data\. Plan B costs \$(\d+) a month plus \$(\d+) for each gigabyte\. (For how many gigabytes do the two plans cost the same\?|For one amount of data the two plans cost the same\. What is that cost, in dollars\?)$/) ??
        p.prompt.match(/^Gym A charges a \$(\d+) sign-up fee plus \$(\d+) per visit\. Gym B charges a \$(\d+) sign-up fee plus \$(\d+) per visit\. (After how many visits do the two gyms cost the same\?|For one number of visits the two gyms cost the same\. What is that cost, in dollars\?)$/) ??
        p.prompt.match(/^\w+ has \$(\d+) and saves \$(\d+) each week\. \w+ has \$(\d+) and saves \$(\d+) each week\. (After how many weeks will they have the same amount\?|When they have the same amount, how much does each have, in dollars\?)$/);
      if (plans) {
        const [s1, r1, s2, r2] = plans.slice(1, 5).map(Number);
        if (r1 === r2) return "the rates are equal, so the totals never match";
        const x = (s2 - s1) / (r1 - r2);
        if (!(x > 0)) return "the totals never match going forward";
        return expectAnswer(p, /dollars/.test(plans[5]) ? s1 + r1 * x : x);
      }
      if ((m = p.prompt.match(/^Candle A is (\d+) cm tall and burns down (\d+) cm each hour\. Candle B is (\d+) cm tall and burns down (\d+) cm each hour\. After how many hours are the two candles the same height\?$/))) {
        const [h1, r1, h2, r2] = m.slice(1, 5).map(Number);
        const t = (h1 - h2) / (r1 - r2);
        if (!(t > 0) || h2 - r2 * t < 0) return "the candles never match while both are burning";
        return expectAnswer(p, t);
      }
      if ((m = p.prompt.match(/^(\w+) starts (\d+) meters ahead of (\w+) and runs (\d+) meters per second\. \3 runs (\d+) meters per second\. After how many seconds does \3 catch up to \1\?$/))) {
        const [d, r1, r2] = [Number(m[2]), Number(m[4]), Number(m[5])];
        if (r2 <= r1) return "the runner behind is not faster";
        return expectAnswer(p, d / (r2 - r1));
      }
      if ((m = p.prompt.match(/^(\w+) and (\w+) start at opposite ends of a (\d+)-mile bike path and ride toward each other\. \1 rides (\d+) miles per hour and \2 rides (\d+) miles per hour\. After how many hours do they meet\?$/))) {
        return expectAnswer(p, Number(m[3]) / (Number(m[4]) + Number(m[5])));
      }
      if ((m = p.prompt.match(/^A delivery van leaves a warehouse driving (\d+) miles per hour\. (\w+) hours? later a car leaves the same warehouse on the same road driving (\d+) miles per hour\. How many hours after the car leaves does it catch up to the van\?$/))) {
        const [v, hrs, c] = [Number(m[1]), wordNum(m[2]), Number(m[3])];
        if (hrs < 0 || c <= v) return "unread";
        // c·t = v·(t + hrs)
        return expectAnswer(p, (v * hrs) / (c - v));
      }
      return "unread";
    },
  };
}
