import type { PracticeProblem, Trap } from "@/types";
import { PROBLEM_NAMES, PROBLEMS_PER_SKILL, fillToCount, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 4, Dividing Fractions. Every card is a short situation
   with units, or a plain computation where the computation is the skill.
   Numbers are exact fractions [top, bottom]; a numeric key is stored as the
   decimal value, and the grader accepts the same value typed as a fraction
   ("11/7"), a mixed number ("1 4/7") or a rounded decimal. */

/* ── Fractions ─────────────────────────────────────────────────────────── */

type Fr = [number, number];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const fr = (n: number, d = 1): Fr => {
  const g = gcd(n, d) || 1;
  return [n / g, d / g];
};
const mul = (a: Fr, b: Fr): Fr => fr(a[0] * b[0], a[1] * b[1]);
const rec = (a: Fr): Fr => fr(a[1], a[0]);
const dvd = (a: Fr, b: Fr): Fr => mul(a, rec(b));
const val = (a: Fr) => a[0] / a[1];
const isWhole = (a: Fr) => a[1] === 1;
const isMixed = (a: Fr) => a[1] !== 1 && a[0] > a[1];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** "7/2", or "3" when it is whole. */
const ft = (a: Fr): string => (a[1] === 1 ? `${a[0]}` : `${a[0]}/${a[1]}`);
/** "3 1/2" for a number above 1 that is not whole, otherwise as ft. */
const mt = (a: Fr): string => (isMixed(a) ? `${Math.floor(a[0] / a[1])} ${a[0] % a[1]}/${a[1]}` : ft(a));
/** An unreduced product written as one fraction: 6 and 4/3 give "24/3". */
const rawProduct = (a: Fr, b: Fr): string => {
  const n = a[0] * b[0];
  const d = a[1] * b[1];
  return d === 1 ? `${n}` : `${n}/${d}`;
};
/** The whole number part and the leftover top of a mixed number. */
const wholePart = (a: Fr) => Math.floor(a[0] / a[1]);
const leftover = (a: Fr) => a[0] % a[1];

interface U {
  s: string;
  p: string;
}
const CUP: U = { s: "cup", p: "cups" };
const FOOT: U = { s: "foot", p: "feet" };
const POUND: U = { s: "pound", p: "pounds" };
const LITER: U = { s: "liter", p: "liters" };
const MILE: U = { s: "mile", p: "miles" };
const YARD: U = { s: "yard", p: "yards" };
const HOUR: U = { s: "hour", p: "hours" };
const GALLON: U = { s: "gallon", p: "gallons" };
const METER: U = { s: "meter", p: "meters" };
const INCH: U = { s: "inch", p: "inches" };
const SQ_METER: U = { s: "square meter", p: "square meters" };
const SQ_FOOT: U = { s: "square foot", p: "square feet" };
const CU_FOOT: U = { s: "cubic foot", p: "cubic feet" };

/** An amount with its unit, singular for 1 and for a fraction under 1: "1 foot", "3/4 cup", "2 1/2 cups". */
function amt(a: Fr, u: U): string {
  const v = val(a);
  if (v === 1) return `1 ${u.s}`;
  return `${mt(a)} ${v < 1 ? u.s : u.p}`;
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}
const nameOf = () => pick(PROBLEM_NAMES);

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

type Wrong = { value: string; why: string; step?: number };

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").toLowerCase() === b.replace(/\s+/g, "").toLowerCase();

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

function numCard(prompt: string, hint: string, answer: Fr, wrong: (Trap | null)[], steps: string[]): PracticeProblem {
  return {
    id: "",
    type: "numeric",
    prompt,
    hint,
    answer: val(answer),
    traps: trapsFor(val(answer), wrong),
    explanation: steps.join(" → "),
  };
}

/** The prompt tail that says how to write a non-whole answer. */
const WRITE = " Write it as a fraction or a mixed number.";
const tailFor = (ans: Fr) => (isWhole(ans) ? "" : WRITE);

/** All values must differ (a card whose wrong choices land on the key is not a card). */
function allDistinct(values: number[]): boolean {
  for (let i = 0; i < values.length; i++) for (let j = i + 1; j < values.length; j++) if (near(values[i], values[j])) return false;
  return true;
}

/* ── Situations ────────────────────────────────────────────────────────── */

/** "How many groups": a total and the size of one group. W and f arrive written with their units. */
interface GroupCtx {
  u: U;
  thing: U;
  story: (n: string, W: string, f: string) => string;
  /** The same story with the size of one group told first. */
  alt?: (n: string, W: string, f: string) => string;
  q: (n: string) => string;
}

const GROUP_CTX: GroupCtx[] = [
  {
    u: CUP,
    thing: { s: "batch", p: "batches" },
    story: (n, W, f) => `${n} has ${W} of flour. Each batch of muffins uses ${f}.`,
    alt: (n, W, f) => `Each batch of muffins uses ${f} of flour. ${n} has ${W} of flour.`,
    q: (n) => `How many batches can ${n} make?`,
  },
  {
    u: FOOT,
    thing: { s: "piece", p: "pieces" },
    story: (n, W, f) => `A ribbon is ${W} long. ${n} cuts it into pieces that are each ${f} long.`,
    alt: (n, W, f) => `${n} cuts ribbon into pieces that are each ${f} long. The ribbon is ${W} long.`,
    q: (n) => `How many pieces does ${n} get?`,
  },
  {
    u: POUND,
    thing: { s: "snack bag", p: "snack bags" },
    story: (n, W, f) => `A bag has ${W} of trail mix. ${n} puts ${f} in each snack bag.`,
    alt: (n, W, f) => `${n} puts ${f} of trail mix in each snack bag. A bag has ${W} of trail mix.`,
    q: (n) => `How many snack bags can ${n} fill?`,
  },
  {
    u: LITER,
    thing: { s: "glass", p: "glasses" },
    story: (n, W, f) => `A jug has ${W} of juice. Each glass holds ${f}.`,
    alt: (n, W, f) => `Each glass holds ${f}. A jug has ${W} of juice.`,
    q: (n) => `How many glasses can ${n} fill from the jug?`,
  },
  {
    u: MILE,
    thing: { s: "lap", p: "laps" },
    story: (n, W, f) => `${n} runs ${W} in all, in laps that are each ${f} long.`,
    q: (n) => `How many laps does ${n} run?`,
  },
  {
    u: YARD,
    thing: { s: "cover", p: "covers" },
    story: (n, W, f) => `${n} has ${W} of fabric. Each pillow cover needs ${f}.`,
    alt: (n, W, f) => `Each pillow cover needs ${f} of fabric. ${n} has ${W} of fabric.`,
    q: (n) => `How many covers can ${n} make?`,
  },
  {
    u: HOUR,
    thing: { s: "drill", p: "drills" },
    story: (_n, W, f) => `A practice lasts ${W}. Each drill takes ${f}.`,
    alt: (_n, W, f) => `Each drill takes ${f}. A practice lasts ${W}.`,
    q: () => "How many drills fit in the practice?",
  },
  {
    u: GALLON,
    thing: { s: "birdhouse", p: "birdhouses" },
    story: (n, W, f) => `A can has ${W} of paint. ${n} uses ${f} for each birdhouse.`,
    q: (n) => `How many birdhouses can ${n} paint?`,
  },
];

/** A practice or a movie does not last 9 hours. */
const tooLong = (c: GroupCtx, W: Fr) => c.u === HOUR && val(W) > 4;

const groupPrompt = (c: GroupCtx, n: string, W: Fr, f: Fr, alt = false) => {
  const s = alt && c.alt ? c.alt(n, amt(W, c.u), amt(f, c.u)) : c.story(n, amt(W, c.u), amt(f, c.u));
  return `${s} ${c.q(n)}`;
};

/** "How much in each group": a total shared equally among k. */
interface EachCtx {
  u: U;
  /** The whole sentence, with the question. */
  say: (n: string, W: string, k: number) => string;
}

const EACH_CTX: EachCtx[] = [
  { u: POUND, say: (n, W, k) => `${n} has ${W} of cheese to put equally on ${k} sandwiches. How many pounds of cheese go on each sandwich?` },
  { u: GALLON, say: (n, W, k) => `${n} splits ${W} of paint equally among ${k} birdhouses. How many gallons of paint does each birdhouse get?` },
  { u: FOOT, say: (_n, W, k) => `A ribbon that is ${W} long is cut into ${k} equal pieces. How many feet long is each piece?` },
  { u: LITER, say: (n, W, k) => `${n} pours ${W} of juice equally into ${k} cups. How many liters of juice go in each cup?` },
  { u: POUND, say: (_n, W, k) => `${W} of rice is shared equally among ${k} friends. How many pounds of rice does each friend get?` },
  { u: YARD, say: (_n, W, k) => `A piece of fabric ${W} long is cut into ${k} equal scarves. How many yards long is each scarf?` },
  { u: HOUR, say: (n, W, k) => `${n} spends ${W} on homework, split equally across ${k} subjects. How many hours go to each subject?` },
];

/* ═════════════════════════ Skill 1: What Division Means ═════════════════ */

/** How many groups of 1/k fit in W wholes. */
function groupsUnit(): PracticeProblem {
  const c = pick(GROUP_CTX);
  const n = nameOf();
  const k = pick([2, 3, 4, 5, 6, 8]);
  const W = c.u === HOUR ? randInt(2, 4) : randInt(2, 9);
  const f = fr(1, k);
  const ans = W * k;
  return numCard(
    groupPrompt(c, n, fr(W), f),
    `Ask how many groups of ${ft(f)} fit in 1 whole ${c.u.s}. Then think about ${W} wholes.`,
    fr(ans),
    [
      trap(W / k, `That divides by ${k}. But each whole ${c.u.s} holds ${k} groups, so there are more groups than ${c.u.p}, not fewer.`, 1),
      trap(k, `That is the groups in just 1 ${c.u.s}. There are ${W} ${c.u.p}.`, 1),
      trap(W + k, "Adding does not count groups. Count how many groups fit in each whole, then do that for every whole.", 2),
    ],
    [`1 ${c.u.s} has ${k} groups of ${ft(f)} ${c.u.s}`, `${W} ${c.u.p} have ${W} × ${k} groups`, `${W} × ${k} = ${ans}, so ${ans} ${c.thing.p}`]
  );
}

/** A whole number of units shared equally among more people: the answer is a fraction below 1. */
function eachWhole(): PracticeProblem {
  const c = pick(EACH_CTX);
  const n = nameOf();
  const k = randInt(2, 8);
  const W = randInt(1, k - 1);
  const ans = fr(W, k);
  const reduced = ans[0] !== W || ans[1] !== k;
  return numCard(
    `${c.say(n, amt(fr(W), c.u), k)} Write it as a fraction.`,
    `Equal sharing is division. The amount being shared goes first: ${W} ÷ ${k}. A division can be written as a fraction.`,
    ans,
    [
      trap(k / W, "That puts the number of shares on top. The amount being shared goes on top of the fraction.", 1),
      trap(W * k, "Sharing makes each share smaller, so multiplying cannot be right.", 1),
      W > 1 ? trap(1 / k, `That would be right for 1 ${c.u.s}. Here there are ${W} ${c.u.p} to share.`, 1) : null,
    ],
    [
      `sharing ${W} ${W === 1 ? c.u.s : c.u.p} equally among ${k} means ${W} ÷ ${k}`,
      `a division can be written as a fraction: ${W} ÷ ${k} = ${W}/${k}`,
      `${W}/${k}${reduced ? ` = ${ft(ans)}` : ""}, so each gets ${ft(ans)} ${c.u.s}`,
    ]
  );
}

/** A fraction of a unit shared equally among k. */
function eachFrac(): PracticeProblem {
  const c = pick(EACH_CTX);
  const n = nameOf();
  const b = randInt(2, 8);
  const a = randInt(1, b - 1);
  const k = randInt(2, 5);
  const F = fr(a, b);
  const ans = fr(a, b * k);
  const Fs = ft(F);
  const raw = `${F[0]}/${F[1] * k}`;
  return numCard(
    `${c.say(n, amt(F, c.u), k)} Write it as a fraction.`,
    `Taking one of ${k} equal shares is dividing by ${k}, which is the same as multiplying by 1/${k}.`,
    ans,
    [
      trap(val(mul(F, fr(k))), `That multiplies by ${k}. Sharing makes each piece smaller than the whole amount.`, 1),
      trap(val(dvd(fr(k), F)), "That flips the wrong number. Only the number you divide by gets flipped.", 1),
      trap(F[0] / (F[1] + k), `That adds ${k} to the bottom. Each of the ${F[1]} parts is cut into ${k} smaller parts, so multiply the bottom by ${k}.`, 1),
    ],
    [`one of ${k} equal shares of ${Fs} is ${Fs} ÷ ${k}, the same as ${Fs} × 1/${k}`, `${Fs} × 1/${k} = ${raw}`, `${raw}${ft(ans) !== raw ? ` = ${ft(ans)}` : ""}, so each gets ${ft(ans)} ${c.u.s}`]
  );
}

/** Which division matches a story: the total comes first. */
function matchExpr(): PracticeProblem {
  const n = nameOf();
  if (randInt(0, 2) > 0) {
    const c = pick(GROUP_CTX.filter((x) => x.alt));
    const alt = randInt(0, 1) === 1;
    const W = randInt(0, 2) === 0 ? fr(randInt(2, 4) * 2 + 1, 2) : fr(randInt(2, 9));
    if (tooLong(c, W)) return matchExpr();
    const f = pick([fr(1, 2), fr(1, 3), fr(1, 4), fr(2, 3), fr(3, 4), fr(1, 8), fr(3, 8), fr(2, 5), fr(1, 5)]);
    const A = mt(W);
    const B = ft(f);
    if (!allDistinct([val(W) / val(f), val(f) / val(W), val(W) * val(f), val(W) - val(f)])) return matchExpr();
    return mcCard(
      `${groupPrompt(c, n, W, f, alt)} Which expression matches the story?`,
      "The question asks how many groups fit. Which number is the total, and which is the size of one group?",
      `${A} ÷ ${B}`,
      [
        { value: `${B} ÷ ${A}`, why: "That has the numbers in the wrong order. The total you are splitting into groups goes first.", step: 1 },
        { value: `${A} × ${B}`, why: "Multiplying finds a total from equal groups. Here the total is known and you want the number of groups.", step: 1 },
        { value: `${A} − ${B}`, why: "Subtracting takes one group away once. The story asks how many groups fit in the total.", step: 1 },
      ],
      [`${A} is the total and ${B} is the size of each group`, "how many groups fit means total ÷ size of one group", `${A} ÷ ${B}`]
    );
  }
  const c = pick(EACH_CTX);
  const k = randInt(2, 6);
  const W = pick([fr(1, 2), fr(3, 4), fr(2, 3), fr(1, 3), fr(5, 6), fr(3, 5), fr(1), fr(2), fr(3)]);
  const A = ft(W);
  if (!allDistinct([val(W) / k, k / val(W), val(W) * k, val(W) + k])) return matchExpr();
  return mcCard(
    `${c.say(n, amt(W, c.u), k)} Which expression matches the story?`,
    "Equal sharing is division. Which number is being shared, and which is the number of shares?",
    `${A} ÷ ${k}`,
    [
      { value: `${k} ÷ ${A}`, why: "That has the numbers in the wrong order. The amount being shared goes first.", step: 1 },
      { value: `${A} × ${k}`, why: "Multiplying makes the amount bigger. Sharing makes each share smaller.", step: 1 },
      { value: `${A} + ${k}`, why: "Adding does not share anything out. Equal sharing is division.", step: 1 },
    ],
    [`${A} is the amount being shared and ${k} is the number of shares`, "sharing equally means amount ÷ number of shares", `${A} ÷ ${k}`]
  );
}

interface MatchCtx {
  groups: (W: number, f: Fr) => string;
  share: (W: number, f: Fr) => string;
  times: (W: number, f: Fr) => string;
  left: (W: number, f: Fr) => string;
}

const MATCH_CTX: MatchCtx[] = [
  {
    groups: (W, f) => `How many ${ft(f)}-cup scoops fit in ${W} cups of flour?`,
    share: (W, f) => `${ft(f)} cup of flour is split equally among ${W} bowls. How much flour is in each bowl?`,
    times: (W, f) => `${W} scoops each hold ${ft(f)} cup of flour. How many cups of flour is that in all?`,
    left: (W, f) => `A bin has ${W} cups of flour. One batch uses ${ft(f)} cup. How many cups are left?`,
  },
  {
    groups: (W, f) => `How many ${ft(f)}-foot pieces fit in a ribbon that is ${W} feet long?`,
    share: (W, f) => `A ribbon ${ft(f)} foot long is cut into ${W} equal pieces. How long is each piece?`,
    times: (W, f) => `${W} pieces of ribbon are each ${ft(f)} foot long. How long are they all together?`,
    left: (W, f) => `A ribbon is ${W} feet long. ${ft(f)} foot is cut off. How much ribbon is left?`,
  },
  {
    groups: (W, f) => `How many ${ft(f)}-pound bags can be filled from ${W} pounds of trail mix?`,
    share: (W, f) => `${ft(f)} pound of trail mix is split equally among ${W} hikers. How much does each hiker get?`,
    times: (W, f) => `${W} hikers each carry ${ft(f)} pound of trail mix. How much do they carry in all?`,
    left: (W, f) => `A bag has ${W} pounds of trail mix. ${ft(f)} pound is eaten. How many pounds are left?`,
  },
  {
    groups: (W, f) => `How many ${ft(f)}-liter glasses can be filled from ${W} liters of juice?`,
    share: (W, f) => `${ft(f)} liter of juice is split equally among ${W} cups. How much juice is in each cup?`,
    times: (W, f) => `${W} bottles each hold ${ft(f)} liter of juice. How many liters is that in all?`,
    left: (W, f) => `A jug has ${W} liters of juice. ${ft(f)} liter is poured out. How many liters are left?`,
  },
];

/** Which story matches W ÷ f? */
function matchStory(): PracticeProblem {
  const c = pick(MATCH_CTX);
  const W = randInt(2, 9);
  const f = pick([fr(1, 2), fr(1, 3), fr(1, 4), fr(2, 3), fr(3, 4), fr(1, 8), fr(3, 8), fr(2, 5), fr(1, 5), fr(5, 6)]);
  if (!allDistinct([W / val(f), val(f) / W, W * val(f), W - val(f)])) return matchStory();
  return mcCard(
    `Which story matches ${W} ÷ ${ft(f)}?`,
    `In ${W} ÷ ${ft(f)}, the ${W} is the total and ${ft(f)} is the size of each group. Look for the story that asks how many groups fit.`,
    c.groups(W, f),
    [
      { value: c.share(W, f), why: `That story divides ${ft(f)} by ${W}, the numbers the other way around.`, step: 1 },
      { value: c.times(W, f), why: "That story multiplies: it finds a total from equal groups.", step: 1 },
      { value: c.left(W, f), why: "That story subtracts. It takes one group away once.", step: 1 },
    ],
    [`in ${W} ÷ ${ft(f)}, ${W} is the total and ${ft(f)} is the size of a group`, `division asks how many groups of ${ft(f)} fit in ${W}`, `that is the story that asks how many ${ft(f)} fit in ${W}`]
  );
}

/** Which multiplication sentence checks a division? */
function checkEq(): PracticeProblem {
  const n = nameOf();
  const kind = randInt(0, 2);
  let A: Fr, B: Fr, Q: Fr;
  if (kind === 0) {
    B = fr(randInt(2, 6));
    Q = pick([fr(1, 6), fr(1, 8), fr(1, 4), fr(1, 10), fr(1, 12), fr(1, 3)]);
  } else if (kind === 1) {
    B = pick([fr(1, 2), fr(1, 3), fr(1, 4), fr(2, 3), fr(3, 4), fr(2, 5)]);
    Q = fr(randInt(2, 12));
  } else {
    B = pick([fr(1, 2), fr(1, 4), fr(1, 3), fr(2, 3), fr(3, 4)]);
    Q = pick([fr(2), fr(3), fr(4), fr(3, 2), fr(5, 2)]);
  }
  A = mul(B, Q);
  const a = mt(A), b = mt(B), q = mt(Q);
  const lies = [
    { v: `${a} × ${b} = ${q}`, ok: near(val(A) * val(B), val(Q)) },
    { v: `${q} × ${a} = ${b}`, ok: near(val(Q) * val(A), val(B)) },
    { v: `${q} + ${b} = ${a}`, ok: near(val(Q) + val(B), val(A)) },
  ];
  if (lies.some((l) => l.ok)) return checkEq();
  return mcCard(
    `${n} says ${a} ÷ ${b} = ${q}. Which multiplication sentence checks the work?`,
    "A division and a multiplication tell the same story: (answer) × (the number you divided by) = (the number you started with).",
    `${q} × ${b} = ${a}`,
    [
      { value: lies[0].v, why: "That multiplies the two numbers you started with. The check multiplies the answer by the number you divided by.", step: 1 },
      { value: lies[1].v, why: "That uses the starting number as a factor. In the check, the starting number is the product.", step: 1 },
      { value: lies[2].v, why: "Division is undone by multiplication, not by addition.", step: 1 },
    ],
    ["a division can be checked with (answer) × (the number you divided by) = (the number you started with)", `the answer is ${q}, the number divided by is ${b}, and the number started with is ${a}`, `${q} × ${b} = ${a}`]
  );
}

/** The blank in ? × f = W. */
function relationship(): PracticeProblem {
  const n = nameOf();
  const f = pick([fr(2, 3), fr(3, 4), fr(2, 5), fr(3, 5), fr(5, 6), fr(3, 8), fr(5, 8), fr(4, 5)]);
  const c = randInt(2, 12);
  const W = mul(f, fr(c));
  if (val(W) > 12) return relationship();
  const Wt = mt(W);
  const ftx = ft(f);
  const eq = `? × ${ftx} = ${Wt}`;
  const t = randInt(0, 3);
  const lead =
    t === 0
      ? `${n} wonders how many ${ftx}-cup scoops fit in ${amt(W, CUP)} of flour.`
      : t === 1
        ? `${n} wonders how many ${ftx}-foot pieces fit in a ribbon ${amt(W, FOOT)} long.`
        : t === 2
          ? `${n} wonders how many ${ftx}-pound bags can be filled from ${amt(W, POUND)} of trail mix.`
          : `${n} wonders how many ${ftx}-liter glasses can be filled from ${amt(W, LITER)} of juice.`;
  return numCard(
    `${lead} ${n} writes ${eq}. What number does the ? stand for?`,
    `The ? is the number of groups. How many groups of ${ftx} add up to ${Wt}? Try a number and multiply to check.`,
    fr(c),
    [
      trap(val(mul(W, f)), `That multiplies ${Wt} by ${ftx}. The ? times ${ftx} must equal ${Wt}.`, 1),
      trap(val(W) - val(f), `Subtracting does not match the sentence. Find what the ? must be multiplied by ${ftx} to make ${Wt}.`, 1),
      trap(1 / c, `That is the number the wrong way up. The ? is how many groups of ${ftx} make ${Wt}.`, 2),
    ],
    [`the ? is the number of groups, so it must make ? × ${ftx} = ${Wt}`, `try ${c}: ${c} × ${ftx} = ${c * f[0]}/${f[1]} = ${Wt}`, `it matches, so ? = ${c}`]
  );
}

/** More than, fewer than or exactly: size up the answer before dividing. */
function moreLess(): PracticeProblem {
  const c = pick(GROUP_CTX);
  const n = nameOf();
  const W = c.u === HOUR ? randInt(2, 4) : randInt(2, 9);
  const f = pick([fr(1, 2), fr(1, 3), fr(2, 3), fr(3, 4), fr(1, 4), fr(1), fr(3, 2), fr(5, 2), fr(2), fr(5, 4)]);
  const sign = val(f) < 1 ? "more" : val(f) > 1 ? "fewer" : "exactly";
  const MORE = `More than ${W}`;
  const FEWER = `Fewer than ${W}`;
  const EXACT = `Exactly ${W}`;
  const answer = sign === "more" ? MORE : sign === "fewer" ? FEWER : EXACT;
  const whyChosen: Record<string, string> = {
    [MORE]: "More would mean each group is smaller than 1 whole. Compare the size of one group with 1 whole.",
    [FEWER]: "Fewer would mean each group is bigger than 1 whole. Compare the size of one group with 1 whole.",
    [EXACT]: "Exactly would mean each group is the size of 1 whole. Compare the size of one group with 1 whole.",
  };
  const steps =
    sign === "more"
      ? [`each group is ${amt(f, c.u)}, which is less than 1 ${c.u.s}`, `so 1 ${c.u.s} holds more than 1 group`, `${W} ${c.u.p} hold more than ${W} groups`]
      : sign === "fewer"
        ? [`each group is ${amt(f, c.u)}, which is more than 1 ${c.u.s}`, `so 1 ${c.u.s} holds less than 1 group`, `${W} ${c.u.p} hold fewer than ${W} groups`]
        : [`each group is exactly 1 ${c.u.s}`, `so 1 ${c.u.s} holds exactly 1 group`, `${W} ${c.u.p} hold exactly ${W} groups`];
  return mcCard(
    `${c.story(n, amt(fr(W), c.u), amt(f, c.u))} Without dividing: how many ${c.thing.p} will there be?`,
    `Compare the size of one group with 1 whole ${c.u.s}. A small group fits many times into a whole.`,
    answer,
    [MORE, FEWER, EXACT].filter((v) => v !== answer).map((v) => ({ value: v, why: whyChosen[v], step: 1 })),
    steps
  );
}

/* ═════════════════════════ Skill 2: Dividing Fractions ═════════════════ */

const PROPER: Fr[] = [fr(1, 2), fr(1, 3), fr(2, 3), fr(1, 4), fr(3, 4), fr(1, 5), fr(2, 5), fr(3, 5), fr(4, 5), fr(1, 6), fr(5, 6), fr(1, 8), fr(3, 8), fr(5, 8), fr(7, 8)];
const NON_UNIT: Fr[] = PROPER.filter((x) => x[0] > 1);

/** The common slips for A ÷ B, as numbers: no flip, flip the first, flip both. */
function slips(A: Fr, B: Fr) {
  return { noFlip: mul(A, B), flipFirst: mul(rec(A), B), flipBoth: mul(rec(A), rec(B)) };
}

const storyTail = (c: GroupCtx, ans: Fr) => (isWhole(ans) ? "" : ` Count part of a ${c.thing.s} too.${WRITE}`);

/** A story card: total ÷ group size. The kind picks the shape of the numbers. */
function groupStory(kind: "whole" | "frac" | "mixed"): PracticeProblem {
  const c = pick(GROUP_CTX);
  const n = nameOf();
  let W: Fr, f: Fr;
  if (kind === "whole") {
    f = pick(NON_UNIT);
    W = fr(randInt(2, 9));
  } else if (kind === "frac") {
    f = pick(PROPER);
    W = mul(f, randInt(0, 1) === 0 ? fr(randInt(2, 9)) : fr(randInt(2, 9) * 2 + 1, 2));
    if (val(W) >= 3.5 || W[1] > 8) return groupStory(kind);
  } else {
    f = pick(PROPER);
    const d = pick([2, 3, 4, 5, 6]);
    W = fr(randInt(1, 4) * d + randInt(1, d - 1), d);
    if (!isMixed(W)) return groupStory(kind);
  }
  const ans = dvd(W, f);
  if (val(ans) === 1 || val(ans) > 40 || ans[1] > 12 || tooLong(c, W)) return groupStory(kind);
  const prompt = `${groupPrompt(c, n, W, f)}${storyTail(c, ans)}`;
  if (prompt.length > 215) return groupStory(kind);
  const sl = slips(W, f);
  const rf = rec(f);
  const raw = rawProduct(W, rf);
  const Wf = ft(W);
  const steps = [
    ...(isMixed(W) ? [`${mt(W)} = ${Wf}`] : []),
    `how many ${ft(f)} fit in ${Wf} is a division: ${Wf} ÷ ${ft(f)}`,
    `dividing by ${ft(f)} is multiplying by its flip: ${Wf} × ${ft(rf)} = ${raw}`,
    `${raw}${raw !== ft(ans) ? ` = ${mt(ans)}` : ""}, so ${mt(ans)} ${c.thing.p}`,
  ];
  const at = steps.length - 2;
  const traps: (Trap | null)[] = [
    trap(val(sl.noFlip), "That multiplies the two numbers. Dividing by a fraction means multiplying by its flip.", at),
    trap(val(sl.flipFirst), "That flips the total, not the group size. Flip the number you divide by.", at),
    trap(val(sl.flipBoth), "That flips both numbers. Only the number you divide by gets flipped.", at),
  ];
  if (isMixed(W)) {
    const bad = fr(wholePart(W) + leftover(W), W[1]);
    traps.unshift(trap(val(dvd(bad, f)), `That wrote ${mt(W)} as (${wholePart(W)} + ${leftover(W)})/${W[1]}. Multiply the whole number by the bottom first, then add the top.`, 0));
  }
  return numCard(prompt, `Dividing by ${ft(f)} is the same as multiplying by its flip, ${ft(rf)}. ${isMixed(W) ? "Write the mixed number as a fraction first." : "Then simplify."}`, ans, traps, steps);
}

/** A fraction shared equally among k. */
function fracShare(): PracticeProblem {
  const c = pick(EACH_CTX);
  const n = nameOf();
  const F = pick(PROPER);
  const k = randInt(2, 8);
  const ans = dvd(F, fr(k));
  if (isWhole(ans) || ans[1] > 32) return fracShare();
  const prompt = `${c.say(n, amt(F, c.u), k)}${WRITE}`;
  if (prompt.length > 215) return fracShare();
  const raw = rawProduct(F, fr(1, k));
  const Fs = ft(F);
  return numCard(
    prompt,
    `Sharing ${Fs} equally among ${k} is ${Fs} ÷ ${k}. Dividing by ${k} is the same as multiplying by its flip, 1/${k}.`,
    ans,
    [
      trap(val(mul(F, fr(k))), `That multiplies by ${k}. Sharing makes each share smaller than what you started with.`, 1),
      trap(val(dvd(fr(k), F)), `That flips the fraction and divides ${k} by it. Flip only ${k}, the number you divide by.`, 1),
      trap(val(mul(rec(F), fr(1, k))), "That flips the first fraction. Only the number you divide by gets flipped.", 1),
    ],
    [`${Fs} ÷ ${k} = ${Fs} × 1/${k}`, `${Fs} × 1/${k} = ${raw}`, `${raw}${raw !== ft(ans) ? ` = ${ft(ans)}` : ""}, so each gets ${ft(ans)} ${c.u.s}`]
  );
}

function bareExpr(): PracticeProblem {
  const t = randInt(0, 3);
  let A: Fr, B: Fr;
  if (t === 0) {
    A = pick(PROPER);
    B = pick(PROPER);
  } else if (t === 1) {
    A = fr(randInt(2, 9));
    B = pick(PROPER);
  } else if (t === 2) {
    A = pick(PROPER);
    B = fr(randInt(2, 8));
  } else {
    const d = pick([2, 3, 4, 5]);
    A = fr(randInt(1, 3) * d + randInt(1, d - 1), d);
    B = pick(PROPER);
  }
  if (near(val(A), val(B))) return bareExpr();
  const ans = dvd(A, B);
  if (val(ans) === 1 || val(ans) > 40 || ans[1] > 12) return bareExpr();
  const rB = rec(B);
  const raw = rawProduct(A, rB);
  const Af = ft(A);
  const sl = slips(A, B);
  const steps = [
    ...(isMixed(A) ? [`${mt(A)} = ${Af}`] : []),
    `dividing by ${ft(B)} is multiplying by its reciprocal ${ft(rB)}`,
    `${Af} × ${ft(rB)} = ${raw}`,
    `${raw}${raw !== ft(ans) ? ` = ${mt(ans)}` : ""}`,
  ];
  const at = steps.length - 2;
  const traps: (Trap | null)[] = [
    trap(val(sl.noFlip), "That multiplies the two numbers. Dividing means multiplying by the flip of the second number.", at),
    trap(val(sl.flipFirst), "That flips the first number. Flip the number you divide by, the one after the ÷ sign.", at),
    trap(val(sl.flipBoth), "That flips both numbers. Only the one after the ÷ sign gets flipped.", at),
  ];
  if (isMixed(A)) {
    const bad = fr(wholePart(A) + leftover(A), A[1]);
    traps.unshift(trap(val(dvd(bad, B)), `That turned ${mt(A)} into (${wholePart(A)} + ${leftover(A)})/${A[1]}. Multiply the whole number by the bottom, then add the top.`, 0));
  }
  return numCard(
    `Work out ${mt(A)} ÷ ${ft(B)}.${tailFor(ans)}`,
    `Flip ${ft(B)}, the number after the ÷ sign, and multiply.${isMixed(A) ? " Write the mixed number as a fraction first." : ""}`,
    ans,
    traps,
    steps
  );
}

/** Which multiplication gives the same answer as A ÷ B? */
function whichMult(): PracticeProblem {
  const A = pick([...PROPER, fr(randInt(2, 6))]);
  const B = pick([...PROPER, fr(randInt(2, 6))]);
  if (near(val(A), val(B)) || (isWhole(A) && isWhole(B))) return whichMult();
  const a = ft(A), b = ft(B);
  const opts = [
    { v: `${a} × ${b}`, num: val(mul(A, B)) },
    { v: `${ft(rec(A))} × ${b}`, num: val(mul(rec(A), B)) },
    { v: `${ft(rec(A))} × ${ft(rec(B))}`, num: val(mul(rec(A), rec(B))) },
  ];
  if (!allDistinct([val(dvd(A, B)), ...opts.map((o) => o.num)])) return whichMult();
  const n = nameOf();
  return mcCard(
    `${n} needs to work out ${a} ÷ ${b}. Which multiplication gives the same answer?`,
    "Dividing by a number is the same as multiplying by its reciprocal (its flip). Which number do you divide by?",
    `${a} × ${ft(rec(B))}`,
    [
      { value: opts[0].v, why: "That multiplies without flipping anything. Dividing by a number means multiplying by its flip.", step: 1 },
      { value: opts[1].v, why: "That flips the wrong number. The number after the ÷ sign is the one that gets flipped.", step: 1 },
      { value: opts[2].v, why: "That flips both numbers. Only the one you divide by gets flipped.", step: 1 },
    ],
    [`${a} ÷ ${b}: the number after the ÷ sign is ${b}`, `its flip is ${ft(rec(B))}`, `${a} ÷ ${b} = ${a} × ${ft(rec(B))}`]
  );
}

/** What did the student do? */
function errorCard(): PracticeProblem {
  const A = pick([...PROPER, fr(randInt(2, 6))]);
  const B = pick(PROPER);
  if (near(val(A), val(B))) return errorCard();
  const right = dvd(A, B);
  const sl = slips(A, B);
  if (!allDistinct([val(right), val(sl.noFlip), val(sl.flipFirst), val(sl.flipBoth)])) return errorCard();
  const which = randInt(0, 3);
  const got = [right, sl.noFlip, sl.flipFirst, sl.flipBoth][which];
  if (val(got) > 60) return errorCard();
  const n = nameOf();
  const LABEL = ["Nothing, the work is correct.", "Multiplied by the second number without flipping it.", "Flipped the first number instead of the second.", "Flipped both numbers."];
  const WHY = [
    "Work out the division yourself and compare it with the answer in the story.",
    "Multiplying without a flip gives a different number. Work out each slip and see which one matches.",
    "Flipping the first number gives a different number. Work out each slip and see which one matches.",
    "Flipping both numbers gives a different number. Work out each slip and see which one matches.",
  ];
  const Bt = ft(B);
  const last = which === 0 ? `${n}'s ${mt(got)} is the right answer, so there is no slip` : `${n}'s ${mt(got)} matches the slip: ${LABEL[which].replace(/\.$/, "").toLowerCase()}`;
  return mcCard(
    `${n} worked out ${ft(A)} ÷ ${Bt} and got ${mt(got)}. What did ${n} do?`,
    `Work out ${ft(A)} ÷ ${Bt} yourself. Then work out what each slip would give, and match ${n}'s answer.`,
    LABEL[which],
    [0, 1, 2, 3].filter((i) => i !== which).map((i) => ({ value: LABEL[i], why: WHY[i], step: 1 })),
    [
      `the right way: ${ft(A)} ÷ ${Bt} = ${ft(A)} × ${ft(rec(B))} = ${mt(right)}`,
      `the slips give: no flip ${mt(sl.noFlip)}, flip the first ${mt(sl.flipFirst)}, flip both ${mt(sl.flipBoth)}`,
      last,
    ]
  );
}

function reciprocalCard(): PracticeProblem {
  const t = randInt(0, 2);
  let X: Fr;
  if (t === 0) X = pick(NON_UNIT);
  else if (t === 1) X = fr(randInt(2, 12));
  else X = fr(randInt(1, 3) * 4 + pick([1, 3]), 4);
  if (t === 2 && !isMixed(X)) return reciprocalCard();
  const ans = rec(X);
  const Xs = ft(X);
  return numCard(
    `The reciprocal of a number is what you multiply it by to get 1. What is the reciprocal of ${mt(X)}? Write it as a fraction or a whole number.`,
    `Write ${mt(X)} as a fraction, then swap the top and the bottom.`,
    ans,
    [
      trap(val(X), "That is the same number. Swap the top and the bottom to flip it.", 1),
      val(X) < 1 ? trap(1 - val(X), "Not 1 minus the number. Multiply the number by your answer: the product must be 1.", 1) : null,
      isMixed(X) ? trap(val(fr(X[1], wholePart(X))), `That swaps the whole number and the bottom of ${mt(X)}. Write the mixed number as one fraction first.`, 0) : null,
    ],
    [
      `write ${mt(X)} as a fraction: ${isWhole(X) ? `${Xs}/1` : Xs}`,
      `swap the top and the bottom: ${ft(ans)}`,
      `check: ${Xs} × ${ft(ans)} = ${X[0] * ans[0]}/${X[1] * ans[1]} = 1`,
    ]
  );
}

/* ═════════════════ Skill 3: Fractional Lengths, Areas and Volumes ═══════ */

const SIDES: Fr[] = [fr(1, 2), fr(3, 4), fr(3, 2), fr(5, 2), fr(2), fr(3), fr(2, 3), fr(1, 3), fr(5, 4), fr(3, 5), fr(4, 3), fr(1, 4), fr(5, 3), fr(7, 4)];

interface AreaCtx {
  u: U;
  sq: U;
  say: (n: string, A: string, L: string) => string;
}

const AREA_CTX: AreaCtx[] = [
  { u: METER, sq: SQ_METER, say: (n, A, L) => `${n}'s garden bed is a rectangle. Its area is ${A} and its length is ${L}. How many meters wide is it?` },
  { u: FOOT, sq: SQ_FOOT, say: (_n, A, L) => `A rectangular poster has an area of ${A} and is ${L} long. How many feet wide is it?` },
  { u: FOOT, sq: SQ_FOOT, say: (_n, A, L) => `A rectangular rug covers ${A} of floor. It is ${L} long. How many feet wide is the rug?` },
  { u: YARD, sq: { s: "square yard", p: "square yards" }, say: (_n, A, L) => `A rectangular banner has an area of ${A}. Its length is ${L}. How many yards wide is it?` },
  { u: INCH, sq: { s: "square inch", p: "square inches" }, say: (_n, A, L) => `A rectangular sticker has an area of ${A} and is ${L} long. How many inches wide is it?` },
];

function missingWidth(): PracticeProblem {
  const c = pick(AREA_CTX);
  const n = nameOf();
  const L = pick(SIDES);
  const w = pick(SIDES);
  if (isWhole(L) && isWhole(w)) return missingWidth();
  const A = mul(L, w);
  if (val(A) > 12 || val(w) === 1 || val(L) === 1) return missingWidth();
  const prompt = `${c.say(n, amt(A, c.sq), amt(L, c.u))}${tailFor(w)}`;
  if (prompt.length > 215) return missingWidth();
  const raw = rawProduct(A, rec(L));
  const asFr = isMixed(A) || isMixed(L) ? " (mixed numbers written as fractions)" : "";
  return numCard(
    prompt,
    "Area is length times width, so the missing side is the area divided by the side you know.",
    w,
    [
      trap(val(mul(A, L)), "That multiplies the area by the length. Area = length × width, so the missing width is the area divided by the length.", 1),
      trap(val(dvd(L, A)), "That divides the length by the area, the wrong way round. The area is the total, so it goes first.", 1),
      trap(val(mul(rec(A), rec(L))), "That flips both numbers. Only the number you divide by gets flipped.", 1),
    ],
    [
      "area = length × width, so width = area ÷ length",
      `${ft(A)} ÷ ${ft(L)}${asFr} = ${ft(A)} × ${ft(rec(L))} = ${raw}`,
      `${raw}${raw !== ft(w) ? ` = ${mt(w)}` : ""}, so ${mt(w)} ${val(w) <= 1 ? c.u.s : c.u.p}`,
    ]
  );
}

interface BoxCtx {
  u: U;
  cu: U;
  thing: string;
}
const BOX_CTX: BoxCtx[] = [
  { u: FOOT, cu: CU_FOOT, thing: "planter box" },
  { u: FOOT, cu: CU_FOOT, thing: "fish tank" },
  { u: FOOT, cu: CU_FOOT, thing: "cooler" },
  { u: YARD, cu: { s: "cubic yard", p: "cubic yards" }, thing: "sandbox" },
  { u: FOOT, cu: CU_FOOT, thing: "shipping box" },
];
const DIMS: Fr[] = [fr(1, 2), fr(3, 4), fr(3, 2), fr(5, 2), fr(2), fr(3), fr(2, 3), fr(4, 3), fr(5, 4), fr(1, 3), fr(3, 5), fr(5, 3)];

function missingHeight(): PracticeProblem {
  const c = pick(BOX_CTX);
  const l = pick(DIMS);
  const w = pick(DIMS);
  const h = pick(DIMS);
  const B = mul(l, w);
  const V = mul(B, h);
  if (val(V) > 15 || isWhole(B) || val(h) === 1) return missingHeight();
  const prompt = `A ${c.thing} is a rectangular prism. Its volume is ${amt(V, c.cu)} and its base is ${amt(l, c.u)} by ${amt(w, c.u)}. How many ${c.u.p} tall is it?${tailFor(h)}`;
  if (prompt.length > 215) return missingHeight();
  const raw = rawProduct(V, rec(B));
  return numCard(
    prompt,
    "Volume = length × width × height. First find the area of the base, then divide the volume by it.",
    h,
    [
      trap(val(dvd(V, l)), "That divides by only one side of the base. Divide by the whole base area, length × width.", 1),
      trap(val(dvd(V, fr(l[0] * w[1] + w[0] * l[1], l[1] * w[1]))), "That adds the two sides of the base. The base area is the two sides multiplied.", 1),
      trap(val(mul(V, B)), "That multiplies by the base area. To find a missing side you divide.", 2),
    ],
    [
      "volume = length × width × height, so height = volume ÷ (length × width)",
      `${ft(l)} × ${ft(w)} = ${ft(B)}, so the base area is ${ft(B)} square ${val(B) < 1 ? c.u.s : c.u.p}`,
      `${ft(V)} ÷ ${ft(B)} = ${ft(V)} × ${ft(rec(B))} = ${raw}${raw !== ft(h) ? ` = ${mt(h)}` : ""}, so ${mt(h)} ${val(h) <= 1 ? c.u.s : c.u.p}`,
    ]
  );
}

function volumePrism(): PracticeProblem {
  const c = pick(BOX_CTX);
  const l = pick(DIMS);
  const w = pick(DIMS);
  const h = pick(DIMS);
  const V = mul(mul(l, w), h);
  if (val(l) === 1 || val(w) === 1 || val(h) === 1 || val(V) > 20 || val(V) === 1) return volumePrism();
  const prompt = `A ${c.thing} is a rectangular prism. It is ${amt(l, c.u)} long, ${amt(w, c.u)} wide and ${amt(h, c.u)} tall. What is its volume in ${c.cu.p}?${tailFor(V)}`;
  if (prompt.length > 215) return volumePrism();
  const rawFull = `${l[0] * w[0] * h[0]}${l[1] * w[1] * h[1] === 1 ? "" : `/${l[1] * w[1] * h[1]}`}`;
  return numCard(
    prompt,
    "Volume = length × width × height. Multiply the three numbers: multiply the tops, and multiply the bottoms.",
    V,
    [
      trap(val(l) + val(w) + val(h), "That adds the three sides. Volume multiplies them.", 1),
      trap(val(mul(l, w)), "That is only the area of the base. Multiply by the height too.", 1),
      trap(val(V) * 2, "That doubles it. The volume of a box is length × width × height, with no extra factor.", 1),
    ],
    [
      "volume = length × width × height",
      `${ft(l)} × ${ft(w)} × ${ft(h)} = ${rawFull}`,
      `${rawFull}${rawFull !== ft(V) ? ` = ${mt(V)}` : ""}, so ${mt(V)} ${val(V) < 1 ? c.cu.s : c.cu.p}`,
    ]
  );
}

const CUBE_SAY: ((n: string, a: string, b: string, c: string, e: string) => string)[] = [
  (n, a, b, c, e) => `A gift box measures ${a} by ${b} by ${c}. ${n} fills it with small cubes whose edges are each ${e} long. How many cubes fit with no gaps?`,
  (n, a, b, c, e) => `A storage bin measures ${a} by ${b} by ${c}. ${n} packs it with foam cubes that have edges of ${e}. How many cubes fit with no gaps?`,
  (n, a, b, c, e) => `A toy chest measures ${a} by ${b} by ${c}. ${n} stacks blocks in it. Each block is a cube with edges of ${e}. How many blocks fit with no gaps?`,
];

function cubesFill(): PracticeProblem {
  const say = pick(CUBE_SAY);
  const n = nameOf();
  const e = fr(1, pick([2, 3, 4]));
  const ks = [randInt(1, 6), randInt(1, 6), randInt(1, 6)];
  const count = ks[0] * ks[1] * ks[2];
  if (count > 120 || count < 4) return cubesFill();
  const dim = ks.map((k) => mul(fr(k), e));
  const unit = pick([INCH, FOOT]);
  const prompt = say(n, ...(dim.map((d) => amt(d, unit)) as [string, string, string]), amt(e, unit));
  if (prompt.length > 215) return cubesFill();
  const Vol = mul(mul(dim[0], dim[1]), dim[2]);
  const eCube = mul(mul(e, e), e);
  return numCard(
    prompt,
    `Find how many cubes fit along each edge: divide each side by ${ft(e)}. Then multiply the three counts.`,
    fr(count),
    [
      trap(val(Vol), `That is the volume of the box in cubic ${unit.p}. Count the small cubes: each one takes up only ${ft(eCube)} of a cubic ${unit.s}.`, 1),
      trap(ks[0] + ks[1] + ks[2], "That adds the three counts. The cubes fill layers, so multiply.", 2),
      trap(val(dvd(Vol, e)), `That divides the volume by the edge, ${ft(e)}. Divide by the volume of one cube instead.`, 1),
    ],
    [
      `along the edges the cubes fit ${ft(dim[0])} ÷ ${ft(e)} = ${ks[0]}, ${ft(dim[1])} ÷ ${ft(e)} = ${ks[1]}, ${ft(dim[2])} ÷ ${ft(e)} = ${ks[2]}`,
      `the box holds ${ks[0]} × ${ks[1]} × ${ks[2]} cubes`,
      `${ks[0]} × ${ks[1]} × ${ks[2]} = ${count}, so ${count} cubes`,
    ]
  );
}

interface LenCtx {
  u: U;
  things: string;
  say: (n: string, W: string, f: string) => string;
}
const LEN_CTX: LenCtx[] = [
  { u: FOOT, things: "tiles", say: (n, W, f) => `A wall is ${W} long. ${n} lays a row of tiles that are each ${f} long. How many tiles are in the row?` },
  { u: CUP, things: "scoops", say: (_n, W, f) => `A bin holds ${W} of oats. A scoop holds ${f}. How many scoops fill the bin?` },
  { u: MILE, things: "runners", say: (_n, W, f) => `A relay race is ${W} long. Each runner runs ${f}. How many runners are needed?` },
  { u: FOOT, things: "boards", say: (_n, W, f) => `A fence is ${W} long. Each board is ${f} wide. How many boards cover the fence?` },
  { u: FOOT, things: "bins", say: (n, W, f) => `A shelf is ${W} long. ${n}'s storage bins are each ${f} wide. How many bins fit in a row?` },
  { u: YARD, things: "strips", say: (n, W, f) => `A hallway is ${W} long. ${n} lays strips of carpet that are each ${f} wide, side by side. How many strips fill the hallway?` },
];

function lengthCount(): PracticeProblem {
  const c = pick(LEN_CTX);
  const n = nameOf();
  const f = pick([fr(1, 2), fr(1, 4), fr(3, 4), fr(2, 3), fr(1, 3), fr(3, 2), fr(5, 4), fr(3, 8), fr(5, 2), fr(2, 5)]);
  const k = randInt(3, 16);
  const W = mul(f, fr(k));
  if (val(W) > 14) return lengthCount();
  const prompt = c.say(n, amt(W, c.u), amt(f, c.u));
  if (prompt.length > 215) return lengthCount();
  const raw = rawProduct(W, rec(f));
  const Wf = ft(W);
  const conv = isMixed(W) || isMixed(f) ? [`${[isMixed(W) ? `${mt(W)} = ${Wf}` : "", isMixed(f) ? `${mt(f)} = ${ft(f)}` : ""].filter(Boolean).join(", ")}`] : [];
  const steps = [...conv, `how many ${ft(f)} fit in ${Wf} is a division: ${Wf} ÷ ${ft(f)}`, `dividing by ${ft(f)} is multiplying by its flip: ${Wf} × ${ft(rec(f))} = ${raw}`, `${raw}${raw !== `${k}` ? ` = ${k}` : ""}, so ${k} ${c.things}`];
  const at = steps.length - 2;
  return numCard(
    prompt,
    `The question asks how many ${ft(f)} fit in ${mt(W)}. That is a division: total ÷ size of one piece.`,
    fr(k),
    [
      trap(val(mul(W, f)), "That multiplies the two numbers. Counting how many fit is a division.", at),
      trap(val(dvd(f, W)), "That divides the size of one piece by the total. The total goes first.", at),
      trap(val(W) - val(f), "That takes one piece away once. Count how many pieces fit in the whole length.", at),
    ],
    steps
  );
}

function whichExpr(): PracticeProblem {
  const n = nameOf();
  const kind = randInt(0, 2);
  if (kind === 0) {
    const w = pick(SIDES);
    const L = pick(SIDES);
    const A = mul(w, L);
    if (!allDistinct([val(A) / val(w), val(w) / val(A), val(A) * val(w), val(A) + val(w)]) || val(A) > 12) return whichExpr();
    const a = mt(A), b = mt(w);
    return mcCard(
      `${n}'s garden is a rectangle. Its area is ${amt(A, SQ_METER)} and its width is ${amt(w, METER)}. Which expression gives its length?`,
      "Area = length × width. To undo a multiplication and find a missing side, divide.",
      `${a} ÷ ${b}`,
      [
        { value: `${b} ÷ ${a}`, why: "That has the numbers the wrong way round. The area is the total, so it goes first.", step: 1 },
        { value: `${a} × ${b}`, why: "Multiplying the area by the width does not give a length. A missing side comes from dividing.", step: 1 },
        { value: `${a} + ${b}`, why: "Area and width are not added together. Area = length × width, so divide to find a side.", step: 1 },
      ],
      ["area = length × width", "to find the missing length, divide the area by the width", `${a} ÷ ${b}`]
    );
  }
  if (kind === 1) {
    const B = pick([fr(3, 4), fr(3, 2), fr(1, 2), fr(2, 3), fr(5, 4), fr(3, 5), fr(5, 2)]);
    const h = pick(DIMS);
    const V = mul(B, h);
    if (!allDistinct([val(V) / val(B), val(B) / val(V), val(V) * val(B), val(V) + val(B)]) || val(V) > 12) return whichExpr();
    const a = mt(V), b = mt(B);
    return mcCard(
      `A fish tank is a rectangular prism. Its volume is ${amt(V, CU_FOOT)} and its base has an area of ${amt(B, SQ_FOOT)}. Which expression gives its height?`,
      "Volume = base area × height. To find the missing height, divide.",
      `${a} ÷ ${b}`,
      [
        { value: `${b} ÷ ${a}`, why: "That has the numbers the wrong way round. The volume is the total, so it goes first.", step: 1 },
        { value: `${a} × ${b}`, why: "Multiplying the volume by the base area does not give a height. A missing side comes from dividing.", step: 1 },
        { value: `${a} + ${b}`, why: "Volume and base area are not added. Volume = base area × height, so divide to find the height.", step: 1 },
      ],
      ["volume = base area × height", "to find the height, divide the volume by the base area", `${a} ÷ ${b}`]
    );
  }
  const l = pick([fr(1, 2), fr(3, 4), fr(3, 2), fr(2, 3), fr(5, 2)]);
  const w = pick([fr(1, 2), fr(3, 4), fr(3, 2), fr(2, 3), fr(5, 4)]);
  const h = pick([fr(1, 3), fr(3, 4), fr(5, 2), fr(2), fr(3, 2)]);
  if (!allDistinct([val(l) * val(w) * val(h), val(l) + val(w) + val(h), val(l) * val(w) + val(h), val(l) * val(h)])) return whichExpr();
  const a = mt(l), b = mt(w), c = mt(h);
  return mcCard(
    `A toolbox is ${amt(l, FOOT)} long, ${amt(w, FOOT)} wide and ${amt(h, FOOT)} tall. Which expression gives its volume in cubic feet?`,
    "Volume of a box = length × width × height.",
    `${a} × ${b} × ${c}`,
    [
      { value: `${a} + ${b} + ${c}`, why: "That adds the sides, which gives a distance around, not a volume. Volume multiplies the three sides.", step: 1 },
      { value: `${a} × ${b} + ${c}`, why: "Only the length and width are multiplied here. The height multiplies too.", step: 1 },
      { value: `${a} × ${c}`, why: "That leaves out the width. All three sides are multiplied.", step: 1 },
    ],
    ["volume of a box = length × width × height", "multiply all three sides", `${a} × ${b} × ${c}`]
  );
}

/* ── Banks ─────────────────────────────────────────────────────────────── */

const retry = (make: () => PracticeProblem): PracticeProblem => {
  for (let t = 0; t < 30; t++) {
    const p = make();
    if (p.prompt.length <= 220) return p;
  }
  return make();
};

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-division-meanings": (seeds) =>
    fillToCount("p6-division-meanings", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kinds = [groupsUnit, eachWhole, matchExpr, eachFrac, matchStory, relationship, moreLess, checkEq, groupsUnit, matchExpr];
      return retry(kinds[i % kinds.length]);
    }),

  "p6-dividing-fractions": (seeds) =>
    fillToCount("p6-dividing-fractions", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kinds: (() => PracticeProblem)[] = [
        () => groupStory("whole"),
        fracShare,
        () => groupStory("frac"),
        () => groupStory("mixed"),
        bareExpr,
        () => groupStory("frac"),
        whichMult,
        () => groupStory("whole"),
        errorCard,
        bareExpr,
        reciprocalCard,
        fracShare,
      ];
      return retry(kinds[i % kinds.length]);
    }),

  "p6-fraction-measurement": (seeds) =>
    fillToCount("p6-fraction-measurement", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kinds = [missingWidth, volumePrism, lengthCount, missingHeight, cubesFill, whichExpr, missingWidth, volumePrism, lengthCount, missingHeight];
      return retry(kinds[i % kinds.length]);
    }),
};
