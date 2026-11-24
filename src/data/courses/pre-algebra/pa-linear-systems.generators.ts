import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, coef, fillToCount, fmtNum, frac, lin, mcChoices, plusTerm, randInt, trapsFor, twoVar } from "@/lib/problem-utils";

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

/** A nonzero integer in [-max, max]. */
function nz(max: number): number {
  const v = randInt(1, max);
  return randInt(0, 1) === 0 ? v : -v;
}

/** A nonzero integer in [-max, max] that is not 1 or -1. */
function nz2(max: number): number {
  const v = randInt(2, max);
  return randInt(0, 1) === 0 ? v : -v;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Two different names from the shared list. */
function twoNames(): [string, string] {
  const a = pick(PROBLEM_NAMES);
  let b = pick(PROBLEM_NAMES);
  while (b === a) b = pick(PROBLEM_NAMES);
  return [a, b];
}

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

type Wrong = { value: string; why: string; step?: number };

/** The first three candidate wrong answers that are distinct and differ from the key. */
function wrongThree(answer: string, candidates: Wrong[]): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (sameChoice(c.value, answer)) continue;
    if (out.some((o) => sameChoice(o.value, c.value))) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  return out;
}

function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], explanation: string): PracticeProblem {
  const three = wrongThree(answer, wrong);
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, three.map((w) => w.value)),
    traps: trapsFor(answer, three.map((w) => trap(w.value, w.why, w.step))),
    explanation,
  };
}

/** A card whose choices are a fixed list that holds the key. */
function fixedCard(prompt: string, hint: string, answer: string, choices: readonly string[], wrong: Wrong[], explanation: string): PracticeProblem {
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, choices.filter((c) => c !== answer)),
    traps: trapsFor(answer, wrong.filter((w) => w.value !== answer).map((w) => trap(w.value, w.why, w.step))),
    explanation,
  };
}

/**
 * The three moves that solve A·v + B = C·v + D (C may be 0): get the variable
 * terms on the left, the numbers on the right, then divide. Always three
 * steps, so a trap can name the move it breaks: 0 = moving the variable
 * term, 1 = moving the number, 2 = dividing.
 */
function solveSteps(A: number, B: number, C: number, D: number, v = "x"): string[] {
  const K = A - C;
  const s0 =
    C === 0
      ? `the ${v}-terms are already on the left: ${lin(K, B, v)} = ${fmtNum(D)}`
      : C > 0
        ? `subtract ${coef(C, v)} from both sides: ${lin(K, B, v)} = ${fmtNum(D)}`
        : `add ${coef(-C, v)} to both sides: ${lin(K, B, v)} = ${fmtNum(D)}`;
  const s1 =
    B === 0
      ? `the ${v}-term is already alone: ${coef(K, v)} = ${fmtNum(D)}`
      : B > 0
        ? `subtract ${B} from both sides: ${coef(K, v)} = ${fmtNum(D - B)}`
        : `add ${-B} to both sides: ${coef(K, v)} = ${fmtNum(D - B)}`;
  const s2 = K === 1 ? `the coefficient of ${v} is 1, so there is nothing to divide: ${v} = ${frac(D - B, K)}` : `divide both sides by ${K}: ${v} = ${frac(D - B, K)}`;
  return [s0, s1, s2];
}

/**
 * The usual slips on A·x + B = C·x + D, as numbers, each with the step it
 * breaks (offset by the steps that come before the three solving moves).
 */
function solveTraps(A: number, B: number, C: number, D: number, offset: number): Trap[] {
  const K = A - C;
  const out: Trap[] = [];
  if (A + C !== 0 && C !== 0) out.push(trap((D - B) / (A + C), "To move the x-term off the right side, do the opposite of it to both sides. Its sign changes as it crosses over.", offset));
  if (B !== 0) out.push(trap((D + B) / K, "To clear the number from the x side, do the opposite of it to both sides.", offset + 1));
  if (K !== 1 && K !== -1) out.push(trap(D - B, "That is the value of the whole x-term. Divide by the number in front of x to get x alone.", offset + 2));
  out.push(trap(-(D - B) / K, "Check the sign when you divide: a negative over a positive, or a positive over a negative, is negative.", offset + 2));
  return out;
}

const WORD = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"] as const;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/* ── Solution counts ──────────────────────────────────────────────────── */

type Count = "one" | "none" | "infinite";
const LABEL: Record<Count, string> = { one: "One solution", none: "No solution", infinite: "Infinitely many solutions" };
const ASK: Record<Count, string> = { one: "exactly one solution", none: "no solution", infinite: "infinitely many solutions" };
const CHOICES = [LABEL.one, LABEL.none, LABEL.infinite];

/** A·x + B written in disguise: brackets, brackets plus a number, or split x-terms; plain when nothing else fits. */
function disguise(A: number, B: number, style: number): { text: string; how: "distribute" | "combine" | "plain" } {
  if (style === 0 || style === 1) {
    const fs = [2, 3, 4, 5].filter((f) => A % f === 0);
    if (fs.length) {
      const f = pick(fs);
      const u = A / f;
      if (style === 0 && B % f === 0) return { text: `${f}(${lin(u, B / f)})`, how: "distribute" };
      const v = nz(4);
      const q = B - f * v;
      if (q !== 0) return { text: `${f}(${lin(u, v)})${plusTerm(q)}`, how: "distribute" };
      return { text: `${f}(${lin(u, v)})`, how: "distribute" };
    }
  }
  if (style === 2) {
    let a1 = nz(6);
    if (a1 === A) a1 = A + 2;
    const a2 = A - a1;
    if (a2 !== 0 && a1 !== 0) return { text: `${lin(a1, B)}${plusTerm(a2, "x")}`, how: "combine" };
  }
  return { text: lin(A, B), how: "plain" };
}

type CountEq = { text: string; left: string; right: string; A: number; B: number; C: number; D: number; leftHow: string; rightHow: string };

/** An equation of the asked kind, with its simplified sides. */
function countEquation(kind: Count): CountEq {
  const A = nz(4) * pick([2, 3]);
  const B = nz(12);
  let C = A;
  let D = B;
  if (kind === "one") {
    C = A + nz(4);
    if (C === 0) C = 2 * A;
    D = nz(12);
  } else if (kind === "none") {
    D = B + nz(9);
  }
  const L = disguise(A, B, randInt(0, 1));
  const R = disguise(C, D, randInt(0, 3) === 0 ? 0 : randInt(2, 3));
  return { text: `${L.text} = ${R.text}`, left: L.text, right: R.text, A, B, C, D, leftHow: L.how, rightHow: R.how };
}

/** The steps that sort an equation, simplified to A·x + B = C·x + D, into one, none or infinitely many. Always four. */
function countSteps(e: CountEq): string[] {
  const { A, B, C, D } = e;
  const side = (how: string, text: string, a: number, b: number, name: string) =>
    how === "plain" ? `the ${name} side is already simple: ${lin(a, b)}` : `${how === "distribute" ? "distribute" : "combine like terms"} on the ${name}: ${text} becomes ${lin(a, b)}`;
  const steps = [side(e.leftHow, e.left, A, B, "left"), side(e.rightHow, e.right, C, D, "right")];
  if (A === C) {
    const move = C > 0 ? `subtract ${coef(C)} from both sides` : `add ${coef(-C)} to both sides`;
    steps.push(`${move}: the x-terms cancel, leaving ${B} = ${D}`);
    steps.push(B === D ? `${B} = ${D} is always true, so every number works: infinitely many solutions` : `${B} = ${D} is never true, so no number works: no solution`);
  } else {
    steps.push(`the x-coefficients ${A} and ${C} are different, so the x-terms do not cancel`);
    steps.push(`${lin(A - C, B)} = ${D} has exactly one solution`);
  }
  return steps;
}

const kindOf = (e: CountEq): Count => (e.A !== e.C ? "one" : e.B === e.D ? "infinite" : "none");

/** Wrong labels for an equation of a known kind, each with its reason and the step it breaks. */
function countWrong(kind: Count): Wrong[] {
  if (kind === "none")
    return [
      { value: LABEL.infinite, why: "The x-terms cancel, but the numbers left are not equal. A false statement means no number works.", step: 3 },
      { value: LABEL.one, why: "After the x-terms cancel there is no x left to solve for. Look at the statement that is left.", step: 2 },
    ];
  if (kind === "infinite")
    return [
      { value: LABEL.none, why: "The statement left after the x-terms cancel is true, so every number works.", step: 3 },
      { value: LABEL.one, why: "Both sides simplify to the same expression, so x cancels completely.", step: 2 },
    ];
  return [
    { value: LABEL.none, why: "The x-terms have different coefficients, so they do not cancel. One x value balances the sides.", step: 2 },
    { value: LABEL.infinite, why: "Infinitely many solutions needs both sides to be the same expression. Here the x-coefficients differ.", step: 2 },
  ];
}

/* ── Systems ─────────────────────────────────────────────────────────── */

const slopeEq = (m: number, b: number) => `y = ${lin(m, b)}`;

const CHECK_CHOICES = ["Yes, it makes both equations true", "No, it makes only the first equation true", "No, it makes only the second equation true", "No, it makes neither equation true"] as const;

const SOL_GLOSS = "(A solution is a value of x that makes the equation true.)";
const SYS_GLOSS = "(The solution is the x and y that make both equations true.)";

/** Two plans, each a starting charge plus a price per step. */
const PLAN_CTX = [
  { A: "Gym A", B: "Gym B", nouns: "gyms", start: "to join", per: "per visit", unit: "visit", units: "visits" },
  { A: "Plan A", B: "Plan B", nouns: "plans", start: "to start", per: "each month", unit: "month", units: "months" },
] as const;

const planText = (c: (typeof PLAN_CTX)[number], who: string, a: number, r: number) => `${who} costs $${a} ${c.start}, plus $${r} ${c.per}.`;

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-variables-both-sides": (seeds) =>
    fillToCount("pa-variables-both-sides", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 7) {
        // Two plans cost the same: the equation is given, solve it.
        const c = pick(PLAN_CTX);
        const r2 = randInt(1, 5);
        const r1 = r2 + randInt(1, 5);
        const t = randInt(2, 12);
        const a1 = randInt(2, 8) * 5;
        const a2 = a1 + (r1 - r2) * t;
        return {
          id: "",
          type: "numeric",
          prompt: `${planText(c, c.A, a1, r1)} ${planText(c, c.B, a2, r2)} They cost the same after x ${c.units}, when ${lin(r1, a1)} = ${lin(r2, a2)}. What is x?`,
          hint: "Get the x-terms on one side and the numbers on the other. Then divide by the number in front of x.",
          answer: t,
          traps: trapsFor(t, [
            ...solveTraps(r1, a1, r2, a2, 1).slice(0, 3),
          ]),
          explanation: [`the equation is ${lin(r1, a1)} = ${lin(r2, a2)}`, ...solveSteps(r1, a1, r2, a2)].join(" → "),
        };
      }
      if (kind === 0) {
        // Ax + B = Cx + D, a whole answer.
        let A = nz(9);
        let C = nz(9);
        while (A === C || A - C === 1) [A, C] = [nz(9), nz(9)];
        const x = nz(10);
        const B = nz(15);
        const D = (A - C) * x + B;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${lin(A, B)} = ${lin(C, D)}.`,
          hint: "Move the x-terms to one side by doing the same thing to both sides. Then move the numbers to the other side and divide.",
          answer: x,
          traps: trapsFor(x, solveTraps(A, B, C, D, 0)),
          explanation: solveSteps(A, B, C, D).join(" → "),
        };
      }
      if (kind === 1) {
        // a(x + p) = Cx + D.
        const a = nz2(6);
        let C = nz(9);
        while (a - C === 0 || a - C === 1) C = nz(9);
        const p = nz(9);
        const x = nz(9);
        const D = a * (x + p) - C * x;
        const steps = [`distribute ${a}: ${lin(a, a * p)} = ${lin(C, D)}`, ...solveSteps(a, a * p, C, D)];
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${a}(${lin(1, p)}) = ${lin(C, D)}.`,
          hint: `Distribute the ${a} to both terms in the brackets first. Then get the x-terms on one side and the numbers on the other.`,
          answer: x,
          traps: trapsFor(x, [
            trap((D - p) / (a - C), `The ${a} multiplies both terms inside the brackets, the number as well as x.`, 0),
            a < 0 ? trap((D + a * p) / (a - C), "Check the sign of the second product when you distribute a negative number.", 0) : null,
            ...solveTraps(a, a * p, C, D, 1),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // ±a(x + p) combined with bx on the left, Cx + D on the right.
        const a = randInt(2, 6);
        const s = randInt(0, 1) === 0 ? 1 : -1;
        let b = nz(7);
        while (s * a + b === 0) b = nz(7);
        const A = s * a + b;
        let C = nz(8);
        while (A - C === 0 || A - C === 1) C = nz(8);
        const p = nz(8);
        const x = nz(9);
        const B = s * a * p;
        const D = (A - C) * x + B;
        const left = s > 0 ? `${a}(${lin(1, p)})${plusTerm(b, "x")}` : `${coef(b)} − ${a}(${lin(1, p)})`;
        const expanded = s > 0 ? `${lin(a, a * p)}${plusTerm(b, "x")}` : `${coef(b)}${plusTerm(-a, "x")}${plusTerm(-a * p)}`;
        const steps = [`distribute: ${expanded} = ${lin(C, D)}`, `combine like terms on the left: ${lin(A, B)} = ${lin(C, D)}`, ...solveSteps(A, B, C, D)];
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${left} = ${lin(C, D)}.`,
          hint: s > 0 ? "Distribute first, then combine the two x-terms on the left before moving anything across." : "The minus in front of the brackets multiplies both terms inside. Distribute it, combine like terms, then solve.",
          answer: x,
          traps: trapsFor(x, [
            s < 0
              ? trap((D + B) / (A - C), "The minus in front of the brackets multiplies the number inside too, so its sign flips.", 0)
              : trap((D - p) / (A - C), `The ${a} multiplies both terms inside the brackets.`, 0),
            A - b !== C ? trap((D - B) / (A - b - C), "Combine both x-terms on the left before you move anything.", 1) : null,
            ...solveTraps(A, B, C, D, 2),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 3) {
        if (randInt(0, 1) === 0) {
          // (1/n)(n·u x + n·v) = Cx + D.
          const n = randInt(2, 4);
          const u = nz(4);
          const v = nz(6);
          let C = nz(7);
          while (u - C === 0 || u - C === 1) C = nz(7);
          const x = nz(9);
          const D = (u - C) * x + v;
          const steps = [`multiply each term inside by 1/${n}: ${lin(u, v)} = ${lin(C, D)}`, ...solveSteps(u, v, C, D)];
          return {
            id: "",
            type: "numeric",
            prompt: `Solve for x: (1/${n})(${lin(n * u, n * v)}) = ${lin(C, D)}.`,
            hint: `Multiplying by 1/${n} is the same as dividing by ${n}. Divide both terms in the brackets by ${n}, then solve.`,
            answer: x,
            traps: trapsFor(x, [trap((D - n * v) / (u - C), `The 1/${n} multiplies both terms in the brackets, the number as well as the x-term.`, 0), ...solveTraps(u, v, C, D, 1)]),
            explanation: steps.join(" → "),
          };
        }
        // (p/n)x + B = Cx + D, with x a multiple of n so the answer is whole.
        const n = randInt(2, 5);
        const p = pick([1, 2, 3, 4].filter((q) => q < n && gcd(q, n) === 1));
        const C = nz(3);
        const x = n * nz(4);
        const B = nz(10);
        const D = (p * x) / n + B - C * x;
        const steps = [`multiply every term on both sides by ${n}: ${lin(p, n * B)} = ${lin(n * C, n * D)}`, ...solveSteps(p, n * B, n * C, n * D)];
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: (${p}/${n})x${plusTerm(B)} = ${lin(C, D)}.`,
          hint: `Multiply every term on both sides by ${n} to clear the fraction. Then solve as usual.`,
          answer: x,
          traps: trapsFor(x, [trap((n * D - B) / (p - n * C), `Multiply every term on both sides by ${n}, not just the fraction.`, 0), ...solveTraps(p, n * B, n * C, n * D, 1)]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 4) {
        // Ax + B = Cx + D with a fraction answer.
        let A = nz(9);
        let C = nz(9);
        while (Math.abs(A - C) < 2 || Math.abs(A - C) > 6) [A, C] = [nz(9), nz(9)];
        const K = A - C;
        const B = nz(12);
        let top = nz(14);
        while (top % K === 0) top = nz(14);
        const D = top + B;
        const answer = top / K;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${lin(A, B)} = ${lin(C, D)}. Write your answer as a fraction.`,
          hint: "Solve as usual. When the last division does not come out even, leave x as a fraction in lowest terms.",
          answer,
          traps: trapsFor(answer, [trap(K / top, "The number in front of x goes on the bottom of the fraction: divide the number side by the x-coefficient.", 2), ...solveTraps(A, B, C, D, 0)]),
          explanation: solveSteps(A, B, C, D).join(" → "),
        };
      }
      if (kind === 5) {
        // a(x + p) = c(x + r), multiple choice.
        let [a, c, p, r, x] = [4, 2, 1, 5, 3];
        for (let tries = 0; tries < 80; tries++) {
          const [ta, tc, tp, tx] = [nz2(6), nz2(6), nz(8), nz(8)];
          if (ta === tc || ta - tc === 1) continue;
          const top = ta * (tx + tp) - tc * tx;
          if (top % tc !== 0) continue;
          const tr = top / tc;
          if (tr === 0 || tr === tp) continue;
          [a, c, p, r, x] = [ta, tc, tp, tr, tx];
          break;
        }
        const steps = [`distribute on both sides: ${lin(a, a * p)} = ${lin(c, c * r)}`, ...solveSteps(a, a * p, c, c * r)];
        const cands: Wrong[] = [];
        const add = (v: number, why: string, step: number) => {
          if (Number.isInteger(v)) cands.push({ value: String(v), why, step });
        };
        add((r - p) / (a - c), "The number outside each bracket multiplies both terms inside, the number as well as x.", 0);
        add(-x, "Check the signs as you move terms across: each move does the opposite operation.", 3);
        add((c * r + a * p) / (a - c), "To clear the number from the x side, do the opposite of it to both sides.", 2);
        if (a + c !== 0) add((c * r - a * p) / (a + c), "To move the x-term off the right side, subtract it from both sides (or add it if it is negative).", 1);
        add(c * r - a * p, "That is the value of the whole x-term. Divide by the number in front of x.", 3);
        return mcCard(
          `Which value of x makes ${a}(${lin(1, p)}) = ${c}(${lin(1, r)}) true?`,
          "Distribute on both sides, then get x alone. You can also test each choice in both sides.",
          String(x),
          cands,
          steps.join(" → ")
        );
      }
      // A number puzzle in words.
      const a = randInt(3, 9);
      const c = randInt(1, a - 1);
      const b = nz(20);
      let n = randInt(2, 15);
      if ((a - c) * n + b === 0) n += 1;
      const d = (a - c) * n + b;
      const sayB = b > 0 ? `plus ${b}` : `minus ${-b}`;
      const sayD = d > 0 ? `plus ${d}` : `minus ${-d}`;
      const other = c === 1 ? "the number" : `${WORD[c]} times the number`;
      const steps = [`call the number x: ${lin(a, b)} = ${lin(c, d)}`, ...solveSteps(a, b, c, d)];
      return {
        id: "",
        type: "numeric",
        prompt: `${cap(WORD[a])} times a number, ${sayB}, is the same as ${other}, ${sayD}. What is the number?`,
        hint: "Call the number x and write each side of the sentence as an expression. Then solve the equation.",
        answer: n,
        traps: trapsFor(n, solveTraps(a, b, c, d, 1)),
        explanation: steps.join(" → "),
      };
    }),

  "pa-solution-count": (seeds) =>
    fillToCount("pa-solution-count", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 6) {
        // Two gyms: how many visits make them cost the same?
        const want = pick(["one", "none", "infinite", "one", "none"] as Count[]);
        const r1 = randInt(2, 8);
        const a1 = randInt(2, 8) * 5;
        let r2 = r1;
        let a2 = a1;
        if (want === "one") {
          r2 = r1 - randInt(1, Math.min(3, r1 - 1));
          a2 = a1 + (r1 - r2) * randInt(2, 9);
        } else if (want === "none") {
          a2 = a1 + randInt(1, 3) * 5;
        }
        const e: CountEq = { text: `${lin(r1, a1)} = ${lin(r2, a2)}`, left: lin(r1, a1), right: lin(r2, a2), A: r1, B: a1, C: r2, D: a2, leftHow: "plain", rightHow: "plain" };
        return fixedCard(
          `Gym A costs $${a1} to join, plus $${r1} a visit. Gym B costs $${a2}, plus $${r2} a visit. They cost the same when ${e.text} (x is visits). How many solutions does that have? (A solution is an x that makes it true.)`,
          "Move the x-terms together. If they cancel, read the statement that is left: true means every number works, false means none does.",
          LABEL[want],
          CHOICES,
          countWrong(want),
          countSteps(e).join(" → ")
        );
      }
      if (kind === 0) {
        // How many solutions does this equation have?
        const want = pick(["one", "none", "infinite", "none", "infinite"] as Count[]);
        const e = countEquation(want);
        return fixedCard(
          `How many solutions does ${e.text} have? ${SOL_GLOSS}`,
          "Simplify each side. If the x-terms cancel, read the statement that is left: true means every number works, false means none does.",
          LABEL[want],
          CHOICES,
          countWrong(want),
          countSteps(e).join(" → ")
        );
      }
      if (kind === 1) {
        // What k gives no solution.
        const A = nz(4) * pick([2, 3]);
        const B = nz(10);
        let E = nz(12);
        if (E === B) E = B + 3;
        const L = disguise(A, B, randInt(0, 2));
        const kLeft = randInt(0, 1) === 0;
        const kSide = `kx${plusTerm(E)}`;
        const eq = kLeft ? `${kSide} = ${L.text}` : `${L.text} = ${kSide}`;
        const steps = [
          L.how === "plain" ? `the other side is ${lin(A, B)}` : `simplify the other side: ${L.text} becomes ${lin(A, B)}`,
          `no solution needs the x-terms to cancel, so k must equal ${A}`,
          `with k = ${A} the x-terms cancel and leave ${kLeft ? `${E} = ${B}` : `${B} = ${E}`}, which is false, so there is no solution`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `What value of k makes ${eq} have no solution? ${SOL_GLOSS}`,
          hint: "No solution happens when the x-terms cancel and the numbers left over do not match. Make the x-coefficients equal.",
          answer: A,
          traps: trapsFor(A, [
            trap(-A, "The x-terms cancel when the two coefficients are equal, not opposite.", 1),
            trap(E, "k is the number in front of x. Match it to the x-coefficient on the other side, not to a constant.", 1),
            trap(B, "k sits in front of x, so compare it with the x-coefficient on the other side.", 1),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 5) {
        // What k gives infinitely many solutions.
        if (randInt(0, 1) === 0) {
          const f = randInt(2, 6);
          const u = nz(5);
          const k0 = nz(9);
          const steps = [
            `distribute the ${f}: ${coef(f * u)} + ${f}k = ${lin(f * u, f * k0)}`,
            `the x-terms already match, so the numbers must match too: ${f}k = ${f * k0}`,
            `divide both sides by ${f}: k = ${k0}`,
          ];
          return {
            id: "",
            type: "numeric",
            prompt: `What value of k makes ${f}(${coef(u)} + k) = ${lin(f * u, f * k0)} have infinitely many solutions? ${SOL_GLOSS}`,
            hint: `Distribute the ${f}. For every x to work, both sides must be the same expression, so the numbers must match.`,
            answer: k0,
            traps: trapsFor(k0, [
              trap(f * k0, `The ${f} multiplies k too. Divide the number on the right by ${f} to find k.`, 2),
              trap(-k0, "Both sides must be exactly the same expression, so the numbers must be equal, sign and all.", 1),
            ]),
            explanation: steps.join(" → "),
          };
        }
        const A = nz(4) * pick([2, 3]);
        const B = nz(12);
        const L = disguise(A, B, randInt(0, 2));
        const steps = [
          L.how === "plain" ? `the left side is ${lin(A, B)}` : `simplify the left side: ${L.text} becomes ${lin(A, B)}`,
          `the x-terms already match, so the numbers must match too: k = ${B}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `What value of k makes ${L.text} = ${coef(A)} + k have infinitely many solutions? ${SOL_GLOSS}`,
          hint: "Simplify the left side. For every x to work, both sides must be the same expression.",
          answer: B,
          traps: trapsFor(B, [
            trap(-B, "Both sides must be exactly the same expression, so k equals the number on the left, sign and all.", 1),
            trap(A, "k is a number on its own, so compare it with the number on the left, not the x-coefficient.", 1),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // Which equation has ... ?
        const want = pick(["one", "none", "infinite"] as Count[]);
        const others = (["one", "none", "infinite"] as Count[]).filter((k) => k !== want);
        const target = countEquation(want);
        const wrong: Wrong[] = [];
        for (const e of [countEquation(others[0]), countEquation(others[1]), countEquation(pick(others))]) {
          const k = kindOf(e);
          wrong.push({
            value: e.text,
            why:
              k === "one"
                ? "Simplify both sides of this one: the x-coefficients differ, so it has exactly one solution."
                : k === "none"
                  ? "Simplify both sides of this one: the x-terms cancel and leave a false statement, so it has no solution."
                  : "Simplify both sides of this one: the two sides are the same, so every number works.",
            step: 3,
          });
        }
        const steps = countSteps(target);
        steps[3] = `${steps[3]}; each other choice simplifies to a different case`;
        return mcCard(
          `Which equation has ${ASK[want]}? ${SOL_GLOSS}`,
          "Simplify both sides of each equation. Compare the x-coefficients first, then the numbers.",
          target.text,
          wrong,
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // Fill the blank so the equation has ... .
        const want = pick(["one", "none", "infinite"] as Count[]);
        const A = nz(4) * pick([2, 3]);
        const B = nz(10);
        const L = disguise(A, B, randInt(0, 2));
        const dB = nz(6);
        const A2 = A + nz(3) || A + 4;
        const sameSame = lin(A, B);
        const sameDiff = lin(A, B + dB);
        const sameDiff2 = lin(A, -B === B + dB ? B - 2 * dB : -B);
        const diffSame = lin(A2 === 0 ? 2 * A : A2, B);
        const diffDiff = lin(-A, B + dB);
        const first = L.how === "plain" ? `the left side is ${lin(A, B)}` : `simplify the left side: ${L.text} becomes ${lin(A, B)}`;
        const tagOne = "This right side has a different x-coefficient, so the x-terms do not cancel and there is exactly one solution.";
        const tagNone = "With this right side the x-terms cancel and the numbers left differ, so there is no solution.";
        const tagInf = "This right side is the same expression as the left, so every number works.";
        let answer: string;
        let wrong: Wrong[];
        let steps: string[];
        if (want === "none") {
          answer = sameDiff;
          wrong = [
            { value: sameSame, why: tagInf, step: 1 },
            { value: diffSame, why: tagOne, step: 1 },
            { value: diffDiff, why: tagOne, step: 1 },
          ];
          steps = [first, `no solution needs the same x-coefficient, ${A}, with a different number`, `${sameDiff}: the x-terms cancel and leave ${B} = ${B + dB}, which is false`];
        } else if (want === "infinite") {
          answer = sameSame;
          wrong = [
            { value: sameDiff, why: tagNone, step: 1 },
            { value: diffSame, why: tagOne, step: 1 },
            { value: sameDiff2, why: tagNone, step: 1 },
          ];
          steps = [first, "infinitely many solutions needs the very same expression on the right", `${sameSame}: the x-terms cancel and leave ${B} = ${B}, which is always true`];
        } else {
          answer = diffSame;
          wrong = [
            { value: sameSame, why: tagInf, step: 1 },
            { value: sameDiff, why: tagNone, step: 1 },
            { value: sameDiff2, why: tagNone, step: 1 },
          ];
          steps = [first, `exactly one solution needs an x-coefficient different from ${A}`, `${diffSame} has a different x-coefficient, so the x-terms do not cancel and one x balances the sides`];
        }
        return mcCard(
          `Which expression can go in the blank so that ${L.text} = ___ has ${ASK[want]}? ${SOL_GLOSS}`,
          "Simplify the left side first. Then compare: same x-coefficient or not, and same number or not.",
          answer,
          wrong,
          steps.join(" → ")
        );
      }
      // kind 4: the last line of someone's work.
      const name = pick(PROBLEM_NAMES);
      const form = randInt(0, 5);
      let stmt: string;
      let want: Count;
      if (form === 0) {
        const n = nz(12);
        stmt = `${n} = ${n}`;
        want = "infinite";
      } else if (form === 1) {
        const n = nz(12);
        let m = nz(12);
        if (m === n) m = n + 5;
        stmt = `${n} = ${m}`;
        want = "none";
      } else if (form === 2) {
        stmt = `${coef(nz2(9))} = 0`;
        want = "one";
      } else if (form === 3) {
        const a = randInt(2, 9);
        let c = randInt(2, 9);
        if (c === a) c = a + 1;
        stmt = `${coef(a)} = ${coef(c)}`;
        want = "one";
      } else if (form === 4) {
        const a = randInt(2, 9);
        const b = nz(9);
        let d = nz(9);
        if (d === b) d = b + 4;
        stmt = `${lin(a, b)} = ${lin(a, d)}`;
        want = "none";
      } else {
        const a = randInt(2, 9);
        const b = nz(9);
        stmt = `${lin(a, b)} = ${lin(a, b)}`;
        want = "infinite";
      }
      const lead =
        form === 2 || form === 3
          ? `${stmt} still has x in it, with different amounts of x on the two sides`
          : form === 4 || form === 5
            ? `${stmt}: the same x-term is on both sides, so compare the numbers`
            : `${stmt} has no x left in it`;
      const reason =
        want === "infinite"
          ? "this line is true for every value of x, so every number is a solution"
          : want === "none"
            ? "this line is false for every value of x, so no number is a solution"
            : "this line is true for just one value of x, so there is exactly one solution";
      return fixedCard(
        `${name} simplified an equation and ended with ${stmt}. How many solutions does the original equation have? ${SOL_GLOSS}`,
        "Ask whether this last line is true for every x, for no x, or for just one value of x.",
        LABEL[want],
        CHOICES,
        want === "infinite"
          ? [
              { value: LABEL.none, why: "This last line is true, and a true statement means every number works.", step: 1 },
              { value: LABEL.one, why: "When the last line is true no matter what x is, there is not just one answer.", step: 1 },
            ]
          : want === "none"
            ? [
                { value: LABEL.infinite, why: "This last line is false, and changing x cannot make it true.", step: 1 },
                { value: LABEL.one, why: "There is no x value that makes this last line true.", step: 1 },
              ]
            : [
                { value: LABEL.none, why: "One value of x makes this line true. Solve it to see which.", step: 1 },
                { value: LABEL.infinite, why: "The two sides have different amounts of x, so most values make it false. Only one value works.", step: 1 },
              ],
        [lead, reason].join(" → ")
      );
    }),

  "pa-systems": (seeds) =>
    fillToCount("pa-systems", seeds, PROBLEMS_PER_SKILL, (i) => {
      let kind = i % 7;
      if (kind === 6) kind = pick([4, 5]);
      const mcForm = Math.floor(i / 7) % 2 === 0;
      if (kind === 0) {
        // y = m1x + b1 and y = m2x + b2.
        let m1 = nz(5);
        let m2 = nz(5);
        while (m1 === m2 || m1 - m2 === 1) [m1, m2] = [nz(5), nz(5)];
        const x = nz(8);
        const y = nz(12);
        const b1 = y - m1 * x;
        const b2 = y - m2 * x;
        const e1 = slopeEq(m1, b1);
        const e2 = slopeEq(m2, b2);
        const back = `put x = ${x} into the first equation: y = ${m1} · ${par(x)}${plusTerm(b1)} = ${y}`;
        const steps = [`both equations equal y, so set them equal: ${lin(m1, b1)} = ${lin(m2, b2)}`, ...solveSteps(m1, b1, m2, b2), back];
        if (mcForm) {
          const cands: Wrong[] = [];
          if (x !== y) cands.push({ value: `(${y}, ${x})`, why: "A point is written (x, y): the x-value comes first.", step: 4 });
          cands.push({ value: `(${-x}, ${m1 * -x + b1})`, why: "Check the sign of x: moving a term across the equals sign means doing the opposite to both sides.", step: 2 });
          cands.push({ value: `(${x}, ${b1})`, why: "That y-value is where the first line crosses the y-axis. Put x into the equation to find y.", step: 4 });
          if (m1 + m2 !== 0 && (b2 - b1) % (m1 + m2) === 0) {
            const xx = (b2 - b1) / (m1 + m2);
            cands.push({ value: `(${xx}, ${m1 * xx + b1})`, why: "To move the x-term off the right side, subtract it from both sides (or add it if it is negative).", step: 1 });
          }
          cands.push({ value: `(${x + 1}, ${m2 * (x + 1) + b2})`, why: "This point is on the second line but not the first. The solution must fit both.", step: 3 });
          cands.push({ value: `(${x}, ${y + nz(3)})`, why: "Put x back into one of the equations carefully: multiply first, then add.", step: 4 });
          return mcCard(
            `Solve the system: ${e1} and ${e2}. ${SYS_GLOSS}`,
            "Both equations say what y equals, so set the two right sides equal and solve for x. Then put x back into either equation to find y.",
            `(${x}, ${y})`,
            cands,
            [...steps, `the solution is (${x}, ${y})`].join(" → ")
          );
        }
        const askY = randInt(0, 1) === 0;
        const answer = askY ? y : x;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve the system ${e1} and ${e2}. What is the value of ${askY ? "y" : "x"}? ${SYS_GLOSS}`,
          hint: askY ? "Set the two right sides equal to find x first. Then put x into either equation to get y." : "Both equations equal y, so set the right sides equal and solve for x.",
          answer,
          traps: trapsFor(
            answer,
            askY
              ? [trap(x, "That is x. Put it back into one of the equations to find y.", 4), trap(b1, "That is where the first line crosses the y-axis. Use the x you found.", 4), trap(m1 * -x + b1, "Check the sign of x before you put it back in.", 2)]
              : [trap(y, "That is the y-value of the solution. The question asks for x.", 3), ...solveTraps(m1, b1, m2, b2, 1)]
          ),
          explanation: (askY ? steps : steps.slice(0, 4)).join(" → "),
        };
      }
      if (kind === 1) {
        // y = mx + b and ax + cy = e, by substitution.
        let [m, b, a, c] = [nz(4), nz(8), nz(5), nz(4)];
        while (a + c * m === 0 || a + c * m === 1) [m, b, a, c] = [nz(4), nz(8), nz(5), nz(4)];
        const x = nz(7);
        const y = m * x + b;
        const e = a * x + c * y;
        const A = a + c * m;
        const B = c * b;
        const cTimes = Math.abs(c) === 1 ? "" : String(Math.abs(c));
        const steps = [
          `substitute ${lin(m, b)} for y in the second equation: ${coef(a)} ${c > 0 ? "+" : "−"} ${cTimes}(${lin(m, b)}) = ${e}`,
          `distribute: ${coef(a)}${plusTerm(c * m, "x")}${plusTerm(c * b)} = ${e}`,
          `combine like terms: ${lin(A, B)} = ${e}`,
          ...solveSteps(A, B, 0, e).slice(1),
        ];
        const askY = randInt(0, 1) === 0;
        if (askY) steps.push(`put x = ${x} into y = ${lin(m, b)}: y = ${m} · ${par(x)}${plusTerm(b)} = ${y}`);
        const answer = askY ? y : x;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve the system ${slopeEq(m, b)} and ${twoVar(a, c)} = ${e}. What is the value of ${askY ? "y" : "x"}? ${SYS_GLOSS}`,
          hint: `The first equation says what y equals. Put ${lin(m, b)} in place of y in the second equation and solve for x${askY ? ", then find y" : ""}.`,
          answer,
          traps: trapsFor(answer, [
            askY ? trap(x, "That is x. Put it back into the first equation to find y.", 5) : trap(y, "That is the y-value of the solution. The question asks for x.", 4),
            trap(askY ? m * ((e - b) / A) + b : (e - b) / A, `The ${c} multiplies both terms of ${lin(m, b)}, the number as well as the x-term.`, 1),
            trap(askY ? m * ((e + B) / A) + b : (e + B) / A, "To clear the number from the x side, do the opposite of it to both sides.", 3),
            !askY && A !== -1 ? trap(e - B, "That is the value of the whole x-term. Divide by the number in front of x.", 4) : null,
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // Is a claimed match right?
        const c = pick(PLAN_CTX);
        const r2 = randInt(1, 5);
        const r1 = r2 + randInt(1, 5);
        const v0 = randInt(2, 9);
        const a1 = randInt(2, 8) * 5;
        const a2 = a1 + (r1 - r2) * v0;
        const costA = (v: number) => a1 + r1 * v;
        const costB = (v: number) => a2 + r2 * v;
        const status = randInt(0, 3);
        let v = v0;
        let cost = costA(v0);
        if (status === 1) {
          v = v0 + (randInt(0, 1) === 0 ? 1 : -1) * randInt(1, Math.min(2, v0 - 1));
          cost = costA(v);
        } else if (status === 2) {
          v = v0 + (randInt(0, 1) === 0 ? 1 : -1) * randInt(1, Math.min(2, v0 - 1));
          cost = costB(v);
        } else if (status === 3) {
          v = v0 + randInt(1, 2);
          cost = costA(v) + randInt(1, 6);
          if (cost === costB(v)) cost += 1;
        }
        const okA = costA(v) === cost;
        const okB = costB(v) === cost;
        const n = pick(PROBLEM_NAMES);
        const tail = `$${cost} after ${v} ${c.units}`;
        const choices = [`Yes, both ${c.nouns} cost ${tail}`, `No, only ${c.A} costs ${tail}`, `No, only ${c.B} costs ${tail}`, `No, neither costs ${tail}`];
        const answer = okA && okB ? choices[0] : okA ? choices[1] : okB ? choices[2] : choices[3];
        const steps = [
          `${c.A} after ${v} ${c.units}: ${r1} · ${v} + ${a1} = ${costA(v)}, which ${okA ? "equals" : "does not equal"} ${cost}`,
          `${c.B} after ${v} ${c.units}: ${r2} · ${v} + ${a2} = ${costB(v)}, which ${okB ? "equals" : "does not equal"} ${cost}`,
          okA && okB ? "both cost the same amount, so the claim is right" : "the claim needs both to cost that amount, so it is not right",
        ];
        const wrong: Wrong[] = choices
          .filter((x) => x !== answer)
          .map((x) => {
            const says1 = x === choices[0] || x === choices[1];
            const says2 = x === choices[0] || x === choices[2];
            if (says1 !== okA) return { value: x, why: `Recheck ${c.A}: work out its cost after ${v} ${c.units} and compare it with $${cost}.`, step: 0 };
            if (says2 !== okB) return { value: x, why: `Recheck ${c.B}: work out its cost after ${v} ${c.units} and compare it with $${cost}.`, step: 1 };
            return { value: x, why: "The claim is right only when both costs match.", step: 2 };
          });
        return fixedCard(
          `${planText(c, c.A, a1, r1)} ${planText(c, c.B, a2, r2)} ${n} says they cost the same, $${cost}, after ${v} ${c.units}. Is ${n} right?`,
          `Work out what each one costs after ${v} ${c.units}: start plus price times ${c.units}. The claim is right only if both equal $${cost}.`,
          answer,
          choices,
          wrong,
          steps.join(" → ")
        );
      }
      if (kind === 3 && Math.floor(i / 7) % 4 === 3) {
        // How many solutions does the system have? Symbols only.
        const want = pick(["one", "none", "infinite"] as Count[]);
        const m = nz(4);
        const b = nz(9);
        let [m2, b2] = [m, b];
        if (want === "one") {
          m2 = m + nz(3);
          if (m2 === 0) m2 = 2 * m;
          b2 = nz(9);
        } else if (want === "none") {
          b2 = b + nz(6);
        }
        const k = randInt(2, 4);
        const style = randInt(0, 2);
        let e2: string;
        let rewrite: string;
        if (style === 0) {
          e2 = slopeEq(m2, b2);
          rewrite = `the second equation is already y = ${lin(m2, b2)}`;
        } else if (style === 1) {
          e2 = `${k}y = ${lin(k * m2, k * b2)}`;
          rewrite = `divide the second equation by ${k}: y = ${lin(m2, b2)}`;
        } else {
          e2 = `${twoVar(-m2, 1)} = ${b2}`;
          rewrite = `solve the second equation for y: y = ${lin(m2, b2)}`;
        }
        const steps = [
          rewrite,
          `compare: the slopes are ${m} and ${m2}, the y-intercepts are ${b} and ${b2}`,
          want === "one" ? "different slopes, so the lines cross at exactly one point: one solution" : want === "none" ? "same slope with different y-intercepts, so the lines are parallel and never meet: no solution" : "same slope and same y-intercept, so it is the same line twice: infinitely many solutions",
        ];
        const wrong: Wrong[] =
          want === "one"
            ? [
                { value: LABEL.none, why: "Parallel lines need the same slope. These slopes differ, so the lines cross.", step: 1 },
                { value: LABEL.infinite, why: "The same line needs the same slope and the same y-intercept. Compare the slopes.", step: 1 },
              ]
            : want === "none"
              ? [
                  { value: LABEL.one, why: "Rewrite both in y = mx + b form: the slopes are equal, so the lines never cross.", step: 0 },
                  { value: LABEL.infinite, why: "Same slope alone is not enough for the same line. Compare the y-intercepts too.", step: 1 },
                ]
              : [
                  { value: LABEL.none, why: "Rewrite both in y = mx + b form: the y-intercepts match too, so it is the same line.", step: 0 },
                  { value: LABEL.one, why: "The two equations describe the same line, so every point on it fits both.", step: 1 },
                ];
        return fixedCard(
          `How many solutions does the system ${slopeEq(m, b)} and ${e2} have? ${SYS_GLOSS}`,
          "Write both equations as y = mx + b. Different slopes: one solution. Same slope: compare the y-intercepts.",
          LABEL[want],
          CHOICES,
          wrong,
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // Will two plans ever cost the same?
        const c = pick(PLAN_CTX);
        const want = pick(["one", "none", "one", "none-parallel"] as const);
        let a1 = randInt(2, 8) * 5;
        let a2: number;
        let r1: number;
        let r2: number;
        let steps: string[];
        if (want === "one") {
          r2 = randInt(1, 5);
          r1 = r2 + randInt(1, 5);
          const t = randInt(2, 9);
          a2 = a1 + (r1 - r2) * t;
          steps = [`after x ${c.units}: ${c.A} costs ${lin(r1, a1)} and ${c.B} costs ${lin(r2, a2)}`, `set them equal: ${lin(r1, a1)} = ${lin(r2, a2)}`, `${coef(r1 - r2, "x")} = ${a2 - a1}, so x = ${t}`, `they cost the same after exactly ${t} ${c.units}`];
        } else if (want === "none-parallel") {
          r1 = randInt(1, 6);
          r2 = r1;
          a2 = a1 + randInt(1, 3) * 5;
          steps = [`after x ${c.units}: ${c.A} costs ${lin(r1, a1)} and ${c.B} costs ${lin(r2, a2)}`, `the price per ${c.unit} is the same, so the difference stays ${a2 - a1} dollars`, `they never cost the same`, `setting them equal gives ${a1} = ${a2}, which is never true`];
        } else {
          // The plan that starts cheaper also grows slower, so they never meet.
          r1 = randInt(1, 4);
          r2 = r1 + randInt(1, 4);
          a2 = a1 + randInt(1, 3) * 5;
          steps = [`after x ${c.units}: ${c.A} costs ${lin(r1, a1)} and ${c.B} costs ${lin(r2, a2)}`, `${c.A} starts ${a2 - a1} dollars lower, and ${c.A} also grows slower`, `the gap only gets bigger, so they never cost the same`, `setting them equal would need a negative number of ${c.units}, which does not make sense`];
        }
        const never = `The ${c.nouns} never cost the same`;
        const once = `The ${c.nouns} cost the same after exactly one number of ${c.units}`;
        const always = `The ${c.nouns} always cost the same`;
        const isOne = want === "one";
        return fixedCard(
          `${planText(c, c.A, a1, r1)} ${planText(c, c.B, a2, r2)} Will the two ${c.nouns} ever cost the same?`,
          `Write each cost as start plus price times the number of ${c.units}. Set them equal and see what happens.`,
          isOne ? once : never,
          [never, once, always],
          isOne
            ? [
                { value: never, why: `${c.B} starts higher but costs less per ${c.unit}, so ${c.A} catches up and they meet.`, step: 1 },
                { value: always, why: "Their prices per step differ, so the costs cannot match every time.", step: 1 },
              ]
            : [
                { value: once, why: `Setting the costs equal gives a statement that is never true, or a negative number of ${c.units}. They never meet.`, step: 2 },
                { value: always, why: "The costs match only if both the start and the price per step match. They do not.", step: 1 },
              ],
          steps.join(" → ")
        );
      }
      if (kind === 4) {
        // Two plans or two candles: when do they match?
        const ctx = randInt(0, 3);
        if (ctx === 3) {
          const r2 = randInt(1, 3);
          const r1 = r2 + randInt(1, 3);
          const t = randInt(2, 8);
          const H2 = r2 * t + randInt(4, 20);
          const H1 = H2 + (r1 - r2) * t;
          const steps = [
            `after h hours: candle A is ${H1} − ${coef(r1, "h")} tall and candle B is ${H2} − ${coef(r2, "h")} tall`,
            `set them equal: ${H1} − ${coef(r1, "h")} = ${H2} − ${coef(r2, "h")}`,
            `add ${coef(r1, "h")} to both sides: ${H1} = ${H2}${plusTerm(r1 - r2, "h")}`,
            `subtract ${H2} from both sides: ${coef(r1 - r2, "h")} = ${H1 - H2}`,
            r1 - r2 === 1 ? `so h = ${t}` : `divide both sides by ${r1 - r2}: h = ${t}`,
          ];
          return {
            id: "",
            type: "numeric",
            prompt: `Candle A is ${H1} cm tall and burns down ${r1} cm each hour. Candle B is ${H2} cm tall and burns down ${r2} cm each hour. After how many hours are the two candles the same height?`,
            hint: "Write each candle's height after h hours as its start minus its rate times h. Set the two heights equal and solve for h.",
            answer: t,
            traps: trapsFor(t, [
              r1 - r2 !== 1 ? trap(H1 - H2, "That is how much taller candle A starts. Divide by how much faster it burns each hour.", 4) : null,
              trap((H1 - H2) / (r1 + r2), "Both candles shrink, so the gap closes by the difference of the rates, not the sum.", 2),
              trap(H1 - r1 * t, "That is the height when they match. The question asks for the number of hours.", 4),
            ]),
            explanation: steps.join(" → "),
          };
        }
        const t = randInt(2, 14);
        const askValue = randInt(0, 2) === 0;
        const r2 = randInt(1, 6);
        const r1 = r2 + randInt(1, 5);
        const F1 = ctx === 2 ? randInt(2, 12) * 5 : randInt(2, 8) * 5;
        const F2 = F1 + (r1 - r2) * t;
        const value = F1 + r1 * t;
        let prompt: string;
        let unit: string;
        let who: [string, string];
        if (ctx === 0) {
          unit = "gigabytes";
          who = ["plan A", "plan B"];
          prompt = `Phone plan A costs $${F1} a month plus $${r1} for each gigabyte of data. Plan B costs $${F2} a month plus $${r2} for each gigabyte. ${askValue ? "For one amount of data the two plans cost the same. What is that cost, in dollars?" : "For how many gigabytes do the two plans cost the same?"}`;
        } else if (ctx === 1) {
          unit = "visits";
          who = ["gym A", "gym B"];
          prompt = `Gym A charges a $${F1} sign-up fee plus $${r1} per visit. Gym B charges a $${F2} sign-up fee plus $${r2} per visit. ${askValue ? "For one number of visits the two gyms cost the same. What is that cost, in dollars?" : "After how many visits do the two gyms cost the same?"}`;
        } else {
          unit = "weeks";
          who = twoNames();
          prompt = `${who[0]} has $${F1} and saves $${r1} each week. ${who[1]} has $${F2} and saves $${r2} each week. ${askValue ? "When they have the same amount, how much does each have, in dollars?" : "After how many weeks will they have the same amount?"}`;
        }
        const steps = [`after x ${unit}: ${who[0]} comes to ${lin(r1, F1)} and ${who[1]} comes to ${lin(r2, F2)}`, `set them equal: ${lin(r1, F1)} = ${lin(r2, F2)}`, ...solveSteps(r1, F1, r2, F2)];
        if (askValue) steps.push(`put x = ${t} into ${lin(r1, F1)}: ${r1} · ${t} + ${F1} = ${value}`);
        const answer = askValue ? value : t;
        return {
          id: "",
          type: "numeric",
          prompt,
          hint: askValue ? "Write each total as start plus rate times x. Set them equal to find x, then put x back into either total." : "Write each total as start plus rate times x. Set the two totals equal and solve for x.",
          answer,
          traps: trapsFor(
            answer,
            askValue
              ? [trap(t, `That is the number of ${unit}. Put it back into either total to find the amount.`, 5), trap(F1 + F2, "The starting amounts are not added. Find x first, then work out one total.", 1)]
              : [
                  r1 - r2 !== 1 ? trap(F2 - F1, "That is the difference in the starting amounts. Divide by the difference in the rates.", 4) : null,
                  trap((F2 - F1) / (r1 + r2), "Subtract the smaller rate from both sides: the gap closes by the difference of the rates.", 2),
                  trap(value, `That is the total when they match. The question asks for the number of ${unit}.`, 4),
                ]
          ),
          explanation: steps.join(" → "),
        };
      }
      // kind 5: two movers.
      const [n1, n2] = twoNames();
      const ctx = randInt(0, 2);
      if (ctx === 0) {
        // Catch-up with a head start in distance.
        const r1 = randInt(3, 6);
        const r2 = r1 + randInt(1, 3);
        const t = randInt(5, 40);
        const d = (r2 - r1) * t;
        const steps = [
          `after t seconds, measured from ${n2}'s start: ${n2} is at ${coef(r2, "t")} meters and ${n1} is at ${lin(r1, d, "t")} meters`,
          `set them equal: ${coef(r2, "t")} = ${lin(r1, d, "t")}`,
          `subtract ${coef(r1, "t")} from both sides: ${coef(r2 - r1, "t")} = ${d}`,
          r2 - r1 === 1 ? `so t = ${t}` : `divide both sides by ${r2 - r1}: t = ${t}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${n1} starts ${d} meters ahead of ${n2} and runs ${r1} meters per second. ${n2} runs ${r2} meters per second. After how many seconds does ${n2} catch up to ${n1}?`,
          hint: `Write each runner's distance from ${n2}'s starting point after t seconds. Set them equal and solve for t.`,
          answer: t,
          traps: trapsFor(t, [
            trap(d / r2, `${n1} keeps running too, so the gap closes by the difference of the speeds.`, 0),
            trap(d / (r1 + r2), "They run the same way, so the gap closes by the difference of the speeds, not the sum.", 2),
            r2 - r1 !== 1 ? trap(d, "That is the head start in meters. Divide by how much faster the second runner goes.", 3) : null,
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (ctx === 1) {
        // Toward each other.
        const r1 = randInt(8, 16);
        const r2 = randInt(8, 16);
        const t = randInt(1, 4);
        const d = (r1 + r2) * t;
        const steps = [
          `after h hours: ${n1} has ridden ${coef(r1, "h")} miles and ${n2} has ridden ${coef(r2, "h")} miles`,
          `they meet when the two distances add up to the whole path: ${coef(r1, "h")} + ${coef(r2, "h")} = ${d}`,
          `combine like terms: ${coef(r1 + r2, "h")} = ${d}`,
          `divide both sides by ${r1 + r2}: h = ${t}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${n1} and ${n2} start at opposite ends of a ${d}-mile bike path and ride toward each other. ${n1} rides ${r1} miles per hour and ${n2} rides ${r2} miles per hour. After how many hours do they meet?`,
          hint: "Riding toward each other, the two distances add up to the whole path. Write that as an equation in h.",
          answer: t,
          traps: trapsFor(t, [
            r1 !== r2 ? trap(d / Math.abs(r1 - r2), "They ride toward each other, so the gap closes by the sum of the speeds, not the difference.", 1) : null,
            trap(d / r1, "Both riders move, so add their distances. One rider alone does not cover the whole path.", 1),
            trap(r1 * t, "That is how far one rider goes. The question asks for the number of hours.", 3),
          ]),
          explanation: steps.join(" → "),
        };
      }
      // A head start in time.
      let [r1, r2, h, t] = [30, 40, 1, 3];
      for (let tries = 0; tries < 80; tries++) {
        const tr1 = randInt(4, 9) * 5;
        const tr2 = tr1 + randInt(1, 4) * 5;
        const th = randInt(1, 3);
        if ((tr1 * th) % (tr2 - tr1) !== 0) continue;
        const tt = (tr1 * th) / (tr2 - tr1);
        if (tt < 1 || tt > 12) continue;
        [r1, r2, h, t] = [tr1, tr2, th, tt];
        break;
      }
      const steps = [
        `call the car's driving time t hours; the van has then been driving t + ${h} hours`,
        `same distance: ${coef(r2, "t")} = ${r1}(t + ${h})`,
        `distribute: ${coef(r2, "t")} = ${lin(r1, r1 * h, "t")}`,
        `subtract ${coef(r1, "t")} from both sides: ${coef(r2 - r1, "t")} = ${r1 * h}`,
        `divide both sides by ${r2 - r1}: t = ${t}`,
      ];
      return {
        id: "",
        type: "numeric",
        prompt: `A delivery van leaves a warehouse driving ${r1} miles per hour. ${cap(WORD[h])} ${h === 1 ? "hour" : "hours"} later a car leaves the same warehouse on the same road driving ${r2} miles per hour. How many hours after the car leaves does it catch up to the van?`,
        hint: "When the car catches up, both have gone the same distance. The van has been driving longer, by its head start.",
        answer: t,
        traps: trapsFor(t, [
          trap(t + h, "That counts from when the van left. The question counts from when the car leaves.", 4),
          trap(r1 * h, "That is the van's head start in miles. Divide by how much faster the car goes.", 4),
          trap((r1 * h) / r2, "The van keeps driving too, so the gap closes by the difference of the speeds.", 3),
        ]),
        explanation: steps.join(" → "),
      };
    }),
};
