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

/** Algebra 1, unit exponents-radicals: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "exponent-rules": (seeds) =>
    fillToCount("exponent-rules", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 1) {
        // A power of a product, then a product of powers.
        const c = pick([2, 3]);
        const e = randInt(2, 4);
        const p = randInt(2, 3);
        const f = randInt(1, 5);
        const answer = mono(c ** p, e * p + f);
        const wrong = [mono(c, e * p + f), mono(c ** p, e + p + f), mono(c ** p, e * p * f), mono(c * p, e * p + f)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Simplify: (${c}x^${e})^${p} · x^${f}`,
          hint: `Raise everything in the bracket to the power ${p}: the ${c} and the x^${e}. Then multiply by x^${f}: same base, add exponents.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `The power ${p} applies to the ${c} too: ${c}^${p} = ${c ** p}.`, 0),
            trap(wrong[1], `A power of a power multiplies: (x^${e})^${p} = x^${e * p}, not x^${e + p}.`, 1),
            trap(wrong[2], `Multiplying x^${e * p} by x^${f} adds the exponents.`, 2),
            trap(wrong[3], `${c}^${p} means ${c} multiplied by itself ${p} times, not ${c} × ${p}.`, 0),
          ]),
          explanation: `the power ${p} applies to the ${c} too: ${c}^${p} = ${c ** p} → a power of a power multiplies: (x^${e})^${p} = x^${e * p} → same base, multiplying adds: ${c ** p}x^${e * p} · x^${f} = ${answer}`,
        };
      }
      if (kind === 2) {
        // A power of a monomial, divided by another.
        const c = pick([2, 3]);
        const p = randInt(2, 3);
        const a = randInt(1, 3);
        const b = randInt(1, a * p - 1);
        const d = pick([c, c ** 2].filter((v) => v <= c ** p && (c ** p) % v === 0));
        const k = c ** p / d;
        const answer = mono(k, a * p - b, p - 1);
        const wrong = [mono(c ** p, a * p - b, p - 1), mono(k, a + p - b >= 1 ? a + p - b : a * p + b, p - 1), mono(k, a * p - b, p), mono(k, a * p + b, p + 1)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Simplify: (${mono(c, a, 1)})^${p} ÷ (${mono(d, b, 1)})`,
          hint: `Raise the bracket to the power ${p} first, then divide: numbers divide, and the exponents of each letter subtract.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `Divide the numbers too: ${c ** p} ÷ ${d}.`, 1),
            trap(wrong[1], `A power of a power multiplies: (x^${a})^${p} = x^${a * p}.`, 0),
            trap(wrong[2], `The y in the bottom divides one y away: y^${p} ÷ y = y^${p - 1}.`, 2),
            trap(wrong[3], "Dividing powers subtracts the exponents; adding them is for multiplying.", 2),
          ]),
          explanation: `raise everything in the bracket to the power ${p}: (${mono(c, a, 1)})^${p} = ${mono(c ** p, a * p, p)} → divide the numbers: ${c ** p} ÷ ${d} = ${k} → subtract the exponents: ${mono(1, a * p)} ÷ ${mono(1, b)} = ${mono(1, a * p - b)} and ${mono(1, 0, p)} ÷ y = ${mono(1, 0, p - 1)} → ${answer}`,
        };
      }
      if (kind === 3) {
        // Product and quotient of numeric powers, then the value.
        const base = pick([2, 2, 3, 5]);
        const e1 = randInt(3, 8);
        const e2 = randInt(2, 6);
        const most = Math.min(base === 2 ? 6 : base === 3 ? 4 : 3, e1 + e2 - 1);
        const top = randInt(1, most);
        const e3 = e1 + e2 - top;
        return {
          id: "",
          type: "numeric",
          prompt: `Simplify (${base}^${e1} × ${base}^${e2}) ÷ ${base}^${e3}, then write the answer as a number.`,
          hint: "Multiplying adds exponents and dividing subtracts them. Then work out the power that is left.",
          answer: base ** top,
          traps: trapsFor(base ** top, [
            trap(top, `${top} is the exponent left over. Now work out ${base}^${top}.`, 2),
            trap(base ** (e1 * e2 - e3), "Multiplying powers with the same base adds the exponents; it does not multiply them.", 0),
            trap(base * top, `${base}^${top} means ${base} multiplied by itself ${top} times, not ${base} × ${top}.`, 2),
          ]),
          explanation: `multiplying adds the exponents: ${base}^${e1} × ${base}^${e2} = ${base}^${e1 + e2} → dividing subtracts them: ${base}^${e1 + e2} ÷ ${base}^${e3} = ${base}^${top} → ${base}^${top} = ${base ** top}`,
        };
      }
      if (kind === 4) {
        // A power of a power over another power: the exponent left.
        const a = randInt(2, 5);
        const b = randInt(2, 4);
        const c = randInt(1, a * b - 1);
        return {
          id: "",
          type: "numeric",
          prompt: `(x^${a})^${b} ÷ x^${c} = x^n. What is n?`,
          hint: "A power of a power multiplies the exponents. Dividing then subtracts.",
          answer: a * b - c,
          traps: trapsFor(a * b - c, [
            trap(a + b - c, `A power of a power multiplies: (x^${a})^${b} = x^${a * b}.`, 0),
            trap(a * b + c, "Dividing powers subtracts the exponents.", 1),
            trap(a * b, `That is (x^${a})^${b}. Now divide by x^${c}.`, 1),
          ]),
          explanation: `a power of a power multiplies the exponents: (x^${a})^${b} = x^${a * b} → dividing subtracts them: x^${a * b} ÷ x^${c} = x^${a * b - c} → n = ${a * b - c}`,
        };
      }
      if (kind === 5) {
        // Zero exponents, read carefully: what is inside the power?
        const k = randInt(2, 12);
        return {
          id: "",
          type: "numeric",
          prompt: `Simplify ${k}x^0 + (${k}x)^0, for any x other than 0.`,
          hint: `In ${k}x^0 only the x has the 0 power. In (${k}x)^0 the whole bracket does.`,
          answer: k + 1,
          traps: trapsFor(k + 1, [
            trap(2, `In ${k}x^0 only the x is raised to 0, so the ${k} stays: ${k} × 1.`, 0),
            trap(2 * k, `(${k}x)^0 has the whole bracket to the 0 power, so it is 1.`, 1),
            trap(0, "Any nonzero number to the 0 power is 1, not 0.", 1),
            trap(k, `(${k}x)^0 is 1, and it still gets added on.`, 2),
          ]),
          explanation: `only the x has the 0 power: ${k}x^0 = ${k} × 1 = ${k} → the whole bracket has the 0 power: (${k}x)^0 = 1 → ${k} + 1 = ${k + 1}`,
        };
      }
      if (i % 12 === 6) {
        const exp = randInt(2, 5);
        let outer = randInt(2, 4);
        if (exp === 2 && outer === 2) outer = 3;
        const solid = i % 24 === 18; // the honest real use: a square's area or a cube's volume
        if (solid) outer = pick([2, 3]);
        if (exp === 2 && outer === 2) outer = 3;
        const area = outer === 2;
        return {
          id: "",
          type: "multiple-choice",
          prompt: solid
            ? `A ${area ? "square has sides" : "cube has edges"} of length x^${exp} meters. Which expression gives its ${area ? "area in square" : "volume in cubic"} meters?`
            : `Simplify: (x^${exp})^${outer}`,
          hint: solid ? `${area ? "Area is side × side" : "Volume is edge × edge × edge"}, so raise x^${exp} to the power ${outer}: a power of a power multiplies the exponents.` : "A power of a power: multiply the exponents.",
          answer: `x^${exp * outer}`,
          choices: mcChoices(`x^${exp * outer}`, [`x^${exp + outer}`, `x^${exp}`, `${outer}x^${exp}`, `x^${exp ** outer}`]),
          traps: trapsFor(`x^${exp * outer}`, [
            trap(`x^${exp + outer}`, "A power of a power multiplies the exponents. Adding them is for a product of powers with the same base.", 0),
            trap(`x^${exp}`, `The outer exponent ${outer} still has to be applied: it multiplies the inner exponent.`, 0),
            trap(`${outer}x^${exp}`, "The outer exponent is not a coefficient in front. It multiplies the inner exponent.", 0),
            trap(`x^${exp ** outer}`, "Multiply the two exponents; do not raise one to the other.", 0),
          ]),
          explanation: `${solid ? `${area ? "area is side × side" : "volume is edge × edge × edge"}, so the answer is (x^${exp})^${outer} → ` : ""}a power of a power multiplies the exponents: ${exp} × ${outer} = ${exp * outer} → (x^${exp})^${outer} = x^${exp * outer}`,
        };
      }
      const base = pick([2, 3, 5, 7, 10, 11]);
      const e1 = randInt(2, 9);
      let e2 = randInt(2, 9);
      if (e1 === 2 && e2 === 2) e2 = 3; // 2 + 2 and 2 × 2 are both 4: the wrong rule would pass
      return {
        id: "",
        type: "numeric",
        prompt: `${base}^${e1} × ${base}^${e2} = ${base}^n. What is n?`,
        hint: "Same base, multiplying: add the exponents.",
        answer: e1 + e2,
        traps: trapsFor(e1 + e2, [
          trap(e1 * e2, "Multiplying powers of the same base adds the exponents. Multiplying the exponents is for a power of a power.", 0),
          trap(base ** e1 * base ** e2, "The question asks for the exponent n, not the whole product.", 1),
        ]),
        explanation: `same base, multiplying: add the exponents → ${e1} + ${e2} = ${e1 + e2}, so n = ${e1 + e2}`,
      };
    }),

  "negative-fractional-exponents": (seeds) =>
    fillToCount("negative-fractional-exponents", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const round = Math.floor(i / 6);
      if (kind === 0) {
        // Small enough to write as a fraction by hand: the denominator stays at or under 1000.
        const [base, exp] = pick([
          [2, 2], [2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3],
          [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [10, 3], [12, 2],
        ]);
        return {
          id: "",
          type: "numeric",
          prompt: `Evaluate ${base}^(-${exp}). Write it as a fraction.`,
          hint: `A negative exponent means one over the power: 1/${base}^${exp}.`,
          answer: 1 / base ** exp,
          traps: trapsFor(1 / base ** exp, [
            trap(-(base ** exp), "A negative exponent does not make a negative number. It means one over the power: 1/bⁿ.", 0),
            trap(-1 / base ** exp, "A negative exponent flips the power into a fraction, and the fraction stays positive.", 0),
            trap(base * exp, `${base}^${exp} means ${base} multiplied by itself ${exp} times, not ${base} × ${exp}.`, 1),
            trap(base ** exp, "That is the power itself. The negative exponent puts it under 1: one over the power.", 0),
          ]),
          explanation: `a negative exponent means one over the power: ${base}^(-${exp}) = 1/${base}^${exp} → ${base}^${exp} = ${base ** exp}, so it is 1/${base ** exp}`,
        };
      }
      if (kind === 1) {
        const n = [2, 3, 4, 5][round % 4];
        const root = n === 2 ? "√x" : n === 3 ? "³√x" : n === 4 ? "⁴√x" : "⁵√x";
        if (Math.floor(round / 4) % 2 === 0) {
          return {
            id: "",
            type: "multiple-choice",
            prompt: `Rewrite ${root} using a fractional exponent.`,
            hint: "The index of the root becomes the denominator of the exponent.",
            answer: `x^(1/${n})`,
            choices: mcChoices(`x^(1/${n})`, [`x^${n}`, `x^(-${n})`, `${n}x`, `x^(-1/${n})`]),
            traps: trapsFor(`x^(1/${n})`, [
              trap(`x^${n}`, `The index of the root goes in the denominator of the exponent: a ${n} on the bottom, not on top.`, 1),
              trap(`x^(-${n})`, "A root is a fractional exponent, not a negative one. Negative exponents mean one over a power.", 1),
              trap(`${n}x`, "The index of a root is not a coefficient. It becomes the denominator of the exponent.", 1),
              trap(`x^(-1/${n})`, "The exponent is positive. A negative one would mean one over the root.", 1),
            ]),
            explanation: `${n === 2 ? "a square root has index 2" : `the index of the root is ${n}`} → the index becomes the denominator of the exponent: ${root} = x^(1/${n})`,
          };
        }
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Rewrite x^(1/${n}) as a root.`,
          hint: "The denominator of the exponent is the index of the root.",
          answer: root,
          choices: mcChoices(root, ["√x", "³√x", "⁴√x", "⁵√x", `${n}x`, `x^${n}`]),
          traps: trapsFor(root, [
            trap(`${n}x`, `An exponent of 1/${n} is a root, not a multiple. The ${n} is the index of the root.`, 0),
            trap(`x^${n}`, `An exponent of 1/${n} is a root, not a power. The denominator ${n} is the index of the root.`, 0),
            ...["√x", "³√x", "⁴√x", "⁵√x"].map((r) => trap(r, `The denominator of the exponent is the index of the root: 1/${n} means the ${n === 2 ? "square" : n === 3 ? "cube" : ordinal(n)} root.`, 1)),
          ]),
          explanation: `an exponent of 1/${n} is a root, and its denominator ${n} is the index → the index ${n} means the ${n === 2 ? "square" : n === 3 ? "cube" : `${ordinal(n)}`} root: x^(1/${n}) = ${root}`,
        };
      }
      if (kind === 2) {
        // A root, then a power: 8^(2/3) is (³√8)².
        const [c, top, bottom] = pick([[8, 2, 3], [27, 2, 3], [64, 2, 3], [125, 2, 3], [16, 3, 4], [81, 3, 4], [32, 2, 5], [4, 3, 2], [9, 3, 2], [25, 3, 2], [16, 3, 2], [36, 3, 2], [8, 4, 3], [27, 4, 3], [16, 5, 4]]);
        const root = Math.round(c ** (1 / bottom));
        const value = root ** top;
        return {
          id: "",
          type: "numeric",
          prompt: `Evaluate ${c}^(${top}/${bottom}).`,
          hint: `The bottom of the exponent is a root and the top is a power: take the ${bottom === 2 ? "square" : bottom === 3 ? "cube" : ordinal(bottom)} root of ${c} first, then raise it to the ${top === 2 ? "second" : top === 3 ? "third" : ordinal(top)} power.`,
          answer: value,
          traps: trapsFor(value, [
            trap(root, `That is the root. The ${top} on top still raises it to a power.`, 2),
            trap(Math.round(((c * top) / bottom) * 100) / 100, `A fractional exponent is a root and a power, not a multiplication by ${top}/${bottom}.`, 0),
            trap(Math.round(c ** (bottom / top) * 100) / 100, "The bottom of the exponent is the root and the top is the power: they are the other way round.", 0),
          ]),
          explanation: `the bottom of the exponent is a root and the top is a power: ${c}^(${top}/${bottom}) = (${bottom === 2 ? "" : bottom === 3 ? "³" : "⁴⁵"[bottom - 4]}√${c})^${top} → take the root: ${bottom === 2 ? "" : bottom === 3 ? "³" : "⁴⁵"[bottom - 4]}√${c} = ${root} → raise it to the power: ${root}^${top} = ${value}`,
        };
      }
      if (kind === 3) {
        // A fraction to a negative power flips over.
        const b = randInt(2, 6);
        const n = b <= 3 ? randInt(2, 4) : randInt(2, 3);
        return {
          id: "",
          type: "numeric",
          prompt: `Evaluate (1/${b})^(-${n}).`,
          hint: `A negative exponent flips the fraction: (1/${b})^(-${n}) = ${b}^${n}.`,
          answer: b ** n,
          traps: trapsFor(b ** n, [
            trap(1 / b ** n, "The negative exponent flips the fraction over, so 1/b becomes b.", 0),
            trap(-(b ** n), "A negative exponent flips; it does not make the number negative.", 0),
            trap(b * n, `${b}^${n} means ${b} multiplied by itself ${n} times, not ${b} × ${n}.`, 1),
          ]),
          explanation: `a negative exponent flips the fraction over: (1/${b})^(-${n}) = ${b}^${n} → ${b}^${n} = ${b ** n}`,
        };
      }
      if (kind === 4) {
        // A root, a power and a flip.
        const [c, top, bottom] = pick([[8, 2, 3], [27, 2, 3], [64, 2, 3], [16, 3, 4], [4, 3, 2], [9, 3, 2], [25, 3, 2], [32, 3, 5], [16, 3, 2], [81, 3, 4]]);
        const root = Math.round(c ** (1 / bottom));
        const den = root ** top;
        return {
          id: "",
          type: "numeric",
          prompt: `Evaluate ${c}^(-${top}/${bottom}). Write it as a fraction.`,
          hint: "Three moves: the negative flips it to one over, the bottom of the exponent is a root, and the top is a power.",
          answer: 1 / den,
          traps: trapsFor(1 / den, [
            trap(den, "That is the root and the power. The negative exponent then puts it under 1.", 0),
            trap(-den, "A negative exponent flips the number; it does not make it negative.", 0),
            trap(1 / root, `That is one over the root. The ${top} on top still raises it to a power.`, 2),
          ]),
          explanation: `the negative flips it to one over: ${c}^(-${top}/${bottom}) = 1/${c}^(${top}/${bottom}) → the bottom of the exponent is a root: ${bottom === 2 ? "" : bottom === 3 ? "³" : "⁴⁵"[bottom - 4]}√${c} = ${root} → the top is a power: ${root}^${top} = ${den}, so it is 1/${den}`,
        };
      }
      // Fractional exponents add like any others.
      const d = pick([2, 3, 4, 5]);
      const k = randInt(1, 3);
      let a = randInt(1, d * k - 1);
      if (a % d === 0) a += 1;
      const b = d * k - a;
      return {
        id: "",
        type: "numeric",
        prompt: `x^(${a}/${d}) · x^(${b}/${d}) = x^n. What is n?`,
        hint: "Same base, multiplying: add the exponents, fractions and all.",
        answer: k,
        traps: trapsFor(k, [
          trap(Math.round(((a * b) / (d * d)) * 100) / 100, "Multiplying powers of the same base adds the exponents; it does not multiply them.", 0),
          trap(Math.round(((a + b) / (2 * d)) * 100) / 100, `The denominators stay ${d}: ${a}/${d} + ${b}/${d} = ${a + b}/${d}.`, 0),
          trap(a + b, `That is the top of the sum. Divide by ${d}: ${a + b}/${d}.`, 1),
        ]),
        explanation: `same base, multiplying: add the exponents, ${a}/${d} + ${b}/${d} = ${a + b}/${d} → ${a + b}/${d} = ${k}, so n = ${k}`,
      };
    }),

  "scientific-notation": (seeds) =>
    fillToCount("scientific-notation", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      // The coefficient in tenths, so every number here is exact.
      let tenths = randInt(11, 99);
      if (tenths % 10 === 0) tenths += 1;
      const c = fmtNum(tenths / 10);
      const SCI = "(a number from 1 up to 10, times a power of 10)";
      if (kind === 0) {
        const exp = randInt(3, 8);
        const number = tenths * 10 ** (exp - 1);
        const correct = `${c} × 10^${exp}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${pick(["A video was watched ${N} times", "A game was downloaded ${N} times", "A company sold ${N} pens"]).replace("${N}", usNum(number))}. Write that number in scientific notation ${SCI}.`,
          hint: "Move the decimal point until the number in front is at least 1 and less than 10.",
          answer: correct,
          // Every wrong choice is a different number, not the right one written unscientifically.
          choices: mcChoices(correct, [`${c} × 10^${exp + 1}`, `${c} × 10^${exp - 1}`, `${fmtNum(tenths / 100)} × 10^${exp}`, `${tenths} × 10^${exp}`]),
          traps: trapsFor(correct, [
            trap(`${c} × 10^${exp + 1}`, `The number in front is right. Count the places the decimal point moves to get from ${usNum(number)} to ${c}: that count is the power.`, 1),
            trap(`${c} × 10^${exp - 1}`, `The number in front is right. Count the places the decimal point moves to get from ${usNum(number)} to ${c}: that count is the power.`, 1),
            trap(`${fmtNum(tenths / 100)} × 10^${exp}`, "The number in front has to be at least 1 and less than 10.", 0),
            trap(`${tenths} × 10^${exp}`, "The number in front has to be at least 1 and less than 10.", 0),
          ]),
          explanation: `the number in front must be at least 1 and less than 10: ${c} → the decimal point moves ${exp} places left to get from ${usNum(number)} to ${c} → ${usNum(number)} = ${correct}`,
        };
      }
      if (kind === 1) {
        const exp = randInt(2, 5);
        const digits = String(tenths).replace(/0$/, "");
        const small = `0.${"0".repeat(exp - 1)}${digits}`;
        const correct = `${c} × 10^-${exp}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A lab measures a part that is ${small} meters wide. Write that width in scientific notation ${SCI}.`,
          hint: "A number less than 1 gets a negative power of 10: count the places the decimal point moves right.",
          answer: correct,
          choices: mcChoices(correct, [`${c} × 10^${exp}`, `${c} × 10^-${exp + 1}`, `${c} × 10^-${exp - 1}`, `${tenths} × 10^-${exp}`]),
          traps: trapsFor(correct, [
            trap(`${c} × 10^${exp}`, "A number less than 1 takes a negative power of 10: the decimal point moves to the right.", 2),
            trap(`${c} × 10^-${exp + 1}`, `The number in front is right. Count the places the decimal point moves to get from ${small} to ${c}.`, 1),
            trap(`${c} × 10^-${exp - 1}`, `The number in front is right. Count the places the decimal point moves to get from ${small} to ${c}.`, 1),
            trap(`${tenths} × 10^-${exp}`, "The number in front has to be at least 1 and less than 10.", 0),
          ]),
          explanation: `the number in front must be at least 1 and less than 10: ${c} → the decimal point moves ${exp} places right to get from ${small} to ${c} → a number less than 1 takes a negative power: ${small} = ${correct}`,
        };
      }
      if (kind === 3 || kind === 5) {
        // Multiplying: multiply the fronts, add the powers, then tidy the front back under 10.
        const [a10, b10] =
          kind === 5
            ? [30, pick([20, 40, 50, 60, 15, 25, 12, 35, 80, 45])]
            : pick([[60, 40], [25, 80], [50, 30], [35, 40], [45, 20], [80, 15], [75, 40], [12, 50], [24, 50], [30, 70], [90, 30], [16, 25]]);
        const m = kind === 5 ? 8 : randInt(2, 9);
        const n = kind === 5 ? randInt(1, 4) : randInt(-6, 3);
        const prod = (a10 * b10) / 100; // 24, 20, 15, ...
        const bump = prod >= 10 ? 1 : 0;
        const front = fmtNum(bump ? prod / 10 : prod);
        const power = m + n + bump;
        const sci = (f: string, p: number) => `${f} × 10^${p}`;
        const answer = sci(front, power);
        const wrong = [sci(front, m + n + (bump ? 0 : 1)), sci(front, m * n), sci(fmtNum((a10 + b10) / 10), m + n), sci(fmtNum(prod), m + n)];
        const prompt =
          kind === 5
            ? `Light travels about ${fmtNum(a10 / 10)} × 10^${m} meters per second. How far does it travel in ${usNum((b10 / 10) * 10 ** n)} seconds?`
            : n < 0
              ? `A jar holds ${fmtNum(a10 / 10)} × 10^${m} grains of sand, and each grain weighs ${fmtNum(b10 / 10)} × 10^${n} grams. How many grams do all the grains weigh? Write it in scientific notation ${SCI}.`
              : `A warehouse has ${fmtNum(a10 / 10)} × 10^${m} boxes, and each box holds ${fmtNum(b10 / 10)} × 10^${n} pens. How many pens is that in all? Write it in scientific notation ${SCI}.`;
        return {
          id: "",
          type: "multiple-choice",
          prompt,
          hint: kind === 5 ? `Write the time as ${fmtNum(b10 / 10)} × 10^${n}. Distance = speed × time: multiply the fronts and add the powers.` : "Multiply the numbers in front and add the powers of 10. If the front is 10 or more, move the decimal point and add 1 to the power.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], bump ? `${fmtNum(prod)} is 10 or more, so it becomes ${front} and the power goes up by 1.` : "The front is already between 1 and 10, so the power stays the sum.", (kind === 5 ? 1 : 0) + 2),
            trap(wrong[1], "Multiplying powers of 10 adds the exponents.", (kind === 5 ? 1 : 0) + 1),
            trap(wrong[2], "Multiply the numbers in front; adding them is not the same.", kind === 5 ? 1 : 0),
            trap(wrong[3], "Scientific notation needs a front from 1 up to 10. Move the decimal point and fix the power.", (kind === 5 ? 1 : 0) + 2),
          ]),
          explanation: [
            kind === 5 ? `write the time in scientific notation: ${usNum((b10 / 10) * 10 ** n)} = ${fmtNum(b10 / 10)} × 10^${n}` : "how many in all means multiply the two amounts",
            `multiply the numbers in front: ${fmtNum(a10 / 10)} × ${fmtNum(b10 / 10)} = ${fmtNum(prod)}`,
            `add the powers: 10^${m} × 10^${n} = 10^${m + n}`,
            bump ? `${fmtNum(prod)} is 10 or more, so move the point and add 1 to the power: ${fmtNum(prod)} × 10^${m + n} = ${answer}` : `${fmtNum(prod)} is already between 1 and 10: ${answer}`,
          ].filter(Boolean).join(" → "),
        };
      }
      if (kind === 4) {
        // Dividing: divide the fronts, subtract the powers.
        const [q10, b10] = pick([[40, 21], [20, 32], [30, 25], [15, 40], [25, 30], [50, 16], [35, 20], [12, 75], [60, 15], [24, 30], [45, 20], [5, 80]]);
        const a = (q10 * b10) / 100; // the front of the top number, under 10
        const m = randInt(4, 12);
        const n = randInt(1, m - 1);
        const qv = q10 / 10;
        const dip = qv < 1 ? 1 : 0;
        const front = fmtNum(dip ? qv * 10 : qv);
        const power = m - n - dip;
        const answer = `${front} × 10^${power}`;
        const wrong = [`${front} × 10^${m + n}`, `${front} × 10^${m - n + (dip ? 0 : 1)}`, `${fmtNum(qv)} × 10^${m - n}`, `${fmtNum(a * (b10 / 10))} × 10^${m - n}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A big company earned ${fmtNum(a)} × 10^${m} dollars and has ${fmtNum(b10 / 10)} × 10^${n} shares. How many dollars is that per share? Write it in scientific notation ${SCI}.`,
          hint: "Divide the numbers in front and subtract the powers of 10. If the front comes out under 1, move the decimal point and take 1 off the power.",
          answer,
          choices: mcChoices(answer, wrong.filter((w) => !(dip === 0 && w === `${fmtNum(qv)} × 10^${m - n}`))),
          traps: trapsFor(answer, [
            trap(wrong[0], "Dividing powers of 10 subtracts the exponents.", 1),
            trap(wrong[1], dip ? `The front, ${fmtNum(qv)}, is under 1: it becomes ${front} and the power goes down by 1.` : "The front is already between 1 and 10, so the power is just the difference.", 2),
            dip ? trap(wrong[2], "Scientific notation needs a front from 1 up to 10. Move the decimal point and fix the power.", 2) : null,
            trap(wrong[3], "Divide the numbers in front; multiplying them goes the wrong way.", 0),
          ]),
          explanation: `dollars per share means divide the earnings by the shares → divide the numbers in front: ${fmtNum(a)} ÷ ${fmtNum(b10 / 10)} = ${fmtNum(qv)} → subtract the powers: 10^${m} ÷ 10^${n} = 10^${m - n} → ${dip ? `${fmtNum(qv)} is under 1, so move the point and take 1 off the power: ${fmtNum(qv)} × 10^${m - n} = ${answer}` : `${fmtNum(qv)} is already between 1 and 10: ${answer}`}`,
        };
      }
      const exp = randInt(2, 6);
      const number = tenths * 10 ** (exp - 1);
      return {
        id: "",
        type: "numeric",
        prompt: `A website had ${c} × 10^${exp} visits in a year. How many visits is that, written as a regular number?`,
        hint: `Move the decimal point ${exp} places to the right.`,
        answer: number,
        traps: trapsFor(number, [
          trap(tenths * 10 ** (exp - 2), `10^${exp} moves the decimal point ${exp} places, one more than that.`, 0),
          trap(tenths * 10 ** exp, `10^${exp} moves the decimal point ${exp} places, one fewer than that.`, 0),
        ]),
        explanation: `10^${exp} means move the decimal point ${exp} places to the right → ${c} × 10^${exp} = ${usNum(number)}`,
      };
    }),

  "simplifying-radicals": (seeds) =>
    fillToCount("simplifying-radicals", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const SQUAREFREE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
      if (kind === 1) {
        // A number already in front, and more to pull out.
        const k = randInt(2, 5);
        const s = pick([4, 9, 16, 25]);
        const f = pick([2, 3, 5, 6, 7]);
        const root = Math.sqrt(s);
        const answer = rad(k * root, f);
        const wrong = [rad(k + root, f), rad(root, f), rad(k * s, f), rad(root, k * f)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Simplify ${k}√${s * f}. Write it with the smallest possible number under the root.`,
          hint: `Simplify √${s * f} first: find the perfect square in ${s * f}. Then multiply what comes out by the ${k} in front.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `What comes out of the root multiplies the ${k} in front; it does not add to it.`, 2),
            trap(wrong[1], `The ${k} in front stays and multiplies what comes out.`, 2),
            trap(wrong[2], `√${s} is ${root}, not ${s}: the square's root comes out.`, 1),
            trap(wrong[3], `The ${k} in front multiplies what comes out of the root; it does not go under it.`, 2),
          ]),
          explanation: `find the perfect square: ${s * f} = ${s} × ${f} → √${s * f} = √${s} × √${f} = ${rad(root, f)} → multiply by the ${k} in front: ${k} × ${rad(root, f)} = ${answer}`,
        };
      }
      if (kind === 2) {
        // Unlike-looking radicals that become like terms.
        const f = pick([2, 3, 5, 6, 7]);
        const [s1, s2] = pickTwo([1, 4, 9, 16, 25]);
        const [r1, r2] = [Math.sqrt(s1), Math.sqrt(s2)];
        const answer = rad(r1 + r2, f);
        const wrong = [`√${s1 * f + s2 * f}`, rad(r1 * r2, f), rad(s1 + s2, f), rad(r1 + r2, 2 * f)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Simplify √${s1 * f} + √${s2 * f}. Write it with the smallest possible number under the root.`,
          hint: "Simplify each radical first. If they end up with the same number under the root, they add like terms.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "Radicals do not add by adding the numbers inside: √a + √b is not √(a + b). Simplify each one first.", 0),
            trap(wrong[1], "Like radicals add their numbers in front, the way 2x + 3x = 5x; they do not multiply.", 2),
            trap(wrong[2], "Take the square root of each perfect square before adding.", 0),
            trap(wrong[3], `Adding like terms keeps what is under the root: √${f} stays √${f}.`, 2),
          ]),
          explanation: `simplify the first: √${s1 * f} = ${rad(r1, f)} → simplify the second: √${s2 * f} = ${rad(r2, f)} → like radicals add their front numbers: ${rad(r1, f)} + ${rad(r2, f)} = ${answer}`,
        };
      }
      if (kind === 3) {
        // A product of radicals, then simplified.
        const [p, q] = pick([[6, 15], [2, 18], [3, 12], [10, 15], [6, 10], [5, 15], [2, 14], [3, 15], [6, 21], [2, 10], [3, 6], [7, 14], [5, 10], [6, 8]]);
        const n = p * q;
        let out = 1;
        let inside = n;
        for (let k = 2; k * k <= inside; k += 1) while (inside % (k * k) === 0) {
          inside /= k * k;
          out *= k;
        }
        const answer = inside === 1 ? `${out}` : rad(out, inside);
        const wrong = [`√${p + q}`, `${p}√${q}`, inside === 1 ? `${out + 1}` : rad(out + 1, inside), inside === 1 ? `${n}` : rad(out * out, inside)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Simplify √${p} · √${q}. Write it with the smallest possible number under the root.`,
          hint: `Multiply under one root first: √${p} · √${q} = √${n}. Then pull out the biggest perfect square.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "Multiplying radicals multiplies the numbers under the roots, not adds them.", 0),
            trap(wrong[1], `√${p} is not ${p}: only a perfect square comes out of the root.`, 0),
            trap(wrong[2], `Check the perfect square in ${n}.`, 1),
            trap(wrong[3], inside === 1 ? `${n} is what is under the root. Take its square root.` : `The perfect square's root comes out: √${out * out} is ${out}, not ${out * out}.`, 2),
          ]),
          explanation: `multiply under one root: √${p} · √${q} = √${n} → find the perfect square: ${n} = ${out * out}${inside === 1 ? "" : ` × ${inside}`} → its root comes out: √${n} = ${answer}`,
        };
      }
      if (kind === 4) {
        // A letter under the root too.
        const s = pick([4, 9, 16, 25, 36]);
        const f = pick([2, 3, 5, 6, 7]);
        const root = Math.sqrt(s);
        const answer = `${root}x√${f}`;
        const wrong = [`${root}x²√${f}`, `${root}√${f}`, `${s}x√${f}`, `${root * f}x`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Simplify √(${s * f}x²), for x > 0. Write it with the smallest possible number under the root.`,
          hint: `Split it: √${s} · √(x²) · √${f}. The square root of x² is x when x is positive.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "√(x²) is x: the root undoes the square.", 1),
            trap(wrong[1], "x² is a perfect square too: its root, x, comes out in front.", 1),
            trap(wrong[2], `√${s} is ${root}: the root of the perfect square comes out, not the square itself.`, 1),
            trap(wrong[3], `Only the perfect square comes out; √${f} stays under the root.`, 2),
          ]),
          explanation: `split it: √(${s * f}x²) = √${s} · √(x²) · √${f} → each perfect square comes out: √${s} = ${root} and √(x²) = x → ${root} · x · √${f} = ${answer}`,
        };
      }
      if (kind === 5) {
        // A square's side from its area.
        const s = pick([4, 9, 16, 25, 36, 49]);
        const f = pick(SQUAREFREE.slice(0, 6));
        const root = Math.sqrt(s);
        const area = s * f;
        const answer = rad(root, f);
        const wrong = [rad(f, root) === answer ? rad(root + 1, f) : rad(f, root), `${area / 4}`, rad(s, f), rad(root, 2 * f)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A square has an area of ${area} square inches. How long is each side, in inches? Give it in simplest radical form.`,
          hint: `A square's side is the square root of its area. Simplify √${area}.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "The perfect square's root comes out in front, and the other factor stays under the root.", 2),
            trap(wrong[1], "Dividing by 4 gives the side only for a perimeter. For area, take the square root.", 0),
            trap(wrong[2], `√${s} is ${root}: the square's root comes out.`, 2),
            trap(wrong[3], `Check the factor left under the root: ${area} = ${s} × ${f}.`, 1),
          ]),
          explanation: `a square's side is the square root of its area: side = √${area} → find the perfect square: ${area} = ${s} × ${f} → √${s} = ${root} comes out: side = ${answer} inches`,
        };
      }
      const square = pick([4, 9, 16, 25, 36, 49, 64, 81, 100]);
      const root = Math.sqrt(square);
      // The leftover factor has no square in it, so root√f is fully simplified.
      const f = pick(SQUAREFREE);
      const inside = square * f;
      const answer = rad(root, f);
      // Every wrong choice has a different value from √inside.
      const wrong = [`${square}√${f}`, rad(root + 1, f), rad(root > 2 ? root - 1 : root + 2, f), f !== root ? rad(f, root) : `${root}√${f + 1}`];
      const wrongSquare = `Check the perfect square: ${inside} = (a square number) × ${f}, and the root of that square number comes outside.`;
      const whys = [
        `√(${square} × ${f}) = √${square} × √${f}, and √${square} is the root of ${square}, not ${square} itself.`,
        wrongSquare,
        wrongSquare,
        f !== root ? "The two factors traded places: the perfect square's root comes outside, and the other factor stays inside." : wrongSquare,
      ];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Write √${inside} with the smallest possible number under the root.`,
        hint: `Find the largest perfect square that divides ${inside}.`,
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(answer, wrong.map((w, k) => trap(w, whys[k], whys[k] === wrongSquare ? 0 : 2))),
        explanation: `find the largest perfect square: ${inside} = ${square} × ${f} → split the root: √${inside} = √${square} × √${f} → √${square} = ${root} comes out: ${answer}`,
      };
    }),
};
