import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, fillToCount, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 2, Introducing Ratios. Three skills: the language of
   ratios, equivalent ratios, and ratio tables with tape diagrams. Every
   amount sits in a real situation with its unit, and every count is 2 or
   more where a noun follows it, so no card says "1 cups". */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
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

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;

/** Two different whole numbers in lo..hi that share no factor. */
function coprimePair(lo: number, hi: number): [number, number] {
  for (;;) {
    const x = randInt(lo, hi);
    const y = randInt(lo, hi);
    if (x !== y && gcd(x, y) === 1) return [x, y];
  }
}

/** Two different whole numbers in lo..hi. */
function twoDifferent(lo: number, hi: number): [number, number] {
  for (;;) {
    const x = randInt(lo, hi);
    const y = randInt(lo, hi);
    if (x !== y) return [x, y];
  }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── Pairs of groups (language, simplest form, splitting a total) ──────── */

interface Pair {
  /** "A bracelet has", used before the counts. */
  open: string;
  /** "On a bracelet", used before a comma. */
  at: string;
  A: string;
  B: string;
  /** What both groups together are called ("beads"). */
  whole: string;
  /** How the group is named after "are" ("red", "apples"). */
  tagA: string;
  tagB: string;
  /** The most the two groups together can sensibly be. */
  max: number;
}

const PAIRS: Pair[] = [
  { open: "A bracelet has", at: "On a bracelet", A: "red beads", B: "blue beads", whole: "beads", tagA: "red", tagB: "blue", max: 60 },
  { open: "A fruit bowl has", at: "In a fruit bowl", A: "apples", B: "oranges", whole: "pieces of fruit", tagA: "apples", tagB: "oranges", max: 24 },
  { open: "A chess club has", at: "In a chess club", A: "girls", B: "boys", whole: "members", tagA: "girls", tagB: "boys", max: 40 },
  { open: "A pet shelter has", at: "At a pet shelter", A: "cats", B: "dogs", whole: "animals", tagA: "cats", tagB: "dogs", max: 40 },
  { open: "A school band has", at: "In a school band", A: "drummers", B: "guitar players", whole: "players", tagA: "drummers", tagB: "guitar players", max: 40 },
  { open: "A garden has", at: "In a garden", A: "tomato plants", B: "pepper plants", whole: "plants", tagA: "tomato plants", tagB: "pepper plants", max: 60 },
  { open: "A playlist has", at: "On a playlist", A: "rock songs", B: "pop songs", whole: "songs", tagA: "rock songs", tagB: "pop songs", max: 60 },
  { open: "A bookshelf has", at: "On a bookshelf", A: "math books", B: "science books", whole: "books", tagA: "math books", tagB: "science books", max: 60 },
  { open: "A pencil case has", at: "In a pencil case", A: "blue pens", B: "black pens", whole: "pens", tagA: "blue", tagB: "black", max: 40 },
  { open: "A sock drawer has", at: "In a sock drawer", A: "white socks", B: "gray socks", whole: "socks", tagA: "white", tagB: "gray", max: 40 },
  { open: "A soccer team has", at: "On a soccer team", A: "forwards", B: "defenders", whole: "players", tagA: "forwards", tagB: "defenders", max: 24 },
  { open: "A lunch table has", at: "At a lunch table", A: "sandwiches", B: "salads", whole: "lunches", tagA: "sandwiches", tagB: "salads", max: 24 },
];

const ratio = (x: number, y: number) => `${x} : ${y}`;

/* ── Skill 1: Ratio Language ─────────────────────────────────────────── */

type Part = "A" | "B" | "T";

/** "What is the ratio of X to Y?" with X and Y each a group or all of them. */
function ratioWriting(): PracticeProblem {
  const p = pick(PAIRS);
  const [a, b] = twoDifferent(2, 9);
  const T = a + b;
  const name = (k: Part) => (k === "A" ? p.A : k === "B" ? p.B : `all the ${p.whole}`);
  const num = (k: Part) => (k === "A" ? a : k === "B" ? b : T);
  const asks: { x: Part; y: Part; wrong: [Part, Part][] }[] = [
    { x: "A", y: "B", wrong: [["B", "A"], ["A", "T"], ["B", "T"]] },
    { x: "B", y: "A", wrong: [["A", "B"], ["B", "T"], ["A", "T"]] },
    { x: "A", y: "T", wrong: [["A", "B"], ["T", "A"], ["B", "T"]] },
    { x: "B", y: "T", wrong: [["B", "A"], ["T", "B"], ["A", "T"]] },
    { x: "T", y: "A", wrong: [["A", "T"], ["A", "B"], ["T", "B"]] },
    { x: "T", y: "B", wrong: [["B", "T"], ["B", "A"], ["T", "A"]] },
  ];
  const ask = pick(asks);
  const answer = ratio(num(ask.x), num(ask.y));
  const usesWhole = ask.x === "T" || ask.y === "T";
  const steps = usesWhole
    ? [`${p.A}: ${a}, ${p.B}: ${b}`, `all the ${p.whole} means both groups together: ${a} + ${b} = ${T}`, `write ${name(ask.x)} first and ${name(ask.y)} second: ${answer}`]
    : [`${name(ask.x)}: ${num(ask.x)}, ${name(ask.y)}: ${num(ask.y)}`, `the first thing named goes first: ${answer}`];
  const last = steps.length - 1;
  const why = (c: [Part, Part]): Wrong => {
    const reversed = c[0] === ask.y && c[1] === ask.x;
    return {
      value: ratio(num(c[0]), num(c[1])),
      why: reversed ? `The order matters. The question names ${name(ask.x)} first, so its number goes first.` : `That ratio compares ${name(c[0])} to ${name(c[1])}. The question asks for ${name(ask.x)} to ${name(ask.y)}.`,
      step: reversed ? last : Math.min(1, last),
    };
  };
  return mcCard(
    `${p.open} ${a} ${p.A} and ${b} ${p.B}. What is the ratio of ${name(ask.x)} to ${name(ask.y)}?`,
    "Write the amounts in the same order as the words. The first thing named goes first. \"All the\" means both groups added together.",
    answer,
    ask.wrong.map(why),
    steps.join(" → ")
  );
}

/** Reading a ratio as a "for every" sentence. */
function forEverySentence(): PracticeProblem {
  const p = pick(PAIRS);
  const [a, b] = twoDifferent(2, 9);
  const answer = `For every ${a} ${p.A} there are ${b} ${p.B}.`;
  const diff = b > a ? `The ${p.B} outnumber the ${p.A} by ${b - a}.` : `The ${p.A} outnumber the ${p.B} by ${a - b}.`;
  // The smaller number used as a part of a "whole" that is really only the bigger group.
  const asWhole = b > a ? `${a} out of every ${b} ${p.whole} are ${p.tagA}.` : `${b} out of every ${a} ${p.whole} are ${p.tagB}.`;
  const bigName = b > a ? p.B : p.A;
  return mcCard(
    `${p.at}, the ratio of ${p.A} to ${p.B} is ${a} : ${b}. Which sentence matches the ratio?`,
    `A ratio of ${a} : ${b} follows the order of the words: ${p.A} first, ${p.B} second.`,
    answer,
    [
      { value: `For every ${b} ${p.A} there are ${a} ${p.B}.`, why: `The numbers are in the wrong order. ${cap(p.A)} are named first, so ${a} goes with ${p.A}.`, step: 1 },
      { value: asWhole, why: `That treats ${Math.max(a, b)} as all the ${p.whole}. In ${a} : ${b}, ${Math.max(a, b)} is only the ${bigName}.`, step: 1 },
      { value: diff, why: "A ratio is not a difference. It says how the amounts compare for every group, not how many more.", step: 1 },
    ],
    `${a} : ${b} follows the words, ${p.A} first and ${p.B} second → ${a} ${p.A} go with ${b} ${p.B} → ${answer}`
  );
}

/** A part-to-whole sentence from two counts. */
function partToWhole(): PracticeProblem {
  const p = pick(PAIRS);
  const [a, b] = twoDifferent(2, 9);
  const T = a + b;
  const first = randInt(0, 1) === 0;
  const [cnt, other, tag, otherTag] = first ? [a, b, p.tagA, p.tagB] : [b, a, p.tagB, p.tagA];
  const answer = `${cnt} out of every ${T} ${p.whole} are ${tag}.`;
  return mcCard(
    `${p.open} ${a} ${p.A} and ${b} ${p.B}. Which sentence is true?`,
    `Add the two groups to find how many ${p.whole} there are in all. The "out of every" number is the whole.`,
    answer,
    [
      { value: `${other} out of every ${T} ${p.whole} are ${tag}.`, why: `Check the numbers: ${other} is the other group's count, not the count of ${tag}.`, step: 0 },
      { value: `${cnt} out of every ${T} ${p.whole} are ${otherTag}.`, why: `Check the group: the ${cnt} goes with ${tag}, not with ${otherTag}.`, step: 2 },
      { value: cnt < other ? `${cnt} out of every ${other} ${p.whole} are ${tag}.` : `${other} out of every ${cnt} ${p.whole} are ${otherTag}.`, why: `That uses one group as the whole. The whole is both groups added together.`, step: 1 },
    ],
    `both groups together: ${a} + ${b} = ${T} ${p.whole} → ${cnt} of them are ${tag} → ${answer}`
  );
}

/** One group of a "for every" ratio: how many in all. */
function groupTotal(): PracticeProblem {
  const p = pick(PAIRS);
  const [a, b] = twoDifferent(2, 9);
  const T = a + b;
  return {
    id: "",
    type: "numeric",
    prompt: `${p.at}, there are ${a} ${p.A} for every ${b} ${p.B}. One group is ${a} ${p.A} and ${b} ${p.B}. How many ${p.whole} are in one group?`,
    hint: "One group has both kinds. Add the two amounts.",
    answer: T,
    traps: trapsFor(T, [
      trap(a * b, `Multiplying does not count the ${p.whole} in a group. Add the two amounts.`, 1),
      trap(a, `That is only the ${p.A}. One group also has the ${p.B}.`, 1),
      trap(b, `That is only the ${p.B}. One group also has the ${p.A}.`, 1),
      trap(Math.abs(b - a), "A difference says how many more. To count the whole group, add.", 1),
    ]),
    explanation: `one group has ${a} ${p.A} and ${b} ${p.B} → add them: ${a} + ${b} = ${T} ${p.whole}`,
  };
}

/* ── Skill 2: Equivalent Ratios ──────────────────────────────────────── */

interface Recipe {
  intro: string;
  A: string;
  B: string;
}

const RECIPES: Recipe[] = [
  { intro: "A pancake recipe uses", A: "cups of flour", B: "cups of milk" },
  { intro: "A smoothie uses", A: "cups of strawberries", B: "cups of yogurt" },
  { intro: "Green paint is made with", A: "cans of blue paint", B: "cans of yellow paint" },
  { intro: "A trail mix has", A: "scoops of nuts", B: "scoops of raisins" },
  { intro: "A bread recipe uses", A: "cups of water", B: "cups of flour" },
  { intro: "A fruit punch uses", A: "cups of juice", B: "cups of sparkling water" },
  { intro: "A bracelet pattern uses", A: "red beads", B: "blue beads" },
  { intro: "A potting mix uses", A: "pounds of soil", B: "pounds of sand" },
  { intro: "A fruit salad has", A: "cups of grapes", B: "cups of melon" },
  { intro: "A hot chocolate mix uses", A: "scoops of cocoa", B: "scoops of sugar" },
];

/** Scale a recipe up or down: how much of the other ingredient goes with a new amount? */
function scaleRecipe(): PracticeProblem {
  for (;;) {
    const r = pick(RECIPES);
    const up = randInt(0, 1) === 0;
    const fwd = randInt(0, 1) === 0; // ask for the second ingredient, given the first
    const f = randInt(2, 6);
    let ga: number, gb: number, askedBase: number, otherBase: number, asked: number, ans: number;
    if (up) {
      [ga, gb] = twoDifferent(2, 9);
      askedBase = fwd ? ga : gb;
      otherBase = fwd ? gb : ga;
      asked = f * askedBase;
      ans = f * otherBase;
    } else {
      const [x, y] = coprimePair(2, 9);
      ga = f * x;
      gb = f * y;
      askedBase = fwd ? ga : gb;
      otherBase = fwd ? gb : ga;
      asked = askedBase / f;
      ans = otherBase / f;
    }
    if (ans > 48 || asked > 48 || ga > 24 || gb > 24) continue;
    const askedName = fwd ? r.A : r.B;
    const otherName = fwd ? r.B : r.A;
    const steps = up
      ? [`${asked} ${askedName} is ${f} times as much as ${askedBase}: ${askedBase} × ${f} = ${asked}`, `use ${f} times as much of the other amount too: ${otherBase} × ${f} = ${ans}`, `${ans} ${otherName} go with ${asked} ${askedName}`]
      : [`${asked} ${askedName} is the recipe cut into ${f} equal shares: ${askedBase} ÷ ${f} = ${asked}`, `cut the other amount the same way: ${otherBase} ÷ ${f} = ${ans}`, `${ans} ${otherName} go with ${asked} ${askedName}`];
    const additive = otherBase + (asked - askedBase);
    const wrongWay = up ? otherBase / f : otherBase * f;
    return {
      id: "",
      type: "numeric",
      prompt: `${r.intro} ${ga} ${r.A} for every ${gb} ${r.B}. How many ${otherName} go with ${asked} ${askedName}?`,
      hint: up ? "How many times as much is the new amount as the amount in the recipe? Use that many times for the other ingredient too." : "The new amount is the recipe cut into equal shares. Cut the other amount into the same number of shares.",
      answer: ans,
      traps: trapsFor(ans, [
        additive > 1 && trap(additive, "Adding or subtracting the same amount from both numbers changes the mixture. Multiply or divide both by the same number.", 0),
        Number.isInteger(wrongWay) && trap(wrongWay, up ? "The recipe is getting bigger here, so multiply, not divide." : "The recipe is getting smaller here, so divide, not multiply.", 1),
        trap(asked, "That is the amount from the question. Find the other ingredient.", 2),
        trap(asked + otherBase, "Adding the two numbers does not scale the recipe. Use the same number of times for both ingredients.", 1),
      ]),
      explanation: steps.join(" → "),
    };
  }
}

interface Mix {
  name: string;
  A: string;
  B: string;
  /** "tastes the same" or "makes the same shade". */
  verb: string;
}

const MIXES: Mix[] = [
  { name: "Maya", A: "cups of lemon juice", B: "cups of water", verb: "tastes the same" },
  { name: "Leo", A: "cups of grape juice", B: "cups of sparkling water", verb: "tastes the same" },
  { name: "Zoe", A: "cans of blue paint", B: "cans of white paint", verb: "makes the same shade" },
  { name: "Omar", A: "cans of red paint", B: "cans of white paint", verb: "makes the same shade" },
  { name: "Nia", A: "scoops of cocoa", B: "cups of milk", verb: "tastes the same" },
  { name: "Eli", A: "scoops of orange powder", B: "cups of water", verb: "tastes the same" },
  { name: "Rosa", A: "cups of grapes", B: "cups of melon", verb: "tastes the same" },
  { name: "Kai", A: "cans of yellow paint", B: "cans of blue paint", verb: "makes the same shade" },
];

/** Which mixture is equivalent to this one? */
function sameMixture(): PracticeProblem {
  for (let tries = 0; tries < 300; tries++) {
    const m = pick(MIXES);
    const up = randInt(0, 1) === 0;
    const f = randInt(2, 5);
    let ga: number, gb: number, ra: number, rb: number;
    if (up) {
      [ga, gb] = twoDifferent(2, 9);
      ra = f * ga;
      rb = f * gb;
    } else {
      const [x, y] = coprimePair(2, 9);
      ga = f * x;
      gb = f * y;
      ra = x;
      rb = y;
    }
    const cands: [number, number, string, number][] = [
      [ra, gb + (ra - ga), "Adding or subtracting the same amount from both numbers does not keep the mixture the same. Multiply or divide both by the same number.", 0],
      [ra, gb, "Only the first amount changed. Both amounts must change by the same number of times.", 1],
      [rb, ra, `The amounts are the wrong way round. ${m.name} uses ${ga < gb ? "less" : "more"} ${m.A.replace(/^\w+ of /, "")} than ${m.B.replace(/^\w+ of /, "")}.`, 1],
      [ga, rb, "Only the second amount changed. Both amounts must change by the same number of times.", 1],
    ];
    const wrong = cands.filter(([x, y]) => x >= 2 && y >= 2 && x <= 60 && y <= 60 && x * rb !== y * ra && !(x === ra && y === rb));
    if (wrong.length < 3 || ra > 36 || rb > 36 || ga > 24 || gb > 24) continue;
    const text = (x: number, y: number) => `${x} ${m.A} and ${y} ${m.B}`;
    const steps = up
      ? [`${m.name}'s first amount grows from ${ga} to ${ra}, which is ${f} times as much`, `use ${f} times as much of the other amount too: ${gb} × ${f} = ${rb}`, `${text(ra, rb)} has the same ratio`]
      : [`${m.name}'s first amount shrinks from ${ga} to ${ra}: ${ga} ÷ ${f} = ${ra}`, `shrink the other amount the same way: ${gb} ÷ ${f} = ${rb}`, `${text(ra, rb)} has the same ratio`];
    return mcCard(
      `${m.name} mixes ${ga} ${m.A} with ${gb} ${m.B}. Which mixture ${m.verb} as ${m.name}'s?`,
      "A mixture is the same when both amounts are multiplied (or divided) by the same number.",
      text(ra, rb),
      wrong.map(([x, y, w, s]) => ({ value: text(x, y), why: w, step: s })),
      steps.join(" → ")
    );
  }
  throw new Error("sameMixture: no valid numbers");
}

interface BatchCtx {
  intro: string;
  A: string;
  B: string;
  one: string;
  many: string;
  unit: string;
}

const BATCHES: BatchCtx[] = [
  { intro: "A pancake recipe uses", A: "cups of flour", B: "cups of milk", one: "batch", many: "batches", unit: "cups" },
  { intro: "A trail mix uses", A: "scoops of nuts", B: "scoops of raisins", one: "batch", many: "batches", unit: "scoops" },
  { intro: "Green paint is made with", A: "cans of blue paint", B: "cans of yellow paint", one: "batch", many: "batches", unit: "cans" },
  { intro: "A bracelet pattern uses", A: "red beads", B: "blue beads", one: "bracelet", many: "bracelets", unit: "beads" },
  { intro: "A smoothie uses", A: "cups of strawberries", B: "cups of yogurt", one: "batch", many: "batches", unit: "cups" },
  { intro: "A potting mix uses", A: "pounds of soil", B: "pounds of sand", one: "batch", many: "batches", unit: "pounds" },
  { intro: "A hot chocolate mix uses", A: "scoops of cocoa", B: "scoops of sugar", one: "batch", many: "batches", unit: "scoops" },
];

/** A total for several batches. */
function batchTotal(): PracticeProblem {
  const c = pick(BATCHES);
  const [a, b] = twoDifferent(2, 9);
  const n = randInt(3, 9);
  const one = a + b;
  const ans = n * one;
  return {
    id: "",
    type: "numeric",
    prompt: `${c.intro} ${a} ${c.A} and ${b} ${c.B} in one ${c.one}. How many ${c.unit} in all are used for ${n} ${c.many}?`,
    hint: `Find the ${c.unit} in one ${c.one} first, then use ${n} times as many.`,
    answer: ans,
    traps: trapsFor(ans, [
      trap(one, `That is only one ${c.one}. The question asks for ${n} ${c.many}.`, 0),
      trap(n * a, `That is only the ${c.A}. Count the ${c.B} too.`, 1),
      trap(n * b, `That is only the ${c.B}. Count the ${c.A} too.`, 1),
      trap(n + one, `${n} says how many times to repeat. It is not added on.`, 1),
    ]),
    explanation: `one ${c.one}: ${a} + ${b} = ${one} ${c.unit} → ${n} ${c.many} use ${n} times as many → ${one} × ${n} = ${ans} ${c.unit}`,
  };
}

/** A ratio written with the smallest whole numbers. */
function simplestForm(): PracticeProblem {
  for (let tries = 0; tries < 100; tries++) {
    const p = pick(PAIRS);
    const g = randInt(2, 6);
    const [a, b] = coprimePair(1, 9);
    const ga = g * a;
    const gb = g * b;
    if (ga + gb > p.max) continue;
    const answer = ratio(a, b);
    const m = Math.min(ga, gb);
    const d = m - Math.min(a, b);
    const small = [2, 3, 5].find((q) => g % q === 0);
    const partial = small && g / small > 1 ? g / small : 0;
    const wrong: Wrong[] = [
      { value: ratio(b, a), why: `The order matters. ${cap(p.A)} are named first, so their number goes first.`, step: 2 },
      partial ? { value: ratio(a * partial, b * partial), why: "That is the same ratio, but it can still be made smaller. Divide until the two numbers share no factor.", step: 1 } : { value: ratio(ga, gb), why: "That is the ratio from the question. The question asks for the smallest whole numbers, so divide both amounts.", step: 1 },
      { value: ratio(ga - d, gb - d), why: "Subtracting the same number from both amounts changes the ratio. Divide both by the same number.", step: 0 },
      { value: ratio(ga, gb), why: "That is the ratio from the question. The question asks for the smallest whole numbers, so divide both amounts.", step: 1 },
    ];
    return mcCard(
      `${p.open} ${ga} ${p.A} and ${gb} ${p.B}. Which ratio of ${p.A} to ${p.B} is the same, written with the smallest whole numbers?`,
      "Divide both numbers by the same number, as many times as you can, until they share no more factors.",
      answer,
      wrong,
      `both ${ga} and ${gb} can be divided by ${g} → ${ga} ÷ ${g} = ${a} and ${gb} ÷ ${g} = ${b} → ${a} and ${b} share no factor, so the ratio is ${answer}`
    );
  }
  throw new Error("simplestForm: no valid numbers");
}

/* ── Skill 3: Ratio Tables and Tape Diagrams ─────────────────────────── */

interface TableCtx {
  intro: string;
  same: string;
  A: string;
  B: string;
}

const TABLES: TableCtx[] = [
  { intro: "A pancake recipe uses flour and milk.", same: "Each column is the same recipe.", A: "Cups of flour", B: "Cups of milk" },
  { intro: "Green paint is made from blue paint and yellow paint.", same: "Each column makes the same shade of green.", A: "Cans of blue", B: "Cans of yellow" },
  { intro: "A trail mix has nuts and raisins.", same: "Each column is the same mix.", A: "Scoops of nuts", B: "Scoops of raisins" },
  { intro: "A lemonade uses lemon juice and water.", same: "Each column tastes the same.", A: "Cups of juice", B: "Cups of water" },
  { intro: "A bracelet pattern uses red beads and blue beads.", same: "Each column follows the same pattern.", A: "Red beads", B: "Blue beads" },
  { intro: "A potting mix has soil and sand.", same: "Each column is the same mix.", A: "Pounds of soil", B: "Pounds of sand" },
  { intro: "A smoothie uses strawberries and yogurt.", same: "Each column is the same smoothie.", A: "Cups of strawberries", B: "Cups of yogurt" },
  { intro: "A cafe makes fruit punch from juice and sparkling water.", same: "Each column tastes the same.", A: "Cups of juice", B: "Cups of sparkling water" },
];

const MULTIPLIERS = [
  [1, 2, 3, 4],
  [1, 2, 3, 5],
  [1, 2, 4, 5],
  [1, 3, 4, 6],
  [2, 4, 6, 8],
  [2, 4, 6, 10],
  [3, 6, 9, 12],
];

/** A ratio table with one missing number. */
function missingInTable(): PracticeProblem {
  for (;;) {
    const t = pick(TABLES);
    const ms = pick(MULTIPLIERS);
    const [x, y] = twoDifferent(1, 9);
    const rowA = ms.map((k) => k * x);
    const rowB = ms.map((k) => k * y);
    if (Math.max(...rowA, ...rowB) > 60) continue;
    const hiddenRow = randInt(0, 1); // 0 hides a number in the first row
    const hiddenCol = randInt(0, 3);
    const shown = (row: number[], r: number) => row.map((v, c) => (r === hiddenRow && c === hiddenCol ? "?" : v));
    const hidRow = hiddenRow === 0 ? rowA : rowB;
    const knownRow = hiddenRow === 0 ? rowB : rowA;
    const ans = hidRow[hiddenCol];
    const knownVal = knownRow[hiddenCol];
    // A full column to scale from, where the step is a whole number of times.
    const refs = ms.map((k, c) => c).filter((c) => c !== hiddenCol && (ms[hiddenCol] % ms[c] === 0 || ms[c] % ms[hiddenCol] === 0));
    if (!refs.length) continue;
    const ref = refs[0];
    const refKnown = knownRow[ref];
    const refHidden = hidRow[ref];
    const bigger = ms[hiddenCol] >= ms[ref];
    const f = bigger ? ms[hiddenCol] / ms[ref] : ms[ref] / ms[hiddenCol];
    const op = bigger ? "×" : "÷";
    const hiddenIsA = hiddenRow === 0;
    const labels = hiddenIsA ? [t.A, t.B] : [t.B, t.A];
    const steps = [
      `use a full column: ${hiddenIsA ? `${refHidden} and ${refKnown}` : `${refKnown} and ${refHidden}`} (${t.A} and ${t.B})`,
      `${refKnown} ${op} ${f} = ${knownVal}, so the ${labels[1].toLowerCase()} row is ${bigger ? "multiplied" : "divided"} by ${f}`,
      `do the same to the ${labels[0].toLowerCase()} row: ${refHidden} ${op} ${f} = ${ans}`,
    ];
    const additive = refHidden + (knownVal - refKnown);
    const doubled = knownVal * 2;
    const countOn = hiddenCol >= 2 ? hidRow[hiddenCol - 1] + (hidRow[hiddenCol - 1] - hidRow[hiddenCol - 2]) : 0;
    const flipped = (knownVal * refHidden) / refKnown === ans ? 0 : (knownVal * refKnown) / refHidden;
    return {
      id: "",
      type: "numeric",
      prompt: `${t.intro} ${t.same} ${promptTable([
        { label: t.A, cells: shown(rowA, 0) },
        { label: t.B, cells: shown(rowB, 1) },
      ])} What number should replace the ? in the table?`,
      hint: `Find a column with both numbers. How do you get from its ${labels[1].toLowerCase()} number to ${knownVal}? Do the same to its ${labels[0].toLowerCase()} number.`,
      answer: ans,
      traps: trapsFor(ans, [
        additive > 0 && trap(additive, "Adding the same amount to both rows does not keep the ratio. Multiply or divide both rows by the same number.", 1),
        trap(knownVal, "That is the number already in this column. Find the missing one in the other row.", 2),
        countOn > 0 && trap(countOn, "Counting on by the same jump only works when the columns go up evenly. Check how many times each column is as big as a full one.", 1),
        Number.isInteger(flipped) && flipped > 0 && trap(flipped, "The two rows scale by the same number of times, so the numbers in a full column are not swapped.", 1),
        trap(doubled, "Check how many times the new column is as big as a full column. It is not always 2.", 1),
      ]),
      explanation: steps.join(" → "),
    };
  }
}

interface CompareCtx {
  J: string;
  W: string;
  rule: string;
  more: string;
  same: string;
}

const COMPARES: CompareCtx[] = [
  { J: "cups of lemon juice", W: "cups of water", rule: "More lemon juice for the same amount of water tastes more lemony.", more: "tastes more lemony", same: "The two mixes taste the same." },
  { J: "scoops of cocoa", W: "cups of milk", rule: "More cocoa for the same amount of milk tastes more chocolatey.", more: "tastes more chocolatey", same: "The two mixes taste the same." },
  { J: "cans of blue paint", W: "cans of white paint", rule: "More blue for the same amount of white makes a darker blue.", more: "is a darker blue", same: "The two mixes are the same shade." },
  { J: "cups of orange juice", W: "cups of seltzer", rule: "More juice for the same amount of seltzer tastes more orangey.", more: "tastes more orangey", same: "The two mixes taste the same." },
  { J: "scoops of sugar", W: "cups of tea", rule: "More sugar for the same amount of tea tastes sweeter.", more: "tastes sweeter", same: "The two mixes taste the same." },
  { J: "cans of red paint", W: "cans of white paint", rule: "More red for the same amount of white makes a deeper pink.", more: "is a deeper pink", same: "The two mixes are the same shade." },
];

/** Which mixture has more of the key ingredient for the same amount of the other? */
function compareMixes(): PracticeProblem {
  for (let tries = 0; tries < 300; tries++) {
    const c = pick(COMPARES);
    let a1: number, b1: number, a2: number, b2: number;
    if (randInt(0, 3) === 0) {
      const [x, y] = coprimePair(2, 5);
      const [m1, m2] = twoDifferent(1, 3);
      [a1, b1, a2, b2] = [m1 * x, m1 * y, m2 * x, m2 * y];
    } else {
      a1 = randInt(2, 9);
      b1 = randInt(3, 10);
      a2 = randInt(2, 9);
      b2 = randInt(3, 10);
    }
    if (Math.min(a1, b1, a2, b2) < 2 || Math.max(a1, b1, a2, b2) > 12) continue;
    if (a1 === a2 && b1 === b2) continue;
    const prompt = `Mix A uses ${a1} ${c.J} and ${b1} ${c.W}. Mix B uses ${a2} ${c.J} and ${b2} ${c.W}. ${c.rule} Which statement is true?`;
    if (prompt.length > 220) continue;
    const L = lcm(b1, b2);
    const mA = L / b1;
    const mB = L / b2;
    const x = a1 * mA;
    const y = a2 * mB;
    const aMore = `Mix A ${c.more}.`;
    const bMore = `Mix B ${c.more}.`;
    const tie = x === y;
    const answer = tie ? c.same : x > y ? aMore : bMore;
    const verdict = tie ? `${x} and ${y} are equal, so the two mixes are the same` : `${x > y ? x : y} is more than ${x > y ? y : x}, so Mix ${x > y ? "A" : "B"} ${c.more}`;
    const steps = [
      `give both mixes ${L} ${c.W}, since ${b1} × ${mA} = ${L} and ${b2} × ${mB} = ${L}`,
      `Mix A: ${a1} × ${mA} = ${x} ${c.J}, Mix B: ${a2} × ${mB} = ${y} ${c.J}`,
      verdict,
    ];
    const cannot = "It cannot be told, because the amounts are different.";
    const W2 = c.W.replace(/^\w+ of /, "");
    const J2 = c.J.replace(/^\w+ of /, "");
    const scaleWhy = `Compare the two mixes for the same amount of ${W2}. Scale them first, then look at the ${J2}.`;
    const wrong: Wrong[] = tie
      ? [
          { value: aMore, why: `Mix A may have more ${J2}, but it may also have more ${W2}. Scale both to the same amount of ${W2} before you compare.`, step: 1 },
          { value: bMore, why: `Mix B may have more ${J2}, but it may also have more ${W2}. Scale both to the same amount of ${W2} before you compare.`, step: 1 },
          { value: cannot, why: "Different amounts can still be compared. Scale both mixes to the same amount first.", step: 0 },
        ]
      : [
          { value: x > y ? bMore : aMore, why: scaleWhy, step: 2 },
          { value: c.same, why: `Same ${c.same.includes("shade") ? "shade" : "taste"} needs the same ratio. Scale both mixes to the same amount of ${W2} and check.`, step: 2 },
          { value: cannot, why: "Different amounts can still be compared. Scale both mixes to the same amount first.", step: 0 },
        ];
    return mcCard(
      prompt,
      `Give both mixes the same amount of ${c.W.replace(/^\w+ of /, "")}. Then compare the ${c.J.replace(/^\w+ of /, "")}.`,
      answer,
      wrong,
      steps.join(" → ")
    );
  }
  throw new Error("compareMixes: no valid numbers");
}

/** Share a total in a given ratio. */
function splitTotal(): PracticeProblem {
  const p = pick(PAIRS);
  const [a, b] = coprimePair(1, 7);
  const k = randInt(2, 9);
  const T = k * (a + b);
  if (T > p.max) return splitTotal();
  const askA = randInt(0, 1) === 0;
  const parts = askA ? a : b;
  const otherParts = askA ? b : a;
  const ans = parts * k;
  const asked = askA ? p.A : p.B;
  const steps = [`${a} + ${b} = ${a + b} equal parts in all (a tape cut into ${a + b} pieces)`, `each part is ${T} ÷ ${a + b} = ${k} ${p.whole}`, `${asked} are ${parts} parts: ${parts} × ${k} = ${ans}`];
  return {
    id: "",
    type: "numeric",
    prompt: `${p.open} ${T} ${p.whole}. The ratio of ${p.A} to ${p.B} is ${a} : ${b}. How many ${asked} are there?`,
    hint: `Draw a tape with ${a} + ${b} equal parts. Find how many ${p.whole} one part stands for, then count the parts for ${asked}.`,
    answer: ans,
    traps: trapsFor(ans, [
      trap(k, `That is the number of ${p.whole} in one part. The ${asked} take up ${parts} ${parts === 1 ? "part" : "parts"}.`, 1),
      trap(otherParts * k, `That is the number of ${askA ? p.B : p.A}. The question asks for the ${asked}.`, 2),
      trap(Math.round((T / parts) * 100) / 100, `Do not divide the total by ${parts}. First divide it by the number of parts in all, ${a + b}.`, 0),
      trap(T - parts, `Subtracting does not split a total in a ratio. Find the size of one part, then multiply.`, 0),
    ]),
    explanation: steps.join(" → "),
  };
}

/** One group's amount is given: find the other group, or all of them. */
function fromOnePart(): PracticeProblem {
  for (;;) {
    const p = pick(PAIRS);
    const [a, b] = coprimePair(1, 7);
    const k = randInt(2, 9);
    const knownIsA = randInt(0, 1) === 0;
    const knownParts = knownIsA ? a : b;
    const otherParts = knownIsA ? b : a;
    const g = k * knownParts;
    const inAll = randInt(0, 1) === 0;
    const ans = inAll ? k * (a + b) : k * otherParts;
    if (g < 2 || k * (a + b) > p.max) continue;
    const knownName = knownIsA ? p.A : p.B;
    const otherName = knownIsA ? p.B : p.A;
    const steps = [
      `${knownName}: ${knownParts} ${knownParts === 1 ? "part" : "parts"} = ${g}, so one part is ${g} ÷ ${knownParts} = ${k}`,
      inAll ? `in all: ${a} + ${b} = ${a + b} parts` : `${otherName}: ${otherParts} ${otherParts === 1 ? "part" : "parts"}`,
      inAll ? `${a + b} × ${k} = ${ans} ${p.whole}` : `${otherParts} × ${k} = ${ans} ${otherName}`,
    ];
    return {
      id: "",
      type: "numeric",
      prompt: `${p.at}, the ratio of ${p.A} to ${p.B} is ${a} : ${b}. There are ${g} ${knownName}. How many ${inAll ? `${p.whole} are there in all` : `${otherName} are there`}?`,
      hint: `The ${knownName} take up ${knownParts} ${knownParts === 1 ? "part" : "parts"} of a tape. Find how many ${knownIsA ? p.A : p.B} one part stands for.`,
      answer: ans,
      traps: trapsFor(ans, [
        trap(k, "That is the size of one part. Count how many parts the question asks about.", 1),
        trap(g + (inAll ? otherParts : otherParts - knownParts), "Adding the ratio numbers to the amount does not scale it. Find the size of one part, then multiply.", 0),
        trap(g * otherParts, "Do not multiply the amount by the ratio number. First find the size of one part.", 0),
        inAll ? trap(g + otherParts, "Adding a ratio number to the amount is not enough. Count all the parts and multiply by the size of one part.", 2) : trap(g, "That is the amount from the question. Find the other group.", 2),
        inAll && trap(a + b, "That counts the parts, not the " + p.whole + ". Multiply the number of parts by the size of one part.", 2),
      ]),
      explanation: steps.join(" → "),
    };
  }
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-ratio-language": (seeds) =>
    fillToCount("p6-ratio-language", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 4;
      if (kind === 0) return ratioWriting();
      if (kind === 1) return forEverySentence();
      if (kind === 2) return partToWhole();
      return groupTotal();
    }),

  "p6-equivalent-ratios": (seeds) =>
    fillToCount("p6-equivalent-ratios", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 4;
      if (kind === 0) return scaleRecipe();
      if (kind === 1) return sameMixture();
      if (kind === 2) return batchTotal();
      return simplestForm();
    }),

  "p6-ratio-tables": (seeds) =>
    fillToCount("p6-ratio-tables", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 4;
      if (kind === 0) return missingInTable();
      if (kind === 1) return compareMixes();
      if (kind === 2) return splitTotal();
      return fromOnePart();
    }),
};
