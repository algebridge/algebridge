import type { PracticeProblem, Trap } from "@/types";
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

/** Four pairs with four different inputs, two of them sharing an output. */
function functionList(): Pair[] {
  const xs = distinct(4, -3, 9);
  const ys = xs.map(() => randInt(0, 12));
  const [i, j] = distinct(2, 0, 3);
  ys[j] = ys[i];
  return xs.map((x, k) => [x, ys[k]] as Pair);
}

/** Four pairs where one input shows up twice with two different outputs. */
function brokenList(): { pairs: Pair[]; x: number; y1: number; y2: number } {
  const xs = distinct(3, -3, 9);
  const ys = xs.map(() => randInt(0, 12));
  const k = randInt(0, 2);
  let y2 = randInt(0, 12);
  while (y2 === ys[k]) y2 = randInt(0, 12);
  const pairs: Pair[] = xs.map((x, n) => [x, ys[n]] as Pair);
  pairs.splice(randInt(k + 1, 3), 0, [xs[k], y2]);
  return { pairs, x: xs[k], y1: ys[k], y2 };
}

/** One step of a rule said in words. */
type Op = { words: string; apply: (v: number) => number; show: (v: number) => string };
const mul = (a: number): Op => ({ words: `multiplies it by ${a}`, apply: (v) => v * a, show: (v) => `multiply by ${a}: ${v} × ${a} = ${v * a}` });
const add = (b: number): Op => ({ words: `adds ${b}`, apply: (v) => v + b, show: (v) => `add ${b}: ${v} + ${b} = ${v + b}` });
const sub = (b: number): Op => ({ words: `subtracts ${b}`, apply: (v) => v - b, show: (v) => `subtract ${b}: ${v} − ${b} = ${v - b}` });
const sq: Op = { words: "squares it", apply: (v) => v * v, show: (v) => `square it: ${par(v)}² = ${v * v}` };

function functionBasics(i: number): PracticeProblem {
  const kind = i % 6;
  if (kind === 0) {
    // Which lettered list is (or is not) a function?
    const wantFunction = Math.floor(i / 6) % 2 === 0;
    const right = randInt(0, 3);
    const lists: Pair[][] = [];
    const whys: { why: string; step: number }[] = [];
    let rightNote = "";
    for (let k = 0; k < 4; k++) {
      const isFunction = (k === right) === wantFunction;
      if (isFunction) {
        lists.push(functionList());
        if (k === right) rightNote = `list ${LETTERS[k]} never lists an input twice, so each input has one output`;
        else whys.push({ why: `Look again at list ${LETTERS[k]}: some outputs repeat, and that is allowed. Every input in it appears only once, so it is a function.`, step: 1 });
      } else {
        const b = brokenList();
        lists.push(b.pairs);
        if (k === right) rightNote = `in list ${LETTERS[k]} the input ${b.x} has two outputs, ${b.y1} and ${b.y2}, so it is not a function`;
        else whys.push({ why: `In list ${LETTERS[k]} the input ${b.x} is paired with both ${b.y1} and ${b.y2}. One input with two outputs is not a function.`, step: 1 });
      }
    }
    return letterCard(
      `Which list of (input, output) pairs is ${wantFunction ? "a function" : "NOT a function"}? ${lists.map((l, k) => `${LETTERS[k]}: ${pairText(l)}.`).join(" ")}`,
      "A function gives each input exactly one output. Look for an input that appears twice with different outputs. Two inputs sharing an output is fine.",
      right,
      whys,
      [
        "a function pairs each input with exactly one output",
        "check each list for an input that appears twice with different outputs; outputs are allowed to repeat",
        rightNote,
        `so the answer is ${LETTERS[right]}`,
      ].join(" → ")
    );
  }
  if (kind === 1) {
    // Which input breaks the function rule?
    const xs = distinct(4, -2, 12);
    const ys = xs.map(() => randInt(1, 15));
    const [a, b, k] = distinct(3, 0, 3);
    ys[b] = ys[a];
    let y2 = randInt(1, 15);
    while (y2 === ys[k]) y2 = randInt(1, 15);
    const pairs: Pair[] = xs.map((x, n) => [x, ys[n]] as Pair);
    pairs.splice(randInt(1, 4), 0, [xs[k], y2]);
    // The repeated input must come after its first appearance.
    const firstAt = pairs.findIndex(([x]) => x === xs[k]);
    if (pairs[firstAt][1] === y2) {
      const other = pairs.findIndex(([x, y], n) => n !== firstAt && x === xs[k] && y === ys[k]);
      [pairs[firstAt], pairs[other]] = [pairs[other], pairs[firstAt]];
    }
    const answer = xs[k];
    const shared = ys[a];
    return {
      id: "",
      type: "numeric",
      prompt: `These (input, output) pairs were meant to make a function: ${pairText(pairs)}. One input breaks the rule. Which input is it?`,
      hint: "In a function each input has only one output. Find the input that shows up twice with two different outputs.",
      answer,
      traps: trapsFor(answer, [
        trap(shared, "Two inputs share that output, and that is allowed in a function. Look for one input with two different outputs.", 1),
        trap(y2, "That number is an output. The question asks for the input that has two outputs.", 2),
        trap(ys[k], "That number is an output. The question asks for the input that has two outputs.", 2),
      ]),
      explanation: [
        "a function gives each input exactly one output",
        `outputs may repeat: inputs ${xs[a]} and ${xs[b]} both give ${shared}, which is fine`,
        `the input ${answer} appears twice, with outputs ${ys[k]} and ${y2}`,
        `so the input ${answer} breaks the rule`,
      ].join(" → "),
    };
  }
  if (kind === 2) {
    // Evaluate a rule said in words.
    const pattern = randInt(0, 4);
    const a = randInt(2, 6);
    const b = randInt(1, 12);
    const x = randInt(0, 3) === 0 ? -randInt(1, 6) : randInt(1, 10);
    const ops: Op[] = pattern === 0 ? [mul(a), add(b)] : pattern === 1 ? [mul(a), sub(b)] : pattern === 2 ? [add(b), mul(a)] : pattern === 3 ? [sub(b), mul(a)] : [sq, add(b)];
    const mid = ops[0].apply(x);
    const answer = ops[1].apply(mid);
    const traps: Trap[] = [
      trap(ops[0].apply(ops[1].apply(x)), "Do the steps in the order the rule says them. The first step happens to the input first.", 0),
      trap(mid, "That is after the first step. The rule has a second step to do.", 1),
    ];
    if (pattern === 4) traps.push(trap(x * 2 + b, "Squaring means multiplying the number by itself, not by 2.", 0));
    if (pattern === 1) traps.push(trap(x * a + b, "The rule subtracts, so take the number away.", 1));
    if (pattern === 0) traps.push(trap(x * a - b, "The rule adds, so the number goes up.", 1));
    return {
      id: "",
      type: "numeric",
      prompt: `A function takes its input, ${ops[0].words}, then ${ops[1].words}. What is the output when the input is ${x}?`,
      hint: "Start with the input and do the steps in the order the rule says them.",
      answer,
      traps: trapsFor(answer, traps),
      explanation: [ops[0].show(x), ops[1].show(mid), `the output is ${answer}`].join(" → "),
    };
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
    const b = randInt(1, 20);
    const x = randInt(2, 15);
    const adds = randInt(0, 1) === 0;
    const y = adds ? a * x + b : a * x - b;
    const undone = adds ? y - b : y + b;
    return {
      id: "",
      type: "numeric",
      prompt: `A function multiplies its input by ${a}, then ${adds ? "adds" : "subtracts"} ${b}. The output is ${y}. What was the input?`,
      hint: "Work backward. Undo the last step first, then undo the multiplying by dividing.",
      answer: x,
      traps: trapsFor(x, [
        trap(adds ? a * y + b : a * y - b, "That runs the rule forward on the output. To find the input, undo the steps.", 0),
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
  // Which rule fits all the pairs?
  let m = randInt(-5, 6);
  if (m === 0 || m === 1) m = randInt(2, 6);
  const b = nz(9);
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
    wrong.push({ value: `y = ${lin(mm, bb)}`, why: `Test it on every pair. For the input ${mx} this rule gives ${mm * mx + bb}, not ${my}.`, step: 0 });
  }
  return mcCard(
    `Which rule gives all of these (input, output) pairs: ${pairText(pairs)}?`,
    "Put each input into a rule and see whether the output matches. The right rule must work for every pair, not just the first.",
    answer,
    wrong,
    [
      "test each rule on every pair; one pair that fails rules it out",
      `y = ${lin(m, b)}: ${pairs.map(([x]) => `${times(m, x)}${plus(b)} = ${m * x + b}`).join(", ")}`,
      `every pair fits, so the rule is ${answer}`,
    ].join(" → ")
  );
}

/* ── pa-comparing-functions ─────────────────────────────────────────── */

/** n x-values starting at x0, s apart. */
const xRun = (x0: number, s: number, n: number) => Array.from({ length: n }, (_, k) => x0 + s * k);

/** y-values for x = xs that do not lie on a line. */
function nonlinearTable(xs: number[]): number[] {
  const t = randInt(0, 3);
  if (t === 0) {
    const c = randInt(-3, 6);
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
  const b = randInt(0, 6);
  const ys = xs.map((x) => m * x + b);
  ys[2] += pick([1, 2, -1]);
  return ys;
}

const diffs = (ys: number[]) => ys.slice(1).map((y, k) => y - ys[k]);

type Story = { prompt: string; start: number; rate: number; t: number; answer: number; per: string };

function storyEval(): Story {
  const ctx = randInt(0, 3);
  if (ctx === 0) {
    const rate = randInt(1, 4);
    const t = randInt(2, 9);
    const start = rate * t + randInt(3, 20);
    return { prompt: `A candle is ${start} cm tall and burns down ${rate} cm each hour. Its height is a linear function of time. How tall is it, in cm, after ${t} hours?`, start, rate: -rate, t, answer: start - rate * t, per: "hour" };
  }
  if (ctx === 1) {
    const start = randInt(2, 9);
    const rate = randInt(2, 5);
    const t = randInt(3, 25);
    return { prompt: `A taxi ride costs $${start} to start plus $${rate} for each mile. The cost is a linear function of distance. What does a ${t}-mile ride cost, in dollars?`, start, rate, t, answer: start + rate * t, per: "mile" };
  }
  if (ctx === 2) {
    const rate = pick([5, 10, 12, 15, 20, 25]);
    const t = randInt(2, 8);
    const start = rate * t + pick([20, 30, 40, 50, 60, 80, 100]);
    return { prompt: `A water tank holds ${start} liters and drains ${rate} liters each minute. The amount left is a linear function of time. How many liters are left after ${t} minutes?`, start, rate: -rate, t, answer: start - rate * t, per: "minute" };
  }
  const start = randInt(1, 6) * 10;
  const rate = randInt(2, 8);
  const t = randInt(3, 15);
  return { prompt: `An elevator is ${start} feet above the ground and rises ${rate} feet each second. Its height is a linear function of time. How high is it, in feet, after ${t} seconds?`, start, rate, t, answer: start + rate * t, per: "second" };
}

function comparingFunctions(i: number): PracticeProblem {
  const kind = i % 7;
  if (kind === 0) {
    // Rate of change from a table.
    const s = pick([1, 2, 2, 3]);
    const x0 = randInt(-2, 3);
    const m = nz(6);
    const b = nz(12);
    const pairs: Pair[] = xRun(x0, s, 4).map((x) => [x, m * x + b] as Pair);
    // Work with two neighbouring pairs that have no zero to subtract.
    const k = [0, 1, 2].find((n) => pairs[n][0] !== 0 && pairs[n][1] !== 0) ?? 0;
    const [[xa, ya], [xb, yb]] = [pairs[k], pairs[k + 1]];
    return {
      id: "",
      type: "numeric",
      prompt: `A linear function has these (x, y) pairs: ${pairText(pairs)}. What is its rate of change?`,
      hint: "Rate of change = change in y ÷ change in x. Take two pairs and subtract in the same order.",
      answer: m,
      traps: trapsFor(m, [
        s > 1 ? trap(m * s, `That is the change in y. Divide it by the change in x, which is ${s}.`, 2) : null,
        trap(-m, "Subtract the y-values in the same order as the x-values, then check the sign: does y go up or down as x goes up?", 1),
        Number.isInteger((100 * s) / m) ? trap(s / m, "The change in y goes on top and the change in x on the bottom.", 2) : null,
        trap(b, "That is the initial value, the y when x is 0. The rate is how much y changes for each 1 that x goes up.", 0),
      ]),
      explanation: [
        `take two pairs: (${xa}, ${ya}) and (${xb}, ${yb})`,
        `change in y: ${yb} − ${par(ya)} = ${yb - ya}; change in x: ${xb} − ${par(xa)} = ${s}`,
        `rate of change = ${yb - ya} ÷ ${s} = ${m}`,
      ].join(" → "),
    };
  }
  if (kind === 1) {
    // Initial value from a table without x = 0.
    const s = pick([1, 2, 3]);
    const x0 = randInt(1, 4);
    const m = nz(6);
    const b = nz(15);
    const pairs: Pair[] = xRun(x0, s, 3).map((x) => [x, m * x + b] as Pair);
    const [[xa, ya], [xb, yb]] = pairs;
    return {
      id: "",
      type: "numeric",
      prompt: `A linear function has these (x, y) pairs: ${pairText(pairs)}. What is its initial value, the value of y when x = 0?`,
      hint: "Find the rate of change first. Then work back from the first pair to x = 0.",
      answer: b,
      traps: trapsFor(b, [
        trap(ya, `That is the value of y when x is ${xa}. The initial value is y when x is 0.`, 1),
        trap(m, "That is the rate of change. The initial value is the y-value when x is 0.", 2),
        trap(ya + m * xa, "Going back to x = 0 moves y the opposite way from going forward. Subtract the change instead of adding it.", 2),
      ]),
      explanation: [
        `rate of change: (${yb} − ${par(ya)}) ÷ (${xb} − ${xa}) = ${m}`,
        `so y = ${m === 1 ? "x" : m === -1 ? "-x" : `${m}x`} + b, and the pair (${xa}, ${ya}) gives ${ya} = ${m * xa} + b`,
        `b = ${ya} − ${par(m * xa)} = ${b}`,
      ].join(" → "),
    };
  }
  if (kind === 2) {
    // Compare an equation with a table: which has the greater rate or initial value?
    const askRate = Math.floor(i / 7) % 2 === 0;
    let mA = 0, mB = 0, bA = 0, bB = 0;
    // The two functions differ in both numbers, and in opposite directions,
    // so comparing the wrong number gives the wrong function.
    do {
      mA = nz(6);
      mB = nz(6);
      bA = nz(10);
      bB = nz(10);
    } while (mA === mB || bA === bB || Math.sign(mA - mB) === Math.sign(bA - bB));
    const s = pick([1, 2]);
    const x0 = randInt(1, 3);
    const pairs: Pair[] = xRun(x0, s, 3).map((x) => [x, mB * x + bB] as Pair);
    const aWins = askRate ? mA > mB : bA > bB;
    const answer = aWins ? "Function A" : "Function B";
    const what = askRate ? "rate of change" : "initial value";
    const [[xa, ya], [xb, yb]] = pairs;
    return {
      id: "",
      type: "multiple-choice",
      prompt: `Function A is y = ${lin(mA, bA)}. Function B has the (x, y) pairs ${pairText(pairs)}. Which function has the greater ${what}?`,
      hint: askRate
        ? "In y = mx + b the rate of change is m. For the table, divide the change in y by the change in x."
        : "In y = mx + b the initial value is b. For the table, find the rate, then work back to x = 0.",
      answer,
      choices: ["Function A", "Function B", "They are the same"],
      traps: trapsFor(answer, [
        trap(aWins ? "Function B" : "Function A", askRate ? "That function has the greater initial value. The question asks about the rate of change, how fast y changes." : "That function has the greater rate of change. The question asks about the initial value, y when x is 0.", 2),
        trap("They are the same", `Work out Function B's ${what} from the table and compare it with Function A's. They differ.`, 1),
      ]),
      explanation: [
        `Function A: y = ${lin(mA, bA)} has rate of change ${mA} and initial value ${bA}`,
        `Function B: rate (${yb} − ${par(ya)}) ÷ (${xb} − ${xa}) = ${mB}, initial value ${ya} − ${par(mB * xa)} = ${bB}`,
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
      ? `Tank A holds ${s1} liters and fills at ${r1} liters each minute. Tank B follows these (minute, liters) pairs: ${pairText(pairs)}. Both fill at a steady rate. After ${w} minutes, how many more liters are in the fuller tank?`
      : `${n1} has $${s1} and saves $${r1} each week. ${n2}'s savings follow these (week, dollars) pairs: ${pairText(pairs)}. Both save at a steady rate. After ${w} weeks, how many more dollars does the one with more money have?`;
    return {
      id: "",
      type: "numeric",
      prompt,
      hint: "Write each one as start + rate × time. For the table, the rate is the change from one row to the next and the start is the value at 0.",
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
    // Which lettered table is linear (or nonlinear)?
    const wantLinear = Math.floor(i / 7) % 2 === 0;
    const xs = randInt(0, 1) === 0 ? [0, 1, 2, 3] : [1, 2, 3, 4];
    const right = randInt(0, 3);
    const slopes = distinct(4, -4, 6).map((v) => (v === 0 ? 7 : v));
    const whys: { why: string; step: number }[] = [];
    const tables: number[][] = [];
    let rightNote = "";
    for (let k = 0; k < 4; k++) {
      const linear = (k === right) === wantLinear;
      const b = randInt(-5, 9);
      const ys = linear ? xs.map((x) => slopes[k] * x + b) : nonlinearTable(xs);
      tables.push(ys);
      const d = diffs(ys).join(", ");
      const L = LETTERS[k];
      if (k === right) rightNote = linear ? `table ${L} changes by ${d}: the same each time, so it is linear` : `table ${L} changes by ${d}: not the same each time, so it is not linear`;
      else whys.push(linear ? { why: `Table ${L} changes by ${d} as x goes up by 1. The change is the same every time, so it is linear.`, step: 1 } : { why: `Table ${L} changes by ${d} as x goes up by 1. The changes are not all equal, so it is not linear.`, step: 1 });
    }
    return letterCard(
      `Which table shows a ${wantLinear ? "linear" : "nonlinear"} function? ${tables.map((ys, k) => `${LETTERS[k]}: ${pairText(xs.map((x, n) => [x, ys[n]] as Pair))}.`).join(" ")}`,
      "x goes up by 1 each time. Find how much y changes each time. A linear function changes by the same amount every step.",
      right,
      whys,
      ["a linear function changes y by the same amount each time x goes up by 1", rightNote, `so the answer is ${LETTERS[right]}`].join(" → ")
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
  // A line through two points: predict y.
  const m = nz(5);
  const b = nz(10);
  const [xa, xb] = distinct(2, -3, 6).sort((p, q) => p - q);
  const xc = randInt(7, 15);
  const ya = m * xa + b;
  const yb = m * xb + b;
  const answer = m * xc + b;
  return {
    id: "",
    type: "numeric",
    prompt: `A linear function goes through (${xa}, ${ya}) and (${xb}, ${yb}). What is y when x = ${xc}?`,
    hint: "Find the rate of change from the two points, then the initial value, then use y = mx + b.",
    answer,
    traps: trapsFor(answer, [
      trap(m * xc, "That leaves out the initial value. Add b after multiplying.", 2),
      trap(ya + m * xc, `Counting from (${xa}, ${ya}) only works if you count the steps from x = ${xa}, not from 0.`, 1),
      trap(-m * xc + b, "Subtract the y-values in the same order as the x-values to get the sign of the rate right.", 0),
    ]),
    explanation: [
      `rate of change: (${yb} − ${par(ya)}) ÷ (${xb} − ${par(xa)}) = ${m}`,
      `initial value: ${ya} − ${par(m)} × ${par(xa)} = ${b}, so y = ${lin(m, b)}`,
      `y = ${times(m, xc)}${plus(b)} = ${answer}`,
    ].join(" → "),
  };
}

/* ── pa-volume ──────────────────────────────────────────────────────── */

const UNITS = [
  ["cm", "centimeters"],
  ["in", "inches"],
  ["ft", "feet"],
  ["m", "meters"],
] as const;

const PI314 = "Use 3.14 and round to the nearest tenth.";
const PI_EXACT = "Leave your answer in terms of π.";

const CYL_NAMES = ["cylinder", "cylindrical can", "cylindrical water tank", "cylindrical candle"] as const;
const CONE_NAMES = ["cone", "cone-shaped paper cup", "cone of sand", "cone-shaped funnel"] as const;
const SPHERE_NAMES = ["sphere", "spherical ball", "spherical gumball", "spherical globe"] as const;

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
  const [u, unitWord] = pick(UNITS);
  if (kind === 0 || kind === 4) {
    // Cylinder (0) or cone (4), with 3.14, to the nearest tenth.
    const cone = kind === 4;
    const r = randInt(2, 9);
    const h = randInt(3, 15);
    const size = sizeOf(r, u, true);
    const base = r * r * h;
    const raw = (3.14 * base) / (cone ? 3 : 1);
    const answer = tenth(raw);
    const H = size.halve.length;
    return {
      id: "",
      type: "numeric",
      prompt: `A ${pick(cone ? CONE_NAMES : CYL_NAMES)} has ${size.text} and a height of ${h} ${u}. What is its volume in cubic ${unitWord}? ${PI314}`,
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
    const r = randInt(2, 9);
    let h = randInt(2, 12);
    if (cone && (r * r * h) % 3 !== 0) h = 3 * randInt(1, 5);
    const size = sizeOf(r, u, true);
    const k = cone ? 3 : 1;
    const coef = (r * r * h) / k;
    const answer = piText(coef);
    const H = size.halve.length;
    return mcCard(
      `A ${pick(cone ? CONE_NAMES : CYL_NAMES)} has ${size.text} and a height of ${h} ${u}. What is its volume in cubic ${unitWord}? ${PI_EXACT}`,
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
    const r = randInt(1, 10);
    const size = sizeOf(r, u, r >= 2);
    const raw = (4 / 3) * 3.14 * r ** 3;
    const answer = tenth(raw);
    const H = size.halve.length;
    return {
      id: "",
      type: "numeric",
      prompt: `A ${pick(SPHERE_NAMES)} has ${size.text}. What is its volume in cubic ${unitWord}? ${PI314}`,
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
    const r = randInt(2, 8);
    let h = randInt(2, 15);
    if (cone && (r * r * h) % 3 !== 0) h = 3 * randInt(1, 5);
    const coef = (r * r * h) / (cone ? 3 : 1);
    const top = cone ? 3 * coef : coef;
    return {
      id: "",
      type: "numeric",
      prompt: `A ${pick(cone ? CONE_NAMES : CYL_NAMES)} has a volume of ${coef}π cubic ${unitWord} and a radius of ${r} ${u}. What is its height in ${unitWord}?`,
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
      const r = pick([3, 6, 9, 12]);
      const coef = (4 * r ** 3) / 3;
      return {
        id: "",
        type: "numeric",
        prompt: `A ${pick(SPHERE_NAMES)} has a volume of ${coef}π cubic ${unitWord}. What is its radius in ${unitWord}?`,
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
    const r = randInt(2, 10);
    let h = randInt(2, 12);
    if (cone && (r * r * h) % 3 !== 0) h = 3 * randInt(1, 4);
    const coef = (r * r * h) / (cone ? 3 : 1);
    const rSq = r * r;
    return {
      id: "",
      type: "numeric",
      prompt: `A ${pick(cone ? CONE_NAMES : CYL_NAMES)} has a volume of ${coef}π cubic ${unitWord} and a height of ${h} ${u}. What is its radius in ${unitWord}?`,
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
    const r = pick([3, 6, 9]);
    const size = sizeOf(r, u, true);
    const coef = (4 * r ** 3) / 3;
    const H = size.halve.length;
    return mcCard(
      `A ${pick(SPHERE_NAMES)} has ${size.text}. What is its volume in cubic ${unitWord}? ${PI_EXACT}`,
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
      ? `A cone and a cylinder have the same radius and the same height. The cone holds ${cone} cubic ${unitWord}. How many cubic ${unitWord} does the cylinder hold?`
      : `A cone and a cylinder have the same radius and the same height. The cylinder holds ${cyl} cubic ${unitWord}. How many cubic ${unitWord} does the cone hold?`,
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
