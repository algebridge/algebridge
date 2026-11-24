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

/** Algebra 1, unit functions: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "function-notation": (seeds) =>
    fillToCount("function-notation", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const a = randInt(1, 5);
      const b = randInt(-6, 8);
      const x = randInt(-4, 6);
      const lead = a === 1 ? "" : `${a}`;
      if (kind === 1) {
        const result = a * x * x + b;
        const work = [`g(${x}) = ${lead}(${x})²${plusTerm(b)}`, `square first: (${x})² = ${x * x}`];
        if (a !== 1) work.push(`multiply by ${a}: ${a} × ${x * x} = ${a * x * x}`);
        if (b !== 0) work.push(`${a * x * x}${plusTerm(b)} = ${result}`);
        return {
          id: "",
          type: "numeric",
          prompt: `If g(x) = ${quad(a, 0, b)}, find g(${x}).`,
          hint: `Put ${x} in for x, in brackets. Square first, then multiply.`,
          answer: result,
          traps: trapsFor(result, [
            trap((a * x) ** 2 + b, `Square x first, then multiply by ${a}: ${lead}(${x})² is ${a} times ${par(x)}², not (${a} × ${par(x)})².`, 1),
            trap(a * x + b, `x is squared in g(x): work out ${par(x)}² before multiplying by ${a}.`, 1),
            x < 0 ? trap(-(a * x * x) + b, `A negative number squared is positive: ${par(x)}² = ${x * x}.`, 1) : null,
            b !== 0 ? trap(a * x * x - b, "The constant keeps the sign it has in g(x).", work.length - 1) : null,
          ]),
          explanation: work.join(" → "),
        };
      }
      if (kind === 2) {
        // A whole quadratic, at a negative input.
        const p = randInt(1, 3);
        const q = randInt(1, 7);
        const r = randInt(-8, 9);
        const t = -randInt(1, 4);
        const result = p * t * t - q * t + r;
        return {
          id: "",
          type: "numeric",
          prompt: `If h(x) = ${quad(p, -q, r)}, find h(${t}).`,
          hint: `Put (${t}) in for every x. Square first, and watch the signs: −${q} times ${t} is positive.`,
          answer: result,
          traps: trapsFor(result, [
            trap(-p * t * t - q * t + r, `(${t})² is positive: a negative times a negative.`, 1),
            trap(p * t * t + q * t + r, `−${q}x at x = ${t} is −${q} × (${t}) = +${-q * t}.`, 2),
            trap((p * t) ** 2 - q * t + r, `Square ${t} first, then multiply by ${p}.`, 1),
          ]),
          explanation: [
            `h(${t}) = ${p === 1 ? "" : p}(${t})² − ${q}(${t})${plusTerm(r)}`,
            `square first: (${t})² = ${t * t}${p === 1 ? "" : `, and ${p} × ${t * t} = ${p * t * t}`}`,
            `a negative times a negative: −${q}(${t}) = +${-q * t}`,
            `${p * t * t} + ${-q * t}${plusTerm(r)} = ${result}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Two outputs added.
        const m = nonZero(-5, 5);
        const k = randInt(-9, 9);
        const u = randInt(-5, 6);
        let v = randInt(-5, 6);
        if (v === u) v += 1;
        const result = m * u + k + m * v + k;
        return {
          id: "",
          type: "numeric",
          prompt: `If f(x) = ${lin(m, k)}, find f(${u}) + f(${v}).`,
          hint: `Work out f(${u}) and f(${v}) one at a time, then add them.`,
          answer: result,
          traps: trapsFor(result, [
            trap(m * (u + v) + k, `Each output brings its own ${k}: the constant is added twice.`, 2),
            trap(m * u + k, `That is f(${u}) alone. Add f(${v}) to it.`, 2),
            trap(m * v + k, `That is f(${v}) alone. Add f(${u}) to it.`, 2),
          ]),
          explanation: `f(${u}) = ${evalLin(m, k, u)} → f(${v}) = ${evalLin(m, k, v)} → add them: ${m * u + k === 0 || m * v + k === 0 ? `the sum is ${result}` : `${m * u + k} + ${par(m * v + k)} = ${result}`}`,
        };
      }
      if (kind === 4) {
        // Working backward: which input gives this output?
        const m = nonZero(-6, 6);
        const k = randInt(-12, 12);
        const input = randInt(-6, 9);
        const out = m * input + k;
        return {
          id: "",
          type: "numeric",
          prompt: `If f(x) = ${lin(m, k)}, for what value of x is f(x) = ${out}?`,
          hint: `Set ${lin(m, k)} equal to ${out} and solve for x.`,
          answer: input,
          traps: trapsFor(input, [
            trap(m * out + k, `${out} is the output. Set f(x) equal to it and solve, rather than putting it in for x.`, 0),
            trap((out + k) / m, `${k === 0 ? "Divide by the slope" : `The ${Math.abs(k)} moves across with its sign changed`}.`, k === 0 ? 0 : 1),
            trap(-input, `Dividing by ${m} keeps track of signs: check yours.`, k === 0 ? 1 : 2),
          ]),
          explanation: [
            `set f(x) equal to the output: ${lin(m, k)} = ${out}`,
            k === 0 ? "" : `${k > 0 ? "subtract" : "add"} ${Math.abs(k)} on both sides: ${coef(m)} = ${out - k}`,
            `divide both sides by ${m}: x = ${input}`,
          ].filter(Boolean).join(" → "),
        };
      }
      if (kind === 5) {
        // A cost function, read and run backward.
        const price = randInt(12, 45);
        const fee = randInt(4, 15);
        const n = randInt(2, 9);
        const total = price * n + fee;
        return {
          id: "",
          type: "numeric",
          prompt: `Concert tickets cost $${price} each, plus a $${fee} fee for the whole order, so C(n) = ${price}n + ${fee}. For how many tickets is C(n) = ${total}?`,
          hint: `Set ${price}n + ${fee} equal to ${total} and solve for n.`,
          answer: n,
          traps: trapsFor(n, [
            trap(Math.round((total / price) * 100) / 100, `The $${fee} fee is paid once: take it off before dividing.`, 1),
            trap(price * total + fee, `${total} is C(n), the cost. Solve for n rather than putting ${total} in.`, 0),
            trap(total - fee, `That is the money spent on tickets. Divide by $${price} a ticket.`, 2),
          ]),
          explanation: `set the cost equal to ${total}: ${price}n + ${fee} = ${total} → subtract the ${fee} fee: ${price}n = ${total - fee} → divide by ${price}: n = ${n}`,
        };
      }
      const result = a * x + b;
      const work = [`f(${x}) = ${a === 1 ? "" : a}(${x})${plusTerm(b)}`];
      if (a !== 1) work.push(`multiply first: ${a} × ${par(x)} = ${a * x}`);
      if (b !== 0) work.push(`${a * x}${plusTerm(b)} = ${result}`);
      if (work.length < 2) work.push(`f(${x}) = ${result}`);
      const multStep = a === 1 ? 0 : 1;
      return {
        id: "",
        type: "numeric",
        prompt: `If f(x) = ${lin(a, b)}, find f(${x}).`,
        hint: `Put ${x} in for x.`,
        answer: result,
        traps: trapsFor(result, [
          trap(a + x + b, `${coef(a)} means ${a} times x, not ${a} plus x.`, multStep),
          trap(a * x, `Add the constant at the end: f(x) = ${lin(a, b)}, the ${b < 0 ? `− ${-b}` : `+ ${b}`} included.`, work.length - 1),
          b !== 0 ? trap(a * x - b, "The constant keeps the sign it has in f(x).", work.length - 1) : null,
          x < 0 ? trap(a * -x + b, `x = ${x} is negative: ${a} times ${x} is negative.`, multStep) : null,
        ]),
        explanation: work.join(" → "),
      };
    }),

  "domain-range": (seeds) =>
    fillToCount("domain-range", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        const excluded = nonZero(-20, 20);
        const answer = `All real numbers except ${excluded}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `What is the domain of f(x) = 1/(${shift("x", excluded)})?`,
          hint: "The denominator can never be zero. Set it equal to zero; that x-value is left out.",
          answer,
          choices: mcChoices(answer, [`All real numbers except ${-excluded}`, "All real numbers", `x > ${excluded}`, "x ≠ 0"]),
          traps: trapsFor(answer, [
            trap(`All real numbers except ${-excluded}`, `${shift("x", excluded)} = 0 has to be solved: the sign flips when ${Math.abs(excluded)} moves across.`, 1),
            trap("All real numbers", "One x-value makes the bottom of the fraction 0, and dividing by 0 is undefined, so that value is out.", 0),
            trap(`x > ${excluded}`, "Only the one value that makes the denominator 0 is left out, not everything below it.", 2),
            trap("x ≠ 0", `It is the whole denominator, ${shift("x", excluded)}, that must not be 0, not x alone.`, 0),
          ]),
          explanation: `the bottom of a fraction can never be 0, so set ${shift("x", excluded)} = 0 → solve: x = ${excluded} → leave out only that value: ${answer}`,
        };
      }
      if (kind === 1) {
        const boundary = randInt(1, 15);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `What is the domain of f(x) = √(x − ${boundary})?`,
          hint: "The expression under a square root must be ≥ 0.",
          answer: `x ≥ ${boundary}`,
          choices: mcChoices(`x ≥ ${boundary}`, [`x ≤ ${boundary}`, `x > ${boundary}`, "All real numbers"]),
          traps: trapsFor(`x ≥ ${boundary}`, [
            trap(`x ≤ ${boundary}`, `Under a square root the expression must be at least 0: x − ${boundary} ≥ 0 keeps the values on the big side of ${boundary}.`, 1),
            trap(`x > ${boundary}`, `x = ${boundary} makes the inside 0, and √0 = 0 is a fine number, so the boundary itself is included.`, 0),
            trap("All real numbers", "The square root of a negative number is not a real number, so x is limited.", 0),
          ]),
          explanation: `the inside of a square root must be at least 0: x − ${boundary} ≥ 0 → add ${boundary} to both sides: x ≥ ${boundary}`,
        };
      }
      if (kind === 2) {
        const a = randInt(2, 9);
        const b = randInt(2, 9) + a;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `What is the domain of f(x) = 1/((x − ${a})(x − ${b}))?`,
          hint: "Leave out every x-value that makes any factor of the denominator zero.",
          answer: `All real numbers except ${a} and ${b}`,
          choices: mcChoices(`All real numbers except ${a} and ${b}`, [`All real numbers except ${a}`, `All real numbers except ${b}`, "All real numbers"]),
          traps: trapsFor(`All real numbers except ${a} and ${b}`, [
            trap(`All real numbers except ${a}`, "Either factor can be 0, and each one gives a value to leave out. That is only one of them.", 1),
            trap(`All real numbers except ${b}`, "Either factor can be 0, and each one gives a value to leave out. That is only one of them.", 0),
            trap("All real numbers", "Each factor of the denominator can be 0, and dividing by 0 is undefined.", 0),
          ]),
          explanation: `x − ${a} = 0 gives x = ${a} → x − ${b} = 0 gives x = ${b} → leave both out: all real numbers except ${a} and ${b}`,
        };
      }
      if (kind === 3) {
        // The range of a line over a stretch of x.
        const m = nonZero(-4, 4);
        const b = randInt(-6, 6);
        const lo = randInt(-4, 1);
        const hi = lo + randInt(2, 6);
        const [y1, y2] = [m * lo + b, m * hi + b];
        const [ymin, ymax] = [Math.min(y1, y2), Math.max(y1, y2)];
        const answer = `${ymin} ≤ y ≤ ${ymax}`;
        const wrong = [`${lo} ≤ y ≤ ${hi}`, `${Math.min(m * lo, m * hi)} ≤ y ≤ ${Math.max(m * lo, m * hi)}`, `y ≥ ${ymin}`, `${ymin} < y < ${ymax}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `f(x) = ${lin(m, b)} for ${lo} ≤ x ≤ ${hi}. What is the range?`,
          hint: "Find the outputs at both ends of the domain. A line's outputs fill in everything between them.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "That is the domain, the inputs. The range is the outputs: put the ends of the domain into f.", 0),
            trap(wrong[1], `Put each end into the whole rule, the ${b < 0 ? `− ${-b}` : `+ ${b}`} included.`, 0),
            trap(wrong[2], `The domain stops at ${hi}, so the outputs stop too.`, 2),
            trap(wrong[3], "The domain includes its ends (≤), so the range includes the outputs at the ends.", 2),
          ]),
          explanation: `f(${lo}) = ${evalLin(m, b, lo)} → f(${hi}) = ${evalLin(m, b, hi)} → a line fills in every output between them, ends included: ${answer}`,
        };
      }
      if (kind === 4) {
        // A small domain, squared: the range has fewer values.
        const c = randInt(-5, 8);
        const xs = [-2, -1, 0, 1, 2];
        const set = (vals: number[]) => `{${Array.from(new Set(vals)).sort((p, q) => p - q).join(", ")}}`;
        const answer = set(xs.map((x) => x * x - c));
        const wrong = [set(xs.map((x) => x - c)), set(xs.map((x) => (x < 0 ? -(x * x) : x * x) - c)), set(xs), set(xs.map((x) => 2 * x - c))];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `f(x) = ${quad(1, 0, -c)} has the domain {-2, -1, 0, 1, 2}. What is its range?`,
          hint: "Put each x into f and list the outputs. Each output only needs listing once.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "x is squared in f(x): square each input before subtracting.", 0),
            trap(wrong[1], "A negative number squared is positive: (−2)² = 4.", 0),
            trap(wrong[2], "That is the domain, the inputs. The range is the outputs.", 3),
            trap(wrong[3], "x² means x times x, not 2 times x.", 0),
          ]),
          explanation: `f(2) = f(-2) = 4${plusTerm(-c)} = ${4 - c} → f(1) = f(-1) = 1${plusTerm(-c)} = ${1 - c} → f(0) = ${-c} → list each output once: the range is ${answer}`,
        };
      }
      // A model that only makes sense for part of its inputs.
      const r = pick([4, 5, 8, 10, 16, 20, 25]);
      const hours = 100 / r;
      return {
        id: "",
        type: "numeric",
        prompt: `A phone's battery starts at 100% and drops ${r}% each hour, so B(t) = 100 − ${r}t. The model makes sense until the battery is empty. What is the greatest t in its domain, in hours?${Number.isInteger(hours) ? "" : " Write it as a decimal."}`,
        hint: "The battery is empty when B(t) = 0. Solve 100 − rt = 0 for t.",
        answer: hours,
        traps: trapsFor(hours, [
          trap(100 - r, "That is B(1), the battery after one hour. Find the t that makes B(t) = 0.", 0),
          trap(r, `That is how much it drops each hour. Divide 100 by ${r} to find when it runs out.`, 2),
          trap(100, "That is the starting charge. The domain is the time t, which runs until the charge hits 0.", 2),
        ]),
        explanation: `the battery is empty when B(t) = 0: 100 − ${r}t = 0 → add ${r}t to both sides: ${r}t = 100 → divide by ${r}: t = ${fmtNum(hours)} hours, so the domain is 0 ≤ t ≤ ${fmtNum(hours)}`,
      };
    }),

  "function-graphs": (seeds) =>
    fillToCount("function-graphs", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 4;
      if (kind === 1) {
        // The average rate of change of a quadratic, from its rule.
        const p = randInt(-6, 6);
        const q = randInt(-8, 8);
        const a = randInt(-3, 3);
        const b = a + randInt(1, 4);
        const f = (x: number) => x * x + p * x + q;
        const rate = (f(b) - f(a)) / (b - a);
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = ${quad(1, p, q)}. What is the average rate of change of f from x = ${a} to x = ${b}?`,
          hint: "Find f at both ends, then divide the change in f by the change in x.",
          answer: rate,
          traps: trapsFor(rate, [
            trap(f(b) - f(a), `That is the change in f. Divide it by the change in x, ${b - a}.`, 2),
            trap(Math.round((f(b) / b) * 100) / 100, "Use both ends: (f(b) − f(a)) ÷ (b − a).", 2),
            trap(2 * a + p, "That is the steepness at one point. The average rate of change uses both ends.", 2),
          ]),
          explanation: `f(${b}) = (${b})²${plusTerm(p * b)}${plusTerm(q)} = ${f(b)} → f(${a}) = (${a})²${plusTerm(p * a)}${plusTerm(q)} = ${f(a)} → change in f over change in x: (${f(b)} − ${par(f(a))}) ÷ (${b} − ${par(a)}) = ${f(b) - f(a)} ÷ ${b - a} = ${rate}`,
        };
      }
      if (kind === 2) {
        // A thrown ball: average speed over a stretch of time.
        const v = 16 * randInt(3, 6);
        const h0 = randInt(0, 6);
        const a = randInt(0, 2);
        const b = a + randInt(1, 2);
        const h = (t: number) => -16 * t * t + v * t + h0;
        const rate = (h(b) - h(a)) / (b - a);
        return {
          id: "",
          type: "numeric",
          prompt: `A ball's height is h(t) = -16t² + ${v}t${plusTerm(h0)} feet after t seconds. What is its average rate of change from t = ${a} to t = ${b}, in feet per second?`,
          hint: "Find the height at both times, then divide the change in height by the change in time.",
          answer: rate,
          traps: trapsFor(rate, [
            trap(h(b) - h(a), `That is the change in height. Divide by the change in time, ${b - a} seconds.`, 2),
            trap(h(b), `That is the height at t = ${b}. A rate of change compares two heights.`, 2),
            trap(Math.round(((h(b) + h(a)) / (b - a)) * 100) / 100, "Subtract the heights: the change, not the total.", 2),
          ]),
          explanation: `h(${b}) = -16(${b})² + ${v}(${b})${plusTerm(h0)} = ${h(b)} → h(${a}) = -16(${a})² + ${v}(${a})${plusTerm(h0)} = ${h(a)} → change in height over change in time: (${h(b)} − ${h(a)}) ÷ (${b} − ${a}) = ${rate} feet per second`,
        };
      }
      if (kind === 3) {
        // Which function changes faster over the same stretch?
        const a = randInt(0, 3);
        const b = a + randInt(1, 3);
        const m = randInt(2, 8);
        const c = randInt(-5, 5);
        const gRate = a + b;
        const answer = m > gRate ? "f" : m < gRate ? "g" : "They are equal";
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which function has the greater average rate of change from x = ${a} to x = ${b}: f(x) = ${lin(m, c)} or g(x) = x²?`,
          hint: "Work out each one: (value at the end − value at the start) ÷ (change in x).",
          answer,
          choices: mcChoices(answer, ["f", "g", "They are equal"]),
          traps: trapsFor(answer, [
            trap("f", `f is a line, so its rate is its slope, ${m}. Now work out g's: (${b * b} − ${a * a}) ÷ ${b - a}.`, 1),
            trap("g", `g's rate over this stretch is (${b * b} − ${a * a}) ÷ ${b - a}. Compare it with f's slope, ${m}.`, 1),
            trap("They are equal", "Work out both rates and compare the numbers.", 2),
          ]),
          explanation: `f is a line, so its rate is its slope: ${m} → g: (${b * b} − ${a * a}) ÷ (${b} − ${a}) = ${b * b - a * a} ÷ ${b - a} = ${gRate} → compare ${m} and ${gRate}: ${answer === "They are equal" ? "they are equal" : `${answer} is greater`}`,
        };
      }
      const x1 = randInt(-2, 3);
      const dx = randInt(2, 6);
      const x2 = x1 + dx;
      const y1 = randInt(-3, 6);
      const dy = nonZero(-6, 8);
      const y2 = y1 + dy;
      const rate = frac(dy, dx);
      // Wrong answers from real slips: flipped, forgot to subtract, forgot to divide.
      const slips = [frac(dx, dy), x2 !== 0 ? frac(y2, x2) : frac(dy + 1, dx), `${dy}`, `${y2}`, frac(dy + 2, dx), `${y1 + y2}`];
      const offY = "The change in y is off. Subtract the y-values carefully, keeping the same order as the x-values.";
      const slipWhys = [
        "That is run over rise. A rate of change is the change in y over the change in x.",
        x2 !== 0 ? `Subtract first: (${y2} − ${par(y1)}) over (${x2} − ${par(x1)}), not ${y2} over ${x2}.` : offY,
        "That is the change in y. Divide it by the change in x.",
        "That is a y-value, not a change. Subtract the two y-values, then divide by the change in x.",
        offY,
        "Adding the y-values is not a change. Subtract them, then divide by the change in x.",
      ];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `The graph of a function passes through (${x1}, ${y1}) and (${x2}, ${y2}). What is its average rate of change from x = ${x1} to x = ${x2}?`,
        hint: "Change in y divided by change in x.",
        answer: rate,
        choices: mcChoices(rate, slips),
        traps: trapsFor(rate, slips.map((w, k) => trap(w, slipWhys[k], [2, 0, 2, 0, 0, 0][k]))),
        explanation: `change in y: ${less(y2, y1)} = ${dy} → change in x: ${less(x2, x1)} = ${dx} →change in y over change in x: ${dy}/${dx}${`${dy}/${dx}` === rate ? "" : ` = ${rate}`}`,
      };
    }),
};
