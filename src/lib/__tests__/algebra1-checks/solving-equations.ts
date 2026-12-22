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

/** "Solve: left op right" as a choice of sets, or "Solve for x: ... What number does x have to be greater than?". */
const inequality: Check = (p) => {
  let m;
  if ((m = p.prompt.match(/^Solve for x: (.*) (>|<) (-?\d+)\. What number does x have to be (greater|less) than\?/))) {
    const boundary = solveLinear(m[1], m[3]);
    const dir = evaluate(m[1], { x: boundary + 1 }) > +m[3] === (m[2] === ">") ? "greater" : "less";
    if (dir !== m[4]) return `the prompt says ${m[4]}, the solution is ${dir}`;
    return expectAnswer(p, boundary);
  }
  if ((m = p.prompt.match(/^Solve: (.*) (>|<|≥|≤) (.*)$/))) {
    const [left, op, right] = [m[1], m[2], m[3]];
    const holds = (x: number) => {
      const v = evaluate(left, { x });
      const c = evaluate(right, { x });
      return op === ">" ? v > c : op === "<" ? v < c : op === "≥" ? v >= c : v <= c;
    };
    return onlyRight(p, (choice) => {
      const f = setOf(choice);
      return !!f && sameSet(f, holds);
    });
  }
  return "unread";
};

/** The smallest whole number that works, found by trying them in turn. */
const smallest = (works: (n: number) => boolean): number => {
  for (let n = 0; n < 1000; n += 1) if (works(n)) return n;
  return NaN;
};

/** Algebra 1, unit solving-equations: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "one-step-equations": (p) => wordOrLinear(p),
  "two-step-equations": (p) => wordOrLinear(p),
  // The prompt explains "consecutive integers" in brackets; the harness reads the plain wording.
  "multi-step-equations": (p) => wordOrLinear({ ...p, prompt: p.prompt.replace(" (whole numbers in a row, like 7, 8, 9)", "") }),
  "equations-with-fractions": (p) => {
    const w = p.prompt.match(/^A wallet held some money\. \w+ spent (\d+)\/(\d+) of it on [\w ]+, and \$(\d+) was left\. How many dollars were in the wallet at first\?$/);
    if (w) {
      const start = (+w[3] * +w[2]) / (+w[2] - +w[1]);
      return Number.isInteger(start) ? expectAnswer(p, start) : "the wallet does not come out whole";
    }
    const m = p.prompt.match(/^What is the least common denominator of (.*?)\?(?: \(It is the smallest number every denominator divides into\.\))?$/);
    if (m) {
      const ds = [...m[1].matchAll(/1\/(\d+)/g)].map((d) => +d[1]);
      const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
      const lcd = ds.reduce((acc, d) => (acc * d) / g(acc, d), 1);
      return onlyRight(p, (c) => +c === lcd);
    }
    return linearOrError(p);
  },
  "linear-inequalities": (p) => {
    if (p.prompt === "When do you flip the inequality sign?") return p.answer === "When multiplying or dividing by a negative" ? null : "wrong key";
    let m;
    if (p.prompt.startsWith("Solve")) return inequality(p);
    if ((m = p.prompt.match(/^\w+ has \$(\d+) to spend on a \$(\d+) shirt and some pairs of socks at \$(\d+) a pair\. What is the greatest number of pairs of socks \w+ can buy\?$/))) return expectAnswer(p, Math.floor((+m[1] - +m[2]) / +m[3]));
    if ((m = p.prompt.match(/^A streaming plan costs \$(\d+) a month plus \$(\d+) for each movie rental\. \w+ can spend at most \$(\d+) a month\. What is the greatest number of movies \w+ can rent in a month\?$/))) return expectAnswer(p, Math.floor((+m[3] - +m[1]) / +m[2]));
    return "unread";
  },  "multi-step-inequalities": (p) => {
    if (p.prompt.startsWith("Solve")) return inequality(p);
    let m;
    if ((m = p.prompt.match(/^([\w ]+ A) costs \$(\d+) to [\w ]+ plus \$(\d+) a \w+\. ([\w ]+ B) costs \$(\d+) to [\w ]+ plus \$(\d+) a \w+\. What is the smallest number of \w+ that makes \1 cost less than \4\?$/))) {
      const [f1, r1, f2, r2] = [+m[2], +m[3], +m[5], +m[6]];
      return expectAnswer(p, smallest((n) => f1 + r1 * n < f2 + r2 * n));
    }
    if ((m = p.prompt.match(/^\w+ sells ([\w-]+) for \$(\d+) each\. [\w ]+ \$(\d+), and [\w ]+ \$(\d+)\. What is the smallest number of \1 \w+ can sell to have at least \$(\d+) left after paying those costs\?$/))) {
      const [price, cost, once, goal] = [+m[2], +m[3], +m[4], +m[5]];
      return expectAnswer(p, smallest((n) => price * n - cost * n - once >= goal));
    }
    return "unread";
  },
};
