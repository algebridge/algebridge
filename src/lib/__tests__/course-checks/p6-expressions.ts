import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Expressions and Equations. They read the numbers
   from the prompt text and work the answer out their own way: equations are
   solved by evaluating both sides at two values of x, expressions are judged
   by evaluating them at several values (never by comparing the spelling). */

const norm = (t: string) => t.replace(/[−–]/g, "-");
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const NUM = String.raw`\d+\/\d+|\d+(?:\.\d+)?`;
const toNum = (s: string) => (s.includes("/") ? Number(s.split("/")[0]) / Number(s.split("/")[1]) : Number(s));
const numsIn = (t: string) => [...t.matchAll(new RegExp(NUM, "g"))].map((m) => toNum(m[0]));
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** Evaluates a written expression: × ÷ + − brackets, powers written with superscripts, 3x and 3(x + 1) meaning times, letters from env. */
function calc(src: string, env: Record<string, number> = {}): number {
  let s = norm(src).replace(/×/g, "*").replace(/÷/g, "/");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "**" + [...m].map((ch) => SUPS.indexOf(ch)).join(""));
  s = s.replace(/[a-zA-Z]/g, (ch) => {
    if (!(ch in env)) throw new Error(`no value for ${ch}`);
    return `(${env[ch]})`;
  });
  s = s.replace(/(\d|\))\s*\(/g, "$1*(").replace(/\)\s*(\d)/g, ")*$1");
  if (!/^[0-9+\-*/().\s]+$/.test(s)) throw new Error(`cannot read "${src}"`);
  return Function(`"use strict"; return (${s});`)() as number;
}

/** Solves a linear equation "left = right" in x by evaluating left minus right at 0 and at 1. */
function solveLinear(eq: string): number | null {
  const [L, R] = eq.split(" = ");
  if (L === undefined || R === undefined) return null;
  const f = (x: number) => calc(L, { x }) - calc(R, { x });
  const a = f(0);
  const b = f(1) - a;
  return Math.abs(b) < 1e-12 ? null : -a / b;
}

const XS = [1, 2, 3, 5, 8, 13];
const same = (a: string, b: string) => XS.every((x) => near(calc(a, { x }), calc(b, { x })));

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;

  return {
    "p6-one-step-equations": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;

      // Which equation matches the story?
      if (/Which equation matches the story\?$/.test(t)) {
        const story = t.split(" Let x be ")[0];
        const ns = numsIn(story);
        if (ns.length !== 2) return "the story should hold exactly two numbers";
        const [s, L] = [Math.min(...ns), Math.max(...ns)];
        const groups = /equal|each|every|same|hiked/i.test(story);
        const want = groups ? L / s : L - s;
        return onlyRight(p, (c) => {
          const sol = solveLinear(norm(c));
          return sol !== null && close(sol, want);
        });
      }

      // Solve an equation from a story.
      if ((m = t.match(/ Solve (.+?) to find /))) {
        const eq = m[1];
        const sol = solveLinear(eq);
        if (sol === null) return "could not solve the equation";
        const story = t.slice(0, t.indexOf(" Solve "));
        const ns = numsIn(story);
        const inEq = numsIn(eq);
        if (!inEq.every((v) => ns.some((w) => close(v, w)))) return "the equation uses a number the story does not";
        const groups = /equal|each|every|same|hiked/i.test(story);
        if (groups === eq.includes("+")) return "the equation does not match the story (adding or groups)";
        if (sol <= 0) return "x should be positive";
        return expectAnswer(p, sol);
      }

      // A tape diagram.
      if (/^A tape diagram shows .* What is x\?$/.test(t)) {
        const ns = numsIn(t);
        if (ns.length !== 2) return "a tape diagram needs exactly two numbers";
        const [s, L] = [Math.min(...ns), Math.max(...ns)];
        if (/other (part|piece)/.test(t)) return expectAnswer(p, L - s);
        if (/equally|equal parts/.test(t)) return expectAnswer(p, L / s);
        return "unread";
      }

      // Which value makes it true.
      if ((m = t.match(/^Which value of x makes (.+) true\?$/))) {
        const sol = solveLinear(m[1]);
        if (sol === null) return "could not solve the equation";
        return onlyRight(p, (c) => close(Number(c), sol));
      }

      // Which step.
      if ((m = t.match(/^To solve (.+), what should you do to both sides\?$/))) {
        const eq = m[1];
        const add = /^x \+ (\d+) = /.exec(eq);
        const mul = /^(\d+)x = /.exec(eq);
        if (add) return onlyRight(p, (c) => c === `Subtract ${add[1]}`);
        if (mul) return onlyRight(p, (c) => c === `Divide by ${mul[1]}`);
        return "unread";
      }
      return "unread";
    },

    "p6-equivalent-expressions": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;

      if ((m = t.match(/^Which expression is equal to (.+)\?$/))) {
        const e = m[1];
        return onlyRight(p, (c) => same(c, e));
      }

      // Split rectangles: height h, one part x, the other c.
      if (/Which expression (gives the area|adds the area)/.test(t) && /x (feet|inches)/.test(t)) {
        const ns = numsIn(t.split(" Which expression")[0]);
        if (ns.length !== 2) return "a split rectangle should hold two numbers";
        const [ht, c] = ns;
        return onlyRight(p, (ch) => XS.every((x) => near(calc(ch, { x }), ht * (x + c))));
      }

      // Each person pays x dollars and c dollars.
      if (/x dollars/.test(t) && /^.*Which expression shows /.test(t)) {
        const ns = numsIn(t.split(" Which expression")[0]);
        if (ns.length !== 2) return "a cost story should hold two numbers";
        const [a, c] = ns;
        return onlyRight(p, (ch) => XS.every((x) => near(calc(ch, { x }), a * (x + c))));
      }

      // Full containers and loose items.
      if (/loose|single/.test(t) && /Which expression shows/.test(t)) {
        const ns = numsIn(t.split(" Which expression")[0]);
        if (ns.length !== 4) return "a container story should hold four numbers";
        const [a, b, c, d] = ns;
        return onlyRight(p, (ch) => XS.every((x) => near(calc(ch, { x }), (a + c) * x + b + d)));
      }

      if (/^Which pair of expressions has the same value for every value of x\?$/.test(t)) {
        return onlyRight(p, (c) => {
          const parts = c.split(" and ");
          return parts.length === 2 && same(parts[0], parts[1]);
        });
      }

      if ((m = t.match(/What is the total area of the .+ in square (?:feet|inches)\?$/))) {
        const ns = numsIn(t.split(" What is")[0]);
        if (ns.length !== 3) return "a split rectangle should hold three numbers";
        const [ht, a, b] = ns;
        return expectAnswer(p, ht * a + ht * b);
      }

      if ((m = t.match(/So (\d+) \+ (\d+) = (\d+)\(\? \+ (\d+)\)\. How many/))) {
        const [A, B, g, n] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4])];
        const before = numsIn(t.split(" So ")[0]);
        if (!(before.includes(A) && before.includes(B) && before.includes(g))) return "the story numbers do not match the equation";
        if (B / g !== n || !Number.isInteger(A / g)) return "the equation does not factor evenly";
        return expectAnswer(p, A / g);
      }

      if ((m = t.match(/The total cost is (\d+)\(x \+ (\d+)\) or (\d+)x \+ (\d+)\. Find the total cost in dollars when x = (\d+)\.$/))) {
        const [a, c, a2, ac, v] = m.slice(1).map(Number);
        if (a !== a2 || a * c !== ac) return "the two expressions are not equal";
        const story = t.split(" The total cost")[0];
        const ns = numsIn(story);
        if (!(ns.includes(a) && ns.includes(c))) return "the story numbers do not match the expressions";
        return expectAnswer(p, a2 * v + ac);
      }
      return "unread";
    },

    "p6-exponents-expressions": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;

      // A power in a story.
      if ((m = t.match(/What is (\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/))) {
        const b = Number(m[1]);
        const n = Number([...m[2]].map((ch) => SUPS.indexOf(ch)).join(""));
        if (t.split(`${b}${m[2]}`).length < 3) return "the story does not state the power";
        let v = 1;
        for (let i = 0; i < n; i++) v *= b;
        return expectAnswer(p, v);
      }

      if ((m = t.match(/^Which is the same as (\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/))) {
        const v = calc(m[1]);
        return onlyRight(p, (c) => close(calc(c), v));
      }

      if ((m = t.match(/^Which shows (.+) written with an exponent\?$/))) {
        const v = calc(m[1]);
        return onlyRight(p, (c) => close(calc(c), v));
      }

      // Order of operations.
      if ((m = t.match(/What is the value of ([^,?]+)[,?]/))) {
        const expr = m[1];
        const story = t.slice(0, t.indexOf("What is the value"));
        const ns = numsIn(story);
        if (ns.length && !numsIn(expr).every((v) => ns.includes(v))) return "the expression uses a number the story does not";
        return expectAnswer(p, calc(expr));
      }

      // Evaluate a given expression.
      if ((m = t.match(/the expression ([^,]+), where ([a-z]) is /))) {
        const [expr, v] = [m[1], m[2]];
        const mv = t.match(/when ([a-z]) = (\d+)\?$/) ?? t.match(/(?:cost of) (\d+) /);
        if (!mv) return "unread";
        const value = Number(mv.length === 3 ? mv[2] : mv[1]);
        const story = t.split("given by the expression")[0];
        const ns = numsIn(story);
        if (ns.length && !numsIn(expr).every((w) => ns.includes(w))) return "the expression uses a number the story does not";
        return expectAnswer(p, calc(expr, { [v]: value }));
      }

      // Write an expression.
      if ((m = t.match(/Which expression shows the total cost in dollars of ([a-z]) \w+\?$/))) {
        const v = m[1];
        const ns = numsIn(t.split(" Which expression")[0]);
        if (ns.length !== 2) return "a fee and a rate are needed";
        const [fee, rate] = ns;
        return onlyRight(p, (c) => [2, 3, 7, 10].every((n) => near(calc(c, { [v]: n }), rate * n + fee)));
      }
      if ((m = t.match(/Let ([a-z]) be that number\. .* gives away (\d+) of them\. Which expression shows how many/))) {
        const [v, k] = [m[1], Number(m[2])];
        return onlyRight(p, (c) => [20, 25, 40].every((n) => near(calc(c, { [v]: n }), n - k)));
      }
      if ((m = t.match(/^Let ([a-z]) be the number of .+ shared equally among (\d+) friends\. Which expression shows how many/))) {
        const [v, k] = [m[1], Number(m[2])];
        return onlyRight(p, (c) => [12, 20, 36].every((n) => near(calc(c, { [v]: n }), n / k)));
      }

      // Write an equation.
      if (/Which equation shows the cost\?$/.test(t)) {
        const head = t.split(" Let ")[0];
        const vm = t.match(/Let ([a-z]) be the number of .+ and C the total cost in dollars\./);
        if (!vm) return "unread";
        const v = vm[1];
        const ns = numsIn(head);
        let truth: (n: number) => number;
        if (ns.length === 2) truth = (n) => ns[1] * n + ns[0];
        else if (ns.length === 1) truth = (n) => ns[0] * n;
        else return "the story should hold a fee and a rate, or a price";
        return onlyRight(p, (c) => {
          const e = c.match(/^([A-Za-z]) = (.+)$/);
          return !!e && e[1] === "C" && [2, 5, 9].every((n) => near(calc(e[2], { [v]: n }), truth(n)));
        });
      }

      // Tables.
      if (/The pattern keeps going\. What is /.test(t) || /Which equation fits every column of the table\?$/.test(t)) {
        const tab = tablesIn(t)[0];
        if (!tab || tab.length !== 2) return "unread";
        const xs = tab[0].cells.map(Number);
        const ys = tab[1].cells.map(Number);
        if (xs.length < 3 || xs.some((v) => !Number.isFinite(v)) || ys.some((v) => !Number.isFinite(v))) return "unread";
        const slope = (ys[1] - ys[0]) / (xs[1] - xs[0]);
        const icept = ys[0] - slope * xs[0];
        if (!xs.every((x, i) => near(slope * x + icept, ys[i]))) return "the table is not a straight pattern";
        if ((m = t.match(/What is .* (\d+) \w+\?$/))) return expectAnswer(p, slope * Number(m[1]) + icept);
        const lm = t.match(/Let ([a-z]) be the number of .+ and ([A-Za-z]) the /);
        if (!lm) return "unread";
        return onlyRight(p, (c) => {
          const e = c.match(/^([A-Za-z]) = (.+)$/);
          return !!e && e[1] === lm[2] && xs.every((x, i) => near(calc(e[2], { [lm[1]]: x }), ys[i]));
        });
      }

      // What a number means.
      if ((m = t.match(/is given by (\d+)([a-z]) \+ (\d+)\. What does the (\d+) tell you\?$/))) {
        const [coef, c0, asked] = [Number(m[1]), Number(m[3]), Number(m[4])];
        if (coef === c0) return "the two numbers are the same";
        let prefix: string;
        if (asked === coef) prefix = "The cost of each ";
        else if (asked === c0) prefix = "A one-time fee";
        else return "the number asked about is not in the expression";
        return onlyRight(p, (c) => c.startsWith(prefix) && c.includes(String(asked)));
      }

      // Dependent and independent.
      if ((m = t.match(/The equation ([A-Za-z]) = (.+?) gives the cost/))) {
        const lhs = m[1];
        const rhs = (m[2].match(/[a-z]/) ?? [""])[0];
        if (!rhs) return "unread";
        if (/independent variable/.test(t)) return onlyRight(p, (c) => c.startsWith(`${rhs}, `));
        if (/dependent variable/.test(t)) return onlyRight(p, (c) => c.startsWith(`${lhs}, `));
        return "unread";
      }

      // Coefficient.
      if ((m = t.match(/In the expression (\d+)([a-z]) \+ (\d+), what is the coefficient of /))) {
        return onlyRight(p, (c) => Number(c) === Number(m![1]));
      }
      return "unread";
    },
  };
}
