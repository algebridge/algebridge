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

/** A line told as a story: b is the start, m the change per x. The last three fall. */
interface FormScene {
  lead: string;
  ydesc: string;
  xunit: string;
  slopeMean: string;
  intMean: string;
  m: number[];
  b: number[];
  fall?: boolean;
  full?: number;
}
const FORM_SCENES: FormScene[] = [
  { lead: "A plumber charges a call-out fee plus an hourly rate.", ydesc: "bill in dollars", xunit: "hours", slopeMean: "the price per hour", intMean: "the call-out fee", m: [30, 35, 40, 45, 50], b: [20, 25, 30, 40, 50] },
  { lead: "A gym charges a joining fee plus a monthly price.", ydesc: "total paid in dollars", xunit: "months", slopeMean: "the price per month", intMean: "the joining fee", m: [15, 20, 25, 30, 40], b: [20, 25, 30, 40, 50] },
  { lead: "Leo has some money saved and adds the same amount each week.", ydesc: "savings in dollars", xunit: "weeks", slopeMean: "dollars added per week", intMean: "the savings now", m: [5, 8, 10, 12, 15], b: [10, 20, 30, 40, 50] },
  { lead: "Snow is falling on a lawn that already has some snow on it.", ydesc: "snow depth in cm", xunit: "hours", slopeMean: "cm added per hour", intMean: "the depth at the start", m: [2, 3, 4], b: [3, 5, 8, 10] },
  { lead: "A pool is draining at a steady rate.", ydesc: "gallons left", xunit: "minutes", slopeMean: "change in gallons per minute", intMean: "the gallons at the start", m: [-20, -25, -40], b: [], fall: true },
  { lead: "A full phone battery drains steadily.", ydesc: "battery percent", xunit: "hours", slopeMean: "change in percent per hour", intMean: "the level at the start", m: [-4, -5, -10], b: [], fall: true, full: 100 },
];

/** Algebra 1, unit forms-linear-equations: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "slope-intercept": (seeds) =>
    fillToCount("slope-intercept", seeds, PROBLEMS_PER_SKILL, (i) => {
      // 7 in 10 cards are a real line (a fee plus a price, a drain, a pool, a ride-share); the plain symbol cards fill the rest.
      const slot = ["S1", "S2", "S3", "pool", "P", "ride", "S1", "S2", "P", "P"][i % 10];
      const plainAt = (Math.floor(i / 10) * 3 + (i % 10 === 4 ? 0 : i % 10 === 8 ? 1 : 2)) % 5;
      const kind = slot === "pool" ? 4 : slot === "ride" ? 5 : slot === "P" ? [3, 0, 6, 1, 2][plainAt] : -1;
      if (slot === "S1" || slot === "S2" || slot === "S3") {
        const sc = pick(FORM_SCENES);
        const sm = pick(sc.m);
        const sb = sc.fall ? (sc.full ?? Math.abs(sm) * randInt(6, 16)) : pick(sc.b);
        const sx1 = sc.fall ? randInt(1, 3) : randInt(1, 6);
        const run = randInt(1, 3);
        const sy1 = sm * sx1 + sb;
        const sx2 = sx1 + run;
        const sy2 = sm * sx2 + sb;
        const eq = `y = ${lin(sm, sb)}`;
        const axes = `(x = ${sc.xunit}, y = ${sc.ydesc})`;
        if (slot === "S1") {
          const pairs: [number, number][] = [[sb, sm], [-sm, sb], [sm, -sb], [sm, sb + 5]];
          return {
            id: "",
            type: "multiple-choice",
            prompt: `${sc.lead} Its graph ${axes} has slope ${sm} (${sc.slopeMean}) and y-intercept ${sb} (${sc.intMean}). Which equation is it?`,
            hint: "Use y = mx + b: m, the number multiplying x, is the slope. b, added on its own, is the y-intercept.",
            answer: eq,
            choices: mcChoices(eq, pairs.map(([pm, pb]) => `y = ${lin(pm, pb)}`)),
            traps: trapsFor(eq, [
              trap(`y = ${lin(sb, sm)}`, `The two numbers traded places. ${sc.slopeMean} multiplies x; ${sc.intMean} stands on its own.`, 1),
              trap(`y = ${lin(-sm, sb)}`, "The slope's sign is off. Keep m exactly as given.", 1),
              trap(`y = ${lin(sm, -sb)}`, "The y-intercept's sign is off. Keep b exactly as given.", 2),
            ]),
            explanation: [`slope-intercept form is y = mx + b`, `the slope m = ${sm} multiplies x`, `the y-intercept b = ${sb} goes on the end: ${eq}`].join(" → "),
          };
        }
        if (slot === "S2") {
          return {
            id: "",
            type: "numeric",
            prompt: `${sc.lead} Its graph ${axes} has slope ${sm} (${sc.slopeMean}) and passes through (${sx1}, ${sy1}). What is the y-intercept (${sc.intMean})?`,
            hint: `Put the point and the slope into y = mx + b: ${sy1} = ${sm}(${sx1}) + b. Solve for b.`,
            answer: sb,
            traps: trapsFor(sb, [
              trap(sy1 + sm * sx1, `${sm} times ${sx1} is ${sm * sx1}. Moving it across changes its sign: b = ${sy1} − (${sm * sx1}).`, 2),
              trap(sy1, `${sy1} is the point's y-value. The y-intercept is the value where x = 0.`, 0),
              trap(sy1 - sm, `Multiply the slope by the point's x, ${sx1}, before subtracting.`, 1),
            ]),
            explanation: `${sy1} = ${sm}(${sx1}) + b → ${sy1} = ${sm * sx1} + b → b = ${sy1} − ${par(sm * sx1)} = ${sb}`,
          };
        }
        const cands: [number, number][] = [[sm, sy1], [-sm, sb], [sm, -sb], [sm, sb + sm]];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${sc.lead} The points (${sx1}, ${sy1}) and (${sx2}, ${sy2}) are on its graph ${axes}. Which equation is it?`,
          hint: sx1 === 0
            ? `Find the slope from the two points first. Then look at (0, ${sy1}): its x is 0, so it is the y-intercept, b = ${sy1}.`
            : "Find the slope from the two points first. Then put one point into y = mx + b to find b. If a point has x = 0, its y is already b.",
          answer: eq,
          choices: mcChoices(eq, cands.map(([pm, pb]) => `y = ${lin(pm, pb)}`)),
          traps: trapsFor(eq, [
            trap(`y = ${lin(sm, sy1)}`, `${sy1} is a point's y-value, not the y-intercept (unless x = 0). Solve for b.`, 2),
            trap(`y = ${lin(-sm, sb)}`, "The slope's sign is off: subtract in the same order on top and bottom.", 0),
            trap(`y = ${lin(sm, -sb)}`, "The slope is right. Check the sign when you solve for b.", 2),
            trap(`y = ${lin(sm, sb + sm)}`, "The slope is right. Put a point in and solve for b carefully.", 2),
          ]),
          explanation: [
            `m = (${sy2} − ${par(sy1)}) ÷ (${sx2} − ${par(sx1)}) = ${sy2 - sy1} ÷ ${run} = ${sm}`,
            `put (${sx1}, ${sy1}) into y = mx + b: ${sy1} = ${sm}(${sx1}) + b`,
            `${sy1} = ${sm * sx1} + b, so b = ${sy1} − ${par(sm * sx1)} = ${sb}`,
            eq,
          ].join(" → "),
        };
      }
      const m = nonZero(-5, 5);
      const b = randInt(-6, 6);
      if (kind === 0) {
        const eq = `y = ${lin(m, b)}`;
        // Wrong lines as (slope, intercept) pairs, so none can be the right line written differently.
        const pairs: [number, number][] = [[b, m], [-m, b], [m, -b], [m, b + 2], [-m, -b], [m, b - 3]];
        const wrong = pairs.filter(([pm, pb]) => !(pm === m && pb === b)).map(([pm, pb]) => `y = ${lin(pm, pb)}`);
        const pairWhy = (pm: number, pb: number) =>
          pm === b && pb === m
            ? "Slope and y-intercept traded places: the slope is the number multiplying x, and the y-intercept stands on its own."
            : pm === -m && pb === -b
              ? "Both signs are off. y = mx + b takes m and b exactly as given."
              : pm === -m
                ? "The slope's sign is off. Keep m exactly as given."
                : pb === -b
                  ? "The y-intercept's sign is off. Keep b exactly as given."
                  : "The slope is right; the constant on the end is not the y-intercept that was given.";
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which equation has slope ${m} and y-intercept ${b}?`,
          hint: "Use y = mx + b: m is the slope, b is the y-intercept.",
          answer: eq,
          choices: mcChoices(eq, wrong),
          traps: trapsFor(eq, pairs.map(([pm, pb]) => trap(`y = ${lin(pm, pb)}`, pairWhy(pm, pb), pm === b && pb === m ? 1 : pm === -m ? 1 : 2))),
          explanation: [
            `slope-intercept form is y = mx + b`,
            `the slope m = ${m} multiplies x: y = ${coef(m)} + b`,
            `the y-intercept b = ${b} goes on the end: ${eq}`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        // The y-intercept from a slope and a point.
        const x1 = nonZero(-5, 5);
        const y1 = m * x1 + b;
        return {
          id: "",
          type: "numeric",
          prompt: `A line has slope ${m} and passes through (${x1}, ${y1}). What is its y-intercept?`,
          hint: `Put the point and the slope into y = mx + b: ${y1} = ${m}(${x1}) + b. Solve for b.`,
          answer: b,
          traps: trapsFor(b, [
            trap(y1 + m * x1, `${m} times ${x1} is ${m * x1}. Moving it across changes its sign: b = ${y1} − (${m * x1}).`, 2),
            trap(y1, `${y1} is the point's y. The y-intercept is where x = 0.`, 0),
            trap(y1 - m, `Multiply the slope by the point's x, ${x1}, before subtracting.`, 1),
          ]),
          explanation: `${y1} = ${m}(${x1}) + b → ${y1} = ${m * x1} + b → b = ${y1} − ${par(m * x1)} = ${b}`,
        };
      }
      if (kind === 2) {
        // The whole equation from two points.
        const x1 = randInt(-4, 3);
        const run = randInt(1, 4);
        const x2 = x1 + run;
        const y1 = m * x1 + b;
        const y2 = m * x2 + b;
        const eq = `y = ${lin(m, b)}`;
        const cands: [number, number][] = [[m, y1], [-m, b], [m, -b], [1 / m, b], [m, b + m]];
        const wrong = cands.filter(([pm, pb]) => !(pm === m && pb === b) && Number.isInteger(pm)).map(([pm, pb]) => `y = ${lin(pm, pb)}`);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A line passes through (${x1}, ${y1}) and (${x2}, ${y2}). Which equation is it?`,
          hint: x1 === 0
            ? `Find the slope from the two points first. Then look at (0, ${y1}): its x is 0, so it is the y-intercept, b = ${y1}.`
            : "Find the slope from the two points first. Then put one point into y = mx + b to find b. If a point has x = 0, its y is already b.",
          answer: eq,
          choices: mcChoices(eq, wrong),
          traps: trapsFor(eq, [
            trap(`y = ${lin(m, y1)}`, `${y1} is a point's y-value, not the y-intercept (unless x = 0). Solve for b.`, 2),
            trap(`y = ${lin(-m, b)}`, "The slope's sign is off: subtract in the same order on top and bottom.", 0),
            trap(`y = ${lin(m, -b)}`, "The slope is right. Check the sign when you solve for b.", 2),
            trap(`y = ${lin(m, b + m)}`, "The slope is right. Put a point in and solve for b carefully.", 2),
          ]),
          explanation: [
            `m = (${y2} − ${par(y1)}) ÷ (${x2} − ${par(x1)}) = ${y2 - y1} ÷ ${run} = ${m}`,
            `put (${x1}, ${y1}) into y = mx + b: ${y1} = ${m}(${x1}) + b`,
            x1 === 0 ? `x is 0 at (0, ${y1}), so that point is the y-intercept: b = ${b}` : `${y1} = ${m * x1} + b, so b = ${y1} − ${par(m * x1)} = ${b}`,
            `${eq}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Standard form to slope-intercept, then read the slope.
        const B = pick([2, 3, 4, -2, -3, 5]);
        const A = nonZero(-9, 9);
        const C = B * randInt(-6, 6);
        let [a2, b2, c2] = [A, B, C];
        if (a2 < 0) [a2, b2, c2] = [-a2, -b2, -c2];
        const slope = -a2 / b2;
        return {
          id: "",
          type: "numeric",
          prompt: `Rewrite ${twoVar(a2, b2)} = ${c2} in slope-intercept form. What is the slope? Give it as a whole number or a fraction.`,
          hint: `Move the x term to the other side, then divide every term by ${b2}.`,
          answer: slope,
          traps: trapsFor(slope, [
            trap(a2 / b2, "Moving the x term across the equals sign changes its sign.", 0),
            trap(-a2, `Every term gets divided by ${b2}, the x term too.`, 1),
            trap(-b2 / a2, `Divide by the number on y, ${b2}: the slope is the x coefficient over it.`, 1),
          ]),
          explanation: [
            `move the x term across, changing its sign: ${coef(b2, "y")} = ${lin(-a2, c2)}`,
            `divide every term by ${b2}: y = ${fracX(-a2, b2)}${plusTerm(c2 / b2)}`,
            `the number multiplying x is the slope: ${frac(-a2, b2)}`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // A tank draining: write the line.
        const start = 10 * randInt(30, 90);
        const rate = pick([15, 20, 25, 30, 40, 50]);
        const eq = `g = -${rate}t + ${start}`;
        const wrong = [`g = ${rate}t + ${start}`, `g = -${start}t + ${rate}`, `g = ${start}t − ${rate}`, `g = ${rate}t − ${start}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A pool holds ${usNum(start)} gallons of water and drains ${rate} gallons each minute. Which equation gives g, the gallons left after t minutes?`,
          hint: "Start with what is there at t = 0. Each minute takes the same amount away, so the slope is negative.",
          answer: eq,
          choices: mcChoices(eq, wrong),
          traps: trapsFor(eq, [
            trap(wrong[0], "Draining takes water away, so the rate of change is negative.", 1),
            trap(wrong[1], "The starting amount and the rate traded places: the rate goes with t.", 2),
            trap(wrong[2], "The starting amount is the y-intercept, standing on its own. The rate multiplies t.", 2),
            trap(wrong[3], "The pool starts full and loses water each minute: start at the full amount and subtract the rate times t.", 2),
          ]),
          explanation: [
            `at t = 0 the pool holds ${usNum(start)} gallons: that is the intercept`,
            `it loses ${rate} gallons each minute, so the slope is -${rate}`,
            `g = (slope)t + (intercept): ${eq}`,
          ].join(" → "),
        };
      }
      if (kind === 5) {
        // Two rides, two prices: the flat fee is the intercept.
        const fee = randInt(2, 9);
        const per = randInt(2, 4);
        const d1 = randInt(2, 6);
        const d2 = d1 + randInt(3, 8);
        return {
          id: "",
          type: "numeric",
          prompt: `A ride-share charges a flat fee plus a price per mile. A ${d1}-mile ride costs $${fee + per * d1}, and a ${d2}-mile ride costs $${fee + per * d2}. What is the flat fee, in dollars?`,
          hint: "The price per mile is the slope: change in cost ÷ change in miles. Then work back to 0 miles.",
          answer: fee,
          traps: trapsFor(fee, [
            trap(per, "That is the price per mile, the slope. The flat fee is the cost at 0 miles.", 2),
            trap(fee + per * d1, `That is the whole ${d1}-mile fare. Take off ${d1} miles' worth to get the fee.`, 2),
            trap(Math.round(((fee + per * d1) / d1) * 100) / 100, "Dividing one fare by its miles mixes the fee in with the miles. Use the two rides to find the price per mile first.", 0),
          ]),
          explanation: [
            `per mile = (${fee + per * d2} − ${fee + per * d1}) ÷ (${d2} − ${d1}) = ${per * (d2 - d1)} ÷ ${d2 - d1} = ${per}`,
            `put the ${d1}-mile ride into cost = ${per}(miles) + b: ${fee + per * d1} = ${per}(${d1}) + b`,
            `${fee + per * d1} = ${per * d1} + b, so b = ${fee + per * d1} − ${per * d1} = ${fee}`,
          ].join(" → "),
        };
      }
      // The same y-intercept as one line, through a point of another.
      const x0 = nonZero(-4, 4);
      const slope = nonZero(-5, 5);
      let m1 = nonZero(-5, 5);
      if (m1 === slope) m1 = slope === 5 ? 4 : slope + 1;
      const y0 = slope * x0 + b;
      const eq = `y = ${lin(slope, b)}`;
      const solveSteps = [
        `the y-intercept of y = ${lin(m1, b)} is ${b}, so the new line is y = mx${plusTerm(b)}`,
        `put (${x0}, ${y0}) in: ${y0} = m(${x0})${plusTerm(b)}`,
        b === 0 ? null : `${b > 0 ? `take ${b} from` : `add ${-b} to`} both sides: ${coef(x0, "m")} = ${y0 - b}`,
        `m = ${y0 - b} ÷ ${par(x0)} = ${slope}`,
        `${eq}`,
      ].filter(Boolean);
      const mStep = solveSteps.length - 2;
      const wrongs: [number, number][] = [[m1, y0], [m1, b], [-slope, b], [slope, -b], [slope, y0]];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Which line has the same y-intercept as y = ${lin(m1, b)} and passes through (${x0}, ${y0})?`,
        hint: `The y-intercept is ${b}, so the line is y = mx${plusTerm(b)}. Put the point in to find m.`,
        answer: eq,
        choices: mcChoices(eq, wrongs.filter(([pm, pb]) => !(pm === slope && pb === b)).map(([pm, pb]) => `y = ${lin(pm, pb)}`)),
        traps: trapsFor(
          eq,
          wrongs.map(([pm, pb]) => trap(`y = ${lin(pm, pb)}`, pm === m1 ? "Only the y-intercept is shared. The slope comes from the point." : pb !== b ? `The y-intercept has to be ${b}, the same as the first line's.` : "Put the point in to find the slope, and check its sign.", pm === m1 ? mStep : pb !== b ? 0 : mStep))
        ),
        explanation: solveSteps.join(" → "),
      };
    }),

  "point-slope": (seeds) =>
    fillToCount("point-slope", seeds, PROBLEMS_PER_SKILL, (i) => {
      // 7 in 10 cards are a real line told with one reading and its rate; the plain symbol cards fill the rest.
      const slot = ["Q1", "Q3", "Q2", "Q1", "P", "Q3", "Q2", "Q1", "P", "P"][i % 10];
      const kind = slot === "P" ? [1, 2, 3, 4, 0][(Math.floor(i / 10) * 3 + (i % 10 === 4 ? 0 : i % 10 === 8 ? 1 : 2)) % 5] : -1;
      if (slot !== "P") {
        const sc = slot === "Q2" ? pick(FORM_SCENES.filter((s) => s.fall)) : pick(FORM_SCENES);
        const sm = pick(sc.m);
        const sb = sc.fall ? (sc.full ?? Math.abs(sm) * randInt(6, 16)) : pick(sc.b);
        const sx1 = randInt(1, 4);
        const sy1 = sm * sx1 + sb;
        const axes = `(x = ${sc.xunit}, y = ${sc.ydesc})`;
        const psEq = (s: number, px: number, py: number) => `${shift("y", py)} = ${times(s, shift("x", px))}`;
        const target = psEq(sm, sx1, sy1);
        if (slot === "Q1") {
          const wrong = [psEq(sm, -sx1, -sy1), `${shift("y", sx1)} = ${times(sm, shift("x", sy1))}`, psEq(-sm, sx1, sy1)];
          return {
            id: "",
            type: "multiple-choice",
            prompt: `${sc.lead} Its graph ${axes} has slope ${sm} (${sc.slopeMean}) and passes through (${sx1}, ${sy1}). Which equation is it, in point-slope form?`,
            hint: "Point-slope form is y − y₁ = m(x − x₁): the point's y goes with y, the point's x goes with x.",
            answer: target,
            choices: mcChoices(target, wrong),
            traps: trapsFor(target, [
              trap(wrong[0], "Both signs are off: y − y₁ and x − x₁ subtract the point's coordinates as given.", 1),
              trap(wrong[1], "The point's coordinates are swapped: its y goes with y, its x goes with x.", 1),
              trap(wrong[2], "The slope's sign is off. Keep m exactly as given.", 0),
            ]),
            explanation: [`point-slope form is y − y₁ = m(x − x₁)`, `the point is (${sx1}, ${sy1}) and m = ${sm}`, `write them in, a minus of a negative turning into a plus: ${target}`].join(" → "),
          };
        }
        if (slot === "Q2") {
          const stop = Math.abs(sb / sm);
          return {
            id: "",
            type: "numeric",
            prompt: `${sc.lead} Its graph ${axes} has slope ${sm} (${sc.slopeMean}) and passes through (${sx1}, ${sy1}). After how many ${sc.xunit} does it reach 0? (That is the x-intercept.)`,
            hint: "Reaching 0 means y = 0. Step from the known point: how many x-steps does the slope need to use up the y-value?",
            answer: stop,
            traps: trapsFor(stop, [
              trap(sb, "That is the starting amount, where x = 0. The question asks where y = 0.", 1),
              trap(Math.abs(sy1 / sm), `That is how many more ${sc.xunit} it takes from the point (${sx1}, ${sy1}). Add the ${sx1} already gone.`, 1),
              trap(sx1 + sy1 * Math.abs(sm), "Divide the y-value by the slope, do not multiply.", 0),
            ]),
            explanation: [`from y = ${sy1}, the slope ${sm} uses it up in ${sy1} ÷ ${Math.abs(sm)} = ${Math.abs(sy1 / sm)} more ${sc.xunit}`, `add them to the ${sx1} already gone: ${sx1} + ${Math.abs(sy1 / sm)} = ${stop}`].join(" → "),
          };
        }
        const xq = sx1 + randInt(1, 4);
        const yq = sm * xq + sb;
        return {
          id: "",
          type: "numeric",
          prompt: `${sc.lead} Its graph ${axes} is ${target}. What is y, the ${sc.ydesc}, when x = ${xq}?`,
          hint: "Put x into the equation, then add y₁ to both sides.",
          answer: yq,
          traps: trapsFor(yq, [
            trap(sm * (xq - sx1), "That is how much y changes from the point. Add the point's y-value, " + sy1 + ".", 2),
            trap(sy1 - sm * (xq - sx1), "The change in y is added to the point's y-value, not taken away.", 2),
            trap(sm * xq - sy1 + sy1 * 2 > 0 ? sm * (xq + sx1) + sy1 : sy1, "The x in the bracket is x − x₁: take the point's x away from x first.", 0),
          ]),
          explanation: [`x − ${sx1} = ${xq} − ${sx1} = ${xq - sx1}`, `y − ${sy1} = ${sm} × ${xq - sx1} = ${sm * (xq - sx1)}`, `y = ${sy1} + ${par(sm * (xq - sx1))} = ${yq}`].join(" → "),
        };
      }
      const ps = (s: number, px: number, py: number) => `${shift("y", py)} = ${times(s, shift("x", px))}`;
      if (kind === 1) {
        // From two points: find the slope, then write the form.
        const x1 = nonZero(-5, 5);
        const y1 = nonZero(-6, 8);
        const m = nonZero(-4, 4);
        const run = nonZero(-3, 4);
        const [x2, y2] = [x1 + run, y1 + m * run];
        const answer = ps(m, x1, y1);
        const intercept = y1 - m * x1;
        const candidates: { text: string; slope: number; b: number }[] = [
          { text: ps(-m, x1, y1), slope: -m, b: y1 + m * x1 },
          { text: ps(m, -x1, -y1), slope: m, b: -y1 + m * x1 },
          { text: ps(m, y1, x1), slope: m, b: x1 - m * y1 },
          { text: ps(m === -1 ? -2 : m + 1, x1, y1), slope: m === -1 ? -2 : m + 1, b: y1 - (m === -1 ? -2 : m + 1) * x1 },
        ];
        const keep = candidates.filter((c) => !(c.slope === m && c.b === intercept));
        const whys = [
          "Subtract in the same order on top and bottom when finding the slope: the sign comes out of that.",
          "The form subtracts the point's coordinates: y − y₁ and x − x₁. Subtracting a negative turns into a plus.",
          "The point's x and y are in each other's places: x₁ goes with x, and y₁ with y.",
          "Check the slope: change in y ÷ change in x.",
        ];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which equation is the line through (${x1}, ${y1}) and (${x2}, ${y2}), in point-slope form with the first point?`,
          hint: "Find the slope from the two points. Then use y − y₁ = m(x − x₁) with the first point.",
          answer,
          choices: mcChoices(answer, keep.map((c) => c.text)),
          traps: trapsFor(answer, candidates.map((c, k) => trap(c.text, whys[k], [0, 2, 1, 0][k]))),
          explanation: [
            `m = (${y2} − ${par(y1)}) ÷ (${x2} − ${par(x1)}) = ${m * run} ÷ ${par(run)} = ${m}`,
            `use y − y₁ = m(x − x₁) with the first point: x₁ = ${x1}, y₁ = ${y1}, m = ${m}`,
            `write them in, a minus of a negative turning into a plus: ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // Point-slope to the y-intercept.
        const x1 = nonZero(-6, 6);
        const y1 = nonZero(-8, 8);
        const m = nonZero(-4, 4);
        const b = y1 - m * x1;
        return {
          id: "",
          type: "numeric",
          prompt: `A line is written ${ps(m, x1, y1)}. What is its y-intercept?`,
          hint: "Distribute, then get y by itself. The constant left over is the y-intercept.",
          answer: b,
          traps: trapsFor(b, [
            trap(y1, `${y1} is the point's y-value. The y-intercept is where x = 0.`, 2),
            trap(y1 + m * x1, "Distribute carefully: the slope times −x₁ brings a sign with it.", 0),
            trap(-m * x1, `That is the slope times −${x1}, from distributing. Then move the ${Math.abs(y1)} across too.`, 1),
          ]),
          explanation: [
            `distribute the ${m}: ${shift("y", y1)} = ${lin(m, -m * x1)}`,
            `move the ${Math.abs(y1)} across, changing its sign: y = ${lin(m, b)}`,
            `the constant left over is the y-intercept: ${b}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // A y-value from point-slope form, with a fraction slope.
        const [top, bottom] = pick([[1, 2], [3, 2], [-1, 2], [-3, 2], [2, 3], [-2, 3], [1, 3], [3, 4], [-3, 4], [4, 3]]);
        const x1 = randInt(-6, 6);
        const y1 = nonZero(-8, 8);
        const x = x1 + bottom * nonZero(-3, 4);
        const y = y1 + (top * (x - x1)) / bottom;
        const slope = `${top < 0 ? "-" : ""}${Math.abs(top)}/${bottom}`;
        const inside = x1 === 0 ? `${x}` : `${x} ${x1 < 0 ? "+" : "−"} ${Math.abs(x1)}`;
        return {
          id: "",
          type: "numeric",
          prompt: `A line is written ${shift("y", y1)} = (${slope})(${shift("x", x1)}). What is y when x = ${x}?`,
          hint: `Put ${x} in for x, work out the right side, then get y by itself.`,
          answer: y,
          traps: trapsFor(y, [
            trap((top * (x - x1)) / bottom, `That is ${shift("y", y1)}. Move the ${Math.abs(y1)} across to get y.`, 2),
            trap(y1 - (top * (x - x1)) / bottom, `${shift("y", y1)} = ${(top * (x - x1)) / bottom}: the ${Math.abs(y1)} moves across with its sign changed.`, 2),
            x1 !== 0 ? trap(y1 + (top * (x + x1)) / bottom, `Inside the bracket it is ${inside}: check that sign.`, 1) : null,
          ]),
          explanation: [
            `put ${x} in for x: ${shift("y", y1)} = (${slope})(${inside})`,
            `${inside} = ${x - x1}, and (${slope})(${x - x1}) = ${(top * (x - x1)) / bottom}: ${shift("y", y1)} = ${(top * (x - x1)) / bottom}`,
            `move the ${Math.abs(y1)} across, changing its sign: y = ${y}`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // Where the line through a point crosses the x-axis.
        const m = nonZero(-4, 4);
        const root = randInt(-6, 8);
        const x1 = root + nonZero(-4, 4);
        const y1 = m * (x1 - root);
        return {
          id: "",
          type: "numeric",
          prompt: `A line passes through (${x1}, ${y1}) with slope ${m}. Where does it cross the x-axis? Type the x-value.`,
          hint: `Write ${shift("y", y1)} = ${m}(${shift("x", x1)}), then put 0 in for y and solve for x.`,
          answer: root,
          traps: trapsFor(root, [
            trap(y1 - m * x1, "That is the y-intercept, where x = 0. On the x-axis it is y that is 0.", 0),
            trap(x1 + y1 / m, `With y = 0 the left side is ${-y1}: keep that sign as you solve.`, 0),
            trap(-root, "Check the signs as each number moves across.", 2),
          ]),
          explanation: [
            `point-slope form with y = 0: 0 − ${par(y1)} = ${m}(${shift("x", x1)})`,
            `distribute: ${-y1} = ${lin(m, -m * x1)}`,
            x1 === 0 ? null : `move the ${Math.abs(m * x1)} across, changing its sign: ${coef(m)} = ${m * x1 - y1}`,
            `x = ${m * x1 - y1} ÷ ${par(m)} = ${root}`,
          ].filter(Boolean).join(" → "),
        };
      }
      const x1 = nonZero(-5, 6);
      const y1 = nonZero(-6, 9);
      const m = nonZero(-4, 4);
      const answer = ps(m, x1, y1);
      const intercept = y1 - m * x1;
      // Each wrong option with the line it really is, so none can be the right line in disguise.
      const candidates: { text: string; slope: number; b: number }[] = [
        { text: ps(m, y1, x1), slope: m, b: x1 - m * y1 },
        { text: ps(-m, x1, y1), slope: -m, b: y1 + m * x1 },
        { text: ps(m, -x1, -y1), slope: m, b: -y1 + m * x1 },
        { text: `y = ${lin(m, y1)}`, slope: m, b: y1 },
        { text: `y = ${lin(m, -x1)}`, slope: m, b: -x1 },
      ];
      const wrong = candidates.filter((c) => !(c.slope === m && c.b === intercept)).map((c) => c.text);
      const whys = [
        "The point's x and y are in each other's places: x₁ goes with x, and y₁ with y.",
        "The slope keeps its sign: y − y₁ = m(x − x₁) with m exactly as given.",
        "The form subtracts the point's coordinates: y − y₁ and x − x₁. Subtracting a negative coordinate turns into a plus.",
        "That treats y₁ as the y-intercept. The point is on the y-axis only when x₁ = 0.",
        "That is slope-intercept form with a number from the point in the wrong place. Point-slope form keeps the point in it.",
      ];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Which equation is the line through (${x1}, ${y1}) with slope ${m}, written in point-slope form?`,
        hint: "Use y − y₁ = m(x − x₁), with the point's x and y in their own places.",
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(answer, candidates.map((c, k) => trap(c.text, whys[k], [0, 1, 2, 0, 0][k]))),
        explanation: [
          `point-slope form is y − y₁ = m(x − x₁), with x₁ = ${x1}, y₁ = ${y1}, m = ${m}`,
          `put them in: y − ${par(y1)} = ${times(m, `x − ${par(x1)}`)}`,
          `${x1 < 0 || y1 < 0 ? "a minus of a negative turns into a plus" : "the signs are already tidy"}: ${answer}`,
        ].join(" → "),
      };
    }),

  "standard-form": (seeds) =>
    fillToCount("standard-form", seeds, PROBLEMS_PER_SKILL, (i) => {
      // 7 in 10 cards are a budget or ticket story (Ax + By = C with a meaning); the symbol cards fill the rest.
      const slot = ["T", "T2", "P", "T", "T2", "T", "T", "P", "T2", "P"][i % 10];
      const kind = slot === "T" ? 2 : slot === "P" ? [1, 3, 4, 0][(Math.floor(i / 10) * 3 + (i % 10 === 2 ? 0 : i % 10 === 7 ? 1 : 2)) % 4] : -1;
      if (slot === "T2") {
        const [xn, yn, pas, pbs] = pick<[string, string, number[], number[]]>([["muffins", "cookies", [3, 4, 5], [2, 3]], ["pizzas", "salads", [8, 9, 10, 12], [5, 6, 7]], ["notebooks", "pens", [3, 4, 5], [2, 1.5 * 2]], ["caps", "T-shirts", [8, 10, 12, 15], [10, 12, 16, 20]]]);
        const pa = pick(pas);
        const pb = pick(pbs.filter((v) => v !== pa));
        const total = lcm(pa, pb) * randInt(2, 6);
        const answer = -pa / pb;
        return {
          id: "",
          type: "numeric",
          prompt: `${xn.charAt(0).toUpperCase()}${xn.slice(1)} (x) cost $${pa} each and ${yn} (y) cost $${pb} each. Spending exactly $${total} gives ${pa}x + ${pb}y = ${total}. What is this line's slope (the change in ${yn} for each extra ${xn.replace(/s$/, "")})? Give it as a whole number or a fraction.`,
          hint: "Solve for y to get slope-intercept form. The number multiplying x is the slope.",
          answer,
          traps: trapsFor(answer, [
            trap(pa / pb, "Moving the x term across changes its sign: the slope is negative. Buying more of one means buying fewer of the other.", 1),
            trap(-pb / pa, `That is upside down. Divide by the y-coefficient, ${pb}.`, 2),
            trap(-pa, `Divide by ${pb} too: solving for y divides every term by ${pb}.`, 2),
          ]),
          explanation: [`${pb}y = ${-pa}x + ${total}`, `divide every term by ${pb}: y = ${frac(-pa, pb)}x + ${frac(total, pb)}`, `the slope is ${frac(-pa, pb)}`].join(" → "),
        };
      }
      if (kind === 1) {
        // The slope, read off by rearranging.
        const B = pick([2, 3, 4, 5, -2, -3]);
        let A = nonZero(-9, 9);
        while (Math.abs(A) === Math.abs(B)) A = nonZero(-9, 9);
        const C = randInt(-20, 20);
        let [a2, b2, c2] = [A, B, C];
        if (a2 < 0) [a2, b2, c2] = [-a2, -b2, -c2];
        const slope = -a2 / b2;
        return {
          id: "",
          type: "numeric",
          prompt: `What is the slope of the line ${twoVar(a2, b2)} = ${c2}? Give it as a whole number or a fraction.`,
          hint: "Solve for y: move the x term across, then divide every term by the number on y. The number multiplying x is the slope.",
          answer: slope,
          traps: trapsFor(slope, [
            trap(a2 / b2, "Moving the x term across the equals sign changes its sign.", 0),
            trap(-b2 / a2, `That is upside down. Divide by the number on y, ${b2}.`, 1),
            trap(-a2, `Every term gets divided by ${b2}, the x term included.`, 1),
          ]),
          explanation: [
            `move the x term across, changing its sign: ${coef(b2, "y")} = ${lin(-a2, c2)}`,
            `divide every term by ${b2}: the x term becomes ${fracX(-a2, b2)}`,
            `the number multiplying x is the slope: ${frac(-a2, b2)}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // Ticket sales: Ax + By = C with one count known.
        const adult = randInt(7, 15);
        const student = randInt(3, adult - 2);
        const a = randInt(8, 40);
        const s = randInt(8, 50);
        const total = adult * a + student * s;
        return {
          id: "",
          type: "numeric",
          prompt: `Adult tickets cost $${adult} and student tickets cost $${student}. Ticket sales came to $${total}, so ${adult}a + ${student}s = ${total}. If ${a} adult tickets were sold, how many student tickets were sold?`,
          hint: `Put ${a} in for a, then solve for s.`,
          answer: s,
          traps: trapsFor(s, [
            trap(Math.round(((total - a) / student) * 100) / 100, `Put ${a} in for a: the adult tickets bring in ${adult} × ${a} dollars.`, 0),
            trap(total - adult * a, `That is the money from student tickets. Divide by $${student} a ticket to count them.`, 3),
            trap(Math.round((total / student) * 100) / 100, `Take the adult money off first: ${adult} × ${a} dollars.`, 2),
          ]),
          explanation: [
            `put ${a} in for a: ${adult}(${a}) + ${student}s = ${total}`,
            `${adult} × ${a} = ${adult * a}: ${adult * a} + ${student}s = ${total}`,
            `take ${adult * a} from both sides: ${student}s = ${total - adult * a}`,
            `s = ${total - adult * a} ÷ ${student} = ${s}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Slope-intercept with a fraction slope, to standard form with whole numbers.
        const [top, bottom] = pick([[2, 3], [1, 2], [3, 4], [1, 3], [3, 2], [2, 5], [4, 3], [-2, 3], [-1, 2], [-3, 4], [-1, 3], [-3, 2]]);
        const b = nonZero(-6, 6);
        // y = (top/bottom)x + b  →  top·x − bottom·y = −bottom·b, with A > 0.
        let [A, B, C] = [top, -bottom, -bottom * b];
        if (A < 0) [A, B, C] = [-A, -B, -C];
        const answer = `${twoVar(A, B)} = ${C}`;
        const slope = `${top < 0 ? "-" : ""}(${Math.abs(top)}/${bottom})x`;
        const wrong = [`${twoVar(A, -B)} = ${C}`, `${twoVar(A, B)} = ${-C}`, `${twoVar(Math.abs(B), A > 0 ? -A : A)} = ${C}`, `${twoVar(A, B)} = ${b}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Write y = ${slope}${plusTerm(b)} in standard form, Ax + By = C, with whole numbers and A positive.`,
          hint: `Multiply every term by ${bottom} to clear the fraction, then move the x term to the left side.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "Moving a term across the equals sign changes its sign: check the y term.", 1),
            trap(wrong[1], `Multiply every term by ${bottom}, the constant too, and keep its sign as it moves.`, top > 0 ? 2 : 1),
            trap(wrong[2], "The numbers on x and y traded places.", 1),
            trap(wrong[3], `Multiply every term by ${bottom}, the constant included.`, 0),
          ]),
          explanation: [
            `multiply every term by ${bottom} to clear the fraction: ${bottom}y = ${lin(top, bottom * b)}`,
            `move the x term to the left, changing its sign: ${twoVar(-top, bottom)} = ${bottom * b}`,
            top > 0 ? `multiply every term by -1 so A is positive: ${answer}` : null,
          ].filter(Boolean).join(" → "),
        };
      }
      if (kind === 4) {
        // A missing coordinate on a line in standard form.
        const B = pick([2, 3, 4, 5, -2, -3]);
        const A = nonZero(-6, 6);
        const x0 = randInt(-6, 6);
        const k = randInt(-8, 8);
        let [a2, b2, c2] = [A, B, A * x0 + B * k];
        if (a2 < 0) [a2, b2, c2] = [-a2, -b2, -c2];
        return {
          id: "",
          type: "numeric",
          prompt: `The point (${x0}, k) is on the line ${twoVar(a2, b2)} = ${c2}. What is k?`,
          hint: `Put ${x0} in for x, then solve for y.`,
          answer: k,
          traps: trapsFor(k, [
            trap(c2 - a2 * x0, `That is ${coef(b2, "y")}. Divide by ${b2} to finish.`, 2),
            trap((c2 + a2 * x0) / b2, `${a2} times ${x0} is ${a2 * x0}; moving it across changes its sign.`, 1),
            trap(Math.round(((c2 - x0) / b2) * 100) / 100, `Put ${x0} in for x, then multiply by ${a2}: the x term is ${a2 * x0}.`, 1),
          ]),
          explanation: [
            `put ${x0} in for x: ${a2}(${x0})${plusTerm(b2, "y")} = ${c2}`,
            x0 === 0
              ? `${a2}(0) is 0, so ${coef(b2, "y")} = ${c2}`
              : `${a2}(${x0}) = ${a2 * x0}; move it across, changing its sign: ${coef(b2, "y")} = ${c2 - a2 * x0}`,
            `k = ${c2 - a2 * x0} ÷ ${par(b2)} = ${k}`,
          ].join(" → "),
        };
      }
      const m = nonZero(-4, 4);
      const b = randInt(-6, 6);
      // Ax + By = C with a whole slope and intercept once it is solved for y.
      let B = pick([1, 1, 2, 3, -1]);
      let A = -m * B;
      let C = b * B;
      if (A < 0) [A, B, C] = [-A, -B, -C];
      const answer = `y = ${lin(m, b)}`;
      const pairs: [number, number][] = [[-m, b], [m, -b], [m, C], [b, m], [-m, -b]];
      const wrong = pairs.filter(([pm, pb]) => !(pm === m && pb === b)).map(([pm, pb]) => `y = ${lin(pm, pb)}`);
      const whys = [
        "When the x term moves across the equals sign, its sign changes.",
        `Dividing every term by ${B} keeps the constant's sign. Check the sign on the constant.`,
        `Every term gets divided by ${B}, the constant ${C} included.`,
        "Slope and y-intercept traded places: the slope is what multiplies x.",
        "Both signs are off: moving the x term across changes its sign, and the constant keeps its own.",
      ];
      const moved = `${coef(B, "y")} = ${lin(-A, C)}`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Convert ${twoVar(A, B)} = ${C} to slope-intercept form.`,
        hint: B === 1 ? `Get y by itself: move the x term to the other side.` : `Move the x term to the other side, then divide every term by ${B}.`,
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(answer, pairs.map(([pm, pb], k) => trap(`y = ${lin(pm, pb)}`, whys[k], [0, B === 1 ? 0 : 1, 1, 1, 0][k]))),
        explanation: [
          `subtract ${coef(A)} from both sides: ${moved}`,
          B === 1 ? `y is by itself, so this is slope-intercept form: ${answer}` : `divide every term by ${B}: ${answer}`,
        ].join(" → "),
      };
    }),

  "parallel-perpendicular": (seeds) =>
    fillToCount("parallel-perpendicular", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = [1, 2, 3, 1, 2, 0, 3, 4, 1, 2][i % 10];
      // Three in four of the cards that can be a place on a map are one.
      const story = i % 4 !== 0;
      if (kind === 0) {
        // A whole slope or a fraction; the answer is its negative reciprocal.
        let top: number;
        let bottom: number;
        if (randInt(0, 2) === 0) {
          bottom = randInt(2, 7);
          top = nonZero(-6, 6);
          while (gcd(top, bottom) !== 1 || Math.abs(top) === bottom) {
            bottom = randInt(2, 7);
            top = nonZero(-6, 6);
          }
        } else {
          top = nonZero(-9, 9);
          bottom = 1;
        }
        const given = frac(top, bottom);
        const answer = frac(-bottom, top);
        return {
          id: "",
          type: "numeric",
          prompt: `Line A has slope ${given}. What is the slope of a line perpendicular to line A? Give it as a whole number or a fraction.`,
          hint: "Flip the slope and change its sign: the negative reciprocal. A fraction like -1/3 is a fine answer.",
          answer: -bottom / top,
          traps: trapsFor(-bottom / top, [
            trap(top / bottom, "That is the same slope, which makes a parallel line. Perpendicular takes the negative reciprocal: flip it and change its sign.", 0),
            trap(-top / bottom, "The sign changed but the fraction did not flip. Perpendicular slopes are negative reciprocals: both.", 0),
            trap(bottom / top, "The fraction flipped but the sign did not change. Perpendicular slopes are negative reciprocals: both.", 1),
          ]),
          explanation: [
            `flip ${given} upside down: ${frac(bottom, top)}`,
            `change the sign: ${answer}, so ${given} × ${answer} = -1`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        // Parallel to a line in standard form, through a point.
        const B = pick([1, 2, 3, -1, -2]);
        let A = nonZero(-6, 6);
        while ((A / B) % 1 !== 0) A = nonZero(-6, 6);
        const m = -A / B;
        const C = randInt(-12, 12);
        let [a2, b2, c2] = [A, B, C];
        if (a2 < 0) [a2, b2, c2] = [-a2, -b2, -c2];
        const x0 = nonZero(-5, 5);
        const y0 = randInt(-8, 8);
        const b = y0 - m * x0;
        const answer = `y = ${lin(m, b)}`;
        const wrong = [`y = ${lin(-m, y0 + m * x0)}`, `y = ${lin(m, y0)}`, `y = ${lin(m, c2 / b2 === b ? b + 1 : c2 / b2)}`, `y = ${lin(-1 / m === Math.round(-1 / m) ? -1 / m : -m, b)}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: story ? `On a city map, Pine Road is the line ${twoVar(a2, b2)} = ${c2}. A new street runs parallel to it through the fire station at (${x0}, ${y0}). Which equation is the new street?` : `Which line is parallel to ${twoVar(a2, b2)} = ${c2} and passes through (${x0}, ${y0})?`,
          hint: "Find the given line's slope by getting y by itself. A parallel line has the same slope; use the point to find its b.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "Moving the x term across changes its sign: check the slope's sign.", 0),
            trap(wrong[1], `${y0} is the point's y-value. Solve for b with the point.`, 3),
            trap(wrong[2], "That keeps the old line's y-intercept. A parallel line through a new point has its own.", 2),
            trap(wrong[3], "Parallel lines have the same slope, not a flipped one.", 2),
          ]),
          explanation: [
            `get y by itself: ${coef(b2, "y")} = ${lin(-a2, c2)}`,
            b2 === 1 ? `the slope is ${m}` : `divide by ${b2}: the slope is ${m}`,
            `a parallel line has the same slope; put (${x0}, ${y0}) in: ${y0} = ${m}(${x0}) + b`,
            `${y0} = ${m * x0} + b, so b = ${y0} − ${par(m * x0)} = ${b}`,
            `${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // Perpendicular through a point: the new line's y-intercept.
        let m = nonZero(-5, 5);
        while (Math.abs(m) === 1) m = nonZero(-5, 5);
        const b = randInt(-6, 6);
        const x0 = m * nonZero(-3, 3);
        const y0 = randInt(-8, 8);
        // Perpendicular slope -1/m; b' = y0 + x0/m.
        const b2 = y0 + x0 / m;
        return {
          id: "",
          type: "numeric",
          prompt: story ? `On a city map, Oak Avenue is the line y = ${lin(m, b)}. A new street crosses it at a right angle through the school at (${x0}, ${y0}). Where does the new street cross the y-axis? Type the y-value.` : `A line passes through (${x0}, ${y0}) and is perpendicular to y = ${lin(m, b)}. What is its y-intercept?`,
          hint: `A perpendicular slope is the negative reciprocal of ${m}. Put it and the point into y = mx + b.`,
          answer: b2,
          traps: trapsFor(b2, [
            trap(y0 - m * x0, `That uses the slope ${m}, which makes a parallel line. Perpendicular takes the negative reciprocal.`, 0),
            trap(y0 - x0 / m, "The perpendicular slope is negative: flip it and change its sign.", 0),
            trap(b, "That is the first line's y-intercept. The new line has its own.", 3),
          ]),
          explanation: [
            `the perpendicular slope is the negative reciprocal of ${m}: ${frac(-1, m)}`,
            `put (${x0}, ${y0}) into y = mx + b: ${y0} = (${frac(-1, m)})(${x0}) + b`,
            `(${frac(-1, m)})(${x0}) = ${-x0 / m}: ${y0} = ${-x0 / m} + b`,
            `b = ${y0} − ${par(-x0 / m)} = ${b2}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Parallel, perpendicular or neither, from two different forms.
        const relation = pick(["Parallel", "Perpendicular", "Neither"] as const);
        const [top, bottom] = pick([[2, 3], [1, 2], [3, 4], [3, 2], [2, 5], [1, 3], [4, 3], [5, 2]]);
        const sign = pick([1, -1]);
        const m1 = (sign * top) / bottom;
        const slope1 = `${sign < 0 ? "-" : ""}(${top}/${bottom})x`;
        // The second line in standard form with slope m2 = -A/B.
        const m2 = relation === "Parallel" ? m1 : relation === "Perpendicular" ? -1 / m1 : -m1;
        // m2 = p/q in lowest terms → A = -p, B = q.
        const den = relation === "Parallel" ? bottom : relation === "Perpendicular" ? top : bottom;
        const num = Math.round(m2 * den);
        let [A, B] = [-num, den];
        if (A < 0) [A, B] = [-A, -B];
        const b1 = randInt(-6, 6);
        let C = randInt(-12, 12);
        if (C / B === b1) C += 1;
        return {
          id: "",
          type: "multiple-choice",
          prompt: story ? `Two bike paths on a map are the lines y = ${slope1}${plusTerm(b1)} and ${twoVar(A, B)} = ${C}. Are the paths parallel, perpendicular, or neither?` : `Are the lines y = ${slope1}${plusTerm(b1)} and ${twoVar(A, B)} = ${C} parallel, perpendicular, or neither?`,
          hint: "Get both slopes. Equal slopes are parallel; slopes that multiply to -1 are perpendicular.",
          answer: relation,
          choices: mcChoices(relation, ["Parallel", "Perpendicular", "Neither", "The same line"]),
          traps: trapsFor(relation, [
            trap("Parallel", "Parallel needs exactly the same slope. Get the second slope by solving for y.", 1),
            trap("Perpendicular", "Perpendicular slopes multiply to -1. Opposite signs alone are not enough.", 2),
            trap("Neither", "Find the second slope by solving for y, then compare: the same slope, or a product of -1?", 1),
            trap("The same line", "The same line needs the same slope and the same y-intercept.", 2),
          ]),
          explanation: [
            `the first line is in slope-intercept form, so its slope is ${frac(sign * top, bottom)}`,
            `solve the second for y: ${coef(B, "y")} = ${lin(-A, C)}, so its slope is ${frac(-A, B)}`,
            relation === "Parallel"
              ? "the slopes are equal (and the y-intercepts differ): parallel"
              : relation === "Perpendicular"
                ? `${frac(sign * top, bottom)} × ${frac(-A, B)} = -1: perpendicular`
                : "the slopes are not equal and do not multiply to -1: neither",
          ].join(" → "),
        };
      }
      // The value that makes two lines perpendicular.
      const [top, bottom] = pick([[1, 4], [1, 3], [1, 2], [2, 3], [3, 2], [1, 5], [3, 4], [2, 5], [4, 3], [1, 6]]);
      const sign = pick([1, -1]);
      const k = (-sign * bottom) / top;
      const given = `${sign < 0 ? "-" : ""}(${top}/${bottom})x`;
      return {
        id: "",
        type: "numeric",
        prompt: `For what value of k is the line y = kx${plusTerm(nonZero(-6, 6))} perpendicular to y = ${given}${plusTerm(randInt(-9, 9))}? Give it as a whole number or a fraction.`,
        hint: "Perpendicular slopes multiply to -1: k is the negative reciprocal.",
        answer: k,
        traps: trapsFor(k, [
          trap((sign * top) / bottom, "That makes the lines parallel. Perpendicular takes the negative reciprocal.", 0),
          trap((sign * bottom) / top, "Flipped, but the sign also has to change.", 2),
          trap((-sign * top) / bottom, "The sign changed, and the fraction also has to flip.", 1),
        ]),
        explanation: [
          `perpendicular slopes multiply to -1: ${frac(sign * top, bottom)} × k = -1`,
          `k is the negative reciprocal; flip ${frac(sign * top, bottom)}: ${frac(sign * bottom, top)}`,
          `change the sign: k = ${frac(-sign * bottom, top)}`,
        ].join(" → "),
      };
    }),
};
