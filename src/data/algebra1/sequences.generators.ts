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

/** Real situations that grow or shrink by the same amount each step (arithmetic). */
interface SeqStory {
  /** +1 goes up by d each step, -1 goes down. */
  dir: 1 | -1;
  a: [number, number];
  d: [number, number];
  term: string;
  intro: (a: number, d: number) => string;
  /** A lowercase clause naming the term number first, then its value. */
  have: (n: number, v: number) => string;
  askVal: (n: number) => string;
  askFirst: string;
  askStep: string;
  askWhen: (v: number) => string;
}

const SEQ_STORIES: SeqStory[] = [
  {
    dir: 1, a: [12, 24], d: [2, 5], term: "row",
    intro: (a, d) => `The first row of a theater has ${a} seats, and each row has ${d} more seats than the row in front of it.`,
    have: (n, v) => `row ${n} has ${v} seats`,
    askVal: (n) => `How many seats are in row ${n}?`,
    askFirst: "How many seats are in the first row?",
    askStep: "How many more seats does each row have than the row before it? (That number is the common difference, d.)",
    askWhen: (v) => `Which row has ${v} seats? Type the row number.`,
  },
  {
    dir: 1, a: [20, 60], d: [5, 15], term: "week",
    intro: (a, d) => `A jar holds $${a} in the first week, and $${d} more is added each week.`,
    have: (n, v) => `in week ${n} the jar holds $${v}`,
    askVal: (n) => `How many dollars are in the jar in week ${n}?`,
    askFirst: "How many dollars were in the jar in the first week?",
    askStep: "How many dollars are added each week? (That number is the common difference, d.)",
    askWhen: (v) => `In which week does the jar hold $${v}? Type the week number.`,
  },
  {
    dir: -1, a: [60, 140], d: [4, 9], term: "day",
    intro: (a, d) => `A tank holds ${a} gallons on the first day and loses ${d} gallons every day.`,
    have: (n, v) => `on day ${n} the tank holds ${v} gallons`,
    askVal: (n) => `How many gallons are in the tank on day ${n}?`,
    askFirst: "How many gallons were in the tank on the first day?",
    askStep: "By how many gallons does the amount change each day? Use a minus sign, since it goes down. (That number is the common difference, d.)",
    askWhen: (v) => `On which day does the tank hold ${v} gallons? Type the day number.`,
  },
  {
    dir: 1, a: [10, 25], d: [2, 5], term: "day",
    intro: (a, d) => `Sam runs ${a} minutes on the first day and ${d} more minutes each day after that.`,
    have: (n, v) => `on day ${n} Sam runs ${v} minutes`,
    askVal: (n) => `How many minutes does Sam run on day ${n}?`,
    askFirst: "How many minutes did Sam run on the first day?",
    askStep: "How many more minutes does Sam run each day? (That number is the common difference, d.)",
    askWhen: (v) => `On which day does Sam run ${v} minutes? Type the day number.`,
  },
  {
    dir: -1, a: [30, 52], d: [1, 3], term: "row",
    intro: (a, d) => `A stack of cans has ${a} cans in the bottom row, and each row up has ${d} fewer cans.`,
    have: (n, v) => `counting from the bottom, row ${n} has ${v} cans`,
    askVal: (n) => `How many cans are in row ${n}, counting from the bottom?`,
    askFirst: "How many cans are in the bottom row?",
    askStep: "By how many cans does each row change? Use a minus sign, since it goes down. (That number is the common difference, d.)",
    askWhen: (v) => `Which row has ${v} cans? Type the row number, counting from the bottom.`,
  },
];

/** Algebra 1, unit sequences: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "arithmetic-sequences": (seeds) =>
    fillToCount("arithmetic-sequences", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 10;
      const a1 = randInt(-10, 12);
      const d = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
      const shown = `${a1}, ${a1 + d}, ${a1 + 2 * d}, ${a1 + 3 * d}, ...`;
      if (kind === 0) {
        const n = randInt(8, 15);
        return {
          id: "",
          type: "numeric",
          prompt: `Each term of ${shown} is the one before it plus the same number. What is the ${ordinal(n)} term?`,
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
      if (kind === 1) {
        return {
          id: "",
          type: "numeric",
          prompt: `What is the common difference, the number added each time, in ${shown}?`,
          hint: "Subtract any term from the one after it.",
          answer: d,
          traps: trapsFor(d, [
            trap(-d, "Subtract the earlier term from the later one: second minus first. The sign says whether the terms go up or down.", 0),
            trap(a1 + d, "That is the second term. The common difference is what gets added to reach it from the first term.", 0),
            trap(a1, "That is the first term, not the gap between terms.", 0),
          ]),
          explanation: `subtract the first term from the second: ${less(a1 + d, a1)} = ${d} → check the next pair: ${less(a1 + 2 * d, a1 + d)} = ${d}, so each term ${d > 0 ? "goes up" : "goes down"} by ${Math.abs(d)} and d = ${d}`,
        };
      }
      if (kind === 2) {
        // A term far down the line, from a₁ and d.
        const n = randInt(15, 40);
        const t = a1 + (n - 1) * d;
        return {
          id: "",
          type: "numeric",
          prompt: `An arithmetic sequence starts at a₁ = ${a1} and changes by d = ${d} each step. What is the ${ordinal(n)} term, a${sub(n)}?`,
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
      // Stories: the same amount is added (or taken away) at every step.
      const st = pick(SEQ_STORIES);
      const dd = randInt(st.d[0], st.d[1]);
      const sd = st.dir * dd;
      const start = st.dir === 1 ? randInt(st.a[0], st.a[1]) : dd * 15 + randInt(0, dd * 2);
      const at = (n: number) => start + (n - 1) * sd;
      const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
      const term = st.term;
      const moved = st.dir === 1 ? "more" : "fewer";
      if (kind === 4 || kind === 8) {
        // Two terms given: the common difference.
        const p = randInt(2, 6);
        const q = p + randInt(3, 7);
        const vp = at(p);
        const vq = at(q);
        return {
          id: "",
          type: "numeric",
          prompt: `${cap(st.have(p, vp))}, and ${st.have(q, vq)}. ${st.askStep}`,
          hint: `From ${term} ${p} to ${term} ${q} is ${q - p} steps of d. Divide the change by ${q - p}.`,
          answer: sd,
          traps: trapsFor(sd, [
            trap(vq - vp, `That is how far it moved over ${q - p} steps. Divide by ${q - p}.`, 2),
            trap(Math.round(((vq - vp) / (q - p + 1)) * 100) / 100, `From ${term} ${p} to ${term} ${q} is ${q} − ${p} = ${q - p} steps.`, 1),
            trap(-sd, "Later value minus earlier value: the sign says up or down.", 0),
          ]),
          explanation: `how far it moved: ${less(vq, vp)} = ${vq - vp} → how many steps: ${q} − ${p} = ${q - p} → d = ${vq - vp} ÷ ${q - p} = ${sd}`,
        };
      }
      if (kind === 6) {
        // Two terms given: the first term.
        const p = randInt(2, 6);
        const q = p + randInt(3, 7);
        const vp = at(p);
        const vq = at(q);
        return {
          id: "",
          type: "numeric",
          prompt: `${cap(st.have(p, vp))}, and ${st.have(q, vq)}. ${st.askFirst}`,
          hint: `Find the change per step first: ${q - p} steps take it from ${vp} to ${vq}. Then step back from ${term} ${p} to the first ${term}.`,
          answer: start,
          traps: trapsFor(start, [
            trap(sd, "That is the change each step. Now step back to the first one.", 1),
            trap(vp - p * sd, `From the first ${term} to ${term} ${p} is ${p - 1} steps, not ${p}.`, 1),
            trap(vp + (p - 1) * sd, "Stepping back means undoing the change.", 2),
          ]),
          explanation: `find the change per step: (${less(vq, vp)}) ÷ ${q - p} = ${vq - vp} ÷ ${q - p} = ${sd} → ${term} ${p} is ${p - 1} steps after the first: ${p - 1}(${sd}) = ${(p - 1) * sd} → step back: ${less(vp, (p - 1) * sd)} = ${start}`,
        };
      }
      if (kind === 7) {
        // Which term has this value?
        const n = randInt(8, 15);
        const target = at(n);
        return {
          id: "",
          type: "numeric",
          prompt: `${st.intro(start, dd)} ${st.askWhen(target)}`,
          hint: `Solve ${start} + (n − 1)(${sd}) = ${target} for n.`,
          answer: n,
          traps: trapsFor(n, [
            trap(n - 1, `That is the number of steps from the first ${term}. Add 1 for the position.`, 3),
            trap(n + 1, `Count again: the first ${term} is number 1.`, 3),
            trap(Math.round((target / sd) * 100) / 100, `Start from ${start}: take it away before dividing by ${sd}.`, 1),
          ]),
          explanation: `${start} + (n − 1)(${sd}) = ${target} → take away the start: (n − 1)(${sd}) = ${target - start} → divide by ${sd}: n − 1 = ${n - 1} → add 1 for the first ${term}: n = ${n}`,
        };
      }
      // kinds 3, 5 and 9: the value at a later term, from the start and the step.
      const n = randInt(6, 14);
      const value = at(n);
      return {
        id: "",
        type: "numeric",
        prompt: `${st.intro(start, dd)} ${st.askVal(n)}`,
        hint: `The ${term}s make an arithmetic sequence with a₁ = ${start} and d = ${sd}. ${cap(term)} ${n} is ${n - 1} steps after the first.`,
        answer: value,
        traps: trapsFor(value, [
          trap(start + n * sd, `${cap(term)} ${n} is ${n - 1} steps after the first ${term}, not ${n}.`, 1),
          trap(start + (n - 2) * sd, `One step short: it is ${n - 1} steps from the first ${term} to ${term} ${n}.`, 1),
          trap(start - (n - 1) * sd, `Each ${term} has ${dd} ${moved}, so the change per step is ${sd}. Check the sign.`, 0),
          trap((n - 1) * sd, `That is only the total change. Start from ${start} and add it.`, 2),
        ]),
        explanation: `each ${term} changes by ${sd} → ${term} ${n} is ${n - 1} steps after the first: ${n - 1}(${sd}) = ${(n - 1) * sd} → ${start} + ${par((n - 1) * sd)} = ${value}`,
      };
    }),

  "geometric-sequences": (seeds) =>
    fillToCount("geometric-sequences", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 2) {
        // A ratio below 1, read from a table of bounce heights.
        const r = pick([2, 3]);
        const den = r;
        const base = pick([1, 2, 3, 4, 5]);
        const h = [0, 1, 2].map((k) => base * den ** (3 - k) * (den === 2 ? 4 : 1));
        const start = h[0];
        const hs = [start, start / den, start / den ** 2, start / den ** 3];
        const answer = 1 / den;
        const note = den === 2 ? "Give it as a fraction or a decimal." : "Give it as a fraction.";
        return {
          id: "",
          type: "numeric",
          prompt: `A ball's bounce heights are measured. ${promptTable([{ label: "Bounce", cells: [1, 2, 3, 4] }, { label: "Height (feet)", cells: hs }])} By what number is each height multiplied to get the next? (The common ratio.) ${note}`,
          hint: "Divide any height by the one before it. A fraction like 1/2 is a fine answer.",
          answer,
          traps: trapsFor(answer, [
            trap(den, "Divide a height by the one before it: the later over the earlier. Each height is smaller than the last, so the ratio is less than 1.", 0),
            trap(hs[1], "That is the second height. The ratio is what the first height is multiplied by to reach it.", 0),
            trap(hs[0] - hs[1], "That is the difference between two heights. A geometric sequence multiplies: divide a term by the one before it.", 0),
          ]),
          explanation: `divide the second height by the first: ${hs[1]} ÷ ${hs[0]} = 1/${den} → check the next pair: ${hs[2]} ÷ ${hs[1]} = 1/${den}, so each bounce is 1/${den} of the one before and r = 1/${den}`,
        };
      }
      if (kind === 3) {
        // A negative ratio: the signs take turns.
        const a1 = randInt(1, 5);
        const r = pick([-2, -3]);
        const n = r === -2 ? randInt(5, 8) : randInt(5, 6);
        const t = a1 * r ** (n - 1);
        return {
          id: "",
          type: "numeric",
          prompt: `Each term of ${a1}, ${a1 * r}, ${a1 * r * r}, ${a1 * r ** 3}, ... is the one before it times the same number r. What is the ${ordinal(n)} term?`,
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
        // Which hour reaches this count?
        const a1 = randInt(1, 6);
        const r = randInt(2, 3);
        const n = r === 2 ? randInt(5, 9) : randInt(4, 6);
        const target = a1 * r ** (n - 1);
        return {
          id: "",
          type: "numeric",
          prompt: `A colony has ${a1} bacteria in the first hour, and each hour has ${r} times as many as the hour before. In which hour are there ${usNum(target)} bacteria? Type the hour number.`,
          hint: `Keep multiplying by ${r} and count, or solve ${a1} × ${r}ⁿ⁻¹ = ${usNum(target)}.`,
          answer: n,
          traps: trapsFor(n, [
            trap(n - 1, `That is the number of times ${r} was multiplied in. The hour number is one more, since the first hour counts.`, 2),
            trap(target / a1, `${usNum(target / a1)} is ${r}ⁿ⁻¹, the growth. Count how many ${r}s make it.`, 1),
            trap(n + 1, "Count again: the first hour has the starting number, the second hour is that times the ratio.", 2),
          ]),
          explanation: `divide out the starting number: ${usNum(target)} ÷ ${a1} = ${usNum(target / a1)} → count the ${r}s: ${usNum(target / a1)} = ${r}^${n - 1} → n − 1 = ${n - 1}, so n = ${n}`,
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
      if (kind === 6) {
        // A rumor that spreads: students who know it each day.
        const a1 = randInt(2, 6);
        const r = randInt(2, 3);
        const n = r === 2 ? randInt(5, 8) : randInt(4, 6);
        const t = a1 * r ** (n - 1);
        return {
          id: "",
          type: "numeric",
          prompt: `A rumor is known by ${a1} students on the first day. Each day, ${r} times as many students know it as the day before. How many know it on day ${n}?`,
          hint: `Each day multiplies by ${r}. Day ${n} is ${n - 1} multiplications after the first day: aₙ = a₁ × rⁿ⁻¹.`,
          answer: t,
          traps: trapsFor(t, [
            trap(a1 * r ** n, `Day ${n} is ${n - 1} multiplications after the first day, not ${n}.`, 1),
            trap(a1 * r ** (n - 2), `One multiplication short: day ${n} is ${n - 1} steps from the first day.`, 1),
            trap(a1 * r * (n - 1), `Multiply by ${r} once per day, ${n - 1} times over, not by ${r} × ${n - 1}.`, 2),
            trap(r ** (n - 1), `${r}^${n - 1} is the growth over ${n - 1} days. The rumor starts with ${a1} students, so multiply that by it.`, 3),
          ]),
          explanation: `each day multiplies by ${r}, so r = ${r} → day ${n} is ${n - 1} multiplications from the first: a${sub(n)} = ${a1} × ${r}^${n - 1} → ${r}^${n - 1} = ${r ** (n - 1)} → ${a1} × ${r ** (n - 1)} = ${t} students`,
        };
      }
      if (kind === 7) {
        // A medicine dose that halves each hour.
        const n = randInt(3, 5);
        const left = randInt(5, 30);
        const dose = left * 2 ** n;
        return {
          id: "",
          type: "numeric",
          prompt: `A patient takes a ${dose} mg dose. Each hour, half of the medicine in the body leaves. How many mg are left after ${n} hours?`,
          hint: `Each hour multiplies the amount by 1/2. After ${n} hours it has been multiplied ${n} times.`,
          answer: left,
          traps: trapsFor(left, [
            trap(left * 2, `That is the amount after ${n - 1} hours. One more halving to go.`, 1),
            trap(dose - n * (dose / 2), "Half of what is left goes each hour, not half of the first dose every time.", 0),
            trap(dose / 2, "That is the amount after one hour. Keep halving once per hour.", 1),
          ]),
          explanation: `each hour multiplies the amount by 1/2, ${n} times in all: ${dose} × (1/2)^${n} → (1/2)^${n} = 1/${2 ** n} → ${dose} ÷ ${2 ** n} = ${left} mg`,
        };
      }
      // kinds 0 and 1 share a start and ratio; 0 reads a table, 1 is a bare sequence.
      const a1 = randInt(1, 6);
      const r = randInt(2, 4);
      if (kind === 0) {
        const SCENES = [
          { lead: "A bacteria colony is counted each hour.", x: "Hour", y: "Bacteria" },
          { lead: "A rumor spreads through a school.", x: "Day", y: "Students who know it" },
          { lead: "A video is shared online.", x: "Day", y: "People who saw it" },
        ];
        const sc = pick(SCENES);
        const vals = [a1, a1 * r, a1 * r * r, a1 * r ** 3];
        return {
          id: "",
          type: "numeric",
          prompt: `${sc.lead} ${promptTable([{ label: sc.x, cells: [1, 2, 3, 4] }, { label: sc.y, cells: vals }])} By what number is each count multiplied to get the next? (That number is the common ratio.)`,
          hint: "Divide any count by the one before it.",
          answer: r,
          traps: trapsFor(r, [
            trap(a1 * r - a1, "That is the difference between counts. Here each count is multiplied: divide a count by the one before it.", 0),
            trap(a1, "That is the first count, not the number between counts.", 0),
            trap(a1 * r, "That is the second count. The ratio is what the first count is multiplied by to reach it.", 0),
          ]),
          explanation: `divide the second count by the first: ${a1 * r} ÷ ${a1} = ${r} → check the next pair: ${a1 * r * r} ÷ ${a1 * r} = ${r}, so r = ${r}`,
        };
      }
      // A term past the ones shown, so the answer is worked out, not read off.
      const shown = `${a1}, ${a1 * r}, ${a1 * r * r}, ${a1 * r ** 3}`;
      const n = r === 4 ? randInt(5, 6) : randInt(5, 7);
      return {
        id: "",
        type: "numeric",
        prompt: `Each term of ${shown}, ... is the one before it times the same number. What is the ${ordinal(n)} term?`,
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
