import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, coef, fillToCount, fmtNum, frac, lin, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 8 Unit 3, Linear Relationships: proportional relationships,
   rate of change and starting value, and writing y = mx + b. Story first,
   whole-number and simple fraction rates. Every card is text only. */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

type Wrong = { value: string; why: string; step?: number };

/** The first three candidate wrong answers that are distinct and differ from the key. */
function wrongThree(answer: string, candidates: Wrong[]): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (sameChoice(c.value, answer)) continue;
    if (out.some((o) => sameChoice(o.value, c.value))) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  return out;
}

function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], steps: string[]): PracticeProblem {
  const three = wrongThree(answer, wrong);
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, three.map((w) => w.value)),
    traps: trapsFor(answer, three.map((w) => trap(w.value, w.why, w.step))),
    explanation: steps.join(" → "),
  };
}

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | false)[], steps: string[]): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation: steps.join(" → ") };
}

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${fmtNum(n)})` : fmtNum(n));
/** "a − b", leaving out a subtracted zero. */
const minus = (a: number, b: number) => (b === 0 ? fmtNum(a) : `${fmtNum(a)} − ${par(b)}`);
/** "(a − b) ÷ (c − d)" with no subtracted zeros. */
const ratio = (y2: number, y1: number, x2: number, x1: number) => {
  const top = y1 === 0 ? fmtNum(y2) : `(${minus(y2, y1)})`;
  const bottom = x1 === 0 ? fmtNum(x2) : `(${minus(x2, x1)})`;
  return `${top} ÷ ${bottom}`;
};
const name = () => pick(PROBLEM_NAMES);
const plural = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"}`;
/** A trap value a student could type: at most two decimal places. */
const nice = (v: number) => Number.isFinite(v) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
/** "change: a − b = d", or "from 0 to a is a" when b is 0 (never "− 0"). */
const change = (a: number, b: number) => (b === 0 ? `from 0 to ${fmtNum(a)} is ${fmtNum(a)}` : `${minus(a, b)} = ${fmtNum(a - b)}`);
const list = (ns: number[]) => ns.map(fmtNum).join(", ");

/** y = (p/q)x + b as a student writes it: "y = 3x + 4", "y = (1/2)x − 3", "y = -x + 5". */
function eqText(p: number, q: number, b: number, y = "y", x = "x"): string {
  if (p % q === 0) return `${y} = ${lin(p / q, b, x)}`;
  const tail = b === 0 ? "" : b > 0 ? ` + ${b}` : ` − ${-b}`;
  return `${y} = (${frac(p, q)})${x}${tail}`;
}

/** A rate written after an operator: 3 → "3", -3 → "(-3)", 1/2 → "1/2", -1/2 → "(-1/2)". */
const rateText = (p: number, q: number) => {
  const t = p % q === 0 ? fmtNum(p / q) : frac(p, q);
  return p / q < 0 ? `(${t})` : t;
};
/** A rate written as a result: 3, -3, 1/2, -1/2. */
const rateShow = (p: number, q: number) => (p % q === 0 ? fmtNum(p / q) : frac(p, q));

/* ── Proportional relationships ─────────────────────────────────────────── */

const UNIT_RATE: { make: (n: string, a: number, b: number) => string; top: string; each: string; k: [number, number]; count: [number, number] }[] = [
  { make: (n, a, b) => `${n} pays $${a} for ${b} notebooks, and every notebook costs the same. How many dollars does one notebook cost?`, top: "dollars", each: "notebook", k: [2, 7], count: [3, 9] },
  { make: (_n, a, b) => `A printer prints ${a} pages in ${b} minutes at a steady speed. How many pages does it print per minute?`, top: "pages", each: "minute", k: [12, 40], count: [2, 6] },
  { make: (n, a, b) => `${n} reads ${a} pages in ${b} days, the same number each day. How many pages does ${n} read per day?`, top: "pages", each: "day", k: [8, 30], count: [3, 7] },
  { make: (_n, a, b) => `A faucet fills ${a} liters in ${b} minutes at a constant rate. How many liters does it fill per minute?`, top: "liters", each: "minute", k: [3, 12], count: [2, 9] },
  { make: (n, a, b) => `${n} earns $${a} for ${b} hours of babysitting, with the same pay each hour. How many dollars does ${n} earn per hour?`, top: "dollars", each: "hour", k: [9, 18], count: [2, 6] },
  { make: (_n, a, b) => `A cyclist rides ${a} miles in ${b} hours at a constant speed. How many miles does the cyclist ride per hour?`, top: "miles", each: "hour", k: [8, 16], count: [2, 5] },
  { make: (n, a, b) => `${n} types ${a} words in ${b} minutes at a steady pace. How many words does ${n} type per minute?`, top: "words", each: "minute", k: [25, 60], count: [2, 5] },
];

const EQ_STORY: { make: (n: string, a: number, b: number) => string; y: string; x: string; top: string; each: string; eachs: string; k: [number, number]; count: [number, number] }[] = [
  { make: (_n, a, b) => `A car drives at a constant speed and covers ${a} miles in ${b} hours. Which equation gives d, the distance in miles, after t hours?`, y: "d", x: "t", top: "miles", each: "hour", eachs: "hours", k: [40, 65], count: [2, 5] },
  { make: (_n, a, b) => `A recipe uses ${a} cups of flour for ${b} batches of muffins. Which equation gives f, the cups of flour, for b batches?`, y: "f", x: "b", top: "cups", each: "batch", eachs: "batches", k: [2, 5], count: [2, 6] },
  { make: (n, a, b) => `${n} earns $${a} for ${b} hours of work, with the same pay each hour. Which equation gives p, the pay in dollars, for h hours?`, y: "p", x: "h", top: "dollars", each: "hour", eachs: "hours", k: [9, 20], count: [2, 6] },
  { make: (_n, a, b) => `A machine fills ${a} bottles in ${b} minutes at a steady rate. Which equation gives n, the bottles filled, after m minutes?`, y: "n", x: "m", top: "bottles", each: "minute", eachs: "minutes", k: [6, 25], count: [2, 6] },
  { make: (_n, a, b) => `A hose sprays ${a} liters of water in ${b} minutes at a constant rate. Which equation gives w, the liters of water, after t minutes?`, y: "w", x: "t", top: "liters", each: "minute", eachs: "minutes", k: [4, 15], count: [2, 8] },
];

const COMPARE: { thing: string; verb: string; base: string; unit: string; time: string; per: string; k: [number, number] }[] = [
  { thing: "Printer", verb: "prints", base: "print", unit: "pages", time: "minutes", per: "minute", k: [8, 30] },
  { thing: "Pump", verb: "moves", base: "move", unit: "liters", time: "minutes", per: "minute", k: [5, 25] },
  { thing: "Car", verb: "travels", base: "travel", unit: "miles", time: "hours", per: "hour", k: [35, 65] },
  { thing: "Runner", verb: "runs", base: "run", unit: "laps", time: "hours", per: "hour", k: [6, 16] },
];

/** A steady rate shown in a table: the labels, the question in plain words, and the unit rate range. */
const TABLE_K: { intro: string; xl: string; yl: string; q: string; k: [number, number]; dec: boolean; step: number }[] = [
  { intro: "A smoothie stand sells smoothies at one price.", xl: "Smoothies sold", yl: "Money taken in ($)", q: "How many dollars does one smoothie cost?", k: [2, 7], dec: true, step: 1 },
  { intro: "A car drives at a steady speed.", xl: "Hours driven", yl: "Miles driven", q: "How many miles does the car drive in one hour?", k: [30, 65], dec: false, step: 1 },
  { intro: "A faucet fills a bucket at a steady rate.", xl: "Minutes", yl: "Water (liters)", q: "How many liters flow out in one minute?", k: [2, 9], dec: true, step: 1 },
  { intro: "A bakery puts the same number of cookies in every box.", xl: "Boxes", yl: "Cookies", q: "How many cookies are in one box?", k: [6, 12], dec: false, step: 1 },
  { intro: "A tutor charges the same amount for every hour.", xl: "Hours", yl: "Cost ($)", q: "How many dollars is one hour of tutoring?", k: [10, 25], dec: true, step: 2 },
  { intro: "A printer prints at a steady speed.", xl: "Minutes", yl: "Pages printed", q: "How many pages does it print in one minute?", k: [8, 30], dec: false, step: 1 },
];

/** A proportional rule for the "which table" card: the scene and what each pair holds. */
const WHICH_TABLE: { scene: string; pair: string }[] = [
  { scene: "A shop charges one price for every foot of ribbon.", pair: "(feet, cost in $)" },
  { scene: "A car drives at one steady speed.", pair: "(hours, miles)" },
  { scene: "A bakery puts the same number of muffins in every tray.", pair: "(trays, muffins)" },
  { scene: "A worker is paid the same amount for every hour.", pair: "(hours, pay in $)" },
  { scene: "A pump moves the same amount of water every minute.", pair: "(minutes, liters)" },
];

/** A proportional graph: what x and y are, and the one-unit question. */
const GRAPH_K: { shows: string; q: string; k: [number, number]; dec: boolean }[] = [
  { shows: "The graph shows the cost in dollars (y) of x pounds of apples.", q: "How many dollars does 1 pound cost?", k: [2, 9], dec: true },
  { shows: "The graph shows the distance in miles (y) a cyclist rides in x hours.", q: "How many miles does the cyclist ride in 1 hour?", k: [8, 16], dec: true },
  { shows: "The graph shows the liters of water (y) a hose sprays in x minutes.", q: "How many liters does it spray in 1 minute?", k: [3, 12], dec: true },
  { shows: "The graph shows the pay in dollars (y) for x hours of work.", q: "How many dollars is 1 hour of work worth?", k: [9, 20], dec: true },
];

/** A missing value in a steady rate: totals for a first count, and a question for a second count. */
const MISSING: { make: (n: string, x1: number, y1: number, x2: number) => string; k: [number, number]; x: [number, number]; each: string; top: string; dollars: boolean }[] = [
  { make: (n, x1, y1, x2) => `${n} buys ${x1} tickets for $${y1}. Every ticket costs the same. How many dollars do ${x2} tickets cost?`, k: [3, 12], x: [2, 8], each: "ticket", top: "dollars", dollars: true },
  { make: (n, x1, y1, x2) => `${n} buys ${x1} pens for $${y1}. Every pen costs the same. How many dollars do ${x2} pens cost?`, k: [2, 5], x: [3, 10], each: "pen", top: "dollars", dollars: true },
  { make: (_n, x1, y1, x2) => `A hose fills ${y1} liters in ${x1} minutes at a steady rate. How many liters does it fill in ${x2} minutes?`, k: [4, 15], x: [2, 8], each: "minute", top: "liters", dollars: false },
  { make: (_n, x1, y1, x2) => `A cyclist rides ${y1} miles in ${x1} hours at a steady speed. How many miles does the cyclist ride in ${x2} hours?`, k: [8, 16], x: [2, 6], each: "hour", top: "miles", dollars: false },
  { make: (_n, x1, y1, x2) => `A recipe uses ${y1} cups of flour for ${x1} batches of muffins. How many cups of flour do ${x2} batches need?`, k: [2, 5], x: [2, 6], each: "batch", top: "cups", dollars: false },
];

const ITEMS = ["tickets", "muffins", "pens", "plants", "posters"] as const;

const REVERSE: { make: (n: string, k: number, y: number) => string; x: string; top: string }[] = [
  { make: (n, k, y) => `${n} earns money at a steady rate described by y = ${k}x, where y is the dollars earned after x hours. How many hours does ${n} need to work to earn $${y}?`, x: "hours", top: "dollars" },
  { make: (_n, k, y) => `A plant grows following y = ${k}x, where y is its height in centimeters after x weeks. After how many weeks is the plant ${y} centimeters tall?`, x: "weeks", top: "centimeters" },
  { make: (_n, k, y) => `A pump fills a pool following y = ${k}x, where y is the liters pumped after x minutes. How many minutes does it take to pump ${y} liters?`, x: "minutes", top: "liters" },
  { make: (n, k, y) => `${n} walks at a steady pace described by y = ${k}x, where y is the blocks walked after x minutes. How many minutes does it take ${n} to walk ${y} blocks?`, x: "minutes", top: "blocks" },
];

/** Three increasing x values for a table. */
function xs3(start: [number, number], step: number): number[] {
  const x1 = randInt(start[0], start[1]) * step;
  const x2 = x1 + randInt(1, 3) * step;
  const x3 = x2 + randInt(1, 3) * step;
  return [x1, x2, x3];
}

const pairs = (x: number[], y: number[]) => x.map((v, i) => `(${fmtNum(v)}, ${fmtNum(y[i])})`).join(", ");

/* ── Rate of change and starting value ──────────────────────────────────── */

const CHANGE: {
  sign: 1 | -1;
  make: (n: string, y1: number, x1: number, y2: number, x2: number) => string;
  rateQ: string;
  startQ: (n: string) => string;
  yUnit: string;
  xUnit: string;
  m: [number, number];
  b: [number, number];
  step?: number;
}[] = [
  { sign: 1, make: (_n, y1, x1, y2, x2) => `A plant grows at a constant rate. It is ${y1} centimeters tall after ${plural(x1, "week")} and ${y2} centimeters tall after ${plural(x2, "week")}.`, rateQ: "How many centimeters does it grow each week? (That is the rate of change.)", startQ: () => "How tall was the plant, in centimeters, at the start? (That is the initial value.)", yUnit: "centimeters", xUnit: "week", m: [1, 5], b: [2, 15] },
  { sign: -1, make: (_n, y1, x1, y2, x2) => `A candle burns down steadily. It is ${y1} centimeters tall after ${plural(x1, "hour")} and ${y2} centimeters tall after ${plural(x2, "hour")}.`, rateQ: "How much does its height change each hour, in centimeters? A drop is negative. (That is the rate of change.)", startQ: () => "How tall was the candle, in centimeters, when it was lit? (That is the initial value.)", yUnit: "centimeters", xUnit: "hour", m: [1, 3], b: [24, 36] },
  { sign: 1, make: (n, y1, x1, y2, x2) => `${n}'s savings grow at a steady rate. ${n} has $${y1} after ${plural(x1, "week")} and $${y2} after ${plural(x2, "week")}.`, rateQ: "How many dollars does the savings grow each week? (That is the rate of change.)", startQ: (n) => `How many dollars did ${n} have at the start? (That is the initial value.)`, yUnit: "dollars", xUnit: "week", m: [1, 5], b: [2, 12], step: 5 },
  { sign: -1, make: (_n, y1, x1, y2, x2) => `A tank drains at a constant rate. It holds ${y1} liters after ${plural(x1, "minute")} and ${y2} liters after ${plural(x2, "minute")}.`, rateQ: "How much does the water change each minute, in liters? A drop is negative. (That is the rate of change.)", startQ: () => "How many liters did the tank hold at the start? (That is the initial value.)", yUnit: "liters", xUnit: "minute", m: [1, 4], b: [20, 30], step: 5 },
  { sign: -1, make: (_n, y1, x1, y2, x2) => `A phone battery runs down at a steady rate. It is at ${y1} percent after ${plural(x1, "hour")} and ${y2} percent after ${plural(x2, "hour")}.`, rateQ: "How much does the level change each hour, in percent? A drop is negative. (That is the rate of change.)", startQ: () => "What was the battery level, in percent, at the start? (That is the initial value.)", yUnit: "percent", xUnit: "hour", m: [4, 9], b: [80, 100] },
  { sign: 1, make: (_n, y1, x1, y2, x2) => `A taxi fare grows at a steady rate as the ride goes on. It is $${y1} after ${plural(x1, "mile")} and $${y2} after ${plural(x2, "mile")}.`, rateQ: "How many dollars does the fare grow each mile? (That is the rate of change.)", startQ: () => "What was the fare, in dollars, at the start of the ride? (That is the initial value.)", yUnit: "dollars", xUnit: "mile", m: [2, 3], b: [3, 6] },
];

/** A story with two readings: the signed rate m, starting value b, and readings at x1 < x2. */
function changeStory() {
  const c = pick(CHANGE);
  const s = c.step ?? 1;
  const m = c.sign * randInt(c.m[0], c.m[1]) * s;
  const b = randInt(c.b[0], c.b[1]) * s;
  // Keep both readings above zero.
  let x1 = randInt(1, 4);
  let x2 = x1 + randInt(1, 4);
  while (b + m * x2 <= 0 && x2 > x1 + 1) x2 -= 1;
  while (b + m * x2 <= 0 && x1 > 1) {
    x1 -= 1;
    x2 -= 1;
  }
  const y1 = b + m * x1;
  const y2 = b + m * x2;
  return { c, m, b, x1, x2, y1, y2, n: name() };
}

/** A steady linear change shown in a table, for rate of change and for writing the equation. */
const TABLE_LIN: { intro: string; xl: string; yl: string; yv: string; xv: string; eqQ: string; rateQ: string; startQ: string; sign: 1 | -1; m: [number, number]; b: [number, number] }[] = [
  { intro: "A plant grows at a steady rate.", xl: "Weeks", yl: "Height (cm)", yv: "h", xv: "w", eqQ: "h, the plant's height in centimeters, after w weeks", rateQ: "How many centimeters does it grow each week?", startQ: "How tall was the plant at week 0, before it grew?", sign: 1, m: [1, 5], b: [2, 15] },
  { intro: "A candle burns down at a steady rate.", xl: "Hours", yl: "Height (cm)", yv: "h", xv: "t", eqQ: "h, the candle's height in centimeters, after t hours", rateQ: "How much does its height change each hour, in centimeters? A drop is negative.", startQ: "How tall was the candle at hour 0, when it was lit?", sign: -1, m: [1, 3], b: [24, 36] },
  { intro: "A savings jar fills at a steady rate.", xl: "Weeks", yl: "Savings ($)", yv: "s", xv: "w", eqQ: "s, the dollars in the jar, after w weeks", rateQ: "How many dollars go into the jar each week?", startQ: "How many dollars were in the jar at week 0?", sign: 1, m: [2, 10], b: [10, 40] },
  { intro: "A tank drains at a steady rate.", xl: "Minutes", yl: "Water (liters)", yv: "v", xv: "t", eqQ: "v, the liters left in the tank, after t minutes", rateQ: "How much does the water change each minute, in liters? A drop is negative.", startQ: "How many liters were in the tank at minute 0?", sign: -1, m: [5, 20], b: [100, 200] },
  { intro: "A phone battery runs down at a steady rate.", xl: "Hours", yl: "Battery (%)", yv: "p", xv: "t", eqQ: "p, the battery percent, after t hours", rateQ: "How much does the battery level change each hour, in percent? A drop is negative.", startQ: "What was the battery level, in percent, at hour 0?", sign: -1, m: [4, 9], b: [80, 100] },
];

/** A table from one TABLE_LIN context: the rows start at x0 and step by dx, and every y stays above zero. */
function linTable(c: (typeof TABLE_LIN)[number], x0Min: number, x0Max: number) {
  for (;;) {
    const m = c.sign * randInt(c.m[0], c.m[1]);
    const b = randInt(c.b[0], c.b[1]);
    const dx = randInt(1, 2);
    const x0 = randInt(x0Min, x0Max);
    const x = [0, 1, 2, 3].map((j) => x0 + j * dx);
    const y = x.map((v) => m * v + b);
    if (y.every((v) => v > 0)) {
      const table = promptTable([
        { label: c.xl, cells: x },
        { label: c.yl, cells: y },
      ]);
      return { m, b, dx, x0, x, y, table };
    }
  }
}

/** Two readings that may be below zero: a diver, an overnight chill, a morning warm-up. */
const NEG: { lead: string; noun: string; unit: string; xUnit: string; ask: string; m: [number, number]; b: [number, number] }[] = [
  { lead: "A diver swims down at a steady rate.", noun: "Her elevation", unit: "meters", xUnit: "minute", ask: "By how much does her elevation change each minute? A drop is negative.", m: [-8, -3], b: [0, 4] },
  { lead: "The temperature drops at a steady rate overnight.", noun: "It", unit: "degrees", xUnit: "hour", ask: "By how much does the temperature change each hour? A drop is negative.", m: [-8, -3], b: [10, 25] },
  { lead: "The temperature rises at a steady rate in the morning.", noun: "It", unit: "degrees", xUnit: "hour", ask: "By how much does the temperature change each hour?", m: [2, 6], b: [-15, -5] },
];

/** For each CHANGE context, in the same order: the equation question, and a question about a later time. */
const EQ_INFO: { y: string; x: string; eqQ: string; at: (x: number) => string; xs: string }[] = [
  { y: "h", x: "w", eqQ: "h, the plant's height in centimeters, after w weeks", at: (x) => `How tall is the plant, in centimeters, after ${x} weeks?`, xs: "week" },
  { y: "h", x: "t", eqQ: "h, the candle's height in centimeters, after t hours", at: (x) => `How tall is the candle, in centimeters, after ${x} hours?`, xs: "hour" },
  { y: "s", x: "w", eqQ: "s, the dollars saved, after w weeks", at: (x) => `How many dollars are saved after ${x} weeks?`, xs: "week" },
  { y: "v", x: "t", eqQ: "v, the liters in the tank, after t minutes", at: (x) => `How many liters are in the tank after ${x} minutes?`, xs: "minute" },
  { y: "p", x: "t", eqQ: "p, the battery percent, after t hours", at: (x) => `What is the battery level, in percent, after ${x} hours?`, xs: "hour" },
  { y: "f", x: "d", eqQ: "f, the fare in dollars, for a ride of d miles", at: (x) => `What is the fare, in dollars, for a ride of ${x} miles?`, xs: "mile" },
];

/** A start-and-rate story told as one number to find, b: the sentence about the rate, the equation scene, and the unit asked for. */
const FIND_START: { rate: (m: number) => string; after: (x: number, y: number) => string; eq: string; y: string; x: string; ask: string; sign: 1 | -1; m: [number, number]; b: [number, number]; x1: [number, number] }[] = [
  { rate: (m) => `A plant grows ${m} centimeters every week.`, after: (x, y) => `After ${x} weeks, it is ${y} centimeters tall.`, eq: "its height is h = MW + b, where b is its height at the start.", y: "h", x: "w", ask: "What is b, in centimeters?", sign: 1, m: [2, 5], b: [3, 15], x1: [2, 6] },
  { rate: (m) => `A candle burns down ${m} centimeters every hour.`, after: (x, y) => `After ${x} hours, it is ${y} centimeters tall.`, eq: "its height is h = MT + b, where b is its height when lit.", y: "h", x: "t", ask: "What is b, in centimeters?", sign: -1, m: [2, 3], b: [24, 36], x1: [2, 6] },
  { rate: (m) => `A taxi charges ${m} dollars for every mile, plus a flat starting fee.`, after: (x, y) => `After ${x} miles, the fare is ${y} dollars.`, eq: "the fare is f = MD + b, where b is the starting fee.", y: "f", x: "d", ask: "What is b, in dollars?", sign: 1, m: [2, 4], b: [3, 6], x1: [2, 8] },
  { rate: (m) => `A savings jar gets ${m} dollars added every week.`, after: (x, y) => `After ${x} weeks, it holds ${y} dollars.`, eq: "the money is s = MW + b, where b is the amount at the start.", y: "s", x: "w", ask: "What is b, in dollars?", sign: 1, m: [5, 15], b: [10, 60], x1: [2, 6] },
  { rate: (m) => `A tank drains ${m} liters every minute.`, after: (x, y) => `After ${x} minutes, it holds ${y} liters.`, eq: "the water is v = MT + b, where b is the amount at the start.", y: "v", x: "t", ask: "What is b, in liters?", sign: -1, m: [5, 12], b: [120, 300], x1: [2, 8] },
];

const MEANING: { lead: string; y: string; x: string; where: string; subj: string; money: boolean; unit: string; per: string; startPhrase: string; sign: 1 | -1; m: [number, number]; b: [number, number] }[] = [
  { lead: "A phone plan costs", y: "C", x: "n", where: "C is the total cost in dollars after n months", subj: "The cost", money: true, unit: "", per: "month", startPhrase: "before any months", sign: 1, m: [10, 40], b: [20, 60] },
  { lead: "A candle's height is", y: "h", x: "t", where: "h is the height in centimeters t hours after it is lit", subj: "The candle's height", money: false, unit: "centimeters", per: "hour", startPhrase: "before it burns", sign: -1, m: [2, 4], b: [18, 30] },
  { lead: "The money in a savings jar is", y: "s", x: "w", where: "s is the dollars in the jar after w weeks", subj: "The money in the jar", money: true, unit: "", per: "week", startPhrase: "before any weeks", sign: 1, m: [5, 20], b: [25, 80] },
  { lead: "The water in a tank is", y: "W", x: "t", where: "W is the liters left t minutes after it starts draining", subj: "The water in the tank", money: false, unit: "liters", per: "minute", startPhrase: "before it drains", sign: -1, m: [5, 25], b: [150, 300] },
  { lead: "A plant's height is", y: "h", x: "d", where: "h is the height in centimeters d days after it is planted", subj: "The plant's height", money: false, unit: "centimeters", per: "day", startPhrase: "on the day it is planted", sign: 1, m: [2, 6], b: [3, 15] },
  { lead: "A taxi fare is", y: "F", x: "d", where: "F is the fare in dollars for a ride of d miles", subj: "The fare", money: true, unit: "", per: "mile", startPhrase: "before the ride goes any distance", sign: 1, m: [2, 4], b: [5, 9] },
];

const amount = (money: boolean, unit: string, v: number) => (money ? `$${fmtNum(v)}` : `${fmtNum(v)} ${unit}`);

/* ── Linear equations from stories ──────────────────────────────────────── */

const START_RATE: {
  down: boolean;
  make: (n: string, b: number, m: number) => string;
  y: string;
  x: string;
  one: string;
  eqQ: (n: string) => string;
  fwdQ: (x: number) => string;
  revQ: (n: string, y: number) => string;
  xUnit: string;
  b: [number, number];
  m: [number, number];
}[] = [
  { down: false, make: (_n, b, m) => `A taxi ride costs $${b} to start, plus $${m} for each mile.`, y: "c", x: "d", one: "mile", eqQ: () => "Which equation gives c, the cost in dollars, for a ride of d miles?", fwdQ: (x) => `What is the cost, in dollars, of a ${x}-mile ride?`, revQ: (_n, y) => `A ride costs $${y}. How many miles long is it?`, xUnit: "miles", b: [3, 6], m: [2, 4] },
  { down: false, make: (_n, b, m) => `A gym charges a $${b} sign-up fee plus $${m} for each month.`, y: "c", x: "n", one: "month", eqQ: () => "Which equation gives c, the total cost in dollars, after n months?", fwdQ: (x) => `What is the total cost, in dollars, after ${x} months?`, revQ: (_n, y) => `The total cost comes to $${y}. How many months is that?`, xUnit: "months", b: [20, 50], m: [15, 30] },
  { down: false, make: (n, b, m) => `${n} has $${b} saved and adds $${m} every week.`, y: "s", x: "w", one: "week", eqQ: (n) => `Which equation gives s, the dollars ${n} has saved, after w weeks?`, fwdQ: (x) => `What is the amount saved, in dollars, after ${x} weeks?`, revQ: (n, y) => `How many weeks until ${n} has $${y} saved?`, xUnit: "weeks", b: [10, 60], m: [5, 15] },
  { down: true, make: (_n, b, m) => `A candle is ${b} centimeters tall and burns down ${m} centimeters every hour.`, y: "h", x: "t", one: "hour", eqQ: () => "Which equation gives h, the candle's height in centimeters, after t hours?", fwdQ: (x) => `What is its height, in centimeters, after ${x} hours?`, revQ: (_n, y) => `How many hours until it is ${y} centimeters tall?`, xUnit: "hours", b: [20, 36], m: [2, 3] },
  { down: true, make: (_n, b, m) => `A tank holds ${b} liters of water and drains ${m} liters every minute.`, y: "w", x: "t", one: "minute", eqQ: () => "Which equation gives w, the liters left, after t minutes?", fwdQ: (x) => `What is the amount of water left, in liters, after ${x} minutes?`, revQ: (_n, y) => `How many minutes until ${y} liters are left?`, xUnit: "minutes", b: [120, 300], m: [5, 12] },
  { down: false, make: (_n, b, m) => `A plant is ${b} centimeters tall and grows ${m} centimeters every week.`, y: "h", x: "w", one: "week", eqQ: () => "Which equation gives h, the plant's height in centimeters, after w weeks?", fwdQ: (x) => `What is its height, in centimeters, after ${x} weeks?`, revQ: (_n, y) => `How many weeks until it is ${y} centimeters tall?`, xUnit: "weeks", b: [3, 15], m: [2, 5] },
];

/** A slope p/q: mostly whole, sometimes a half or a third. */
function slopePQ(): [number, number] {
  const q = pick([1, 1, 1, 2, 3]);
  let p = q === 1 ? randInt(1, 6) : pick(q === 2 ? [1, 3, 5] : [1, 2, 4]);
  if (randInt(0, 3) === 0) p = -p;
  return [p, q];
}

const nzInt = (lo: number, hi: number) => {
  let v = randInt(lo, hi);
  while (v === 0) v = randInt(lo, hi);
  return v;
};

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-proportional": (seeds) =>
    fillToCount("pa-proportional", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 0) {
        // Unit rate from a story.
        const c = pick(UNIT_RATE);
        const k = randInt(c.k[0], c.k[1]);
        const b = randInt(c.count[0], c.count[1]);
        const a = k * b;
        return numCard(
          c.make(name(), a, b),
          `Every ${c.each} gets the same amount, so share the ${a} ${c.top} equally: divide by ${b}.`,
          k,
          [
            nice(b / a) && trap(b / a, `That divides the wrong way, giving ${c.each}s per ${c.top.replace(/s$/, "")}. Put the ${c.top} on top.`, 1),
            trap(a * b, "Multiplying makes the number bigger. Sharing a total equally means dividing.", 1),
            trap(a - b, "Subtracting does not share the total out. Divide the total by the count.", 1),
          ],
          [`each ${c.each} gets the same amount, so the relationship is proportional`, `unit rate = ${a} ÷ ${b}`, `${a} ÷ ${b} = ${k} ${c.top} per ${c.each}`]
        );
      }
      if (kind === 1) {
        // The constant of proportionality from a table.
        const c = pick(TABLE_K);
        const half = c.dec && randInt(0, 3) === 0;
        const k = half ? randInt(c.k[0], c.k[1]) + 0.5 : randInt(c.k[0], c.k[1]);
        const x = xs3([1, 4], c.step);
        const y = x.map((v) => k * v);
        const table = promptTable([
          { label: c.xl, cells: x },
          { label: c.yl, cells: y.map(fmtNum) },
        ]);
        return numCard(
          `${c.intro} ${table} ${c.q} (That number is the constant of proportionality.)${half ? " Use a decimal." : ""}`,
          "Divide the second row by the first row. The answer is the same in every column.",
          k,
          [
            nice(x[0] / y[0]) && trap(x[0] / y[0], "That divides the wrong way. Put the second row on top: amount ÷ count.", 0),
            trap(y[0] - x[0], "Subtracting does not give the amount for one. Divide the amount by the count.", 0),
            trap(y[1] - y[0], "That is how much the amount grows between two columns. Divide an amount by its count instead.", 0),
          ],
          [`one column: ${fmtNum(y[0])} ÷ ${x[0]} = ${fmtNum(k)}`, `check another column: ${fmtNum(y[2])} ÷ ${x[2]} = ${fmtNum(k)}`, `the constant of proportionality is ${fmtNum(k)}`]
        );
      }
      if (kind === 2) {
        // Which table is proportional?
        const k = randInt(2, 7);
        const c = randInt(1, 6);
        const x = xs3([1, 3], 1);
        const right = pairs(x, x.map((v) => k * v));
        const added = pairs(x, x.map((v) => v + c + k));
        const shifted = pairs(x, x.map((v) => k * v + c));
        const broken = pairs(x, [k * x[0], k * x[1], k * x[2] + randInt(1, 3)]);
        const w = pick(WHICH_TABLE);
        return mcCard(
          `${w.scene} Each choice lists ${w.pair} pairs. Which one fits that rule?`,
          "Divide the second number by the first in every pair. The right choice gives the same answer every time.",
          right,
          [
            { value: added, why: "Here the second number is the first plus the same amount each time. That is not a steady rate, so check second ÷ first in each pair.", step: 2 },
            { value: shifted, why: "It goes up by the same amount each step, but it does not start at 0. Check second ÷ first in each pair.", step: 2 },
            { value: broken, why: "The first two pairs share a ratio, but the last pair does not. Every pair has to match.", step: 1 },
          ],
          ["a steady rate means the second number ÷ the first is the same in every pair", `${right}: every pair gives ${k}`, "in each other choice the ratio changes from pair to pair"]
        );
      }
      if (kind === 3) {
        // The equation y = kx from a story.
        const c = pick(EQ_STORY);
        const k = randInt(c.k[0], c.k[1]);
        const b = randInt(c.count[0], c.count[1]);
        const a = k * b;
        const answer = `${c.y} = ${k}${c.x}`;
        return mcCard(
          c.make(name(), a, b),
          `Find the amount for one ${c.each} first: ${a} ÷ ${b}. That unit rate is the number in front of ${c.x}.`,
          answer,
          [
            { value: `${c.y} = ${a}${c.x}`, why: `${a} is the total for ${b} ${c.eachs}, not for one. Divide to get the unit rate.`, step: 0 },
            { value: `${c.x} = ${k}${c.y}`, why: `The equation should start with ${c.y} =, since ${c.y} is the amount that depends on ${c.x}.`, step: 1 },
            { value: `${c.y} = ${c.x} + ${k}`, why: "A proportional relationship multiplies by the unit rate. It does not add it.", step: 1 },
            { value: `${c.y} = ${b}${c.x}`, why: `${b} is the count from the story, not the amount for one. Divide the total by it.`, step: 0 },
          ],
          [`unit rate: ${a} ÷ ${b} = ${k} ${c.top} per ${c.each}`, `${c.y} is the unit rate times ${c.x}`, answer]
        );
      }
      if (kind === 4) {
        // Compare two rates.
        const c = pick(COMPARE);
        const k1 = randInt(c.k[0], c.k[1]);
        let k2 = randInt(c.k[0], c.k[1]);
        while (k2 === k1) k2 = randInt(c.k[0], c.k[1]);
        const b2 = randInt(2, 6);
        const a2 = k2 * b2;
        const diff = Math.abs(k1 - k2);
        const fast = k1 > k2 ? "A" : "B";
        const lastStep = `${c.thing} ${fast} is faster: ${Math.max(k1, k2)} − ${Math.min(k1, k2)} = ${diff}`;
        const question = `How many more ${c.unit} per ${c.per} does the faster ${c.thing.toLowerCase()} ${c.base}?`;
        if (randInt(0, 1) === 0) {
          // Both as stories.
          let b1 = randInt(2, 6);
          while (b1 === b2) b1 = randInt(2, 6);
          const a1 = k1 * b1;
          return numCard(
            `${c.thing} A ${c.verb} ${a1} ${c.unit} in ${b1} ${c.time}. ${c.thing} B ${c.verb} ${a2} ${c.unit} in ${b2} ${c.time}. Both work at a steady rate. ${question}`,
            `Find each unit rate first: divide ${c.unit} by ${c.time}. Then subtract the smaller rate from the larger one.`,
            diff,
            [
              trap(Math.abs(a1 - a2), `The totals cover different times, so they cannot be compared directly. Find the ${c.unit} per ${c.per} first.`, 0),
              trap(Math.max(k1, k2), `That is the faster rate itself. The question asks how many more per ${c.per}.`, 2),
              trap(k1 + k2, "Adding the rates gives how much they do together. The question asks for the difference.", 2),
            ],
            [`${c.thing} A: ${a1} ÷ ${b1} = ${k1} ${c.unit} per ${c.per}`, `${c.thing} B: ${a2} ÷ ${b2} = ${k2} ${c.unit} per ${c.per}`, lastStep]
          );
        }
        return numCard(
          `${c.thing} A ${c.verb} at a rate shown by y = ${k1}x, where y is the ${c.unit} after x ${c.time}. ${c.thing} B ${c.verb} ${a2} ${c.unit} in ${b2} ${c.time}. ${question}`,
          `In y = ${k1}x, the ${k1} is ${c.thing} A's rate per ${c.per}. Divide to get ${c.thing} B's rate, then subtract.`,
          diff,
          [
            trap(Math.abs(k1 - a2), `${c.thing} B's ${a2} ${c.unit} took ${b2} ${c.time}. Divide by ${b2} to get its rate per ${c.per}.`, 1),
            trap(Math.max(k1, k2), `That is the faster rate itself. The question asks how many more per ${c.per}.`, 2),
            trap(k1 + k2, "Adding the rates gives how much they do together. The question asks for the difference.", 2),
          ],
          [`${c.thing} A: the number in front of x is the rate, ${k1} ${c.unit} per ${c.per}`, `${c.thing} B: ${a2} ÷ ${b2} = ${k2} ${c.unit} per ${c.per}`, lastStep]
        );
      }
      if (kind === 5) {
        // A missing value in a proportional relationship.
        const c = pick(MISSING);
        const k = randInt(c.k[0], c.k[1]);
        const x1 = randInt(c.x[0], c.x[1]);
        let x2 = randInt(c.x[0] + 1, c.x[1] + 6);
        while (x2 === x1) x2 = randInt(c.x[0] + 1, c.x[1] + 6);
        const y1 = k * x1;
        const answer = k * x2;
        return numCard(
          c.make(name(), x1, y1, x2),
          `Find the amount for one ${c.each} first: ${y1} ÷ ${x1}. Then multiply by ${x2}.`,
          answer,
          [
            trap(y1 + (x2 - x1), "Adding the change in count treats each step as worth 1. Each step is worth the amount for one.", 1),
            trap(k, "That is the amount for one. Multiply it by the new count.", 1),
            trap(y1 * x2, `Find the amount for one first. Multiplying ${y1} by ${x2} skips dividing by ${x1}.`, 0),
          ],
          [`amount for one ${c.each}: ${y1} ÷ ${x1} = ${k} ${c.top}`, `${x2} of them: ${x2} × ${k} = ${answer} ${c.top}`]
        );
      }
      if (kind === 6) {
        // Use y = kx backward.
        const c = pick(REVERSE);
        const k = randInt(2, 15);
        const x = randInt(3, 12);
        const y = k * x;
        return numCard(
          c.make(name(), k, y),
          `Put ${y} in for y: ${y} = ${k}x. Then divide both sides by ${k}.`,
          x,
          [
            trap(y * k, `y = ${k}x means y is ${k} times x. To find x, divide y by ${k}.`, 1),
            trap(y - k, "Subtracting does not undo multiplying. Divide by the rate.", 1),
            trap(k, `${k} is the ${c.top} for each one of the ${c.x}. The question asks how many ${c.x}.`, 0),
          ],
          [`put y = ${y} into y = ${k}x: ${y} = ${k}x`, `divide both sides by ${k}: x = ${y} ÷ ${k}`, `x = ${x} ${c.x}`]
        );
      }
      // The unit rate from a point on the graph.
      const g = pick(GRAPH_K);
      const half = g.dec && randInt(0, 2) === 0;
      const k = half ? randInt(g.k[0], g.k[1]) + 0.5 : randInt(g.k[0], g.k[1]);
      const x = half ? 2 * randInt(1, 4) : randInt(2, 6);
      const y = k * x;
      return numCard(
        `${g.shows} The line goes through (0, 0) and (${x}, ${fmtNum(y)}). ${g.q}${half ? " Write it as a decimal." : ""}`,
        "On a line through (0, 0), y ÷ x is the same at every point. Divide y by x to get y for 1 of x.",
        k,
        [
          nice(x / y) && trap(x / y, "That divides the wrong way. Divide y by x.", 0),
          trap(y - x, "The line multiplies x by the rate. Divide y by x instead of subtracting.", 0),
          trap(y, `That is y when x is ${x}. Shrink it down to x = 1.`, 1),
        ],
        [`y for 1 of x is y ÷ x at any point on the line: ${fmtNum(y)} ÷ ${x}`, `${fmtNum(y)} ÷ ${x} = ${fmtNum(k)}, so the line also goes through (1, ${fmtNum(k)})`]
      );
    }),

  "pa-rate-of-change": (seeds) =>
    fillToCount("pa-rate-of-change", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0 || kind === 1) {
        // A table: the rate of change, or the value at x = 0.
        const c = pick(TABLE_LIN);
        const { m, b, dx, x0, x, y, table } = linTable(c, 1, 4);
        const dy = m * dx;
        if (kind === 0) {
          return numCard(
            `${c.intro} ${table} ${c.rateQ} (That is the rate of change.)`,
            "Rate of change = (change in the bottom row) ÷ (change in the top row), between two columns.",
            m,
            [
              dx !== 1 && trap(dy, `That is the change over ${dx} steps of the top row. Divide by ${dx} to get the change for each 1.`, 2),
              trap(-m, c.sign < 0 ? "The amount goes down as the top row goes up, so the change is negative." : "The amount goes up as the top row goes up, so the change is positive.", 0),
              trap(b, "That is the starting value. The rate is how much it changes for each 1 step.", 2),
              trap(y[0], "That is the first number in the bottom row. The rate is how much it changes, not where it is.", 0),
            ],
            [`change in the bottom row: ${change(y[1], y[0])}`, `change in the top row: ${x[1]} − ${x[0]} = ${dx}`, `rate of change = ${dy} ÷ ${dx} = ${m}`]
          );
        }
        return numCard(
          `${c.intro} ${table} ${c.startQ} (That is the initial value.)`,
          `Find the rate of change first. Then step back from ${x0} to 0, taking away the rate once for each step.`,
          b,
          [
            trap(y[0], `The table starts at ${x0}, not at 0. Step back to 0.`, 1),
            trap(m, "That is the rate of change. The initial value is the amount at 0.", 2),
            trap(y[0] + m * x0, "Going back toward 0 undoes the rate, so subtract it, do not add it.", 2),
          ],
          [`rate of change: ${dy} ÷ ${dx} = ${m}`, `from ${x0} back to 0 is ${plural(x0, "step")} of 1`, `amount at 0: ${y[0]} − ${par(m)} × ${x0} = ${b}`]
        );
      }
      if (kind === 2 || kind === 3 || kind === 6) {
        const { c, m, b, x1, x2, y1, y2, n } = changeStory();
        const story = c.make(n, y1, x1, y2, x2);
        const dy = y2 - y1;
        const dx = x2 - x1;
        const rateSteps = [`change in ${c.yUnit}: ${y2} − ${y1} = ${dy}`, `change in ${c.xUnit}s: ${x2} − ${x1} = ${dx}`, `rate of change = ${dy} ÷ ${dx} = ${m} ${c.yUnit} per ${c.xUnit}`];
        if (kind === 2) {
          return numCard(
            `${story} ${c.rateQ}`,
            `Rate of change = (change in ${c.yUnit}) ÷ (change in ${c.xUnit}s). If the amount goes down, the rate is negative.`,
            m,
            [
              dx !== 1 && trap(dy, `That is the change over ${dx} ${c.xUnit}s. Divide by ${dx} to get the change per ${c.xUnit}.`, 2),
              trap(-m, c.sign < 0 ? "The amount goes down over time, so the rate of change is negative." : "The amount goes up over time, so the rate of change is positive.", 0),
              trap(b, "That is the starting value. The rate is how much it changes each step.", 2),
              Number.isInteger(y2 / x2) && trap(y2 / x2, "Dividing one reading by its time only works when the start is 0. Use the change between the two readings.", 0),
            ],
            rateSteps
          );
        }
        if (kind === 3) {
          return numCard(
            `${story} ${c.startQ(n)}`,
            `Find the rate of change first. Then work back from the reading after ${plural(x1, c.xUnit)} to 0 ${c.xUnit}s.`,
            b,
            [
              trap(y1, `That is the reading after ${plural(x1, c.xUnit)}, not at the start. Work back to 0.`, 1),
              trap(y1 + m * x1, "Going back to the start undoes the change, so subtract the rate, do not add it.", 2),
              trap(m, "That is the rate of change. The question asks for the starting value.", 2),
            ],
            [`rate of change: ${dy} ÷ ${dx} = ${m} ${c.yUnit} per ${c.xUnit}`, `back from ${plural(x1, c.xUnit)} to 0 is ${plural(x1, "step")}`, `start: ${y1} − ${par(m)} × ${x1} = ${b}`]
          );
        }
        // Both numbers at once.
        return mcCard(
          `${story} Which gives the rate of change (a drop is negative) and the initial value (the amount at the start)?`,
          "Rate = change in the amount ÷ change in time. Then work back to time 0 for the initial value.",
          `rate of change ${m}, initial value ${b}`,
          [
            { value: `rate of change ${-m}, initial value ${b}`, why: c.sign < 0 ? "The amount goes down, so the rate of change is negative." : "The amount goes up, so the rate of change is positive.", step: 0 },
            { value: `rate of change ${m}, initial value ${y1}`, why: `That is the reading after ${plural(x1, c.xUnit)}. The initial value is at 0.`, step: 3 },
            { value: `rate of change ${m}, initial value ${y1 + m * x1}`, why: "Working back to time 0 undoes the change, so subtract the rate.", step: 3 },
            { value: `rate of change ${dy}, initial value ${b}`, why: `${dy} is the change over ${dx} ${c.xUnit}s. Divide by ${dx}.`, step: 2 },
          ],
          [...rateSteps, `initial value: ${y1} − ${par(m)} × ${x1} = ${b}`]
        );
      }
      if (kind === 4) {
        // What a number in the equation means.
        const c = pick(MEANING);
        const m = c.sign * randInt(c.m[0], c.m[1]);
        let b = randInt(c.b[0], c.b[1]);
        while (b === Math.abs(m)) b += 1;
        const askRate = randInt(0, 1) === 0;
        const asked = askRate ? m : b;
        const up = (v: number) => `${c.subj} goes up by ${amount(c.money, c.unit, v)} each ${c.per}.`;
        const down = (v: number) => `${c.subj} goes down by ${amount(c.money, c.unit, v)} each ${c.per}.`;
        const start = (v: number) => `${c.subj} is ${amount(c.money, c.unit, v)} at the start, ${c.startPhrase}.`;
        const rate = m > 0 ? up(m) : down(-m);
        const wrongWay = m > 0 ? down(m) : up(-m);
        const eq = `${c.y} = ${lin(m, b, c.x)}`;
        return mcCard(
          `${c.lead} ${eq}, where ${c.where}. What does the ${fmtNum(asked)} tell you?`,
          `In y = mx + b, m is the change for each 1 of ${c.x}, and b is the value when ${c.x} is 0.`,
          askRate ? rate : start(b),
          askRate
            ? [
                { value: start(Math.abs(m)), why: `The number multiplied by ${c.x} changes the total every ${c.per}. The starting value is the number added on.`, step: 0 },
                { value: wrongWay, why: m > 0 ? "A positive rate means the amount goes up." : "A negative rate means the amount goes down.", step: 1 },
                { value: m > 0 ? up(b) : down(b), why: `${b} is added once, so it is the starting value. The rate is the number times ${c.x}.`, step: 0 },
              ]
            : [
                { value: m > 0 ? up(b) : down(b), why: `${b} is added once, not once per ${c.per}. The rate is the number times ${c.x}.`, step: 2 },
                { value: start(Math.abs(m)), why: `The number times ${c.x} is the rate. The starting value is the number added on.`, step: 0 },
                { value: rate, why: `That describes the number times ${c.x}. The question asks about the number added on.`, step: 1 },
              ],
          [
            `in ${eq}, the number times ${c.x} is the rate of change and the number added on is the starting value`,
            `${fmtNum(m)} is the rate: ${rate.charAt(0).toLowerCase()}${rate.slice(1, -1)}`,
            `${b} is the starting value, the amount when ${c.x} is 0`,
          ]
        );
      }
      // kind 5: rate of change from two readings, some below zero.
      const c = pick(NEG);
      const m = randInt(c.m[0], c.m[1]);
      const b = randInt(c.b[0], c.b[1]);
      const x1 = randInt(1, 3);
      const x2 = x1 + randInt(2, 4);
      const y1 = m * x1 + b;
      const y2 = m * x2 + b;
      const dy = y2 - y1;
      const dx = x2 - x1;
      return numCard(
        `${c.lead} ${c.noun} is ${y1} ${Math.abs(y1) === 1 ? c.unit.replace(/s$/, "") : c.unit} after ${plural(x1, c.xUnit)} and ${y2} ${Math.abs(y2) === 1 ? c.unit.replace(/s$/, "") : c.unit} after ${plural(x2, c.xUnit)}. ${c.ask} (That is the rate of change.)`,
        "Rate of change = (change in the amount) ÷ (change in time). Subtract in the same order on top and bottom.",
        m,
        [
          trap(dy, `That is the change over ${dx} ${c.xUnit}s. Divide by ${dx}.`, 2),
          trap(-m, "Subtract in the same order on top and bottom, and check whether the amount goes up or down.", 0),
          dy !== 0 && dx % dy === 0 && trap(dx / dy, "That is the time change ÷ the amount change. Put the change in the amount on top.", 2),
        ],
        [`change in ${c.unit}: ${change(y2, y1)}`, `change in time: ${change(x2, x1)}`, `rate of change = ${dy} ÷ ${dx} = ${m} ${c.unit} per ${c.xUnit}`]
      );
    }),

  "pa-linear-equations": (seeds) =>
    fillToCount("pa-linear-equations", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0 || kind === 5) {
        const c = pick(START_RATE);
        const b = randInt(c.b[0], c.b[1]);
        const m = randInt(c.m[0], c.m[1]);
        const ms = c.down ? -m : m;
        const n = name();
        const story = c.make(n, b, m);
        const eq = `${c.y} = ${lin(ms, b, c.x)}`;
        if (kind === 0) {
          // Write the equation from the story.
          return mcCard(
            `${story} ${c.eqQ(n)}`,
            `The amount that changes each ${c.one} goes in front of ${c.x}. The one-time starting amount is added on.`,
            eq,
            [
              { value: `${c.y} = ${lin(b, ms, c.x)}`, why: `The starting amount happens once, so it is added on. The change for each ${c.one} multiplies ${c.x}.`, step: 1 },
              { value: `${c.y} = ${coef(ms, c.x)}`, why: "This leaves out the starting amount. It has to be added on.", step: 1 },
              { value: `${c.y} = ${lin(-ms, b, c.x)}`, why: c.down ? "The amount goes down over time, so the rate is negative." : "The amount goes up over time, so the rate is positive.", step: 0 },
              { value: `${c.y} = ${coef(ms + b, c.x)}`, why: "The starting amount is added only once, not every time.", step: 1 },
            ],
            [`rate of change: ${c.down ? "down" : "up"} ${m} each ${c.one}, so m = ${ms}`, `starting value: b = ${b}`, eq]
          );
        }
        // How long the story can run before the amount reaches zero.
        // Down stories stop at 2 or more, so no card asks about "1 centimeters".
        const xMax = c.down ? Math.min(9, Math.floor((b - 2) / m)) : 9;
        const x = randInt(2, xMax);
        const y = ms * x + b;
        if (randInt(0, 1) === 0) {
          // Forward: the value after x steps.
          return numCard(
            `${story} ${c.fwdQ(x)}`,
            `Write ${eq}, then put in ${c.x} = ${x}.`,
            y,
            [
              trap(ms * x, "That leaves out the starting amount. Add it on.", 2),
              trap((ms + b) * x, "The starting amount is added only once, not every time.", 1),
              trap(-ms * x + b, c.down ? "The amount goes down, so subtract the change." : "The amount goes up, so add the change.", 0),
            ],
            [eq, `put in ${c.x} = ${x}: ${c.y} = ${par(ms)} × ${x} + ${b}`, `${c.y} = ${ms * x} + ${b} = ${y}`]
          );
        }
        // Reverse: how many steps to reach a value.
        return numCard(
          `${story} ${c.revQ(n, y)}`,
          `Write ${eq}. Set it equal to ${y}, take away the start, then divide by the rate.`,
          x,
          [
            nice(y / m) && trap(Math.abs(y / m), "Take away the starting amount before dividing by the rate.", 1),
            nice((y + b) / m) && trap(Math.abs((y + b) / m), "Take the starting amount away, do not add it.", 1),
            trap(Math.abs(y - b), `That is the total change. Divide it by the change each ${c.one}.`, 2),
            trap(Math.abs((y - b) * m), "Multiplying does not undo multiplying. Divide by the change each step.", 2),
          ],
          [`${y} = ${lin(ms, b, c.x)}`, `take away the start: ${y} − ${b} = ${y - b}, so ${coef(ms, c.x)} = ${y - b}`, `${c.x} = ${y - b} ÷ ${par(ms)} = ${x} ${c.xUnit}`]
        );
      }
      if (kind === 1) {
        // Equation from a table.
        const c = pick(TABLE_LIN);
        const { m, b, dx, x0, x, y, table } = linTable(c, 0, 3);
        const answer = eqText(m, 1, b, c.yv, c.xv);
        const dy = m * dx;
        return mcCard(
          `${c.intro} ${table} Which equation gives ${c.eqQ}?`,
          "Rate of change = change in the bottom row ÷ change in the top row. Then find the amount at 0, and write it as rate × time + start.",
          answer,
          [
            ...(x0 !== 0 ? [{ value: eqText(m, 1, y[0], c.yv, c.xv), why: `That uses the first number in the bottom row, where the top row is ${x0}. The number added on is the amount at 0.`, step: 1 }] : []),
            ...(dx !== 1 ? [{ value: eqText(dy, 1, b, c.yv, c.xv), why: `That is the change for a jump of ${dx} in the top row. Divide by ${dx}.`, step: 0 }] : []),
            { value: eqText(m, 1, -b, c.yv, c.xv), why: "Check the sign of the starting amount.", step: 1 },
            ...(m !== b ? [{ value: eqText(b, 1, m, c.yv, c.xv), why: "The rate goes in front of the letter and the starting amount is added on, not the other way round.", step: 2 }] : []),
            { value: eqText(-m, 1, b, c.yv, c.xv), why: c.sign < 0 ? "The amount goes down as time goes on, so the rate is negative." : "The amount goes up as time goes on, so the rate is positive.", step: 0 },
          ],
          [
            `rate of change: ${ratio(y[1], y[0], x[1], x[0])} = ${m}`,
            x0 === 0 ? `at 0 the amount is ${b}, so the start is ${b}` : `back to 0: ${y[0]} − ${par(m)} × ${x0} = ${b}, so the start is ${b}`,
            answer,
          ]
        );
      }
      if (kind === 2) {
        // Equation from two readings.
        const { c, m, b, x1, x2, y1, y2, n } = changeStory();
        const info = EQ_INFO[CHANGE.indexOf(c)];
        const dy = y2 - y1;
        const dx = x2 - x1;
        const answer = eqText(m, 1, b, info.y, info.x);
        return mcCard(
          `${c.make(n, y1, x1, y2, x2)} Which equation gives ${info.eqQ}?`,
          "Find the rate of change from the two readings, then work back to the amount at 0.",
          answer,
          [
            { value: eqText(m, 1, y1, info.y, info.x), why: `That uses the reading after ${plural(x1, info.xs)}. The number added on is the amount at 0.`, step: 1 },
            { value: eqText(m, 1, -b, info.y, info.x), why: "Check the sign of the starting amount.", step: 1 },
            ...(dx !== 1 ? [{ value: eqText(dy, 1, b, info.y, info.x), why: `That is the change over ${dx} ${info.xs}s. Divide by ${dx}.`, step: 0 }] : []),
            ...(m !== b ? [{ value: eqText(b, 1, m, info.y, info.x), why: "The rate goes in front of the letter and the starting amount is added on.", step: 2 }] : []),
            { value: eqText(-m, 1, b, info.y, info.x), why: c.sign < 0 ? "The amount goes down as time goes on, so the rate is negative." : "The amount goes up as time goes on, so the rate is positive.", step: 0 },
          ],
          [`rate of change: ${ratio(y2, y1, x2, x1)} = ${m}`, `start: ${y1} − ${par(m)} × ${x1} = ${b}`, answer]
        );
      }
      if (kind === 3) {
        // A later value from two readings.
        const { c, m, b, x1, x2, y1, y2 } = changeStory();
        const info = EQ_INFO[CHANGE.indexOf(c)];
        let x3 = x2 + randInt(1, 4);
        while (b + m * x3 <= 0 && x3 > x2 + 1) x3 -= 1;
        if (b + m * x3 <= 0) x3 = x2 + 1;
        const y3 = b + m * x3;
        const n = name();
        return numCard(
          `${c.make(n, y1, x1, y2, x2)} ${info.at(x3)}`,
          "Find the rate of change from the two readings. Then move from the second reading to the new time.",
          y3,
          [
            trap(y2 + (y2 - y1), `That adds one more of the same jump, but the time jumps by ${x3 - x2} this time, not ${x2 - x1}.`, 1),
            trap(y2 + (x3 - x2), "That treats the rate of change as 1. Multiply the jump in time by the real rate.", 2),
            trap(m * x3, "That leaves out the starting amount. Build up from a reading you know.", 2),
          ],
          [`rate of change: ${ratio(y2, y1, x2, x1)} = ${m}`, `from ${x2} to ${x3} is ${x3 - x2} more`, `${y2} + ${par(m)} × ${x3 - x2} = ${y3}`]
        );
      }
      if (kind === 4) {
        // Which point lies on the line?
        const m = nzInt(-5, 6);
        const b = nzInt(-9, 9);
        const a = randInt(1, 6);
        const on = (x: number, y: number) => y === m * x + b;
        const answer = `(${a}, ${m * a + b})`;
        const cands: [number, number, string, number][] = [
          [a, m * a - b, "Check the sign of the number added on in the equation.", 1],
          [m * a + b, a, "The x-value comes first in a point. Swap them and test again.", 2],
          [a, m * (a + b), `Multiply x by ${m} first, then add ${b}. Do not add first.`, 1],
          [a, a + m + b, `${coef(m)} means ${m} times x. Multiply, do not add.`, 1],
          [a, m * a + b + 1, "Work the right side out carefully: multiply, then add.", 1],
        ];
        return mcCard(
          `Which point lies on the line y = ${lin(m, b)}? (A point is on the line when its x and y make the equation true.)`,
          "Put each point's x into the equation. The point is on the line when the equation gives its y.",
          answer,
          cands.filter(([x, y]) => !on(x, y)).map(([x, y, why, step]) => ({ value: `(${x}, ${y})`, why, step })),
          [`test each point: put its x into y = ${lin(m, b)}`, `for x = ${a}: y = ${par(m)} × ${a}${b > 0 ? ` + ${b}` : ` − ${-b}`} = ${m * a + b}`, `${answer} matches, so it lies on the line`]
        );
      }
      // kind 6: find the starting amount b from the rate and one reading.
      const c = pick(FIND_START);
      let mm: number, m: number, b: number, x1: number, y1: number;
      do {
        mm = randInt(c.m[0], c.m[1]);
        m = c.sign * mm;
        b = randInt(c.b[0], c.b[1]);
        x1 = randInt(c.x1[0], c.x1[1]);
        y1 = m * x1 + b;
      } while (y1 <= 0);
      const eq = c.eq.replace(/M[WTD]/, coef(m, c.x));
      return numCard(
        `${c.rate(mm)} ${c.after(x1, y1)} In symbols, ${eq} ${c.ask}`,
        `Put the reading in: ${y1} = ${par(m)} × ${x1} + b. Then solve for b.`,
        b,
        [
          x1 !== 1 && trap(y1 - m, `The time is ${x1}, so the rate is multiplied by ${x1} before you subtract.`, 1),
          trap(y1 + m * x1, "To get b alone, subtract the rate times the time. Do not add it.", 2),
          trap(y1, "That is the amount after the time passed. b is the amount at the start.", 0),
        ],
        [`put in the time ${x1} and the amount ${y1}: ${y1} = ${par(m)} × ${x1} + b`, `${y1} = ${m * x1} + b`, `b = ${y1} − ${par(m * x1)} = ${b}`]
      );
    }),
};
