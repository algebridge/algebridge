import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, fillToCount, fmtNum, fractionText, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 6, Expressions and Equations. Most cards are short
   situations with real units; a few are the computation itself. Numbers stay
   positive and sized for Grade 6. */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

type Wrong = { value: string; why: string; step?: number };

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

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

const NAMES = ["Maya", "Jordan", "Kai", "Ava", "Leo", "Zoe", "Sam", "Nia", "Eli", "Rosa", "Omar", "Lena"] as const;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const money = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);
const noun = (n: number, one: string, many: string) => `${fmtNum(n)} ${n === 1 ? one : many}`;
const plain = (n: number, fr: boolean) => (fr && !Number.isInteger(n) ? (fractionText(n) ?? fmtNum(n)) : fmtNum(n));
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((d) => SUP[Number(d)]).join("");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** k x, with the 1 left off. */
const cx = (k: number) => (k === 1 ? "x" : `${k}x`);

/* ═══════════════════════════ One-step equations ═══════════════════════════ */

type Kind = "whole" | "dec" | "frac";

interface Story {
  story: string;
  what: string;
  p: number;
  q: number;
  x: number;
  fr: boolean;
  /** The amount that is added (or the number of groups), written with its unit. */
  amtP: string;
  /** An amount of the unknown, written with its unit. */
  amtX: (n: number) => string;
}

/** x + p = q stories. */
function addStory(kind: Kind): Story {
  const N = pick(NAMES);
  if (kind === "whole") {
    const x = randInt(4, 40);
    let p = randInt(3, 30);
    while (p === x) p = randInt(3, 30);
    const q = x + p;
    const c = pick([
      { story: `${N} had some stickers. A friend gave ${N} another ${p} stickers, and now ${N} has ${q} in all.`, what: `how many stickers ${N} had at first`, u: "stickers" },
      { story: `${N} read for some minutes before dinner and another ${p} minutes after dinner. ${N} read ${q} minutes in all.`, what: `how many minutes ${N} read before dinner`, u: "minutes" },
      { story: `${N} scored some points in the first half and another ${p} points in the second half, ${q} points in all.`, what: `how many points ${N} scored in the first half`, u: "points" },
      { story: `A bus had some riders. At the next stop, ${p} more people got on, and now the bus has ${q} riders.`, what: "how many riders were on the bus at first", u: "riders" },
    ]);
    return { story: c.story, what: c.what, p, q, x, fr: false, amtP: `${p} ${c.u}`, amtX: (n) => `${n} ${c.u}` };
  }
  if (kind === "dec") {
    const c = randInt(0, 2);
    if (c === 0) {
      let x = 0, p = 0;
      do {
        x = randInt(8, 120) / 4;
        p = randInt(4, 80) / 4;
      } while (Number.isInteger(x) && Number.isInteger(p));
      const q = r3(x + p);
      return { story: `${N} had some money saved. After earning another ${money(p)} walking dogs, ${N} has ${money(q)}.`, what: `how many dollars ${N} had saved at first`, p, q, x, fr: false, amtP: money(p), amtX: money };
    }
    if (c === 1) {
      let x = 0, p = 0;
      do {
        x = randInt(11, 60) / 10;
        p = randInt(12, 30) / 10;
      } while (Number.isInteger(x) && Number.isInteger(p));
      const q = r3(x + p);
      const ft = (n: number) => noun(n, "foot", "feet");
      return { story: `A sunflower grew another ${ft(p)} this month and is now ${ft(q)} tall.`, what: "how tall the sunflower was at the start of the month, in feet", p, q, x, fr: false, amtP: ft(p), amtX: ft };
    }
    let x = 0, p = 0;
    do {
      x = randInt(11, 60) / 10;
      p = randInt(12, 40) / 10;
    } while (Number.isInteger(x) && Number.isInteger(p));
    const q = r3(x + p);
    const lb = (n: number) => noun(n, "pound", "pounds");
    return { story: `A backpack held some books. After ${N} added another ${lb(p)} of books, it weighs ${lb(q)}.`, what: "how many pounds the backpack weighed at first", p, q, x, fr: false, amtP: lb(p), amtX: lb };
  }
  const d = pick([4, 5, 8, 10]);
  const b = randInt(2, d);
  const a = randInt(1, b - 1);
  const p = a / d;
  const q = b / d;
  const x = r3((b - a) / d);
  const unit = (n: number, u: string) => `${plain(n, true)} ${u}`;
  const c = randInt(0, 2);
  if (c === 0) {
    return { story: `A bowl had some flour in it. ${N} added another ${unit(p, "cup")} of flour, and now the bowl holds ${unit(q, "cup")}.`, what: "how many cups of flour were in the bowl at first", p, q, x, fr: true, amtP: unit(p, "cup"), amtX: (n) => unit(n, "cup") };
  }
  if (c === 1) {
    return { story: `${N} walked some miles before lunch and another ${unit(p, "mile")} after lunch, ${unit(q, "mile")} in all.`, what: `how many miles ${N} walked before lunch`, p, q, x, fr: true, amtP: unit(p, "mile"), amtX: (n) => unit(n, "mile") };
  }
  return { story: `A watering can held some water. After ${N} poured in another ${unit(p, "gallon")}, it held ${unit(q, "gallon")}.`, what: "how many gallons were in the can at first", p, q, x, fr: true, amtP: unit(p, "gallon"), amtX: (n) => unit(n, "gallon") };
}

/** The top number of a fraction like 3/4, for the "divided by only the top" slip. */
function topOf(p: number): number {
  const t = fractionText(p);
  return t ? Number(t.split("/")[0]) : p;
}

/** px = q stories. p is the number of groups (or the size of one group). */
function multStory(kind: Kind): Story {
  const N = pick(NAMES);
  if (kind === "whole") {
    const p = randInt(2, 8);
    const x = randInt(4, 25);
    const q = p * x;
    const c = pick([
      { story: `${p} friends split the cost of a ${money(q)} gift equally.`, what: "how many dollars each friend pays", amtX: (n: number) => money(n), amtP: `${p} friends` },
      { story: `Every pack holds the same number of pencils. ${p} packs hold ${q} pencils in all.`, what: "the number of pencils in one pack", amtX: (n: number) => `${n} pencils`, amtP: `${p} packs` },
      { story: `A theater has ${p} equal rows of seats. It has ${q} seats in all.`, what: "the number of seats in one row", amtX: (n: number) => `${n} seats`, amtP: `${p} rows` },
      { story: `${N} bikes at the same speed for ${p} hours and goes ${q} miles.`, what: `${N}'s speed in miles per hour`, amtX: (n: number) => `${n} miles per hour`, amtP: `${p} hours` },
    ]);
    return { story: c.story, what: c.what, p, q, x, fr: false, amtP: c.amtP, amtX: c.amtX };
  }
  if (kind === "dec") {
    const c = randInt(0, 3);
    if (c === 0) {
      const p = randInt(2, 6);
      let x = 0;
      do x = randInt(9, 60) / 4;
      while (Number.isInteger(x));
      const q = r3(p * x);
      return { story: `${p} friends split the cost of a ${money(q)} gift equally.`, what: "how many dollars each friend pays", p, q, x, fr: false, amtP: `${p} friends`, amtX: money };
    }
    if (c === 1) {
      const p = randInt(2, 5);
      let x = 0;
      do x = randInt(12, 40) / 2;
      while (Number.isInteger(x));
      const q = r3(p * x);
      return { story: `${N} bikes at the same speed for ${p} hours and goes ${fmtNum(q)} miles.`, what: `${N}'s speed in miles per hour`, p, q, x, fr: false, amtP: `${p} hours`, amtX: (n) => `${fmtNum(n)} miles per hour` };
    }
    if (c === 2) {
      const p = pick([1.25, 1.5, 1.75, 2.25, 2.5, 3.5, 4.5]);
      const x = randInt(3, 9);
      const q = r3(p * x);
      return { story: `Each notebook costs ${money(p)}. ${N} pays ${money(q)} for notebooks.`, what: `the number of notebooks ${N} buys`, p, q, x, fr: false, amtP: `${money(p)} per notebook`, amtX: (n) => `${n} notebooks` };
    }
    const p = randInt(2, 6);
    let x = 0;
    do x = randInt(11, 49) / 10;
    while (Number.isInteger(x));
    const q = r3(p * x);
    return { story: `A ribbon that is ${fmtNum(q)} feet long is cut into ${p} equal pieces.`, what: "the length of one piece in feet", p, q, x, fr: false, amtP: `${p} pieces`, amtX: (n) => `${fmtNum(n)} feet` };
  }
  const [a, b] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]);
  const k = randInt(2, 7);
  const p = a / b;
  const q = a * k;
  const x = b * k;
  if (randInt(0, 1) === 0) {
    return { story: `${N} has hiked ${a}/${b} of a trail, which is ${q} miles.`, what: "the length of the whole trail in miles", p, q, x, fr: true, amtP: `${a}/${b} of the trail`, amtX: (n) => `${n} miles` };
  }
  return { story: `A recipe uses ${a}/${b} cup of sugar for each batch. ${N} used ${q} cups of sugar in all.`, what: `the number of batches ${N} made`, p, q, x, fr: true, amtP: `${a}/${b} cup per batch`, amtX: (n) => `${n} batches` };
}

const eqAdd = (p: number, q: number, fr: boolean) => `x + ${plain(p, fr)} = ${plain(q, fr)}`;
const bracketed = (p: number, fr: boolean) => (fr && !Number.isInteger(p) ? `(${plain(p, true)})` : plain(p, fr));
const eqMul = (p: number, q: number, fr: boolean) => `${bracketed(p, fr)}x = ${plain(q, fr)}`;
const eqDiv = (p: number, q: number, fr: boolean) => `x ÷ ${bracketed(p, fr)} = ${plain(q, fr)}`;
const eqSwap = (p: number, q: number, fr: boolean) => `${bracketed(q, fr)}x = ${plain(p, fr)}`;
const eqSub = (p: number, q: number, fr: boolean) => `x − ${plain(p, fr)} = ${plain(q, fr)}`;
const eqTotalFirst = (p: number, q: number, fr: boolean) => `x + ${plain(q, fr)} = ${plain(p, fr)}`;
const FRAC_NOTE = " Answer as a fraction or decimal.";
const decOrFrac = (): Kind => pick(["dec", "frac"] as const);

function oneStepCard(i: number): PracticeProblem {
  const kind = i % 10;

  if (kind === 0) {
    // Which equation matches an adding story?
    const s = addStory(pick(["whole", "whole", "dec", "frac"] as const));
    const { p, q, x, fr } = s;
    const right = eqAdd(p, q, fr);
    const cands: (Wrong & { sol: number })[] = [
      { value: eqSub(p, q, fr), sol: q + p, why: `The story adds ${s.amtP}. Subtracting ${plain(p, fr)} would not match, because x would be bigger than the total.`, step: 1 },
      { value: eqMul(p, q, fr), sol: q / p, why: "Multiplying means equal groups. The story adds one amount to x, it does not repeat x.", step: 1 },
      { value: eqTotalFirst(p, q, fr), sol: p - q, why: `The total, ${plain(q, fr)}, is what x + ${plain(p, fr)} comes to. It is not added to x.`, step: 1 },
      { value: eqDiv(p, q, fr), sol: q * p, why: "Dividing means sharing x into groups. The story adds one amount to x.", step: 1 },
    ].filter((c) => !near(c.sol, x));
    return mcCard(
      `${s.story} Let x be ${s.what}. Which equation matches the story?`,
      "Does the story add an amount to x, or share x into groups? The total goes on the other side of the equal sign.",
      right,
      cands,
      [`the story adds ${s.amtP} to the amount at first, and the total is ${plain(q, fr)}`, `amount at first + amount added = total, so ${right}`, `check: ${plain(x, fr)} + ${plain(p, fr)} = ${plain(q, fr)}`]
    );
  }

  if (kind === 1) {
    // Which equation matches a groups story?
    const s = multStory(pick(["whole", "whole", "dec", "frac"] as const));
    const { p, q, x, fr } = s;
    const right = eqMul(p, q, fr);
    const cands: (Wrong & { sol: number })[] = [
      { value: eqAdd(p, q, fr), sol: q - p, why: "Adding does not match this story. It is about equal groups, so x is multiplied.", step: 1 },
      { value: eqDiv(p, q, fr), sol: q * p, why: `${plain(q, fr)} is the total of all the groups. x is multiplied by ${plain(p, fr)} to make it, not divided.`, step: 1 },
      { value: eqSwap(p, q, fr), sol: p / q, why: `The total, ${plain(q, fr)}, goes on the right of the equal sign. The number multiplying x is ${plain(p, fr)}.`, step: 1 },
      { value: eqSub(p, q, fr), sol: q + p, why: "Subtracting does not match equal groups. The groups are multiplied.", step: 1 },
    ].filter((c) => !near(c.sol, x));
    return mcCard(
      `${s.story} Let x be ${s.what}. Which equation matches the story?`,
      "Equal groups mean multiplying. Write (number of groups) times x, and put the total on the other side.",
      right,
      cands,
      [`the story is about equal groups: ${s.amtP}, with ${plain(q, fr)} in all`, `groups × size of one group = total, so ${right}`, `check: ${plain(p, fr)} × ${plain(x, fr)} = ${plain(q, fr)}`]
    );
  }

  if (kind === 2 || kind === 3) {
    // Solve an adding story.
    const s = addStory(kind === 2 ? "whole" : decOrFrac());
    const { p, q, x, fr } = s;
    const eq = eqAdd(p, q, fr);
    return numCard(
      `${s.story} Solve ${eq} to find ${s.what}.${fr ? FRAC_NOTE : ""}`,
      `The story adds ${plain(p, fr)} to x. Undo that by subtracting ${plain(p, fr)} from both sides.`,
      x,
      [
        trap(r3(q + p), `Adding ${plain(p, fr)} again makes a number bigger than the total. Undo the addition by subtracting.`, 1),
        trap(p, "That is the amount that was added, not the amount at the start.", 1),
        trap(q, `That is the total after ${plain(p, fr)} was added. The amount at the start is smaller.`, 0),
      ],
      [`${eq}: adding ${plain(p, fr)} to x gives ${plain(q, fr)}`, `undo adding ${plain(p, fr)} by subtracting ${plain(p, fr)} from both sides: x = ${plain(q, fr)} − ${plain(p, fr)}`, `x = ${plain(x, fr)}, which is ${s.amtX(x)}`]
    );
  }

  if (kind === 4 || kind === 5) {
    // Solve a groups story.
    const s = multStory(kind === 4 ? "whole" : decOrFrac());
    const { p, q, x, fr } = s;
    const eq = eqMul(p, q, fr);
    const P = bracketed(p, fr);
    const isFrac = fr && !Number.isInteger(p);
    return numCard(
      `${s.story} Solve ${eq} to find ${s.what}.`,
      `x is multiplied by ${plain(p, fr)}. Undo that by dividing both sides by ${plain(p, fr)}.`,
      x,
      [
        trap(r3(q * p), `Multiplying ${plain(q, fr)} by ${plain(p, fr)} makes a bigger number. To undo a multiplication, divide.`, 1),
        trap(r3(p / q), `Divide the total by ${plain(p, fr)}, not ${plain(p, fr)} by the total.`, 1),
        trap(r3(q - p), `${eq} is a multiplication. Subtracting ${plain(p, fr)} does not undo it. Divide instead.`, 1),
        isFrac && trap(r3(q / topOf(p)), "That divides by the top number of the fraction only. Divide by the whole fraction.", 1),
        trap(q, "That is the total. x is not the total here.", 0),
      ],
      [`${eq}: ${plain(p, fr)} times x gives ${plain(q, fr)}`, `undo multiplying by ${plain(p, fr)} by dividing both sides by ${plain(p, fr)}: x = ${plain(q, fr)} ÷ ${P}`, `x = ${plain(x, fr)}, which is ${s.amtX(x)}`]
    );
  }

  if (kind === 6) {
    // Tape diagram, two parts.
    const N = pick(NAMES);
    const c = randInt(0, 2);
    let story = "", p = 0, q = 0, x = 0;
    if (c === 0) {
      x = randInt(4, 40);
      do p = randInt(3, 30);
      while (p === x);
      q = x + p;
      story = `A tape diagram shows ${q} students on a trip. One part is the ${p} students on the first bus. The other part, x, is the number of students on the second bus. What is x?`;
    } else if (c === 1) {
      do {
        x = randInt(8, 120) / 4;
        p = randInt(4, 80) / 4;
      } while (Number.isInteger(x) && Number.isInteger(p));
      q = r3(x + p);
      story = `A tape diagram shows a ${money(q)} goal for a new game. One part is the ${money(p)} ${N} has saved. The other part, x, is the dollars ${N} still needs. What is x?`;
    } else {
      do {
        x = randInt(11, 60) / 10;
        p = randInt(12, 30) / 10;
      } while (Number.isInteger(x) && Number.isInteger(p));
      q = r3(x + p);
      story = `A tape diagram shows a board that is ${fmtNum(q)} feet long. One piece is ${fmtNum(p)} feet long. The other piece, x, is its length in feet. What is x?`;
    }
    return numCard(
      story,
      "The two parts together make the whole bar. Write part + part = whole, then undo the addition.",
      x,
      [
        trap(r3(q + p), "The whole bar is the biggest number. A part cannot be bigger than the whole, so do not add.", 1),
        trap(p, "That is the part we already know. x is the other part.", 1),
        trap(q, "That is the whole bar. x is only one part of it.", 0),
      ],
      [`the whole bar is ${fmtNum(q)} and one part is ${fmtNum(p)}, so x + ${fmtNum(p)} = ${fmtNum(q)}`, `subtract ${fmtNum(p)} from both sides: x = ${fmtNum(q)} − ${fmtNum(p)}`, `x = ${fmtNum(x)}`]
    );
  }

  if (kind === 7) {
    // Tape diagram, equal parts.
    const c = randInt(0, 2);
    let story = "", p = 0, q = 0, x = 0;
    if (c === 0) {
      p = randInt(2, 8);
      x = randInt(4, 25);
      q = p * x;
      story = `A tape diagram shows ${q} stickers shared equally by ${p} friends. Each friend's part is x. What is x?`;
    } else if (c === 1) {
      p = randInt(2, 6);
      do x = randInt(9, 60) / 4;
      while (Number.isInteger(x));
      q = r3(p * x);
      story = `A tape diagram shows a ${money(q)} bill split into ${p} equal parts. Each part is x dollars. What is x?`;
    } else {
      p = randInt(2, 6);
      do x = randInt(11, 49) / 10;
      while (Number.isInteger(x));
      q = r3(p * x);
      story = `A tape diagram shows a ribbon that is ${fmtNum(q)} feet long, cut into ${p} equal parts. Each part is x feet. What is x?`;
    }
    return numCard(
      story,
      `${p} equal parts make the whole bar. Write ${p}x = whole, then undo the multiplication.`,
      x,
      [
        trap(r3(q * p), "Each part is smaller than the whole bar. Multiplying makes a bigger number, so divide.", 1),
        trap(r3(p / q), `Divide the whole bar by ${p}, not ${p} by the whole bar.`, 1),
        trap(r3(q - p), `${p} equal parts mean x is multiplied by ${p}. Subtracting ${p} does not undo that.`, 1),
      ],
      [`the bar has ${p} equal parts of size x, so ${p}x = ${fmtNum(q)}`, `divide both sides by ${p}: x = ${fmtNum(q)} ÷ ${p}`, `x = ${fmtNum(x)}`]
    );
  }

  if (kind === 8) {
    // Which value makes it true.
    if (randInt(0, 1) === 0) {
      const x = randInt(5, 30);
      let p = randInt(3, 25);
      while (p === x) p = randInt(3, 25);
      const q = x + p;
      return mcCard(
        `Which value of x makes ${eqAdd(p, q, false)} true?`,
        "Put each choice in place of x. The right one makes both sides equal.",
        String(x),
        [
          { value: String(q + p), why: `${q + p} + ${p} is ${q + p + p}, not ${q}. Undo the addition by subtracting ${p}.`, step: 1 },
          { value: String(q), why: `${q} + ${p} is more than ${q}. x must be smaller than the total.`, step: 2 },
          { value: String(p), why: `${p} + ${p} is ${p + p}, not ${q}.`, step: 2 },
        ],
        [`subtract ${p} from both sides: x = ${q} − ${p}`, `x = ${x}`, `check: ${x} + ${p} = ${q}`]
      );
    }
    const p = randInt(2, 9);
    let x = randInt(3, 15);
    while (p === x) x = randInt(3, 15);
    const q = p * x;
    return mcCard(
      `Which value of x makes ${eqMul(p, q, false)} true?`,
      "Put each choice in place of x. The right one makes both sides equal.",
      String(x),
      [
        { value: String(q * p), why: `${p} × ${q * p} is ${p * q * p}, not ${q}. Undo the multiplication by dividing.`, step: 1 },
        { value: String(q - p), why: `${p} × ${q - p} is ${p * (q - p)}, not ${q}. Subtracting does not undo multiplying.`, step: 1 },
        { value: String(q), why: `${p} × ${q} is ${p * q}, not ${q}. x must be smaller than the total.`, step: 2 },
      ],
      [`divide both sides by ${p}: x = ${q} ÷ ${p}`, `x = ${x}`, `check: ${p} × ${x} = ${q}`]
    );
  }

  // kind 9: which step gets x alone?
  if (randInt(0, 1) === 0) {
    const x = randInt(5, 30);
    const p = randInt(3, 25);
    const q = x + p;
    return mcCard(
      `To solve ${eqAdd(p, q, false)}, what should you do to both sides?`,
      "Adding and subtracting undo each other. What undoes adding?",
      `Subtract ${p}`,
      [
        { value: `Add ${p}`, why: `Adding ${p} to both sides gives x + ${p + p}. It does not get x alone.`, step: 1 },
        { value: `Divide by ${p}`, why: "Dividing undoes multiplying. This equation adds.", step: 1 },
        { value: `Multiply by ${p}`, why: "Multiplying does not remove an added number. Undo the addition instead.", step: 1 },
      ],
      [`x + ${p} is x with ${p} added`, `subtracting ${p} undoes that: x + ${p} − ${p} = ${q} − ${p}`, `x = ${x}`]
    );
  }
  const p = randInt(2, 9);
  const x = randInt(3, 15);
  const q = p * x;
  return mcCard(
    `To solve ${eqMul(p, q, false)}, what should you do to both sides?`,
    "Multiplying and dividing undo each other. What undoes multiplying?",
    `Divide by ${p}`,
    [
      { value: `Multiply by ${p}`, why: `Multiplying both sides by ${p} gives ${p * p}x. It does not get x alone.`, step: 1 },
      { value: `Subtract ${p}`, why: "Subtracting undoes adding. This equation multiplies.", step: 1 },
      { value: `Add ${p}`, why: "Adding does not undo multiplying. Divide instead.", step: 1 },
    ],
    [`${p}x is x multiplied by ${p}`, `dividing by ${p} undoes that: ${p}x ÷ ${p} = ${q} ÷ ${p}`, `x = ${x}`]
  );
}

/* ═══════════════════════════ Equivalent expressions ═══════════════════════ */

const AREA_NUM = [
  { thing: "garden bed", dim: (h: number) => `A garden bed is ${h} feet wide.`, split: (c: number) => `Its length is split into two parts: x feet for tomatoes and ${c} feet for peppers.`, splitNum: (a2: number, b2: number) => `Its length is split into two parts, ${a2} feet and ${b2} feet.`, unit: "feet" },
  { thing: "poster", dim: (h: number) => `A poster is ${h} inches tall.`, split: (c: number) => `Its width is split into two panels: x inches for a photo and ${c} inches for the title.`, splitNum: (a2: number, b2: number) => `Its width is split into two panels, ${a2} inches and ${b2} inches wide.`, unit: "inches" },
  { thing: "play mat", dim: (h: number) => `A play mat is ${h} feet long.`, split: (c: number) => `Its width is split into two stripes: x feet red and ${c} feet blue.`, splitNum: (a2: number, b2: number) => `Its width is split into two stripes, ${a2} feet and ${b2} feet wide.`, unit: "feet" },
  { thing: "banner", dim: (h: number) => `A school banner is ${h} feet tall.`, split: (c: number) => `It has two sections side by side: x feet for the logo and ${c} feet for the message.`, splitNum: (a2: number, b2: number) => `It has two sections side by side, ${a2} feet and ${b2} feet wide.`, unit: "feet" },
];

const COST_CTX = [
  { story: (a2: number, c: number) => `Each of ${a2} friends buys a movie ticket for x dollars and a snack for $${c}.`, q: (a2: number) => `Which expression shows how much the ${a2} friends spend in all?` },
  { story: (a2: number, c: number) => `Each of ${a2} players on a team pays x dollars for a jersey and $${c} for socks.`, q: (a2: number) => `Which expression shows how much the ${a2} players pay in all?` },
  { story: (a2: number, c: number) => `Each of ${a2} campers brings x dollars for the trip and $${c} for lunch.`, q: (a2: number) => `Which expression shows how much money the ${a2} campers bring in all?` },
  { story: (a2: number, c: number) => `${a2} students each buy a book for x dollars and a bookmark for $${c}.`, q: (a2: number) => `Which expression shows the total cost for all ${a2} students?` },
];

const BAG_CTX = [
  { story: (a2: number, b2: number, c: number, d: number) => `A fruit stand packs x apples in every bag. On Monday it sold ${a2} bags and ${b2} loose apples. On Tuesday it sold ${c} bags and ${d} loose apples.`, q: "Which expression shows all the apples sold in the two days?" },
  { story: (a2: number, b2: number, c: number, d: number) => `A bakery tray holds x muffins. On Saturday the bakery sold ${a2} trays and ${b2} single muffins. On Sunday it sold ${c} trays and ${d} single muffins.`, q: "Which expression shows all the muffins sold in the two days?" },
  { story: (a2: number, b2: number, c: number, d: number) => `A pencil box holds x pencils. Rosa has ${a2} full boxes and ${b2} loose pencils. Her friend has ${c} full boxes and ${d} loose pencils.`, q: "Which expression shows how many pencils they have together?" },
];

const KITS = [
  { a: "pencils", b: "erasers", g: "kits" },
  { a: "red beads", b: "blue beads", g: "bracelets" },
  { a: "apples", b: "pears", g: "baskets" },
  { a: "stickers", b: "pins", g: "gift bags" },
];

function expressionCard(i: number): PracticeProblem {
  const kind = i % 11;

  if (kind === 0 || kind === 1) {
    const c = pick(AREA_NUM);
    const h = randInt(3, 9);
    let k = randInt(2, 9);
    while (k === h) k = randInt(2, 9);
    const story = `${c.dim(h)} ${c.split(k)}`;
    if (kind === 0) {
      const right = `${h}(x + ${k})`;
      return mcCard(
        `${story} Which expression gives the area of the whole ${c.thing} in square ${c.unit}?`,
        "Area is height times width. The width is the two parts added together, so put them in brackets.",
        right,
        [
          { value: `${cx(h)} + ${k}`, why: `${h} is the height of both parts. It multiplies ${k} too, not only x.`, step: 1 },
          { value: `x + ${h + k}`, why: "Area uses multiplication: height times width. Adding the sides does not give an area.", step: 0 },
          { value: cx(h * k), why: `${h} × ${k} is the area of the second part only. The first part needs ${h} × x, and then the two areas are added.`, step: 1 },
        ],
        [`the ${c.thing} is ${h} ${c.unit} one way, and the other way is x + ${k}`, `area = ${h} × (x + ${k})`, `the answer is ${right}`]
      );
    }
    const right = `${cx(h)} + ${h * k}`;
    return mcCard(
      `${story} Which expression adds the area of each part to give the area of the whole ${c.thing}?`,
      `Each part has the same height, ${h}. Find the area of each part, then add.`,
      right,
      [
        { value: `${cx(h)} + ${k}`, why: `The second part is ${h} tall too, so its area is ${h} × ${k}, not ${k}.`, step: 1 },
        { value: `(${h} + ${k})x`, why: `The heights do not add up with the widths. Each part is ${h} tall, so its area is ${h} times its width.`, step: 0 },
        { value: `x + ${h * k}`, why: `The first part is ${h} tall too, so its area is ${h} × x.`, step: 1 },
      ],
      [`first part: ${h} × x = ${cx(h)}`, `second part: ${h} × ${k} = ${h * k}`, `add the two areas: ${right}`]
    );
  }

  if (kind === 2) {
    const c = pick(COST_CTX);
    const a2 = randInt(3, 9);
    let k = randInt(2, 9);
    while (k === a2) k = randInt(2, 9);
    const right = `${a2}(x + ${k})`;
    return mcCard(
      `${c.story(a2, k)} ${c.q(a2)}`,
      `One person pays x + ${k}. There are ${a2} of them.`,
      right,
      [
        { value: `${cx(a2)} + ${k}`, why: `The $${k} is paid by each of the ${a2} people, not only once.`, step: 1 },
        { value: `x + ${a2} + ${k}`, why: "Adding the number of people does not give a cost. Every person pays the same, so multiply.", step: 1 },
        { value: `x + ${a2 * k}`, why: `Each of the ${a2} people also pays x, so x is multiplied by ${a2} too.`, step: 1 },
      ],
      [`one person pays x + ${k} dollars`, `${a2} people pay ${a2} × (x + ${k})`, `the answer is ${right}`]
    );
  }

  if (kind === 3) {
    // Expand.
    const a2 = randInt(2, 9);
    let k = randInt(2, 9);
    while (a2 + k === a2 * k) k = randInt(2, 9);
    if (randInt(0, 1) === 0) {
      return mcCard(
        `Which expression is equal to ${a2}(x + ${k})?`,
        `Multiply ${a2} by each part inside the brackets: x and ${k}.`,
        `${cx(a2)} + ${a2 * k}`,
        [
          { value: `${cx(a2)} + ${k}`, why: `${a2} multiplies both parts in the brackets, so ${k} becomes ${a2} × ${k}.`, step: 1 },
          { value: cx(a2 + k), why: "Adding the numbers is not the same as multiplying them across the brackets.", step: 1 },
          { value: `${cx(a2)} + ${a2 + k}`, why: `The second part needs ${a2} × ${k}, not ${a2} + ${k}.`, step: 1 },
        ],
        [`${a2}(x + ${k}) means ${a2} groups of x + ${k}`, `${a2} × x = ${cx(a2)} and ${a2} × ${k} = ${a2 * k}`, `${a2}(x + ${k}) = ${cx(a2)} + ${a2 * k}`]
      );
    }
    let b2 = randInt(2, 5);
    while (a2 + b2 === a2 * b2) b2 = randInt(2, 5);
    return mcCard(
      `Which expression is equal to ${a2}(${cx(b2)} + ${k})?`,
      `Multiply ${a2} by each part inside the brackets: ${cx(b2)} and ${k}.`,
      `${cx(a2 * b2)} + ${a2 * k}`,
      [
        { value: `${cx(a2 * b2)} + ${k}`, why: `${a2} multiplies both parts in the brackets, so ${k} becomes ${a2} × ${k}.`, step: 1 },
        { value: `${cx(a2 + b2)} + ${a2 * k}`, why: `Multiply ${a2} by ${b2}x. Do not add ${a2} to ${b2}.`, step: 1 },
        { value: `${cx(a2 * b2)} + ${a2 + k}`, why: `The second part needs ${a2} × ${k}, not ${a2} + ${k}.`, step: 1 },
      ],
      [`${a2}(${cx(b2)} + ${k}) means ${a2} groups of ${cx(b2)} + ${k}`, `${a2} × ${cx(b2)} = ${cx(a2 * b2)} and ${a2} × ${k} = ${a2 * k}`, `${a2}(${cx(b2)} + ${k}) = ${cx(a2 * b2)} + ${a2 * k}`]
    );
  }

  if (kind === 4) {
    // Factor out a common factor.
    const g = randInt(2, 9);
    let m = randInt(2, 5);
    let n = randInt(2, 9);
    while (gcd(m, n) !== 1 || m === g) {
      m = randInt(2, 5);
      n = randInt(2, 9);
    }
    const A = g * m;
    const B = g * n;
    const right = `${g}(${cx(m)} + ${n})`;
    return mcCard(
      `Which expression is equal to ${cx(A)} + ${B}?`,
      `Find a number that goes into both ${A} and ${B}. Take it out the front and put what is left in brackets.`,
      right,
      [
        { value: `${g}(${cx(m)} + ${B})`, why: `${g} goes into ${B} too. Divide both terms by ${g}.`, step: 1 },
        { value: `${m}(${cx(g)} + ${n})`, why: `That multiplies out to ${cx(m * g)} + ${m * n}. Check the second term.`, step: 2 },
        { value: `${A}(x + ${n})`, why: `${A} does not go into ${B}. Take out a number that divides both terms.`, step: 1 },
      ],
      [`${A} and ${B} both divide by ${g}`, `${cx(A)} ÷ ${g} = ${cx(m)} and ${B} ÷ ${g} = ${n}`, `${cx(A)} + ${B} = ${right}`]
    );
  }

  if (kind === 5) {
    if (randInt(0, 2) === 0) {
      const k = randInt(3, 6);
      const rep = Array(k).fill("x").join(" + ");
      return mcCard(
        `Which expression is equal to ${rep}?`,
        "Count how many x's are added together.",
        cx(k),
        [
          { value: `x + ${k}`, why: `The x is added ${k} times. That is ${k} groups of x, not x plus ${k}.`, step: 0 },
          { value: `x${sup(k)}`, why: `An exponent means multiplying. Here x is added ${k} times.`, step: 1 },
          { value: cx(k - 1), why: `Count the x's, not the plus signs. There are ${k} x's.`, step: 0 },
        ],
        [`there are ${k} x's being added`, `adding the same thing ${k} times is multiplying by ${k}`, `${rep} = ${cx(k)}`]
      );
    }
    let a2 = randInt(2, 8), b2 = randInt(2, 8), c2 = randInt(2, 9), d2 = randInt(2, 9);
    while (a2 + b2 === a2 * b2 || c2 + d2 === c2 * d2 || a2 + b2 === c2 + d2) {
      a2 = randInt(2, 8);
      b2 = randInt(2, 8);
      c2 = randInt(2, 9);
      d2 = randInt(2, 9);
    }
    const shown = randInt(0, 1) === 0 ? `${cx(a2)} + ${c2} + ${cx(b2)} + ${d2}` : `${c2} + ${cx(a2)} + ${d2} + ${cx(b2)}`;
    return mcCard(
      `Which expression is equal to ${shown}?`,
      "Add the x terms together, and add the plain numbers together.",
      `${cx(a2 + b2)} + ${c2 + d2}`,
      [
        { value: cx(a2 + b2 + c2 + d2), why: "Only the terms with x can be added into one x term. The plain numbers stay plain numbers.", step: 1 },
        { value: `${cx(a2 * b2)} + ${c2 + d2}`, why: `${cx(a2)} + ${cx(b2)} means ${a2} x's and ${b2} x's, so add the numbers: ${a2} + ${b2}.`, step: 1 },
        { value: `${cx(c2 + d2)} + ${a2 + b2}`, why: `The x terms are ${cx(a2)} and ${cx(b2)}. The plain numbers are ${c2} and ${d2}.`, step: 1 },
      ],
      [`x terms: ${cx(a2)} and ${cx(b2)}, plain numbers: ${c2} and ${d2}`, `${a2}x + ${b2}x = ${cx(a2 + b2)} and ${c2} + ${d2} = ${c2 + d2}`, `${shown} = ${cx(a2 + b2)} + ${c2 + d2}`]
    );
  }

  if (kind === 6) {
    // Combine like terms in a story.
    const c = pick(BAG_CTX);
    const a2 = randInt(2, 8), c2 = randInt(2, 8);
    let b2 = randInt(2, 9), d2 = randInt(2, 9);
    while (a2 + c2 === b2 + d2) {
      b2 = randInt(2, 9);
      d2 = randInt(2, 9);
    }
    return mcCard(
      `${c.story(a2, b2, c2, d2)} ${c.q}`,
      "Add the full containers together, and add the loose ones together. A full container holds x.",
      `${cx(a2 + c2)} + ${b2 + d2}`,
      [
        { value: cx(a2 + b2 + c2 + d2), why: "Loose items are single items. Only the full containers hold x each.", step: 1 },
        { value: `${cx(b2 + d2)} + ${a2 + c2}`, why: "The full containers are the ones multiplied by x. The loose ones are added on their own.", step: 1 },
        { value: cx(a2 + c2), why: "That leaves out the loose items. They count too.", step: 2 },
      ],
      [`full containers: ${a2} + ${c2} = ${a2 + c2}, each holding x`, `loose items: ${b2} + ${d2} = ${b2 + d2}`, `all together: ${cx(a2 + c2)} + ${b2 + d2}`]
    );
  }

  if (kind === 7) {
    // Which pair is equal for every x.
    const a2 = randInt(2, 8);
    let b2 = randInt(2, 8);
    while (a2 + b2 === a2 * b2) b2 = randInt(2, 8);
    const k = randInt(3, 5);
    const rep = Array(k).fill("x").join(" + ");
    const equal: [string, string][] = [
      [`${a2}(x + ${b2})`, `${cx(a2)} + ${a2 * b2}`],
      [`${cx(a2)} + ${cx(b2)}`, cx(a2 + b2)],
      [rep, cx(k)],
      [`x + ${a2}`, `${a2} + x`],
    ];
    const unequal: { pair: [string, string]; why: string }[] = [
      { pair: [`${a2}(x + ${b2})`, `${cx(a2)} + ${b2}`], why: `Try x = 1: ${a2}(1 + ${b2}) is ${a2 * (1 + b2)}, and ${cx(a2)} + ${b2} is ${a2 + b2}. They are not equal.` },
      { pair: [`${cx(a2)} + ${cx(b2)}`, cx(a2 * b2)], why: `Try x = 1: ${a2} + ${b2} is ${a2 + b2}, and ${a2 * b2} is not. ${a2} x's plus ${b2} x's is ${a2 + b2} x's.` },
      { pair: [rep, `x + ${k}`], why: `Try x = 2: ${rep.replace(/x/g, "2")} is ${2 * k}, and 2 + ${k} is ${2 + k}. They are not equal.` },
      { pair: [`${cx(a2)} + ${b2}`, cx(a2 + b2)], why: `Try x = 2: ${2 * a2} + ${b2} is ${2 * a2 + b2}, and ${a2 + b2} x's is ${2 * (a2 + b2)}. They are not equal.` },
      { pair: [`x + ${a2}`, cx(a2)], why: `Try x = 2: 2 + ${a2} is ${2 + a2}, and ${a2} × 2 is ${2 * a2}. They are not equal.` },
    ];
    const good = pick(equal);
    const bads: { pair: [string, string]; why: string }[] = [];
    const pool = [...unequal];
    while (bads.length < 3) bads.push(pool.splice(randInt(0, pool.length - 1), 1)[0]);
    const text = ([u, v]: [string, string]) => `${u} and ${v}`;
    return mcCard(
      "Which pair of expressions has the same value for every value of x?",
      "Try a few values of x in both expressions. A pair that is equal always matches.",
      text(good),
      bads.map((b) => ({ value: text(b.pair), why: b.why, step: 1 })),
      [`try different values of x in each pair and compare the two values`, `${good[0]} and ${good[1]} match for every x, because they are the same amount written two ways`, `the answer is ${text(good)}`]
    );
  }

  if (kind === 8) {
    const c = pick(AREA_NUM);
    const h = randInt(3, 9);
    let a2 = randInt(2, 9);
    let b2 = randInt(2, 9);
    while (a2 === b2 || a2 === h || b2 === h) {
      a2 = randInt(2, 9);
      b2 = randInt(2, 9);
    }
    const area = h * (a2 + b2);
    return numCard(
      `${c.dim(h)} ${c.splitNum(a2, b2)} What is the total area of the ${c.thing} in square ${c.unit}?`,
      `Find the area of each part (${h} times its width), then add. Or add the widths first and multiply once.`,
      area,
      [
        trap(h * a2, "That is the area of only one part. Add the area of the other part too.", 1),
        trap(h + a2 + b2, "Area needs multiplying. Adding the sides does not give an area.", 1),
        trap(h * a2 + b2, `Both parts are ${h} tall. The second part's area is ${h} × ${b2}, not ${b2}.`, 1),
      ],
      [`first part: ${h} × ${a2} = ${h * a2}`, `second part: ${h} × ${b2} = ${h * b2}`, `total: ${h * a2} + ${h * b2} = ${area} square ${c.unit}`]
    );
  }

  if (kind === 9) {
    const k = pick(KITS);
    const g = randInt(2, 6);
    const m = randInt(2, 6);
    let n = randInt(2, 9);
    while (n === m) n = randInt(2, 9);
    const A = g * m;
    const B = g * n;
    return numCard(
      `A teacher puts ${A} ${k.a} and ${B} ${k.b} into ${g} equal ${k.g}, using every item. So ${A} + ${B} = ${g}(? + ${n}). How many ${k.a} go in each one?`,
      `Every one of the ${g} groups gets the same number of ${k.a}. Share ${A} equally.`,
      m,
      [
        trap(A, `${A} is all of the ${k.a}. They are shared among ${g} groups.`, 1),
        trap(A - g, `Sharing equally means dividing ${A} by ${g}, not subtracting.`, 1),
        trap(g, `${g} is the number of groups. The question asks how many ${k.a} go in each one.`, 1),
      ],
      [`every one of the ${g} ${k.g} gets the same share of the ${k.a}, so divide ${A} by ${g}`, `${A} ÷ ${g} = ${m}, and for the ${k.b}: ${B} ÷ ${g} = ${n}`, `${A} + ${B} = ${g}(${m} + ${n}), so ${m} ${k.a} go in each one`]
    );
  }

  // kind 10: two equal expressions, evaluate.
  const a2 = randInt(3, 9);
  let k = randInt(2, 9);
  while (k === a2) k = randInt(2, 9);
  const v = randInt(2, 12);
  const total = a2 * (v + k);
  const ctx = pick([
    `Each of ${a2} students pays x dollars for a ticket and $${k} for a snack.`,
    `Each of ${a2} friends buys a hat for x dollars and a pin for $${k}.`,
  ]);
  return numCard(
    `${ctx} The total cost is ${a2}(x + ${k}) or ${a2}x + ${a2 * k}. Find the total cost in dollars when x = ${v}.`,
    `Put ${v} in place of x. The two expressions give the same answer, so use whichever one you like.`,
    total,
    [
      trap(a2 * v + k, `The $${k} is paid by each of the ${a2} people. Multiply it by ${a2} too.`, 1),
      trap(a2 + v + k, "Adding does not find the total cost. Each person pays, so multiply by the number of people.", 1),
      trap(v + a2 * k, `x is paid by each of the ${a2} people too, so multiply it by ${a2}.`, 1),
    ],
    [`use ${a2}(x + ${k}) with x = ${v}: ${a2}(${v} + ${k})`, `${v} + ${k} = ${v + k}, then ${a2} × ${v + k}`, `the total is ${total} dollars (check: ${a2 * v} + ${a2 * k} = ${total})`]
  );
}

/* ═══════════════════════════ Exponents and evaluating ═════════════════════ */

const FEE_CTX = [
  { intro: (f: number, r: number) => `A gym charges a $${f} joining fee plus ${money(r)} for each class.`, v: "c", things: "classes", thing: "class", inExp: "A gym's cost" },
  { intro: (f: number, r: number) => `Skate rental costs a $${f} fee plus ${money(r)} for each hour.`, v: "h", things: "hours", thing: "hour", inExp: "The skate rental cost" },
  { intro: (f: number, r: number) => `A taxi charges a $${f} starting fee plus ${money(r)} for each mile.`, v: "m", things: "miles", thing: "mile", inExp: "A taxi fare" },
  { intro: (f: number, r: number) => `A music app charges a $${f} signup fee plus ${money(r)} for each song.`, v: "s", things: "songs", thing: "song", inExp: "A music app's cost" },
  { intro: (f: number, r: number) => `A bike shop charges a $${f} safety check plus ${money(r)} for each hour of rental.`, v: "h", things: "hours", thing: "hour", inExp: "A bike rental's cost" },
];

/** A fee-plus-rate situation with its numbers. */
function feeRate(rates?: number[]): { c: (typeof FEE_CTX)[number]; fee: number; rate: number; intro: string } {
  const c = pick(FEE_CTX);
  const fee = randInt(2, 20);
  let rate = rates ? pick(rates) : randInt(2, 9);
  while (rate === fee) rate = rates ? pick(rates) : randInt(2, 9);
  return { c, fee, rate, intro: c.intro(fee, rate) };
}

type Op = { expr: string; val: number; wrongs: { v: number; why: string }[] };

/** An expression to evaluate, with the answers the wrong order gives. */
function opExpr(): Op {
  const t = randInt(0, 7);
  const A = randInt(2, 20), B = randInt(2, 9), C = randInt(2, 9), D = randInt(2, 9);
  if (t === 0) return { expr: `${A} + ${B} × ${C}`, val: A + B * C, wrongs: [{ v: (A + B) * C, why: `Multiply first: ${B} × ${C} comes before the addition.` }] };
  if (t === 1) {
    const big = B * C + randInt(2, 15);
    return { expr: `${big} − ${B} × ${C}`, val: big - B * C, wrongs: [{ v: (big - B) * C, why: `Multiply first: ${B} × ${C} comes before the subtraction.` }] };
  }
  if (t === 2) return { expr: `(${A} + ${B}) × ${C}`, val: (A + B) * C, wrongs: [{ v: A + B * C, why: `The brackets come first: ${A} + ${B}, then multiply by ${C}.` }] };
  if (t === 3) {
    return { expr: `${A} + ${B}${sup(2)}`, val: A + B * B, wrongs: [{ v: (A + B) * (A + B), why: `The exponent goes with ${B} only: ${B}${sup(2)} = ${B * B}. Then add ${A}.` }, { v: A + 2 * B, why: `${B}${sup(2)} means ${B} × ${B}, not ${B} × 2.` }] };
  }
  if (t === 4) {
    return { expr: `${A} × ${B}${sup(2)}`, val: A * B * B, wrongs: [{ v: A * B * A * B, why: `The exponent goes with ${B} only: ${B}${sup(2)} = ${B * B}. Then multiply by ${A}.` }, { v: A * B * 2, why: `${B}${sup(2)} means ${B} × ${B}, not ${B} × 2.` }] };
  }
  if (t === 5) {
    const m = randInt(2, 8);
    return { expr: `${A} + ${C * m} ÷ ${C}`, val: A + m, wrongs: [{ v: r3((A + C * m) / C), why: `Divide first: ${C * m} ÷ ${C} comes before the addition.` }] };
  }
  if (t === 6) {
    const d = randInt(2, 6);
    const total = d * randInt(2, 8);
    const a1 = randInt(2, total - 2);
    return { expr: `(${a1} + ${total - a1}) ÷ ${d}`, val: total / d, wrongs: [{ v: r3(a1 + (total - a1) / d), why: `The brackets come first: ${a1} + ${total - a1}, then divide by ${d}.` }] };
  }
  return { expr: `${A} × ${B} + ${C} × ${D}`, val: A * B + C * D, wrongs: [{ v: (A * B + C) * D, why: "Do both multiplications first, then add. Do not work only from left to right." }] };
}

const TABLES = [
  { x: "Songs", xl: "n", y: "Cost ($)", yl: "C", yWhat: "cost in dollars", what: "the cost of", u: "songs", intro: "A music app's prices for songs." },
  { x: "Hours", xl: "h", y: "Cost ($)", yl: "C", yWhat: "cost in dollars", what: "the cost of", u: "hours", intro: "A bike shop's prices for rentals." },
  { x: "Boxes", xl: "b", y: "Cookies", yl: "k", yWhat: "number of cookies", what: "the number of cookies in", u: "boxes", intro: "A bakery's cookie boxes." },
  { x: "Weeks", xl: "w", y: "Savings ($)", yl: "S", yWhat: "savings in dollars", what: "the savings after", u: "weeks", intro: "Maya's savings jar." },
];

function exponentCard(i: number): PracticeProblem {
  const kind = i % 13;

  if (kind === 0) {
    // A power in a situation.
    const c = randInt(0, 3);
    let b = 0, n = 0, story = "", unit = "";
    if (c === 0) {
      b = randInt(3, 15);
      n = 2;
      story = `A square patio has ${b}-foot sides. Its area in square feet is ${b}${sup(2)}.`;
      unit = "square feet";
    } else if (c === 1) {
      b = randInt(2, 9);
      n = 3;
      story = `A cube-shaped box has edges that are ${b} inches long. Its volume in cubic inches is ${b}${sup(3)}.`;
      unit = "cubic inches";
    } else if (c === 2) {
      b = 2;
      n = randInt(4, 9);
      story = `A made-up video gets 2 times as many views every hour, starting from 1 view. After ${n} hours it has 2${sup(n)} views.`;
      unit = "views";
    } else {
      b = 3;
      n = randInt(3, 5);
      story = `A made-up plant colony triples in size every day, starting from 1 plant. After ${n} days it has 3${sup(n)} plants.`;
      unit = "plants";
    }
    const val = b ** n;
    const prod = Array(n).fill(b).join(" × ");
    return numCard(
      `${story} What is ${b}${sup(n)}?`,
      `${b}${sup(n)} means ${b} is multiplied by itself ${n} times.`,
      val,
      [
        trap(b * n, `${b}${sup(n)} does not mean ${b} × ${n}. It means ${b} multiplied by itself ${n} times.`, 0),
        trap(b + n, "An exponent is repeated multiplication, not addition.", 0),
        trap(n ** b, `The base is ${b} and the exponent is ${n}. The ${n} tells how many times ${b} is used.`, 0),
      ],
      [`${b}${sup(n)} means ${prod}`, `multiply step by step: ${Array.from({ length: n - 1 }, (_, k) => b ** (k + 2)).join(", then ")}`, `${b}${sup(n)} = ${val} ${unit}`]
    );
  }

  if (kind === 1) {
    // Which is the same as b^n?
    const b = randInt(2, 6);
    let n = randInt(2, 5);
    while (n === b || n ** b === b ** n) n = randInt(2, 5);
    const rep = (x: number, k: number) => Array(k).fill(x).join(" × ");
    return mcCard(
      `Which is the same as ${b}${sup(n)}?`,
      `The exponent ${n} tells how many times ${b} is a factor.`,
      rep(b, n),
      [
        { value: `${b} × ${n}`, why: `${b} × ${n} uses ${b} only once. ${b}${sup(n)} uses ${b} as a factor ${n} times.`, step: 0 },
        { value: Array(n).fill(b).join(" + "), why: "That is repeated addition. An exponent is repeated multiplication.", step: 0 },
        { value: rep(n, b), why: `The base ${b} is the number that repeats, and the exponent ${n} says how many times.`, step: 0 },
      ],
      [`the exponent ${n} says to use ${b} as a factor ${n} times`, `${b}${sup(n)} = ${rep(b, n)}`, `the value is ${b ** n}`]
    );
  }

  if (kind === 2) {
    // Write a product with an exponent.
    const b = randInt(2, 9);
    let n = randInt(3, 5);
    while (n === b || n ** b === b ** n) n = randInt(3, 5);
    const prod = Array(n).fill(b).join(" × ");
    return mcCard(
      `Which shows ${prod} written with an exponent?`,
      "Which number is being multiplied, and how many times does it appear?",
      `${b}${sup(n)}`,
      [
        { value: `${n}${sup(b)}`, why: `${b} is the number being multiplied, so it is the base. The exponent ${n} counts how many ${b}'s there are.`, step: 0 },
        { value: `${b} × ${n}`, why: `That uses ${b} only once. The product has ${n} factors of ${b}.`, step: 0 },
        { value: `${b}${sup(n - 1)}`, why: `Count the ${b}'s, not the multiplication signs. There are ${n} ${b}'s.`, step: 0 },
      ],
      [`the number being multiplied is ${b}, so ${b} is the base`, `${b} appears ${n} times, so the exponent is ${n}`, `${prod} = ${b}${sup(n)}`]
    );
  }

  if (kind === 3) {
    // Order of operations, no story.
    const o = opExpr();
    return numCard(
      `What is the value of ${o.expr}?`,
      "Brackets first, then exponents, then multiplying and dividing, then adding and subtracting.",
      o.val,
      o.wrongs.map((w) => trap(w.v, w.why, 1)),
      ["order of operations: brackets, exponents, multiply and divide, then add and subtract", `${o.expr}: work out the part that comes first`, `the value is ${o.val}`]
    );
  }

  if (kind === 4) {
    // Order of operations in a situation.
    const N = pick(NAMES);
    const c = randInt(0, 3);
    const a2 = randInt(2, 8), b2 = randInt(2, 9), c2 = randInt(2, 9), d2 = randInt(2, 9);
    if (c === 0) {
      return numCard(
        `${N} buys ${a2} packs of cards for $${b2} each and one poster for $${c2}. What is the value of ${a2} × ${b2} + ${c2}, the total cost in dollars?`,
        "Multiply before you add.",
        a2 * b2 + c2,
        [trap(a2 * (b2 + c2), `The packs cost ${a2} × ${b2}. The poster is added after, not before.`, 1)],
        [`the packs cost ${a2} × ${b2} = ${a2 * b2} dollars`, `add the poster: ${a2 * b2} + ${c2}`, `the total is ${a2 * b2 + c2} dollars`]
      );
    }
    if (c === 1) {
      return numCard(
        `A store sells ${a2} shirts for $${b2} each and ${c2} hats for $${d2} each. What is the value of ${a2} × ${b2} + ${c2} × ${d2}, the total sales in dollars?`,
        "Do both multiplications first, then add the two results.",
        a2 * b2 + c2 * d2,
        [trap((a2 * b2 + c2) * d2, "Multiplying comes before adding. Do both multiplications, then add.", 1)],
        [`shirts: ${a2} × ${b2} = ${a2 * b2} dollars`, `hats: ${c2} × ${d2} = ${c2 * d2} dollars`, `add: ${a2 * b2} + ${c2 * d2} = ${a2 * b2 + c2 * d2} dollars`]
      );
    }
    if (c === 2) {
      return numCard(
        `${a2} boys and ${b2} girls each pay $${c2} to ride a bus to the zoo. What is the value of (${a2} + ${b2}) × ${c2}, the total paid in dollars?`,
        "The brackets say to add the riders first.",
        (a2 + b2) * c2,
        [trap(a2 + b2 * c2, `The brackets mean ${a2} + ${b2} riders first, and every rider pays $${c2}.`, 1)],
        [`riders: ${a2} + ${b2} = ${a2 + b2}`, `each pays $${c2}, so ${a2 + b2} × ${c2}`, `the total is ${(a2 + b2) * c2} dollars`]
      );
    }
    const big = b2 * c2 + randInt(2, 12);
    return numCard(
      `${N} has $${big} and buys ${b2} snacks for $${c2} each. What is the value of ${big} − ${b2} × ${c2}, the dollars left?`,
      "Multiply before you subtract.",
      big - b2 * c2,
      [trap((big - b2) * c2, `The snacks cost ${b2} × ${c2}. Take that away from $${big}.`, 1)],
      [`the snacks cost ${b2} × ${c2} = ${b2 * c2} dollars`, `subtract from the money: ${big} − ${b2 * c2}`, `${big - b2 * c2} dollars are left`]
    );
  }

  if (kind === 5) {
    // Evaluate an expression for a value, in a situation.
    const f = randInt(0, 4);
    if (f === 4) {
      const sq = randInt(0, 1) === 0;
      const s = sq ? randInt(3, 12) : randInt(2, 6);
      const n = sq ? 2 : 3;
      const val = s ** n;
      return numCard(
        sq
          ? `A square sticker has sides of s inches. Its area in square inches is given by the expression s${sup(2)}, where s is the side length. What is the area when s = ${s}?`
          : `A cube-shaped box has edges of s inches. Its volume in cubic inches is given by the expression s${sup(3)}, where s is the edge length. What is the volume when s = ${s}?`,
        `Put ${s} in place of s. s${sup(n)} means ${s} is multiplied by itself ${n} times.`,
        val,
        [trap(s * n, `s${sup(n)} is s multiplied by itself ${n} times, not s × ${n}.`, 1), trap(s + n, "An exponent is repeated multiplication, not addition.", 1)],
        [`replace s with ${s}: ${s}${sup(n)}`, `${s}${sup(n)} = ${Array(n).fill(s).join(" × ")}`, `the ${sq ? "area is " + val + " square inches" : "volume is " + val + " cubic inches"}`]
      );
    }
    const dec = f === 3;
    const { c, fee, rate, intro } = feeRate(dec ? [1.5, 2.5, 3.5, 4.5] : undefined);
    const n = dec ? pick([2, 4, 6, 8]) : randInt(3, 12);
    const val = r3(rate * n + fee);
    return numCard(
      `${intro} The cost in dollars is given by the expression ${fmtNum(rate)}${c.v} + ${fee}, where ${c.v} is the number of ${c.things}. What is the cost of ${n} ${c.things}?`,
      `Put ${n} in place of ${c.v}. Multiply first, then add the fee.`,
      val,
      [
        trap(r3(rate * (n + fee)), `The fee is paid once. Multiply ${fmtNum(rate)} by ${n} only, then add ${fee}.`, 1),
        trap(r3(rate + n + fee), `${fmtNum(rate)}${c.v} means ${fmtNum(rate)} times ${c.v}. It is not added.`, 1),
        trap(r3(rate * n), "That leaves out the fee. Add it after multiplying.", 2),
      ],
      [`replace ${c.v} with ${n}: ${fmtNum(rate)} × ${n} + ${fee}`, `multiply first: ${fmtNum(rate)} × ${n} = ${fmtNum(r3(rate * n))}`, `add the fee: ${fmtNum(r3(rate * n))} + ${fee} = ${fmtNum(val)} dollars`]
    );
  }

  if (kind === 6) {
    // Write an expression from words.
    const f = randInt(0, 2);
    if (f === 0) {
      const { c, fee, rate, intro } = feeRate();
      const right = `${rate}${c.v} + ${fee}`;
      return mcCard(
        `${intro} Which expression shows the total cost in dollars of ${c.v} ${c.things}?`,
        `The fee is paid once. The price for each is paid for every ${c.thing}, so it is multiplied by ${c.v}.`,
        right,
        [
          { value: `${fee}${c.v} + ${rate}`, why: `The $${fee} fee is paid only once, and $${rate} is paid for each ${c.thing}. The numbers are swapped.`, step: 0 },
          { value: `(${rate} + ${fee})${c.v}`, why: `The fee is paid once, not for every ${c.thing}.`, step: 0 },
          { value: `${c.v} + ${rate} + ${fee}`, why: `The price for each is multiplied by the number of ${c.things}, not added.`, step: 0 },
        ],
        [`the price for each, $${rate}, is paid ${c.v} times: ${rate}${c.v}`, `the $${fee} fee is paid once: + ${fee}`, `the total cost is ${right} dollars`]
      );
    }
    if (f === 1) {
      const c = randInt(2, 15);
      const t = pick([{ v: "s", what: "stickers" }, { v: "m", what: "marbles" }, { v: "c", what: "cookies" }]);
      const N = pick(NAMES);
      return mcCard(
        `${N} has some ${t.what}. Let ${t.v} be that number. ${N} gives away ${c} of them. Which expression shows how many ${t.what} ${N} has left?`,
        `Giving away means taking away from ${t.v}. Which number does the subtracting start from?`,
        `${t.v} − ${c}`,
        [
          { value: `${c} − ${t.v}`, why: `The subtraction starts from what ${N} has, ${t.v}, not from the amount given away.`, step: 0 },
          { value: `${t.v} + ${c}`, why: "Giving away makes the number smaller, so subtract.", step: 0 },
          { value: `${c}${t.v}`, why: `${c}${t.v} means ${c} times ${t.v}. Nothing is multiplied here.`, step: 0 },
        ],
        [`${N} starts with ${t.v} ${t.what}`, `${N} gives away ${c}, so take away ${c}`, `left: ${t.v} − ${c}`]
      );
    }
    const k = randInt(2, 8);
    const t = pick([{ v: "c", what: "cookies" }, { v: "s", what: "stickers" }, { v: "p", what: "pencils" }]);
    return mcCard(
      `Let ${t.v} be the number of ${t.what}. The ${t.what} are shared equally among ${k} friends. Which expression shows how many ${t.what} each friend gets?`,
      "Sharing equally means dividing. What is divided, and by what?",
      `${t.v} ÷ ${k}`,
      [
        { value: `${k} ÷ ${t.v}`, why: `The ${t.what} are what get divided, so ${t.v} goes first.`, step: 0 },
        { value: `${t.v} − ${k}`, why: "Sharing equally is dividing, not subtracting.", step: 0 },
        { value: `${k}${t.v}`, why: `${k}${t.v} means ${k} times ${t.v}, which gets bigger. Sharing makes each share smaller.`, step: 0 },
      ],
      [`${t.v} ${t.what} are shared among ${k} friends`, "sharing equally is dividing", `each friend gets ${t.v} ÷ ${k}`]
    );
  }

  if (kind === 7) {
    // Write an equation for a relationship.
    if (randInt(0, 1) === 0) {
      const { c, fee, rate, intro } = feeRate();
      const v = c.v;
      const right = `C = ${rate}${v} + ${fee}`;
      return mcCard(
        `${intro} Let ${v} be the number of ${c.things} and C the total cost in dollars. Which equation shows the cost?`,
        `Write the cost C on its own on the left. The right side is the price for each times ${v}, plus the fee.`,
        right,
        [
          { value: `C = ${fee}${v} + ${rate}`, why: `The $${rate} is paid for each ${c.thing}, so it multiplies ${v}. The fee is only added once.`, step: 0 },
          { value: `C = ${rate + fee}${v}`, why: `The fee is paid once. It does not repeat for every ${c.thing}.`, step: 0 },
          { value: `${v} = ${rate}C + ${fee}`, why: `C is the cost, so C should be on its own on the left, with ${v} inside the right side.`, step: 0 },
        ],
        [`the price for each is $${rate}, so ${v} ${c.things} cost ${rate}${v}`, `the fee is $${fee}, paid once`, `C = ${rate}${v} + ${fee}`]
      );
    }
    const k = randInt(2, 9);
    const t = pick([{ v: "n", what: "packs of gum", each: "pack" }, { v: "t", what: "tickets", each: "ticket" }, { v: "b", what: "books", each: "book" }]);
    return mcCard(
      `Each ${t.each} costs $${k}. Let ${t.v} be the number of ${t.what} bought and C the total cost in dollars. Which equation shows the cost?`,
      `The cost is $${k} for each one, so it is ${k} times the number bought.`,
      `C = ${k}${t.v}`,
      [
        { value: `${t.v} = ${k}C`, why: `C is the cost, so C should be on its own on the left, with ${t.v} inside the right side.`, step: 0 },
        { value: `C = ${t.v} + ${k}`, why: `Each ${t.each} costs $${k}, so the cost is multiplied, not added.`, step: 0 },
        { value: `C = ${t.v} ÷ ${k}`, why: "The cost gets bigger when more are bought, so it is multiplied, not divided.", step: 0 },
      ],
      [`each ${t.each} costs $${k}`, `${t.v} of them cost ${k} × ${t.v}`, `C = ${k}${t.v}`]
    );
  }

  if (kind === 8 || kind === 9) {
    // A table of values.
    const T = pick(TABLES);
    const A = randInt(2, 9);
    const B = pick([0, 0, 2, 3, 5, 6, 8, 10]);
    const xs = [1, 2, 3, 4];
    const ys = xs.map((x) => A * x + B);
    const table = promptTable([
      { label: `${T.x} (${T.xl})`, cells: xs },
      { label: T.y, cells: ys },
    ]);
    if (kind === 8) {
      const n = randInt(6, 12);
      const val = A * n + B;
      return numCard(
        `${T.intro} ${table} The pattern keeps going. What is ${T.what} ${n} ${T.u}?`,
        "Look at how much the bottom row goes up each time the top row goes up by 1. Keep that pattern going.",
        val,
        [
          trap(ys[3] + (n - 4), `The bottom row goes up by ${A} each step, not by 1.`, 1),
          B > 0 && trap(r3((A + B) * n), `The starting amount of ${B} is only counted once, not for every step.`, 2),
          trap(n + A, `The bottom row is not found by adding ${A} to ${n}. It goes up by ${A} for each step.`, 1),
        ],
        [`the bottom row goes up by ${A} each time the top row goes up by 1`, B === 0 ? `so the rule is ${A} × ${T.xl}` : `so the rule is ${A} × ${T.xl} + ${B} (at ${T.xl} = 1 it gives ${A} + ${B} = ${A + B})`, `for ${n}: ${A} × ${n}${B ? ` + ${B}` : ""} = ${val}`]
      );
    }
    const right = B === 0 ? `${T.yl} = ${A}${T.xl}` : `${T.yl} = ${A}${T.xl} + ${B}`;
    const cands: Wrong[] = [];
    if (B === 0) {
      cands.push({ value: `${T.yl} = ${T.xl} + ${A - 1}`, why: `Try ${T.xl} = 2: ${2 + A - 1}, but the table shows ${ys[1]}. The bottom row goes up by ${A} each step.`, step: 1 });
      cands.push({ value: `${T.yl} = ${A + 1}${T.xl}`, why: `Try ${T.xl} = 1: ${A + 1}, but the table shows ${ys[0]}.`, step: 1 });
      cands.push({ value: `${T.yl} = ${T.xl} + ${A}`, why: `Try ${T.xl} = 2: ${2 + A}, but the table shows ${ys[1]}.`, step: 1 });
    } else {
      cands.push({ value: `${T.yl} = ${B}${T.xl} + ${A}`, why: `Try ${T.xl} = 2: ${2 * B + A}, but the table shows ${ys[1]}. The numbers are swapped.`, step: 1 });
      cands.push({ value: `${T.yl} = ${A + B}${T.xl}`, why: `This matches the first column only. Try ${T.xl} = 2: ${2 * (A + B)}, but the table shows ${ys[1]}.`, step: 1 });
      cands.push({ value: `${T.yl} = ${T.xl} + ${A + B - 1}`, why: `This matches the first column only. Try ${T.xl} = 2: ${2 + A + B - 1}, but the table shows ${ys[1]}.`, step: 1 });
      cands.push({ value: `${T.yl} = ${A}${T.xl} + ${B + 1}`, why: `Try ${T.xl} = 1: ${A + B + 1}, but the table shows ${ys[0]}. The number added is too big.`, step: 1 });
    }
    return mcCard(
      `${T.intro} ${table} Let ${T.xl} be the number of ${T.u} and ${T.yl} the ${T.yWhat}. Which equation fits every column of the table?`,
      "Test each equation on more than one column. The right one works for all of them.",
      right,
      cands,
      [`the bottom row goes up by ${A} each time ${T.xl} goes up by 1, so the rule starts with ${A}${T.xl}`, B === 0 ? `at ${T.xl} = 1 the value is ${A}, so nothing is added` : `at ${T.xl} = 1 the value is ${A + B}, which is ${A} + ${B}, so ${B} is added`, `test ${T.xl} = 4: ${A * 4 + B} matches the table, so ${right}`]
    );
  }

  if (kind === 10) {
    // What a number in an expression means.
    const { c, fee, rate } = feeRate();
    const expr = `${rate}${c.v} + ${fee}`;
    const story = `${c.inExp} in dollars for ${c.v} ${c.things} is given by ${expr}.`;
    if (randInt(0, 1) === 0) {
      return mcCard(
        `${story} What does the ${rate} tell you?`,
        `${rate} is multiplied by ${c.v}, the number of ${c.things}. What is it paid for?`,
        `The cost of each ${c.thing}: $${rate}`,
        [
          { value: `A one-time fee of $${rate}`, why: `The one-time fee is the number added at the end, which is ${fee}. ${rate} is multiplied by ${c.v}.`, step: 0 },
          { value: `The number of ${c.things}`, why: `The number of ${c.things} is the letter ${c.v}. ${rate} is a number in front of it.`, step: 0 },
          { value: `The total cost of all the ${c.things}`, why: `The total is the whole expression ${expr}. ${rate} is only one part of it.`, step: 0 },
        ],
        [`${rate}${c.v} means ${rate} times ${c.v}`, `${c.v} is the number of ${c.things}, so ${rate} is paid for each one`, `${rate} is the cost of each ${c.thing}`]
      );
    }
    return mcCard(
      `${story} What does the ${fee} tell you?`,
      `${fee} is added on its own and is not multiplied by ${c.v}. What would be paid only once?`,
      `A one-time fee of $${fee}, no matter how many ${c.things}`,
      [
        { value: `The cost of each ${c.thing}: $${fee}`, why: `The cost of each ${c.thing} is the number multiplied by ${c.v}, which is ${rate}.`, step: 0 },
        { value: `The number of ${c.things}`, why: `The number of ${c.things} is the letter ${c.v}.`, step: 0 },
        { value: `The total cost of all the ${c.things}`, why: `The total is the whole expression ${expr}. ${fee} is only one part of it.`, step: 0 },
      ],
      [`${fee} is added and is not multiplied by ${c.v}`, `so it does not change when the number of ${c.things} changes`, `${fee} is a one-time fee`]
    );
  }

  if (kind === 11) {
    // Dependent and independent variables.
    const { c, fee, rate, intro } = feeRate();
    const v = c.v;
    const eq = `C = ${rate}${v} + ${fee}`;
    const dep = randInt(0, 1) === 0;
    const base = `${intro} The equation ${eq} gives the cost C in dollars for ${v} ${c.things}.`;
    const cC = "C, the total cost";
    const vV = `${v}, the number of ${c.things}`;
    if (dep) {
      return mcCard(
        `${base} Which variable is the dependent variable, the one that depends on the other?`,
        `One of them is set by choosing the number of ${c.things}. The other one follows from that choice.`,
        `${cC}: its value depends on ${v}`,
        [
          { value: `${vV}: its value depends on C`, why: `You choose the number of ${c.things} first. The cost comes from it, so the cost is the one that depends.`, step: 0 },
          { value: "Both: each depends on the other equally", why: `The equation tells you how to get C from ${v}. It is not the same both ways.`, step: 0 },
          { value: "Neither: the numbers in the equation never change", why: `The numbers ${rate} and ${fee} stay put, and C still changes when ${v} changes.`, step: 0 },
        ],
        [`you can pick any number of ${c.things} for ${v}`, `then C is found from it: ${eq}`, "so C, the cost, is the dependent variable"]
      );
    }
    return mcCard(
      `${base} Which variable is the independent variable, the one you can choose freely?`,
      `You can choose how many ${c.things} to buy. What follows from that choice?`,
      `${vV}: you choose it`,
      [
        { value: `${cC}: you choose it`, why: "The cost is found from the number bought. You do not pick the cost first.", step: 0 },
        { value: "Both: you can choose either one freely", why: `Once ${v} is chosen, the equation fixes C. You cannot choose both.`, step: 0 },
        { value: "Neither: the equation fixes them both", why: `You can pick any number of ${c.things}. Only then is the cost fixed.`, step: 0 },
      ],
      [`you can pick any number of ${c.things} for ${v}`, `then C is found from it: ${eq}`, `so ${v}, the number of ${c.things}, is the independent variable`]
    );
  }

  // kind 12: vocabulary of an expression.
  const a2 = randInt(2, 9);
  let c2 = randInt(2, 9);
  while (c2 === a2) c2 = randInt(2, 9);
  const v = pick(["x", "n", "y", "t"]);
  return mcCard(
    `A coefficient is the number multiplied by a variable. In the expression ${a2}${v} + ${c2}, what is the coefficient of ${v}?`,
    `Look for the number that is stuck to the letter ${v} and multiplies it.`,
    String(a2),
    [
      { value: String(c2), why: `${c2} is added on its own. It is not multiplied by ${v}, so it is not the coefficient.`, step: 0 },
      { value: String(a2 + c2), why: `The coefficient is only the number multiplying ${v}. Do not add the two numbers.`, step: 0 },
      { value: String(a2 * c2), why: `${a2} and ${c2} are not multiplied together. ${a2} multiplies ${v}, and ${c2} is added.`, step: 0 },
    ],
    [`${a2}${v} means ${a2} times ${v}`, `${c2} is added on its own and is not multiplied by ${v}`, `the coefficient of ${v} is ${a2}`]
  );
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-one-step-equations": (seeds) => fillToCount("p6-one-step-equations", seeds, PROBLEMS_PER_SKILL, (i) => oneStepCard(i)),
  "p6-equivalent-expressions": (seeds) => fillToCount("p6-equivalent-expressions", seeds, PROBLEMS_PER_SKILL, (i) => expressionCard(i)),
  "p6-exponents-expressions": (seeds) => fillToCount("p6-exponents-expressions", seeds, PROBLEMS_PER_SKILL, (i) => exponentCard(i)),
};
