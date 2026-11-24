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

/** Algebra 1, unit sequences: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "arithmetic-sequences": (seeds) =>
    fillToCount("arithmetic-sequences", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      const a1 = randInt(-10, 12);
      const d = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      const shown = `${a1}, ${a1 + d}, ${a1 + 2 * d}, ${a1 + 3 * d}, ...`;
      if (kind === 0) {
        const n = randInt(8, 15);
        return {
          id: "",
          type: "numeric",
          prompt: `Sequence: ${shown} What is the ${ordinal(n)} term?`,
          hint: "aₙ = a₁ + (n − 1)d",
          answer: a1 + (n - 1) * d,
          traps: trapsFor(a1 + (n - 1) * d, [
            trap(a1 + n * d, `The ${ordinal(n)} term is ${n - 1} steps from the first term, not ${n}: the first term already counts as one.`, 1),
            trap(a1 + (n - 2) * d, `One step short: from the 1st term to the ${ordinal(n)} is ${n - 1} steps of ${d}.`, 1),
            trap(a1 + (n - 1) * -d, `The terms ${d > 0 ? "go up" : "go down"} by ${Math.abs(d)} each time, so d is ${d}. Check the sign of d.`, 0),
            trap((n - 1) * d, `${(n - 1) * d} is how far the sequence moves in ${n - 1} steps. It moves from the first term, ${a1}, so add that on.`, 3),
          ]),
          explanation: `find d: ${less(a1 + d, a1)} = ${d} → the ${ordinal(n)} term is ${n - 1} steps after the first: a${sub(n)} = ${a1} + ${n - 1}(${d}) → ${n - 1}(${d}) = ${(n - 1) * d} → ${a1} ${d < 0 ? "−" : "+"} ${Math.abs((n - 1) * d)} = ${a1 + (n - 1) * d}`,
        };
      }
      if (kind === 2) {
        // A term far down the line, from a₁ and d.
        const n = randInt(15, 40);
        const t = a1 + (n - 1) * d;
        return {
          id: "",
          type: "numeric",
          prompt: `An arithmetic sequence has a₁ = ${a1} and d = ${d}. What is a${sub(n)}?`,
          hint: "aₙ = a₁ + (n − 1)d. Count the steps: n − 1 of them.",
          answer: t,
          traps: trapsFor(t, [
            trap(a1 + n * d, `From the 1st term to the ${ordinal(n)} is ${n - 1} steps, not ${n}.`, 0),
            trap((n - 1) * d, `That is how far it moves. It starts at ${a1}, so add that on.`, 2),
            trap(a1 * n + d, "The first term is added once; the difference is what repeats.", 0),
          ]),
          explanation: `a${sub(n)} = a₁ + (n − 1)d = ${a1} + (${n} − 1)(${d}) → ${n} − 1 = ${n - 1} steps: ${n - 1}(${d}) = ${(n - 1) * d} → ${a1} + ${par((n - 1) * d)} = ${t}`,
        };
      }
      if (kind === 3 || kind === 4) {
        // Two terms given: the difference, then the first term.
        const p = randInt(2, 6);
        const q = p + randInt(3, 7);
        const tp = a1 + (p - 1) * d;
        const tq = a1 + (q - 1) * d;
        if (kind === 3) {
          return {
            id: "",
            type: "numeric",
            prompt: `In an arithmetic sequence, the ${ordinal(p)} term is ${tp} and the ${ordinal(q)} term is ${tq}. What is the common difference?`,
            hint: `From the ${ordinal(p)} term to the ${ordinal(q)} is ${q - p} steps of d.`,
            answer: d,
            traps: trapsFor(d, [
              trap(tq - tp, `That is how far it moved over ${q - p} steps. Divide by ${q - p}.`, 2),
              trap(Math.round(((tq - tp) / (q - p + 1)) * 100) / 100, `From term ${p} to term ${q} is ${q} − ${p} = ${q - p} steps.`, 1),
              trap(-d, "Later term minus earlier term: the sign says up or down.", 0),
            ]),
            explanation: `how far it moved: ${less(tq, tp)} = ${tq - tp} → how many steps: ${q} − ${p} = ${q - p} → d = ${tq - tp} ÷ ${q - p} = ${d}`,
          };
        }
        return {
          id: "",
          type: "numeric",
          prompt: `In an arithmetic sequence, the ${ordinal(p)} term is ${tp} and the ${ordinal(q)} term is ${tq}. What is the first term?`,
          hint: `Find d first: ${q - p} steps take it from ${tp} to ${tq}. Then step back from the ${ordinal(p)} term to the 1st.`,
          answer: a1,
          traps: trapsFor(a1, [
            trap(d, "That is the common difference. Now step back to the first term.", 1),
            trap(tp - p * d, `From the 1st term to the ${ordinal(p)} is ${p - 1} steps, not ${p}.`, 1),
            trap(tp + (p - 1) * d, "Stepping back means taking the difference away.", 2),
          ]),
          explanation: `find d first: (${less(tq, tp)}) ÷ ${q - p} = ${tq - tp} ÷ ${q - p} = ${d} → the ${ordinal(p)} term is ${p - 1} steps after the 1st: ${p - 1}(${d}) = ${(p - 1) * d} → step back: a₁ = ${less(tp, (p - 1) * d)} = ${a1}`,
        };
      }
      if (kind === 5) {
        // Which term is this number?
        const n = randInt(12, 40);
        const target = a1 + (n - 1) * d;
        return {
          id: "",
          type: "numeric",
          prompt: `Which term of ${shown} is ${target}? Type its position n.`,
          hint: `Solve ${a1} + (n − 1)(${d}) = ${target} for n.`,
          answer: n,
          traps: trapsFor(n, [
            trap(n - 1, `That is the number of steps from the first term. Add 1 for the position.`, 3),
            trap(Math.round(((target - a1) / d) * 100) / 100 === n - 1 ? n + 1 : Math.round(((target - a1) / d) * 100) / 100, "Count the steps first, then add 1 for the first term itself.", 3),
            trap(Math.round((target / d) * 100) / 100, `Start from the first term, ${a1}: subtract it before dividing by ${d}.`, 1),
          ]),
          explanation: `${a1} + (n − 1)(${d}) = ${target} → take away the first term: (n − 1)(${d}) = ${target - a1} → divide by ${d}: n − 1 = ${n - 1} → add 1 for the first term: n = ${n}`,
        };
      }
      if (kind === 6) {
        // Seats in a theater, row by row.
        const first = randInt(12, 24);
        const more = randInt(2, 4);
        const row = randInt(10, 30);
        const seats = first + (row - 1) * more;
        return {
          id: "",
          type: "numeric",
          prompt: `Row 1 of a theater has ${first} seats, and each row has ${more} more seats than the row in front of it. How many seats are in row ${row}?`,
          hint: `The rows make an arithmetic sequence with a₁ = ${first} and d = ${more}.`,
          answer: seats,
          traps: trapsFor(seats, [
            trap(first + row * more, `Row ${row} is ${row - 1} rows after row 1, not ${row}.`, 0),
            trap(first * row, "Each row adds the same few seats; it does not multiply.", 1),
            trap(row * more, `That leaves out the ${first} seats row 1 starts with.`, 2),
          ]),
          explanation: `a₁ = ${first}, d = ${more}, and row ${row} is ${row - 1} rows after row 1: a${sub(row)} = ${first} + (${row} − 1)(${more}) → ${row - 1} × ${more} = ${(row - 1) * more} → ${first} + ${(row - 1) * more} = ${seats} seats`,
        };
      }
      return {
        id: "",
        type: "numeric",
        prompt: `What is the common difference in ${shown}?`,
        hint: "Subtract any term from the one after it.",
        answer: d,
        traps: trapsFor(d, [
          trap(-d, "Subtract the earlier term from the later one: second minus first. The sign says whether the terms go up or down.", 0),
          trap(a1 + d, "That is the second term. The common difference is what gets added to reach it from the first term.", 0),
          trap(a1, "That is the first term, not the gap between terms.", 0),
        ]),
        explanation: `subtract the first term from the second: ${less(a1 + d, a1)} = ${d} → check the next pair: ${less(a1 + 2 * d, a1 + d)} = ${d}, so each term ${d > 0 ? "goes up" : "goes down"} by ${Math.abs(d)} and d = ${d}`,
      };
    }),

  "geometric-sequences": (seeds) =>
    fillToCount("geometric-sequences", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 2) {
        // A ratio below 1: each term is half the one before.
        const start = pick([32, 48, 64, 80, 96, 128, 160, 192]);
        return {
          id: "",
          type: "numeric",
          prompt: `Sequence: ${start}, ${start / 2}, ${start / 4}, ${start / 8}, ... What is the common ratio? Give it as a fraction or a decimal.`,
          hint: "Divide any term by the one before it. A fraction like 1/2 is a fine answer.",
          answer: 0.5,
          traps: trapsFor(0.5, [
            trap(2, "Divide a term by the one before it: the later term over the earlier one. Each term here is smaller than the last, so the ratio is less than 1.", 0),
            trap(start / 2, "That is the second term. The ratio is what the first term is multiplied by to reach it.", 0),
            trap(start - start / 2, "That is the difference between two terms. A geometric sequence multiplies: divide a term by the one before it.", 0),
          ]),
          explanation: `divide the second term by the first: ${start / 2} ÷ ${start} = 1/2 → check the next pair: ${start / 4} ÷ ${start / 2} = 1/2, so each term is half the one before and r = 1/2 = 0.5`,
        };
      }
      if (kind === 3) {
        // A negative ratio: the signs take turns.
        const a1 = randInt(1, 5);
        const r = pick([-2, -3]);
        const n = r === -2 ? randInt(5, 8) : randInt(4, 6);
        const t = a1 * r ** (n - 1);
        return {
          id: "",
          type: "numeric",
          prompt: `Sequence: ${a1}, ${a1 * r}, ${a1 * r * r}, ${a1 * r ** 3}, ... What is the ${ordinal(n)} term?`,
          hint: `The ratio is ${r}, so the signs take turns. aₙ = a₁ × rⁿ⁻¹.`,
          answer: t,
          traps: trapsFor(t, [
            trap(-t, `The signs take turns: ${n - 1} multiplications by a negative leave the term ${t > 0 ? "positive" : "negative"}.`, 2),
            trap(a1 * r ** n, `From the 1st term to the ${ordinal(n)} is ${n - 1} multiplications, not ${n}.`, 1),
            trap(a1 * r * (n - 1), `Multiply by ${r} once per step, ${n - 1} times over, not by ${r} × ${n - 1}.`, 2),
          ]),
          explanation: `r = ${a1 * r} ÷ ${a1} = ${r} → the ${ordinal(n)} term is ${n - 1} multiplications from the first: a${sub(n)} = ${a1} × (${r})^${n - 1} → (${r})^${n - 1} = ${r ** (n - 1)}, since ${n - 1} is ${(n - 1) % 2 === 0 ? "even" : "odd"} → ${a1} × ${par(r ** (n - 1))} = ${t}`,
        };
      }
      if (kind === 4) {
        // Which term reaches this value?
        const a1 = randInt(1, 6);
        const r = randInt(2, 3);
        const n = r === 2 ? randInt(5, 10) : randInt(4, 7);
        const target = a1 * r ** (n - 1);
        return {
          id: "",
          type: "numeric",
          prompt: `A geometric sequence has a₁ = ${a1} and r = ${r}. Which term is ${usNum(target)}? Type its position n.`,
          hint: `Keep multiplying by ${r} and count, or solve ${a1} × ${r}ⁿ⁻¹ = ${usNum(target)}.`,
          answer: n,
          traps: trapsFor(n, [
            trap(n - 1, `That is the number of times ${r} was multiplied in. The position is one more, since the first term counts.`, 2),
            trap(target / a1, `${usNum(target / a1)} is ${r}ⁿ⁻¹, the growth. Count how many ${r}s make it.`, 1),
            trap(n + 1, "Count again: a₁ is the 1st term, a₁ × r the 2nd.", 2),
          ]),
          explanation: `divide out the first term: ${usNum(target)} ÷ ${a1} = ${usNum(target / a1)} → count the ${r}s: ${usNum(target / a1)} = ${r}^${n - 1} → n − 1 = ${n - 1}, so n = ${n}`,
        };
      }
      if (kind === 5) {
        // A bouncing ball.
        const [num, den] = pick([[3, 4], [1, 2], [2, 3]]);
        const bounces = num === 1 ? randInt(3, 5) : 3;
        const h = den ** bounces * randInt(1, 3);
        const height = (h * num ** bounces) / den ** bounces;
        return {
          id: "",
          type: "numeric",
          prompt: `A ball is dropped from ${h} feet. Each bounce reaches ${num}/${den} of the height before it. How high, in feet, does it go on bounce ${bounces}?`,
          hint: `Each bounce multiplies the height by ${num}/${den}. Bounce ${bounces} has been multiplied ${bounces} times.`,
          answer: height,
          traps: trapsFor(height, [
            trap((h * num ** (bounces - 1)) / den ** (bounces - 1), `That is bounce ${bounces - 1}. Bounce ${bounces} takes one more ${num}/${den}.`, 0),
            trap(Math.round((h * num * bounces) / den), `The height is multiplied by ${num}/${den} again each time: (${num}/${den})^${bounces}, not ${num}/${den} × ${bounces}.`, 1),
            trap(h - (bounces * h) / den, "Each bounce keeps a fraction of the last one; it does not lose the same amount each time.", 0),
          ]),
          explanation: `each bounce multiplies the height by ${num}/${den}, ${bounces} times in all: ${h} × (${num}/${den})^${bounces} → (${num}/${den})^${bounces} = ${num ** bounces}/${den ** bounces} → ${h} × ${num ** bounces}/${den ** bounces} = ${height} feet`,
        };
      }
      const a1 = randInt(1, 6);
      const r = randInt(2, 4);
      const shown = `${a1}, ${a1 * r}, ${a1 * r * r}`;
      if (kind === 0) {
        return {
          id: "",
          type: "numeric",
          prompt: `Sequence: ${shown}, ... What is the common ratio?`,
          hint: "Divide any term by the one before it.",
          answer: r,
          traps: trapsFor(r, [
            trap(a1 * r - a1, "That is the difference between terms. A geometric sequence multiplies: divide a term by the one before it.", 0),
            trap(a1, "That is the first term, not the ratio between terms.", 0),
            trap(a1 * r, "That is the second term. The ratio is what the first term is multiplied by to reach it.", 0),
          ]),
          explanation: `divide the second term by the first: ${a1 * r} ÷ ${a1} = ${r} → check the next pair: ${a1 * r * r} ÷ ${a1 * r} = ${r}, so r = ${r}`,
        };
      }
      // A term past the ones shown, so the answer is worked out, not read off.
      const n = r === 4 ? randInt(5, 6) : randInt(5, 7);
      return {
        id: "",
        type: "numeric",
        prompt: `What is the ${ordinal(n)} term of ${shown}, ${a1 * r ** 3}, ...?`,
        hint: "Keep multiplying by the ratio, or use aₙ = a₁ × rⁿ⁻¹.",
        answer: a1 * r ** (n - 1),
        traps: trapsFor(a1 * r ** (n - 1), [
          trap(a1 * r ** n, `aₙ = a₁ × rⁿ⁻¹: from the first term to the ${ordinal(n)} is ${n - 1} multiplications by ${r}, not ${n}.`, 1),
          trap(a1 * r ** (n - 2), `One multiplication short: the ${ordinal(n)} term is ${n - 1} steps from the first.`, 1),
          trap(a1 * r * (n - 1), `Multiply by ${r} once per step, ${n - 1} times over, not by ${r} × ${n - 1}.`, 2),
          trap(r ** (n - 1), `${r}^${n - 1} is the growth over ${n - 1} steps. The sequence starts at ${a1}, so multiply that by it.`, 3),
        ]),
        explanation: `r = ${a1 * r} ÷ ${a1} = ${r} → the ${ordinal(n)} term is ${n - 1} multiplications from the first: a${sub(n)} = ${a1} × ${r}^${n - 1} → ${r}^${n - 1} = ${r ** (n - 1)} → ${a1} × ${r ** (n - 1)} = ${a1 * r ** (n - 1)}`,
      };
    }),
};
