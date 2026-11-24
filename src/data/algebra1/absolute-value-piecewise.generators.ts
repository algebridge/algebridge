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
      const who = pick(NAMES);
      if (kind === 0) {
        // A house that is a set distance from a place on a straight road.
        const place = pick(["library", "bus stop", "school", "gas station", "post office"]);
        const c = randInt(4, 14);
        const a = randInt(2, Math.min(c - 1, 9));
        const larger = randInt(0, 1) === 0;
        const want = larger ? c + a : c - a;
        return {
          id: "",
          type: "numeric",
          prompt: `The ${place} is at mile marker ${c} on a straight road. ${who}'s house is exactly ${a} miles from it. In symbols: |${shift("x", c)}| = ${a}. Which mile marker could the house be at? Give the ${larger ? "larger" : "smaller"} one.`,
          hint: `The house is ${a} miles to one side of the ${place} or ${a} miles to the other side. Split it: ${shift("x", c)} = ${a} or ${shift("x", c)} = ${-a}.`,
          answer: want,
          traps: trapsFor(want, [
            trap(larger ? c - a : c + a, `That is the mile marker on the other side. Split it into two equations and pick the ${larger ? "larger" : "smaller"} result.`, 2),
            trap(a, `${a} is how far the house is from the ${place}, not its mile marker.`, 0),
            trap(c, `${c} is where the ${place} is. The house is ${a} miles away from it.`, 0),
            trap(larger ? a - c : -a - c, `The ${c} is subtracted on the left, so it is added on the right. Do not take it away.`, 1),
          ]),
          explanation: `${shift("x", c)} = ${a} gives x = ${c + a} → ${shift("x", c)} = ${-a} gives x = ${c - a} → the ${larger ? "larger" : "smaller"} mile marker is ${want}`,
        };
      }
      if (kind === 1 || kind === 5) {
        // A tow truck: the bill depends on the distance from the depot, either way.
        const c = randInt(4, 14);
        const k = randInt(2, 5);
        if (kind === 1) {
          const A = randInt(2, Math.min(c - 1, 8));
          const m = randInt(5, 20);
          const n = k * A + m;
          const larger = randInt(0, 1) === 0;
          const want = larger ? c + A : c - A;
          return {
            id: "",
            type: "numeric",
            prompt: `A tow truck depot is at mile marker ${c}. A tow costs $${m} plus $${k} per mile, either direction. The bill is $${n}. In symbols: ${k}|${shift("x", c)}| + ${m} = ${n}. At which mile marker was the car? Give the ${larger ? "larger" : "smaller"} one.`,
            hint: `Get the absolute value alone: subtract ${m}, then divide by ${k}. Then split it into two equations.`,
            answer: want,
            traps: trapsFor(want, [
              trap(larger ? c - A : c + A, `That is the mile marker on the other side of the depot. The question asks for the ${larger ? "larger" : "smaller"} one.`, 4),
              trap(larger ? c + (n - m) : c - (n - m), `Divide by ${k} to get the absolute value alone before splitting.`, 1),
              trap(A, `${A} is how many miles the car was from the depot, not its mile marker.`, 1),
            ]),
            explanation: `${k}|${shift("x", c)}| = ${n - m} → |${shift("x", c)}| = ${A} → ${shift("x", c)} = ${A} or ${shift("x", c)} = ${-A} → x = ${c + A} or x = ${c - A} → the ${larger ? "larger" : "smaller"} one is ${want}`,
          };
        }
        // How many mile markers fit a bill.
        const m = randInt(k + 1, 20);
        const outcome = pick(["0", "1", "2"] as const);
        const A = outcome === "0" ? -1 : outcome === "1" ? 0 : randInt(1, 6);
        const n = k * A + m;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A tow depot is at mile marker ${c}. A tow costs $${m} plus $${k} per mile, either direction. The bill is $${n}. In symbols: ${k}|${shift("x", c)}| + ${m} = ${n}. How many solutions does it have? (That is how many mile markers fit.)`,
          hint: `Get the absolute value alone first: subtract ${m}, then divide by ${k}. Then look at the sign of what is left.`,
          answer: outcome,
          choices: mcChoices(outcome, ["0", "1", "2", "3"]),
          traps: trapsFor(outcome, [
            trap("3", "An absolute value equation has at most two solutions.", 2),
            trap("2", outcome === "1" ? "A bill of just the fee means the car was at the depot: one place." : "A distance is never negative, so a bill below the fee is not possible.", 2),
            trap("1", outcome === "2" ? "The car could be that far on either side of the depot: two places." : "A distance is never negative, so a bill below the fee is not possible.", 2),
            trap("0", outcome === "1" ? `A bill of $${m} is only the fee, so the car was right at the depot: one place.` : "The car could be that far on either side of the depot: two places.", 2),
          ]),
          explanation: `${k}|${shift("x", c)}| = ${n - m} → |${shift("x", c)}| = ${A} → ${outcome === "0" ? "a distance is never negative: 0 places" : outcome === "1" ? "only at the depot itself: 1 place" : "one place on each side of the depot: 2 places"}`,
        };
      }
      if (kind === 2) {
        // A tent shaped like a roof: height falls with the distance from the middle.
        const k = randInt(2, 3);
        const A = randInt(2, 5);
        const c = randInt(6, 15);
        const n = randInt(2, 5);
        const m = n + k * A;
        const larger = randInt(0, 1) === 0;
        const want = larger ? c + A : c - A;
        return {
          id: "",
          type: "numeric",
          prompt: `A tent's height is -${k}|${shift("x", c)}| + ${m} feet at x feet along its floor. In symbols: -${k}|${shift("x", c)}| + ${m} = ${n}. At which x is the tent ${n} feet high? Give the ${larger ? "larger" : "smaller"} one.`,
          hint: `Get the absolute value alone: subtract ${m}, then divide by -${k}. Then split it into two equations.`,
          answer: want,
          traps: trapsFor(want, [
            trap(larger ? c - A : c + A, `That is the spot on the other side of the middle. The question asks for the ${larger ? "larger" : "smaller"} one.`, 4),
            trap(larger ? c + (n - m) / k : c - (n - m) / k, `Divide by -${k}, with its sign, to get the absolute value alone before splitting.`, 1),
            trap(A, `${A} is how far that spot is from the middle of the tent, not its x.`, 1),
          ]),
          explanation: `-${k}|${shift("x", c)}| = ${n - m} → |${shift("x", c)}| = ${A} → ${shift("x", c)} = ${A} or ${shift("x", c)} = ${-A} → x = ${c + A} or x = ${c - A} → the ${larger ? "larger" : "smaller"} one is ${want}`,
        };
      }
      if (kind === 3) {
        // A cart's position with a number on x inside the bars: one answer may be a fraction.
        const a = randInt(2, 4);
        const c = randInt(2, 9);
        const b = c + randInt(0, 10);
        const [x1, x2] = [(b + c) / a, (b - c) / a];
        const smaller = randInt(0, 1) === 0;
        const want = smaller ? Math.min(x1, x2) : Math.max(x1, x2);
        return {
          id: "",
          type: "numeric",
          prompt: `A cart is ${lin(a, -b)} meters from the start line after x seconds (negative: behind it). In symbols: |${lin(a, -b)}| = ${c}. When is it ${c} meters from the line? Give the ${smaller ? "earlier" : "later"} time as a whole number or a fraction.`,
          hint: `Split it: ${lin(a, -b)} = ${c} or ${lin(a, -b)} = ${-c}. Solve each one.`,
          answer: want,
          traps: trapsFor(want, [
            trap(smaller ? Math.max(x1, x2) : Math.min(x1, x2), `That is the other time. The question asks for the ${smaller ? "earlier" : "later"} one.`, 3),
            trap(smaller ? Math.min(b + c, b - c) : Math.max(b + c, b - c), `That is ${a}x. Divide by ${a}.`, 2),
            trap(smaller ? -Math.max(x1, x2) : -Math.min(x1, x2), `The ${Math.abs(b)} moves across with its sign changed before you divide.`, 1),
          ]),
          explanation: `${lin(a, -b)} = ${c} or ${lin(a, -b)} = ${-c} → ${a}x = ${b + c} or ${a}x = ${b - c} → x = ${frac(b + c, a)} or x = ${frac(b - c, a)} → the ${smaller ? "earlier" : "later"} time is ${want === x1 ? frac(b + c, a) : frac(b - c, a)}`,
        };
      }
      // kind 4: elevation, distance from sea level.
      const a = randInt(2, 25);
      const positive = randInt(0, 1) === 0;
      return {
        id: "",
        type: "numeric",
        prompt: `A hiker's elevation x, in meters, is exactly ${a} meters from sea level. In symbols: |x| = ${a}. What is x when the hiker is ${positive ? "above" : "below"} sea level?`,
        hint: "|x| = a means x is a away from 0: x = a or x = −a. Above sea level is positive, below is negative.",
        answer: positive ? a : -a,
        traps: trapsFor(positive ? a : -a, [
          trap(positive ? -a : a, `That is the other solution. The equation has two, one of each sign, and the question asks for the ${positive ? "positive (above)" : "negative (below)"} one.`, 1),
        ]),
        explanation: `|x| = ${a} means x = ${a} or x = ${-a} → ${positive ? "above" : "below"} sea level is ${positive ? "positive" : "negative"}, so x = ${positive ? a : -a}`,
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
          prompt: less
            ? `A scale's error x is its reading minus the true weight, in grams. The scale passes when it is off by less than ${a} grams. In symbols: |x| < ${a}. Which values of x are possible?`
            : `A runner's position x, in meters, is measured from the start line (ahead is positive, behind is negative). The runner is more than ${a} meters from the line. In symbols: |x| > ${a}. Which values of x are possible?`,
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
          prompt: `Solve |${lin(k, -b)}| ≤ ${c}. Which values of x make it true?`,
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
          prompt: `Solve ${k}|${shift("x", -h)}| − ${m} > ${n}. Which values of x make it true?`,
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
      const h = pick([180, 200, 325, 350, 375, 400, 425]);
      const x1 = h - a;
      const x2 = h + a;
      const answer = `${x1} ≤ x ≤ ${x2}`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `An oven is set to ${h} degrees. It is fine when its temperature x is at most ${a} degrees off. In symbols: |${shift("x", h)}| ≤ ${a}. Which values of x are fine?`,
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
      const who = pick(NAMES);
      if (kind === 0) {
        // A phone plan: one price up to a cap, then a rate for each extra GB.
        const base = pick([20, 25, 30, 35, 40]);
        const cap = pick([5, 8, 10, 12, 15]);
        const rate = pick([3, 4, 5, 6, 8]);
        const second = lin(rate, base - rate * cap);
        let u = cap + randInt(-3, 6);
        if (u === cap) u += 1;
        if (u < 1) u = 1;
        const first = u <= cap;
        const answer = first ? base : rate * u + base - rate * cap;
        return {
          id: "",
          type: "numeric",
          prompt: `A phone plan costs $${base} a month for up to ${cap} GB of data, then $${rate} for each extra GB. With x GB used, the cost is f(x) = { ${base} if x ≤ ${cap}; ${second} if x > ${cap} }. What is f(${u}), in dollars?`,
          hint: first ? `${u} is not more than ${cap}, so use the first rule: the plain monthly price.` : `${u} is more than ${cap}, so use the second rule.`,
          answer,
          traps: trapsFor(answer, [
            first ? trap(rate * u + base - rate * cap, `${u} GB is within the ${cap} GB the plan includes, so the first rule (the plain price) is the one to use.`, 0) : trap(base, `${u} GB is more than the ${cap} GB the plan includes, so the second rule is the one to use.`, 0),
            first ? null : trap(rate * u, `The second rule is ${second}, not just ${rate}x: it also takes off ${rate * cap}.`, 1),
            first ? null : trap(base + rate * u, `Only the GB over ${cap} cost extra. The second rule already includes the plain price.`, 1),
          ]),
          explanation: first ? `${u} ≤ ${cap}, so use the first rule → f(${u}) = ${base} dollars` : `${u} > ${cap}, so use the second rule → f(${u}) = ${rate}(${u})${plusTerm(base - rate * cap)} = ${rate * u}${plusTerm(base - rate * cap)} = ${answer} dollars`,
        };
      }
      if (kind === 1 || kind === 3) {
        // A price per hour (or per copy) that drops after a point; the two rules meet at the point.
        const scene = pick([
          { lead: "A bike shop rents bikes by the hour. The price for x hours", unit: "hours" },
          { lead: "A parking garage charges by the hour. The price for x hours", unit: "hours" },
          { lead: "A print shop charges per copy. The price for x copies", unit: "copies" },
        ]);
        const a = randInt(4, 9);
        const a2 = a - randInt(1, 2);
        const b = randInt(3, 6);
        const c = (a - a2) * b;
        const rules = `f(x) = { ${a}x if x < ${b}; ${a2}x + ${c} if x ≥ ${b} }`;
        const f = (x: number) => (x < b ? a * x : a2 * x + c);
        if (kind === 1) {
          let u = randInt(1, b + 5);
          if (u === b) u += 1;
          const first = u < b;
          const answer = f(u);
          return {
            id: "",
            type: "numeric",
            prompt: `${scene.lead} is ${rules}, in dollars. What is f(${u})?`,
            hint: first ? `${u} < ${b}, so use the first rule.` : `${u} ≥ ${b}, so use the second rule.`,
            answer,
            traps: trapsFor(answer, [
              trap(first ? a2 * u + c : a * u, first ? `${u} is less than ${b}, so the first rule (${a}x) is the one to use.` : `${u} is ${b} or more, so the second rule (${a2}x + ${c}) is the one to use.`, 0),
              first ? null : trap(a2 * u, `The second rule is ${a2}x + ${c}. Add the ${c}.`, 1),
            ]),
            explanation: first ? `${u} < ${b}, so use the first rule → f(${u}) = ${a}(${u}) = ${answer} dollars` : `${u} ≥ ${b}, so use the second rule → f(${u}) = ${a2}(${u}) + ${c} = ${a2 * u} + ${c} = ${answer} dollars`,
          };
        }
        // Two visits, one sum.
        const u = randInt(1, b - 1);
        const v = randInt(b + 1, b + 5);
        const total = f(u) + f(v);
        const visit = scene.unit === "hours" ? `${who} uses it for ${u} hours on Monday and ${v} hours on Tuesday.` : `${who} orders ${u} copies on Monday and ${v} copies on Tuesday.`;
        return {
          id: "",
          type: "numeric",
          prompt: `${scene.lead} is ${rules}, in dollars. ${visit} What is f(${u}) + f(${v})?`,
          hint: `Each amount picks its own rule: ${u} < ${b}, and ${v} ≥ ${b}. Work out both, then add.`,
          answer: total,
          traps: trapsFor(total, [
            trap(a * u + a * v, `${v} is ${b} or more, so f(${v}) uses ${a2}x + ${c}.`, 1),
            trap(a2 * u + c + a2 * v + c, `${u} is less than ${b}, so f(${u}) uses ${a}x.`, 0),
            trap(f(v), `That is f(${v}) alone. Add f(${u}).`, 2),
          ]),
          explanation: `f(${u}) = ${a}(${u}) = ${f(u)} → f(${v}) = ${a2}(${v}) + ${c} = ${f(v)} → ${f(u)} + ${f(v)} = ${total} dollars`,
        };
      }
      if (kind === 2) {
        // Shipping by weight: three rules, and a weight that may sit exactly on a boundary.
        const c1 = randInt(5, 8);
        const c2 = c1 + randInt(2, 4);
        const lo = randInt(1, 3);
        const hi = lo + randInt(2, 4);
        const r = randInt(2, 4);
        const c3 = c2 + 1 - r * hi;
        const third = lin(r, c3);
        const f = (x: number) => (x <= lo ? c1 : x <= hi ? c2 : r * x + c3);
        const u = pick([lo, hi, lo, hi, randInt(1, lo), randInt(lo + 1, hi), randInt(hi + 1, hi + 4)]);
        const answer = f(u);
        const piece = u <= lo ? 0 : u <= hi ? 1 : 2;
        const rule = ["first", "second", "third"][piece];
        const values = [c1, c2, r * u + c3];
        const others = [0, 1, 2].filter((k) => k !== piece);
        return {
          id: "",
          type: "numeric",
          prompt: `A shipping company charges by weight. The price for x pounds is f(x) = { ${c1} if x ≤ ${lo}; ${c2} if ${lo} < x ≤ ${hi}; ${third} if x > ${hi} }, in dollars. What is f(${u})?`,
          hint: `Check which stretch ${u} is in. A weight exactly on an edge goes with the rule that has ≤ at that edge.`,
          answer,
          traps: trapsFor(answer, [
            ...others.map((k) =>
              trap(
                values[k],
                u === lo && k === 1
                  ? `${u} is exactly ${lo}, and the first rule says x ≤ ${lo}, so ${u} belongs to the first rule.`
                  : u === hi && k === 2
                    ? `${u} is exactly ${hi}, and the second rule says x ≤ ${hi}, so ${u} belongs to the second rule.`
                    : `That is the ${["first", "second", "third"][k]} rule. ${u} pounds is in the ${rule} stretch.`,
                0,
              ),
            ),
          ]),
          explanation: `${u} is ${piece === 0 ? `${u} ≤ ${lo}` : piece === 1 ? `${lo} < ${u} ≤ ${hi}` : `${u} > ${hi}`}, so use the ${rule} rule → f(${u}) = ${piece === 2 ? `${r}(${u})${plusTerm(c3)} = ${r * u}${plusTerm(c3)} = ${answer}` : answer} dollars`,
        };
      }
      // kind 4: the same idea with no story, including negative inputs.
      const m = randInt(2, 5);
      const x = randInt(-8, 12);
      const first = x < 0;
      return {
        id: "",
        type: "numeric",
        prompt: `A function can use a different rule for different inputs. For f(x) = { −x if x < 0; ${coef(m)} if x ≥ 0 }, find f(${x}).`,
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
