import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, fmtNum, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 3, Unit Rates and Percentages. Every card sits in a small
   real situation (a recipe, a trip, a store, a team). Units are named and
   singular or plural as they should be. No negative numbers here. */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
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

type Wrong = { value: string; why: string; step?: number };

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").toLowerCase() === b.replace(/\s+/g, "").toLowerCase();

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

function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], explanation: string): PracticeProblem {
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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | null)[], explanation: string): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation };
}

/** Rounds away float dust: 0.1 * 3 and friends. */
const clean = (x: number) => Math.round(x * 1e6) / 1e6;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const money = (cents: number) => (cents % 100 === 0 ? `$${cents / 100}` : `$${(cents / 100).toFixed(2)}`);
const dollars = (cents: number) => clean(cents / 100);
const r2 = (x: number) => Math.round(x * 100) / 100;

/* ═══════════════════════════════════════════════════════════════════════
   Converting Units
   ═══════════════════════════════════════════════════════════════════════ */

interface U {
  s: string;
  p: string;
}
const U = (s: string, p: string): U => ({ s, p });
const qty = (n: number, u: U) => `${fmtNum(n)} ${n === 1 ? u.s : u.p}`;

const YARD = U("yard", "yards");
const FOOT = U("foot", "feet");
const INCH = U("inch", "inches");
const QUART = U("quart", "quarts");
const CUP = U("cup", "cups");
const GALLON = U("gallon", "gallons");
const KG = U("kilogram", "kilograms");
const GRAM = U("gram", "grams");
const METER = U("meter", "meters");
const CM = U("centimeter", "centimeters");
const MM = U("millimeter", "millimeters");
const LITER = U("liter", "liters");
const ML = U("milliliter", "milliliters");
const KM = U("kilometer", "kilometers");
const POUND = U("pound", "pounds");
const OUNCE = U("ounce", "ounces");
const HOUR = U("hour", "hours");
const MINUTE = U("minute", "minutes");
const SECOND = U("second", "seconds");

interface Ctx {
  t: (q: string, name: string) => string;
  lo: number;
  hi: number;
}

interface Pair {
  big: U;
  small: U;
  f: number;
  /** Whole tenths of the big unit are fine (metric units). */
  tenths?: boolean;
  ctx: Ctx[];
  /** What a student making a table is converting. */
  thing: string;
  /** Two people, one measuring in the big unit and one in the small unit. */
  cmp: { say: (name: string, q: string) => string; ask: string; lo: number; hi: number };
}

const PAIRS: Pair[] = [
  {
    big: YARD, small: FOOT, f: 3, thing: "ribbon lengths",
    ctx: [
      { t: (q) => `A jump rope is ${q} long.`, lo: 2, hi: 3 },
      { t: (q, n) => `${n}'s garden fence is ${q} long.`, lo: 4, hi: 15 },
      { t: (q) => `A costume needs ${q} of cloth.`, lo: 2, hi: 8 },
      { t: (q) => `The banner for the school play is ${q} long.`, lo: 3, hi: 10 },
    ],
    cmp: { say: (n, q) => `${n}'s garden fence is ${q} long.`, ask: "Whose garden fence is longer?", lo: 3, hi: 9 },
  },
  {
    big: FOOT, small: INCH, f: 12, thing: "shelf lengths",
    ctx: [
      { t: (q) => `A bookshelf is ${q} long.`, lo: 2, hi: 6 },
      { t: (q, n) => `${n}'s bean plant is ${q} tall.`, lo: 2, hi: 5 },
      { t: (q) => `A poster in the hallway is ${q} wide.`, lo: 3, hi: 9 },
      { t: (q) => `A snake at the zoo is ${q} long.`, lo: 3, hi: 8 },
    ],
    cmp: { say: (n, q) => `${n}'s bookshelf is ${q} long.`, ask: "Whose bookshelf is longer?", lo: 3, hi: 8 },
  },
  {
    big: QUART, small: CUP, f: 4, thing: "amounts of soup",
    ctx: [
      { t: (q, n) => `${n} made ${q} of soup.`, lo: 2, hi: 9 },
      { t: (q) => `A pitcher holds ${q} of lemonade.`, lo: 2, hi: 5 },
      { t: (q, n) => `${n} bought ${q} of orange juice.`, lo: 2, hi: 8 },
      { t: (q) => `The class made ${q} of punch for the party.`, lo: 3, hi: 12 },
    ],
    cmp: { say: (n, q) => `${n} made ${q} of soup.`, ask: "Who made more soup?", lo: 3, hi: 9 },
  },
  {
    big: GALLON, small: QUART, f: 4, thing: "amounts of water",
    ctx: [
      { t: (q) => `A fish tank holds ${q} of water.`, lo: 5, hi: 20 },
      { t: (q) => `A water cooler has ${q} of water.`, lo: 3, hi: 8 },
      { t: (q) => `The cafeteria used ${q} of milk today.`, lo: 4, hi: 15 },
      { t: (q) => `A paint bucket holds ${q} of paint.`, lo: 2, hi: 6 },
    ],
    cmp: { say: (n, q) => `${n}'s fish tank holds ${q} of water.`, ask: "Whose fish tank holds more water?", lo: 4, hi: 12 },
  },
  {
    big: KG, small: GRAM, f: 1000, tenths: true, thing: "bag weights",
    ctx: [
      { t: (q) => `A bag of flour weighs ${q}.`, lo: 1, hi: 5 },
      { t: (q, n) => `${n}'s backpack weighs ${q}.`, lo: 2, hi: 6 },
      { t: (q) => `A puppy weighs ${q}.`, lo: 2, hi: 9 },
      { t: (q) => `A watermelon weighs ${q}.`, lo: 2, hi: 8 },
    ],
    cmp: { say: (n, q) => `${n}'s backpack weighs ${q}.`, ask: "Whose backpack is heavier?", lo: 2, hi: 6 },
  },
  {
    big: METER, small: CM, f: 100, tenths: true, thing: "rope lengths",
    ctx: [
      { t: (q) => `A desk is ${q} long.`, lo: 1, hi: 2 },
      { t: (q) => `A school hallway is ${q} long.`, lo: 5, hi: 20 },
      { t: (q, n) => `${n}'s jump rope is ${q} long.`, lo: 2, hi: 3 },
      { t: (q) => `A high jump bar is set ${q} off the ground.`, lo: 1, hi: 2 },
    ],
    cmp: { say: (n, q) => `${n}'s rope is ${q} long.`, ask: "Whose rope is longer?", lo: 2, hi: 5 },
  },
  {
    big: LITER, small: ML, f: 1000, tenths: true, thing: "bottle sizes",
    ctx: [
      { t: (q) => `A water bottle holds ${q}.`, lo: 1, hi: 2 },
      { t: (q) => `A bucket holds ${q} of water.`, lo: 3, hi: 10 },
      { t: (q) => `The class drank ${q} of water at the picnic.`, lo: 3, hi: 15 },
    ],
    cmp: { say: (n, q) => `${n}'s water jug holds ${q}.`, ask: "Whose water jug holds more?", lo: 2, hi: 6 },
  },
  {
    big: KM, small: METER, f: 1000, tenths: true, thing: "race lengths",
    ctx: [
      { t: (q) => `The school fun run is ${q} long.`, lo: 2, hi: 8 },
      { t: (q, n) => `${n}'s walk to school is ${q} long.`, lo: 1, hi: 3 },
      { t: (q) => `A bike trail through the park is ${q} long.`, lo: 3, hi: 12 },
    ],
    cmp: { say: (n, q) => `${n}'s walk to school is ${q}.`, ask: "Whose walk is longer?", lo: 2, hi: 5 },
  },
  {
    big: POUND, small: OUNCE, f: 16, thing: "package weights",
    ctx: [
      { t: (q) => `A bag of apples weighs ${q}.`, lo: 2, hi: 6 },
      { t: (q, n) => `${n}'s puppy weighs ${q}.`, lo: 4, hi: 12 },
      { t: (q) => `A box of books weighs ${q}.`, lo: 3, hi: 10 },
    ],
    cmp: { say: (n, q) => `${n}'s puppy weighs ${q}.`, ask: "Whose puppy is heavier?", lo: 4, hi: 12 },
  },
  {
    big: HOUR, small: MINUTE, f: 60, thing: "trip times",
    ctx: [
      { t: (q) => `The bus trip to the museum took ${q}.`, lo: 2, hi: 5 },
      { t: (q, n) => `${n}'s soccer practice lasted ${q}.`, lo: 2, hi: 4 },
      { t: (q) => `A movie night lasted ${q}.`, lo: 2, hi: 5 },
    ],
    cmp: { say: (n, q) => `${n}'s movie is ${q} long.`, ask: "Whose movie is longer?", lo: 2, hi: 4 },
  },
  {
    big: MINUTE, small: SECOND, f: 60, thing: "song lengths",
    ctx: [
      { t: (q) => `A favorite song is ${q} long.`, lo: 2, hi: 6 },
      { t: (q) => `A cooking timer is set for ${q}.`, lo: 2, hi: 9 },
      { t: (q, n) => `${n} held a plank for ${q}.`, lo: 2, hi: 4 },
    ],
    cmp: { say: (n, q) => `${n}'s favorite song is ${q} long.`, ask: "Whose song is longer?", lo: 3, hi: 6 },
  },
];

interface Chain {
  steps: [{ big: U; small: U; f: number }, { big: U; small: U; f: number }];
  ctx: Ctx[];
}

const CHAINS: Chain[] = [
  {
    steps: [{ big: GALLON, small: QUART, f: 4 }, { big: QUART, small: CUP, f: 4 }],
    ctx: [
      { t: (q) => `The class made ${q} of punch for the fair.`, lo: 2, hi: 9 },
      { t: (q) => `A school kitchen made ${q} of soup.`, lo: 2, hi: 9 },
    ],
  },
  {
    steps: [{ big: YARD, small: FOOT, f: 3 }, { big: FOOT, small: INCH, f: 12 }],
    ctx: [
      { t: (q) => `A banner for the game is ${q} long.`, lo: 2, hi: 9 },
      { t: (q, n) => `${n} bought ${q} of ribbon.`, lo: 2, hi: 9 },
    ],
  },
  {
    steps: [{ big: HOUR, small: MINUTE, f: 60 }, { big: MINUTE, small: SECOND, f: 60 }],
    ctx: [
      { t: (q) => `The drive to the lake took ${q}.`, lo: 2, hi: 4 },
      { t: (q) => `The school choir practiced for ${q}.`, lo: 2, hi: 4 },
    ],
  },
  {
    steps: [{ big: METER, small: CM, f: 100 }, { big: CM, small: MM, f: 10 }],
    ctx: [
      { t: (q) => `A hallway is ${q} long.`, lo: 3, hi: 9 },
      { t: (q, n) => `${n}'s room is ${q} long.`, lo: 3, hi: 6 },
    ],
  },
];

const factText = (big: U, small: U, f: number) => `1 ${big.s} = ${f} ${small.p}`;

function bigValue(pair: Pair, c: Ctx): number {
  if (pair.tenths) return randInt(Math.round(c.lo * 10), Math.round(c.hi * 10)) / 10;
  return randInt(c.lo, c.hi);
}

/** Big unit to small unit: multiply. */
function toSmallCard(): PracticeProblem {
  const pair = pick(PAIRS);
  const c = pick(pair.ctx);
  const [name] = twoNames();
  const n = bigValue(pair, c);
  const ans = clean(n * pair.f);
  const { big, small, f } = pair;
  const prompt = `${c.t(qty(n, big), name)} Use ${factText(big, small, f)}. How many ${small.p} is that?`;
  return numCard(
    prompt,
    `${cap(small.p)} are smaller units, so it takes more of them. Multiply the number of ${big.p} by ${f}.`,
    ans,
    [
      trap(clean(n / f), `Dividing makes the number smaller. ${cap(small.p)} are smaller than ${big.p}, so the answer should be bigger than ${fmtNum(n)}.`, 0),
      trap(clean(n + f), `Changing units multiplies or divides. Each ${big.s} is ${f} ${small.p}, so ${fmtNum(n)} of them is ${fmtNum(n)} groups of ${f}.`, 1),
      trap(f, `That is how many ${small.p} are in just 1 ${big.s}. There is more than 1 ${big.s} here.`, 1),
      f >= 100 ? trap(clean(n * f * 10), `That has one zero too many. Count again: 1 ${big.s} is ${f} ${small.p}, no more.`, 1) : null,
    ],
    [
      `${cap(small.p)} are smaller than ${big.p}, so the number will be bigger than ${fmtNum(n)}`,
      `${fmtNum(n)} × ${f} = ${fmtNum(ans)}`,
      `so ${qty(n, big)} is ${qty(ans, small)}`,
    ].join(" → ")
  );
}

/** Small unit to big unit: divide. */
function toBigCard(): PracticeProblem {
  const pair = pick(PAIRS);
  const c = pick(pair.ctx);
  const [name] = twoNames();
  const n = bigValue(pair, c);
  const given = clean(n * pair.f);
  const { big, small, f } = pair;
  const prompt = `${c.t(qty(given, small), name)} Use ${factText(big, small, f)}. How many ${big.p} is that?`;
  return numCard(
    prompt,
    `${cap(big.p)} are bigger units, so it takes fewer of them. Divide the number of ${small.p} by ${f}.`,
    n,
    [
      trap(clean(given * f), `Multiplying makes the number bigger. ${cap(big.p)} are bigger than ${small.p}, so the answer should be smaller than ${fmtNum(given)}.`, 0),
      trap(clean(given + f), `Changing units multiplies or divides. Every ${f} ${small.p} make 1 ${big.s}, so split the ${small.p} into groups of ${f}.`, 1),
      trap(clean(given - f), `Changing units multiplies or divides. Every ${f} ${small.p} make 1 ${big.s}, so split the ${small.p} into groups of ${f}.`, 1),
      f >= 100 ? trap(clean(n * 10), `Check where the decimal point goes. ${f} ${small.p} make 1 ${big.s}.`, 1) : null,
    ],
    [
      `${cap(big.p)} are bigger than ${small.p}, so the number will be smaller than ${fmtNum(given)}`,
      `${fmtNum(given)} ÷ ${f} = ${fmtNum(n)}`,
      `so ${qty(given, small)} is ${qty(n, big)}`,
    ].join(" → ")
  );
}

/** Which plan, and should the number get bigger or smaller? */
function directionCard(): PracticeProblem {
  const pair = pick(PAIRS);
  const c = pick(pair.ctx);
  const [name] = twoNames();
  const { big, small, f } = pair;
  const lo = Math.max(2, Math.ceil(c.lo));
  const n = randInt(lo, Math.max(lo, Math.floor(c.hi)));
  const toSmall = randInt(0, 1) === 0;
  const N = toSmall ? n : n * f;
  const target = toSmall ? small : big;
  const prompt = `${c.t(qty(N, toSmall ? big : small), name)} Use ${factText(big, small, f)}. To find how many ${target.p} that is, which plan is best?`;
  const MUL = `Multiply ${N} by ${f}. The answer will be bigger than ${N}.`;
  const DIV = `Divide ${N} by ${f}. The answer will be smaller than ${N}.`;
  const ADD = `Add ${f} to ${N}. The answer will be bigger than ${N}.`;
  const KEEP = `Keep ${N} as it is and only change the unit name.`;
  const answer = toSmall ? MUL : DIV;
  return mcCard(
    prompt,
    toSmall
      ? `${cap(small.p)} are smaller than ${big.p}, so there are more of them. Think: should the number go up or down?`
      : `${cap(big.p)} are bigger than ${small.p}, so there are fewer of them. Think: should the number go up or down?`,
    answer,
    [
      toSmall
        ? { value: DIV, why: `${cap(small.p)} are smaller than ${big.p}, so it takes more of them. The number should go up, not down.`, step: 0 }
        : { value: MUL, why: `${cap(big.p)} are bigger than ${small.p}, so it takes fewer of them. The number should go down, not up.`, step: 0 },
      { value: ADD, why: `Each ${big.s} is ${f} ${small.p}, which is a group size. Use multiplying or dividing, not adding.`, step: 1 },
      { value: KEEP, why: `The number changes when the unit changes. ${f} ${small.p} make 1 ${big.s}, so the count is not the same.`, step: 0 },
    ],
    toSmall
      ? [`${cap(small.p)} are smaller than ${big.p}, so the number of ${small.p} will be bigger than ${N}`, `each ${big.s} is ${f} ${small.p}, so multiply ${N} by ${f}`, `${N} × ${f} = ${clean(N * f)}`].join(" → ")
      : [`${cap(big.p)} are bigger than ${small.p}, so the number of ${big.p} will be smaller than ${N}`, `every ${f} ${small.p} make 1 ${big.s}, so divide ${N} by ${f}`, `${N} ÷ ${f} = ${clean(N / f)}`].join(" → ")
  );
}

/** Two amounts in two units: who has more? */
function compareCard(): PracticeProblem {
  const pair = pick(PAIRS);
  const { big, small, f, cmp } = pair;
  const [a, b] = twoNames();
  const n = randInt(cmp.lo, cmp.hi);
  const nf = n * f;
  const step = Math.max(1, Math.round(f / 10));
  const bigWins = randInt(0, 9) < 6;
  const m = bigWins ? nf - step * randInt(1, 3) : nf + step * randInt(1, 3);
  const bigFirst = randInt(0, 1) === 0;
  const [bigName, smallName] = bigFirst ? [a, b] : [b, a];
  const sentences = bigFirst
    ? `${cmp.say(bigName, qty(n, big))} ${cmp.say(smallName, qty(m, small))}`
    : `${cmp.say(smallName, qty(m, small))} ${cmp.say(bigName, qty(n, big))}`;
  const winner = bigWins ? bigName : smallName;
  const loser = bigWins ? smallName : bigName;
  const SAME = "They are the same.";
  const prompt = `${sentences} Use ${factText(big, small, f)}. ${cmp.ask}`;
  return mcCard(
    prompt,
    `Write both amounts in the same unit first, then compare. The numbers alone do not tell you which is more.`,
    winner,
    [
      loser === smallName
        ? { value: loser, why: `That number is bigger, but it counts ${small.p}, which are small units. A bigger number of small units can still be less. Change both to ${small.p} first.`, step: 0 }
        : { value: loser, why: `Change both amounts to the same unit before comparing. Compare them in ${small.p}.`, step: 1 },
      { value: SAME, why: `Change both to ${small.p} and look at the two numbers. They are not equal.`, step: 1 },
    ],
    [
      `${bigName} has ${qty(n, big)}, which is ${n} × ${f} = ${nf} ${small.p}`,
      `${smallName} has ${qty(m, small)}, so compare ${nf} and ${m}`,
      `${fmtNum(Math.max(nf, m))} is more than ${fmtNum(Math.min(nf, m))}, so ${winner} has more`,
    ].join(" → ")
  );
}

/** Two conversions in a row. */
function chainCard(): PracticeProblem {
  const ch = pick(CHAINS);
  const c = pick(ch.ctx);
  const [name] = twoNames();
  const [s1, s2] = ch.steps;
  const n = randInt(c.lo, c.hi);
  const mid = n * s1.f;
  const ans = mid * s2.f;
  const prompt = `${c.t(qty(n, s1.big), name)} Use ${factText(s1.big, s1.small, s1.f)} and ${factText(s2.big, s2.small, s2.f)}. How many ${s2.small.p} is that?`;
  return numCard(
    prompt,
    `Change the ${s1.big.p} to ${s1.small.p} first. Then change those ${s1.small.p} to ${s2.small.p}.`,
    ans,
    [
      trap(mid, `That is only the first change. The answer should be in ${s2.small.p}, so change once more.`, 1),
      trap(n * (s1.f + s2.f), `Each change multiplies by its own number. Do not add the two numbers, multiply by them one after the other.`, 1),
      trap(n * s2.f, `You skipped the first change. Go from ${s1.big.p} to ${s1.small.p} first.`, 0),
    ],
    [
      `${fmtNum(n)} × ${s1.f} = ${fmtNum(mid)} ${s1.small.p}`,
      `${fmtNum(mid)} × ${s2.f} = ${fmtNum(ans)} ${s2.small.p}`,
      `so ${qty(n, s1.big)} is ${qty(ans, s2.small)}`,
    ].join(" → ")
  );
}

/** A conversion table with one missing number. */
function tableCard(): PracticeProblem {
  const pair = pick(PAIRS);
  const { big, small, f } = pair;
  const [name] = twoNames();
  const a = randInt(2, 5);
  const b = randInt(6, 9);
  const blankSmall = randInt(0, 1) === 0;
  const bigRow = ["1", String(a), blankSmall ? String(b) : "?"];
  const smallRow = [String(f), String(a * f), blankSmall ? "?" : String(b * f)];
  const table = promptTable([
    { label: cap(big.p), cells: bigRow },
    { label: cap(small.p), cells: smallRow },
  ]);
  const prompt = `${name} is making a table to convert ${pair.thing} from ${big.p} to ${small.p}. ${table} What number replaces the ? in the table?`;
  if (blankSmall) {
    const ans = b * f;
    return numCard(
      prompt,
      `The first column shows 1 ${big.s} is ${f} ${small.p}. Every ${big.s} in the top row is worth ${f} in the bottom row.`,
      ans,
      [
        trap(b + f, `Look at the other columns: the bottom number is the top number times ${f}, not plus ${f}.`, 1),
        trap(f, `That is the number for 1 ${big.s}. The top number in this column is ${b}.`, 1),
        trap(b * f + f, `Multiply the top number by ${f} once. Do not add another ${f}.`, 1),
      ],
      [`the first column says 1 ${big.s} is ${f} ${small.p}, so the bottom row is the top row times ${f}`, `${b} × ${f} = ${ans}`, `so ? is ${ans}`].join(" → ")
    );
  }
  return numCard(
    prompt,
    `The first column shows 1 ${big.s} is ${f} ${small.p}. The top row is the bottom row divided by ${f}.`,
    b,
    [
      trap(b * f * f, `The top row is smaller than the bottom row, so divide the bottom number by ${f}. Do not multiply.`, 1),
      trap(b * f - f, `Look at the other columns: the bottom number is the top number times ${f}. Go backward by dividing.`, 1),
      trap(clean((b * f) / 10), `Check the size: ${f} in the bottom row goes with 1 in the top row.`, 1),
    ],
    [`the first column says 1 ${big.s} is ${f} ${small.p}, so the top row is the bottom row divided by ${f}`, `${b * f} ÷ ${f} = ${b}`, `so ? is ${b}`].join(" → ")
  );
}

/** Choose the right number from four. */
function chooseCard(): PracticeProblem {
  const pair = pick(PAIRS);
  const c = pick(pair.ctx);
  const [name] = twoNames();
  const { big, small, f } = pair;
  const toSmall = randInt(0, 1) === 0;
  const n = bigValue(pair, c);
  const given = toSmall ? n : clean(n * f);
  const ans = toSmall ? clean(n * f) : n;
  const unitG = toSmall ? big : small;
  const unitA = toSmall ? small : big;
  const prompt = `${c.t(qty(given, unitG), name)} Use ${factText(big, small, f)}. How many ${unitA.p} is that?`;
  const wrong: Wrong[] = toSmall
    ? [
        { value: fmtNum(r2(given / f)), why: `Dividing gives a smaller number. ${cap(small.p)} are smaller than ${big.p}, so there are more of them.`, step: 0 },
        { value: fmtNum(given + f), why: `Changing units multiplies or divides. It never adds the two numbers.`, step: 1 },
        { value: String(f), why: `That is the number for just 1 ${big.s}. Multiply it by how many ${big.p} there are.`, step: 1 },
      ]
    : [
        { value: fmtNum(clean(given * f)), why: `Multiplying gives a bigger number. ${cap(big.p)} are bigger than ${small.p}, so there are fewer of them.`, step: 0 },
        { value: fmtNum(given + f), why: `Changing units multiplies or divides. It never adds the two numbers.`, step: 1 },
        { value: String(f), why: `That is how many ${small.p} make 1 ${big.s}. Divide the ${small.p} by it.`, step: 1 },
      ];
  return mcCard(
    prompt,
    toSmall ? `More of the small unit fit in the same amount. Multiply by ${f}.` : `Fewer of the big unit fit in the same amount. Divide by ${f}.`,
    fmtNum(ans),
    wrong,
    toSmall
      ? [`${cap(small.p)} are smaller than ${big.p}, so the number will be bigger than ${fmtNum(given)}`, `${fmtNum(given)} × ${f} = ${fmtNum(ans)}`, `so ${qty(given, unitG)} is ${qty(ans, unitA)}`].join(" → ")
      : [`${cap(big.p)} are bigger than ${small.p}, so the number will be smaller than ${fmtNum(given)}`, `${fmtNum(given)} ÷ ${f} = ${fmtNum(ans)}`, `so ${qty(given, unitG)} is ${qty(ans, unitA)}`].join(" → ")
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Unit Rates
   ═══════════════════════════════════════════════════════════════════════ */

const MILE = U("mile", "miles");
const PAGE = U("page", "pages");
const WORD = U("word", "words");
const DAY = U("day", "days");
const TIME = U("time", "times");
const MUFFIN = U("muffin", "muffins");
const LAP = U("lap", "laps");
const COPY = U("copy", "copies");

interface RateCtx {
  D: U;
  T: U;
  rate: [number, number];
  t: [number, number];
  sent: (who: string, d: number, t: number) => string;
  tab: (who: string) => string;
  cmpQ: string;
}

const RATES: RateCtx[] = [
  { D: MILE, T: HOUR, rate: [6, 18], t: [2, 5], sent: (w, d, t) => `${w} rides a bike ${d} miles in ${t} hours.`, tab: (w) => `${w} tracks a bike ride.`, cmpQ: "Who rides faster?" },
  { D: MILE, T: HOUR, rate: [2, 4], t: [2, 6], sent: (w, d, t) => `${w} walks ${d} miles in ${t} hours.`, tab: (w) => `${w} tracks a long walk.`, cmpQ: "Who walks faster?" },
  { D: MILE, T: HOUR, rate: [40, 65], t: [2, 5], sent: (w, d, t) => `${w}'s family drives ${d} miles in ${t} hours.`, tab: (w) => `${w}'s family tracks a car trip.`, cmpQ: "Whose family drives faster?" },
  { D: PAGE, T: MINUTE, rate: [6, 20], t: [2, 8], sent: (w, d, t) => `${w}'s printer prints ${d} pages in ${t} minutes.`, tab: (w) => `${w} times the school printer.`, cmpQ: "Whose printer prints faster?" },
  { D: WORD, T: MINUTE, rate: [20, 50], t: [2, 6], sent: (w, d, t) => `${w} types ${d} words in ${t} minutes.`, tab: (w) => `${w} practices typing.`, cmpQ: "Who types faster?" },
  { D: PAGE, T: DAY, rate: [8, 25], t: [2, 7], sent: (w, d, t) => `${w} reads ${d} pages in ${t} days.`, tab: (w) => `${w} keeps a reading log.`, cmpQ: "Who reads faster?" },
  { D: GALLON, T: MINUTE, rate: [2, 6], t: [2, 8], sent: (w, d, t) => `${w}'s garden hose fills ${d} gallons in ${t} minutes.`, tab: (w) => `${w} fills a rain barrel.`, cmpQ: "Whose hose fills faster?" },
  { D: METER, T: MINUTE, rate: [20, 40], t: [2, 6], sent: (w, d, t) => `${w} swims ${d} meters in ${t} minutes.`, tab: (w) => `${w} times a swim.`, cmpQ: "Who swims faster?" },
  { D: TIME, T: MINUTE, rate: [60, 90], t: [2, 4], sent: (w, d, t) => `${w}'s heart beats ${d} times in ${t} minutes.`, tab: (w) => `${w} counts heartbeats in gym class.`, cmpQ: "Whose heart beats faster?" },
  { D: MUFFIN, T: HOUR, rate: [6, 14], t: [2, 4], sent: (w, d, t) => `${w} bakes ${d} muffins in ${t} hours.`, tab: (w) => `${w} bakes for a bake sale.`, cmpQ: "Who bakes faster?" },
  { D: FOOT, T: SECOND, rate: [3, 9], t: [2, 6], sent: (w, d, t) => `${w}'s toy car rolls ${d} feet in ${t} seconds.`, tab: (w) => `${w} tests a toy car.`, cmpQ: "Whose toy car is faster?" },
];

/** Time per distance comes out as a whole number. */
interface InvInt {
  D: U;
  T: U;
  per: [number, number];
  d: [number, number];
  sent: (w: string, d: number, t: number) => string;
}
const INV_INT: InvInt[] = [
  { D: MILE, T: MINUTE, per: [8, 14], d: [2, 5], sent: (w, d, t) => `${w} jogs ${d} miles in ${t} minutes.` },
  { D: MILE, T: MINUTE, per: [4, 8], d: [3, 6], sent: (w, d, t) => `${w} bikes ${d} miles in ${t} minutes.` },
  { D: PAGE, T: MINUTE, per: [2, 3], d: [10, 30], sent: (w, d, t) => `${w} reads ${d} pages in ${t} minutes.` },
  { D: LAP, T: MINUTE, per: [2, 5], d: [4, 10], sent: (w, d, t) => `${w} swims ${d} laps in ${t} minutes.` },
];

/** The other way around comes out as 0.5, 0.25 or 0.2. */
interface InvDec {
  D: U;
  T: U;
  sent: (w: string, d: number, t: number) => string;
}
const INV_DEC: InvDec[] = [
  { D: PAGE, T: MINUTE, sent: (w, d, t) => `${w}'s printer prints ${d} pages in ${t} minutes.` },
  { D: COPY, T: MINUTE, sent: (_w, d, t) => `The school copier makes ${d} copies in ${t} minutes.` },
  { D: MUFFIN, T: HOUR, sent: (w, d, t) => `${w} bakes ${d} muffins in ${t} hours.` },
  { D: FOOT, T: SECOND, sent: (w, d, t) => `${w}'s toy car rolls ${d} feet in ${t} seconds.` },
];

interface Good {
  sing: string;
  buy: (n: number) => string;
  label: string;
  prices: number[];
  n: [number, number];
}
const GOODS: Good[] = [
  { sing: "notebook", buy: (n) => `${n} notebooks`, label: "Notebooks", prices: [75, 100, 125, 150, 200, 250], n: [3, 12] },
  { sing: "juice box", buy: (n) => `${n} juice boxes`, label: "Juice boxes", prices: [50, 60, 75, 80, 100, 125], n: [4, 12] },
  { sing: "granola bar", buy: (n) => `${n} granola bars`, label: "Granola bars", prices: [40, 50, 60, 75, 80, 100], n: [4, 12] },
  { sing: "pound of grapes", buy: (n) => `${n} pounds of grapes`, label: "Pounds of grapes", prices: [150, 200, 250, 300, 350, 400], n: [2, 8] },
  { sing: "pound of apples", buy: (n) => `${n} pounds of apples`, label: "Pounds of apples", prices: [100, 125, 150, 175, 200], n: [2, 8] },
  { sing: "foot of ribbon", buy: (n) => `${n} feet of ribbon`, label: "Feet of ribbon", prices: [25, 50, 75, 100, 125, 150], n: [4, 12] },
  { sing: "ticket", buy: (n) => `${n} tickets`, label: "Tickets", prices: [200, 300, 400, 500, 600, 750], n: [3, 10] },
  { sing: "marker", buy: (n) => `${n} markers`, label: "Markers", prices: [100, 125, 150, 200, 250], n: [3, 10] },
];

const rateSent = (c: RateCtx, w: string) => {
  const r = randInt(c.rate[0], c.rate[1]);
  const t = randInt(c.t[0], c.t[1]);
  return { r, t, d: r * t, text: c.sent(w, r * t, t) };
};

/** Price of one item. */
function unitPriceCard(): PracticeProblem {
  const g = pick(GOODS);
  const price = pick(g.prices);
  const n = randInt(g.n[0], g.n[1]);
  const [name] = twoNames();
  const total = n * price;
  const prompt = `${name} buys ${g.buy(n)} for ${money(total)}. What is the price of 1 ${g.sing}, in dollars?`;
  return numCard(
    prompt,
    `Split the total cost evenly among ${n}. Divide the dollars by the number you bought.`,
    dollars(price),
    [
      trap(dollars(total * n), `Multiplying makes the price bigger than the whole total. One item costs less than the total, so divide.`, 1),
      trap(n, `That is how many were bought. The price for 1 is the total cost shared among them.`, 1),
      trap(r2(n / dollars(total)), `You divided the wrong way around. Divide the total dollars by the number of items.`, 1),
    ],
    [`the total is ${money(total)} for ${n}, so share it evenly`, `${fmtNum(dollars(total))} ÷ ${n} = ${fmtNum(dollars(price))}`, `so 1 ${g.sing} costs ${money(price)}`].join(" → ")
  );
}

/** Amount per 1 of the second unit (miles per hour). */
function ratePerCard(): PracticeProblem {
  const c = pick(RATES);
  const [name] = twoNames();
  const { r, t, d, text } = rateSent(c, name);
  const prompt = `${text} How many ${c.D.p} per ${c.T.s} is that?`;
  return numCard(
    prompt,
    `"Per ${c.T.s}" means for 1 ${c.T.s}. Divide the ${c.D.p} by the number of ${c.T.p}.`,
    r,
    [
      trap(r2(t / d), `You divided the wrong way around. Put the ${c.D.p} on top, since the question asks ${c.D.p} per ${c.T.s}.`, 1),
      trap(d, `That is the total number of ${c.D.p}, not the number for 1 ${c.T.s}. Divide by the ${c.T.p}.`, 1),
      trap(d * t, `Multiplying makes a number far too big. A rate for 1 ${c.T.s} comes from dividing.`, 1),
    ],
    [`"per ${c.T.s}" means for 1 ${c.T.s}, so share the ${c.D.p} equally among the ${c.T.p}`, `${d} ÷ ${t} = ${r}`, `so it is ${r} ${c.D.p} per ${c.T.s}`].join(" → ")
  );
}

/** The other unit rate (hours per mile). */
function ratePerOtherCard(): PracticeProblem {
  const [name] = twoNames();
  if (randInt(0, 1) === 0) {
    const c = pick(INV_INT);
    const per = randInt(c.per[0], c.per[1]);
    const d = randInt(c.d[0], c.d[1]);
    const t = per * d;
    const prompt = `${c.sent(name, d, t)} How many ${c.T.p} per ${c.D.s} is that?`;
    return numCard(
      prompt,
      `Now ask for 1 ${c.D.s}. Divide the ${c.T.p} by the number of ${c.D.p}.`,
      per,
      [
        trap(r2(d / t), `You divided the wrong way around. The question asks ${c.T.p} per ${c.D.s}, so the ${c.T.p} go on top.`, 1),
        trap(t, `That is the total number of ${c.T.p}, not the number for 1 ${c.D.s}. Divide by the ${c.D.p}.`, 1),
        trap(t - d, `Rates come from dividing, not subtracting. Share the ${c.T.p} equally among the ${c.D.p}.`, 1),
      ],
      [`"per ${c.D.s}" means for 1 ${c.D.s}, so share the ${c.T.p} equally among the ${c.D.p}`, `${t} ÷ ${d} = ${per}`, `so it is ${per} ${c.T.p} per ${c.D.s}`].join(" → ")
    );
  }
  const c = pick(INV_DEC);
  const k = pick([2, 4, 5]);
  const t = randInt(2, 8);
  const d = k * t;
  const ans = clean(t / d);
  const prompt = `${c.sent(name, d, t)} How many ${c.T.p} per ${c.D.s} is that?`;
  return numCard(
    prompt,
    `Now ask for 1 ${c.D.s}. Divide the ${c.T.p} by the number of ${c.D.p}. The answer is less than 1.`,
    ans,
    [
      trap(k, `That is ${c.D.p} per ${c.T.s}, the other way around. The question asks how many ${c.T.p} for 1 ${c.D.s}.`, 1),
      trap(d, `That is the total number of ${c.D.p}. A rate for 1 ${c.D.s} comes from dividing.`, 1),
      trap(clean(ans * 10), `Check where the decimal point goes in ${t} ÷ ${d}.`, 1),
    ],
    [`"per ${c.D.s}" means for 1 ${c.D.s}, so divide the ${c.T.p} by the ${c.D.p}`, `${t} ÷ ${d} = ${fmtNum(ans)}`, `so it is ${fmtNum(ans)} ${c.T.p} per ${c.D.s}`].join(" → ")
  );
}

/** Which store has the better price? */
function dealCard(): PracticeProblem {
  const g = pick(GOODS);
  for (let tries = 0; tries < 300; tries++) {
    const pA = pick(g.prices);
    const pB = pick(g.prices);
    const nA = randInt(g.n[0], g.n[1]);
    const nB = randInt(g.n[0], g.n[1]);
    if (pA === pB || nA === nB) continue;
    const tA = nA * pA;
    const tB = nB * pB;
    if (tA === tB) continue;
    const best = pA < pB ? "A" : "B";
    const lowerTotal = tA < tB ? "A" : "B";
    if (best === lowerTotal && randInt(0, 9) < 6) continue;
    const prompt = `At Store A, ${g.buy(nA)} cost ${money(tA)}. At Store B, ${g.buy(nB)} cost ${money(tB)}. Which store has the better deal, the lower price for 1 ${g.sing}?`;
    const other = best === "A" ? "B" : "A";
    return mcCard(
      prompt,
      `The totals are for different amounts. Find the price for 1 ${g.sing} at each store, then compare.`,
      `Store ${best}`,
      [
        best === lowerTotal
          ? { value: `Store ${other}`, why: `Find the price for 1 ${g.sing} at each store. That store's price for 1 is higher.`, step: 1 }
          : { value: `Store ${other}`, why: `That store has the lower total, but it sells a different amount. Compare the price for 1 ${g.sing} instead.`, step: 1 },
        { value: "They are the same deal.", why: `Divide each total by the number bought. The two prices for 1 ${g.sing} are not equal.`, step: 1 },
      ],
      [
        `Store A: ${fmtNum(dollars(tA))} ÷ ${nA} = ${money(pA)} for 1 ${g.sing}`,
        `Store B: ${fmtNum(dollars(tB))} ÷ ${nB} = ${money(pB)} for 1 ${g.sing}`,
        `${money(Math.min(pA, pB))} is less than ${money(Math.max(pA, pB))}, so Store ${best} is the better deal`,
      ].join(" → ")
    );
  }
  throw new Error("no deal card");
}

/** Use the unit rate to find another amount. */
function scaleCard(): PracticeProblem {
  if (randInt(0, 1) === 0) {
    const g = pick(GOODS);
    const price = pick(g.prices);
    const a = randInt(g.n[0], g.n[1]);
    let b = randInt(g.n[0], g.n[1] + 4);
    if (b === a) b += 1;
    const ans = dollars(b * price);
    const prompt = `At the store, ${g.buy(a)} cost ${money(a * price)}. At that price, how many dollars do ${g.buy(b)} cost?`;
    return numCard(
      prompt,
      `Find the price for 1 first. Then multiply it by ${b}.`,
      ans,
      [
        trap(dollars(a * price), `That is the cost of the first amount. You need the cost of ${g.buy(b)}.`, 0),
        trap(clean(dollars(a * price) + (b - a)), `Costs grow by multiplying the price for 1, not by adding on the extra amount.`, 1),
        trap(dollars(price * a * b), `Multiplying the total by ${b} is too much. Find the price for 1 first.`, 1),
      ],
      [`${fmtNum(dollars(a * price))} ÷ ${a} = ${money(price)} for 1`, `${fmtNum(dollars(price))} × ${b} = ${fmtNum(ans)}`, `so ${g.buy(b)} cost ${money(b * price)}`].join(" → ")
    );
  }
  const c = pick(RATES);
  const [name] = twoNames();
  const { r, t, d, text } = rateSent(c, name);
  let t2 = randInt(2, 9);
  if (t2 === t) t2 += 1;
  const ans = r * t2;
  const prompt = `${text} At that rate, how many ${c.D.p} in ${t2} ${c.T.p}?`;
  return numCard(
    prompt,
    `Find how many ${c.D.p} in 1 ${c.T.s} first. Then multiply by ${t2}.`,
    ans,
    [
      trap(d, `That is the amount for the first time. The question is about ${t2} ${c.T.p}.`, 0),
      trap(d + (t2 - t), `The amount grows by multiplying the rate, not by adding on the extra ${c.T.p}.`, 1),
      trap(d * t2, `Multiplying the total by ${t2} is too much. Find the amount for 1 ${c.T.s} first.`, 1),
    ],
    [`${d} ÷ ${t} = ${r} ${c.D.p} for 1 ${c.T.s}`, `${r} × ${t2} = ${ans}`, `so ${ans} ${c.D.p} in ${t2} ${c.T.p}`].join(" → ")
  );
}

/** A rate table with one missing number. */
function rateTableCard(): PracticeProblem {
  const [name] = twoNames();
  const unitRateBlank = randInt(0, 1) === 0;
  const a = randInt(2, 4);
  const b = randInt(5, 8);
  if (randInt(0, 1) === 0) {
    const c = pick(RATES);
    const r = randInt(c.rate[0], c.rate[1]);
    const row1 = ["1", String(a), String(b)];
    const row2 = [String(r), String(r * a), String(r * b)];
    let ans: number;
    if (unitRateBlank) {
      row2[0] = "?";
      ans = r;
    } else {
      row2[2] = "?";
      ans = r * b;
    }
    const table = promptTable([
      { label: cap(c.T.p), cells: row1 },
      { label: cap(c.D.p), cells: row2 },
    ]);
    const prompt = `${c.tab(name)} ${table} What number replaces the ? in the table?`;
    return numCard(
      prompt,
      unitRateBlank ? `The first column is for 1 ${c.T.s}. Use another column and divide the ${c.D.p} by the ${c.T.p}.` : `The first column is for 1 ${c.T.s}. Multiply that number by ${b}.`,
      ans,
      unitRateBlank
        ? [
            trap(r2(a / (r * a)), `Put the ${c.D.p} on top and divide by the ${c.T.p}, since the row is ${c.D.p}.`, 1),
            trap(r * a, `That is the number of ${c.D.p} for ${a} ${c.T.p}. The first column is for 1 ${c.T.s}.`, 1),
            trap(r * a - a, `Rates come from dividing, not subtracting.`, 1),
          ]
        : [
            trap(r + b, `Each ${c.T.s} adds the same number of ${c.D.p}, so multiply by ${b} instead of adding ${b}.`, 1),
            trap(r * a, `That is the number of ${c.D.p} for ${a} ${c.T.p}, not ${b} ${c.T.p}.`, 1),
            trap(r * b + r, `Multiply the number for 1 ${c.T.s} by ${b} once. Do not add it again.`, 1),
          ],
      unitRateBlank
        ? [`the 1 ${c.T.s} column is the unit rate, so use a known column: ${r * a} ${c.D.p} in ${a} ${c.T.p}`, `${r * a} ÷ ${a} = ${r}`, `so ? is ${r}`].join(" → ")
        : [`the 1 ${c.T.s} column says ${r} ${c.D.p}, so multiply the number of ${c.T.p} by ${r}`, `${b} × ${r} = ${ans}`, `so ? is ${ans}`].join(" → ")
    );
  }
  const g = pick(GOODS);
  const price = pick(g.prices);
  const row1 = ["1", String(a), String(b)];
  const row2 = [fmtNum(dollars(price)), fmtNum(dollars(price * a)), fmtNum(dollars(price * b))];
  let ans: number;
  if (unitRateBlank) {
    row2[0] = "?";
    ans = dollars(price);
  } else {
    row2[2] = "?";
    ans = dollars(price * b);
  }
  const table = promptTable([
    { label: g.label, cells: row1 },
    { label: "Cost in dollars", cells: row2 },
  ]);
  const prompt = `${name} is comparing prices at the store. ${table} What number replaces the ? in the table?`;
  return numCard(
    prompt,
    unitRateBlank ? `The first column is for 1. Use another column and divide the cost by the number bought.` : `The first column gives the cost of 1. Multiply that cost by ${b}.`,
    ans,
    unitRateBlank
      ? [
          trap(dollars(price * a), `That is the cost of ${a}, not of 1. Divide the cost by ${a}.`, 1),
          trap(r2(a / dollars(price * a)), `Put the dollars on top and divide by the number bought.`, 1),
          trap(clean(dollars(price * a) - a), `Prices for 1 come from dividing, not subtracting.`, 1),
        ]
      : [
          trap(clean(dollars(price) + b), `Each one costs the same, so multiply the cost of 1 by ${b} instead of adding ${b}.`, 1),
          trap(dollars(price * a), `That is the cost of ${a}, not of ${b}.`, 1),
          trap(clean(dollars(price) * b + dollars(price)), `Multiply the cost of 1 by ${b} once. Do not add it again.`, 1),
        ],
    unitRateBlank
      ? [`the cost of ${a} is ${fmtNum(dollars(price * a))} dollars, so find the cost of 1`, `${fmtNum(dollars(price * a))} ÷ ${a} = ${fmtNum(ans)}`, `so ? is ${fmtNum(ans)}`].join(" → ")
      : [`the 1 column says each costs ${fmtNum(dollars(price))} dollars, so multiply by ${b}`, `${fmtNum(dollars(price))} × ${b} = ${fmtNum(ans)}`, `so ? is ${fmtNum(ans)}`].join(" → ")
  );
}

/** Which sentence says the unit rate right? */
function statementCard(): PracticeProblem {
  const c = pick(RATES);
  const [name] = twoNames();
  const { r, t, d, text } = rateSent(c, name);
  const prompt = `${text} Which statement is true?`;
  const say = (x: number, a: U, b: U) => `The unit rate is ${fmtNum(x)} ${a.p} per ${b.s}.`;
  return mcCard(
    prompt,
    `A unit rate tells how much for 1 of something. Divide, and keep the units in the right order.`,
    say(r, c.D, c.T),
    [
      { value: say(r, c.T, c.D), why: `The number is right but the units are flipped. The ${c.D.p} are what is counted, and "per ${c.T.s}" says for 1 ${c.T.s}.`, step: 1 },
      { value: say(d, c.D, c.T), why: `That is the total number of ${c.D.p}, not the number for 1 ${c.T.s}. Divide by the ${c.T.p}.`, step: 1 },
      { value: say(d + t, c.D, c.T), why: `Adding the two numbers does not give a rate. A rate for 1 ${c.T.s} comes from dividing.`, step: 1 },
    ],
    [`for 1 ${c.T.s}, share the ${c.D.p} equally among the ${c.T.p}`, `${d} ÷ ${t} = ${r}`, `so the unit rate is ${r} ${c.D.p} per ${c.T.s}`].join(" → ")
  );
}

/** Who is faster? */
function fasterCard(): PracticeProblem {
  const c = pick(RATES);
  const [a, b] = twoNames();
  for (let tries = 0; tries < 300; tries++) {
    const r1 = randInt(c.rate[0], c.rate[1]);
    const r2_ = randInt(c.rate[0], c.rate[1]);
    const t1 = randInt(c.t[0], c.t[1]);
    const t2 = randInt(c.t[0], c.t[1]);
    if (r1 === r2_ || t1 === t2) continue;
    const d1 = r1 * t1;
    const d2 = r2_ * t2;
    if (d1 === d2) continue;
    const fasterIsA = r1 > r2_;
    const biggerTotalIsA = d1 > d2;
    if (fasterIsA === biggerTotalIsA && randInt(0, 9) < 6) continue;
    const winner = fasterIsA ? a : b;
    const loser = fasterIsA ? b : a;
    const bigTotalName = biggerTotalIsA ? a : b;
    const prompt = `${c.sent(a, d1, t1)} ${c.sent(b, d2, t2)} ${c.cmpQ}`;
    return mcCard(
      prompt,
      `Find how many ${c.D.p} each one does in 1 ${c.T.s}, then compare those two rates.`,
      winner,
      [
        loser === bigTotalName
          ? { value: loser, why: `That one has the bigger total, but over a different amount of time. Compare the ${c.D.p} per ${c.T.s} instead.`, step: 2 }
          : { value: loser, why: `Compare the ${c.D.p} per ${c.T.s}, not the totals. That rate is lower.`, step: 2 },
        { value: "They go at the same rate.", why: `Divide each total by its time. The two rates are not equal.`, step: 2 },
      ],
      [
        `${a}: ${d1} ÷ ${t1} = ${r1} ${c.D.p} per ${c.T.s}`,
        `${b}: ${d2} ÷ ${t2} = ${r2_} ${c.D.p} per ${c.T.s}`,
        `${Math.max(r1, r2_)} is more than ${Math.min(r1, r2_)}, so ${winner} is faster`,
      ].join(" → ")
    );
  }
  throw new Error("no faster card");
}

/* ═══════════════════════════════════════════════════════════════════════
   Percentages
   ═══════════════════════════════════════════════════════════════════════ */

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const PCTS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90];
const BENCH = [10, 20, 25, 50];

/** A whole in lo..hi for which p percent of it is a whole number. */
function wholeFor(p: number, lo: number, hi: number): number {
  const step = 100 / gcd(100, p);
  const first = Math.ceil(lo / step);
  const last = Math.floor(hi / step);
  return step * randInt(first, Math.max(first, last));
}

interface PartCtx {
  setup: (W: number, p: number, name: string) => string;
  q: (name: string) => string;
  find: (name: string) => string;
  lo: number;
  hi: number;
}

const PART_CTX: PartCtx[] = [
  { setup: (W, p) => `A school has ${W} students. ${p}% of the students ride the bus.`, q: () => "How many students ride the bus?", find: () => "the number of students who ride the bus", lo: 40, hi: 300 },
  { setup: (W, p, n) => `${n} has ${W} stickers. ${p}% of the stickers are shiny.`, q: () => "How many stickers are shiny?", find: () => "the number of shiny stickers", lo: 20, hi: 200 },
  { setup: (W, p, n) => `A quiz has ${W} questions. ${n} got ${p}% of them right.`, q: (n) => `How many questions did ${n} get right?`, find: (n) => `the number of questions ${n} got right`, lo: 20, hi: 60 },
  { setup: (W, p) => `A jacket costs $${W}. A sale takes ${p}% off the price.`, q: () => "How many dollars does the sale take off?", find: () => "the number of dollars taken off", lo: 20, hi: 120 },
  { setup: (W, p) => `The soccer team played ${W} games. It won ${p}% of them.`, q: () => "How many games did the team win?", find: () => "the number of games the team won", lo: 20, hi: 40 },
  { setup: (W, p) => `A bag has ${W} marbles. ${p}% of the marbles are blue.`, q: () => "How many marbles are blue?", find: () => "the number of blue marbles", lo: 20, hi: 200 },
  { setup: (W, p) => `The school play sold ${W} tickets. ${p}% of the tickets were for children.`, q: () => "How many tickets were for children?", find: () => "the number of tickets for children", lo: 40, hi: 300 },
  { setup: (W, p) => `A water bottle holds ${W} milliliters. It is ${p}% full.`, q: () => "How many milliliters of water are in the bottle?", find: () => "the number of milliliters of water in the bottle", lo: 200, hi: 800 },
  { setup: (W, p, n) => `${n} wants to save $${W} for a new bike. ${n} has saved ${p}% of that.`, q: (n) => `How many dollars has ${n} saved?`, find: (n) => `the number of dollars ${n} has saved`, lo: 40, hi: 200 },
  { setup: (W, p) => `A garden has ${W} plants. ${p}% of the plants are tomatoes.`, q: () => "How many plants are tomatoes?", find: () => "the number of tomato plants", lo: 20, hi: 200 },
];

/** The steps for a percent of a number, with benchmarks when there is one. */
function partSteps(W: number, p: number, ans: number): string {
  if (BENCH.includes(p)) {
    const d = 100 / p;
    return [`${p}% is 1 out of every ${d}, so divide ${W} by ${d}`, `${W} ÷ ${d} = ${ans}`, `so the answer is ${ans}`].join(" → ");
  }
  if (p === 75) {
    const q = W / 4;
    return [`75% is 3 out of every 4, so find 1 out of 4 and then take 3 of them`, `${W} ÷ 4 = ${q}, and 3 × ${q} = ${ans}`, `so the answer is ${ans}`].join(" → ");
  }
  return [`1% of ${W} is ${W} ÷ 100 = ${fmtNum(W / 100)}`, `${p}% is ${p} of those: ${p} × ${fmtNum(W / 100)} = ${fmtNum(ans)}`, `so the answer is ${fmtNum(ans)}`].join(" → ");
}

/** Percent of a number. */
function percentOfCard(): PracticeProblem {
  const c = pick(PART_CTX);
  const [name] = twoNames();
  const p = pick(PCTS);
  const W = wholeFor(p, c.lo, c.hi);
  const ans = (W * p) / 100;
  const prompt = `${c.setup(W, p, name)} ${c.q(name)}`;
  return numCard(
    prompt,
    `${p}% means ${p} out of every 100. Try 10% first (divide by 10) or 1% (divide by 100) and build up from there.`,
    ans,
    [
      trap(W * p, `Percent means out of 100. Multiplying by ${p} is 100 times too big. Divide by 100 too.`, 0),
      trap(r2(W / p), `Divide by 100 and multiply by ${p}. Dividing by ${p} is a different question.`, 0),
      trap(W - ans, `That is the part that is left over, not the ${p}% part.`, 2),
      trap(p, `${p} is the percent, not the amount. Find ${p} out of every 100 of the whole.`, 1),
    ],
    partSteps(W, p, ans)
  );
}

interface WholeCtx {
  setup: (part: number, p: number, name: string) => string;
  q: string;
  lo: number;
  hi: number;
}

const WHOLE_CTX: WholeCtx[] = [
  { setup: (x, p, n) => `${n} read ${x} pages of a book. That is ${p}% of the book.`, q: "How many pages are in the book?", lo: 40, hi: 300 },
  { setup: (x, p) => `${x} students in the class walk to school. That is ${p}% of the class.`, q: "How many students are in the class?", lo: 20, hi: 40 },
  { setup: (x, p, n) => `${n} has saved $${x}. That is ${p}% of the price of a skateboard.`, q: "What is the price of the skateboard, in dollars?", lo: 40, hi: 200 },
  { setup: (x, p) => `A baker used ${x} cups of flour. That was ${p}% of the flour in the bag.`, q: "How many cups of flour were in the bag at first?", lo: 20, hi: 60 },
  { setup: (x, p) => `${x} tickets for the school play have been sold. That is ${p}% of all the tickets.`, q: "How many tickets are there in all?", lo: 40, hi: 300 },
  { setup: (x, p, n) => `${n} ran ${x} miles this month. That is ${p}% of the goal for the month.`, q: "How many miles is the goal?", lo: 20, hi: 100 },
  { setup: (x, p) => `The team won ${x} games, which is ${p}% of the games it played.`, q: "How many games did the team play?", lo: 20, hi: 40 },
];

/** Find the whole from a part and its percent. */
function wholeCard(): PracticeProblem {
  const c = pick(WHOLE_CTX);
  const [name] = twoNames();
  const p = pick(PCTS);
  const W = wholeFor(p, c.lo, c.hi);
  const part = (W * p) / 100;
  const prompt = `${c.setup(part, p, name)} ${c.q}`;
  const bench = BENCH.includes(p);
  return numCard(
    prompt,
    bench ? `${p}% is 1 out of every ${100 / p}. So the whole is ${100 / p} times as big as the part.` : `Find 1% first: divide the part by ${p}. Then 100% is 100 of those.`,
    W,
    [
      trap(clean((part * p) / 100), `That takes ${p}% of the part. But the part is already ${p}% of the whole, so the whole is bigger.`, 1),
      trap(part * p, `Multiplying by ${p} is too big. The part is ${p} out of 100, so work backward to 100.`, 1),
      trap(part + p, `Adding does not work with percents. The part is ${p}% of the whole, so scale up to 100%.`, 1),
    ],
    bench
      ? [`${part} is ${p}% of the whole, and ${p}% is 1 out of every ${100 / p}`, `so the whole is ${100 / p} × ${part} = ${W}`, `so the answer is ${W}`].join(" → ")
      : [`${part} is ${p}% of the whole, so 1% is ${part} ÷ ${p} = ${fmtNum(part / p)}`, `100% is 100 × ${fmtNum(part / p)} = ${W}`, `so the answer is ${W}`].join(" → ")
  );
}

interface PctCtx {
  text: (part: number, W: number, name: string) => string;
  maxW: number;
}
const PCT_CTX: PctCtx[] = [
  { text: (x, W, n) => `${n} made ${x} of ${W} free throws. What percent of the free throws did ${n} make?`, maxW: 200 },
  { text: (x, W) => `A class has ${W} students. ${x} of them play an instrument. What percent of the class plays an instrument?`, maxW: 40 },
  { text: (x, W) => `A jar has ${W} beads. ${x} of the beads are red. What percent of the beads are red?`, maxW: 200 },
  { text: (x, W, n) => `${n} got ${x} of the ${W} quiz questions right. What percent of the questions did ${n} get right?`, maxW: 60 },
  { text: (x, W, n) => `${n} has read ${x} of the ${W} pages in a book. What percent of the book has ${n} read?`, maxW: 200 },
  { text: (x, W) => `A school survey asked ${W} students about lunch. ${x} said they like pizza best. What percent like pizza best?`, maxW: 200 },
  { text: (x, W) => `The team played ${W} games and lost ${x}. What percent of its games did the team lose?`, maxW: 50 },
];

/** A percent and a whole whose part is a whole number, with the whole not 100 unless allowed. */
function pctPair(allow100: boolean, maxW: number): { p: number; W: number; x: number } {
  for (let i = 0; i < 400; i++) {
    const p = pick(PCTS);
    const W = pick([20, 25, 40, 50, 60, 80, 100, 120, 150, 200]);
    if (!allow100 && W === 100) continue;
    if (W > maxW) continue;
    if ((W * p) % 100 !== 0) continue;
    return { p, W, x: (W * p) / 100 };
  }
  return { p: 50, W: 40, x: 20 };
}

function pctExplain(x: number, W: number, p: number): string {
  return [`the part is ${x} out of ${W}, so divide: ${x} ÷ ${W} = ${fmtNum(p / 100)}`, `percent means out of 100: ${fmtNum(p / 100)} × 100 = ${p}`, `so ${x} out of ${W} is ${p}%`].join(" → ");
}

/** What percent is one number of another (type the number). */
function whatPercentCard(): PracticeProblem {
  const ctx = pick(PCT_CTX);
  const { p, W, x } = pctPair(true, ctx.maxW);
  const [name] = twoNames();
  const prompt = ctx.text(x, W, name);
  return numCard(
    prompt,
    `Write the part over the whole, ${x} out of ${W}. Then find how many that is out of 100.`,
    p,
    [
      W === 100 ? null : trap(x, `${x} out of ${W} is not ${x} out of 100. Percent always means out of 100.`, 1),
      trap(100 - p, `That is the percent for the other group, the ones left out.`, 2),
      trap(r2(W / x), `You divided the whole by the part. Divide the part by the whole instead.`, 0),
    ],
    pctExplain(x, W, p)
  );
}

/** What percent, as a choice. */
function pickPercentCard(): PracticeProblem {
  const ctx = pick(PCT_CTX);
  const { p, W, x } = pctPair(false, ctx.maxW);
  const [name] = twoNames();
  const prompt = ctx.text(x, W, name);
  const f = (v: number) => `${fmtNum(v)}%`;
  return mcCard(
    prompt,
    `Write the part over the whole, ${x} out of ${W}. Then find how many that is out of 100.`,
    f(p),
    [
      { value: f(x), why: `${x} out of ${W} is not ${x} out of 100. Percent always means out of 100.`, step: 1 },
      { value: f(100 - p), why: `That is the percent for the other group, the ones left out.`, step: 2 },
      { value: f(r2(W / x)), why: `You divided the whole by the part. Divide the part by the whole instead.`, step: 0 },
      { value: f(W - x), why: `That is how many were left out, not a percent of the whole.`, step: 0 },
    ],
    pctExplain(x, W, p)
  );
}

/** Which benchmark plan finds the percent? */
function benchmarkCard(): PracticeProblem {
  const c = pick(PART_CTX);
  const [name] = twoNames();
  const p = pick(BENCH);
  const lo20 = Math.ceil(c.lo / 20);
  const W = 20 * randInt(lo20, Math.max(lo20, Math.floor(c.hi / 20)));
  const d = 100 / p;
  const ans = W / d;
  const prompt = `${c.setup(W, p, name)} Which is a quick way to find ${c.find(name)}?`;
  const text = (k: number) => `Divide ${W} by ${k}`;
  return mcCard(
    prompt,
    `${p}% is the same as 1 out of every how many? Think of 100 split into equal groups.`,
    text(d),
    [2, 4, 5, 10].filter((k) => k !== d).map((k) => ({ value: text(k), why: `Dividing by ${k} finds 1 out of every ${k}, which is ${100 / k}%. That is a different percent.`, step: 0 })),
    [`${p}% is 1 out of every ${d}, because ${p} × ${d} = 100`, `so take 1 out of every ${d}: divide ${W} by ${d}`, `${W} ÷ ${d} = ${ans}`].join(" → ")
  );
}

/** A table with percent on one row and amounts on the other. */
function percentTableCard(): PracticeProblem {
  const [name] = twoNames();
  const item = pick(["stickers", "marbles", "tickets", "pencils", "beads", "cards", "stamps"]);
  const W = 20 * randInt(1, 10);
  const p1 = pick(BENCH);
  let p2 = pick(PCTS);
  while (p2 === p1) p2 = pick(PCTS);
  const x1 = (W * p1) / 100;
  const x2 = (W * p2) / 100;
  const blankAmount = randInt(0, 2) > 0;
  const table = blankAmount
    ? promptTable([
        { label: "Percent", cells: ["100", String(p1), String(p2)] },
        { label: cap(item), cells: [String(W), String(x1), "?"] },
      ])
    : promptTable([
        { label: "Percent", cells: ["100", String(p1), "?"] },
        { label: cap(item), cells: [String(W), String(x1), String(x2)] },
      ]);
  const prompt = `${name} has ${W} ${item} and is finding percents of them. ${table} What number replaces the ? in the table?`;
  if (blankAmount) {
    return numCard(
      prompt,
      `The first column says 100% is all ${W}. Find what 1% is, then build up to ${p2}%.`,
      x2,
      [
        trap(p2, `${p2} is the percent. The ? is the number of ${item} that go with ${p2}%.`, 1),
        trap(W - x2, `That is how many are left out. The ? is the number for ${p2}%.`, 2),
        trap(W * p2, `Percent means out of 100, so divide by 100 too.`, 1),
      ],
      [`100% is ${W}, so 1% is ${W} ÷ 100 = ${fmtNum(W / 100)}`, `${p2}% is ${p2} × ${fmtNum(W / 100)} = ${fmtNum(x2)}`, `so ? is ${fmtNum(x2)}`].join(" → ")
    );
  }
  return numCard(
    prompt,
    `The first column says 100% is all ${W}. Find what percent ${x2} is, as a part of ${W}.`,
    p2,
    [
      trap(x2, `${x2} is the number of ${item}. The ? is a percent, out of 100.`, 1),
      trap(100 - p2, `That is the percent that is left out. The ? goes with ${x2}.`, 2),
      trap(W - x2, `That is a number of ${item} left out, not a percent.`, 2),
    ],
    [`${x2} out of ${W}: ${x2} ÷ ${W} = ${fmtNum(p2 / 100)}`, `${fmtNum(p2 / 100)} × 100 = ${p2}`, `so ? is ${p2}`].join(" → ")
  );
}

/** Which sale takes off more dollars? */
function saleCompareCard(): PracticeProblem {
  const items = ["backpack", "pair of shoes", "jacket", "video game", "bike helmet", "hoodie"];
  for (let tries = 0; tries < 400; tries++) {
    const p1 = pick(PCTS);
    const p2 = pick(PCTS);
    if (p1 === p2) continue;
    const w1 = wholeFor(p1, 20, 120);
    const w2 = wholeFor(p2, 20, 120);
    const a1 = (w1 * p1) / 100;
    const a2 = (w2 * p2) / 100;
    if (a1 === a2) continue;
    const bigger = a1 > a2 ? "A" : "B";
    const biggerPct = p1 > p2 ? "A" : "B";
    if (bigger === biggerPct && randInt(0, 9) < 6) continue;
    const i1 = pick(items);
    let i2 = pick(items);
    while (i2 === i1) i2 = pick(items);
    const prompt = `Two stores have sales. Store A takes ${p1}% off a $${w1} ${i1}. Store B takes ${p2}% off a $${w2} ${i2}. Which store takes more dollars off?`;
    const other = bigger === "A" ? "B" : "A";
    return mcCard(
      prompt,
      `A bigger percent can be a smaller amount if it is a percent of a smaller price. Find the dollars off at each store.`,
      `Store ${bigger}`,
      [
        bigger === biggerPct
          ? { value: `Store ${other}`, why: `Find the dollars off at each store. This store takes off fewer dollars.`, step: 2 }
          : { value: `Store ${other}`, why: `It has the bigger percent, but of a smaller price. Compare the dollars, not the percents.`, step: 2 },
        { value: "They take off the same amount.", why: `Work out the dollars off at each store. The two amounts are different.`, step: 2 },
      ],
      [`Store A: ${p1}% of ${w1} = $${fmtNum(a1)} off`, `Store B: ${p2}% of ${w2} = $${fmtNum(a2)} off`, `${fmtNum(Math.max(a1, a2))} is more than ${fmtNum(Math.min(a1, a2))}, so Store ${bigger} takes more off`].join(" → ")
    );
  }
  throw new Error("no sale card");
}

/* ═══════════════════════════════════════════════════════════════════════ */

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-unit-conversion": (seeds) =>
    fillToCount("p6-unit-conversion", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0) return toSmallCard();
      if (kind === 1) return toBigCard();
      if (kind === 2) return directionCard();
      if (kind === 3) return chainCard();
      if (kind === 4) return compareCard();
      if (kind === 5) return tableCard();
      return chooseCard();
    }),

  "p6-unit-rates": (seeds) =>
    fillToCount("p6-unit-rates", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 0) return unitPriceCard();
      if (kind === 1) return ratePerCard();
      if (kind === 2) return ratePerOtherCard();
      if (kind === 3) return dealCard();
      if (kind === 4) return scaleCard();
      if (kind === 5) return rateTableCard();
      if (kind === 6) return statementCard();
      return fasterCard();
    }),

  "p6-percentages": (seeds) =>
    fillToCount("p6-percentages", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0) return percentOfCard();
      if (kind === 1) return wholeCard();
      if (kind === 2) return whatPercentCard();
      if (kind === 3) return benchmarkCard();
      if (kind === 4) return percentTableCard();
      if (kind === 5) return saleCompareCard();
      return pickPercentCard();
    }),
};
