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
import { systemGraph, withGraphs } from "@/data/algebra1/graph-cards";

/** Algebra 1, unit systems-equations: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "graphing-systems": (seeds) =>
    fillToCount("graphing-systems", seeds, PROBLEMS_PER_SKILL, withGraphs([1, 4, 7], (n) => systemGraph(n), (i) => {
      // 7 in 10 cards are a real comparison (two plans, two candles); the plain symbol cards fill the rest.
      const slot = ["G1", "P", "C", "G2", "P", "G1", "C", "G2", "G1", "P"][i % 10];
      const kind = slot === "C" ? 2 : slot === "P" ? [0, 3, 1][(Math.floor(i / 10) * 3 + (i % 10 === 1 ? 0 : i % 10 === 4 ? 1 : 2)) % 3] : -1;
      if (slot === "G1" || slot === "G2") {
        const [nameA, nameB, unit, what] = pick([["Gym A", "Gym B", "months", "dollars"], ["Phone plan A", "Phone plan B", "months", "dollars"], ["Bike shop A", "Bike shop B", "hours", "dollars"], ["Car rental A", "Car rental B", "days", "dollars"]]);
        const a1 = randInt(2, 6);
        const a2 = a1 + randInt(1, 4);
        const t = randInt(2, 8);
        const f2 = randInt(0, 3) * 5;
        const f1 = f2 + (a2 - a1) * t;
        const yv = f1 + a1 * t;
        const eq1 = lin(a1, f1);
        const eq2 = lin(a2, f2);
        const lines = `${nameA} charges y = ${eq1} ${what} for x ${unit}. ${nameB} charges y = ${eq2} ${what} for x ${unit}.`;
        if (slot === "G1") {
          return {
            id: "",
            type: "numeric",
            prompt: `${lines} After how many ${unit} do they cost the same?`,
            hint: `They cost the same where the two lines cross: set ${eq1} equal to ${eq2} and solve for x.`,
            answer: t,
            traps: trapsFor(t, [
              trap(yv, `That is what they cost when they match. The question asks how many ${unit} it takes.`, 3),
              trap(f1 - f2, `That is the difference in starting fees. It closes by ${a2 - a1} each ${unit.replace(/s$/, "")}: divide.`, 2),
              trap(Math.round(((f1 - f2) / (a1 + a2)) * 100) / 100, "Moving a term across the equals sign changes its sign: the rates are subtracted, not added.", 1),
            ]),
            explanation: [`set them equal: ${eq1} = ${eq2}`, `collect x on one side: ${f1 - f2} = ${coef(a2 - a1)}`, `x = ${f1 - f2} ÷ ${a2 - a1} = ${t}`, `they cost the same after ${t} ${unit}`].join(" → "),
          };
        }
        const answer = `(${t}, ${yv})`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${lines} Where do the two lines cross? Give the point (${unit}, ${what}).`,
          hint: "Set the two right sides equal, solve for x, then find y.",
          answer,
          choices: mcChoices(answer, [`(${yv}, ${t})`, `(${t + 1}, ${a1 * (t + 1) + f1})`, `(0, ${f1})`, `(0, ${f2})`]),
          traps: trapsFor(answer, [
            trap(`(${yv}, ${t})`, "The coordinates are in the wrong order: x (the number of " + unit + ") first.", 3),
            trap(`(${t + 1}, ${a1 * (t + 1) + f1})`, "That point is on one line only. The crossing point has to be on both.", 2),
            trap(`(0, ${f1})`, "That is where one line starts on the y-axis, not where the two lines cross.", 0),
            trap(`(0, ${f2})`, "That is where one line starts on the y-axis, not where the two lines cross.", 0),
          ]),
          explanation: [`set them equal: ${eq1} = ${eq2}`, `x = ${f1 - f2} ÷ ${a2 - a1} = ${t}`, `put x into the first line: y = ${yv}`, `they cross at ${answer}`].join(" → "),
        };
      }
      if (kind === 2) {
        // Two candles burning down: when are they the same height?
        const t = randInt(2, 8);
        const r2 = randInt(1, 3);
        const r1 = r2 + randInt(1, 3);
        const h2 = r2 * t + randInt(4, 12);
        const h1 = h2 + (r1 - r2) * t;
        return {
          id: "",
          type: "numeric",
          prompt: `Candle A is ${h1} cm tall and burns down ${r1} cm an hour. Candle B is ${h2} cm tall and burns down ${r2} cm an hour. After how many hours are they the same height?`,
          hint: `Write each height as a line: A = ${h1} − ${r1}t and B = ${h2} − ${r2}t. Where the lines cross, the heights match.`,
          answer: t,
          traps: trapsFor(t, [
            trap(h1 - r1 * t, "That is the height when they match. The question asks how many hours it takes.", 2),
            trap(Math.round(((h1 - h2) / (r1 + r2)) * 100) / 100, `Moving ${r2}t across the equals sign changes its sign: the gap closes by ${r1} − ${r2} cm an hour.`, 1),
            trap(h1 - h2, `That is the head start in cm. It closes by ${r1 - r2} cm each hour.`, 2),
          ]),
          explanation: [
            `set the heights equal: ${h1} − ${r1}t = ${h2} − ${r2}t`,
            `add ${r1}t and take ${h2} from both sides: ${h1 - h2} = ${coef(r1 - r2, "t")}`,
            `t = ${h1 - h2} ÷ ${r1 - r2} = ${t} hours`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // How many solutions: the same line, parallel lines, or crossing lines.
        const outcome = pick(["One", "None", "Infinitely many"] as const);
        const m = nonZero(-4, 4);
        const b = randInt(-6, 6);
        const B = pick([2, 3, -2, -1, 1]);
        const m2 = outcome === "One" ? m + nonZero(-2, 2) : m;
        const b2 = outcome === "Infinitely many" ? b : outcome === "None" ? b + nonZero(-4, 4) : randInt(-6, 6);
        // m2 x − y = −b2, scaled by B: (B m2) x − B y = −B b2, A kept positive.
        let [A, Bv, C] = [B * m2, -B, -B * b2];
        if (A < 0) [A, Bv, C] = [-A, -Bv, -C];
        const second = `${twoVar(A, Bv)} = ${C}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `How many solutions does the system y = ${lin(m, b)} and ${second} have?`,
          hint: "Get the second equation into y = mx + b. Different slopes cross once; the same slope is parallel or the very same line.",
          answer: outcome,
          choices: mcChoices(outcome, ["One", "None", "Infinitely many", "Two"]),
          traps: trapsFor(outcome, [
            trap("One", "Lines with the same slope never cross at a single point: they are parallel, or they are the same line.", 2),
            trap("None", outcome === "Infinitely many" ? "Same slope and the same y-intercept: it is the same line, so every point on it works." : "Different slopes cross exactly once.", 2),
            trap("Infinitely many", "That needs the very same line: the same slope and the same y-intercept.", 2),
            trap("Two", "Two straight lines cross at most once, unless they are the same line.", 2),
          ]),
          explanation: [
            `move the x term across in the second equation: ${coef(Bv, "y")} = ${lin(-A, C)}`,
            `${Bv === 1 ? "so" : `divide every term by ${Bv}:`} y = ${lin(m2, b2)}`,
            outcome === "One"
              ? `the slopes ${m} and ${m2} differ, so the lines cross once: one solution`
              : outcome === "None"
                ? `same slope, ${m}, but different y-intercepts: parallel lines, no solution`
                : "same slope and same y-intercept: the same line, infinitely many solutions",
          ].join(" → "),
        };
      }
      const x = nonZero(-4, 6);
      const y = randInt(-5, 8);
      const m1 = nonZero(-3, 3);
      let m2 = nonZero(-3, 3);
      while (m2 === m1) m2 = nonZero(-3, 3);
      const b1 = y - m1 * x;
      const b2 = y - m2 * x;
      const answer = `(${x}, ${y})`;
      const onLine = "That point is on one of the two lines only. The intersection has to satisfy both equations.";
      const onAxis = "That is where one line crosses the y-axis, not where the two lines cross each other.";
      // Points on one line only, so none of them is where the lines cross.
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Where do y = ${lin(m1, b1)} and y = ${lin(m2, b2)} intersect?`,
        hint: "Set the two right sides equal, solve for x, then find y.",
        answer,
        choices: mcChoices(answer, [
          `(${y}, ${x})`,
          `(${x + 1}, ${m1 * (x + 1) + b1})`,
          `(${x - 1}, ${m2 * (x - 1) + b2})`,
          `(0, ${b2})`,
          `(0, ${b1})`,
        ]),
        traps: trapsFor(answer, [
          trap(`(${y}, ${x})`, "The coordinates are in the wrong order. A point is (x, y): x first.", 4),
          trap(`(${x + 1}, ${m1 * (x + 1) + b1})`, onLine, 2),
          trap(`(${x - 1}, ${m2 * (x - 1) + b2})`, onLine, 2),
          trap(`(0, ${b2})`, onAxis, 0),
          trap(`(0, ${b1})`, onAxis, 0),
        ]),
        explanation: [
          `where they cross, the y-values match: ${lin(m1, b1)} = ${lin(m2, b2)}`,
          `collect x on the left and the numbers on the right: ${coef(m1 - m2)} = ${b2 - b1}`,
          `x = ${b2 - b1} ÷ ${par(m1 - m2)} = ${x}`,
          `put x into the first line: y = ${evalLin(m1, b1, x)}`,
          `they cross at ${answer}`,
        ].join(" → "),
      };
    })),

  substitution: (seeds) =>
    fillToCount("substitution", seeds, PROBLEMS_PER_SKILL, (i) => {
      // 7 in 10 cards are a real story (tickets with a ratio, ages); the plain "Solve" cards fill the rest.
      const slot = ["S", "P", "S", "A", "P", "S", "A", "S", "P", "A"][i % 10];
      const kind = slot === "A" ? 3 : slot === "P" ? [1, 2, 0][(Math.floor(i / 10) * 3 + (i % 10 === 1 ? 0 : i % 10 === 4 ? 1 : 2)) % 3] : -1;
      if (slot === "S") {
        const [xn, yn, pas, pbs] = pick<[string, string, number[], number[]]>([
          ["adult tickets", "student tickets", [8, 10, 12], [4, 5, 6]],
          ["T-shirts", "caps", [10, 12, 15], [5, 6, 8]],
          ["pizzas", "salads", [9, 10, 12], [4, 5, 6]],
          ["notebooks", "pens", [3, 4, 5], [2, 3]],
        ]);
        const pa = pick(pas);
        const pb = pick(pbs);
        const k = randInt(2, 4);
        const sx = randInt(4, 20);
        const sy = k * sx;
        const total = pa * sx + pb * sy;
        const askX = i % 2 === 0;
        const cn = (s: string) => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
        return {
          id: "",
          type: "numeric",
          prompt: `${cn(xn)} (x) cost $${pa} each and ${yn} (y) cost $${pb} each. There were ${k} times as many ${yn} as ${xn}, so y = ${k}x. Sales were $${total}: ${pa}x + ${pb}y = ${total}. How many ${askX ? xn : yn} were sold?`,
          hint: `Put ${k}x in for y in the sales equation: ${pa}x + ${pb}(${k}x) = ${total}.`,
          answer: askX ? sx : sy,
          traps: trapsFor(askX ? sx : sy, [
            trap(askX ? sy : sx, askX ? `That is the number of ${yn}. The question asks for ${xn}.` : `That is the number of ${xn}. Multiply by ${k} to get the ${yn}.`, 2),
            trap(Math.round((total / (pa + pb)) * 100) / 100, `The ${pb} multiplies the whole ${k}x, not just y: ${pa}x + ${pb * k}x.`, 0),
            trap(Math.round((total / (pa + pb + k)) * 100) / 100, `Put ${k}x in for y and multiply: ${pb} × ${k}x = ${pb * k}x. Do not add the ${k} on its own.`, 0),
          ]),
          explanation: [`put ${k}x in for y: ${pa}x + ${pb}(${k}x) = ${total}`, `${pa}x + ${pb * k}x = ${total}, so ${pa + pb * k}x = ${total}`, `x = ${total} ÷ ${pa + pb * k} = ${sx}`, askX ? null : `y = ${k} × ${sx} = ${sy}`].filter(Boolean).join(" → "),
        };
      }
      if (kind === 1) {
        // x already alone: put it into the other equation.
        const y = nonZero(-6, 8);
        const p = pick([2, 3, -2, 4, -3]);
        const q = randInt(-6, 6);
        const x = p * y + q;
        const a = randInt(2, 5);
        let b = randInt(1, 5);
        if (a * p === b) b += 1;
        const c = a * x - b * y;
        const askY = randInt(0, 2) > 0;
        const subSteps = [
          `put ${lin(p, q, "y")} in for x, in brackets: ${a}(${lin(p, q, "y")}) − ${coef(b, "y")} = ${c}`,
          `distribute the ${a}: ${lin(a * p, a * q, "y")} − ${coef(b, "y")} = ${c}`,
          `combine the y terms: ${lin(a * p - b, a * q, "y")} = ${c}`,
          q === 0 ? null : `${a * q > 0 ? `take ${a * q} from` : `add ${-a * q} to`} both sides: ${coef(a * p - b, "y")} = ${c - a * q}`,
          `y = ${c - a * q} ÷ ${par(a * p - b)} = ${y}`,
          askY ? null : `x = ${p}(${y})${plusTerm(q)} = ${x}`,
        ].filter(Boolean);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve: x = ${lin(p, q, "y")} and ${a}x − ${coef(b, "y")} = ${c}. What is ${askY ? "y" : "x"}?`,
          hint: `Put ${lin(p, q, "y")} in for x in the second equation, in brackets: ${a}(${lin(p, q, "y")}) − ${coef(b, "y")} = ${c}.`,
          answer: askY ? y : x,
          traps: trapsFor(askY ? y : x, [
            trap(askY ? x : y, askY ? "That is x. The question asks for y." : `That is y. Put it into x = ${lin(p, q, "y")} to get x.`, subSteps.length - 1),
            trap(Math.round(((c - q) / (a * p - b)) * 100) / 100, `The ${a} multiplies the whole bracket, the ${Math.abs(q)} too.`, 1),
          ]),
          explanation: subSteps.join(" → "),
        };
      }
      if (kind === 2) {
        // y alone in the first, a coefficient on y in the second.
        const x = nonZero(-5, 7);
        const m = nonZero(-3, 4);
        const b = randInt(-6, 6);
        const y = m * x + b;
        const a = randInt(1, 5);
        let c = pick([2, 3, -2, -3, 4]);
        if (a + c * m === 0) c = c > 0 ? c + 1 : c - 1;
        const d = a * x + c * y;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve: y = ${lin(m, b)} and ${twoVar(a, c)} = ${d}. What is x?`,
          hint: `Put ${lin(m, b)} in for y, in brackets: ${coef(a)}${c < 0 ? " − " : " + "}${Math.abs(c)}(${lin(m, b)}) = ${d}. Distribute, then solve.`,
          answer: x,
          traps: trapsFor(x, [
            trap(y, "That is y. The question asks for x.", b === 0 ? 3 : 4),
            trap(Math.round(((d - b) / (a + c * m)) * 100) / 100, `The ${c} multiplies the whole bracket, the ${Math.abs(b)} too.`, 1),
            trap(Math.round(((d - c * b) / (a + m)) * 100) / 100, `The ${c} multiplies the x term in the bracket as well.`, 1),
          ]),
          explanation: [
            `put ${lin(m, b)} in for y, in brackets: ${coef(a)}${c < 0 ? " − " : " + "}${Math.abs(c)}(${lin(m, b)}) = ${d}`,
            `distribute the ${c}: ${coef(a)}${plusTerm(c * m, "x")}${plusTerm(c * b)} = ${d}`,
            `combine the x terms: ${lin(a + c * m, c * b)} = ${d}`,
            b === 0 ? null : `${c * b > 0 ? `take ${c * b} from` : `add ${-c * b} to`} both sides: ${coef(a + c * m)} = ${d - c * b}`,
            a + c * m === 1 ? `x is by itself: x = ${x}` : `x = ${d - c * b} ÷ ${par(a + c * m)} = ${x}`,
          ].filter(Boolean).join(" → "),
        };
      }
      if (kind === 3) {
        // Ages now and later.
        const [p1, p2] = pickTwo(NAMES);
        const k = randInt(2, 4);
        const young = randInt(3, 12);
        const old = k * young;
        const later = randInt(2, 8);
        const sum = old + young + 2 * later;
        return {
          id: "",
          type: "numeric",
          prompt: `${p1} is ${k} times as old as ${p2}. In ${later} years, their ages will add up to ${sum}. How old is ${p1} now?`,
          hint: `Let ${p2}'s age be a, so ${p1} is ${k}a. In ${later} years: (${k}a + ${later}) + (a + ${later}) = ${sum}.`,
          answer: old,
          traps: trapsFor(old, [
            trap(young, `That is ${p2}'s age. ${p1} is ${k} times as old.`, 3),
            trap(old + later, `That is ${p1}'s age in ${later} years. The question asks about now.`, 3),
            trap((sum - later) / (k + 1) * k, `Both of them get ${later} years older: take off ${2 * later}, not ${later}.`, 1),
          ]),
          explanation: [
            `let ${p2}'s age be a, so ${p1} is ${k}a; in ${later} years: (${k}a + ${later}) + (a + ${later}) = ${sum}`,
            `combine like terms: ${k + 1}a + ${2 * later} = ${sum}`,
            `${k + 1}a = ${sum - 2 * later}, so a = ${sum - 2 * later} ÷ ${k + 1} = ${young}`,
            `${p1} is ${k} × ${young} = ${old}`,
          ].join(" → "),
        };
      }
      const x = randInt(-3, 8);
      const m = randInt(1, 4);
      const b = randInt(-5, 6);
      const a = pick([1, 1, 2, 3]);
      const y = m * x + b;
      const total = a * x + y;
      const askX = i % 2 === 0;
      const system = `y = ${lin(m, b)} and ${coef(a)} + y = ${total}`;
      const swapSteps = [
        `put ${lin(m, b)} in for y: ${coef(a)} + (${lin(m, b)}) = ${total}`,
        `combine the x terms: ${lin(a + m, b)} = ${total}`,
        b === 0 ? null : `${b > 0 ? `take ${b} from` : `add ${-b} to`} both sides: ${coef(a + m)} = ${total - b}`,
        `x = ${total - b} ÷ ${a + m} = ${x}`,
        askX ? null : `put x into y = ${lin(m, b)}: y = ${evalLin(m, b, x)}`,
      ].filter(Boolean);
      return {
        id: "",
        type: "numeric",
        prompt: `Solve: ${system}. What is ${askX ? "x" : "y"}?`,
        hint: askX ? `Swap ${lin(m, b)} in for y in the second equation.` : "Find x first, then put it into y = ...",
        answer: askX ? x : y,
        traps: trapsFor(askX ? x : y, [
          trap(askX ? y : x, askX ? "That is y. The question asks for x." : `That is x. Put it into y = ${lin(m, b)} to get y.`, swapSteps.length - 1),
          askX ? trap(total - b, `After swapping ${lin(m, b)} in for y, the x terms combine to ${coef(a + m)}: divide by ${a + m} at the end.`, b === 0 ? 2 : 3) : null,
        ]),
        explanation: swapSteps.join(" → "),
      };
    }),

  elimination: (seeds) =>
    fillToCount("elimination", seeds, PROBLEMS_PER_SKILL, (i) => {
      // 7 in 10 cards are a real story (two receipts, two orders); the plain "Solve" and step cards fill the rest.
      // Levels ramp a session (rampUp in lib/problem-order.ts). 1: a variable cancels as it stands, over half the
      // cards. 2: multiply one equation first. 3: multiply both, about 2 in 10. Until Dec 2026 more than half
      // were level 3, in any order, and students skipped one for every two they solved.
      const slot = ["E1", "P", "E2", "K4", "P", "E1", "E3", "E2", "P", "E1"][i % 10];
      const plain = Math.floor(i / 10) * 3 + (i % 10 === 1 ? 0 : i % 10 === 4 ? 1 : 2);
      const kind = slot === "K4" ? 4 : slot === "P" ? [1, 2, 0, 3][plain % 4] : -1;
      if (slot[0] === "E") {
        const [xn, yn, xs, ys] = pick<[string, string, number[], number[]]>([
          ["sandwiches", "juices", [5, 6, 7, 8], [2, 3, 4]],
          ["slices of pizza", "sodas", [3, 4, 5], [2, 3]],
          ["movie tickets", "popcorns", [8, 9, 10, 12], [4, 5, 6]],
          ["notebooks", "pens", [3, 4, 5], [2, 3]],
        ]);
        const px = pick(xs);
        const py = pick(ys);
        const one = (s: string) => (s === "slices of pizza" ? "slice of pizza" : s === "sandwiches" ? "sandwich" : s.replace(/s$/, ""));
        const orders = (a1: number, b1: number, a2: number, b2: number, askX: boolean) => {
          const [t1, t2] = [a1 * px + b1 * py, a2 * px + b2 * py];
          return {
            t1,
            t2,
            prompt: `${a1} ${xn} (x) and ${b1} ${yn} (y) cost $${t1}, so ${a1}x + ${b1}y = ${t1}. ${a2} ${xn} and ${b2} ${yn} cost $${t2}, so ${a2}x + ${b2}y = ${t2}. How many dollars does one ${one(askX ? xn : yn)} cost?`,
          };
        };
        // The slips every two-order card invites. `found` is the step where the price that comes out first is known.
        const slips = (o: { t1: number; t2: number }, items: number, askX: boolean, firstIsX: boolean, found: number) =>
          trapsFor(askX ? px : py, [
            trap(askX ? py : px, `That is the price of one ${one(askX ? yn : xn)}. The question asks about the other item.`, askX === firstIsX ? found : found + 1),
            trap(Math.round((o.t1 / items) * 100) / 100, "The items have different prices, so the total cannot be shared evenly. Cancel one item first.", 0),
            trap(Math.abs(o.t1 - o.t2), slot === "E1" ? "That is the difference between the two totals, the price of more than one. Divide it by how many extra there are." : "That is the difference between the two totals, not a price. Cancel one item and divide.", 1),
          ]);
        if (slot === "E1") {
          // The same number of one item in both orders: subtract, and that item is gone.
          const sameY = randInt(0, 1) === 0;
          const same = randInt(2, 4);
          const extra = randInt(2, 3);
          const less = pick([2, 3, 4, 5].filter((n) => n !== same));
          const more = less + extra;
          const askX = randInt(0, 2) > 0 ? sameY : !sameY;
          const o = sameY ? orders(more, same, less, same, askX) : orders(same, more, same, less, askX);
          const [left, price, v] = sameY ? [xn, px, "x"] : [yn, py, "y"];
          const [gone, goneV, other] = sameY ? [yn, "y", py] : [xn, "x", px];
          return {
            id: "",
            type: "numeric",
            level: 1,
            prompt: o.prompt,
            hint: `Both orders have ${same} ${gone}. Subtract the second equation from the first: the ${goneV} terms cancel, and only ${left} are left.`,
            answer: askX ? px : py,
            traps: slips(o, more + same, askX, sameY, 1),
            explanation: [
              `subtract the second equation from the first, so ${same}${goneV} cancels: ${extra}${v} = ${o.t1} − ${o.t2} = ${extra * price}`,
              `${v} = ${extra * price} ÷ ${extra} = ${price}`,
              askX === sameY ? null : sameY ? `put x = ${px} into the first equation: ${more}(${px}) + ${same}y = ${o.t1}, so ${same}y = ${same * other} and y = ${other}` : `put y = ${py} into the first equation: ${same}x + ${more}(${py}) = ${o.t1}, so ${same}x = ${same * other} and x = ${other}`,
            ].filter(Boolean).join(" → "),
          };
        }
        if (slot === "E2") {
          // One count is double or triple the other: multiply that one equation, then subtract.
          const [a1, k] = pick([[2, 2], [2, 3], [3, 2]]);
          const b1 = randInt(2, 4);
          // Not the same count of the second item, which would cancel with no multiplying at all.
          const b2 = pick([2, 3, 4, 5].filter((n) => n !== b1 && n < k * b1));
          const askX = randInt(0, 2) === 0;
          const o = orders(a1, b1, k * a1, b2, askX);
          const d = k * b1 - b2;
          return {
            id: "",
            type: "numeric",
            level: 2,
            prompt: o.prompt,
            hint: `Multiply the first equation by ${k}, so both equations have ${k * a1}x. Then subtract: the x terms cancel.`,
            answer: askX ? px : py,
            traps: slips(o, a1 + b1, askX, false, 2),
            explanation: [
              `multiply every term of the first equation by ${k}: ${k * a1}x + ${k * b1}y = ${k * o.t1}`,
              `subtract the second equation, so ${k * a1}x cancels: ${coef(d, "y")} = ${k * o.t1} − ${o.t2} = ${d * py}`,
              d === 1 ? `that is one ${one(yn)}: y = ${py}` : `y = ${d * py} ÷ ${d} = ${py}`,
              askX ? `put y = ${py} into the first equation: ${a1}x + ${b1}(${py}) = ${o.t1}, so ${a1}x = ${a1 * px} and x = ${px}` : null,
            ].filter(Boolean).join(" → "),
          };
        }
        // Neither count divides the other: multiply both equations to make the x terms match.
        // No count divides its partner, or one multiplier would do. Every choice here leaves a positive number of the second item after subtracting.
        const [a1, a2, b1, b2] = pick(
          [[2, 3], [3, 2], [2, 5]].flatMap(([m, n]) =>
            [2, 3, 4, 5].flatMap((p) => [2, 3, 4, 5].filter((q) => p * n > q * m && p % q !== 0 && q % p !== 0).map((q) => [m, n, p, q]))
          )
        );
        const askX = randInt(0, 2) === 0;
        const o = orders(a1, b1, a2, b2, askX);
        const d = b1 * a2 - b2 * a1;
        return {
          id: "",
          type: "numeric",
          level: 3,
          prompt: o.prompt,
          hint: `Make both x terms ${a1 * a2}x: multiply the first equation by ${a2} and the second by ${a1}. Then subtract: the x terms cancel.`,
          answer: askX ? px : py,
          traps: slips(o, a1 + b1, askX, false, 2),
          explanation: [
            `multiply the first equation by ${a2} and the second by ${a1}: ${a1 * a2}x + ${b1 * a2}y = ${o.t1 * a2} and ${a1 * a2}x + ${b2 * a1}y = ${o.t2 * a1}`,
            `subtract the second from the first, so ${a1 * a2}x cancels: ${coef(d, "y")} = ${d * py}`,
            d === 1 ? `that is one ${one(yn)}: y = ${py}` : `y = ${d * py} ÷ ${d} = ${py}`,
            askX ? `put y = ${py} into the first equation: ${a1}x + ${b1}(${py}) = ${o.t1}, so ${a1}x = ${a1 * px} and x = ${px}` : null,
          ].filter(Boolean).join(" → "),
        };
      }
      const x = nonZero(-5, 9);
      const y = nonZero(-6, 8);
      // The plain systems are answered with both values, the way a solution is
      // written: half as a point in one go, half one variable at a time.
      const form: "point" | "point-steps" = Math.floor(plain / 4) % 2 === 0 ? "point-steps" : "point";
      const ask = form === "point" ? "Write the solution as a point (x, y)." : "Find x and y, one at a time.";
      const pointTraps = (px: number, py: number, lastStep: number) =>
        trapsFor(`(${px}, ${py})`, [
          px === py ? null : { value: `(${py}, ${px})`, why: "Those are the right two numbers in the wrong order. A point is written (x, y): x goes first.", step: lastStep },
        ]);
      if (kind === 0) {
        const xs = randInt(1, 10);
        const ys = randInt(-4, 9);
        const sum = xs + ys;
        const diff = xs - ys;
        return {
          id: "",
          type: "step-order",
          level: 1,
          prompt: `Order the steps to solve: x + y = ${sum} and x − y = ${diff}`,
          hint: "Adding the equations cancels y.",
          correctOrder: [0, 1, 2, 3],
          steps: [`Add the equations: 2x = ${2 * xs}`, `Solve: x = ${xs}`, "Put x into the first equation", `Solve for y: y = ${ys}`],
          explanation: "Adding the equations cancels y straight away; then x goes back in to find y.",
        };
      }
      if (kind === 2) {
        // Multiply one equation so the y terms cancel.
        const a = randInt(1, 4);
        const b = randInt(1, 4);
        const k = randInt(2, 3);
        const d = randInt(1, 5);
        const c = a * x + b * y;
        const f = d * x - k * b * y;
        return {
          id: "",
          type: "numeric",
          answerForm: form,
          level: 2,
          prompt: `Solve: ${twoVar(a, b)} = ${c} and ${twoVar(d, -k * b)} = ${f}. ${ask}`,
          hint: `Multiply the first equation by ${k}, so its y term is ${coef(k * b, "y")}. Then add the equations: the y terms cancel.`,
          answer: `(${x}, ${y})`,
          traps: pointTraps(x, y, 5),
          explanation: [
            `multiply every term of the first equation by ${k}: ${twoVar(k * a, k * b)} = ${k * c}`,
            `add the equations, so the y terms cancel: ${coef(k * a + d)} = ${k * c + f}`,
            `x = ${k * c + f} ÷ ${k * a + d} = ${x}`,
            `put x into the first equation: ${a}(${x})${plusTerm(b, "y")} = ${c}`,
            `${coef(b, "y")} = ${c - a * x}, so y = ${c - a * x} ÷ ${b} = ${y}`,
            `the solution is (${x}, ${y})`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Multiply both equations to line up the x terms.
        const [a1, a2] = pick([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3]]);
        // The y terms take two multipliers as well, so there is no shorter way round.
        const [b1, b2] = pick(
          [[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3]]
            .flatMap(([m, n]) => [[m, n], [m, -n], [-m, n], [-m, -n]])
            .filter(([m, n]) => a1 * n !== a2 * m)
        );
        const c1 = a1 * x + b1 * y;
        const c2 = a2 * x + b2 * y;
        const L = lcm(a1, a2);
        return {
          id: "",
          type: "numeric",
          answerForm: form,
          level: 3,
          prompt: `Solve: ${twoVar(a1, b1)} = ${c1} and ${twoVar(a2, b2)} = ${c2}. ${ask}`,
          hint: `Make the x terms match: multiply the first equation by ${L / a1} and the second by ${L / a2}, then subtract.`,
          answer: `(${x}, ${y})`,
          traps: pointTraps(x, y, 5),
          explanation: [
            `multiply the first equation by ${L / a1}: ${twoVar(L, (L / a1) * b1)} = ${(L / a1) * c1}`,
            `multiply the second equation by ${L / a2}: ${twoVar(L, (L / a2) * b2)} = ${(L / a2) * c2}`,
            `subtract, so the x terms cancel: ${coef((L / a1) * b1 - (L / a2) * b2, "y")} = ${(L / a1) * c1 - (L / a2) * c2}`,
            `y = ${(L / a1) * c1 - (L / a2) * c2} ÷ ${par((L / a1) * b1 - (L / a2) * b2)} = ${y}`,
            `put y = ${y} into the first equation: ${coef(a1)}${plusTerm(b1 * y)} = ${c1}, so ${coef(a1)} = ${a1 * x} and x = ${x}`,
            `the solution is (${x}, ${y})`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // Two receipts: same number of notebooks, so subtracting leaves the pens.
        const pen = randInt(1, 4);
        const book = randInt(2, 9);
        const p1 = randInt(3, 7);
        const p2 = randInt(1, p1 - 1);
        const n = randInt(2, 4);
        const t1 = p1 * pen + n * book;
        const t2 = p2 * pen + n * book;
        const askBook = randInt(0, 1) === 0;
        return {
          id: "",
          type: "numeric",
          level: 1,
          prompt: `${p1} pens and ${n} notebooks cost $${t1}. ${p2} ${p2 === 1 ? "pen" : "pens"} and ${n} notebooks cost $${t2}. How many dollars does one ${askBook ? "notebook" : "pen"} cost?`,
          hint: `Write ${p1}p + ${n}n = ${t1} and ${p2 === 1 ? "" : p2}p + ${n}n = ${t2}. Subtract them: the notebooks cancel.`,
          answer: askBook ? book : pen,
          traps: trapsFor(askBook ? book : pen, [
            trap(askBook ? pen : book, askBook ? "That is the price of a pen. Put it back in to find a notebook." : "That is the price of a notebook. The question asks for a pen.", askBook ? 3 : 1),
            trap(t1 - t2, `That is the cost of ${p1 - p2} pens. Divide by ${p1 - p2}.`, 1),
            trap(Math.round((t1 / (p1 + n)) * 100) / 100, "Pens and notebooks cost different amounts, so the total cannot be split evenly. Subtract the receipts first.", 0),
          ]),
          explanation: [
            `subtract the receipts, so the notebooks cancel: (${p1}p + ${n}n) − (${p2 === 1 ? "" : p2}p + ${n}n) = ${t1} − ${t2}, so ${coef(p1 - p2, "p")} = ${t1 - t2}`,
            p1 - p2 === 1 ? `that is the price of one pen: p = ${pen}` : `p = ${t1 - t2} ÷ ${p1 - p2} = ${pen}`,
            askBook ? `put p = ${pen} into the first receipt: ${p1}(${pen}) + ${n}n = ${t1}` : null,
            askBook ? `${n}n = ${t1} − ${p1 * pen} = ${t1 - p1 * pen}, so n = ${t1 - p1 * pen} ÷ ${n} = ${book}` : null,
          ].filter(Boolean).join(" → "),
        };
      }
      // Two coefficients on x, and y cancelling: ax + y and cx − y.
      const a = pick([1, 1, 2, 3]);
      const c = pick([1, 2, 3]);
      const xx = randInt(1, 10);
      const yy = randInt(-4, 9);
      const s1 = a * xx + yy;
      const s2 = c * xx - yy;
      return {
        id: "",
        type: "numeric",
        answerForm: form,
        level: 1,
        prompt: `Solve: ${coef(a)} + y = ${s1} and ${coef(c)} − y = ${s2}. ${ask}`,
        hint: "Add the two equations: the y terms cancel.",
        answer: `(${xx}, ${yy})`,
        traps: pointTraps(xx, yy, 3),
        explanation: [
          `add the equations, so y and −y cancel: ${coef(a + c)} = ${s2 === 0 ? `${s1}` : `${s1} + ${par(s2)} = ${s1 + s2}`}`,
          `x = ${s1 + s2} ÷ ${a + c} = ${xx}`,
          `put x = ${xx} into the first equation: ${a * xx} + y = ${s1}, so y = ${yy}`,
          `the solution is (${xx}, ${yy})`,
        ].join(" → "),
      };
    }),

  "systems-word-problems": (seeds) =>
    fillToCount("systems-word-problems", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      if (kind === 0) {
        const adultPrice = randInt(6, 12);
        const childPrice = adultPrice - randInt(2, 4);
        const adults = randInt(3, 10);
        const children = randInt(3, 10);
        const total = adults + children;
        const cost = adultPrice * adults + childPrice * children;
        return {
          id: "",
          type: "numeric",
          prompt: `Tickets cost $${adultPrice} (adult) and $${childPrice} (child). ${total} tickets sold for $${cost}. How many adult tickets?`,
          hint: "Let a + c = the number of tickets, and write a second equation for the money.",
          answer: adults,
          traps: trapsFor(adults, [
            trap(children, "That is the number of child tickets. The question asks for the adult tickets.", 1),
            trap(total, "That is every ticket sold. The question asks for the adults only.", 0),
          ]),
          explanation: [
            `tickets: a + c = ${total}; money: ${adultPrice}a + ${childPrice}c = ${cost}`,
            `c = ${total} − a, so ${adultPrice}a + ${childPrice}(${total} − a) = ${cost}`,
            `distribute: ${adultPrice}a + ${childPrice * total} − ${childPrice}a = ${cost}`,
            `${coef(adultPrice - childPrice, "a")} = ${cost} − ${childPrice * total} = ${cost - childPrice * total}`,
            `a = ${cost - childPrice * total} ÷ ${adultPrice - childPrice} = ${adults}`,
          ].join(" → "),
        };
      }
      if (kind === 1) {
        const twos = randInt(3, 12);
        const threes = randInt(2, 8);
        const shots = twos + threes;
        const points = 2 * twos + 3 * threes;
        return {
          id: "",
          type: "numeric",
          prompt: `A player made ${shots} baskets, all 2-pointers and 3-pointers, for ${points} points. How many 3-pointers?`,
          hint: "Let t + h = the baskets and write a second equation for the points.",
          answer: threes,
          traps: trapsFor(threes, [
            trap(twos, "That is the number of 2-pointers. The question asks for the 3-pointers.", 1),
            trap(shots, "That is every basket. The question asks for the 3-pointers only.", 0),
          ]),
          explanation: [
            `baskets: t + h = ${shots}; points: 2t + 3h = ${points}`,
            `t = ${shots} − h, so 2(${shots} − h) + 3h = ${points}`,
            `distribute: ${2 * shots} − 2h + 3h = ${points}, so ${2 * shots} + h = ${points}`,
            `h = ${points} − ${2 * shots} = ${points - 2 * shots}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        const quarters = randInt(2, 12);
        const dimes = randInt(2, 12);
        const coins = quarters + dimes;
        const cents = 25 * quarters + 10 * dimes;
        return {
          id: "",
          type: "numeric",
          prompt: `You have ${coins} coins, all quarters and dimes, worth $${money(cents / 100)}. How many quarters?`,
          hint: `Work in cents: a quarter is 25 and a dime is 10. Write q + d = ${coins} and 25q + 10d = ${cents}, then solve for q.`,
          answer: quarters,
          traps: trapsFor(quarters, [
            trap(dimes, "That is the number of dimes. The question asks for the quarters.", 1),
            trap(coins, "That is every coin. The question asks for the quarters only.", 0),
          ]),
          explanation: [
            `coins: q + d = ${coins}; value in cents: 25q + 10d = ${cents}`,
            `d = ${coins} − q, so 25q + 10(${coins} − q) = ${cents}`,
            `distribute: 25q + ${10 * coins} − 10q = ${cents}, so 15q = ${cents} − ${10 * coins} = ${cents - 10 * coins}`,
            `q = ${cents - 10 * coins} ÷ 15 = ${quarters}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // A coffee blend from two prices.
        const cheap = randInt(6, 10);
        const dear = cheap + randInt(3, 6);
        const pounds = pick([10, 20, 25, 50]);
        const a = randInt(1, pounds - 1);
        const value = a * cheap + (pounds - a) * dear;
        return {
          id: "",
          type: "numeric",
          prompt: `A coffee shop mixes beans that cost $${cheap} a pound with beans that cost $${dear} a pound. It makes ${pounds} pounds of a blend worth $${money(value / pounds)} a pound. How many pounds of the $${cheap} beans go in?`,
          hint: `Let c + d = ${pounds}, and the money: ${cheap}c + ${dear}d = ${pounds} × ${money(value / pounds)}.`,
          answer: a,
          traps: trapsFor(a, [
            trap(pounds - a, `That is the pounds of the $${dear} beans. The question asks for the $${cheap} ones.`, 1),
            trap(pounds / 2, "Half and half only works when the blend's price is exactly halfway between the two.", 0),
            trap(value, "That is what the whole blend is worth. Set up the two equations and solve for the pounds.", 0),
          ]),
          explanation: [
            `pounds: c + d = ${pounds}; money: ${cheap}c + ${dear}d = ${pounds} × ${money(value / pounds)} = ${value}`,
            `d = ${pounds} − c, so ${cheap}c + ${dear}(${pounds} − c) = ${value}`,
            `distribute: ${cheap}c + ${dear * pounds} − ${dear}c = ${value}, so ${dear * pounds} − ${coef(dear - cheap, "c")} = ${value}`,
            `${coef(dear - cheap, "c")} = ${dear * pounds} − ${value} = ${dear * pounds - value}`,
            `c = ${dear * pounds - value} ÷ ${dear - cheap} = ${a}`,
          ].join(" → "),
        };
      }
      // A boat with and against the current.
      const t1 = randInt(1, 3);
      const t2 = t1 + randInt(1, 3);
      let k = randInt(2, 6);
      if ((k * (t1 + t2)) % 2 === 1) k += 1;
      const down = t2 * k;
      const up = t1 * k;
      const boat = (down + up) / 2;
      const current = (down - up) / 2;
      const miles = t1 * down;
      const askCurrent = randInt(0, 1) === 0;
      return {
        id: "",
        type: "numeric",
        prompt: `A boat travels ${miles} miles downstream in ${t1 === 1 ? "1 hour" : `${t1} hours`} and the same ${miles} miles back upstream in ${t2} hours. What is the speed of the ${askCurrent ? "current" : "boat in still water"}, in miles per hour?`,
        hint: `Downstream the speeds add: b + c = ${miles} ÷ ${t1}. Upstream the current slows it: b − c = ${miles} ÷ ${t2}.`,
        answer: askCurrent ? current : boat,
        traps: trapsFor(askCurrent ? current : boat, [
          trap(askCurrent ? boat : current, askCurrent ? "That is the boat's own speed. Subtract the equations to find the current." : "That is the current. Add the equations to find the boat's speed.", 2),
          trap(down, "That is the speed going downstream, boat and current together.", 0),
          trap(up, "That is the speed going upstream, the current slowing the boat.", 1),
        ]),
        explanation: [
          `downstream the speeds add: b + c = ${miles} ÷ ${t1} = ${down}`,
          `upstream the current slows it: b − c = ${miles} ÷ ${t2} = ${up}`,
          askCurrent ? `subtract the equations: 2c = ${down} − ${up} = ${down - up}` : `add the equations: 2b = ${down} + ${up} = ${down + up}`,
          askCurrent ? `c = ${down - up} ÷ 2 = ${current}` : `b = ${down + up} ÷ 2 = ${boat}`,
        ].join(" → "),
      };
    }),
};
