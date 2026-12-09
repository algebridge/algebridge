import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 5, Arithmetic in Base Ten. Every number is a decimal kept
   as whole digits plus a count of decimal places, so no card carries
   floating-point noise. Every quotient comes out exactly. */

/* ── Decimals as digits and places ───────────────────────────────────── */

type Dec = { n: number; p: number };

const D = (n: number, p: number): Dec => ({ n, p });
const P10 = (p: number) => 10 ** p;
/** Drops trailing zeros after the point: 6.50 is 6.5. */
function N(d: Dec): Dec {
  let { n, p } = d;
  while (p > 0 && n % 10 === 0) {
    n /= 10;
    p -= 1;
  }
  return D(n, p);
}
const toScale = (d: Dec, p: number) => d.n * P10(p - d.p);
const addD = (a: Dec, b: Dec): Dec => {
  const p = Math.max(a.p, b.p);
  return N(D(toScale(a, p) + toScale(b, p), p));
};
const subD = (a: Dec, b: Dec): Dec => {
  const p = Math.max(a.p, b.p);
  return N(D(toScale(a, p) - toScale(b, p), p));
};
const mulD = (a: Dec, b: Dec): Dec => N(D(a.n * b.n, a.p + b.p));
const isWhole = (d: Dec) => d.p === 0;
const isOne = (d: Dec) => d.n === P10(d.p);

/** The decimal as a student writes it, with no trailing zeros. */
function str(d: Dec): string {
  if (d.p === 0) return String(d.n);
  const s = String(d.n).padStart(d.p + 1, "0");
  const ip = s.slice(0, s.length - d.p);
  const fp = s.slice(s.length - d.p).replace(/0+$/, "");
  return fp ? `${ip}.${fp}` : ip;
}
const num = (d: Dec) => Number(str(d));
/** Written to a fixed number of places: padTo(D(65, 1), 2) is "6.50". */
function padTo(d: Dec, p: number): string {
  const x = D(toScale(d, p), p);
  if (p === 0) return String(x.n);
  const s = String(x.n).padStart(p + 1, "0");
  return `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
}
const money = (d: Dec) => `$${padTo(d, 2)}`;
const commas = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
/** A decimal with its unit, singular only for exactly 1. */
const qty = (d: Dec, one: string, many: string) => `${str(d)} ${isOne(d) ? one : many}`;
const plural = (p: number) => (p === 1 ? "place" : "places");

/** A random decimal with up to p places between lo and hi. */
const rd = (p: number, lo: number, hi: number): Dec => N(D(randInt(Math.round(lo * P10(p)), Math.round(hi * P10(p))), p));

/** Moves the point k places right (k < 0: left). */
function shift(d: Dec, k: number): Dec {
  if (k >= 0) return d.p >= k ? N(D(d.n, d.p - k)) : D(d.n * P10(k - d.p), 0);
  return N(D(d.n, d.p - k));
}
const times10 = (d: Dec) => shift(d, 1);
const tenth = (d: Dec) => shift(d, -1);
const times100 = (d: Dec) => shift(d, 2);
/** The whole number made by moving the point k places right. */
const padWhole = (d: Dec, k: number) => String(toScale(d, k));

/** A number tidy enough to be a wrong answer: at most 4 places after the point. */
function tidy(x: number): Dec | null {
  if (!Number.isFinite(x) || x < 0) return null;
  for (let p = 0; p <= 4; p++) {
    const n = x * P10(p);
    if (Math.abs(n - Math.round(n)) < 1e-7) return N(D(Math.round(n), p));
  }
  return null;
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}
function twoNames(): [string, string] {
  const a = pick(PROBLEM_NAMES);
  let b = pick(PROBLEM_NAMES);
  while (b === a) b = pick(PROBLEM_NAMES);
  return [a, b];
}

/** Runs a maker until it gives a card (makers return null when the numbers do not suit). */
function tries<T>(make: () => T | null): T {
  for (let i = 0; i < 2000; i++) {
    const out = make();
    if (out) return out;
  }
  throw new Error("could not make a card");
}

/* ── The slips a student really makes with sums and differences ──────── */

function columnwise(a: Dec, b: Dec, op: (x: number, y: number) => number): Dec {
  const p = Math.max(a.p, b.p);
  const A = String(toScale(a, p)).split("").map(Number);
  const B = String(toScale(b, p)).split("").map(Number);
  const len = Math.max(A.length, B.length);
  const out: number[] = [];
  for (let i = 0; i < len; i++) out.push(op(A[A.length - len + i] ?? 0, B[B.length - len + i] ?? 0));
  return N(D(Number(out.join("")), p));
}
/** Adds the columns and forgets every carry. */
const noCarry = (a: Dec, b: Dec) => columnwise(a, b, (x, y) => (x + y) % 10);
/** Takes the smaller digit from the larger in each column, so it never borrows. */
const noBorrow = (a: Dec, b: Dec) => columnwise(a, b, (x, y) => Math.abs(x - y));
/** Lines the digits up on the right like whole numbers and puts the point where the longer number has it. */
const misAdd = (a: Dec, b: Dec) => N(D(a.n + b.n, Math.max(a.p, b.p)));
const misSub = (a: Dec, b: Dec) => N(D(Math.abs(a.n - b.n), Math.max(a.p, b.p)));

/* ── Card builders ───────────────────────────────────────────────────── */

type Wrong = { value: number; why: string; step?: number };
type WrongText = { value: string; why: string; step?: number };

const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const W = (d: Dec | null, why: string, step?: number): Wrong | null => (d && Number.isFinite(d.n) && d.n >= 0 ? { value: num(d), why, step } : null);
const WT = (d: Dec | null, why: string, step?: number): WrongText | null => (d && Number.isFinite(d.n) && d.n >= 0 ? { value: str(d), why, step } : null);
const asTrap = (w: { value: string | number; why: string; step?: number }): Trap => ({ value: w.value, why: w.why, ...(w.step === undefined ? {} : { step: w.step }) });

function numCard(prompt: string, hint: string, answer: Dec, wrong: (Wrong | null | false)[], steps: string[]): PracticeProblem {
  const a = num(answer);
  return {
    id: "",
    type: "numeric",
    prompt,
    hint,
    answer: a,
    traps: trapsFor(a, wrong.map((w) => (w ? asTrap(w) : null))),
    explanation: steps.join(" → "),
  };
}

/** A multiple-choice card with exactly three distinct wrong choices, each a real slip. Null when there are fewer. */
function mcCard(prompt: string, hint: string, answer: string, wrong: (WrongText | null | false)[], steps: string[]): PracticeProblem | null {
  const key = Number(answer);
  const picked: WrongText[] = [];
  for (const w of wrong) {
    if (!w) continue;
    const v = Number(w.value);
    const numeric = Number.isFinite(v) && key === key && Number.isFinite(key);
    if (numeric ? same(v, key) : w.value === answer) continue;
    if (picked.some((q) => (numeric ? same(Number(q.value), v) : q.value === w.value))) continue;
    picked.push(w);
    if (picked.length === 3) break;
  }
  if (picked.length < 3) return null;
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, picked.map((w) => w.value)),
    traps: trapsFor(answer, picked.map(asTrap)),
    explanation: steps.join(" → "),
  };
}

/* ── Skill 1: Adding and Subtracting Decimals ────────────────────────── */

const BUYS = ["a notebook", "a pen", "a bottle of water", "a snack bar", "a ruler", "a sandwich", "a juice box", "an apple", "a pack of gum", "a folder", "a sticker sheet", "a granola bar", "a pencil case", "a bag of pretzels"];

const SLIP_POINT = "The decimal point slipped. Round each number and work it out roughly to see about how big the answer should be.";
const SLIP_ALIGN = "The digits were lined up on the right like whole numbers. Line up the decimal points instead, so tenths sit under tenths.";
const SLIP_CARRY = "Some places added to more than 9. Carry the extra to the next place on the left.";
const SLIP_BORROW = "Each place took the smaller digit from the bigger one. When the top digit is smaller, borrow from the place on its left.";

function listText(items: { what: string; price: Dec }[]): string {
  const parts = items.map((i) => `${i.what} for ${money(i.price)}`);
  return parts.length === 2 ? `${parts[0]} and ${parts[1]}` : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

function moneyAddCard(count: 2 | 3): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const whats: string[] = [];
    while (whats.length < count) {
      const w = pick(BUYS);
      if (!whats.includes(w)) whats.push(w);
    }
    const items = whats.map((what) => ({ what, price: rd(2, 0.45, count === 2 ? 9.95 : 6.95) }));
    if (items.some((i) => isWhole(i.price))) return null;
    const prices = items.map((i) => i.price);
    const total = prices.reduce(addD);
    const sumText = prices.map((x) => padTo(x, 2)).join(" + ");
    const dollarsOnly = D(prices.reduce((s, x) => s + Math.floor(num(x)), 0), 0);
    return numCard(
      `${name} buys ${listText(items)}. How many dollars does ${name} spend in all?`,
      "Line up the decimal points so cents sit under cents, then add from the right and carry when a place passes 9.",
      total,
      [
        W(prices.reduce(noCarry), SLIP_CARRY, 1),
        W(dollarsOnly, "That adds only the whole dollars. The cents count too, so add them in their own places.", 1),
        W(times10(total), SLIP_POINT, 2),
        W(tenth(total), SLIP_POINT, 2),
      ],
      [
        `line up the decimal points: ${sumText}`,
        `add the hundredths, then the tenths, then the ones, carrying when a place passes 9: ${sumText} = ${padTo(total, 2)}`,
        `so ${name} spends ${money(total)}`,
      ],
    );
  });
}

function changeCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const bill = pick([5, 10, 20, 50]);
    const cost = rd(2, bill * 0.25, bill - 0.05);
    if (isWhole(cost)) return null;
    const billD = D(bill, 0);
    const change = subD(billD, cost);
    return numCard(
      `${name} buys lunch for ${money(cost)} and pays with a $${bill} bill. How many dollars of change should ${name} get back?`,
      "Change is the bill minus the cost. Write the bill with .00 cents so the places line up, then subtract, borrowing when needed.",
      change,
      [
        W(noBorrow(billD, cost), SLIP_BORROW, 1),
        W(addD(billD, cost), "Change is what is left of the bill after paying, so subtract the cost from the bill.", 0),
        W(D(bill - Math.floor(num(cost)), 0), "That takes away only the whole dollars of the cost. The cents must come out of the bill too.", 1),
      ],
      [
        `change = bill − cost: ${padTo(billD, 2)} − ${padTo(cost, 2)}`,
        `borrow where a top digit is too small: ${padTo(billD, 2)} − ${padTo(cost, 2)} = ${padTo(change, 2)}`,
        `so the change is ${money(change)}`,
      ],
    );
  });
}

const CUTS = [
  { start: "A ribbon", rest: "ribbon" },
  { start: "A rope", rest: "rope" },
  { start: "A board", rest: "board" },
  { start: "A pipe", rest: "pipe" },
  { start: "A strip of tape", rest: "tape" },
];

function cutCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const c = pick(CUTS);
    const a = rd(randInt(1, 2), 2.5, 9.9);
    const b = rd(randInt(1, 2), 0.35, 2.4);
    if (isWhole(a) || isWhole(b) || subD(a, b).n <= 0) return null;
    const left = subD(a, b);
    const p = Math.max(a.p, b.p);
    return numCard(
      `${c.start} is ${qty(a, "meter", "meters")} long. ${name} cuts off ${qty(b, "meter", "meters")}. How many meters of ${c.rest} are left?`,
      "Write zeros so both numbers have the same number of places, line up the decimal points, then subtract from the right, borrowing when needed.",
      left,
      [
        a.p === b.p ? null : W(misSub(a, b), SLIP_ALIGN, 0),
        W(noBorrow(a, b), SLIP_BORROW, 1),
        W(addD(a, b), "The piece cut off is taken away from the length, so subtract.", 1),
        W(times10(left), SLIP_POINT, 2),
      ],
      [
        `line up the decimal points and add zeros so both have ${p} ${plural(p)}: ${padTo(a, p)} − ${padTo(b, p)}`,
        `subtract from the right, borrowing when a top digit is too small: ${padTo(a, p)} − ${padTo(b, p)} = ${padTo(left, p)}`,
        `so ${qty(left, "meter", "meters")} of ${c.rest} are left`,
      ],
    );
  });
}

const EVENTS = [
  { did: "ran the 100 meter dash", it: "ran it", lo: 12, hi: 17 },
  { did: "swam 50 meters", it: "swam it", lo: 28, hi: 45 },
  { did: "ran the hurdle race", it: "ran it", lo: 15, hi: 24 },
];

function raceCard(): PracticeProblem {
  return tries(() => {
    const [n1, n2] = twoNames();
    const e = pick(EVENTS);
    const a = rd(randInt(1, 2), e.lo, e.hi);
    const gap = rd(randInt(1, 2), 0.15, 2.4);
    const b = addD(a, gap);
    if (isWhole(a) || isWhole(b)) return null;
    const diff = subD(b, a);
    const p = Math.max(a.p, b.p);
    return numCard(
      `${n1} ${e.did} in ${str(a)} seconds. ${n2} ${e.it} in ${str(b)} seconds. How many seconds faster was ${n1} than ${n2}?`,
      "The faster runner has the smaller time. Subtract the smaller time from the bigger one, with the decimal points lined up.",
      diff,
      [
        a.p === b.p ? null : W(misSub(a, b), SLIP_ALIGN, 0),
        W(noBorrow(a, b), SLIP_BORROW, 1),
        W(addD(a, b), "To find how much faster, compare the two times by subtracting, not adding.", 1),
        W(times10(diff), SLIP_POINT, 2),
      ],
      [
        `the bigger time minus the smaller time, points lined up: ${padTo(b, p)} − ${padTo(a, p)}`,
        `subtract from the right, borrowing when needed: ${padTo(b, p)} − ${padTo(a, p)} = ${padTo(diff, p)}`,
        `so ${n1} was faster by ${qty(diff, "second", "seconds")}`,
      ],
    );
  });
}

const MIXES = [
  {
    unit: ["kilogram", "kilograms"] as const,
    make: (v: string[]) => `A recipe uses ${v[0]} of flour, ${v[1]} of sugar and ${v[2]} of butter. How many kilograms of ingredients is that in all?`,
  },
  {
    unit: ["kilometer", "kilometers"] as const,
    make: (v: string[]) => `A bike trip has three parts: ${v[0]}, ${v[1]} and ${v[2]}. How many kilometers long is the trip in all?`,
  },
  {
    unit: ["liter", "liters"] as const,
    make: (v: string[]) => `A class mixes ${v[0]} of orange juice, ${v[1]} of lemonade and ${v[2]} of sparkling water for a party. How many liters of punch is that in all?`,
  },
];

function threeAddCard(): PracticeProblem {
  return tries(() => {
    const m = pick(MIXES);
    const vals = [rd(randInt(1, 2), 0.2, 3.5), rd(randInt(1, 2), 0.2, 3.5), rd(randInt(1, 2), 0.2, 3.5)];
    if (new Set(vals.map((v) => v.p)).size < 2 || vals.some(isWhole)) return null;
    const total = vals.reduce(addD);
    const p = Math.max(...vals.map((v) => v.p));
    const sumText = vals.map((v) => padTo(v, p)).join(" + ");
    return numCard(
      m.make(vals.map((v) => qty(v, m.unit[0], m.unit[1]))),
      "Write zeros so every number has the same number of places, line up the decimal points, then add from the right.",
      total,
      [
        W(N(D(vals.reduce((s, v) => s + v.n, 0), p)), SLIP_ALIGN, 0),
        W(vals.reduce(noCarry), SLIP_CARRY, 1),
        W(times10(total), SLIP_POINT, 2),
      ],
      [
        `line up the decimal points and add zeros so each has ${p} ${plural(p)}: ${sumText}`,
        `add from the right, carrying when a place passes 9: ${sumText} = ${padTo(total, p)}`,
        `so the total is ${qty(total, m.unit[0], m.unit[1])}`,
      ],
    );
  });
}

const POURS = [
  { what: "paint", unit: ["liter", "liters"] as const },
  { what: "water", unit: ["liter", "liters"] as const },
  { what: "soil", unit: ["kilogram", "kilograms"] as const },
  { what: "flour", unit: ["kilogram", "kilograms"] as const },
];

function lineUpAddCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const c = pick(POURS);
    const a = rd(1, 2.5, 9.9);
    const b = rd(2, 0.11, 0.99);
    const [x, y] = randInt(0, 1) === 0 ? [a, b] : [b, a];
    if (isWhole(a) || b.p !== 2) return null;
    const total = addD(x, y);
    const [hi, lo] = toScale(x, 2) >= toScale(y, 2) ? [x, y] : [y, x];
    return mcCard(
      `${name} has ${qty(x, c.unit[0], c.unit[1])} of ${c.what} and gets ${qty(y, c.unit[0], c.unit[1])} more. How many ${c.unit[1]} of ${c.what} does ${name} have now?`,
      "Write both numbers with 2 places, line up the decimal points, then add from the right.",
      str(total),
      [
        WT(misAdd(x, y), SLIP_ALIGN, 0),
        WT(noCarry(x, y), SLIP_CARRY, 1),
        WT(subD(hi, lo), "Getting more means adding, not subtracting.", 1),
        WT(times10(total), SLIP_POINT, 2),
        WT(tenth(total), SLIP_POINT, 2),
      ],
      [
        `write both with 2 places and line up the points: ${padTo(x, 2)} + ${padTo(y, 2)}`,
        `add from the right, carrying when a place passes 9: ${padTo(x, 2)} + ${padTo(y, 2)} = ${padTo(total, 2)}`,
        `so ${name} has ${qty(total, c.unit[0], c.unit[1])} of ${c.what}`,
      ],
    );
  });
}

const POURED = [
  { what: "lemonade", unit: ["liter", "liters"] as const, holder: "A pitcher holds" },
  { what: "juice", unit: ["liter", "liters"] as const, holder: "A jug holds" },
  { what: "rice", unit: ["kilogram", "kilograms"] as const, holder: "A bag holds" },
];

function lineUpSubCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const c = pick(POURED);
    const a = rd(randInt(1, 2), 3.5, 9.9);
    const b = rd(randInt(1, 2), 0.35, 2.9);
    if (a.p === b.p || isWhole(a) || isWhole(b)) return null;
    const left = subD(a, b);
    return mcCard(
      `${c.holder} ${qty(a, c.unit[0], c.unit[1])} of ${c.what}. ${name} uses ${qty(b, c.unit[0], c.unit[1])}. How many ${c.unit[1]} of ${c.what} are left?`,
      "Write both numbers with 2 places, line up the decimal points, then subtract from the right, borrowing when needed.",
      str(left),
      [
        WT(misSub(a, b), SLIP_ALIGN, 0),
        WT(noBorrow(a, b), SLIP_BORROW, 1),
        WT(addD(a, b), "Using some up leaves less, so subtract.", 1),
        WT(times10(left), SLIP_POINT, 2),
        WT(tenth(left), SLIP_POINT, 2),
      ],
      [
        `write both with 2 places and line up the points: ${padTo(a, 2)} − ${padTo(b, 2)}`,
        `subtract from the right, borrowing when needed: ${padTo(a, 2)} − ${padTo(b, 2)} = ${padTo(left, 2)}`,
        `so ${qty(left, c.unit[0], c.unit[1])} of ${c.what} are left`,
      ],
    );
  });
}

const GOALS = ["a book", "a ticket", "a game", "a jersey", "a backpack", "a water bottle"];

function needMoreCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const price = rd(2, 6, 49.95);
    const have = rd(2, 2, 40);
    const more = subD(price, have);
    if (more.n <= 0 || num(more) < 0.25 || (isWhole(price) && isWhole(have))) return null;
    const floorGap = Math.floor(num(price)) - Math.floor(num(have));
    return numCard(
      `${name} needs ${money(price)} for ${pick(GOALS)} and has ${money(have)}. How many more dollars does ${name} need?`,
      "Subtract what is saved from the price, with the decimal points lined up and borrowing when needed.",
      more,
      [
        W(noBorrow(price, have), SLIP_BORROW, 1),
        W(addD(price, have), "How many more is the gap between the price and the savings, so subtract.", 0),
        floorGap > 0 ? W(D(floorGap, 0), "That ignores the cents. Subtract the cents as well.", 1) : null,
      ],
      [
        `the gap = price − savings: ${padTo(price, 2)} − ${padTo(have, 2)}`,
        `subtract from the right, borrowing when needed: ${padTo(price, 2)} − ${padTo(have, 2)} = ${padTo(more, 2)}`,
        `so ${name} needs ${money(more)} more`,
      ],
    );
  });
}

function pureAddSubCard(): PracticeProblem {
  return tries(() => {
    const a = rd(randInt(1, 2), 3, 29.99);
    const b = rd(randInt(1, 2), 0.5, 18.99);
    if (isWhole(a) || isWhole(b)) return null;
    if (randInt(0, 1) === 0) {
      const total = addD(a, b);
      const p = Math.max(a.p, b.p);
      return numCard(
        `Find ${str(a)} + ${str(b)}.`,
        "Write zeros so both numbers have the same number of places, line up the decimal points, then add from the right.",
        total,
        [
          a.p === b.p ? null : W(misAdd(a, b), SLIP_ALIGN, 0),
          W(noCarry(a, b), SLIP_CARRY, 1),
          W(times10(total), SLIP_POINT, 2),
        ],
        [`line up the points with ${p} ${plural(p)}: ${padTo(a, p)} + ${padTo(b, p)}`, `add from the right, carrying when needed: ${padTo(a, p)} + ${padTo(b, p)} = ${padTo(total, p)}`, `so the sum is ${str(total)}`],
      );
    }
    const [x, y] = toScale(a, 2) >= toScale(b, 2) ? [a, b] : [b, a];
    if (toScale(x, 2) - toScale(y, 2) < 5) return null;
    const diff = subD(x, y);
    const p = Math.max(x.p, y.p);
    return numCard(
      `Find ${str(x)} − ${str(y)}.`,
      "Write zeros so both numbers have the same number of places, line up the decimal points, then subtract from the right, borrowing when needed.",
      diff,
      [
        x.p === y.p ? null : W(misSub(x, y), SLIP_ALIGN, 0),
        W(noBorrow(x, y), SLIP_BORROW, 1),
        W(addD(x, y), "The sign is a minus, so take the second number away from the first.", 1),
      ],
      [`line up the points with ${p} ${plural(p)}: ${padTo(x, p)} − ${padTo(y, p)}`, `subtract from the right, borrowing when needed: ${padTo(x, p)} − ${padTo(y, p)} = ${padTo(diff, p)}`, `so the difference is ${str(diff)}`],
    );
  });
}

/* ── Skill 2: Multiplying Decimals ───────────────────────────────────── */

const THINGS = [
  { one: "pencil", many: "pencils" },
  { one: "sticker", many: "stickers" },
  { one: "eraser", many: "erasers" },
  { one: "bookmark", many: "bookmarks" },
  { one: "juice box", many: "juice boxes" },
  { one: "granola bar", many: "granola bars" },
  { one: "fruit cup", many: "fruit cups" },
];

const SLIP_RIGHT = "The point is one place too far to the right. Round the numbers and estimate to check how big the product should be.";
const SLIP_LEFT = "The point is one place too far to the left. Round the numbers and estimate to check how big the product should be.";

/** Wrong answers when the point lands in the wrong place (the first is the "only the longer number's places" slip). */
function pointSlips(answer: Dec, a: Dec, b: Dec): (Wrong | null)[] {
  const longest = Math.max(a.p, b.p);
  return [
    a.p > 0 && b.p > 0 ? W(N(D(a.n * b.n, longest)), "The point goes as many places from the right as both numbers have after their points, added together, not just the larger count.", 1) : null,
    W(times10(answer), SLIP_RIGHT, 1),
    W(tenth(answer), SLIP_LEFT, 1),
  ];
}

function mulExplain(a: Dec, b: Dec, prod: Dec, last: string): string[] {
  return [
    `ignore the points and multiply the digits: ${a.n} × ${b.n} = ${a.n * b.n}`,
    `${str(a)} has ${a.p} ${plural(a.p)} after the point and ${str(b)} has ${b.p}, so the answer has ${a.p + b.p}: ${str(a)} × ${str(b)} = ${str(prod)}`,
    last,
  ];
}

function priceTimesCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const t = pick(THINGS);
    const price = rd(2, 0.15, 3.95);
    const q = randInt(3, 24);
    if (price.p !== 2) return null;
    const total = mulD(price, D(q, 0));
    return numCard(
      `${name} buys ${q} ${t.many}. Each ${t.one} costs ${money(price)}. How many dollars do the ${t.many} cost in all?`,
      "Multiply the digits as whole numbers, then put the decimal point so the answer has as many places after it as the price does.",
      total,
      [
        W(D(price.n * q, 0), "That ignores the decimal point. Put it back so the answer has as many places after it as the price does.", 1),
        W(times10(total), SLIP_RIGHT, 1),
        W(tenth(total), SLIP_LEFT, 1),
        W(addD(price, D(q, 0)), "Each one costs the same, so the total is found by multiplying, not adding.", 0),
      ],
      mulExplain(price, D(q, 0), total, `so the ${t.many} cost ${money(total)}`),
    );
  });
}

const SPOTS = [
  { thing: "A garden bed", feet: false },
  { thing: "A rug", feet: false },
  { thing: "A poster", feet: true },
  { thing: "A table top", feet: true },
  { thing: "A banner", feet: false },
];
const lenUnit = (feet: boolean): [string, string] => (feet ? ["foot", "feet"] : ["meter", "meters"]);
const areaUnit = (feet: boolean) => (feet ? "square feet" : "square meters");

function areaCard(): PracticeProblem {
  return tries(() => {
    const s = pick(SPOTS);
    const u = lenUnit(s.feet);
    const a = rd(1, 1.2, 9.8);
    const b = rd(1, 1.2, 9.8);
    if (isWhole(a) || isWhole(b)) return null;
    const area = mulD(a, b);
    return numCard(
      `${s.thing} is ${qty(a, ...u)} long and ${qty(b, ...u)} wide. What is its area in ${areaUnit(s.feet)}?`,
      "Area is length times width. Multiply the digits as whole numbers, then count the places after the points in both numbers.",
      area,
      [
        W(mulD(addD(a, b), D(2, 0)), "That adds the sides around the edge, which is the perimeter. Area is length times width.", 0),
        ...pointSlips(area, a, b),
      ],
      mulExplain(a, b, area, `so the area is ${str(area)} ${areaUnit(s.feet)}`),
    );
  });
}

const FOODS = ["Apples", "Grapes", "Carrots", "Peaches", "Cherries", "Pears", "Plums"];

function perPoundCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const price = rd(2, 0.8, 4.95);
    const w = rd(1, 1.2, 6.8);
    if (isWhole(w) || price.p !== 2) return null;
    const cost = mulD(price, w);
    if (cost.p > 2) return null;
    return numCard(
      `${pick(FOODS)} cost ${money(price)} per pound. ${name} buys ${qty(w, "pound", "pounds")}. How many dollars does ${name} pay?`,
      "Multiply the price by the weight. Do the digits first, then count the places after the points in both numbers.",
      cost,
      [
        W(D(price.n * w.n, 0), "That ignores both decimal points. Put the point back by counting the places in both numbers.", 1),
        W(times10(cost), SLIP_RIGHT, 1),
        W(tenth(cost), SLIP_LEFT, 1),
        W(addD(price, w), "The cost is the price for each pound times the number of pounds, so multiply.", 0),
      ],
      mulExplain(price, w, cost, `so ${name} pays ${money(cost)}`),
    );
  });
}

const RATES = [
  (n: string, r: Dec, t: Dec) => ({ s: `${n} rides a bike ${qty(r, "kilometer", "kilometers")} each hour.`, q: `How many kilometers does ${n} ride in ${qty(t, "hour", "hours")}?`, unit: "kilometers" }),
  (n: string, r: Dec, t: Dec) => ({ s: `A hose fills ${qty(r, "liter", "liters")} of water each minute.`, q: `How many liters of water does the hose fill in ${qty(t, "minute", "minutes")}?`, unit: "liters" }),
  (n: string, r: Dec, t: Dec) => ({ s: `${n} walks ${qty(r, "mile", "miles")} each hour.`, q: `How many miles does ${n} walk in ${qty(t, "hour", "hours")}?`, unit: "miles" }),
];

function rateTimeCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const r = rd(1, 1.5, 15.9);
    const t = rd(1, 1.2, 6.8);
    if (isWhole(r) || isWhole(t)) return null;
    const total = mulD(r, t);
    const parts = pick(RATES)(name, r, t);
    return numCard(
      `${parts.s} ${parts.q}`,
      "The total is the amount for one hour or minute times the number of them. Multiply the digits, then count the places after the points.",
      total,
      [
        W(addD(r, t), "The amount for each hour is repeated for every hour, so multiply, not add.", 0),
        ...pointSlips(total, r, t),
      ],
      mulExplain(r, t, total, `so the answer is ${str(total)} ${parts.unit}`),
    );
  });
}

function estimateCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const s = pick(SPOTS);
    const u = lenUnit(s.feet);
    const a = rd(1, 1.2, 9.8);
    const b = rd(1, 1.2, 9.8);
    if (isWhole(a) || isWhole(b)) return null;
    const prod = mulD(a, b);
    if (prod.p !== 2) return null;
    const ra = Math.round(num(a));
    const rb = Math.round(num(b));
    const est = ra * rb;
    const at = (places: number) => str(D(prod.n, places));
    const why = `Round the sides to ${ra} and ${rb}: that is about ${est}. The area should be near ${est}, and this answer is far from it.`;
    return mcCard(
      `${s.thing} is ${qty(a, ...u)} long and ${qty(b, ...u)} wide. ${name} multiplies the digits and gets ${prod.n}, then forgets the decimal point. What is the area in ${areaUnit(s.feet)}?`,
      "Round each side to a whole number and multiply to estimate. Put the decimal point in the digits so the answer is close to your estimate.",
      at(2),
      [
        { value: at(1), why, step: 1 },
        { value: at(3), why, step: 1 },
        { value: at(0), why, step: 1 },
      ],
      [
        `estimate with rounded sides: ${ra} × ${rb} = ${est}`,
        `the digits ${prod.n} need the point where they read about ${est}`,
        `so the area is ${at(2)} ${areaUnit(s.feet)}`,
      ],
    );
  });
}

function pureMulCard(): PracticeProblem {
  return tries(() => {
    const kind = randInt(0, 2);
    const a = kind === 0 ? rd(1, 0.2, 0.9) : kind === 1 ? rd(1, 1.2, 9.8) : rd(2, 0.05, 0.95);
    const b = kind === 0 ? rd(2, 0.02, 0.09) : kind === 1 ? rd(1, 0.2, 0.9) : D(randInt(4, 16), 0);
    if (isWhole(a) || (kind !== 2 && isWhole(b))) return null;
    const prod = mulD(a, b);
    return numCard(
      `Find ${str(a)} × ${str(b)}.`,
      "Multiply the digits as whole numbers, then put the decimal point so the answer has as many places after it as both numbers together.",
      prod,
      [
        ...pointSlips(prod, a, b),
        kind === 2 ? W(D(a.n * b.n, 0), "That ignores the decimal point. Count the places after the point in the decimal and keep that many.", 1) : null,
      ],
      mulExplain(a, b, prod, `so ${str(a)} × ${str(b)} = ${str(prod)}`),
    );
  });
}

const SMALL_THINGS = [
  { one: "paper clip", many: "paper clips" },
  { one: "marble", many: "marbles" },
  { one: "coin", many: "coins" },
  { one: "button", many: "buttons" },
];

function tenPowerCard(): PracticeProblem {
  return tries(() => {
    const t = pick(SMALL_THINGS);
    const w = rd(randInt(1, 2), 0.12, 9.9);
    if (isWhole(w)) return null;
    const k = pick([10, 100, 1000]);
    const places = String(k).length - 1;
    const total = mulD(w, D(k, 0));
    const zeros = (z: number) => `${z} place${z === 1 ? "" : "s"}`;
    return numCard(
      `A ${t.one} weighs ${qty(w, "gram", "grams")}. How many grams do ${commas(k)} ${t.many} weigh?`,
      `Multiplying by ${commas(k)} moves the decimal point ${zeros(places)} to the right. Add zeros if you run out of digits.`,
      total,
      [
        W(shift(w, -places), "The point moved the wrong way. Multiplying by a power of ten makes the number bigger, so the point moves right.", 1),
        W(shift(w, places - 1), `The point moved ${places - 1 === 0 ? "nowhere" : zeros(places - 1)}. ${commas(k)} has ${places} zero${places === 1 ? "" : "s"}, so it moves ${zeros(places)}.`, 1),
        W(shift(w, places + 1), `The point moved ${zeros(places + 1)}. ${commas(k)} has ${places} zero${places === 1 ? "" : "s"}, so it moves ${zeros(places)}.`, 1),
      ],
      [
        `${commas(k)} has ${places} zero${places === 1 ? "" : "s"}, so the point moves ${zeros(places)} to the right`,
        `${str(w)} becomes ${str(total)}`,
        `so ${commas(k)} ${t.many} weigh ${qty(total, "gram", "grams")}`,
      ],
    );
  });
}

const ROWS = [
  { one: "fence panel", many: "fence panels", whole: "fence" },
  { one: "floor tile", many: "floor tiles", whole: "row of tiles" },
  { one: "board", many: "boards", whole: "deck" },
];

function rowLengthCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const r = pick(ROWS);
    const w = rd(2, 0.35, 2.95);
    const k = randInt(3, 14);
    if (w.p !== 2) return null;
    const total = mulD(w, D(k, 0));
    return numCard(
      `A ${r.one} is ${qty(w, "meter", "meters")} wide. ${name} puts ${k} ${r.many} in a row. How many meters long is the ${r.whole}?`,
      "Multiply the width of one by the number of them. Do the digits first, then count the places after the point in the width.",
      total,
      [
        W(D(w.n * k, 0), "That ignores the decimal point. The width has places after the point, so the answer needs the same number.", 1),
        W(times10(total), SLIP_RIGHT, 1),
        W(tenth(total), SLIP_LEFT, 1),
        W(addD(w, D(k, 0)), "Each one has the same width, so repeat it by multiplying, not adding.", 0),
      ],
      mulExplain(w, D(k, 0), total, `so the ${r.whole} is ${qty(total, "meter", "meters")} long`),
    );
  });
}

/* ── Skill 3: Dividing Decimals and Whole Numbers ────────────────────── */

const BATCHES = [
  (Dv: number, d: number) => `A bakery bakes ${commas(Dv)} muffins. It packs ${d} muffins in each box. How many boxes does it fill?`,
  (Dv: number, d: number) => `${commas(Dv)} students are split equally among ${d} buses. How many students ride on each bus?`,
  (Dv: number, d: number) => `A school library has ${commas(Dv)} books. It puts the same number of books on each of ${d} shelves. How many books go on each shelf?`,
  (Dv: number, d: number) => `A farm picks ${commas(Dv)} apples and packs ${d} apples in each bag. How many bags does it fill?`,
];

function wholeDivCard(): PracticeProblem {
  return tries(() => {
    const q = randInt(12, 160);
    const d = randInt(12, 48);
    const total = q * d;
    if (total < 200) return null;
    const digits = String(total);
    let k = 1;
    while (Number(digits.slice(0, k)) < d) k++;
    return numCard(
      pick(BATCHES)(total, d),
      "Use long division: divide, multiply, subtract and bring down the next digit, one digit at a time. Check by multiplying back.",
      D(q, 0),
      [
        q >= 10 ? W(D(Math.floor(q / 10), 0), "The answer is missing a digit. Keep bringing down digits until none are left, and write a digit in the answer each time.", 1) : null,
        W(D(q * 10, 0), "The answer has an extra zero. Check by multiplying the answer by the divisor: it must give back the first number.", 1),
        W(D(total * d, 0), "Sharing or packing equally is dividing, not multiplying.", 0),
      ],
      [
        `set up the long division: ${commas(total)} ÷ ${d}`,
        `start with ${digits.slice(0, k)}, then divide, multiply, subtract and bring down each digit in turn; check: ${d} × ${q} = ${commas(total)}`,
        `so the answer is ${q}`,
      ],
    );
  });
}

const SPLITS = [
  { first: (n: string, v: number, d: number) => `${n} cuts a ${v} meter rope into ${d} equal pieces.`, q: "How many meters long is each piece?", unit: "meters" },
  { first: (n: string, v: number, d: number) => `A jug holds ${v} liters of juice. ${n} pours it equally into ${d} bottles.`, q: "How many liters go into each bottle?", unit: "liters" },
  { first: (n: string, v: number, d: number) => `A trail is ${v} kilometers long. ${n} splits it into ${d} equal parts for a hike.`, q: "How many kilometers long is each part?", unit: "kilometers" },
];

function wholeToDecimalCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const d = pick([2, 4, 5, 8, 10]);
    const v = randInt(3, 59);
    if (v % d === 0) return null;
    const ans = N(D(Math.round((v * 1000) / d), 3));
    const s = pick(SPLITS);
    const whole = Math.floor(v / d);
    const rem = v % d;
    return numCard(
      `${s.first(name, v, d)} ${s.q}`,
      "When the whole number runs out, write a decimal point and zeros after it and keep dividing. The remainder is not the digits after the point.",
      ans,
      [
        W(tidy(Number(`${whole}.${rem}`)), "A remainder is not written after the point as it is. Put a decimal point in the answer, then divide the remainder with zeros brought down.", 1),
        W(times10(ans), "The decimal point is one place too far to the right. Check by multiplying the answer by the number of parts.", 2),
        W(tenth(ans), "The decimal point is one place too far to the left. Check by multiplying the answer by the number of parts.", 2),
        W(D(whole, 0), "The division does not stop at the whole number. The leftover must be divided too, using a decimal point and zeros.", 1),
      ],
      [
        `${v} ÷ ${d} is ${whole} with ${rem} left over`,
        `write a decimal point, bring down zeros and keep dividing the ${rem}: ${v} ÷ ${d} = ${str(ans)}`,
        `so each one is ${str(ans)} ${s.unit}`,
      ],
    );
  });
}

const SHARES = [
  (k: number, total: string) => `${k} friends split a ${total} bill evenly. How many dollars does each friend pay?`,
  (k: number, total: string) => `A team orders snacks for ${total}. The ${k} players share the cost equally. How many dollars does each player pay?`,
  (k: number, total: string) => `${k} cousins buy a gift for ${total} and share the cost equally. How many dollars does each cousin pay?`,
];

function billCard(): PracticeProblem {
  return tries(() => {
    const k = randInt(3, 9);
    const each = rd(2, 1.25, 18.95);
    if (isWhole(each)) return null;
    const total = mulD(each, D(k, 0));
    return numCard(
      pick(SHARES)(k, money(total)),
      "Divide the dollars first. Put the decimal point in the answer right above the point in the bill, then keep dividing the cents.",
      each,
      [
        W(times10(each), "The decimal point is one place too far to the right. Estimate: round the bill and divide to see about how big each share is.", 2),
        W(tenth(each), "The decimal point is one place too far to the left. Estimate: round the bill and divide to see about how big each share is.", 2),
        W(times100(each), "That ignores the decimal point in the bill. Put the point in the answer above the point in the bill.", 2),
      ],
      [
        `divide the bill by ${k}: ${padTo(total, 2)} ÷ ${k}`,
        `put the point in the answer above the point in the bill and divide each place: ${padTo(total, 2)} ÷ ${k} = ${padTo(each, 2)}; check: ${k} × ${padTo(each, 2)} = ${padTo(total, 2)}`,
        `so each pays ${money(each)}`,
      ],
    );
  });
}

const GROCERIES = ["grapes", "cheese", "turkey", "cherries", "carrots", "peaches"];

function unitPriceCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const unit = rd(2, 0.9, 7.95);
    const wholeW = randInt(0, 2) === 0;
    const w = wholeW ? D(randInt(2, 9), 0) : rd(1, 1.2, 6.8);
    if (unit.p !== 2 || (!wholeW && isWhole(w))) return null;
    const total = mulD(unit, w);
    if (total.p > 2) return null;
    const swapped = tidy(num(w) / num(total));
    const k = Math.max(places(total), places(w));
    return numCard(
      `${name} pays ${money(total)} for ${qty(w, "pound", "pounds")} of ${pick(GROCERIES)}. How many dollars does 1 pound cost?`,
      "Cost per pound is the total cost divided by the number of pounds. If the divisor has a decimal point, move it right in both numbers first.",
      unit,
      [
        swapped ? W(swapped, "That divides the pounds by the cost. The cost for one pound is the cost divided by the pounds.", 0) : null,
        W(times10(unit), "The decimal point is one place too far to the right. Estimate with rounded numbers to check the size of the answer.", 2),
        W(tenth(unit), "The decimal point is one place too far to the left. Estimate with rounded numbers to check the size of the answer.", 2),
      ],
      wholeW
        ? [`cost for 1 pound = cost ÷ pounds: ${padTo(total, 2)} ÷ ${w.n}`, `divide each place, with the point above the point in the cost: ${padTo(total, 2)} ÷ ${w.n} = ${padTo(unit, 2)}`, `so 1 pound costs ${money(unit)}`]
        : [
            `cost for 1 pound = cost ÷ pounds: ${padTo(total, 2)} ÷ ${str(w)}`,
            `move the point ${k} ${plural(k)} right in both numbers so the divisor is whole: ${padWhole(total, k)} ÷ ${padWhole(w, k)} = ${padTo(unit, 2)}`,
            `so 1 pound costs ${money(unit)}`,
          ],
    );
  });
}

/** Digits after the point, as written. */
const places = (d: Dec) => d.p;

function howManyCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    if (randInt(0, 1) === 0) {
      const c = pick([D(25, 2), D(5, 1), D(2, 1), D(4, 1), D(125, 3), D(75, 2)]);
      const total = randInt(2, 9);
      const q = tidy(total / num(c));
      if (!q || q.p !== 0) return null;
      const ignored = tidy(total / c.n);
      return numCard(
        `A jug holds ${total} liters of juice. Each cup holds ${qty(c, "liter", "liters")}. How many cups can ${name} fill?`,
        "Count how many times the cup fits in the jug: divide the jug by the cup. Move the decimal point the same number of places in both numbers so the divisor is whole.",
        q,
        [
          ignored ? W(ignored, "That treats the cup size as a whole number. Move the point in the divisor and the same number of places in the other number.", 0) : null,
          W(times10(q), "Check by multiplying: the number of cups times the cup size must give the jug size.", 2),
          W(tenth(q), "Check by multiplying: the number of cups times the cup size must give the jug size.", 2),
        ],
        [
          `number of cups = jug ÷ cup: ${total} ÷ ${str(c)}`,
          `move the point ${c.p} ${plural(c.p)} right in both numbers: ${total * P10(c.p)} ÷ ${c.n}`,
          `${total * P10(c.p)} ÷ ${c.n} = ${num(q)}, so ${name} can fill ${num(q)} cups`,
        ],
      );
    }
    const piece = pick([D(3, 1), D(5, 1), D(15, 2), D(25, 2), D(4, 1), D(6, 1)]);
    const k = randInt(4, 40);
    const total = mulD(piece, D(k, 0));
    if (isWhole(total)) return null;
    const ignored = tidy(num(total) / piece.n);
    const m = Math.max(total.p, piece.p);
    return numCard(
      `A ribbon is ${qty(total, "meter", "meters")} long. ${name} cuts it into pieces that are ${qty(piece, "meter", "meters")} long. How many pieces does ${name} get?`,
      "Count how many pieces fit: divide the ribbon length by the piece length. Move the decimal point the same number of places in both numbers so the divisor is whole.",
      D(k, 0),
      [
        ignored ? W(ignored, "That treats the piece length as a whole number. Move the point in the divisor and the same number of places in the other number.", 0) : null,
        W(D(k * 10, 0), "Check by multiplying: the number of pieces times the piece length must give the ribbon length.", 2),
        W(tidy(k / 10), "Check by multiplying: the number of pieces times the piece length must give the ribbon length.", 2),
      ],
      [
        `number of pieces = ribbon ÷ piece: ${str(total)} ÷ ${str(piece)}`,
        `move the point ${m} ${plural(m)} right in both numbers: ${padWhole(total, m)} ÷ ${padWhole(piece, m)}`,
        `${padWhole(total, m)} ÷ ${padWhole(piece, m)} = ${k}, so ${name} gets ${k} pieces`,
      ],
    );
  });
}

const REWRITE_CONTEXT = [
  (Dv: string, d: string) => `A ribbon is ${Dv} meters long and is cut into pieces ${d} meters long. Which whole-number division has the same answer as ${Dv} ÷ ${d}?`,
  (Dv: string, d: string) => `A tank holds ${Dv} liters of water. A bucket holds ${d} liters. Which whole-number division has the same answer as ${Dv} ÷ ${d}?`,
  (Dv: string, d: string) => `A path is ${Dv} kilometers long. A runner covers ${d} kilometers in each lap. Which whole-number division has the same answer as ${Dv} ÷ ${d}?`,
];

function rewriteCard(): PracticeProblem {
  return tries(() => {
    const d = pick([D(6, 1), D(25, 2), D(15, 1), D(4, 1), D(12, 2), D(8, 1), D(5, 2)]);
    const q = randInt(2, 40);
    const total = mulD(d, D(q, 0));
    const k = Math.max(total.p, d.p);
    const Ds = str(total);
    const ds = str(d);
    const scaled = (x: Dec, extra: number) => String(toScale(x, k) * P10(extra));
    const correct = `${scaled(total, 0)} ÷ ${scaled(d, 0)}`;
    return mcCard(
      pick(REWRITE_CONTEXT)(Ds, ds),
      "Multiply both numbers by the same power of ten. That keeps the answer the same and makes both numbers whole.",
      correct,
      [
        { value: `${Ds} ÷ ${scaled(d, 0)}`, why: "Only the divisor was moved. Move the decimal point the same number of places in both numbers.", step: 1 },
        { value: `${scaled(total, 0)} ÷ ${ds}`, why: "Only the first number was moved. The divisor must become a whole number too, by moving its point the same number of places.", step: 1 },
        { value: `${scaled(total, 1)} ÷ ${scaled(d, 0)}`, why: "The two numbers were moved a different number of places. Move both the same number of places so the answer stays the same.", step: 1 },
      ],
      [
        `${ds} has ${d.p} ${plural(d.p)} after the point, so move the point ${k} ${plural(k)} right in both numbers`,
        `${Ds} becomes ${scaled(total, 0)} and ${ds} becomes ${scaled(d, 0)}`,
        `so ${Ds} ÷ ${ds} has the same answer as ${correct}`,
      ],
    );
  });
}

function pureDivWholeCard(): PracticeProblem {
  return tries(() => {
    const d = randInt(2, 25);
    const q = rd(randInt(1, 2), 1.2, 19.9);
    const total = mulD(q, D(d, 0));
    if (isWhole(q) || isWhole(total)) return null;
    return numCard(
      `Find ${str(total)} ÷ ${d}.`,
      "Divide as with whole numbers, and put the decimal point in the answer right above the point in the number being divided.",
      q,
      [
        W(times10(q), "The point is one place too far to the right. Check by multiplying the answer by the divisor.", 2),
        W(tenth(q), "The point is one place too far to the left. Check by multiplying the answer by the divisor.", 2),
        W(times100(q), "The decimal point was ignored. Put it in the answer right above the point in the number being divided.", 2),
      ],
      [
        `divide as if there were no point: ${total.n} ÷ ${d}`,
        `put the point in the answer above the point in ${str(total)}; check: ${d} × ${str(q)} = ${str(total)}`,
        `so ${str(total)} ÷ ${d} = ${str(q)}`,
      ],
    );
  });
}

const SPEEDS = [
  (n: string, Dv: string, t: number) => `A train goes ${Dv} miles in ${t} hours at a steady speed. How many miles does it go each hour?`,
  (n: string, Dv: string, t: number) => `${n} rides ${Dv} kilometers in ${t} hours at a steady speed. How many kilometers does ${n} ride each hour?`,
  (n: string, Dv: string, t: number) => `A machine fills ${Dv} liters of paint in ${t} minutes at a steady pace. How many liters does it fill each minute?`,
];

function rateCard(): PracticeProblem {
  return tries(() => {
    const name = pick(PROBLEM_NAMES);
    const t = randInt(2, 9);
    const q = rd(1, 4.5, 85.5);
    const total = mulD(q, D(t, 0));
    if (isWhole(q) || isWhole(total)) return null;
    return numCard(
      pick(SPEEDS)(name, str(total), t),
      "Divide the total by the number of hours or minutes. Put the decimal point in the answer above the point in the total.",
      q,
      [
        W(times10(q), "The point is one place too far to the right. Check by multiplying the answer by the number of hours or minutes.", 2),
        W(tenth(q), "The point is one place too far to the left. Check by multiplying the answer by the number of hours or minutes.", 2),
        W(mulD(total, D(t, 0)), "The amount each hour is one equal share of the total, which is found by dividing, not multiplying.", 0),
      ],
      [
        `amount each = total ÷ time: ${str(total)} ÷ ${t}`,
        `divide each place, with the point above the point in ${str(total)}; check: ${t} × ${str(q)} = ${str(total)}`,
        `so the answer is ${str(q)} each`,
      ],
    );
  });
}

function pureDivDecimalCard(): PracticeProblem {
  return tries(() => {
    const d = pick([D(7, 2), D(4, 1), D(8, 1), D(25, 2), D(15, 2), D(6, 2), D(9, 1), D(12, 1), D(35, 2)]);
    const q = randInt(0, 1) === 0 ? D(randInt(3, 40), 0) : rd(1, 1.2, 9.9);
    if (!isWhole(q) && q.p !== 1) return null;
    const total = mulD(q, d);
    const ignored = tidy(num(total) / d.n);
    const m = Math.max(total.p, d.p);
    return numCard(
      `Find ${str(total)} ÷ ${str(d)}.`,
      "Move the decimal point right in both numbers, the same number of places, until the divisor is a whole number. Then divide.",
      q,
      [
        ignored ? W(ignored, "That treats the divisor as a whole number without moving the point in the other number as well.", 0) : null,
        W(times10(q), "Check by multiplying the answer by the divisor: it must give back the first number.", 2),
        W(tenth(q), "Check by multiplying the answer by the divisor: it must give back the first number.", 2),
      ],
      [
        `${str(d)} has ${d.p} ${plural(d.p)} after the point, so move both points ${m} ${plural(m)} right`,
        `${padWhole(total, m)} ÷ ${padWhole(d, m)} = ${str(q)}; check: ${str(q)} × ${str(d)} = ${str(total)}`,
        `so ${str(total)} ÷ ${str(d)} = ${str(q)}`,
      ],
    );
  });
}

/* ── The generators ──────────────────────────────────────────────────── */

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-add-subtract-decimals": (seeds) =>
    fillToCount("p6-add-subtract-decimals", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 10) {
        case 0:
          return moneyAddCard(2);
        case 1:
          return changeCard();
        case 2:
          return cutCard();
        case 3:
          return lineUpAddCard();
        case 4:
          return raceCard();
        case 5:
          return moneyAddCard(3);
        case 6:
          return lineUpSubCard();
        case 7:
          return needMoreCard();
        case 8:
          return threeAddCard();
        default:
          return pureAddSubCard();
      }
    }),

  "p6-multiply-decimals": (seeds) =>
    fillToCount("p6-multiply-decimals", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 9) {
        case 0:
          return priceTimesCard();
        case 1:
          return areaCard();
        case 2:
          return estimateCard();
        case 3:
          return perPoundCard();
        case 4:
          return rateTimeCard();
        case 5:
          return tenPowerCard();
        case 6:
          return rowLengthCard();
        case 7:
          return pureMulCard();
        default:
          return estimateCard();
      }
    }),

  "p6-divide-decimals": (seeds) =>
    fillToCount("p6-divide-decimals", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 10) {
        case 0:
          return wholeDivCard();
        case 1:
          return wholeToDecimalCard();
        case 2:
          return billCard();
        case 3:
          return unitPriceCard();
        case 4:
          return howManyCard();
        case 5:
          return rewriteCard();
        case 6:
          return pureDivWholeCard();
        case 7:
          return rateCard();
        case 8:
          return pureDivDecimalCard();
        default:
          return wholeDivCard();
      }
    }),
};
