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

/** Algebra 1, unit quadratics-factoring: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "multiplying-binomials": (seeds) =>
    fillToCount("multiplying-binomials", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const b = randInt(2, 12);
      let c = randInt(2, 12);
      if (b === 2 && c === 2) c = 3; // 2 × 2 = 2 + 2 would turn two wrong choices into the answer
      if (kind === 0) {
        const answer = quad(1, b + c, b * c);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (x + ${b})(x + ${c}). Multiply it out and combine like terms.`,
          hint: "Multiply each term in the first bracket by each term in the second (FOIL).",
          answer,
          choices: mcChoices(answer, [quad(1, b * c, b + c), quad(1, 0, b * c), quad(1, b + c, b + c), quad(1, b * c, b * c)]),
          traps: trapsFor(answer, [
            trap(quad(1, b * c, b + c), `The middle and last terms traded places: the outer and inner products (${c}x + ${b}x) make the x term, and ${b} × ${c} is the constant.`, 1),
            trap(quad(1, 0, b * c), `The middle terms got dropped. Outer gives ${c}x and inner gives ${b}x, and they add up.`, 1),
            trap(quad(1, b + c, b + c), `The last term is ${b} times ${c}, not ${b} plus ${c}.`, 2),
            trap(quad(1, b * c, b * c), `The middle term comes from ${c}x + ${b}x. Only the constant is ${b} × ${c}.`, 1),
          ]),
          explanation: [
            `first: x × x = x²`,
            `outer + inner: x × ${c} + ${b} × x = ${c}x + ${b}x = ${b + c}x`,
            `last: ${b} × ${c} = ${b * c}`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        const answer = quad(1, b - c, -b * c);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (x + ${b})(x − ${c}). Multiply it out and combine like terms.`,
          hint: "FOIL: the last term is a positive times a negative.",
          answer,
          choices: mcChoices(answer, [quad(1, b + c, -b * c), quad(1, b - c, b * c), quad(1, c - b, -b * c), quad(1, 0, -b * c), quad(1, 0, b * c)]),
          traps: trapsFor(answer, [
            trap(quad(1, b + c, -b * c), `The second bracket subtracts ${c}, so the outer product is −${c}x. The middle term is ${b}x − ${c}x.`, 1),
            trap(quad(1, b - c, b * c), `${b} times −${c} is negative: the constant is −${b * c}.`, 3),
            trap(quad(1, c - b, -b * c), `The middle term's sign: +${b}x from the first bracket's ${b}, and −${c}x from the second's −${c}.`, 2),
            trap(quad(1, 0, -b * c), `The middle terms only cancel when the two numbers match, as in (x + n)(x − n). Here they are ${b}x and −${c}x.`, 2),
            trap(quad(1, 0, b * c), `The middle terms only cancel when the two numbers match. Here they are ${b}x and −${c}x, and the constant is ${b} × (−${c}).`, 2),
          ]),
          explanation: [
            `first: x × x = x²`,
            `outer: x × (−${c}) = −${c}x, inner: ${b} × x = ${b}x`,
            `−${c}x + ${b}x = ${coef(b - c) || "0"}`,
            `last: ${b} × (−${c}) = −${b * c}`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // Both leading numbers above 1, and a minus.
        const a = randInt(2, 4);
        const cc = randInt(2, 4);
        const p = randInt(1, 7);
        let q = randInt(1, 7);
        if (p * cc === a * q) q += 1;
        const mid = p * cc - a * q;
        const answer = quad(a * cc, mid, -p * q);
        const wrong = [quad(a * cc, p * cc + a * q, -p * q), quad(a * cc, 0, -p * q), quad(a + cc, mid, -p * q), quad(a * cc, mid, p * q)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (${a}x + ${p})(${cc}x − ${q}). Multiply it out and combine like terms.`,
          hint: "Four products: first × first, outer, inner, last. Then combine the two x terms.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `The outer product is ${a}x × (−${q}) = −${a * q}x: keep its minus sign.`, 1),
            trap(wrong[1], `The outer and inner products make a middle term: −${a * q}x + ${p * cc}x.`, 3),
            trap(wrong[2], `The first terms multiply: ${a}x × ${cc}x = ${a * cc}x².`, 0),
            trap(wrong[3], `The last product is ${p} × (−${q}): negative.`, 4),
          ]),
          explanation: [
            `first: ${a}x × ${cc}x = ${a * cc}x²`,
            `outer: ${a}x × (−${q}) = −${a * q}x`,
            `inner: ${p} × ${cc}x = ${p * cc}x`,
            `−${a * q}x + ${p * cc}x = ${coef(mid)}`,
            `last: ${p} × (−${q}) = −${p * q}`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Just the middle coefficient, worked out.
        const a = randInt(2, 6);
        const cc = randInt(2, 5);
        const p = randInt(1, 9);
        let q = randInt(1, 9);
        if (a * q === p * cc) q += 1;
        const mid = a * q - p * cc;
        return {
          id: "",
          type: "numeric",
          prompt: `When (${a}x − ${p})(${cc}x + ${q}) is multiplied out, what is the coefficient of x? (That is the number in front of x.)`,
          hint: "The x term comes from the outer and inner products. Work out both and add them.",
          answer: mid,
          traps: trapsFor(mid, [
            trap(a * q + p * cc, `The inner product is −${p} × ${cc}x = −${p * cc}x: it carries the minus sign.`, 2),
            trap(a * cc, "That is the x² coefficient, from the first terms.", 0),
            trap(-p * q, "That is the constant, from the last terms.", 0),
            trap(a * q, `That is only the outer product. Add the inner one, −${p * cc}x.`, 3),
          ]),
          explanation: `the x term comes from the outer and inner products only → outer: ${a}x × ${q} = ${a * q}x → inner: −${p} × ${cc}x = −${p * cc}x → ${a * q}x − ${p * cc}x = ${coef(mid)}, so the coefficient is ${mid}`,
        };
      }
      if (kind === 4) {
        // A garden's area as a polynomial.
        const p = randInt(2, 9);
        const q = randInt(1, 6);
        const answer = quad(2, 2 * p - q, -p * q);
        const wrong = [quad(2, 0, -p * q), quad(2, 2 * p + q, -p * q), quad(1, 2 * p - q, -p * q), quad(2, 2 * p - q, p * q)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A garden is (x + ${p}) feet long and (2x − ${q}) feet wide. Which expression gives its area, in square feet?`,
          hint: "Area = length × width. Multiply the two brackets: every term by every term.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `Keep the middle term: x × (−${q}) and ${p} × 2x add to ${coef(2 * p - q)}.`, 3),
            trap(wrong[1], `x × (−${q}) is −${q}x: the middle term is ${2 * p}x − ${q}x.`, 1),
            trap(wrong[2], "x × 2x is 2x².", 0),
            trap(wrong[3], `${p} × (−${q}) is negative.`, 4),
          ]),
          explanation: [
            `area = length × width = (x + ${p})(2x − ${q}), first: x × 2x = 2x²`,
            `outer: x × (−${q}) = −${coef(q)}`,
            `inner: ${p} × 2x = ${2 * p}x`,
            `${2 * p}x − ${coef(q)} = ${coef(2 * p - q) || "0"}`,
            `last: ${p} × (−${q}) = −${p * q}`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      // A binomial times a trinomial.
      const a = randInt(1, 5);
      const bb = randInt(1, 6);
      const cc = nonZero(-6, 8);
      const answer = poly([1, a - bb, cc - a * bb, a * cc]);
      const wrong = [poly([1, -bb, cc, a * cc]), poly([1, a - bb, cc, a * cc]), poly([1, a + bb, cc - a * bb, a * cc]), poly([1, a - bb, cc + a * bb, a * cc])];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Expand (x + ${a})(${quad(1, -bb, cc)}). Multiply it out and combine like terms.`,
        hint: `Multiply x by each term of the trinomial, then multiply the ${a} by each term. Then combine like terms.`,
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(answer, [
          trap(wrong[0], `The ${a} multiplies every term of the trinomial too, not only the last.`, 1),
          trap(wrong[1], `${a} × (−${bb}x) gives an x term too: combine it with ${coef(cc)}.`, 3),
          trap(wrong[2], `x × (−${bb}x) is −${bb}x²: the x² terms are ${a}x² − ${bb}x².`, 2),
          trap(wrong[3], `${a} × (−${bb}x) is negative.`, 1),
        ]),
        explanation: [
          `x(${quad(1, -bb, cc)}) = ${poly([1, -bb, cc, 0])}`,
          `${a}(${quad(1, -bb, cc)}) = ${quad(a, -a * bb, a * cc)}`,
          `x² terms: ${coef(a, "x²")} − ${coef(bb, "x²")} = ${coef(a - bb, "x²") || "0"}`,
          `x terms: ${coef(cc)} − ${coef(a * bb)} = ${coef(cc - a * bb) || "0"}`,
          `put the terms together: ${answer}`,
        ].join(" → "),
      };
    }),

  "special-products": (seeds) =>
    fillToCount("special-products", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const n = randInt(3, 16);
      if (kind === 0) {
        const answer = quad(1, 2 * n, n * n);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (x + ${n})². Multiply it out and combine like terms.`,
          hint: "(a + b)² = a² + 2ab + b²: keep the middle term.",
          answer,
          choices: mcChoices(answer, [quad(1, 0, n * n), quad(1, n, n * n), quad(1, 2 * n, 2 * n), quad(1, n * n, 2 * n)]),
          traps: trapsFor(answer, [
            trap(quad(1, 0, n * n), `(x + ${n})² is not x² + ${n}². Squaring a sum keeps a middle term: 2 × ${n} × x.`, 2),
            trap(quad(1, n, n * n), `The middle term is twice the product: 2 × ${n} × x.`, 2),
            trap(quad(1, 2 * n, 2 * n), `The last term is ${n}², the square of ${n}.`, 3),
            trap(quad(1, n * n, 2 * n), `Middle and last traded places: 2(${n})x in the middle, ${n}² at the end.`, 2),
          ]),
          explanation: [
            `(a + b)² = a² + 2ab + b², with a = x and b = ${n}`,
            `a² = x²`,
            `2ab = 2(x)(${n}) = ${2 * n}x`,
            `b² = ${n}² = ${n * n}`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        const answer = quad(1, -2 * n, n * n);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (x − ${n})². Multiply it out and combine like terms.`,
          hint: "(a − b)² = a² − 2ab + b²: the middle term is negative, the last is positive.",
          answer,
          choices: mcChoices(answer, [quad(1, 0, -n * n), quad(1, -n, n * n), quad(1, 2 * n, n * n), quad(1, -2 * n, -n * n)]),
          traps: trapsFor(answer, [
            trap(quad(1, 0, -n * n), `(x − ${n})² is not x² − ${n}². It has a middle term, and (−${n})² at the end is positive.`, 2),
            trap(quad(1, -n, n * n), `The middle term is twice the product: −2 × ${n} × x.`, 2),
            trap(quad(1, 2 * n, n * n), `The middle term is negative, from the −${n}: −2(${n})x.`, 2),
            trap(quad(1, -2 * n, -n * n), `(−${n})² is positive: the last term is +${n * n}.`, 3),
          ]),
          explanation: [
            `(a − b)² = a² − 2ab + b², with a = x and b = ${n}`,
            `a² = x²`,
            `−2ab = −2(x)(${n}) = −${2 * n}x`,
            `b² = ${n}² = ${n * n}, always added`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // A square with a number on x.
        const a = randInt(2, 5);
        const b = randInt(1, 7);
        const answer = quad(a * a, -2 * a * b, b * b);
        const wrong = [quad(a * a, 0, b * b), quad(a * a, -a * b, b * b), quad(a, -2 * a * b, b * b), quad(a * a, -2 * a * b, -b * b)];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (${a}x − ${b})². Multiply it out and combine like terms.`,
          hint: `(A − B)² = A² − 2AB + B², with A = ${a}x and B = ${b}.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "Squaring a difference keeps a middle term: −2AB.", 2),
            trap(wrong[1], `The middle term is twice the product: −2 × ${a}x × ${b}.`, 2),
            trap(wrong[2], `(${a}x)² = ${a * a}x²: the ${a} gets squared too.`, 1),
            trap(wrong[3], `(−${b})² is positive.`, 3),
          ]),
          explanation: [
            `(A − B)² = A² − 2AB + B², with A = ${a}x and B = ${b}`,
            `A² = (${a}x)² = ${a * a}x²`,
            `−2AB = −2(${a}x)(${b}) = −${2 * a * b}x`,
            `B² = ${b}² = ${b * b}, always added`,
            `put the terms together: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        const a = randInt(2, 5);
        const answer = quad(a * a, 0, -n * n);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Expand (${a}x + ${n})(${a}x − ${n}). Multiply it out and combine like terms.`,
          hint: "A sum times a difference: square each term and subtract.",
          answer,
          choices: mcChoices(answer, [quad(a, 0, -n * n), quad(a * a, 0, n * n), quad(a * a, 0, -2 * n), quad(a * a, -2 * a * n, -n * n)]),
          traps: trapsFor(answer, [
            trap(quad(a, 0, -n * n), `(${a}x)² = ${a * a}x²: the ${a} gets squared too.`, 1),
            trap(quad(a * a, 0, n * n), "A sum times a difference: the last term is negative.", 3),
            trap(quad(a * a, 0, -2 * n), `The last term is ${n}², the square of ${n}.`, 2),
            trap(quad(a * a, -2 * a * n, -n * n), `The middle terms cancel: (${a}x)(−${n}) + (${n})(${a}x) = 0.`, 0),
          ]),
          explanation: [
            `a sum times a difference: the middle terms cancel, so (A + B)(A − B) = A² − B², with A = ${a}x and B = ${n}`,
            `A² = (${a}x)² = ${a * a}x²`,
            `B² = ${n}² = ${n * n}`,
            `A² − B² = ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // Mental math with a sum times a difference.
        const k = randInt(3, 9);
        const d = randInt(1, 4);
        const [lo, hi] = [10 * k - d, 10 * k + d];
        return {
          id: "",
          type: "numeric",
          prompt: `Use (a − b)(a + b) = a² − b² to work out ${lo} × ${hi}. Write it as a difference of two squares first.`,
          hint: `${lo} = ${10 * k} − ${d} and ${hi} = ${10 * k} + ${d}. So the product is ${10 * k}² − ${d}².`,
          answer: lo * hi,
          traps: trapsFor(lo * hi, [
            trap(100 * k * k, `That is ${10 * k}². Take away ${d}² = ${d * d}.`, 3),
            trap(100 * k * k - d, `b² is ${d}², not ${d}.`, 2),
            trap(100 * k * k + d * d, "A sum times a difference subtracts b².", 1),
          ]),
          explanation: [
            `${lo} × ${hi} = (${10 * k} − ${d})(${10 * k} + ${d})`,
            `= ${10 * k}² − ${d}²`,
            `${10 * k}² = ${100 * k * k} and ${d}² = ${d * d}`,
            `${100 * k * k} − ${d * d} = ${lo * hi}`,
          ].join(" → "),
        };
      }
      // Mental math with a square.
      const k = randInt(2, 9);
      const d = randInt(1, 3);
      const plus = randInt(0, 1) === 0;
      const v = plus ? 10 * k + d : 10 * k - d;
      return {
        id: "",
        type: "numeric",
        prompt: `Use (a ${plus ? "+" : "−"} b)² = a² ${plus ? "+" : "−"} 2ab + b² to work out ${v}².`,
        hint: `${v} = ${10 * k} ${plus ? "+" : "−"} ${d}. Square ${10 * k}, ${plus ? "add" : "take away"} 2 × ${10 * k} × ${d}, and add ${d}².`,
        answer: v * v,
        traps: trapsFor(v * v, [
          trap(100 * k * k + d * d, `Keep the middle term: 2 × ${10 * k} × ${d} = ${20 * k * d}.`, 1),
          trap(plus ? 100 * k * k + 20 * k * d - d * d : 100 * k * k - 20 * k * d - d * d, `b² is always added: +${d * d}.`, 1),
          trap(plus ? 100 * k * k + 10 * k * d + d * d : 100 * k * k - 10 * k * d + d * d, `The middle term is twice ab: 2 × ${10 * k} × ${d}.`, 2),
        ]),
        explanation: [
          `${v} = ${10 * k} ${plus ? "+" : "−"} ${d}, so a = ${10 * k} and b = ${d}`,
          `${v}² = ${10 * k}² ${plus ? "+" : "−"} 2(${10 * k})(${d}) + ${d}²`,
          `= ${100 * k * k} ${plus ? "+" : "−"} ${20 * k * d} + ${d * d}`,
          `= ${v * v}`,
        ].join(" → "),
      };
    }),

  "factoring-trinomials": (seeds) =>
    fillToCount("factoring-trinomials", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      if (kind === 2) {
        // A leading number above 1.
        const a = pick([2, 3, 5]);
        let p = nonZero(-7, 7);
        while (gcd(a, Math.abs(p)) !== 1) p = nonZero(-7, 7);
        let q = nonZero(-7, 7);
        if (a * q + p === 0) q = q === 7 ? 6 : q + 1;
        const answer = `(${a}x${plusTerm(p)})(x${plusTerm(q)})`;
        const target: [number, number, number] = [a, a * q + p, p * q];
        const cands = [`(${a}x${plusTerm(q)})(x${plusTerm(p)})`, `(${a}x${plusTerm(-p)})(x${plusTerm(-q)})`, `(${a}x${plusTerm(p)})(x${plusTerm(-q)})`, `(x${plusTerm(p)})(${a}x${plusTerm(q)})`];
        const same = (u: string) => {
          const m = u.match(/^\((\d*)x(?: ([+−]) (\d+))?\)\((\d*)x(?: ([+−]) (\d+))?\)$/);
          if (!m) return false;
          const [l1, c1, l2, c2] = [Number(m[1] || 1), m[2] ? (m[2] === "+" ? 1 : -1) * Number(m[3]) : 0, Number(m[4] || 1), m[5] ? (m[5] === "+" ? 1 : -1) * Number(m[6]) : 0];
          return l1 * l2 === target[0] && l1 * c2 + c1 * l2 === target[1] && c1 * c2 === target[2];
        };
        const wrong = cands.filter((u) => !same(u));
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor ${quad(...target)}`,
          hint: `The first terms must multiply to ${a}x², and the last terms to ${p * q}. Try pairs until the outer and inner products add to ${coef(target[1])}.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, wrong.map((w) => trap(w, `Multiply it back out: the middle term comes out different from ${coef(target[1])}. Check which number sits with the ${a}x.`, 1))),
          explanation: [
            `the first terms must be ${a}x and x, and the last numbers must multiply to ${p * q}`,
            `try ${a}x with ${p} and x with ${q}: outer ${a}x × ${par(q)} = ${coef(a * q)}, inner ${par(p)} × x = ${coef(p)}`,
            `${coef(a * q)}${plusTerm(p, "x")} = ${coef(target[1])}, the middle term we need`,
            `so ${quad(...target)} = ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // A common factor first.
        const g = pick([2, 3, 4, 5]);
        let p = nonZero(-8, 8);
        let q = nonZero(-8, 8);
        while (p + q === 0 || p === q) q = nonZero(-8, 8);
        if (p > q) [p, q] = [q, p];
        const answer = `${g}${factor(p)}${factor(q)}`;
        const wrong = [`${factor(p)}${factor(q)}`, `${g}${factor(-p)}${factor(-q)}`, `${g}${factor(p)}${factor(-q)}`, `(${g}x${plusTerm(p)})(${g}x${plusTerm(q)})`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor completely: ${quad(g, g * (p + q), g * p * q)}`,
          hint: `Every term divides by ${g}: take it out first. Then factor what is left.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `The ${g} that came out stays in front: it is part of the factored form.`, 3),
            trap(wrong[1], `After taking out ${g}, find two numbers that multiply to ${p * q} and add to ${p + q}. Check the signs.`, 1),
            trap(wrong[2], "One sign is off: the pair has to multiply and add to the right numbers at the same time.", 1),
            trap(wrong[3], `Take the ${g} out once, in front. Multiplied back out, that gives ${g * g}x², not ${g}x².`, 0),
          ]),
          explanation: [
            `every term divides by ${g}: ${quad(g, g * (p + q), g * p * q)} = ${g}(${quad(1, p + q, p * q)})`,
            `two numbers that multiply to ${p * q} and add to ${p + q}: ${p} and ${par(q)}`,
            `${quad(1, p + q, p * q)} = ${factor(p)}${factor(q)}`,
            `keep the ${g} in front: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // A rectangle's missing side.
        let p = nonZero(-8, 9);
        let q = nonZero(-8, 9);
        while (p === q || p + q === 0) q = nonZero(-8, 9);
        if (p < 0 && q < 0) p = -p;
        const area = quad(1, p + q, p * q);
        const answer = factor(q);
        const wrong = [factor(-q), factor(q + 1), factor(p * q), factor(p + q)].filter((w) => w !== answer);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A rectangle has area ${area} and width ${factor(p)}. Which expression is its length?`,
          hint: `Area = length × width, so the length is the other factor of ${area}.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(factor(-q), `Multiply it by ${factor(p)}: the constant comes out with the wrong sign.`, 1),
            trap(factor(q + 1), `Check: ${factor(p)} times that gives a different middle term from ${coef(p + q)}.`, 1),
            trap(factor(p * q), `The two numbers multiply to ${p * q}; each factor holds just one of them.`, 2),
            trap(factor(p + q), `The numbers add to ${p + q}; each factor holds just one of them.`, 2),
          ]),
          explanation: [
            `area = length × width, so ${area} = ${factor(p)} × length`,
            `two numbers that multiply to ${p * q} and add to ${p + q}: ${p} and ${par(q)}`,
            `${area} = ${factor(p)}${answer}`,
            `the length is the other factor: ${answer}`,
          ].join(" → "),
        };
      }
      // Roots of either sign; the middle term is never zero (that is a difference of squares).
      let p = kind === 0 ? randInt(1, 12) : nonZero(-9, 9);
      let q = kind === 0 ? randInt(2, 12) : nonZero(-9, 9);
      while (p + q === 0 || p === q) q = q + 1 === 0 ? 2 : q + 1;
      if (p > q) [p, q] = [q, p];
      const b = p + q;
      const c = p * q;
      const answer = `${factor(p)}${factor(q)}`;
      // Wrong pairs, none of which multiplies back out to the trinomial.
      const pairs: [number, number][] = [[-p, -q], [p - 1, q + 1], [p + 1, q - 1], [1, c], [p, -q], [-p, q]];
      const wrong = pairs
        .filter(([u, v]) => u !== 0 && v !== 0 && !(u + v === b && u * v === c))
        .map(([u, v]) => `${factor(Math.min(u, v))}${factor(Math.max(u, v))}`);
      const pairWhy = (u: number, v: number) =>
        u === -p && v === -q
          ? `Those two numbers multiply to ${c} but add to ${-b}, not ${b}: the signs are the other way round.`
          : u === 1 && v === c
            ? `1 and ${c} multiply to ${c} but add to ${c + 1}, not ${b}.`
            : (u === p && v === -q) || (u === -p && v === q)
              ? `One sign is off. The pair has to multiply to ${c} and add to ${b} at the same time; check both.`
              : `Those add to ${b} but do not multiply to ${c}. Both conditions have to hold.`;
      // The step each wrong pair fails: the product check (1) or the sum check (2).
      const pairStep = (u: number, v: number) => ((u === -p && v === -q) || (u === 1 && v === c) ? 2 : 1);
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Factor ${quad(1, b, c)}`,
        hint: `Find two numbers that multiply to ${c} and add to ${b}.`,
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(
          answer,
          pairs.filter(([u, v]) => u !== 0 && v !== 0).map(([u, v]) => trap(`${factor(Math.min(u, v))}${factor(Math.max(u, v))}`, pairWhy(u, v), pairStep(u, v)))
        ),
        explanation: [
          `find two numbers that multiply to ${c} and add to ${b}`,
          `${p} × ${par(q)} = ${c}`,
          `${p} + ${par(q)} = ${b}`,
          `so ${quad(1, b, c)} = ${answer}`,
        ].join(" → "),
      };
    }),

  "factoring-special": (seeds) =>
    fillToCount("factoring-special", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const n = randInt(2, 20);
      if (kind === 0 && i % 12 === 6) {
        // A rectangle's missing side, from a difference of squares.
        const nn = randInt(2, 12);
        const answer = `(x − ${nn})`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A rectangle has area x² − ${nn * nn} and width (x + ${nn}). Which expression is its length?`,
          hint: `Area = length × width. x² − ${nn * nn} is a difference of squares, so it splits into two brackets.`,
          answer,
          choices: mcChoices(answer, [`(x + ${nn})`, `(x − ${nn * nn})`, `(x + ${nn * nn})`, `(x − ${nn + 1})`]),
          traps: trapsFor(answer, [
            trap(`(x + ${nn})`, `Both brackets would be the same, and (x + ${nn})² has a middle term. A difference of squares has one plus and one minus.`, 1),
            trap(`(x − ${nn * nn})`, `Multiply it by (x + ${nn}): the x term would not cancel. Use ${nn}, the square root of ${nn * nn}.`, 2),
            trap(`(x + ${nn * nn})`, `That makes a different area. The number in the bracket is the square root of ${nn * nn}.`, 2),
            trap(`(x − ${nn + 1})`, `Check by multiplying by (x + ${nn}): the x terms would not cancel.`, 1),
          ]),
          explanation: [
            `area = length × width, so x² − ${nn * nn} = (x + ${nn}) × length`,
            `x² − ${nn * nn} is a difference of squares: A² − B² = (A + B)(A − B) with B = ${nn}`,
            `x² − ${nn * nn} = (x + ${nn})(x − ${nn})`,
            `the length is the other factor: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 0) {
        const answer = `(x + ${n})(x − ${n})`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor x² − ${n * n}`,
          hint: "A difference of squares: A² − B² = (A + B)(A − B).",
          answer,
          choices: mcChoices(answer, [`(x − ${n})²`, `(x + ${n})²`, `(x + ${n * n})(x − 1)`, "Cannot factor"]),
          traps: trapsFor(answer, [
            trap(`(x − ${n})²`, `(x − ${n})² multiplies out to x² − ${2 * n}x + ${n * n}: a middle term, and a plus at the end. A difference of squares has neither.`, 1),
            trap(`(x + ${n})²`, `(x + ${n})² multiplies out to x² + ${2 * n}x + ${n * n}: a middle term, and a plus at the end. A difference of squares has neither.`, 1),
            trap(`(x + ${n * n})(x − 1)`, `Multiply that out and the middle terms do not cancel. Take the square root of each term instead: √x² and √${n * n}.`, 0),
            trap("Cannot factor", "Every difference of squares factors: A² − B² = (A + B)(A − B).", 1),
          ]),
          explanation: [
            `x² = (x)² and ${n * n} = ${n}²`,
            `a difference of squares: A² − B² = (A + B)(A − B), with A = x and B = ${n}`,
            `x² − ${n * n} = ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        const answer = `(x + ${n})²`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor x² + ${2 * n}x + ${n * n}`,
          hint: "A perfect square trinomial: A² + 2AB + B² = (A + B)².",
          answer,
          choices: mcChoices(answer, [`(x − ${n})²`, `(x + ${n})(x − ${n})`, `(x + ${2 * n})(x + 1)`]),
          traps: trapsFor(answer, [
            trap(`(x − ${n})²`, `The middle term is +${2 * n}x, so both signs inside the square are plus.`, 1),
            trap(`(x + ${n})(x − ${n})`, `That multiplies out to x² − ${n * n}: no middle term, and a minus. This trinomial has a middle term and +${n * n}.`, 2),
            trap(`(x + ${2 * n})(x + 1)`, `Those numbers add to ${2 * n + 1}, not ${2 * n}, and multiply to ${2 * n}, not ${n * n}.`, 0),
          ]),
          explanation: `x² = (x)² and ${n * n} = ${n}² → the middle term checks: 2 × x × ${n} = ${2 * n}x, with a plus → A² + 2AB + B² = (A + B)², so it is ${answer}`,
        };
      }
      if (kind === 2) {
        const answer = `(x − ${n})²`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor x² − ${2 * n}x + ${n * n}`,
          hint: "A perfect square trinomial: A² − 2AB + B² = (A − B)².",
          answer,
          choices: mcChoices(answer, [`(x + ${n})²`, `(x + ${n})(x − ${n})`, `(x − ${2 * n})(x − 1)`]),
          traps: trapsFor(answer, [
            trap(`(x + ${n})²`, `The middle term is −${2 * n}x, so the square is of a difference: (x − ${n}).`, 1),
            trap(`(x + ${n})(x − ${n})`, `That has no middle term and a negative constant. This trinomial has a middle term and +${n * n}.`, 2),
            trap(`(x − ${2 * n})(x − 1)`, `Those numbers add to ${2 * n + 1}, not ${2 * n}, and multiply to ${2 * n}, not ${n * n}.`, 0),
          ]),
          explanation: `x² = (x)² and ${n * n} = ${n}² → the middle term checks: 2 × x × ${n} = ${2 * n}x, with a minus → A² − 2AB + B² = (A − B)², so it is ${answer}`,
        };
      }
      if (kind === 4) {
        // A common factor, then a difference of squares.
        const g = pick([2, 3, 5]);
        const m = randInt(2, 9);
        const answer = `${g}(x + ${m})(x − ${m})`;
        const wrong = [`(x + ${m})(x − ${m})`, `${g}(x − ${m})²`, `(${g}x + ${m})(x − ${m})`, `${g}(x + ${m})²`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor completely: ${g}x² − ${g * m * m}`,
          hint: `Both terms divide by ${g}: take it out first. What is left is a difference of squares.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `The ${g} taken out stays in front.`, 2),
            trap(wrong[1], "A squared binomial has a middle term when multiplied out. A difference of squares does not.", 1),
            trap(wrong[2], `Multiply it back out: the middle terms do not cancel. Take out the ${g} first.`, 0),
            trap(wrong[3], "A squared binomial has a middle term and a plus at the end. This has neither.", 1),
          ]),
          explanation: `both terms divide by ${g}: ${g}x² − ${g * m * m} = ${g}(x² − ${m * m}) → ${m * m} = ${m}², so x² − ${m * m} = (x + ${m})(x − ${m}) → keep the ${g} in front: ${answer}`,
        };
      }
      if (kind === 5) {
        // A difference of squares twice over.
        const m = randInt(1, 3);
        const m2 = m * m;
        const m4 = m2 * m2;
        const answer = `(x² + ${m2})(x + ${m})(x − ${m})`;
        const wrong = [`(x² + ${m2})(x − ${m})²`, `(x + ${m})²(x − ${m})²`, `(x² − ${m2})²`, `(x² + ${m2})²`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Factor completely: x⁴ − ${m4}`,
          hint: `x⁴ − ${m4} = (x²)² − ${m2}², a difference of squares. Then look at each factor again: one of them factors more.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `x² − ${m2} is a difference of squares: (x + ${m})(x − ${m}), not (x − ${m})².`, 1),
            trap(wrong[1], `x² + ${m2} is a sum of squares, which stays as it is.`, 1),
            trap(wrong[2], "A difference of squares factors into a sum times a difference, not a square.", 0),
            trap(wrong[3], "The two factors are a sum and a difference: x² + and x² −.", 0),
          ]),
          explanation: `x⁴ − ${m4} = (x² + ${m2})(x² − ${m2}) → x² − ${m2} = (x + ${m})(x − ${m}) → ${answer}`,
        };
      }
      const a = randInt(2, 4);
      // a and m share no factor, so the answer is factored all the way.
      let m = n;
      while (gcd(a, m) > 1) m += 1;
      const answer = `(${a}x + ${m})(${a}x − ${m})`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Factor ${a * a}x² − ${m * m}`,
        hint: `Write each term as a square: ${a * a}x² = (${a}x)² and ${m * m} = ${m}². Then A² − B² = (A + B)(A − B).`,
        answer,
        choices: mcChoices(answer, [`(${a}x − ${m})²`, `(${a}x + ${m})²`, `(${a * a}x + ${m})(x − ${m})`, "Cannot factor"]),
        traps: trapsFor(answer, [
          trap(`(${a}x − ${m})²`, "A squared binomial has a middle term when multiplied out. A difference of squares does not.", 1),
          trap(`(${a}x + ${m})²`, "A squared binomial has a middle term when multiplied out. A difference of squares does not.", 1),
          trap(`(${a * a}x + ${m})(x − ${m})`, `Take the square root of each term: √(${a * a}x²) = ${a}x, not ${a * a}x.`, 0),
          trap("Cannot factor", `It factors: ${a * a}x² − ${m * m} = (${a}x)² − ${m}², a difference of squares.`, 1),
        ]),
        explanation: `${a * a}x² = (${a}x)² and ${m * m} = ${m}² → A² − B² = (A + B)(A − B), with A = ${a}x and B = ${m} → ${a * a}x² − ${m * m} = ${answer}`,
      };
    }),
};
