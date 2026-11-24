import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, fmtNum, lin, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* ── Small helpers ───────────────────────────────────────────────────── */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

/** A nonzero integer in [-max, max]. */
function nz(max: number): number {
  const v = randInt(1, max);
  return randInt(0, 1) === 0 ? v : -v;
}

/** n different integers from lo to hi. */
function distinct(n: number, lo: number, hi: number): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = randInt(lo, hi);
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);

/** a times a number in brackets, the way a student substitutes: (3, -2) → "3(-2)", (1, 4) → "(4)", (-1, 4) → "-(4)". */
const times = (a: number, x: number) => (a === 1 ? `(${x})` : a === -1 ? `-(${x})` : `${a}(${x})`);

/** " + 5" or " − 5" written after a number. */
const plus = (b: number) => (b < 0 ? ` − ${-b}` : ` + ${b}`);

type Pair = [number, number];
const pairText = (ps: Pair[]) => ps.map(([x, y]) => `(${x}, ${y})`).join(", ");

const LETTERS = ["A", "B", "C", "D"] as const;

type Wrong = { value: string; why: string; step?: number };
const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

/** The first three candidate wrong answers that are distinct and differ from the key. */
function wrongThree(answer: string, candidates: (Wrong | null)[]): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (!c) continue;
    if (sameChoice(c.value, answer)) continue;
    if (out.some((o) => sameChoice(o.value, c.value))) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  return out;
}

function mcCard(prompt: string, hint: string, answer: string, wrong: (Wrong | null)[], explanation: string): PracticeProblem {
  const three = wrongThree(answer, wrong);
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, three.map((w) => w.value)),
    traps: trapsFor(answer, three.map((w) => trap(w.value, w.why, w.step))),
    explanation,
  };
}

/** A lettered card: choices stay in A, B, C, D order; `whys` holds the reason for each wrong letter, in order. */
function letterCard(prompt: string, hint: string, right: number, whys: { why: string; step: number }[], explanation: string): PracticeProblem {
  const answer = LETTERS[right];
  const wrongLetters = LETTERS.filter((_, i) => i !== right);
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: [...LETTERS],
    traps: trapsFor(answer, wrongLetters.map((l, k) => trap(l, whys[k].why, whys[k].step))),
    explanation,
  };
}

/** Rounded half up to the nearest tenth, the way a student rounds. */
const tenth = (x: number) => Math.round(x * 10 + 1e-9) / 10;

/** Two different names. */
function twoNames(): [string, string] {
  const a = pick(PROBLEM_NAMES);
  let b = pick(PROBLEM_NAMES);
  while (b === a) b = pick(PROBLEM_NAMES);
  return [a, b];
}

/* ── pa-function-basics ──────────────────────────────────────────────── */

/** A small log with a number going in and a number coming out, for the "is it a function" cards. */
type Log = { intro: string; inLabel: string; outLabel: string; inLo: number; inHi: number; outLo: number; outHi: number; isQ: string; whichQ: string };
const LOGS: Log[] = [
  { intro: "A shop's price list.", inLabel: "Item number", outLabel: "Price ($)", inLo: 1, inHi: 12, outLo: 2, outHi: 15, isQ: "Is the price a function of the item number?", whichQ: "Which item number is listed with two different prices?" },
  { intro: "A vending machine log.", inLabel: "Button pressed", outLabel: "Price charged ($)", inLo: 1, inHi: 9, outLo: 1, outHi: 6, isQ: "Is the price charged a function of the button pressed?", whichQ: "Which button is listed with two different prices?" },
  { intro: "A gradebook.", inLabel: "Seat number", outLabel: "Quiz score", inLo: 1, inHi: 15, outLo: 50, outHi: 100, isQ: "Is the quiz score a function of the seat number?", whichQ: "Which seat number is listed with two different scores?" },
  { intro: "A pay log.", inLabel: "Hours worked", outLabel: "Pay ($)", inLo: 1, inHi: 10, outLo: 8, outHi: 120, isQ: "Is the pay a function of the hours worked?", whichQ: "Which number of hours is listed with two different pays?" },
];

/** Five rows. A function: all inputs differ, two outputs match. Broken: one input shows up twice with two outputs. */
function logPairs(log: Log, broken: boolean): { pairs: Pair[]; x?: number; y1?: number; y2?: number; shared?: number } {
  const xs = distinct(broken ? 4 : 5, log.inLo, log.inHi);
  if (!broken) {
    const ys = xs.map(() => randInt(log.outLo, log.outHi));
    const [i, j] = distinct(2, 0, 4);
    ys[j] = ys[i];
    return { pairs: xs.map((x, k) => [x, ys[k]] as Pair), shared: ys[i] };
  }
  // Every output different, so "two inputs share an output" is never true of a broken table.
  const all = distinct(5, log.outLo, log.outHi);
  const ys = all.slice(0, 4);
  const k = randInt(0, 3);
  const y2 = all[4];
  const pairs: Pair[] = xs.map((x, n) => [x, ys[n]] as Pair);
  pairs.splice(randInt(k + 1, 4), 0, [xs[k], y2]);
  return { pairs, x: xs[k], y1: ys[k], y2 };
}

const logTable = (log: Log, pairs: Pair[]) => promptTable([{ label: log.inLabel, cells: pairs.map((p) => p[0]) }, { label: log.outLabel, cells: pairs.map((p) => p[1]) }]);

/** One step of a rule said in words. */
type Op = { words: string; apply: (v: number) => number; show: (v: number) => string };
const mul = (a: number): Op => ({ words: `multiplies it by ${a}`, apply: (v) => v * a, show: (v) => `multiply by ${a}: ${v} × ${a} = ${v * a}` });
const add = (b: number): Op => ({ words: `adds ${b}`, apply: (v) => v + b, show: (v) => `add ${b}: ${v} + ${b} = ${v + b}` });
const sub = (b: number): Op => ({ words: `subtracts ${b}`, apply: (v) => v - b, show: (v) => `subtract ${b}: ${v} − ${b} = ${v - b}` });
const sq: Op = { words: "squares it", apply: (v) => v * v, show: (v) => `square it: ${par(v)}² = ${v * v}` };

function functionBasics(i: number): PracticeProblem {
  const kind = i % 6;
  if (kind === 0) {
    // Is the output a function of the input? A table decides.
    const log = pick(LOGS);
    const isFn = Math.floor(i / 6) % 2 === 0;
    const b = logPairs(log, !isFn);
    const YES = "Yes, each input has exactly one output";
    const NO = "No, one input has two different outputs";
    const SHARE = "No, two inputs share the same output";
    return mcCard(
      `${log.intro} ${logTable(log, b.pairs)} ${log.isQ} (A function gives each input exactly one output.)`,
      "Look for an input that appears twice with different outputs. Two inputs sharing an output is fine.",
      isFn ? YES : NO,
      [
        isFn
          ? { value: NO, why: `No input in the top row appears twice. What breaks a function is one input with two different outputs, and nothing here does that.`, step: 1 }
          : { value: YES, why: `Look at the input ${b.x}. It appears twice, with the outputs ${b.y1} and ${b.y2}. One input with two outputs is not a function.`, step: 1 },
        { value: SHARE, why: isFn ? `The output ${b.shared} does repeat, but that is allowed: two inputs may share an output. What breaks a function is one input with two outputs.` : `Here no output repeats. The problem is the input ${b.x}, which has two outputs, ${b.y1} and ${b.y2}.`, step: 1 },
      ],
      [
        "a function gives each input exactly one output",
        "check each input in the top row: does it appear again with a different output? Outputs are allowed to repeat",
        isFn ? `every input appears once (the output ${b.shared} repeats, which is fine), so it is a function` : `the input ${b.x} has two outputs, ${b.y1} and ${b.y2}, so it is not a function`,
      ].join(" → ")
    );
  }
  if (kind === 1) {
    // Which input is listed with two different outputs?
    const log = pick(LOGS);
    const b = logPairs(log, true);
    const x = b.x!;
    const shared = b.pairs.map((p) => p[1]).find((y, n, all) => all.indexOf(y) !== n) ?? null;
    return {
      id: "",
      type: "numeric",
      prompt: `${log.intro} ${logTable(log, b.pairs)} One input is listed with two different outputs. ${log.whichQ}`,
      hint: "In a function each input has only one output. Find the input in the top row that shows up twice with two different outputs.",
      answer: x,
      traps: trapsFor(x, [
        shared === null ? null : trap(shared, "That number repeats, but it is an output. Look for the input that has two different outputs.", 1),
        trap(b.y2!, "That number is an output. The question asks for the input that has two outputs.", 2),
        trap(b.y1!, "That number is an output. The question asks for the input that has two outputs.", 2),
      ]),
      explanation: [
        "a function gives each input exactly one output",
        `look in the top row for an input that appears twice: ${x} does, with the outputs ${b.y1} and ${b.y2}`,
        `so the input ${x} breaks the rule`,
      ].join(" → "),
    };
  }
  if (kind === 2) {
    // Evaluate a rule said in words, in a small real situation.
    const pattern = randInt(0, 4);
    const x = randInt(2, 10);
    let a = randInt(2, 6);
    let b = randInt(2, 12);
    let story: string;
    let ops: Op[];
    if (pattern === 0) {
      ops = [mul(a), add(b)];
      story = `A taxi's fare is a function of the miles ridden (the input). The rule: multiply the miles by $${a}, then add a $${b} pickup fee. What is the fare, the output, for a ${x}-mile ride, in dollars?`;
    } else if (pattern === 1) {
      b = randInt(1, Math.min(15, a * x - 1));
      ops = [mul(a), sub(b)];
      story = `A store's total is a function of the items bought (the input). The rule: multiply the items by $${a}, then subtract a $${b} coupon. What is the total, the output, for ${x} items, in dollars?`;
    } else if (pattern === 2) {
      b = randInt(1, 8);
      ops = [add(b), mul(a)];
      story = `A party's pizza need is a function of the friends coming (the input). The rule: add ${b} extra guests, then multiply by ${a} slices each. How many slices, the output, are needed for ${x} friends?`;
    } else if (pattern === 3) {
      a = randInt(4, 12);
      b = randInt(1, 5);
      ops = [sub(b), mul(a)];
      const trays = b + randInt(1, 8);
      return fbStory(ops, trays, `A bakery's cookies for sale are a function of the trays baked (the input). The rule: set aside ${b} tray${b === 1 ? "" : "s"}, then multiply the rest by ${a} cookies each. How many cookies, the output, for ${trays} trays?`, 3);
    } else {
      ops = [sq, add(b)];
      story = `A garden's land use is a function of its side length (the input). The rule: square the side in meters, then add ${b} square meters for a shed. How much land, the output, for a ${x} m side, in square meters?`;
    }
    return fbStory(ops, x, story, pattern);
  }
  if (kind === 3) {
    // Evaluate y = ax + b or y = x² + c for an input.
    const x = nz(6);
    if (randInt(0, 2) === 0) {
      const c = nz(12);
      const answer = x * x + c;
      return {
        id: "",
        type: "numeric",
        prompt: `For the function y = x²${plus(c)}, what is y when x = ${x}?`,
        hint: "Put the input in place of x, in brackets, and square it before adding or subtracting.",
        answer,
        traps: trapsFor(answer, [
          trap(-(x * x) + c, "A number squared is never negative: a negative times a negative is positive.", 1),
          trap(2 * x + c, "Squaring means multiplying the number by itself, not by 2.", 1),
          trap(x * x - c, `Keep the sign of the number after x². It ${c < 0 ? "subtracts" : "adds"}.`, 2),
        ]),
        explanation: [`replace x with ${x}: y = ${par(x)}²${plus(c)}`, `${par(x)}² = ${x * x}`, `y = ${x * x}${plus(c)} = ${answer}`].join(" → "),
      };
    }
    let a = nz(7);
    if (a === 1 || a === -1) a *= 3;
    const b = nz(12);
    const answer = a * x + b;
    return {
      id: "",
      type: "numeric",
      prompt: `For the function y = ${lin(a, b)}, what is y when x = ${x}?`,
      hint: "Put the input in place of x, in brackets. Multiply first, then add or subtract.",
      answer,
      traps: trapsFor(answer, [
        trap(-a * x + b, "Watch the signs when you multiply: a negative times a positive is negative, and two negatives make a positive.", 1),
        trap(a * x - b, `Keep the sign of the number after the x term. It ${b < 0 ? "subtracts" : "adds"}.`, 2),
        trap(a * x, "The rule has a number added or subtracted after the multiplying. Include it.", 2),
        trap(a + x + b, "The number in front of x multiplies x. It is not added to it.", 1),
      ]),
      explanation: [`replace x with ${x}: y = ${times(a, x)}${plus(b)}`, `${times(a, x)} = ${a * x}`, `y = ${a * x}${plus(b)} = ${answer}`].join(" → "),
    };
  }
  if (kind === 4) {
    // Work backward from an output to the input.
    const a = randInt(2, 7);
    const x = randInt(2, 15);
    const adds = randInt(0, 1) === 0;
    const b = adds ? randInt(1, 20) : randInt(1, Math.min(20, a * x - 1));
    const y = adds ? a * x + b : a * x - b;
    const undone = adds ? y - b : y + b;
    return {
      id: "",
      type: "numeric",
      prompt: adds
        ? `A taxi's fare is found by multiplying the miles by $${a}, then adding a $${b} pickup fee. One ride cost $${y}. How many miles was the ride?`
        : `A store's total is found by multiplying the items by $${a}, then subtracting a $${b} coupon. One bill was $${y}. How many items were bought?`,
      hint: "Work backward. Undo the last step first, then undo the multiplying by dividing.",
      answer: x,
      traps: trapsFor(x, [
        trap(adds ? a * y + b : a * y - b, "That runs the rule forward on the total. To find the input, undo the steps.", 0),
        trap(adds ? (y + b) / a : (y - b) / a, `To undo ${adds ? "adding" : "subtracting"} ${b}, do the opposite: ${adds ? "subtract" : "add"} it.`, 1),
        trap(adds ? y / a - b : y / a + b, "Undo the steps in reverse order: the last step the rule did comes off first.", 0),
      ]),
      explanation: [
        "work backward: undo the last step first",
        `undo ${adds ? "adding" : "subtracting"} ${b}: ${y} ${adds ? "−" : "+"} ${b} = ${undone}`,
        `undo multiplying by ${a}: ${undone} ÷ ${a} = ${x}`,
        `check: ${x} × ${a} = ${a * x}, and ${a * x}${adds ? ` + ${b}` : ` − ${b}`} = ${y}`,
      ].join(" → "),
    };
  }
  // Which rule fits all the pairs in the table?
  const decline = randInt(0, 1) === 0;
  let m: number;
  let b: number;
  let ctx: { x: string; y: string; ask: string };
  if (decline) {
    m = -randInt(2, 6);
    b = randInt(40, 90);
    ctx = pick([
      { x: "Minutes draining (x)", y: "Water left in liters (y)", ask: "the water left y from the minutes x" },
      { x: "Days since opening (x)", y: "Cookies left in the jar (y)", ask: "the cookies left y from the days x" },
    ]);
  } else {
    m = randInt(2, 9);
    b = randInt(1, 12);
    ctx = pick([
      { x: "Hours babysat (x)", y: "Pay in dollars (y)", ask: "the pay y from the hours x" },
      { x: "Miles ridden (x)", y: "Fare in dollars (y)", ask: "the fare y from the miles x" },
      { x: "Songs bought (x)", y: "Total cost in dollars (y)", ask: "the total cost y from the songs x" },
    ]);
  }
  const xs = distinct(3, 0, 6).sort((p, q) => p - q);
  const pairs: Pair[] = xs.map((x) => [x, m * x + b] as Pair);
  const fits = (mm: number, bb: number) => pairs.every(([x, y]) => mm * x + bb === y);
  const answer = `y = ${lin(m, b)}`;
  const cands: [number, number][] = [
    [b, m],
    [m, -b],
    [1, pairs[0][1] - pairs[0][0]],
    [m + 1, b - xs[0]],
    [-m, b],
    [m + b, 0],
  ];
  const wrong: Wrong[] = [];
  for (const [mm, bb] of cands) {
    if (mm === 0 || fits(mm, bb)) continue;
    const [mx, my] = pairs.find(([x, y]) => mm * x + bb !== y)!;
    wrong.push({ value: `y = ${lin(mm, bb)}`, why: `Test it on every column of the table. For x = ${mx} this rule gives ${mm * mx + bb}, not ${my}.`, step: 0 });
  }
  return mcCard(
    `${promptTable([{ label: ctx.x, cells: xs }, { label: ctx.y, cells: pairs.map((p) => p[1]) }])} Which rule gives ${ctx.ask}?`,
    "Put each x from the table into a rule and see whether y matches. The right rule must work for every column, not just the first.",
    answer,
    wrong,
    [
      "test each rule on every column of the table; one column that fails rules it out",
      `y = ${lin(m, b)}: ${pairs.map(([x]) => `${times(m, x)}${plus(b)} = ${m * x + b}`).join(", ")}`,
      `every column fits, so the rule is ${answer}`,
    ].join(" → ")
  );
}

/** A rule in words in a small story: run the steps on the input. */
function fbStory(ops: Op[], x: number, prompt: string, pattern: number): PracticeProblem {
  const mid = ops[0].apply(x);
  const answer = ops[1].apply(mid);
  const traps: Trap[] = [
    trap(ops[0].apply(ops[1].apply(x)), "Do the steps in the order the rule says them. The first step happens to the input first.", 0),
    trap(mid, "That is after the first step. The rule has a second step to do.", 1),
  ];
  if (pattern === 4) traps.push(trap(x * 2 + ops[1].apply(0), "Squaring means multiplying the number by itself, not by 2.", 0));
  if (pattern === 1) traps.push(trap(mid - ops[1].apply(0), "The rule subtracts, so take the number away.", 1));
  if (pattern === 0) traps.push(trap(mid - ops[1].apply(0), "The rule adds, so the number goes up.", 1));
  return {
    id: "",
    type: "numeric",
    prompt,
    hint: "Start with the input and do the steps in the order the rule says them.",
    answer,
    traps: trapsFor(answer, traps),
    explanation: [ops[0].show(x), ops[1].show(mid), `the output is ${answer}`].join(" → "),
  };
}

/* ── pa-comparing-functions ─────────────────────────────────────────── */

/** n x-values starting at x0, s apart. */
const xRun = (x0: number, s: number, n: number) => Array.from({ length: n }, (_, k) => x0 + s * k);

/** y-values for x = xs that do not lie on a line and whose changes are uneven or growing. */
function nonlinearTable(xs: number[]): number[] {
  const t = randInt(0, 3);
  if (t === 0) {
    const c = randInt(0, 6);
    return xs.map((x) => x * x + c);
  }
  if (t === 1) {
    const c = randInt(1, 3);
    return xs.map((x) => c * 2 ** x);
  }
  if (t === 2) {
    const b = randInt(0, 8);
    return xs.map((x) => b + (x * (x + 1)) / 2);
  }
  // A linear table with one value nudged off the line.
  const m = randInt(2, 5);
  const b = randInt(1, 6);
  const ys = xs.map((x) => m * x + b);
  ys[2] += pick([1, 2, -1]);
  return ys;
}

const diffs = (ys: number[]) => ys.slice(1).map((y, k) => y - ys[k]);

/** A steady-rate situation: something measured against time or distance. */
type Ctx = {
  steady: string;
  inLabel: string;
  outLabel: string;
  unit: string;
  change: string;
  neg: boolean;
  mLo: number;
  mHi: number;
  bLo: number;
  bHi: number;
  initQ: string;
  outUnit: string;
  predQ: (x: number) => string;
};
const CTXS: Ctx[] = [
  { steady: "The bill grows steadily.", inLabel: "Hours worked", outLabel: "Bill ($)", unit: "dollars per hour", change: "the bill changes each hour", neg: false, mLo: 20, mHi: 60, bLo: 10, bHi: 50, initQ: "the bill for 0 hours", outUnit: "dollars", predQ: (x) => `What will the bill be for ${x} hours, in dollars?` },
  { steady: "The total grows steadily.", inLabel: "Months joined", outLabel: "Total paid ($)", unit: "dollars per month", change: "the total paid changes each month", neg: false, mLo: 10, mHi: 40, bLo: 15, bHi: 60, initQ: "the total paid at 0 months", outUnit: "dollars", predQ: (x) => `What will the total paid be after ${x} months, in dollars?` },
  { steady: "The plant grows steadily.", inLabel: "Weeks", outLabel: "Height (cm)", unit: "cm per week", change: "the height changes each week", neg: false, mLo: 1, mHi: 5, bLo: 2, bHi: 20, initQ: "the height at 0 weeks", outUnit: "cm", predQ: (x) => `How tall will it be after ${x} weeks, in cm?` },
  { steady: "The water drops steadily.", inLabel: "Minutes", outLabel: "Water left (liters)", unit: "liters per minute", change: "the water left changes each minute", neg: true, mLo: 2, mHi: 8, bLo: 80, bHi: 150, initQ: "the water left at 0 minutes", outUnit: "liters", predQ: (x) => `How many liters will be left after ${x} minutes?` },
  { steady: "The charge drops steadily.", inLabel: "Hours of use", outLabel: "Charge left (%)", unit: "percent per hour", change: "the charge left changes each hour", neg: true, mLo: 2, mHi: 6, bLo: 85, bHi: 100, initQ: "the charge left at 0 hours", outUnit: "percent", predQ: (x) => `What percent of charge will be left after ${x} hours?` },
];

/** A line for a situation: a rate and an initial value that keep every output above 0 up to x = 15. */
function ctxLine(c: Ctx): { m: number; b: number } {
  for (let tries = 0; ; tries++) {
    const mag = randInt(c.mLo, c.mHi);
    const m = c.neg ? -mag : mag;
    const b = randInt(c.bLo, c.bHi);
    if (b + m * 15 > 0 || tries > 200) return { m, b };
  }
}

type Story = { prompt: string; start: number; rate: number; t: number; answer: number; per: string };

function storyEval(): Story {
  const ctx = randInt(0, 3);
  if (ctx === 0) {
    const rate = randInt(1, 4);
    const t = randInt(2, 9);
    const start = rate * t + randInt(3, 20);
    return { prompt: `A candle is ${start} cm tall and burns down ${rate} cm each hour. How tall is it, in cm, after ${t} hours?`, start, rate: -rate, t, answer: start - rate * t, per: "hour" };
  }
  if (ctx === 1) {
    const start = randInt(2, 9);
    const rate = randInt(2, 5);
    const t = randInt(3, 25);
    return { prompt: `A taxi ride costs $${start} to start plus $${rate} for each mile. What does a ${t}-mile ride cost, in dollars?`, start, rate, t, answer: start + rate * t, per: "mile" };
  }
  if (ctx === 2) {
    const rate = pick([5, 10, 12, 15, 20, 25]);
    const t = randInt(2, 8);
    const start = rate * t + pick([20, 30, 40, 50, 60, 80, 100]);
    return { prompt: `A water tank holds ${start} liters and drains ${rate} liters each minute. How many liters are left after ${t} minutes?`, start, rate: -rate, t, answer: start - rate * t, per: "minute" };
  }
  const start = randInt(1, 6) * 10;
  const rate = randInt(2, 8);
  const t = randInt(3, 15);
  return { prompt: `An elevator is ${start} feet above the ground and rises ${rate} feet each second. How high is it, in feet, after ${t} seconds?`, start, rate, t, answer: start + rate * t, per: "second" };
}

const ctxTable = (c: Ctx, pairs: Pair[]) => promptTable([{ label: c.inLabel, cells: pairs.map((p) => p[0]) }, { label: c.outLabel, cells: pairs.map((p) => p[1]) }]);

/** Two things to compare: an equation for A, a table for B. */
const DUELS = [
  { name: "Gym", mLo: 10, mHi: 40, bLo: 15, bHi: 60, xw: "months", yw: "dollars", inLabel: "Months", outLabel: "Gym B cost ($)", rateQ: "Which gym costs more for each extra month?", initQ: "Which gym costs more to join, at 0 months?" },
  { name: "Taxi", mLo: 2, mHi: 5, bLo: 2, bHi: 9, xw: "miles", yw: "dollars", inLabel: "Miles", outLabel: "Taxi B fare ($)", rateQ: "Which taxi charges more for each extra mile?", initQ: "Which taxi charges more at the start, at 0 miles?" },
  { name: "Plant", mLo: 1, mHi: 5, bLo: 2, bHi: 20, xw: "weeks", yw: "height in cm", inLabel: "Weeks", outLabel: "Plant B height (cm)", rateQ: "Which plant grows more each week?", initQ: "Which plant is taller at 0 weeks?" },
] as const;

const GROWTH_LOGS = [
  { intro: "A plant is measured each week.", inLabel: "Weeks", outLabel: "Height (cm)", step: "week" },
  { intro: "A savings jar is counted each month.", inLabel: "Months", outLabel: "Savings ($)", step: "month" },
  { intro: "A runner's distance is logged each hour.", inLabel: "Hours", outLabel: "Distance (km)", step: "hour" },
] as const;

function comparingFunctions(i: number): PracticeProblem {
  const kind = i % 7;
  if (kind === 0) {
    // Rate of change from a table.
    const c = pick(CTXS);
    const s = pick([1, 2, 2, 3]);
    const x0 = randInt(0, 3);
    const { m, b } = ctxLine(c);
    const pairs: Pair[] = xRun(x0, s, 4).map((x) => [x, m * x + b] as Pair);
    // Work with two neighbouring pairs.
    const k = [0, 1, 2].find((n) => pairs[n][0] !== 0 && pairs[n][1] !== 0) ?? 0;
    const [[xa, ya], [xb, yb]] = [pairs[k], pairs[k + 1]];
    return {
      id: "",
      type: "numeric",
      prompt: `${ctxTable(c, pairs)} ${c.steady} What is the rate of change, in ${c.unit}? (It is how much ${c.change}.${c.neg ? " A drop is negative." : ""})`,
      hint: "Rate of change = change in the bottom row ÷ change in the top row. Take two columns and subtract in the same order.",
      answer: m,
      traps: trapsFor(m, [
        s > 1 ? trap(m * s, `That is the change in the bottom row. Divide it by the change in the top row, which is ${s}.`, 2) : null,
        trap(-m, c.neg ? "The amount goes down as the top row goes up, so the rate of change is negative." : "Subtract in the same order for both rows, then check the sign: does the bottom row go up or down?", 1),
        Number.isInteger((100 * s) / m) ? trap(s / m, "The change in the bottom row goes on top and the change in the top row on the bottom.", 2) : null,
        trap(b, `That is the starting value, ${c.initQ}. The rate is how much it changes for each 1 step.`, 0),
      ]),
      explanation: [
        `take two columns: (${xa}, ${ya}) and (${xb}, ${yb})`,
        `change in ${c.outLabel.split(" (")[0].toLowerCase()}: ${yb} − ${par(ya)} = ${yb - ya}; change in ${c.inLabel.toLowerCase()}: ${xb} − ${par(xa)} = ${s}`,
        `rate of change = ${yb - ya} ÷ ${s} = ${m} ${c.unit}`,
      ].join(" → "),
    };
  }
  if (kind === 1) {
    // Initial value from a table without x = 0.
    const c = pick(CTXS);
    const s = pick([1, 2, 3]);
    const x0 = randInt(1, 4);
    const { m, b } = ctxLine(c);
    const pairs: Pair[] = xRun(x0, s, 3).map((x) => [x, m * x + b] as Pair);
    const [[xa, ya], [xb, yb]] = pairs;
    return {
      id: "",
      type: "numeric",
      prompt: `${ctxTable(c, pairs)} ${c.steady} What is the initial value, which is ${c.initQ}, in ${c.outUnit}?`,
      hint: "Find the rate of change first. Then work back from the first column to 0.",
      answer: b,
      traps: trapsFor(b, [
        trap(ya, `That is the value when the top row says ${xa}. The initial value is the value at 0.`, 1),
        trap(Math.abs(m), "That is the rate of change. The initial value is the value at 0.", 2),
        trap(ya + m * xa, "Going back to 0 moves the value the opposite way from going forward. Undo the change instead of repeating it.", 2),
      ]),
      explanation: [
        `rate of change: (${yb} − ${par(ya)}) ÷ (${xb} − ${xa}) = ${m}`,
        `so y = ${m === 1 ? "x" : m === -1 ? "-x" : `${m}x`} + b, and the column (${xa}, ${ya}) gives ${ya} = ${m * xa} + b`,
        `b = ${ya} − ${par(m * xa)} = ${b}`,
      ].join(" → "),
    };
  }
  if (kind === 2) {
    // Compare an equation with a table: which has the greater rate or initial value?
    const d = pick(DUELS);
    const askRate = Math.floor(i / 7) % 2 === 0;
    let mA = 0, mB = 0, bA = 0, bB = 0;
    // The two differ in both numbers, and in opposite directions,
    // so comparing the wrong number gives the wrong one.
    do {
      mA = randInt(d.mLo, d.mHi);
      mB = randInt(d.mLo, d.mHi);
      bA = randInt(d.bLo, d.bHi);
      bB = randInt(d.bLo, d.bHi);
    } while (mA === mB || bA === bB || Math.sign(mA - mB) === Math.sign(bA - bB));
    const s = pick([1, 2]);
    const x0 = randInt(1, 3);
    const pairs: Pair[] = xRun(x0, s, 3).map((x) => [x, mB * x + bB] as Pair);
    const aWins = askRate ? mA > mB : bA > bB;
    const A = `${d.name} A`;
    const B = `${d.name} B`;
    const answer = aWins ? A : B;
    const what = askRate ? "rate of change" : "initial value";
    const [[xa, ya], [xb, yb]] = pairs;
    return {
      id: "",
      type: "multiple-choice",
      prompt: `${A}: y = ${lin(mA, bA)}, where x is ${d.xw} and y is ${d.yw}. ${promptTable([{ label: d.inLabel, cells: pairs.map((p) => p[0]) }, { label: d.outLabel, cells: pairs.map((p) => p[1]) }])} ${askRate ? d.rateQ : d.initQ} (That is the ${what}.)`,
      hint: askRate
        ? "In y = mx + b the rate of change is m. For the table, divide the change in the bottom row by the change in the top row."
        : "In y = mx + b the initial value is b. For the table, find the rate, then work back to 0.",
      answer,
      choices: [A, B, "They are the same"],
      traps: trapsFor(answer, [
        trap(aWins ? B : A, askRate ? `That one has the greater initial value. The question asks about the rate of change, how fast it grows.` : `That one has the greater rate of change. The question asks about the initial value, the value at 0.`, 2),
        trap("They are the same", `Work out ${B}'s ${what} from the table and compare it with ${A}'s. They differ.`, 1),
      ]),
      explanation: [
        `${A}: y = ${lin(mA, bA)} has rate of change ${mA} and initial value ${bA}`,
        `${B}: rate (${yb} − ${par(ya)}) ÷ (${xb} − ${xa}) = ${mB}, initial value ${ya} − ${par(mB * xa)} = ${bB}`,
        `compare the ${askRate ? "rates of change" : "initial values"}, ${askRate ? `${mA} and ${mB}` : `${bA} and ${bB}`}: ${answer} has the greater ${what}`,
      ].join(" → "),
    };
  }
  if (kind === 3) {
    // One story told in words and one by a table: who is ahead after a while, and by how much?
    const tanks = randInt(0, 1) === 1;
    const [n1, n2] = twoNames();
    const s1 = tanks ? pick([20, 30, 40, 50, 60]) : randInt(2, 12) * 5;
    const r1 = tanks ? pick([4, 5, 6, 8, 10]) : randInt(3, 12);
    const s2 = tanks ? pick([10, 25, 35, 45, 70]) : randInt(1, 12) * 5;
    let r2 = tanks ? pick([3, 5, 7, 9, 12]) : randInt(3, 12);
    if (r2 === r1) r2 += 1;
    let w = randInt(5, 12);
    if (s1 + r1 * w === s2 + r2 * w) w += 1;
    const t1 = s1 + r1 * w;
    const t2 = s2 + r2 * w;
    const answer = Math.abs(t1 - t2);
    const first = randInt(0, 1);
    const pairs: Pair[] = xRun(first, 1, 4).map((x) => [x, s2 + r2 * x] as Pair);
    const [[xa, ya], [, yb]] = pairs;
    const per = tanks ? "minute" : "week";
    const prompt = tanks
      ? `Tank A holds ${s1} liters and fills at ${r1} liters each minute. Tank B also fills at a steady rate: ${promptTable([{ label: "Minutes", cells: pairs.map((p) => p[0]) }, { label: "Tank B (liters)", cells: pairs.map((p) => p[1]) }])} After ${w} minutes, how many more liters are in the fuller tank?`
      : `${n1} has $${s1} and saves $${r1} each week. ${n2} also saves at a steady rate: ${promptTable([{ label: "Weeks", cells: pairs.map((p) => p[0]) }, { label: `${n2}'s savings ($)`, cells: pairs.map((p) => p[1]) }])} After ${w} weeks, how many more dollars does the one with more money have?`;
    return {
      id: "",
      type: "numeric",
      prompt,
      hint: "Write each one as start + rate × time. For the table, the rate is the change from one column to the next and the start is the value at 0.",
      answer,
      traps: trapsFor(answer, [
        trap(Math.abs(r1 - r2) * w, "That compares only the rates. Each one also has a starting amount to add in.", 2),
        trap(Math.abs(s1 - s2), "That compares only the starting amounts. Add each one's growth over the whole time.", 2),
        trap(Math.max(t1, t2), "That is one total. The question asks how much more one has than the other.", 2),
        first === 1 ? trap(Math.abs(t1 - (ya + r2 * w)), `The table starts at ${xa}, not 0. Work back one step to find the start.`, 1) : null,
      ]),
      explanation: [
        `${tanks ? "Tank A" : n1}: ${s1} + ${r1} × ${w} = ${t1}`,
        `${tanks ? "Tank B" : n2}: rate ${yb} − ${ya} = ${r2} each ${per}, start ${s2} (the value at 0), so ${s2} + ${r2} × ${w} = ${t2}`,
        `difference: ${Math.max(t1, t2)} − ${Math.min(t1, t2)} = ${answer}`,
      ].join(" → "),
    };
  }
  if (kind === 4) {
    // How does the output change from one step to the next? (steady = linear)
    const g = pick(GROWTH_LOGS);
    const linear = Math.floor(i / 7) % 2 === 0;
    const xs = randInt(0, 1) === 0 ? [0, 1, 2, 3] : [1, 2, 3, 4];
    const m = randInt(2, 8);
    const b = randInt(1, 15);
    const ys = linear ? xs.map((x) => m * x + b) : nonlinearTable(xs);
    const d = diffs(ys);
    const steady = d.every((v) => v === d[0]);
    const growing = d.every((v, k) => k === 0 || v > d[k - 1]);
    const SAME = `It changes by the same amount each ${g.step} (linear)`;
    const BIGGER = `It changes by a bigger amount each ${g.step} (not linear)`;
    const UNEVEN = `It changes by uneven amounts (not linear)`;
    const answer = steady ? SAME : growing ? BIGGER : UNEVEN;
    const list = d.join(", ");
    return mcCard(
      `${g.intro} ${promptTable([{ label: g.inLabel, cells: xs }, { label: g.outLabel, cells: ys }])} How does it change from one ${g.step} to the next? (If the change is the same every time, the function is linear.)`,
      `Subtract each value from the next one. A linear function gives the same answer every time.`,
      answer,
      [
        { value: SAME, why: `The changes are ${list}. They are not all the same, so it is not linear.`, step: 1 },
        { value: BIGGER, why: steady ? `The changes are ${list}, all the same. They do not grow.` : `The changes are ${list}. They do not keep getting bigger.`, step: 1 },
        { value: UNEVEN, why: steady ? `The changes are ${list}, all the same, so they are not uneven.` : `The changes are ${list}. They keep getting bigger in a pattern.`, step: 1 },
      ],
      ["a linear function changes by the same amount each step", `the changes from one ${g.step} to the next are ${list}`, steady ? "all the same, so it is linear" : growing ? "each change is bigger than the last, so it is not linear" : "the changes are not the same, so it is not linear"].join(" → ")
    );
  }
  if (kind === 5) {
    // A story: start plus rate times time.
    const st = storyEval();
    const r = Math.abs(st.rate);
    const down = st.rate < 0;
    return {
      id: "",
      type: "numeric",
      prompt: st.prompt,
      hint: "Begin with the starting amount, then add or take away the rate once for each unit of time or distance.",
      answer: st.answer,
      traps: trapsFor(st.answer, [
        (down || st.start - r * st.t > 0) && trap(down ? st.start + r * st.t : st.start - r * st.t, down ? "The amount goes down over time, so take the change away." : "The amount goes up, so add the change.", 2),
        trap(r * st.t, "That is only the change. Begin from the starting amount.", 2),
        trap(st.start + st.rate, `That is after one ${st.per}. Use all ${st.t} of them.`, 1),
      ]),
      explanation: [
        `start: ${st.start}, rate: ${down ? "down" : "up"} ${r} each ${st.per}`,
        `change over ${st.t}: ${r} × ${st.t} = ${r * st.t}`,
        `${st.start} ${down ? "−" : "+"} ${r * st.t} = ${st.answer}`,
      ].join(" → "),
    };
  }
  // Predict from two columns of a table.
  const c = pick(CTXS);
  const { m, b } = ctxLine(c);
  const [xa, xb] = distinct(2, 1, 6).sort((p, q) => p - q);
  const xc = randInt(7, 15);
  const ya = m * xa + b;
  const yb = m * xb + b;
  const answer = m * xc + b;
  return {
    id: "",
    type: "numeric",
    prompt: `${ctxTable(c, [[xa, ya], [xb, yb]])} ${c.steady} ${c.predQ(xc)}`,
    hint: "Find the rate of change from the two columns, then the initial value, then use y = mx + b.",
    answer,
    traps: trapsFor(answer, [
      trap(m * xc, "That leaves out the initial value. Add b after multiplying.", 2),
      trap(ya + m * xc, `Counting from the column with ${xa} only works if you count the steps from ${xa}, not from 0.`, 1),
      trap(-m * xc + b, "Subtract in the same order for both rows to get the sign of the rate right.", 0),
    ]),
    explanation: [
      `rate of change: (${yb} − ${par(ya)}) ÷ (${xb} − ${par(xa)}) = ${m}`,
      `initial value: ${ya} − ${par(m)} × ${par(xa)} = ${b}, so y = ${lin(m, b)}`,
      `y = ${times(m, xc)}${plus(b)} = ${answer}`,
    ].join(" → "),
  };
}

/* ── pa-volume ──────────────────────────────────────────────────────── */

/** A real object with believable sizes (radius r and height h, in whole units). */
type Obj = { name: string; u: string; uw: string; r: [number, number]; h: [number, number]; exactR?: number[] };
const CM = ["cm", "centimeters"] as const;
const INCH = ["in", "inches"] as const;
const FT = ["ft", "feet"] as const;
const M = ["m", "meters"] as const;
const CYL_OBJS: Obj[] = [
  { name: "cylindrical can", u: CM[0], uw: CM[1], r: [3, 5], h: [8, 16] },
  { name: "cylindrical candle", u: CM[0], uw: CM[1], r: [2, 4], h: [6, 15] },
  { name: "cylindrical water tank", u: M[0], uw: M[1], r: [2, 5], h: [3, 8] },
  { name: "cylindrical grain silo", u: FT[0], uw: FT[1], r: [5, 9], h: [20, 40] },
];
const CONE_OBJS: Obj[] = [
  { name: "cone-shaped paper cup", u: CM[0], uw: CM[1], r: [3, 4], h: [6, 12] },
  { name: "cone of sand", u: FT[0], uw: FT[1], r: [3, 8], h: [2, 6] },
  { name: "ice cream cone", u: INCH[0], uw: INCH[1], r: [1, 2], h: [4, 6] },
  { name: "cone-shaped funnel", u: CM[0], uw: CM[1], r: [3, 6], h: [8, 12] },
];
const SPHERE_OBJS: Obj[] = [
  { name: "spherical gumball", u: CM[0], uw: CM[1], r: [1, 1], h: [0, 0] },
  { name: "spherical water balloon", u: CM[0], uw: CM[1], r: [4, 6], h: [0, 0], exactR: [6] },
  { name: "spherical globe", u: INCH[0], uw: INCH[1], r: [5, 8], h: [0, 0], exactR: [6] },
  { name: "basketball", u: CM[0], uw: CM[1], r: [11, 12], h: [0, 0], exactR: [12] },
  { name: "spherical water tank", u: M[0], uw: M[1], r: [2, 5], h: [0, 0], exactR: [3] },
];
const aAn = (name: string) => (/^[aeiou]/i.test(name) ? `An ${name}` : `A ${name}`);
const SPHERE_EXACT = SPHERE_OBJS.filter((o) => o.exactR);

/** A height for the object; a cone's volume stays a whole number of π when r² × h divides by 3. */
function hFor(o: Obj, r: number, cone: boolean): number {
  const all = Array.from({ length: o.h[1] - o.h[0] + 1 }, (_, k) => o.h[0] + k);
  const ok = cone && r % 3 !== 0 ? all.filter((h) => h % 3 === 0) : all;
  return pick(ok);
}

const PI314 = "Use 3.14 and round to the nearest tenth.";
const PI_EXACT = "Leave your answer in terms of π (write π as a symbol, like 12π).";

/** "a radius of 3 cm" or "a diameter of 6 cm", with the step that halves a diameter. */
function sizeOf(r: number, u: string, allowDiameter: boolean): { text: string; diam: boolean; halve: string[] } {
  const diam = allowDiameter && randInt(0, 2) === 0;
  return diam ? { text: `a diameter of ${2 * r} ${u}`, diam, halve: [`the radius is half the diameter: ${2 * r} ÷ 2 = ${r}`] } : { text: `a radius of ${r} ${u}`, diam, halve: [] };
}

const piText = (n: number) => `${n}π`;
/** A π choice only when its number is whole. */
const piWrong = (n: number, why: string, step: number): Wrong | null => (Number.isInteger(n) && n > 0 ? { value: piText(n), why, step } : null);

function volume(i: number): PracticeProblem {
  const kind = i % 8;
  if (kind === 0 || kind === 4) {
    // Cylinder (0) or cone (4), with 3.14, to the nearest tenth.
    const cone = kind === 4;
    const o = pick(cone ? CONE_OBJS : CYL_OBJS);
    const { u, uw: unitWord } = o;
    const r = randInt(...o.r);
    const h = randInt(...o.h);
    const size = sizeOf(r, u, o.r[0] >= 2);
    const base = r * r * h;
    const raw = (3.14 * base) / (cone ? 3 : 1);
    const answer = tenth(raw);
    const H = size.halve.length;
    return {
      id: "",
      type: "numeric",
      prompt: `${aAn(o.name)} has ${size.text} and a height of ${h} ${u}. What is its volume in cubic ${unitWord}? ${PI314}`,
      hint: cone ? "V = (1/3)πr²h. Square the radius, multiply by the height and 3.14, then divide by 3." : "V = πr²h. Square the radius, multiply by the height, then by 3.14.",
      answer,
      decimalPlaces: 1,
      traps: trapsFor(answer, [
        size.diam ? trap(tenth((3.14 * 4 * base) / (cone ? 3 : 1)), "The formula uses the radius, which is half the diameter.", 0) : null,
        trap(tenth((3.14 * 2 * r * h) / (cone ? 3 : 1)), "r² means r × r, not r × 2.", H + 1),
        cone ? trap(tenth(3.14 * base), "A cone holds one third of the cylinder with the same base and height. Divide by 3.", H) : trap(tenth((3.14 * base) / 3), "That is the cone formula. A cylinder's volume is πr²h, with no ÷ 3.", H),
        trap(tenth(base / (cone ? 3 : 1)), "Multiply by π, which the problem says to use as 3.14.", H + 2),
      ]),
      explanation: [
        ...size.halve,
        cone ? `V = (1/3)πr²h = 3.14 × ${r}² × ${h} ÷ 3` : `V = πr²h = 3.14 × ${r}² × ${h}`,
        `${r}² = ${r * r}, and ${r * r} × ${h} = ${base}`,
        cone ? `3.14 × ${base} ÷ 3 ≈ ${raw.toFixed(2)}` : `3.14 × ${base} = ${fmtNum(raw)}`,
        `to the nearest tenth: ${answer.toFixed(1)}`,
      ].join(" → "),
    };
  }
  if (kind === 1 || kind === 3) {
    // Cone (1) or cylinder (3), in terms of π.
    const cone = kind === 1;
    const o = pick(cone ? CONE_OBJS : CYL_OBJS);
    const { u, uw: unitWord } = o;
    const r = randInt(...o.r);
    const h = hFor(o, r, cone);
    const size = sizeOf(r, u, o.r[0] >= 2);
    const k = cone ? 3 : 1;
    const coef = (r * r * h) / k;
    const answer = piText(coef);
    const H = size.halve.length;
    return mcCard(
      `${aAn(o.name)} has ${size.text} and a height of ${h} ${u}. What is its volume in cubic ${unitWord}? ${PI_EXACT}`,
      cone ? "V = (1/3)πr²h. Work out r² × h, divide by 3, and keep π as π." : "V = πr²h. Work out r² × h and keep π as π.",
      answer,
      [
        size.diam ? piWrong((4 * r * r * h) / k, "The formula uses the radius, which is half the diameter.", 0) : null,
        cone ? piWrong(r * r * h, "A cone holds one third of the cylinder with the same base and height. Divide by 3.", H + 2) : piWrong((r * r * h) / 3, "That is the cone formula. A cylinder's volume is πr²h, with no ÷ 3.", H),
        piWrong((2 * r * h) / k, "r² means r × r, not r × 2.", H + 1),
        piWrong((r * h) / k, "Square the radius before multiplying by the height.", H + 1),
        piWrong(2 * r * h, "Square the radius before multiplying by the height.", H + 1),
        piWrong(r * r + h, "The radius squared and the height multiply. They are not added.", H + 1),
      ],
      [
        ...size.halve,
        cone ? `V = (1/3)πr²h = (1/3)π × ${r}² × ${h}` : `V = πr²h = π × ${r}² × ${h}`,
        `${r}² = ${r * r}, and ${r * r} × ${h} = ${r * r * h}`,
        cone ? `${r * r * h} ÷ 3 = ${coef}, so V = ${answer}` : `so V = ${answer}`,
      ].join(" → ")
    );
  }
  if (kind === 2) {
    // Sphere with 3.14, to the nearest tenth.
    const o = pick(SPHERE_OBJS);
    const { u, uw: unitWord } = o;
    const r = randInt(...o.r);
    const size = sizeOf(r, u, r >= 2);
    const raw = (4 / 3) * 3.14 * r ** 3;
    const answer = tenth(raw);
    const H = size.halve.length;
    return {
      id: "",
      type: "numeric",
      prompt: `${aAn(o.name)} has ${size.text}. What is its volume in cubic ${unitWord}? ${PI314}`,
      hint: "V = (4/3)πr³. Cube the radius, multiply by 4 and 3.14, then divide by 3.",
      answer,
      decimalPlaces: 1,
      traps: trapsFor(answer, [
        size.diam ? trap(tenth((4 / 3) * 3.14 * (2 * r) ** 3), "The formula uses the radius, which is half the diameter.", 0) : null,
        trap(tenth((4 / 3) * 3.14 * r * r), "A sphere's volume uses r³, the radius cubed, not r².", H + 1),
        trap(tenth(3.14 * r ** 3), "The formula is (4/3)πr³. Multiply by 4 and divide by 3 too.", H + 2),
        trap(tenth(4 * 3.14 * r * r), "4πr² is the surface area. The volume is (4/3)πr³.", H),
      ]),
      explanation: [...size.halve, `V = (4/3)πr³ = 4 × 3.14 × ${r}³ ÷ 3`, `${r}³ = ${r ** 3}`, `4 × 3.14 × ${r ** 3} ÷ 3 ≈ ${raw.toFixed(2)}`, `to the nearest tenth: ${answer.toFixed(1)}`].join(" → "),
    };
  }
  if (kind === 5) {
    // Missing height of a cylinder or cone, volume given in terms of π.
    const cone = randInt(0, 1) === 1;
    const o = pick(cone ? CONE_OBJS : CYL_OBJS);
    const { u, uw: unitWord } = o;
    const r = randInt(...o.r);
    const h = hFor(o, r, cone);
    const coef = (r * r * h) / (cone ? 3 : 1);
    const top = cone ? 3 * coef : coef;
    return {
      id: "",
      type: "numeric",
      prompt: `${aAn(o.name)} has a volume of ${coef}π cubic ${unitWord} and a radius of ${r} ${u}. What is its height in ${unitWord}?`,
      hint: cone ? "Put what you know into V = (1/3)πr²h. Cancel π, multiply by 3, then divide by r²." : "Put what you know into V = πr²h. Cancel π, then divide by r².",
      answer: h,
      traps: trapsFor(h, [
        cone ? trap(coef / (r * r), "The cone formula has a 1/3 in it. Multiply the volume by 3 before dividing by r².", 1) : trap((3 * coef) / (r * r), "That uses the cone formula. A cylinder has no 1/3, so just divide by r².", 1),
        trap(top / r, "Divide by r², the radius squared, not by the radius.", 2),
        trap(top / (2 * r), "r² means r × r, not r × 2.", 2),
      ]),
      explanation: (cone
        ? [`V = (1/3)πr²h, so ${coef}π = (1/3)π × ${r}² × h`, `cancel π and multiply by 3: ${top} = ${r * r} × h`, `h = ${top} ÷ ${r * r} = ${h}`]
        : [`V = πr²h, so ${coef}π = π × ${r}² × h`, `cancel π: ${coef} = ${r * r} × h`, `h = ${coef} ÷ ${r * r} = ${h}`]
      ).join(" → "),
    };
  }
  if (kind === 6) {
    // Missing radius of a cylinder, cone or sphere.
    const shape = randInt(0, 2);
    if (shape === 2) {
      const o = pick(SPHERE_EXACT);
      const unitWord = o.uw;
      const r = pick(o.exactR!);
      const coef = (4 * r ** 3) / 3;
      return {
        id: "",
        type: "numeric",
        prompt: `${aAn(o.name)} has a volume of ${coef}π cubic ${unitWord}. What is its radius in ${unitWord}?`,
        hint: "Put the volume into V = (4/3)πr³. Cancel π, multiply by 3, divide by 4, then find the number whose cube is left.",
        answer: r,
        traps: trapsFor(r, [
          trap(2 * r, "That is the diameter. The radius is half of it.", 2),
          trap(r ** 3, "That is r³. The radius is the number that cubes to it.", 2),
          trap(Math.round(Math.cbrt(coef) * 100) / 100, "Undo the 4/3 first: multiply by 3 and divide by 4 before the cube root.", 1),
        ]),
        explanation: [`V = (4/3)πr³, so ${coef}π = (4/3)π × r³`, `cancel π, multiply by 3 and divide by 4: r³ = ${coef} × 3 ÷ 4 = ${r ** 3}`, `${r} × ${r} × ${r} = ${r ** 3}, so r = ${r}`].join(" → "),
      };
    }
    const cone = shape === 1;
    const o = pick(cone ? CONE_OBJS : CYL_OBJS);
    const { u, uw: unitWord } = o;
    const r = randInt(...o.r);
    const h = hFor(o, r, cone);
    const coef = (r * r * h) / (cone ? 3 : 1);
    const rSq = r * r;
    return {
      id: "",
      type: "numeric",
      prompt: `${aAn(o.name)} has a volume of ${coef}π cubic ${unitWord} and a height of ${h} ${u}. What is its radius in ${unitWord}?`,
      hint: cone ? "Put what you know into V = (1/3)πr²h. Cancel π, multiply by 3, divide by the height, then take the square root." : "Put what you know into V = πr²h. Cancel π, divide by the height, then take the square root.",
      answer: r,
      traps: trapsFor(r, [
        trap(rSq, "That is r². The radius is the number that squares to it.", 2),
        trap(2 * r, "That is the diameter. The radius is half of it.", 2),
        cone ? trap(Math.round(Math.sqrt(coef / h) * 100) / 100, "The cone formula has a 1/3. Multiply the volume by 3 before dividing by the height.", 1) : trap(Math.round((coef / h / 2) * 100) / 100, "Undo the square with a square root, not by dividing by 2.", 2),
      ]),
      explanation: (cone
        ? [`V = (1/3)πr²h, so ${coef}π = (1/3)π × r² × ${h}`, `cancel π and multiply by 3: ${3 * coef} = r² × ${h}`, `r² = ${3 * coef} ÷ ${h} = ${rSq}, so r = ${r}`]
        : [`V = πr²h, so ${coef}π = π × r² × ${h}`, `cancel π: ${coef} = r² × ${h}`, `r² = ${coef} ÷ ${h} = ${rSq}, so r = ${r}`]
      ).join(" → "),
    };
  }
  // kind 7: a sphere in terms of π, or a cone and a cylinder with the same base and height.
  if (Math.floor(i / 8) % 2 === 0) {
    const o = pick(SPHERE_EXACT);
    const { u, uw: unitWord } = o;
    const r = pick(o.exactR!);
    const size = sizeOf(r, u, true);
    const coef = (4 * r ** 3) / 3;
    const H = size.halve.length;
    return mcCard(
      `${aAn(o.name)} has ${size.text}. What is its volume in cubic ${unitWord}? ${PI_EXACT}`,
      "V = (4/3)πr³. Cube the radius, multiply by 4, divide by 3, and keep π as π.",
      piText(coef),
      [
        size.diam ? piWrong((4 * (2 * r) ** 3) / 3, "The formula uses the radius, which is half the diameter.", 0) : null,
        piWrong(r ** 3, "The formula is (4/3)πr³. Multiply by 4 and divide by 3 too.", H + 2),
        piWrong(4 * r * r, "4πr² is the surface area. The volume is (4/3)πr³.", H),
        piWrong((4 * r * r) / 3, "A sphere's volume uses r³, the radius cubed, not r².", H + 1),
        piWrong(4 * r ** 3, "The formula is (4/3)πr³: after multiplying by 4, divide by 3.", H + 2),
      ],
      [...size.halve, `V = (4/3)πr³ = (4/3)π × ${r}³`, `${r}³ = ${r ** 3}`, `4 × ${r ** 3} ÷ 3 = ${coef}, so V = ${piText(coef)}`].join(" → ")
    );
  }
  const coneKnown = randInt(0, 1) === 0;
  const cone = randInt(4, 40) * 5;
  const cyl = 3 * cone;
  const answer = coneKnown ? cyl : cone;
  return {
    id: "",
    type: "numeric",
    prompt: coneKnown
      ? `A cone-shaped paper cup and a cylindrical glass have the same radius and the same height. The cone-shaped cup holds ${cone} cubic centimeters. How many cubic centimeters does the cylindrical glass hold?`
      : `A cone-shaped paper cup and a cylindrical glass have the same radius and the same height. The cylindrical glass holds ${cyl} cubic centimeters. How many cubic centimeters does the cone-shaped cup hold?`,
    hint: "With the same base and height, a cone holds one third of what the cylinder holds.",
    answer,
    traps: trapsFor(answer, [
      trap(coneKnown ? cone / 3 : cyl * 3, coneKnown ? "The cylinder is the bigger one: it holds 3 times as much as the cone." : "The cone is the smaller one: it holds one third of the cylinder.", 1),
      trap(coneKnown ? cone : cyl, "They have the same radius and height, and still not the same volume.", 0),
      trap(coneKnown ? cone * 2 : cyl / 2, "The cone holds one third of the cylinder, not one half.", 0),
    ]),
    explanation: [
      "cone: V = (1/3)πr²h; cylinder: V = πr²h, so the cylinder holds 3 times what the cone holds",
      coneKnown ? `cylinder = 3 × ${cone} = ${cyl}` : `cone = ${cyl} ÷ 3 = ${cone}`,
    ].join(" → "),
  };
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-function-basics": (seeds) => fillToCount("pa-function-basics", seeds, PROBLEMS_PER_SKILL, functionBasics),
  "pa-comparing-functions": (seeds) => fillToCount("pa-comparing-functions", seeds, PROBLEMS_PER_SKILL, comparingFunctions),
  "pa-volume": (seeds) => fillToCount("pa-volume", seeds, PROBLEMS_PER_SKILL, volume),
};
