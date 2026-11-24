/* eslint-disable @typescript-eslint/no-unused-vars */
import type { PracticeProblem, Trap } from "@/types";
import {
  coef,
  fillToCount,
  fmtNum,
  frac,
  hashString,
  lin,
  mcChoices,
  plusTerm,
  PROBLEM_NAMES,
  PROBLEMS_PER_SKILL,
  quad,
  randInt,
  seededShuffle,
  trapsFor,
  twoVar,
  withSeededGeneration,
  withUniqueChoices,
} from "@/lib/problem-utils";
import {
  gcd,
  lcm,
  pick,
  pickTwo,
  nonZero,
  usNum,
  money,
  par,
  less,
  shift,
  factor,
  times,
  evalLin,
  SUBSCRIPTS,
  sub,
  ordinal,
  listOf,
  fracX,
  mono,
  poly,
  sortedData,
  rad,
  trap,
  FACTOR_WHY,
  CONVERSION_FACTORS,
  withSpeedTraps,
  NAMES,
} from "@/data/algebra1/gen-helpers";
import type { SkillGenerator } from "@/data/algebra1/gen-helpers";

/** Algebra 1, unit absolute-value-piecewise: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "absolute-value": (seeds) =>
    fillToCount("absolute-value", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        const h = nonZero(-6, 6);
        const a = randInt(2, 9);
        const larger = randInt(0, 1) === 0;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve |${shift("x", h)}| = ${a}. What is the ${larger ? "larger" : "smaller"} solution?`,
          hint: `Split it: ${shift("x", h)} = ${a} or ${shift("x", h)} = ${-a}.`,
          answer: larger ? h + a : h - a,
          traps: trapsFor(larger ? h + a : h - a, [
            trap(larger ? h - a : h + a, `That is the other solution. Split it into two equations and pick the ${larger ? "larger" : "smaller"} result.`, 2),
            trap(a, `${a} is the right side. Solve ${shift("x", h)} = ${a} and ${shift("x", h)} = ${-a} for x.`, 0),
            trap(h, `${h} is the number that makes the inside 0, not a solution.`, 0),
            trap(-h + (larger ? a : -a), "The number inside the bracket moves across with its sign changed.", larger ? 0 : 1),
          ]),
          explanation: `${shift("x", h)} = ${a} gives x = ${h + a} → ${shift("x", h)} = ${-a} gives x = ${h - a} → the ${larger ? "larger" : "smaller"} solution is ${larger ? h + a : h - a}`,
        };
      }
      if (kind === 1 || kind === 2) {
        // Get the absolute value alone first.
        const k = randInt(2, 5);
        const h = nonZero(-6, 6);
        const A = randInt(2, 8);
        const m = randInt(1, 9);
        const flip = kind === 2;
        const n = flip ? m - k * A : k * A - m;
        const larger = randInt(0, 1) === 0;
        const [x1, x2] = [-h + A, -h - A];
        const want = larger ? x1 : x2;
        const left = flip ? `-${k}|${shift("x", -h)}| + ${m}` : `${k}|${shift("x", -h)}| − ${m}`;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${left} = ${n}. What is the ${larger ? "larger" : "smaller"} solution?`,
          hint: flip
            ? `Get the absolute value alone: subtract ${m}, then divide by -${k}. Then split it into two equations.`
            : `Get the absolute value alone: add ${m}, then divide by ${k}. Then split it into two equations.`,
          answer: want,
          traps: trapsFor(want, [
            trap(larger ? x2 : x1, `That is the other solution. The question asks for the ${larger ? "larger" : "smaller"} one.`, 4),
            trap(flip ? -h + (n - m) / k : -h + (n + m), `Divide by ${flip ? `-${k}` : k} to get the absolute value alone before splitting.`, 1),
            trap(larger ? h + A : h - A, `${shift("x", -h)} = ±${A}: the ${Math.abs(h)} moves across with its sign changed.`, 3),
          ]),
          explanation: `${flip ? `-${k}|${shift("x", -h)}| = ${n - m}` : `${k}|${shift("x", -h)}| = ${n + m}`} → |${shift("x", -h)}| = ${A} → ${shift("x", -h)} = ${A} or ${shift("x", -h)} = ${-A} → x = ${x1} or x = ${x2} → the ${larger ? "larger" : "smaller"} solution is ${want}`,
        };
      }
      if (kind === 3) {
        // A number on x inside the bars: one answer may be a fraction.
        const a = randInt(2, 4);
        const b = randInt(-9, 12);
        const c = randInt(2, 12);
        const [x1, x2] = [(b + c) / a, (b - c) / a];
        const smaller = randInt(0, 1) === 0;
        const want = smaller ? Math.min(x1, x2) : Math.max(x1, x2);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve |${lin(a, -b)}| = ${c}. What is the ${smaller ? "smaller" : "larger"} solution? Give it as a whole number or a fraction.`,
          hint: `Split it: ${lin(a, -b)} = ${c} or ${lin(a, -b)} = ${-c}. Solve each one.`,
          answer: want,
          traps: trapsFor(want, [
            trap(smaller ? Math.max(x1, x2) : Math.min(x1, x2), `That is the other solution. The question asks for the ${smaller ? "smaller" : "larger"} one.`, 3),
            trap(smaller ? Math.min(b + c, b - c) : Math.max(b + c, b - c), `That is ${a}x. Divide by ${a}.`, 2),
            trap(smaller ? -Math.max(x1, x2) : -Math.min(x1, x2), `The ${Math.abs(b)} moves across with its sign changed before you divide.`, 1),
          ]),
          explanation: `${lin(a, -b)} = ${c} or ${lin(a, -b)} = ${-c} → ${a}x = ${b + c} or ${a}x = ${b - c} → x = ${frac(b + c, a)} or x = ${frac(b - c, a)} → the ${smaller ? "smaller" : "larger"} solution is ${want === x1 ? frac(b + c, a) : frac(b - c, a)}`,
        };
      }
      if (kind === 4) {
        const a = randInt(2, 25);
        const positive = randInt(0, 1) === 0;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve |x| = ${a}. What is the ${positive ? "positive" : "negative"} solution?`,
          hint: "|x| = a means x = a or x = −a.",
          answer: positive ? a : -a,
          traps: trapsFor(positive ? a : -a, [
            trap(positive ? -a : a, `That is the other solution. |x| = ${a} has two, one of each sign, and the question asks for the ${positive ? "positive" : "negative"} one.`, 1),
          ]),
          explanation: `|x| = ${a} means x = ${a} or x = ${-a} → the ${positive ? "positive" : "negative"} solution is ${positive ? a : -a}`,
        };
      }
      // How many solutions, once the absolute value is alone.
      const k = randInt(2, 5);
      const h = nonZero(-6, 6);
      const m = randInt(1, 12);
      const outcome = pick(["0", "1", "2"] as const);
      const A = outcome === "0" ? -randInt(1, 6) : outcome === "1" ? 0 : randInt(1, 6);
      const n = k * A + m;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `How many solutions does ${k}|${shift("x", h)}| + ${m} = ${n} have?`,
        hint: `Get the absolute value alone first: subtract ${m}, then divide by ${k}. Then look at the sign of what is left.`,
        answer: outcome,
        choices: mcChoices(outcome, ["0", "1", "2", "Infinitely many"]),
        traps: trapsFor(outcome, [
          trap("Infinitely many", "An absolute value equation has at most two solutions.", 2),
          trap("2", outcome === "1" ? "Only one number has an absolute value of 0." : "An absolute value is never negative, so it cannot equal a negative number.", 2),
          trap("1", outcome === "2" ? "A positive distance can be reached on either side: two solutions." : "An absolute value is never negative, so it cannot equal a negative number.", 2),
          trap("0", outcome === "1" ? `|${shift("x", h)}| = 0 has one solution: the x that makes the inside 0.` : "A positive distance can be reached on either side: two solutions.", 2),
        ]),
        explanation: `${k}|${shift("x", h)}| = ${n - m} → |${shift("x", h)}| = ${A} → ${outcome === "0" ? "an absolute value is never negative: 0 solutions" : outcome === "1" ? "only when the inside is 0: 1 solution" : "two ways to be that far from 0: 2 solutions"}`,
      };
    }),

  "absolute-value-inequalities": (seeds) =>
    fillToCount("absolute-value-inequalities", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      const a = randInt(3, 20);
      if (kind === 0) {
        const less = randInt(0, 1) === 0;
        const answer = less ? `−${a} < x < ${a}` : `x < −${a} or x > ${a}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve |x| ${less ? "<" : ">"} ${a}`,
          hint: less ? "Less than a distance means between −a and a." : "More than a distance splits into two rays.",
          answer,
          choices: mcChoices(answer, less ? [`x < ${a}`, `x > −${a}`, `x < −${a} or x > ${a}`] : [`−${a} < x < ${a}`, `x > ${a}`, `x < −${a}`]),
          traps: trapsFor(answer, [
            trap(`x < ${a}`, `That is half of it. |x| < ${a} also rules out the numbers below −${a}: the answer is between two values.`, 1),
            trap(`x > −${a}`, `That is half of it. |x| < ${a} also rules out the numbers above ${a}: the answer is between two values.`, 1),
            trap(`x < −${a} or x > ${a}`, "That is the greater-than case. Less than a distance means between, one stretch with two ends.", 1),
            trap(`−${a} < x < ${a}`, "That is the less-than case. More than a distance means outside: two rays pointing away from each other.", 1),
            trap(`x > ${a}`, `That is one ray. |x| > ${a} is true on both sides of 0, so there are two.`, 1),
            trap(`x < −${a}`, `That is one ray. |x| > ${a} is true on both sides of 0, so there are two.`, 1),
          ]),
          explanation: `|x| ${less ? "<" : ">"} ${a} means x is ${less ? "within" : "more than"} ${a} from 0 → ${less ? "between the two ends, one stretch" : "on both sides of 0, two rays"}: ${answer}`,
        };
      }
      if (kind === 2) {
        // A number on x inside the bars.
        const k = randInt(2, 4);
        const center = randInt(-4, 6);
        const r = randInt(1, 5);
        const b = k * center;
        const c = k * r;
        const [lo, hi] = [center - r, center + r];
        const answer = `${lo} ≤ x ≤ ${hi}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve |${lin(k, -b)}| ≤ ${c}`,
          hint: `Rewrite as -${c} ≤ ${lin(k, -b)} ≤ ${c}. Then ${b === 0 ? "" : `${b > 0 ? "add" : "subtract"} ${Math.abs(b)} in all three parts, and `}divide all three by ${k}.`,
          answer,
          choices: mcChoices(answer, [`${-c + b} ≤ x ≤ ${c + b}`, `x ≤ ${lo} or x ≥ ${hi}`, `${lo - 1} ≤ x ≤ ${hi + 1}`, `${-r} ≤ x ≤ ${r}`]),
          traps: trapsFor(answer, [
            trap(`${-c + b} ≤ x ≤ ${c + b}`, `That is ${k}x. Divide all three parts by ${k}.`, 2),
            trap(`x ≤ ${lo} or x ≥ ${hi}`, "Less than or equal to a distance means between: one stretch.", 0),
            trap(`${lo - 1} ≤ x ≤ ${hi + 1}`, `The ends are off: whatever happens to the middle happens to both ends.`, 1),
            trap(`${-r} ≤ x ≤ ${r}`, `The ${Math.abs(b)} moves the middle of the stretch: it centers on ${center}, not 0.`, 1),
          ]),
          explanation: `-${c} ≤ ${lin(k, -b)} ≤ ${c} → ${-c + b} ≤ ${k}x ≤ ${c + b} → ${answer}`,
        };
      }
      if (kind === 3) {
        // The absolute value alone first, then two rays.
        const k = randInt(2, 4);
        const h = nonZero(-6, 6);
        const A = randInt(2, 7);
        const m = randInt(1, 9);
        const n = k * A - m;
        const [lo, hi] = [-h - A, -h + A];
        const answer = `x < ${lo} or x > ${hi}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve ${k}|${shift("x", -h)}| − ${m} > ${n}`,
          hint: `Get the absolute value alone: add ${m}, then divide by ${k}. More than a distance gives two rays.`,
          answer,
          choices: mcChoices(answer, [`${lo} < x < ${hi}`, `x < ${-A} or x > ${A}`, `x < ${h - A} or x > ${h + A}`, `x < ${-h - (n + m)} or x > ${-h + n + m}`]),
          traps: trapsFor(answer, [
            trap(`${lo} < x < ${hi}`, "That is the less-than case. Greater than a distance means outside: two rays.", 2),
            trap(`x < ${-A} or x > ${A}`, `The ${Math.abs(h)} inside the bars shifts both ends.`, 3),
            trap(`x < ${h - A} or x > ${h + A}`, `The ${Math.abs(h)} moves across with its sign changed.`, 3),
            trap(`x < ${-h - (n + m)} or x > ${-h + n + m}`, `Divide by ${k} to get the absolute value alone first.`, 1),
          ]),
          explanation: `${k}|${shift("x", -h)}| > ${n + m} → |${shift("x", -h)}| > ${A} → ${shift("x", -h)} < ${-A} or ${shift("x", -h)} > ${A} → ${answer}`,
        };
      }
      if (kind === 4) {
        // A tolerance, written as an absolute value.
        const target = pick([250, 300, 400, 454, 500, 750, 1000]);
        const tol = pick([2, 3, 4, 5, 8, 10]);
        const answer = `|w − ${target}| ≤ ${tol}`;
        const wrong = [`|w − ${target}| ≥ ${tol}`, `|w + ${target}| ≤ ${tol}`, `|w − ${tol}| ≤ ${target}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A machine fills bags with ${target} grams of rice, give or take ${tol} grams. Which inequality shows the weights w that pass?`,
          hint: "|w − target| is how far a weight is from the target. That distance can be at most the tolerance.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "≥ keeps the weights far from the target, the ones that fail.", 1),
            trap(wrong[1], "The distance from the target is w minus the target.", 0),
            trap(wrong[2], "The target and the tolerance traded places.", 1),
          ]),
          explanation: `|w − ${target}| is how far a bag is from ${target} grams → a passing bag is at most ${tol} away: ${answer}`,
        };
      }
      const h = nonZero(-8, 10);
      const x1 = h - a;
      const x2 = h + a;
      const answer = `${x1} ≤ x ≤ ${x2}`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Solve |${shift("x", h)}| ≤ ${a}`,
        hint: `Rewrite as −${a} ≤ ${shift("x", h)} ≤ ${a}, then ${h > 0 ? "add" : "subtract"} ${Math.abs(h)} in all three parts.`,
        answer,
        choices: mcChoices(answer, [`${x1 - 1} ≤ x ≤ ${x2 + 1}`, `x ≤ ${x1}`, `x ≥ ${x2}`, `${-a} ≤ x ≤ ${a}`]),
        traps: trapsFor(answer, [
          trap(`${-a} ≤ x ≤ ${a}`, `That is −${a} ≤ ${shift("x", h)} ≤ ${a} with the ${Math.abs(h)} never moved across. ${h > 0 ? "Add" : "Subtract"} ${Math.abs(h)} in all three parts.`, 1),
          trap(`x ≤ ${x1}`, "That is one end. Keep both.", 0),
          trap(`x ≥ ${x2}`, "That is one end. Keep both.", 0),
          trap(`${x1 - 1} ≤ x ≤ ${x2 + 1}`, `The ends are off by one. Rewrite as −${a} ≤ ${shift("x", h)} ≤ ${a}, then ${h > 0 ? "add" : "subtract"} ${Math.abs(h)} in all three parts.`, 1),
        ]),
        explanation: `−${a} ≤ ${shift("x", h)} ≤ ${a} → ${answer}`,
      };
    }),

  "piecewise-functions": (seeds) =>
    fillToCount("piecewise-functions", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      if (kind === 0) {
        const c = randInt(1, 8);
        const x = randInt(-12, 6);
        const first = x < 0;
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = { x + ${c} if x < 0; x² if x ≥ 0 }. Find f(${x}).`,
          hint: first ? `${x} < 0, so use the first rule.` : `${x} ≥ 0, so use the second rule.`,
          answer: first ? x + c : x * x,
          traps: trapsFor(first ? x + c : x * x, [
            trap(first ? x * x : x + c, first ? `${x} is less than 0, so the first rule (x + ${c}) is the one to use, not x².` : `${x} is not less than 0, so the second rule (x²) is the one to use, not x + ${c}.`, 0),
            first ? null : trap(2 * x, "x² is x times x, not 2x.", 1),
          ]),
          explanation: first ? `${x} < 0 → f(${x}) = ${x} + ${c} = ${x + c}` : `${x} ≥ 0 → f(${x}) = ${par(x)}² = ${x * x}`,
        };
      }
      if (kind === 1) {
        const boundary = randInt(1, 6);
        const x = randInt(-6, 10);
        const first = x < boundary;
        const a = randInt(2, 6);
        const b = randInt(1, 10);
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = { ${a}x if x < ${boundary}; x + ${b} if x ≥ ${boundary} }. Find f(${x}).`,
          hint: first ? `${x} < ${boundary}, so use the first rule.` : `${x} ≥ ${boundary}, so use the second rule.`,
          answer: first ? a * x : x + b,
          traps: trapsFor(first ? a * x : x + b, [
            trap(first ? x + b : a * x, first ? `${x} is less than ${boundary}, so the first rule (${coef(a)}) is the one to use, not x + ${b}.` : `${x} is not less than ${boundary}, so the second rule (x + ${b}) is the one to use, not ${coef(a)}.`, 0),
            first ? trap(a + x, `${coef(a)} means ${a} times x, not ${a} plus x.`, 1) : null,
          ]),
          explanation: first ? `${x} < ${boundary} → f(${x}) = ${a}(${x}) = ${a * x}` : `${x} ≥ ${boundary} → f(${x}) = ${x} + ${b} = ${x + b}`,
        };
      }
      if (kind === 2) {
        // Three pieces.
        const lo = randInt(-4, -1);
        const hi = randInt(1, 4);
        const m = randInt(2, 4);
        const k = randInt(-3, 6);
        const d = randInt(1, 5);
        const f = (x: number) => (x < lo ? -m * x : x <= hi ? k : x * x - d);
        const x = pick([lo - randInt(1, 4), lo, randInt(lo + 1, hi - 1), hi, hi + randInt(1, 4)]);
        const piece = x < lo ? `-${m}x` : x <= hi ? `${k}` : `x² − ${d}`;
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = { -${m}x if x < ${lo}; ${k} if ${lo} ≤ x ≤ ${hi}; x² − ${d} if x > ${hi} }. Find f(${x}).`,
          hint: `Find the piece whose condition ${x} meets. Check the ends carefully: ${lo} and ${hi} belong to the middle piece.`,
          answer: f(x),
          traps: trapsFor(f(x), [
            trap(x < lo ? k : x <= hi ? -m * x : k, `Check which condition ${x} meets: ${x < lo ? `${x} < ${lo}` : x <= hi ? `${lo} ≤ ${x} ≤ ${hi}` : `${x} > ${hi}`}.`, 0),
            trap(x * x - d, x > hi ? "" : `x² − ${d} is only for x > ${hi}.`, 0),
            trap(-m * x, x < lo ? "" : `-${m}x is only for x < ${lo}.`, 0),
          ].filter((t) => t.why)),
          explanation: `${x < lo ? `${x} < ${lo}` : x <= hi ? `${lo} ≤ ${x} ≤ ${hi}` : `${x} > ${hi}`} → f(${x}) = ${piece === `${k}` ? k : piece.replace("x", `(${x})`)}${piece === `${k}` ? "" : ` = ${f(x)}`}`,
        };
      }
      if (kind === 3) {
        // Two inputs, two pieces, one sum.
        const c = randInt(-2, 4);
        const a = randInt(2, 4);
        const b = randInt(-5, 5);
        const top = randInt(6, 12);
        const f = (x: number) => (x < c ? a * x + b : top - x);
        const u = c - randInt(1, 5);
        const v = c + randInt(0, 5);
        const total = f(u) + f(v);
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = { ${lin(a, b)} if x < ${c}; ${top} − x if x ≥ ${c} }. Find f(${u}) + f(${v}).`,
          hint: `Each input picks its own piece: ${u} < ${c}, and ${v} ≥ ${c}. Work out both, then add.`,
          answer: total,
          traps: trapsFor(total, [
            trap(a * u + b + a * v + b, `${v} is not less than ${c}, so f(${v}) uses ${top} − x.`, 1),
            trap(top - u + top - v, `${u} is less than ${c}, so f(${u}) uses ${lin(a, b)}.`, 0),
            trap(f(u), `That is f(${u}) alone. Add f(${v}).`, 2),
          ]),
          explanation: `f(${u}) = ${a}(${u})${plusTerm(b)} = ${f(u)} → f(${v}) = ${less(top, v)} = ${f(v)} → ${f(u) === 0 || f(v) === 0 ? `the sum is ${total}` : `${f(u)} + ${par(f(v))} = ${total}`}`,
        };
      }
      const m = randInt(2, 5);
      const x = randInt(-8, 12);
      const first = x < 0;
      return {
        id: "",
        type: "numeric",
        prompt: `f(x) = { −x if x < 0; ${coef(m)} if x ≥ 0 }. Find f(${x}).`,
        hint: first ? `${x} < 0, so use the first rule.` : `${x} ≥ 0, so use the second rule.`,
        answer: first ? -x : m * x,
        traps: trapsFor(first ? -x : m * x, [
          trap(first ? m * x : -x, first ? `${x} is less than 0, so the first rule (−x) is the one to use, not ${coef(m)}.` : `${x} is not less than 0, so the second rule (${coef(m)}) is the one to use, not −x.`, 0),
          first ? trap(x, `−x with x = ${x} is −(${x}), which flips the sign.`, 1) : null,
        ]),
        explanation: first ? `${x} < 0 → f(${x}) = −(${x}) = ${-x}` : `${x} ≥ 0 → f(${x}) = ${m}(${x}) = ${m * x}`,
      };
    }),
};
