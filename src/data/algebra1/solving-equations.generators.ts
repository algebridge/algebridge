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

/** Algebra 1, unit solving-equations: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "one-step-equations": (seeds) =>
    fillToCount("one-step-equations", seeds, PROBLEMS_PER_SKILL, (i) => {
      // One move each, but with the things that make one move hard: negatives,
      // fractions, decimals, and words to turn into an equation first.
      const kind = i % 8;
      if (kind === 0) {
        const x = -randInt(3, 20);
        const a = randInt(5, 25);
        const c = x + a;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: x + ${a} = ${c}`,
          hint: `Subtract ${a} from both sides. The answer can be negative.`,
          answer: x,
          traps: trapsFor(x, [
            trap(c + a, `The equation adds ${a} to x. To undo adding, subtract ${a} from both sides.`, 1),
            trap(-x, `${c} − ${a} goes below zero: keep the negative sign.`, 2),
            trap(a - c, `x is ${c} take away ${a}, not ${a} take away ${c}.`, 1),
          ]),
          explanation: `x + ${a} = ${c} → x = ${c} − ${a} → x = ${x}`,
        };
      }
      if (kind === 1) {
        const a = -randInt(2, 12);
        const x = nonZero(-12, 12);
        const c = a * x;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${coef(a)} = ${c}`,
          hint: `Divide both sides by ${a}, sign and all.`,
          answer: x,
          traps: trapsFor(x, [
            trap(-x, `Dividing by ${a}, a negative number, changes the sign. Check yours.`, 2),
            trap(c - a, `${coef(a)} means ${a} times x. Undo multiplying by dividing both sides by ${a}.`, 1),
            trap(c * a, `${coef(a)} means ${a} times x, so divide by ${a}. Multiplying again goes the wrong way.`, 1),
          ]),
          explanation: `${coef(a)} = ${c} → x = ${c} ÷ (${a}) → x = ${x}`,
        };
      }
      if (kind === 2) {
        const d = randInt(3, 9);
        const c = nonZero(-12, 12);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: x/${d} = ${c}`,
          hint: `x/${d} means x divided by ${d}. Undo it by multiplying both sides by ${d}.`,
          answer: c * d,
          traps: trapsFor(c * d, [
            trap(c / d, `To undo dividing by ${d}, multiply by ${d}. Dividing again goes the wrong way.`, 1),
            trap(c + d, `x/${d} means x divided by ${d}. Undo dividing by multiplying.`, 1),
            trap(-c * d, `${c} times ${d} keeps the sign of ${c}.`, 2),
          ]),
          explanation: `x/${d} = ${c} → x = ${c} × ${d} → x = ${c * d}`,
        };
      }
      if (kind === 3) {
        const [p, q] = pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [2, 5], [3, 8], [5, 4], [3, 2], [7, 4]]);
        const k = nonZero(-9, 9);
        const c = p * k;
        const x = q * k;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: (${p}/${q})x = ${c}`,
          hint: `Multiply both sides by the reciprocal, ${q}/${p}: it undoes the ${p}/${q}.`,
          answer: x,
          traps: trapsFor(x, [
            trap((c * p) / q, `Multiplying by ${p}/${q} again goes the wrong way. Multiply by its reciprocal, ${q}/${p}.`, 1),
            trap(c * q, `Multiplying by ${q} is half of it: then divide by ${p}.`, 3),
            trap(c / q, `To undo (${p}/${q})x, multiply by ${q}/${p}: times ${q} and divided by ${p}.`, 1),
          ]),
          explanation: `(${p}/${q})x = ${c} → x = ${c} × ${q}/${p} → ${c} × ${q} = ${c * q} → x = ${c * q} ÷ ${p} = ${x}`,
        };
      }
      if (kind === 4) {
        // Decimals, kept exact by working in hundredths.
        const a = randInt(5, 39) * 25;
        const x = randInt(20, 80) * 25;
        const c = x - a;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: x − ${fmtNum(a / 100)} = ${fmtNum(c / 100)}`,
          hint: `Add ${fmtNum(a / 100)} to both sides. Line the decimal points up.`,
          answer: x / 100,
          traps: trapsFor(x / 100, [
            trap((c - a) / 100, `The equation subtracts ${fmtNum(a / 100)}. To undo subtracting, add it to both sides.`, 1),
            trap((a - c) / 100, `x is ${fmtNum(c / 100)} with ${fmtNum(a / 100)} put back: add the two.`, 1),
          ]),
          explanation: `x − ${fmtNum(a / 100)} = ${fmtNum(c / 100)} → x = ${fmtNum(c / 100)} + ${fmtNum(a / 100)} → x = ${fmtNum(x / 100)}`,
        };
      }
      if (kind === 5) {
        const who = pick(NAMES);
        const game = randInt(15, 60);
        const snack = randInt(4, 12);
        const spent = game + snack;
        const left = randInt(10, 80);
        return {
          id: "",
          type: "numeric",
          prompt: `${who} bought a video game for $${game} and snacks for $${snack}, and has $${left} left. How many dollars did ${who} have before shopping?`,
          hint: `Call the money before x. Then x − ${spent} = ${left}: undo taking away by adding to both sides.`,
          answer: spent + left,
          traps: trapsFor(spent + left, [
            trap(game + left, `The $${snack} for snacks came out of the money too.`, 1),
            trap(left - spent, `The money before is more than what is left: add what was spent back.`, 2),
            trap(left, "That is what is left after shopping. Add back what was spent.", 2),
          ]),
          explanation: `x − ${game} − ${snack} = ${left} → x − ${spent} = ${left} → x = ${left} + ${spent} → x = ${spent + left} dollars`,
        };
      }
      if (kind === 6) {
        const n = randInt(3, 8);
        const each = randInt(9, 24);
        return {
          id: "",
          type: "numeric",
          prompt: `${n} friends split a dinner bill evenly. Each of them paid $${each}. How many dollars was the whole bill?`,
          hint: `${n} people each paid $${each}, so multiply to find the whole bill. As an equation: x/${n} = ${each}, so multiply both sides by ${n}.`,
          answer: n * each,
          traps: trapsFor(n * each, [
            trap(each / n, `x/${n} = ${each} means the bill divided by ${n} is ${each}, so the bill is bigger: multiply.`, 1),
            trap(n + each, `Undo dividing by ${n} by multiplying by ${n}, not adding.`, 1),
          ]),
          explanation: `x/${n} = ${each} → x = ${each} × ${n} → x = ${n * each} dollars`,
        };
      }
      const x = randInt(2, 12);
      const a = randInt(2, 8);
      const c = -a * x;
      const wrong = c + a;
      return {
        id: "",
        type: "error-analysis",
        prompt: `Find the error in this solution of -${a}x = ${c}.`,
        hint: "Check whether the right inverse operation was used.",
        wrongStepIndex: 1,
        steps: [`-${a}x = ${c}`, `x = ${c} + ${a}`, `x = ${wrong}`],
        explanation: `Step 2 adds ${a}, but -${a}x means -${a} times x, so divide instead: x = ${c} ÷ (-${a}) = ${x}.`,
      };
    }),

  "two-step-equations": (seeds) =>
    fillToCount("two-step-equations", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 9;
      if (kind === 0) {
        const a = randInt(2, 6);
        const x = randInt(2, 12);
        const b = randInt(1, 10);
        const minusB = randInt(0, 1) === 1;
        const c = minusB ? a * x - b : a * x + b;
        const op = minusB ? "−" : "+";
        return {
          id: "",
          type: "step-order",
          prompt: `Order the steps to solve ${a}x ${op} ${b} = ${c}:`,
          hint: "Undo the adding or subtracting before the multiplying.",
          correctOrder: [0, 1, 2],
          steps: [
            `${minusB ? "Add" : "Subtract"} ${b}: ${a}x = ${a * x}`,
            `Divide by ${a}: x = ${x}`,
            `Check: ${a}(${x}) ${op} ${b} = ${c} ✓`,
          ],
          explanation: `${minusB ? "Add" : "Subtract"} ${b} first, then divide by ${a}, then check by putting x = ${x} back in.`,
        };
      }
      if (kind === 1) {
        // A negative coefficient.
        const a = -randInt(2, 9);
        const x = nonZero(-10, 10);
        const b = nonZero(-15, 15);
        const c = a * x + b;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${lin(a, b)} = ${c}`,
          hint: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} first, then divide by ${a}, sign and all.`,
          answer: x,
          traps: trapsFor(x, [
            trap(-x, `Dividing by ${a}, a negative number, changes the sign. Check yours.`, 2),
            trap((c + b) / a, `The ${Math.abs(b)} moves across with its sign changed: ${coef(a)} = ${c} ${b > 0 ? "−" : "+"} ${Math.abs(b)}.`, 1),
            trap(c - b, `That is ${coef(a)}. One step to go: divide by ${a}.`, 2),
          ]),
          explanation: `${lin(a, b)} = ${c} → ${coef(a)} = ${c} ${b > 0 ? "−" : "+"} ${Math.abs(b)} = ${c - b} → x = ${c - b} ÷ (${a}) = ${x}`,
        };
      }
      if (kind === 2) {
        const d = randInt(2, 9);
        const c = nonZero(-9, 12);
        const b = nonZero(-12, 12);
        const x = d * (c - b);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: x/${d}${plusTerm(b)} = ${c}`,
          hint: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} first, then multiply by ${d}.`,
          answer: x,
          traps: trapsFor(x, [
            trap((c - b) / d, `x/${d} means x divided by ${d}. Undo dividing by multiplying by ${d}.`, 2),
            trap(c * d - b, `Move the ${Math.abs(b)} before multiplying: it is outside the fraction.`, 1),
            trap(d * (c + b), `The ${Math.abs(b)} moves across with its sign changed.`, 1),
          ]),
          explanation: `x/${d}${plusTerm(b)} = ${c} → x/${d} = ${c - b} → x = ${c - b} × ${d} → x = ${x}`,
        };
      }
      if (kind === 3) {
        // The constant first and the x term taken away: 15 − 2x = 41.
        const a = randInt(2, 9);
        const x = nonZero(-12, 12);
        const k = randInt(5, 30);
        const c = k - a * x;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${k} − ${a}x = ${c}`,
          hint: `Subtract ${k} from both sides. What is left is -${a}x, so divide by -${a}.`,
          answer: x,
          traps: trapsFor(x, [
            trap(-x, `${k} − ${a}x has a negative x term: you divide by -${a}, and that changes the sign.`, 3),
            trap((c - k) / a, `After subtracting ${k}, the x term is -${a}x, so divide by -${a}, not ${a}.`, 2),
            trap((c + k) / -a, `Subtract ${k} from both sides: ${c} − ${k}, not ${c} + ${k}.`, 1),
          ]),
          explanation: `${k} − ${a}x = ${c} → -${a}x = ${c - k} → x = ${c - k} ÷ (-${a}) → x = ${x}`,
        };
      }
      if (kind === 4) {
        const [p, q] = pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 3], [5, 2], [3, 2], [5, 6]]);
        const k = nonZero(-6, 8);
        const x = q * k;
        const b = nonZero(-12, 12);
        const c = p * k + b;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: (${p}/${q})x${plusTerm(b)} = ${c}`,
          hint: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} first. Then multiply by the reciprocal, ${q}/${p}.`,
          answer: x,
          traps: trapsFor(x, [
            trap(((c - b) * p) / q, `Multiplying by ${p}/${q} again goes the wrong way. Multiply by its reciprocal, ${q}/${p}.`, 2),
            trap(c - b, `That is (${p}/${q})x. Multiply by ${q}/${p} to get x.`, 2),
            trap(((c + b) * q) / p, `The ${Math.abs(b)} moves across with its sign changed.`, 1),
          ]),
          explanation: `(${p}/${q})x${plusTerm(b)} = ${c} → (${p}/${q})x = ${c - b} → x = ${c - b} × ${q}/${p} → x = ${x}`,
        };
      }
      if (kind === 5) {
        // Decimal coefficients with whole answers.
        const [a10, x] = pick([[15, 4], [25, 6], [5, 8], [35, 2], [12, 5], [8, 10], [4, 15], [25, 4], [15, 6], [45, 2], [5, 14], [12, 10]]);
        const b = nonZero(-9, 12);
        const c10 = a10 * x + b * 10;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${fmtNum(a10 / 10)}x${plusTerm(b)} = ${fmtNum(c10 / 10)}`,
          hint: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)}, then divide by ${fmtNum(a10 / 10)}.`,
          answer: x,
          traps: trapsFor(x, [
            trap((c10 / 10 + b) / (a10 / 10), `The ${Math.abs(b)} moves across with its sign changed.`, 1),
            trap(c10 / 10 - b, `That is ${fmtNum(a10 / 10)}x. Divide by ${fmtNum(a10 / 10)} to finish.`, 2),
            trap(Math.round(((c10 / 10 - b) * (a10 / 10)) * 100) / 100, `Undo multiplying by ${fmtNum(a10 / 10)} by dividing by it.`, 2),
          ]),
          explanation: `${fmtNum(a10 / 10)}x${plusTerm(b)} = ${fmtNum(c10 / 10)} → ${fmtNum(a10 / 10)}x = ${fmtNum(c10 / 10 - b)} → x = ${fmtNum(c10 / 10 - b)} ÷ ${fmtNum(a10 / 10)} = ${x}`,
        };
      }
      if (kind === 6) {
        const who = pick(NAMES);
        const fee = pick([25, 30, 35, 40, 50, 60, 75]);
        const monthly = pick([15, 18, 20, 22, 25, 29, 30, 35]);
        const months = randInt(3, 14);
        const total = fee + monthly * months;
        return {
          id: "",
          type: "numeric",
          prompt: `A gym charges a $${fee} sign-up fee plus $${monthly} a month. ${who} has paid $${total} in all. How many months has ${who} been a member?`,
          hint: `Write ${monthly}m + ${fee} = ${total}. Take off the sign-up fee first, then divide by the monthly price.`,
          answer: months,
          traps: trapsFor(months, [
            trap(total / monthly, `The $${fee} sign-up fee is paid once. Take it off before dividing by ${monthly}.`, 1),
            trap(total - fee, `That is the money spent on months. Divide by $${monthly} a month to count them.`, 2),
            trap((total + fee) / monthly, `Take the fee off the total: ${total} − ${fee}, not ${total} + ${fee}.`, 1),
          ]),
          explanation: `${monthly}m + ${fee} = ${total} → ${monthly}m = ${total} − ${fee} = ${total - fee} → m = ${total - fee} ÷ ${monthly} = ${months} months`,
        };
      }
      if (kind === 7) {
        const base = randInt(3, 6);
        const perMile = randInt(2, 4);
        const miles = randInt(4, 18);
        const total = base + perMile * miles;
        return {
          id: "",
          type: "numeric",
          prompt: `A taxi charges $${base} to start plus $${perMile} for each mile. A ride cost $${total}. How many miles long was the ride?`,
          hint: `Write ${perMile}m + ${base} = ${total}. Take off the starting charge, then divide by the price per mile.`,
          answer: miles,
          traps: trapsFor(miles, [
            trap(total / perMile, `The $${base} starting charge is paid once. Take it off before dividing by ${perMile}.`, 1),
            trap(total - base, `That is the money spent on miles. Divide by $${perMile} a mile to count them.`, 2),
          ]),
          explanation: `${perMile}m + ${base} = ${total} → ${perMile}m = ${total} − ${base} = ${total - base} → m = ${total - base} ÷ ${perMile} = ${miles} miles`,
        };
      }
      const a = randInt(2, 6);
      const x = randInt(2, 12);
      const b = randInt(1, 10);
      const minusB = i % 2 === 0;
      const c = minusB ? a * x - b : a * x + b;
      const op = minusB ? "−" : "+";
      return {
        id: "",
        type: "numeric",
        prompt: `Solve for x: ${a}x ${op} ${b} = ${c}`,
        hint: `${b} is being ${minusB ? "subtracted" : "added"}, so undo it first: ${minusB ? "add" : "subtract"} ${b} on both sides. Then x is being multiplied by ${a}, so divide both sides by ${a}.`,
        answer: x,
        traps: trapsFor(x, [
          trap(
            minusB ? (c - b) / a : (c + b) / a,
            minusB
              ? `The equation subtracts ${b}, so undo it by adding ${b} to both sides first: ${a}x = ${c} + ${b}.`
              : `The equation adds ${b}, so undo it by subtracting ${b} from both sides first: ${a}x = ${c} − ${b}.`,
            1
          ),
          trap(a * x, `That is ${a}x, after the ${b} is moved. One step to go: divide both sides by ${a}.`, 2),
          trap(c / a, `Move the ${b} first. Dividing straight away divides only part of the left side.`, 1),
          trap(minusB ? c / a + b : c / a - b, `The ${b} comes off before the dividing: ${a} multiplies only the x, so ${minusB ? "add" : "subtract"} ${b} first and then divide everything by ${a}.`, 1),
        ]),
        explanation: `${a}x ${op} ${b} = ${c} → ${a}x = ${c} ${minusB ? "+" : "−"} ${b} = ${a * x} → x = ${a * x} ÷ ${a} = ${x}`,
      };
    }),

  "multi-step-equations": (seeds) =>
    fillToCount("multi-step-equations", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 9;
      if (kind === 0) {
        // Brackets on both sides and an x term to gather: three or four moves.
        const x = randInt(-6, 10);
        const a = randInt(2, 5);
        const b = randInt(1, 6);
        const c = randInt(1, 4);
        let d = randInt(2, 4);
        if (a + c === d) d += 1;
        const e = randInt(1, 6);
        const f = a * (x - b) + c * x - d * (x + e);
        const k = a + c - d;
        const left = lin(a + c, -a * b);
        const right = lin(d, d * e + f);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${a}(x − ${b}) + ${coef(c)} = ${d}(x + ${e})${plusTerm(f)}`,
          hint: "Distribute on both sides, combine like terms, then get the x terms on one side.",
          answer: x,
          traps: trapsFor(x, [
            trap((d * e + f + b) / k, `Distribute to every term in the bracket: ${a}(x − ${b}) is ${a}x − ${a * b}.`, 0),
            trap((d * e + f + a * b) / (a + c + d), `Moving ${d}x across the equals sign changes its sign: subtract ${d}x from both sides.`, 2),
            trap((d * e + f - a * b) / k, `The −${a * b} moves across with its sign changed: add ${a * b} to both sides.`, 2),
          ]),
          explanation: [`${lin(a, -a * b)} + ${coef(c)} = ${lin(d, d * e)}${plusTerm(f)}`, `${left} = ${right}`, `${coef(k)} = ${d * e + f + a * b}`, ...(k === 1 ? [] : [`x = ${x}`])].join(" → "),
        };
      }
      if (kind === 1) {
        // Like terms on one side to combine first.
        const x = nonZero(-8, 10);
        const p = randInt(2, 7);
        const r = randInt(1, 5);
        let s = randInt(1, p + r - 1);
        if (s === p + r) s -= 1;
        const q = nonZero(-12, 12);
        const t = (p + r - s) * x + q;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${lin(p, q)} + ${coef(r)} = ${lin(s, t)}`,
          hint: `Combine ${coef(p)} and ${coef(r)} first. Then move the x terms to one side.`,
          answer: x,
          traps: trapsFor(x, [
            trap((t - q) / (p + r), `Get the x terms on one side: subtract ${coef(s)} from both sides too.`, 1),
            trap((t + q) / (p + r - s), `The ${Math.abs(q)} moves across with its sign changed.`, 2),
            trap((t - q) / (p - s), `Combine the like terms first: ${coef(p)} + ${coef(r)} = ${coef(p + r)}.`, 0),
          ]),
          explanation: [
            `${lin(p + r, q)} = ${lin(s, t)}`,
            `${lin(p + r - s, q)} = ${t}`,
            `${coef(p + r - s)} = ${t - q}`,
            ...(p + r - s === 1 ? [] : [`x = ${t - q} ÷ ${p + r - s} = ${x}`]),
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // A negative in front of a bracket.
        const a = randInt(2, 4);
        const b = randInt(2, 4);
        const c = randInt(1, 8);
        const d = randInt(1, 6);
        const x = nonZero(-6, 8);
        const e = -a * b * x + a * c - d * x;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: -${a}(${b}x − ${c}) = ${lin(d, e)}`,
          hint: `Distribute -${a} to both terms in the bracket: the sign of each one changes.`,
          answer: x,
          traps: trapsFor(x, [
            trap((a * c + e) / (a * b + d), `-${a} times −${c} is +${a * c}. Distribute the negative to both terms.`, 0),
            trap((a * c - e) / (a * b - d), `Moving ${coef(d)} across changes its sign: -${a * b}x − ${coef(d)}.`, 1),
            trap((c - e) / (b + d), `The -${a} multiplies both terms in the bracket.`, 0),
          ]),
          explanation: `-${a * b}x + ${a * c} = ${lin(d, e)} → ${lin(-a * b - d, a * c)} = ${e} → ${coef(-a * b - d)} = ${e - a * c} → x = ${e - a * c} ÷ (${-a * b - d}) = ${x}`,
        };
      }
      if (kind === 3) {
        // A rectangle whose length is a rule about its width.
        const w = randInt(3, 15);
        const k = randInt(1, 9);
        const perimeter = 2 * (w + 2 * w + k);
        return {
          id: "",
          type: "numeric",
          prompt: `A rectangle's length is ${k} cm more than twice its width. Its perimeter is ${perimeter} cm. What is its width, in cm?`,
          hint: `Call the width w. The length is 2w + ${k}. Perimeter = 2(length + width).`,
          answer: w,
          traps: trapsFor(w, [
            trap(2 * w + k, "That is the length. The question asks for the width.", 3),
            trap((perimeter - k) / 3, `The perimeter goes around both lengths and both widths: 2(w + 2w + ${k}).`, 0),
            trap((perimeter / 2 - k) / 2, `w + (2w + ${k}) is half the perimeter: the w counts too, so it is 3w + ${k}.`, 0),
          ]),
          explanation: `2(w + 2w + ${k}) = ${perimeter} → 6w + ${2 * k} = ${perimeter} → 6w = ${perimeter - 2 * k} → w = ${perimeter - 2 * k} ÷ 6 = ${w} cm`,
        };
      }
      if (kind === 4) {
        // Three consecutive integers.
        const n = randInt(-20, 60);
        const sum = 3 * n + 3;
        const ask = pick(["smallest", "largest"] as const);
        const want = ask === "smallest" ? n : n + 2;
        return {
          id: "",
          type: "numeric",
          prompt: `The sum of three consecutive integers (whole numbers in a row, like 7, 8, 9) is ${sum}. What is the ${ask} of the three?`,
          hint: "Call them n, n + 1 and n + 2. Add them, set the sum equal, and solve for n.",
          answer: want,
          traps: trapsFor(want, [
            trap(n + 1, "That is the middle one.", 4),
            trap(ask === "smallest" ? n + 2 : n, `That is the ${ask === "smallest" ? "largest" : "smallest"} one.`, 4),
            trap(sum / 3, "Dividing by 3 gives the middle number. Then step down or up by one.", 2),
          ]),
          explanation: `n + (n + 1) + (n + 2) = ${sum} → 3n + 3 = ${sum} → 3n = ${sum} − 3 = ${sum - 3} → n = ${sum - 3} ÷ 3 = ${n} → the numbers are ${n}, ${n + 1} and ${n + 2}, so the ${ask} is ${want}`,
        };
      }
      if (kind === 5) {
        // Two plans that cost the same at one point.
        const gb = randInt(2, 12);
        const rateB = randInt(3, 8);
        const rateA = rateB + randInt(2, 6);
        const baseA = randInt(10, 30);
        const baseB = baseA + (rateA - rateB) * gb;
        return {
          id: "",
          type: "numeric",
          prompt: `Phone plan A costs $${baseA} a month plus $${rateA} per GB of data. Plan B costs $${baseB} a month plus $${rateB} per GB. For how many GB do the plans cost the same?`,
          hint: `Write ${baseA} + ${rateA}g = ${baseB} + ${rateB}g, then get g on one side.`,
          answer: gb,
          traps: trapsFor(gb, [
            trap((baseB - baseA) / (rateA + rateB), `Moving ${rateB}g across the equals sign changes its sign: ${rateA}g − ${rateB}g.`, 1),
            trap(baseB - baseA, `That is ${rateA - rateB}g. Divide by ${rateA - rateB} to finish.`, 2),
            trap(baseA + rateA * gb, "That is what each plan costs then. The question asks for the GB.", 2),
          ]),
          explanation: `${baseA} + ${rateA}g = ${baseB} + ${rateB}g → ${rateA}g − ${rateB}g = ${baseB} − ${baseA}, so ${rateA - rateB}g = ${baseB - baseA} → g = ${baseB - baseA} ÷ ${rateA - rateB} = ${gb} GB`,
        };
      }
      if (kind === 6) {
        const x = nonZero(-8, 10);
        const a = randInt(2, 6);
        const b = nonZero(-8, 8);
        const c = a * (x + b);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${a}(${shift("x", -b)}) = ${c}`,
          hint: "Divide both sides by the number outside first, or distribute.",
          answer: x,
          traps: trapsFor(x, [
            trap(c / a, `That is ${shift("x", -b)}, after dividing by ${a}. ${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} to finish.`, 2),
            trap((c - b) / a, `The ${a} multiplies the whole bracket, so it comes off first: divide by ${a}, then ${b > 0 ? "subtract" : "add"} ${Math.abs(b)}.`, 1),
            trap(c / a + b, `${shift("x", -b)} = ${c / a}, so the ${Math.abs(b)} moves across with its sign changed.`, 2),
          ]),
          explanation: `${a}(${shift("x", -b)}) = ${c} → ${shift("x", -b)} = ${c} ÷ ${a} = ${c / a} → x = ${c / a} ${b > 0 ? "−" : "+"} ${Math.abs(b)} = ${x}`,
        };
      }
      if (kind === 7) {
        // x on both sides.
        const x = randInt(-4, 9);
        const p = randInt(3, 7);
        const r = randInt(1, p - 1);
        const q = randInt(-8, 8);
        const s = (p - r) * x + q;
        const k = p - r;
        const steps = [`${lin(p, q)} − ${coef(r)} = ${lin(r, s)} − ${coef(r)}`, `${lin(k, q)} = ${s}`];
        if (q !== 0) steps.push(`${coef(k)} = ${s} ${q > 0 ? "−" : "+"} ${Math.abs(q)} = ${s - q}`);
        if (k !== 1) steps.push(`x = ${s - q} ÷ ${k} = ${x}`);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${lin(p, q)} = ${lin(r, s)}`,
          hint: `Get the x terms on one side: subtract ${coef(r)} from both sides.`,
          answer: x,
          traps: trapsFor(x, [
            trap((s + q) / k, `Subtracting ${coef(r)} from both sides is right. The ${q} then moves across with its sign changed.`, 2),
            trap((s - q) / (p + r), `Moving ${coef(r)} across the equals sign changes its sign: ${coef(p)} − ${coef(r)}, not ${coef(p)} + ${coef(r)}.`, 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      const x = randInt(3, 12);
      const a = randInt(2, 5);
      const b = randInt(1, 6);
      const d = randInt(1, 9);
      const c = a * (x - b) + d;
      return {
        id: "",
        type: "numeric",
        prompt: `Solve for x: ${a}(x − ${b}) + ${d} = ${c}`,
        hint: `Subtract ${d}, then divide by ${a}.`,
        answer: x,
        traps: trapsFor(x, [
          trap((c - d) / a, `That is x − ${b}. Add ${b} to finish.`, 2),
          trap((c - d) / a - b, `x − ${b} = ${(c - d) / a}, so x is that with ${b} added, not taken away.`, 2),
          trap(c - d, `That is ${a}(x − ${b}). Divide by ${a}, then add ${b}.`, 1),
          trap((c + d) / a + b, `The equation adds ${d}, so it is subtracted from both sides first.`, 0),
        ]),
        explanation: `${a}(x − ${b}) = ${c} − ${d} = ${c - d} → x − ${b} = ${c - d} ÷ ${a} = ${(c - d) / a} → x = ${(c - d) / a} + ${b} = ${x}`,
      };
    }),

  "equations-with-fractions": (seeds) =>
    fillToCount("equations-with-fractions", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 7) {
        // A fraction of a total spent, and what is left: x - (p/q)x = left.
        const q = pick([3, 4, 5, 6, 8]);
        const p = randInt(1, q - 1);
        const k = randInt(3, 15);
        const start = q * k;
        const left = (q - p) * k;
        const who = pick(NAMES);
        const thing = pick(["a skateboard", "a pair of shoes", "concert tickets", "a video game"]);
        return {
          id: "",
          type: "numeric",
          prompt: `A wallet held some money. ${who} spent ${p}/${q} of it on ${thing}, and $${left} was left. How many dollars were in the wallet at first?`,
          hint: `If ${p}/${q} was spent, then ${q - p}/${q} of the money is the $${left} left. Write x − (${p}/${q})x = ${left}, or ${q - p}/${q} of x = ${left}.`,
          answer: start,
          traps: trapsFor(start, [
            trap(left, "That is only what was left. The question asks for the money before any was spent.", 1),
            trap(p * k, "That is the money that was spent. Add what is left to find what was there at first.", 1),
            trap((left * q) / p, `${left} is ${q - p}/${q} of the start (the part left), not ${p}/${q}. Divide by ${q - p}/${q} instead.`, 2),
          ]),
          explanation: `x − (${p}/${q})x = ${left} → (${q - p}/${q})x = ${left} → x = ${left} × ${q}/${q - p} = ${start}`,
        };
      }
      if (kind === 0) {
        const set = pick([[2, 3], [3, 4], [4, 6], [2, 5], [3, 5], [4, 5], [6, 8], [2, 3, 6], [3, 9], [4, 10], [2, 5, 10], [6, 9], [2, 7], [3, 8]]);
        const lcd = set.reduce((acc, d) => lcm(acc, d), 1);
        const product = set.reduce((acc, d) => acc * d, 1);
        const wrong = [product, Math.max(...set), lcd * 2, lcd + Math.min(...set), lcd * 3].filter((w) => w !== lcd);
        const lcdWhy = (w: number) =>
          w === product
            ? "That is a common denominator, but not the least. Look for the smallest number every denominator divides into."
            : w === Math.max(...set)
              ? "The biggest denominator only works when all the others divide into it evenly. Check each one."
              : w === lcd * 2 || w === lcd * 3
                ? "That is a common denominator, but a smaller one works too. The least common denominator is the smallest."
                : "Check that every denominator divides into it evenly, then look for a smaller one that also works.";
        return {
          id: "",
          type: "multiple-choice",
          prompt: `What is the least common denominator of ${listOf(set.map((d) => `1/${d}`))}? (It is the smallest number every denominator divides into.)`,
          hint: "Find the smallest number that every denominator divides into evenly.",
          answer: `${lcd}`,
          choices: mcChoices(`${lcd}`, wrong.map(String)),
          traps: trapsFor(`${lcd}`, wrong.map((w) => trap(String(w), lcdWhy(w), 1))),
          explanation: [
            `count up by the biggest denominator, ${Math.max(...set)}: ${Array.from({ length: lcd / Math.max(...set) }, (_, k) => (k + 1) * Math.max(...set)).join(", ")}`,
            `${lcd} is the first one that ${listOf(set.map(String))} ${set.length === 2 ? "both" : "all"} divide into, so the least common denominator is ${lcd}`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        // Two fractions of x: clear both with the least common denominator.
        const [a, b] = pick([[2, 3], [3, 4], [4, 6], [2, 5], [3, 6], [4, 5], [6, 8], [3, 5], [2, 6], [5, 10]]);
        const L = lcm(a, b);
        const x = L * nonZero(-4, 6);
        const c = x / a + x / b;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: x/${a} + x/${b} = ${c}`,
          hint: `Multiply every term by ${L}, the least common denominator. The fractions clear.`,
          answer: x,
          traps: trapsFor(x, [
            trap((c * a * b) / (a + b), `Multiply every term by ${L}, the right side too, and divide by the sum of the new coefficients.`, 0),
            trap(c * L, `Multiplying by ${L} clears the fractions on the left: (${L / a})x + (${L / b})x. Combine those before dividing.`, 2),
            trap((c * (a + b)) / 2, `x/${a} + x/${b} is not x/${a + b}. Use a common denominator, ${L}.`, 0),
          ]),
          explanation: `multiply every term by ${L}: ${coef(L / a)} + ${coef(L / b)} = ${c * L} → ${coef(L / a + L / b)} = ${c * L} → x = ${c * L} ÷ ${L / a + L / b} = ${x}`,
        };
      }
      if (kind === 2) {
        const [p, q] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 3], [5, 2], [5, 6], [3, 2]]);
        const k = nonZero(-5, 8);
        const x = q * k;
        const b = nonZero(-10, 10);
        const c = p * k + b;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${p}x/${q}${plusTerm(b)} = ${c}`,
          hint: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} first. Then multiply by ${q} and divide by ${p}.`,
          answer: x,
          traps: trapsFor(x, [
            trap(((c - b) * p) / q, `Undo ${p}x/${q} by multiplying by ${q} and dividing by ${p}: the reciprocal.`, 1),
            trap((c - b) * q, `Multiplying by ${q} leaves ${p}x. Divide by ${p} to finish.`, 2),
            trap(((c + b) * q) / p, `The ${Math.abs(b)} moves across with its sign changed.`, 0),
          ]),
          explanation: `${p}x/${q} = ${c} ${b > 0 ? "−" : "+"} ${Math.abs(b)} = ${c - b} → ${p}x = ${c - b} × ${q} = ${(c - b) * q} → x = ${(c - b) * q} ÷ ${p} = ${x}`,
        };
      }
      if (kind === 3) {
        // A proportion with a binomial on top of each side.
        const a = randInt(2, 7);
        let b = randInt(2, 7);
        while (b === a) b = randInt(2, 7);
        let k = nonZero(-4, 6);
        let x = randInt(-6, 12);
        while (a * k === x || x === b * k) {
          k = nonZero(-4, 6);
          x = randInt(-6, 12);
        }
        const p = a * k - x;
        const q = x - b * k;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: (${shift("x", -p)})/${a} = (${shift("x", q)})/${b}`,
          hint: `Cross-multiply: ${b}(${shift("x", -p)}) = ${a}(${shift("x", q)}). Then distribute and solve.`,
          answer: x,
          traps: trapsFor(x, [
            trap((-q - p) / (b - a), `Distribute to both terms: ${b}(${shift("x", -p)}) is ${lin(b, b * p)}.`, 1),
            trap(-x, "Check the signs when the x terms and numbers move across.", 2),
            trap((-q * b - a * p) / (a - b), `Cross-multiply: ${b} times the left top and ${a} times the right top.`, 0),
          ]),
          explanation: `${b}(${shift("x", -p)}) = ${a}(${shift("x", q)}) → ${lin(b, b * p)} = ${lin(a, -a * q)} → ${coef(b - a)} = ${-a * q - b * p}${b - a === 1 ? "" : ` → x = ${-a * q - b * p} ÷ ${par(b - a)} = ${x}`}`,
        };
      }
      if (kind === 4) {
        // x over different denominators on both sides.
        const [a, c] = pick([[2, 5], [3, 4], [2, 3], [4, 6], [3, 5], [5, 10], [2, 7], [6, 4]]);
        const L = lcm(a, c);
        const x = L * nonZero(-3, 5);
        let b = randInt(1, 9);
        if (x / a - b - x / c === 0) b += 1;
        const d = x / a - b - x / c;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: x/${a} − ${b} = x/${c}${plusTerm(d)}`,
          hint: `Multiply every term by ${L} to clear the fractions, then get the x terms on one side.`,
          answer: x,
          traps: trapsFor(x, [
            trap((d + b) * L, `Multiply every term by ${L}, then combine: (${L / a})x − (${L / c})x.`, 1),
            trap(((d - b) * L) / (L / a - L / c), `The −${b} moves across with its sign changed.`, 2),
            trap(((d + b) * L) / (L / a + L / c), `Moving x/${c} across the equals sign changes its sign.`, 1),
          ]),
          explanation: [
            `multiply every term by ${L}: ${lin(L / a, -b * L)} = ${lin(L / c, d * L)}`,
            `subtract ${coef(L / c)} from both sides: ${lin(L / a - L / c, -b * L)} = ${d * L}`,
            `${coef(L / a - L / c)} = ${d * L} + ${b * L} = ${(d + b) * L}`,
            ...(L / a - L / c === 1 ? [] : [`x = ${(d + b) * L} ÷ ${par(L / a - L / c)} = ${x}`]),
          ].join(" → "),
        };
      }
      if (kind === 5) {
        // A fraction times a bracket.
        const [p, q] = pick([[2, 3], [3, 4], [3, 5], [2, 5], [4, 3], [5, 2], [3, 2], [5, 6]]);
        const k = nonZero(-4, 6);
        const c = p * k;
        const r = nonZero(-9, 12);
        const x = q * k + r;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: (${p}/${q})(${shift("x", r)}) = ${c}`,
          hint: `Multiply both sides by ${q}/${p} to free the bracket, then ${r > 0 ? "add" : "subtract"} ${Math.abs(r)}.`,
          answer: x,
          traps: trapsFor(x, [
            trap(q * k, `That is ${shift("x", r)}. ${r > 0 ? "Add" : "Subtract"} ${Math.abs(r)} to get x.`, 2),
            trap((c * p) / q + r, `Undo multiplying by ${p}/${q} with its reciprocal, ${q}/${p}.`, 0),
            trap(q * k - r, `${shift("x", r)} = ${q * k}, so the ${Math.abs(r)} moves across with its sign changed.`, 2),
          ]),
          explanation: `multiply both sides by ${q}/${p}: ${shift("x", r)} = ${c} × ${q}/${p} → ${shift("x", r)} = ${q * k} → x = ${q * k} ${r > 0 ? "+" : "−"} ${Math.abs(r)} = ${x}`,
        };
      }
      // The answer is a multiple of the denominator, so the right side comes out whole.
      const d = pick([2, 3, 4, 5, 6]);
      const x = d * randInt(1, 8);
      const b = randInt(1, 8);
      const c = x / d + b;
      return {
        id: "",
        type: "numeric",
        prompt: `Solve for x: x/${d} + ${b} = ${c}`,
        hint: `Subtract ${b}, then multiply by ${d}.`,
        answer: x,
        traps: trapsFor(x, [
          trap((c - b) / d, `x/${d} means x divided by ${d}. To undo dividing, multiply by ${d}.`, 1),
          trap(c * d - b, `Subtract ${b} before multiplying: the ${b} is not part of the fraction.`, 0),
          trap(c - b, `That is x/${d}. Multiply by ${d} to finish.`, 1),
          trap((c + b) * d, `The equation adds ${b}, so ${b} is subtracted first, then the result is multiplied by ${d}.`, 0),
        ]),
        explanation: `x/${d} = ${c} − ${b} = ${c - b} → x = ${c - b} × ${d} = ${x}`,
      };
    }),

  "linear-inequalities": (seeds) =>
    fillToCount("linear-inequalities", seeds, PROBLEMS_PER_SKILL, (i) => {
      if (i === 0) {
        return {
          id: "",
          type: "multiple-choice",
          prompt: "When do you flip the inequality sign?",
          hint: "Think about multiplying or dividing by a negative.",
          answer: "When multiplying or dividing by a negative",
          choices: mcChoices("When multiplying or dividing by a negative", ["When adding a negative", "When subtracting", "Never"]),
          traps: trapsFor("When multiplying or dividing by a negative", [
            trap("When adding a negative", "Adding any number moves both sides the same way, so the order stays the same.", 0),
            trap("When subtracting", "Subtracting moves both sides the same way, so the sign stays.", 0),
            trap("Never", "Try 2 < 5 times -1: -2 is bigger than -5, so the sign has to turn around.", 1),
          ]),
          explanation: "adding or subtracting moves both sides the same way, so the sign stays: 2 < 5 and 2 − 3 < 5 − 3 → multiplying by a negative reverses the order: 2 < 5 but -2 > -5 → so the sign flips when multiplying or dividing by a negative",
        };
      }
      const FLIP = { ">": "<", "<": ">", "≥": "≤", "≤": "≥" } as const;
      const kind = i % 7;
      if (kind === 2 || kind === 3) {
        // A budget: the greatest whole number that fits.
        const who = pick(NAMES);
        const budget = pick([40, 45, 50, 60, 75, 80, 100]);
        let fixed = randInt(8, Math.floor(budget / 3));
        const each = randInt(3, 9);
        if ((budget - fixed) % each === 0) fixed += 1;
        const most = Math.floor((budget - fixed) / each);
        const story =
          kind === 2
            ? `${who} has $${budget} to spend on a $${fixed} shirt and some pairs of socks at $${each} a pair. What is the greatest number of pairs of socks ${who} can buy?`
            : `A streaming plan costs $${fixed} a month plus $${each} for each movie rental. ${who} can spend at most $${budget} a month. What is the greatest number of movies ${who} can rent in a month?`;
        return {
          id: "",
          type: "numeric",
          prompt: story,
          hint: `Write ${each}n + ${fixed} ≤ ${budget} and solve it. The answer has to be a whole number that keeps the total at or under $${budget}.`,
          answer: most,
          traps: trapsFor(most, [
            trap(most + 1, `${most + 1} of them would cost ${each * (most + 1) + fixed} dollars, which is over $${budget}. Round down.`, 3),
            trap(Math.floor(budget / each), `Take off the $${fixed} first: it is paid once, before anything else.`, 1),
            trap(Math.round(((budget - fixed) / each) * 100) / 100, "Only whole ones can be bought: take the whole-number part.", 3),
          ]),
          explanation: `${each}n + ${fixed} ≤ ${budget} → ${each}n ≤ ${budget} − ${fixed} = ${budget - fixed} → n ≤ ${budget - fixed} ÷ ${each} ≈ ${fmtNum(Math.round(((budget - fixed) / each) * 100) / 100)} → only whole ones count, so round down: the most is ${most}`,
        };
      }
      if (kind === 0 || kind === 4) {
        // The key idea, practiced: a negative coefficient, so the sign flips.
        const a = randInt(2, 6);
        const x0 = nonZero(-8, 8);
        const b = randInt(-9, 9);
        const sym = pick([">", "<", "≥", "≤"] as const);
        const c = -a * x0 + b;
        const left = lin(-a, b);
        const answer = `x ${FLIP[sym]} ${x0}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve: ${left} ${sym} ${c}`,
          hint: "You will divide by a negative number. What does that do to the inequality sign?",
          answer,
          choices: mcChoices(answer, [`x ${sym} ${x0}`, `x ${FLIP[sym]} ${-x0}`, `x ${sym} ${-x0}`]),
          traps: trapsFor(answer, [
            trap(`x ${sym} ${x0}`, `Both sides get divided by ${-a}, a negative number, and that flips the inequality sign.`, 1),
            trap(`x ${FLIP[sym]} ${-x0}`, `The flip is right. Now check the boundary's sign: it comes from dividing ${c - b} by ${-a}.`, 2),
            trap(`x ${sym} ${-x0}`, `Dividing by ${-a} does two things: it flips the inequality sign, and it changes the sign of the number.`, 1),
          ]),
          explanation: [
            b === 0 ? `${coef(-a)} ${sym} ${c}` : `${coef(-a)} ${sym} ${less(c, b)} = ${c - b}`,
            `divide by ${-a} and flip the sign: x ${FLIP[sym]} ${c - b} ÷ (${-a})`,
            answer,
          ].join(" → "),
        };
      }
      if (kind === 5) {
        // A fraction of x, negative: multiply by the negative and flip.
        const k = randInt(2, 6);
        const b = nonZero(-8, 8);
        const m = nonZero(-6, 6);
        const c = m + b;
        const x0 = -k * m;
        const sym = pick([">", "<", "≥", "≤"] as const);
        const answer = `x ${FLIP[sym]} ${x0}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve: -x/${k}${plusTerm(b)} ${sym} ${c}`,
          hint: `${b > 0 ? "Subtract" : "Add"} ${Math.abs(b)} first. Then multiply both sides by -${k}, which flips the sign.`,
          answer,
          choices: mcChoices(answer, [`x ${sym} ${x0}`, `x ${FLIP[sym]} ${-x0}`, `x ${sym} ${-x0}`]),
          traps: trapsFor(answer, [
            trap(`x ${sym} ${x0}`, `Multiplying by -${k}, a negative, flips the inequality sign.`, 1),
            trap(`x ${FLIP[sym]} ${-x0}`, `The flip is right. Multiply ${m} by -${k} and keep track of the sign.`, 2),
            trap(`x ${sym} ${-x0}`, `Multiplying by -${k} flips the sign and changes the number's sign.`, 1),
          ]),
          explanation: `-x/${k} ${sym} ${less(c, b)} = ${m} → multiply by -${k} and flip: x ${FLIP[sym]} ${par(m)} × (-${k}) → ${answer}`,
        };
      }
      const a = randInt(2, 5);
      const x = randInt(2, 12);
      const b = randInt(1, 8);
      if (i % 2 === 0) {
        const boundary = a * x + b;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve for x: ${a}x + ${b} > ${boundary}. What number does x have to be greater than? Type just the number.`,
          hint: `Subtract ${b}, then divide by ${a}.`,
          answer: x,
          traps: trapsFor(x, [
            trap((boundary + b) / a, `The left side adds ${b}, so undo it by subtracting ${b} from both sides first.`, 0),
            trap(a * x, `That is ${a}x after the ${b} is moved. Divide both sides by ${a}.`, 1),
          ]),
          explanation: `${a}x > ${boundary} − ${b} = ${a * x} → x > ${a * x} ÷ ${a} = ${x}`,
        };
      }
      const boundary = a * x - b;
      return {
        id: "",
        type: "numeric",
        prompt: `Solve for x: ${a}x − ${b} < ${boundary}. What number does x have to be less than? Type just the number.`,
        hint: `Add ${b}, then divide by ${a}.`,
        answer: x,
        traps: trapsFor(x, [
          trap((boundary - b) / a, `The left side subtracts ${b}, so undo it by adding ${b} to both sides first.`, 0),
          trap(a * x, `That is ${a}x after the ${b} is moved. Divide both sides by ${a}.`, 1),
        ]),
        explanation: `${a}x < ${boundary} + ${b} = ${a * x} → x < ${a * x} ÷ ${a} = ${x}`,
      };
    }),

  // Three or more steps: combine, distribute, or gather x from both sides. Levels climb (see rampUp).
  "multi-step-inequalities": (seeds) =>
    fillToCount("multi-step-inequalities", seeds, PROBLEMS_PER_SKILL, (i) => {
      const FLIP = { ">": "<", "<": ">", "≥": "≤", "≤": "≥" } as const;
      const SIGNS = [">", "<", "≥", "≤"] as const;
      const kind = i % 8;
      if (kind === 0 || kind === 2) {
        // Tidy the left side first, then two steps. The boundary number is typed.
        const sym = pick([">", "<"] as const);
        const word = sym === ">" ? "greater" : "less";
        const x0 = randInt(2, 9);
        if (kind === 0) {
          const a = randInt(2, 5);
          const c = randInt(2, 4);
          const b = nonZero(-9, 9);
          const total = (a + c) * x0 + b;
          return {
            id: "",
            type: "numeric",
            level: 1,
            prompt: `Solve for x: ${lin(a, b)} + ${coef(c)} ${sym} ${total}. What number does x have to be ${word} than? Type just the number.`,
            hint: `Combine ${coef(a)} and ${coef(c)} first. Then solve the two steps that are left.`,
            answer: x0,
            traps: trapsFor(x0, [
              trap((a + c) * x0, `That is what ${coef(a + c)} is compared with. Divide both sides by ${a + c} to get x alone.`, 2),
              trap((total + b) / (a + c), `Undo the ${b > 0 ? `+ ${b} by subtracting ${b}` : `− ${-b} by adding ${-b}`} on both sides.`, 1),
            ]),
            explanation: `combine the x terms: ${lin(a + c, b)} ${sym} ${total} → ${coef(a + c)} ${sym} ${less(total, b)} = ${total - b} → x ${sym} ${total - b} ÷ ${a + c} = ${x0}`,
          };
        }
        const a = randInt(2, 5);
        const b = nonZero(-6, 6);
        const k = nonZero(-9, 9);
        const total = a * (x0 + b) + k;
        return {
          id: "",
          type: "numeric",
          level: 1,
          prompt: `Solve for x: ${a}(${shift("x", -b)})${plusTerm(k)} ${sym} ${total}. What number does x have to be ${word} than? Type just the number.`,
          hint: `Distribute the ${a} to both terms in the bracket, then combine the plain numbers.`,
          answer: x0,
          traps: trapsFor(x0, [
            trap((total - k - b) / a, `The ${a} multiplies both terms in the bracket: the x and the ${Math.abs(b)}.`, 0),
            trap(a * x0, `That is what ${coef(a)} is compared with. Divide both sides by ${a} to get x alone.`, 3),
          ]),
          explanation: `distribute the ${a}: ${lin(a, a * b)}${plusTerm(k)} ${sym} ${total} → combine the numbers: ${lin(a, a * b + k)} ${sym} ${total} → ${coef(a)} ${sym} ${less(total, a * b + k)} = ${total - a * b - k} → x ${sym} ${total - a * b - k} ÷ ${a} = ${x0}`,
        };
      }
      if (kind === 1 || kind === 3) {
        // x on both sides. Kind 1 leaves a positive x term (the sign stays), kind 3 a negative one (it flips).
        const flips = kind === 3;
        const x0 = nonZero(-8, 8);
        const small = randInt(1, 5);
        const big = small + randInt(2, 5);
        const [a, c] = flips ? [small, big] : [big, small];
        const b = nonZero(-12, 12);
        const d = (a - c) * x0 + b;
        const sym = pick(SIGNS);
        const end = flips ? FLIP[sym] : sym;
        const other = flips ? sym : FLIP[sym];
        const answer = `x ${end} ${x0}`;
        const signWhy = flips ? `Collecting the x terms leaves ${coef(a - c)}, and dividing by ${a - c}, a negative, flips the sign.` : `Collecting the x terms leaves ${coef(a - c)}. Dividing by ${a - c}, a positive, keeps the sign as it is.`;
        return {
          id: "",
          type: "multiple-choice",
          level: 2,
          prompt: `Solve: ${lin(a, b)} ${sym} ${lin(c, d)}`,
          hint: `Subtract ${coef(c)} from both sides. Then look at the number in front of x: is it positive or negative?`,
          answer,
          choices: mcChoices(answer, [`x ${other} ${x0}`, `x ${end} ${-x0}`, `x ${other} ${-x0}`]),
          traps: trapsFor(answer, [
            trap(`x ${other} ${x0}`, signWhy, 2),
            trap(`x ${end} ${-x0}`, "The direction is right. Check the number's sign: track each term's sign as it moves.", 1),
            trap(`x ${other} ${-x0}`, `Two things to check: the direction of the sign, and the sign of the number. ${signWhy}`, 2),
          ]),
          explanation: `subtract ${coef(c)} from both sides: ${lin(a - c, b)} ${sym} ${d} → ${coef(a - c)} ${sym} ${less(d, b)} = ${d - b} → divide by ${a - c} and ${flips ? "flip" : "keep"} the sign: x ${end} ${d - b} ÷ ${par(a - c)} = ${x0}`,
        };
      }
      if (kind === 4) {
        // A negative in front of a bracket.
        const a = randInt(2, 5);
        const b = nonZero(-6, 6);
        const x0 = nonZero(-6, 6);
        const c = randInt(1, 4);
        const d = -a * (x0 - b) - c * x0;
        const sym = pick(SIGNS);
        const answer = `x ${FLIP[sym]} ${x0}`;
        return {
          id: "",
          type: "multiple-choice",
          level: 3,
          prompt: `Solve: -${a}(${shift("x", b)}) ${sym} ${lin(c, d)}`,
          hint: `Distribute -${a} first. Then collect the x terms; dividing by a negative flips the sign.`,
          answer,
          choices: mcChoices(answer, [`x ${sym} ${x0}`, `x ${FLIP[sym]} ${-x0}`, `x ${sym} ${-x0}`]),
          traps: trapsFor(answer, [
            trap(`x ${sym} ${x0}`, `The x terms collect to ${coef(-a - c)}, a negative, so dividing by it flips the sign.`, 3),
            trap(`x ${FLIP[sym]} ${-x0}`, `-${a} multiplies both terms in the bracket, the number too: check that sign.`, 0),
            trap(`x ${sym} ${-x0}`, `Dividing by ${-a - c} flips the inequality sign and changes the number's sign.`, 3),
          ]),
          explanation: `distribute -${a}: ${lin(-a, a * b)} ${sym} ${lin(c, d)} → subtract ${coef(c)}: ${lin(-a - c, a * b)} ${sym} ${d} → ${coef(-a - c)} ${sym} ${less(d, a * b)} = ${d - a * b} → divide by ${-a - c} and flip: x ${FLIP[sym]} ${d - a * b} ÷ (${-a - c}) = ${x0}`,
        };
      }
      if (kind === 5) {
        // Two prices: when does the one with the bigger fee cost less?
        const scene = pick([
          { a: "Gym A", b: "Gym B", fee: "to join", each: "a visit", many: "visits" },
          { a: "Print Shop A", b: "Print Shop B", fee: "to set up", each: "a shirt", many: "shirts" },
          { a: "Arcade A", b: "Arcade B", fee: "to get in", each: "a game", many: "games" },
        ]);
        const r1 = randInt(2, 6);
        const gap = randInt(2, 5);
        const r2 = r1 + gap;
        const f2 = randInt(3, 10);
        const f1 = f2 + randInt(gap * 2, gap * 9);
        const edge = (f1 - f2) / gap;
        const answer = Math.floor(edge) + 1;
        const even = Number.isInteger(edge);
        const shown = fmtNum(Math.round(edge * 100) / 100);
        return {
          id: "",
          type: "numeric",
          level: 2,
          prompt: `${scene.a} costs $${f1} ${scene.fee} plus $${r1} ${scene.each}. ${scene.b} costs $${f2} ${scene.fee} plus $${r2} ${scene.each}. What is the smallest number of ${scene.many} that makes ${scene.a} cost less than ${scene.b}?`,
          hint: `Write ${f1} + ${r1}n < ${f2} + ${r2}n and solve it. Then pick the smallest whole number that works.`,
          answer,
          traps: trapsFor(answer, [
            trap(answer - 1, even ? `At ${answer - 1} ${scene.many} the two cost the same. "Less than" needs one more.` : `At ${answer - 1} ${scene.many}, ${scene.a} still costs more. Round up to the next whole number.`, 3),
            trap(f1 - f2, `That is the difference in the fees. Divide it by the $${gap} saved on each one.`, 2),
          ]),
          explanation: `${f1} + ${r1}n < ${f2} + ${r2}n → subtract ${r1}n and ${f2} from both sides: ${f1} − ${f2} = ${f1 - f2} < ${gap}n → n > ${f1 - f2} ÷ ${gap} ${even ? "=" : "≈"} ${shown} → the smallest whole number above that is ${answer}`,
        };
      }
      if (kind === 6) {
        // Brackets on both sides. x + b = ck and x + d = ak at the boundary, so everything comes out whole.
        let [a, c, x0, b, d] = [2, 5, 3, 2, -1];
        for (let tries = 0; tries < 40; tries += 1) {
          const [p, q] = pickTwo([2, 3, 4, 5] as const);
          const k = pick([-2, -1, 1, 2] as const);
          const v = nonZero(-7, 7);
          if (q * k - v !== 0 && p * k - v !== 0 && Math.abs(q * k - v) <= 9 && Math.abs(p * k - v) <= 9) {
            [a, c, x0, b, d] = [p, q, v, q * k - v, p * k - v];
            break;
          }
        }
        const net = a - c;
        const flips = net < 0;
        const sym = pick(SIGNS);
        const end = flips ? FLIP[sym] : sym;
        const other = flips ? sym : FLIP[sym];
        const answer = `x ${end} ${x0}`;
        const right = c * d - a * b;
        const signWhy = flips ? `The x terms collect to ${coef(net)}, a negative, so getting x alone flips the sign.` : `The x terms collect to ${coef(net)}, a positive, so the sign stays as it is.`;
        return {
          id: "",
          type: "multiple-choice",
          level: 3,
          prompt: `Solve: ${a}(${shift("x", -b)}) ${sym} ${c}(${shift("x", -d)})`,
          hint: "Distribute on both sides first. Then gather the x terms on the left and the numbers on the right.",
          answer,
          choices: mcChoices(answer, [`x ${other} ${x0}`, `x ${end} ${-x0}`, `x ${other} ${-x0}`]),
          traps: trapsFor(answer, [
            trap(`x ${other} ${x0}`, signWhy, 3),
            trap(`x ${end} ${-x0}`, "The direction is right. Check the number's sign: distribute to both terms, then track each sign as it moves.", 2),
            trap(`x ${other} ${-x0}`, `Two things to check: the direction of the sign, and the sign of the number. ${signWhy}`, 3),
          ]),
          explanation: `distribute on both sides: ${lin(a, a * b)} ${sym} ${lin(c, c * d)} → subtract ${coef(c)}: ${lin(net, a * b)} ${sym} ${c * d} → ${coef(net)} ${sym} ${less(c * d, a * b)} = ${right} → ${net === 1 ? "one x is left, so the sign stays" : `divide by ${net} and ${flips ? "flip" : "keep"} the sign`}: x ${end} ${net === 1 ? x0 : `${right} ÷ ${par(net)} = ${x0}`}`,
        };
      }
      // Selling something: money in, a cost for each one, and one cost paid once.
      const who = pick(NAMES);
      const scene = pick([
        { sells: "bracelets", part: "The beads for each one cost", spot: "a table at the fair costs" },
        { sells: "candles", part: "The wax for each one costs", spot: "a booth at the market costs" },
        { sells: "T-shirts", part: "Each blank shirt costs", spot: "renting the printer costs" },
      ]);
      const cost = randInt(2, 5);
      const gain = randInt(3, 8);
      const price = cost + gain;
      const once = 5 * randInt(3, 8);
      const goal = 10 * randInt(4, 12);
      const need = goal + once;
      const answer = Math.ceil(need / gain);
      const exact = need % gain === 0;
      return {
        id: "",
        type: "numeric",
        level: 2,
        prompt: `${who} sells ${scene.sells} for $${price} each. ${scene.part} $${cost}, and ${scene.spot} $${once}. What is the smallest number of ${scene.sells} ${who} can sell to have at least $${goal} left after paying those costs?`,
        hint: `Write ${price}n − ${cost}n − ${once} ≥ ${goal}. Combine the n terms first.`,
        answer,
        traps: trapsFor(answer, [
          !exact && trap(answer - 1, `${answer - 1} would leave ${gain * (answer - 1) - once} dollars, which is under $${goal}. Round up.`, 3),
          trap(Math.ceil(goal / gain), `The $${once} has to be paid too. Add it to the goal before dividing.`, 1),
          trap(Math.ceil(need / price), `Each one brings in $${price} and costs $${cost} to make, so it adds ${price} − ${cost} dollars.`, 0),
        ]),
        explanation: `${price}n − ${cost}n − ${once} ≥ ${goal}, so combine: ${gain}n − ${once} ≥ ${goal} → add ${once} to both sides: ${gain}n ≥ ${goal} + ${once} = ${need} → n ≥ ${need} ÷ ${gain} ${exact ? "=" : "≈"} ${fmtNum(Math.round((need / gain) * 100) / 100)} → only whole ones count, so the smallest is ${answer}`,
      };
    }),
};
