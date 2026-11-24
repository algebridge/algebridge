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

/** Made-up but plain scenes where an amount is multiplied by the same number each step. */
const EXP_SCENES = [
  { sub: "A video", unit: "day", yUnit: "thousand views", things: "the views", at: (a: number) => `a video has ${a} thousand views`, def: (f: string) => `A video has y thousand views x days after it is posted, where y = ${f}.` },
  { sub: "A culture", unit: "hour", yUnit: "thousand cells", things: "the cells", at: (a: number) => `a bacteria culture has ${a} thousand cells`, def: (f: string) => `A bacteria culture has y thousand cells x hours after it is set up, where y = ${f}.` },
  { sub: "An ant colony", unit: "week", yUnit: "hundred ants", things: "the ants", at: (a: number) => `an ant colony has ${a} hundred ants`, def: (f: string) => `An ant colony has y hundred ants x weeks after the first count, where y = ${f}.` },
];
const DECAY_SCENES = [
  { def: (f: string) => `A puddle is y cm deep x hours after the rain stops, where y = ${f}.` },
  { def: (f: string) => `A used car is worth y thousand dollars x years after it is bought, where y = ${f}.` },
];

/** Algebra 1, unit exponential-growth-decay: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "exponential-functions": (seeds) =>
    fillToCount("exponential-functions", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const a = randInt(2, 6);
      let b = randInt(2, 5);
      if (b === a) b = a === 5 ? 3 : a + 1;
      const scene = EXP_SCENES[randInt(0, EXP_SCENES.length - 1)];
      const U = scene.unit;
      if (kind === 0) {
        const answer = `y = ${a}(${b})^x`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `At ${U} 0, ${scene.at(a)}, and ${scene.things} are multiplied by ${b} each ${U}. Which is an exponential function for y, the ${scene.yUnit} after x ${U}s?`,
          hint: "In y = a(b)^x, a is the starting amount and b is what it is multiplied by each step.",
          answer,
          choices: mcChoices(answer, [`y = ${b}(${a})^x`, `y = ${lin(a, b)}`, `y = ${lin(b, a)}`, `y = ${a}x^${b}`]),
          traps: trapsFor(answer, [
            trap(`y = ${b}(${a})^x`, "The starting amount and the multiplier traded places. In y = a(b)^x, a is where it starts and b is what it multiplies by.", 0),
            trap(`y = ${lin(a, b)}`, `That is a line: it adds the same amount each ${U}. Here the amount is multiplied each ${U}, so x belongs in the exponent.`, 2),
            trap(`y = ${lin(b, a)}`, `That is a line: it adds the same amount each ${U}. Here the amount is multiplied each ${U}, so x belongs in the exponent.`, 2),
            trap(`y = ${a}x^${b}`, `Multiplying by ${b} each ${U} is ${b}^x: x is the exponent, not the base.`, 2),
          ]),
          explanation: `the starting amount is a = ${a} → the number it is multiplied by each ${U} is b = ${b} → put them in y = a(b)^x: ${answer}`,
        };
      }
      if (kind === 1) {
        const decay = randInt(0, 1) === 1;
        const base = decay ? pick(["0.5", "0.8", "0.25", "0.9"]) : pick(["1.5", "2", "3", "1.2"]);
        const dscene = decay ? DECAY_SCENES[randInt(0, DECAY_SCENES.length - 1)] : scene;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${dscene.def(`${a}(${base})^x`)} Is this exponential growth (it keeps getting bigger) or decay (it keeps getting smaller)?`,
          hint: "Look at the base: more than 1 grows, between 0 and 1 decays.",
          answer: decay ? "Decay" : "Growth",
          choices: mcChoices(decay ? "Decay" : "Growth", ["Growth", "Decay", "Neither"]),
          traps: trapsFor(decay ? "Decay" : "Growth", [
            trap(decay ? "Growth" : "Decay", `Look at the base, ${base}: a base more than 1 grows, a base between 0 and 1 decays.`, 1),
            trap("Neither", "A base other than 1 always does one or the other: more than 1 grows, between 0 and 1 decays.", 1),
          ]),
          explanation: `the base, the number raised to x, is ${base} → ${base} is ${decay ? "between 0 and 1, so each step keeps only part of the amount and it decays" : "more than 1, so each step makes the amount bigger and it grows"}.`,
        };
      }
      if (kind === 3) {
        // The function through two points: its start and its multiplier.
        const answer = `y = ${a}(${b})^x`;
        const wrong = [`y = ${b}(${a})^x`, `y = ${a}(${a * b})^x`, `y = ${a * b}(${b})^x`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `At ${U} 0, ${scene.at(a)}. At ${U} 1 it has ${a * b} ${scene.yUnit}. So its graph passes through (0, ${a}) and (1, ${a * b}). Which is an exponential function for y, the ${scene.yUnit} after x ${U}s?`,
          hint: "At x = 0 an exponential is its starting value. From x = 0 to x = 1 it multiplies once by the base.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `At x = 0 the function equals its starting value, ${a}: that is the number in front.`, 0),
            trap(wrong[1], `${a * b} is the value at x = 1, not the multiplier. Divide: ${a * b} ÷ ${a}.`, 1),
            trap(wrong[2], `The value at x = 0 is the starting value, so the number in front is ${a}.`, 0),
          ]),
          explanation: `At x = 0, y = ${a}, so a = ${a} → from ${U} 0 to ${U} 1 it goes from ${a} to ${a * b}: ${a * b} ÷ ${a} = ${b}, so b = ${b} → ${answer}`,
        };
      }
      if (kind === 4) {
        // Which x gives this y?
        const x = randInt(2, b <= 3 ? 5 : 4);
        const y = a * b ** x;
        return {
          id: "",
          type: "numeric",
          prompt: `${scene.def(`${a}(${b})^x`)} After how many ${U}s does it have ${usNum(y)} ${scene.yUnit}?`,
          hint: `Divide by ${a} first, then ask how many ${b}s multiply to what is left.`,
          answer: x,
          traps: trapsFor(x, [
            trap(y / a, `${usNum(y / a)} is ${b}^x. The question asks for the exponent x, the number of ${U}s.`, 2),
            trap(Math.round((y / (a * b)) * 100) / 100, `${b}^x is ${b} multiplied by itself x times, not ${b} times x.`, 2),
            trap(x + 1, `Count the ${b}s in ${usNum(y / a)} again.`, 2),
          ]),
          explanation: `${a}(${b})^x = ${usNum(y)} → divide both sides by ${a}: ${b}^x = ${usNum(y / a)} → count the ${b}s: ${b}^${x} = ${usNum(y / a)}, so x = ${x} ${U}s`,
        };
      }
      if (kind === 5) {
        // How much bigger, without working out either value.
        const x1 = randInt(0, 3);
        const gap = b === 2 ? randInt(2, 5) : randInt(2, 3);
        const x2 = x1 + gap;
        return {
          id: "",
          type: "numeric",
          prompt: `${scene.def(`${a}(${b})^x`)} How many times as big is y at ${U} ${x2} as at ${U} ${x1}?`,
          hint: `From ${U} ${x1} to ${U} ${x2}, the amount is multiplied by ${b} once for each step.`,
          answer: b ** gap,
          traps: trapsFor(b ** gap, [
            trap(b * gap, `It is multiplied by ${b} ${gap} times over: ${b}^${gap}, not ${b} × ${gap}.`, 2),
            trap(a * b ** gap, `The starting amount ${a} cancels when you compare the two.`, 0),
            trap(a * b ** x2 - a * b ** x1, "That is how much bigger, as a difference. Times as big means divide.", 0),
          ]),
          explanation: `times as big means divide, and the ${a}s cancel: y at ${U} ${x2} ÷ y at ${U} ${x1} = ${b}^${x2} ÷ ${b}^${x1} → dividing subtracts the exponents: ${b}^${gap} → ${b}^${gap} = ${b ** gap}`,
        };
      }
      const x = randInt(1, 4);
      return {
        id: "",
        type: "numeric",
        prompt: `${scene.sub} has y = ${a}(${b})^x ${scene.yUnit} after x ${U}s. How many ${scene.yUnit} after ${x} ${x === 1 ? U : `${U}s`}?`,
        hint: `Work out ${b}^${x} first, then multiply by ${a}.`,
        answer: a * b ** x,
        traps: trapsFor(a * b ** x, [
          trap((a * b) ** x, `Only the base ${b} is raised to the power: ${a} × ${b}^${x}, not (${a} × ${b})^${x}.`, 1),
          trap(a * b * x, `${b}^${x} is ${b} multiplied by itself ${x} times, not ${b} × ${x}.`, 1),
          trap(a + b ** x, `The ${a} multiplies ${b}^${x}; it is not added on.`, 2),
        ]),
        explanation: `put ${x} in for x: y = ${a}(${b})^${x} → do the power first: ${b}^${x} = ${b ** x} → then multiply: ${a} × ${b ** x} = ${a * b ** x} ${scene.yUnit}`,
      };
    }),

  "exponential-growth": (seeds) =>
    fillToCount("exponential-growth", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 4;
      if (kind === 1) {
        // Bacteria doubling on a schedule.
        const every = pick([15, 20, 30, 60]);
        const hours = every === 60 ? randInt(3, 8) : every === 30 ? randInt(2, 4) : every === 20 ? randInt(1, 2) : 2;
        const doublings = (hours * 60) / every;
        const start = pick([50, 75, 100, 120, 150, 200, 250]);
        const count = start * 2 ** doublings;
        return {
          id: "",
          type: "numeric",
          prompt: `A colony of ${start} bacteria doubles every ${every} minutes. How many bacteria are there after ${hours === 1 ? "1 hour" : `${hours} hours`}?`,
          hint: `Count the doublings first: ${hours * 60} minutes ÷ ${every}. Then multiply ${start} by 2 that many times.`,
          answer: count,
          traps: trapsFor(count, [
            trap(start * 2 * doublings, `Doubling ${doublings} times is × 2^${doublings}, not × (2 × ${doublings}).`, 1),
            trap(start * 2 ** hours, `It doubles every ${every} minutes, not every hour: that is ${doublings} doublings.`, 0),
            trap(start * 2 ** (doublings - 1), "One doubling short: count them again.", 0),
          ]),
          explanation: `count the doublings: ${hours * 60} minutes ÷ ${every} = ${doublings} → doubling ${doublings} times multiplies by 2^${doublings} = ${2 ** doublings} → ${start} × ${2 ** doublings} = ${usNum(count)}`,
        };
      }
      if (kind === 2) {
        // A town growing by a percent, rounded to whole people.
        const P = 500 * randInt(10, 40);
        const r = pick([2, 3, 4, 5]);
        const y = randInt(2, 5);
        const num = P * (100 + r) ** y;
        const den = 100 ** y;
        const people = Math.floor((2 * num + den) / (2 * den));
        return {
          id: "",
          type: "numeric",
          prompt: `A town of ${usNum(P)} people grows by ${r}% each year. About how many people live there after ${y} years? (round to the nearest whole number)`,
          hint: `Each year multiplies the population by 1.0${r}. Use ${usNum(P)} × (1.0${r})^${y}.`,
          answer: people,
          decimalPlaces: 0,
          traps: trapsFor(people, [
            trap(Math.round(P * (1 + (r * y) / 100)), `Growth compounds: each year's ${r}% is of the new, bigger total. Multiply by 1.0${r} once a year.`, 1),
            trap(Math.round((P * r * y) / 100), "That is the growth alone, and simple growth at that. The question asks for the whole population.", 1),
            trap(Math.round(P * (1.0 + r / 100) ** (y - 1)), "One year short: count the years again.", 1),
          ]),
          explanation: `each year keeps the whole town and adds ${r}%: the factor is 1.0${r} → multiply once a year: ${usNum(P)} × 1.0${r}^${y} ≈${fmtNum(Math.round((num / den) * 100) / 100)} → about ${usNum(people)} people`,
        };
      }
      const principal = randInt(5, 20) * 100;
      const pct = [3, 4, 5, 6][Math.floor(i / 4) % 4];
      const years = randInt(2, 4);
      // Whole-number arithmetic in cents, so a value that ends in half a cent rounds up as it should.
      const cents = Math.round((principal * (100 + pct) ** years) / 100 ** (years - 1));
      const value = cents / 100;
      const factor = (100 + pct) / 100;
      if (kind === 3) {
        // The interest alone.
        const interest = (cents - principal * 100) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `$${principal} is invested at ${pct}% annual interest compounded annually (each year's interest is added to the balance). How much interest does it earn in ${years} years? (round to the hundredths place, the nearest cent)`,
          hint: `Find the value first, ${principal}(${factor})^${years}, then take off the $${principal} that was put in.`,
          answer: interest,
          decimalPlaces: 2,
          traps: trapsFor(interest, [
            trap(value, `That is the whole value. Take off the $${principal} that was put in to leave the interest.`, 2),
            trap((principal * pct * years) / 100, "That is simple interest. Compounding earns interest on the interest too.", 1),
            trap(Math.round(principal * (factor - 1) * 100) / 100, "That is one year's interest. The money grows for every year.", 1),
          ]),
          explanation: `the factor is 1 + ${pct / 100} = ${factor} → the value: $${principal} × ${factor}^${years} ≈ $${money(value)} → the interest is the value minus what was put in: $${money(value)} − $${principal} = $${money(interest)}`,
        };
      }
      return {
        id: "",
        type: "numeric",
        prompt: `$${principal} invested at ${pct}% annual interest compounded annually (each year's interest is added to the balance). Value after ${years} years? (round to the hundredths place, the nearest cent)`,
        hint: `Use ${principal}(${factor})^${years}`,
        answer: value,
        decimalPlaces: 2,
        traps: trapsFor(value, [
          trap(principal * (1 + (pct * years) / 100), `Compound interest multiplies by ${factor} every year: ${factor}^${years}, not ${factor} × ${years} or ${pct}% × ${years}.`, 1),
          trap((principal * pct * years) / 100, "That is interest only, and simple interest at that. The value keeps the principal, and each year's interest is on the new total.", 1),
          trap(principal * (pct / 100) ** years, `The factor is 1 + the rate, ${factor}: the money keeps its whole self and adds ${pct}%.`, 0),
          trap(value - principal, "That is the interest earned. The question asks for the value, principal included.", 1),
        ]),
        explanation: `the money keeps itself and adds ${pct}%: the factor is 1 + ${pct / 100} = ${factor} → multiply once a year: $${principal} × ${factor}^${years} ≈ $${money(value)}`,
      };
    }),

  "exponential-decay": (seeds) =>
    fillToCount("exponential-decay", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 4;
      if (kind === 1) {
        // A half-life.
        const dose = pick([80, 100, 160, 200, 240, 300, 400, 500]);
        const every = pick([4, 6, 8, 12]);
        const halvings = randInt(2, 4);
        const left = dose / 2 ** halvings;
        const whole = Number.isInteger(left);
        return {
          id: "",
          type: "numeric",
          prompt: `A ${dose} mg dose of medicine is half gone every ${every} hours. How many mg are left after ${every * halvings} hours?${whole ? "" : " Write your answer as a decimal."}`,
          hint: `Count the halvings: ${every * halvings} ÷ ${every}. Then halve ${dose} that many times.`,
          answer: left,
          traps: trapsFor(left, [
            trap(dose / (2 * halvings), `Halving ${halvings} times divides by 2^${halvings}, not by 2 × ${halvings}.`, 1),
            trap(dose / 2 ** (halvings - 1), "One halving short: count them again.", 0),
            trap(dose - left, "That is how much is gone. The question asks what is left.", 2),
          ]),
          explanation: `count the halvings: ${every * halvings} ÷ ${every} = ${halvings} → halving ${halvings} times multiplies by (1/2)^${halvings} = 1/${2 ** halvings} → ${dose} ÷ ${2 ** halvings} = ${fmtNum(left)} mg`,
        };
      }
      if (kind === 2) {
        // The value lost, not the value left.
        const v = 100 * randInt(4, 15);
        const pct = [10, 15, 20, 25][randInt(0, 3)];
        const y = randInt(2, 3);
        const keptNum = v * (100 - pct) ** y;
        const den = 100 ** y;
        const lostNum = v * den - keptNum;
        const lost = Math.floor((2 * lostNum + den) / (2 * den));
        return {
          id: "",
          type: "numeric",
          prompt: `A phone worth $${usNum(v)} loses ${pct}% of its value each year. How much value has it lost after ${y} years? (round to the nearest whole dollar)`,
          hint: `Find what it is worth first: ${usNum(v)} × ${(100 - pct) / 100}^${y}. The loss is the price minus that.`,
          answer: lost,
          decimalPlaces: 0,
          traps: trapsFor(lost, [
            trap(Math.round(keptNum / den), "That is what the phone is still worth. Subtract it from the price to get the loss.", 2),
            trap(Math.round((v * pct * y) / 100), `Each year takes ${pct}% of what is left, not of the first price.`, 1),
            trap(Math.round((v * pct) / 100), "That is the first year's loss only.", 1),
          ]),
          explanation: `the factor is 1 − ${pct / 100} = ${(100 - pct) / 100} → still worth: $${usNum(v)} × ${(100 - pct) / 100}^${y} = $${money(keptNum / den)} → the loss is the price minus that:$${usNum(v)} − $${money(keptNum / den)} ≈ $${usNum(lost)}`,
        };
      }
      if (kind === 3) {
        // When does it first drop under half?
        const pct = pick([10, 15, 20, 25, 30]);
        const keep = (100 - pct) / 100;
        let n = 1;
        while (keep ** n >= 0.5) n += 1;
        const price = 1000 * randInt(12, 40);
        return {
          id: "",
          type: "numeric",
          prompt: `A car that cost $${usNum(price)} loses ${pct}% of its value each year. After how many full years is it first worth less than half of what it cost?`,
          hint: `Each year multiplies the value by ${keep}. Keep multiplying until you go under $${usNum(price / 2)}.`,
          answer: n,
          traps: trapsFor(n, [
            trap(Math.ceil(50 / pct), `${pct}% a year of the first price would take that long, but each year's loss is of what is left, which shrinks.`, 1),
            trap(n - 1, `After ${n - 1} years it is still worth half or more. Check the year after.`, 0),
            trap(n + 1, `It already dips under half a year earlier. Check year ${n}.`, 1),
          ]),
          explanation: `${keep}^${n - 1} ≈ ${fmtNum(Math.round(keep ** (n - 1) * 1000) / 1000)} (still half or more) → ${keep}^${n} ≈ ${fmtNum(Math.round(keep ** n * 1000) / 1000)} (under half) → ${n} years`,
        };
      }
      const value0 = randInt(10, 30) * 1000;
      const pct = [10, 12, 15, 20][Math.floor(i / 4) % 4];
      const years = randInt(1, 3);
      // Exact: whole numbers until the one division, so a value ending in .50 rounds up.
      const exact = (value0 * (100 - pct) ** years) / 100 ** years;
      const rounded = Math.round(exact);
      const factor = (100 - pct) / 100;
      return {
        id: "",
        type: "numeric",
        prompt: `A car worth $${usNum(value0)} loses ${pct}% of its value each year. What is it worth after ${years} ${years === 1 ? "year" : "years"}? (round to the nearest whole dollar)`,
        hint: `Multiply by ${factor} once for each year.`,
        answer: rounded,
        decimalPlaces: 0,
        traps: trapsFor(rounded, [
          trap(Math.round(value0 * (pct / 100) ** years), `The car keeps ${100 - pct}% of its value each year, so the factor is ${factor}, not the ${pct}% it loses.`, 0),
          trap(Math.round(value0 * (1 - (pct * years) / 100)), `Each year takes ${pct}% of what is left, not of the original price: multiply by ${factor} once per year.`, 1),
          trap(Math.round((value0 * pct * years) / 100), "That is what was lost. The question asks what the car is still worth.", 1),
          trap(Math.round(value0 - exact), "That is the value lost. The question asks what is left.", 1),
        ]),
        explanation: `the car keeps ${100 - pct}% each year: the factor is 1 − ${pct / 100} = ${factor} → multiply once a year: $${usNum(value0)} × ${factor}^${years} = $${money(exact)} → round to the nearest dollar: $${usNum(rounded)}`,
      };
    }),
};
