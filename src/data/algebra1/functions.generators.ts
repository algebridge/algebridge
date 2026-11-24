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
import { promptTable } from "@/lib/prompt-table";

/** Real rules of the form F(v) = p·v + c, each with what the numbers are about. */
const FN_STORIES = [
  { f: "C", v: "n", unit: "ticket", p: [12, 45], c: [4, 15], n: [2, 9], intro: (p: number, c: number) => `Concert tickets cost $${p} each, plus a $${c} fee for the whole order`, evalQ: (n: number) => `Find C(${n}): the cost, in dollars, of ${n} tickets.`, invQ: (t: number) => `For how many tickets is C(n) = ${t}, a total of $${t}?` },
  { f: "C", v: "m", unit: "mile", p: [2, 4], c: [3, 6], n: [3, 15], intro: (p: number, c: number) => `A taxi charges a $${c} pickup fee plus $${p} per mile`, evalQ: (n: number) => `Find C(${n}): the cost, in dollars, of a ${n} mile ride.`, invQ: (t: number) => `For how many miles is C(m) = ${t}, a ride costing $${t}?` },
  { f: "H", v: "w", unit: "week", p: [2, 5], c: [5, 20], n: [2, 10], intro: (p: number, c: number) => `A sunflower is ${c} cm tall today and grows ${p} cm each week`, evalQ: (n: number) => `Find H(${n}): its height, in cm, after ${n} weeks.`, invQ: (t: number) => `For how many weeks is H(w) = ${t}, a height of ${t} cm?` },
  { f: "S", v: "w", unit: "week", p: [5, 15], c: [10, 60], n: [3, 12], intro: (p: number, c: number) => `A savings jar holds $${c} and gets $${p} more each week`, evalQ: (n: number) => `Find S(${n}): the dollars in the jar after ${n} weeks.`, invQ: (t: number) => `For how many weeks is S(w) = ${t}, a jar holding $${t}?` },
  { f: "P", v: "m", unit: "month", p: [15, 45], c: [10, 40], n: [2, 12], intro: (p: number, c: number) => `A phone plan costs $${p} a month plus a $${c} activation fee`, evalQ: (n: number) => `Find P(${n}): the total cost, in dollars, for ${n} months.`, invQ: (t: number) => `For how many months is P(m) = ${t}, a total of $${t}?` },
];

/** Algebra 1, unit functions: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "function-notation": (seeds) =>
    fillToCount("function-notation", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 10;
      const quadH = kind === 1 && Math.floor(i / 10) % 2 === 1;
      const a = randInt(1, 5);
      const b = randInt(-6, 8);
      const x = randInt(-4, 6);
      const lead = a === 1 ? "" : `${a}`;
      if (kind === 1 && !quadH) {
        const result = a * x * x + b;
        const work = [`g(${x}) = ${lead}(${x})²${plusTerm(b)}`, `square first: (${x})² = ${x * x}`];
        if (a !== 1) work.push(`multiply by ${a}: ${a} × ${x * x} = ${a * x * x}`);
        if (b !== 0) work.push(`${a * x * x}${plusTerm(b)} = ${result}`);
        return {
          id: "",
          type: "numeric",
          prompt: `g(x) = ${quad(a, 0, b)} gives an output for every input x. Find the output when the input is ${x}, written g(${x}).`,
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
      if (quadH) {
        // A whole quadratic, at a negative input.
        const p = randInt(1, 3);
        const q = randInt(1, 7);
        const r = randInt(-8, 9);
        const t = -randInt(1, 4);
        const result = p * t * t - q * t + r;
        return {
          id: "",
          type: "numeric",
          prompt: `h(x) = ${quad(p, -q, r)} gives an output for every input x. Find the output when the input is ${t}, written h(${t}).`,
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
      if (kind === 2) {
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
          prompt: `f(x) = ${lin(m, k)} gives an output for every input x. Find f(${u}) + f(${v}), the sum of two outputs.`,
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
      if (kind === 3) {
        // Working backward: which input gives this output?
        const m = nonZero(-6, 6);
        const k = randInt(-12, 12);
        const input = randInt(-6, 9);
        const out = m * input + k;
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = ${lin(m, k)} gives an output for every input x. For what value of x is f(x) = ${out}?`,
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
      if (kind >= 4) {
        // A rule from a real situation, run forward or backward.
        const ctx = pick(FN_STORIES);
        const price = randInt(ctx.p[0], ctx.p[1]);
        const fixed = randInt(ctx.c[0], ctx.c[1]);
        const n = randInt(ctx.n[0], ctx.n[1]);
        const total = price * n + fixed;
        const F = ctx.f;
        const v = ctx.v;
        const rule = `${ctx.intro(price, fixed)}, so ${F}(${v}) = ${price}${v} + ${fixed}.`;
        if (kind === 5 || kind === 7 || kind === 9) {
          return {
            id: "",
            type: "numeric",
            prompt: `${rule} ${ctx.evalQ(n)}`,
            hint: `Put ${n} in for ${v}: ${price}(${n}) + ${fixed}. Multiply first, then add.`,
            answer: total,
            traps: trapsFor(total, [
              trap(price * n, `The ${fixed} is part of the rule too. Add it after multiplying.`, 2),
              trap((price + fixed) * n, `The ${fixed} is added once, not once for every ${ctx.unit}.`, 1),
              trap(price + n + fixed, `${price}${v} means ${price} times ${v}, not ${price} plus ${v}.`, 1),
            ]),
            explanation: `put ${n} in for ${v}: ${F}(${n}) = ${price}(${n}) + ${fixed} → multiply: ${price} × ${n} = ${price * n} → add ${fixed}: ${price * n} + ${fixed} = ${total}`,
          };
        }
        return {
          id: "",
          type: "numeric",
          prompt: `${rule} ${ctx.invQ(total)}`,
          hint: `Set ${price}${v} + ${fixed} equal to ${total} and solve for ${v}.`,
          answer: n,
          traps: trapsFor(n, [
            trap(Math.round((total / price) * 100) / 100, `The ${fixed} is only in the rule once: take it off before dividing.`, 1),
            trap(price * total + fixed, `${total} is the output ${F}(${v}). Solve for ${v} rather than putting ${total} in.`, 0),
            trap(total - fixed, `That is the amount from the ${price}-per-${ctx.unit} part. Divide it by ${price}.`, 2),
          ]),
          explanation: `set the rule equal to ${total}: ${price}${v} + ${fixed} = ${total} → subtract ${fixed}: ${price}${v} = ${total - fixed} → divide by ${price}: ${v} = ${n}`,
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
        prompt: `f(x) = ${lin(a, b)} gives an output for every input x. Find the output when the input is ${x}, written f(${x}).`,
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
      const kind = i % 10;
      const dk = kind <= 1 ? (Math.floor(i / 10) * 2 + kind) % 3 : -1;
      if (kind <= 1 && dk === 0) {
        const excluded = nonZero(-20, 20);
        const answer = `All real numbers except ${excluded}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `The domain is the set of inputs x a function allows. What is the domain of f(x) = 1/(${shift("x", excluded)})?`,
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
      if (kind <= 1 && dk === 1) {
        const boundary = randInt(1, 15);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `The domain is the set of inputs x a function allows. What is the domain of f(x) = √(x − ${boundary})?`,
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
      if (kind <= 1 && dk === 2) {
        const a = randInt(2, 9);
        const b = randInt(2, 9) + a;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `The domain is the set of inputs x a function allows. What is the domain of f(x) = 1/((x − ${a})(x − ${b}))?`,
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
      if (kind === 2) {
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
          prompt: `f(x) = ${lin(m, b)} for ${lo} ≤ x ≤ ${hi}. The range is the set of outputs f(x) gives. What is the range?`,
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
      if (kind === 3) {
        // A small domain, squared: the range has fewer values.
        const c = randInt(-5, 8);
        const xs = [-2, -1, 0, 1, 2];
        const set = (vals: number[]) => `{${Array.from(new Set(vals)).sort((p, q) => p - q).join(", ")}}`;
        const answer = set(xs.map((x) => x * x - c));
        const wrong = [set(xs.map((x) => x - c)), set(xs.map((x) => (x < 0 ? -(x * x) : x * x) - c)), set(xs), set(xs.map((x) => 2 * x - c))];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `f(x) = ${quad(1, 0, -c)} only takes the inputs -2, -1, 0, 1 and 2, its domain. What is its range, the set of outputs?`,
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
      if (kind === 5 || kind === 7) {
        // The range of a real quantity over the times the model covers.
        const down = kind === 5;
        const T = pick([4, 5, 6, 8, 10]);
        const rate = down ? randInt(2, 5) : randInt(3, 8);
        const start = down ? rate * T : randInt(5, 20);
        const end = down ? 0 : start + rate * T;
        const lo = down ? 0 : start;
        const hi = down ? start : end;
        const setup = down ? `A candle is ${start} cm tall and burns down ${rate} cm each hour, so H(t) = ${start} − ${rate}t for 0 ≤ t ≤ ${T}.` : `A tank holds ${start} gallons and a hose adds ${rate} gallons each minute, so G(t) = ${start} + ${rate}t for 0 ≤ t ≤ ${T}.`;
        const ask = down ? "What are the possible heights, in cm? That set of outputs is the range." : "What are the possible amounts of water, in gallons? That set of outputs is the range.";
        const answer = `${lo} ≤ y ≤ ${hi}`;
        const wrong = [`0 ≤ y ≤ ${T}`, `${lo} < y < ${hi}`, `y ≥ ${lo}`, `${down ? start : lo} ≤ y ≤ ${down ? start + rate * T : T}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${setup} ${ask}`,
          hint: "Find the output at t = 0 and at the last time. The outputs fill in everything between them.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `0 to ${T} is the domain, the times. The range is the outputs: put the ends of the domain into the rule.`, 0),
            trap(wrong[1], "The ends of the time interval are included, so the outputs at the ends count too (≤).", 2),
            trap(wrong[2], `The model stops at t = ${T}, so the outputs stop too.`, 2),
            trap(wrong[3], "Put both ends of the time interval into the rule. The smaller output goes on the left.", 1),
          ]),
          explanation: `at t = 0: ${down ? `${start} − ${rate}(0) = ${start}` : `${start} + ${rate}(0) = ${start}`} → at t = ${T}: ${down ? `${start} − ${rate}(${T}) = ${end}` : `${start} + ${rate}(${T}) = ${end}`} → the outputs fill in everything between them, smallest first: ${answer}`,
        };
      }
      if (kind === 6 || kind === 9) {
        // A sensible domain: whole tickets up to the seats in the room.
        const bus = kind === 9;
        const seats = bus ? pick([24, 30, 40, 48, 56]) : pick([80, 120, 150, 200, 250, 300]);
        const price = pick([6, 8, 9, 12, 15]);
        const noun = bus ? "riders" : "tickets";
        const answer = `0 ≤ n ≤ ${seats}`;
        const wrong = [`0 ≤ n ≤ ${seats * price}`, "n ≥ 0", `${price} ≤ n ≤ ${seats}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: bus
            ? `A bus ride costs $${price}, so the fares collected are F(n) = ${price}n. The bus has ${seats} seats. What is a sensible domain for n, the riders on one trip? (The domain is the set of inputs that make sense.)`
            : `Tickets cost $${price} each, so the money taken in is M(n) = ${price}n. A theater has ${seats} seats. What is a sensible domain for n, the tickets sold? (The domain is the set of inputs that make sense.)`,
          hint: `Ask how few and how many ${noun} there can be. The seats set the top.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `${seats * price} is the most money, in dollars. n counts ${noun}, and there are only ${seats} seats.`, 0),
            trap(wrong[1], `There cannot be more ${noun} than seats, so n stops at ${seats}.`, 0),
            trap(wrong[2], `There can be 0 ${noun}, so the domain starts at 0, not at ${price}.`, 0),
          ]),
          explanation: `n counts ${noun}, so it cannot be negative: the smallest is 0 → there are ${seats} seats, so the most is ${seats} → the sensible domain is ${answer}`,
        };
      }
      // A model that only makes sense for part of its inputs.
      const r = pick([4, 5, 8, 10, 16, 20, 25]);
      const hours = 100 / r;
      return {
        id: "",
        type: "numeric",
        prompt: `A phone's battery starts at 100% and drops ${r}% each hour, so B(t) = 100 − ${r}t. The model works until the battery is empty. How many hours is that, the end of its domain?${Number.isInteger(hours) ? "" : " Write it as a decimal."}`,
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
      const kind = i % 6;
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
          prompt: `f(x) = ${quad(1, p, q)}. The average rate of change from x = ${a} to x = ${b} is the change in f divided by the change in x. What is it?`,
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
          prompt: `A ball's height is h(t) = -16t² + ${v}t${plusTerm(h0)} feet after t seconds. What is its average rate of change from t = ${a} to t = ${b}, in feet per second? (Change in height divided by change in time.)`,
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
          prompt: `Average rate of change is the change in output divided by the change in input. From x = ${a} to x = ${b}, which is greater: f(x) = ${lin(m, c)} or g(x) = x²?`,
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
      // Two or three measurements in a real situation, shown as a table.
      const SCENES = [
        { r: [2, 5], x: "Time (hours)", y: "Distance walked (miles)", unit: "miles per hour", yw: "distance", xw: "time", two: "A hiker writes down how far she has walked.", three: "A hiker writes down how far she has walked, three times.", up: true },
        { r: [3, 6], x: "Time (minutes)", y: "Water in tank (gallons)", unit: "gallons per minute", yw: "water", xw: "time", two: "A water tank is measured twice.", three: "A water tank is measured three times.", up: false },
        { r: [3, 12], x: "Week", y: "Savings ($)", unit: "dollars per week", yw: "savings", xw: "time", two: "Mia checks her savings account twice.", three: "Mia checks her savings account three times.", up: true },
        { r: [1, 5], x: "Hour", y: "Temperature (°F)", unit: "degrees per hour", yw: "temperature", xw: "time", two: "The outside temperature is measured twice.", three: "The outside temperature is measured three times.", up: false },
        { r: [1, 4], x: "Week", y: "Plant height (cm)", unit: "cm per week", yw: "height", xw: "time", two: "A plant's height is measured twice.", three: "A plant's height is measured three times.", up: true },
      ];
      const sc = pick(SCENES);
      if (kind === 4) {
        // Three measurements: the rate from the first to the last, not between neighbours.
        const x1 = randInt(0, 2);
        const x2 = x1 + randInt(1, 3);
        const x3 = x2 + randInt(1, 3);
        const r = randInt(sc.r[0], sc.r[1]) * (sc.up || randInt(0, 1) ? 1 : -1);
        const dy = r * (x3 - x1);
        const y1 = randInt(2, 12) + Math.max(0, -dy);
        const y3 = y1 + dy;
        let y2 = y1 + r * (x2 - x1) + randInt(1, 3) * (randInt(0, 1) ? 1 : -1);
        if (y2 < 0) y2 = y1 + r * (x2 - x1) + 1;
        const rate = frac(dy, x3 - x1);
        const r12 = frac(y2 - y1, x2 - x1);
        const r23 = frac(y3 - y2, x3 - x2);
        const slips = [r12, r23, `${dy}`, frac(dy, x3)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${sc.three} ${promptTable([{ label: sc.x, cells: [x1, x2, x3] }, { label: sc.y, cells: [y1, y2, y3] }])} What is the average rate of change from the first point (${x1}, ${y1}) to the last (${x3}, ${y3}), in ${sc.unit}?`,
          hint: `Use only the first and last columns: the change in ${sc.yw} divided by the change in ${sc.xw}.`,
          answer: rate,
          choices: mcChoices(rate, slips),
          traps: trapsFor(rate, [
            trap(r12, "That is the rate between the first two entries only. Use the first and the last.", 2),
            trap(r23, "That is the rate between the last two entries only. Use the first and the last.", 2),
            trap(`${dy}`, `That is the change in ${sc.yw}. Divide it by the change in ${sc.xw}, ${x3 - x1}.`, 2),
            trap(frac(dy, x3), `Subtract the ${sc.xw} values too: ${x3} − ${par(x1)} = ${x3 - x1}.`, 2),
          ]),
          explanation: `change in ${sc.yw}: ${less(y3, y1)} = ${dy} → change in ${sc.xw}: ${less(x3, x1)} = ${x3 - x1} → change in ${sc.yw} over change in ${sc.xw}: ${dy}/${x3 - x1}${`${dy}/${x3 - x1}` === rate ? "" : ` = ${rate}`} ${sc.unit}`,
        };
      }
      const x1 = randInt(1, 3);
      const dx = randInt(2, 6);
      const x2 = x1 + dx;
      const r = randInt(sc.r[0], sc.r[1]) * (sc.up || randInt(0, 1) ? 1 : -1);
      const dy = r * dx;
      const y1 = randInt(2, 12) + Math.max(0, -dy);
      const y2 = y1 + dy;
      const rate = frac(dy, dx);
      // Wrong answers from real slips: flipped, forgot to subtract, forgot to divide.
      const slips = [frac(dx, dy), frac(y2, x2), `${dy}`, `${y2}`, frac(dy + 2, dx), `${y1 + y2}`];
      const offY = `The change in ${sc.yw} is off. Subtract the ${sc.yw} values carefully, keeping the same order as the ${sc.xw} values.`;
      const slipWhys = [
        `That is the change in ${sc.xw} over the change in ${sc.yw}, upside down. A rate is the change in ${sc.yw} over the change in ${sc.xw}.`,
        `Subtract first: (${y2} − ${par(y1)}) over (${x2} − ${par(x1)}), not ${y2} over ${x2}.`,
        `That is the change in ${sc.yw}. Divide it by the change in ${sc.xw}.`,
        `That is one ${sc.yw} value, not a change. Subtract the two values, then divide by the change in ${sc.xw}.`,
        offY,
        `Adding the ${sc.yw} values is not a change. Subtract them, then divide by the change in ${sc.xw}.`,
      ];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `${sc.two} ${promptTable([{ label: sc.x, cells: [x1, x2] }, { label: sc.y, cells: [y1, y2] }])} What is the average rate of change between (${x1}, ${y1}) and (${x2}, ${y2}), in ${sc.unit}? (Change in ${sc.yw} ÷ change in ${sc.xw}.)`,
        hint: `Subtract the two ${sc.yw} values, subtract the two ${sc.xw} values, then divide.`,
        answer: rate,
        choices: mcChoices(rate, slips),
        traps: trapsFor(rate, slips.map((w, k) => trap(w, slipWhys[k], [2, 0, 2, 0, 0, 0][k]))),
        explanation: `change in ${sc.yw}: ${less(y2, y1)} = ${dy} → change in ${sc.xw}: ${less(x2, x1)} = ${dx} → change in ${sc.yw} over change in ${sc.xw}: ${dy}/${dx}${`${dy}/${dx}` === rate ? "" : ` = ${rate}`} ${sc.unit}`,
      };
    }),
};
