import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, fillToCount, fmtNum, mcChoices, randInt, seededShuffle, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 8, Data Sets and Distributions. Every data set here is
   made up for practice, and every prompt says so ("A made-up ..."). Nothing
   is presented as a real statistic. */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

type Wrong = { value: string; why: string; step?: number };
type WrongNum = { value: number; why: string; step?: number } | null | false;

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

function numCard(prompt: string, hint: string, answer: number, wrong: WrongNum[], explanation: string): PracticeProblem {
  return {
    id: "",
    type: "numeric",
    prompt,
    hint,
    answer,
    traps: trapsFor(answer, wrong.map((w) => (w ? trap(w.value, w.why, w.step) : null))),
    explanation,
  };
}

const MAX_PROMPT = 215;

/** Calls a card maker until the prompt fits in 220 characters. */
function short(make: () => PracticeProblem): PracticeProblem {
  let last = make();
  for (let i = 0; i < 80 && last.prompt.length > MAX_PROMPT; i++) last = make();
  return last;
}

/* ── Small helpers ────────────────────────────────────────────────────── */

const sum = (v: number[]) => v.reduce((s, t) => s + t, 0);
const round2 = (x: number) => Math.round(x * 100) / 100;
const asc = (v: number[]) => [...v].sort((a, b) => a - b);
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const pl = (k: number, one: string, many = `${one}s`) => (k === 1 ? one : many);
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
const listText = (v: number[]) => v.map(fmtNum).join(", ");
/** "a + b + c = total". A 0 is left out of the sum and mentioned, so no card shows "+ 0". */
const addExpr = (v: number[]) => (v.includes(0) ? `${v.filter((x) => x !== 0).join(" + ")} = ${sum(v)} (the 0 adds nothing)` : `${v.join(" + ")} = ${sum(v)}`);

function medianOf(s: number[]): number {
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/** Q1 and Q3 of ordered data: the medians of the lower and upper halves, the middle value left out when there is one. */
function quartilesOf(s: number[]): { lower: number[]; upper: number[]; q1: number; q3: number } {
  const n = s.length;
  const lower = s.slice(0, Math.floor(n / 2));
  const upper = s.slice(Math.ceil(n / 2));
  return { lower, upper, q1: medianOf(lower), q3: medianOf(upper) };
}

/* ═══════════════════════════════════════════════════════════════════════
   Skill 1: Statistical Questions and Displays
   ═══════════════════════════════════════════════════════════════════════ */

/* Questions that expect different answers (they ask about a group of things). */
const STAT: { q: string; vary: string }[] = [
  { q: "How many pets do the students in our class have?", vary: "different students have different numbers of pets" },
  { q: "How many minutes of homework do the kids in 6th grade do on a school night?", vary: "different kids do different amounts of homework" },
  { q: "How tall are the players on the school basketball team?", vary: "the players have different heights" },
  { q: "How many points did our team score in each game this season?", vary: "the score changes from game to game" },
  { q: "How many cars do the families on Oak Street have?", vary: "different families have different numbers of cars" },
  { q: "How many minutes did each runner take to finish the 400 meter race?", vary: "each runner finishes in a different time" },
  { q: "How much rain fell each day in April?", vary: "the rain changes from day to day" },
  { q: "How many pages are in the books on our class shelf?", vary: "different books have different numbers of pages" },
  { q: "How old are the teachers at our school?", vary: "the teachers have different ages" },
  { q: "How many glasses of water do the students in Mr. Cho's class drink in a day?", vary: "each student drinks a different amount" },
  { q: "How many minutes late was the school bus each morning in October?", vary: "the bus is late by a different amount from morning to morning" },
  { q: "How many seeds are in each apple from this bag?", vary: "each apple has its own number of seeds" },
  { q: "How many steps do the students in our grade take in one school day?", vary: "different students take different numbers of steps" },
  { q: "How many goals did the players on the soccer team score this season?", vary: "different players score different numbers of goals" },
  { q: "How long are the songs on this playlist?", vary: "the songs have different lengths" },
  { q: "How many minutes a week do the students in the band practice at home?", vary: "different students practice different amounts" },
  { q: "How many hours do kids my age sleep on a school night?", vary: "different kids sleep different amounts" },
];

/* Questions with one answer (they ask about one thing, or a fixed fact). None of these uses a group word. */
const NONSTAT: { q: string; one: string }[] = [
  { q: "How many pets does Mia have?", one: "it asks about Mia only" },
  { q: "How tall is the school flagpole?", one: "the flagpole has just one height" },
  { q: "How many minutes does it take Leo to walk to school today?", one: "it asks about one walk, Leo's walk today" },
  { q: "What was the final score of last night's soccer game?", one: "one game has one final score" },
  { q: "How many minutes are in one hour?", one: "it is a fixed fact" },
  { q: "How many inches are in one foot?", one: "it is a fixed fact" },
  { q: "How many pages are in this math book?", one: "it asks about one book" },
  { q: "How old is Ms. Lopez?", one: "one person has one age" },
  { q: "How much does a movie ticket cost at the Rialto today?", one: "one theater has one price today" },
  { q: "How many sides does a hexagon have?", one: "it is a fixed fact" },
  { q: "What time does the school bell ring on Monday?", one: "there is one bell time" },
  { q: "What is the area of our classroom floor?", one: "one floor has one area" },
  { q: "How many miles is it from our school to the library?", one: "there is one distance" },
  { q: "How much does Sam's backpack weigh right now?", one: "it asks about one backpack at one time" },
  { q: "What is the temperature outside right now?", one: "there is one temperature right now" },
  { q: "How many cups of flour does this cookie recipe use?", one: "one recipe uses one amount" },
];

function statQuestionCard(wantStat: boolean): PracticeProblem {
  const stat = seededShuffle(STAT).slice(0, wantStat ? 1 : 3);
  const non = seededShuffle(NONSTAT).slice(0, wantStat ? 3 : 1);
  const rule = "A statistical question is one where the answers are expected to vary.";
  if (wantStat) {
    const right = stat[0];
    return mcCard(
      `${rule} Which of these is a statistical question?`,
      "Ask yourself: would different people or things give different answers, or is there only one answer?",
      right.q,
      non.map((n) => ({ value: n.q, why: `This question has one answer: ${n.one}. Nothing varies, so it is not statistical.`, step: 1 })),
      [
        "a statistical question expects different answers, because the data vary",
        `"${right.q}" asks about a group, and ${right.vary}`,
        `the other three each have one answer, so the statistical question is "${right.q}"`,
      ].join(" → ")
    );
  }
  const right = non[0];
  return mcCard(
    `${rule} Which of these is NOT a statistical question?`,
    "Ask yourself: which question has only one answer, with nothing that varies?",
    right.q,
    stat.map((s) => ({ value: s.q, why: `The answers vary: ${s.vary}. That makes this a statistical question.`, step: 1 })),
    [
      "a statistical question expects different answers, so a question with just one answer is not statistical",
      `"${right.q}" has one answer: ${right.one}`,
      `the other three ask about groups where the answers vary, so the question that is not statistical is "${right.q}"`,
    ].join(" → ")
  );
}

/* ── Dot plots and frequency tables (given as a table in the prompt) ──── */

interface DotCtx {
  intro: string;
  head: string;
  who: string;
  whoOne: string;
  count: string;
  exact: (k: number) => string;
  atLeast: (k: number) => string;
  mode: string;
  total: string | null;
  thing: string;
  lo: number;
  hi: number;
}

const DOT: DotCtx[] = [
  {
    intro: "A made-up class survey on pets.",
    head: "Pets",
    who: "students",
    whoOne: "student",
    count: "How many students were surveyed?",
    exact: (k) => `How many students have exactly ${k} ${pl(k, "pet")}?`,
    atLeast: (k) => `How many students have ${k} or more pets?`,
    mode: "What is the most common number of pets?",
    total: "How many pets do the students have in all?",
    thing: "pets",
    lo: 0,
    hi: 5,
  },
  {
    intro: "A made-up survey of 6th graders.",
    head: "Brothers and sisters",
    who: "students",
    whoOne: "student",
    count: "How many students were surveyed?",
    exact: (k) => `How many students have exactly ${k} ${pl(k, "brother or sister", "brothers and sisters")}?`,
    atLeast: (k) => `How many students have ${k} or more brothers and sisters?`,
    mode: "What is the most common number of brothers and sisters?",
    total: null,
    thing: "brothers and sisters",
    lo: 0,
    hi: 4,
  },
  {
    intro: "A made-up reading challenge.",
    head: "Books read",
    who: "students",
    whoOne: "student",
    count: "How many students were surveyed?",
    exact: (k) => `How many students read exactly ${k} ${pl(k, "book")}?`,
    atLeast: (k) => `How many students read ${k} or more books?`,
    mode: "What is the most common number of books read?",
    total: "How many books did the students read in all?",
    thing: "books",
    lo: 1,
    hi: 6,
  },
  {
    intro: "A made-up soccer season.",
    head: "Goals",
    who: "games",
    whoOne: "game",
    count: "How many games did the team play?",
    exact: (k) => `In how many games did the team score exactly ${k} ${pl(k, "goal")}?`,
    atLeast: (k) => `In how many games did the team score ${k} or more goals?`,
    mode: "What is the most common number of goals in a game?",
    total: "How many goals did the team score in all?",
    thing: "goals",
    lo: 0,
    hi: 5,
  },
  {
    intro: "A made-up pie shop.",
    head: "Pies sold",
    who: "days",
    whoOne: "day",
    count: "For how many days did the shop keep count?",
    exact: (k) => `On how many days did the shop sell exactly ${k} ${pl(k, "pie")}?`,
    atLeast: (k) => `On how many days did the shop sell ${k} or more pies?`,
    mode: "What is the most common number of pies sold in a day?",
    total: "How many pies did the shop sell in all?",
    thing: "pies",
    lo: 0,
    hi: 5,
  },
  {
    intro: "A made-up check of pencil cases.",
    head: "Pencils",
    who: "pencil cases",
    whoOne: "pencil case",
    count: "How many pencil cases were checked?",
    exact: (k) => `How many pencil cases have exactly ${k} ${pl(k, "pencil")}?`,
    atLeast: (k) => `How many pencil cases have ${k} or more pencils?`,
    mode: "What is the most common number of pencils in a case?",
    total: "How many pencils are there in all?",
    thing: "pencils",
    lo: 1,
    hi: 6,
  },
];

/** Counts for each value, 1 to 9 each, with one clear most-common value. */
function dotCounts(len: number): number[] {
  for (;;) {
    const c = Array.from({ length: len }, () => randInt(1, 9));
    const mx = Math.max(...c);
    if (c.filter((v) => v === mx).length !== 1) continue;
    const t = sum(c);
    if (t < 14 || t > 34) continue;
    return c;
  }
}

function dotCard(subIn: number): PracticeProblem {
  const ctx = pick(DOT);
  const sub = subIn === 4 && !ctx.total ? 1 : subIn;
  const dots = randInt(0, 1) === 0;
  const vals = range(ctx.lo, ctx.hi);
  const counts = dotCounts(vals.length);
  const total = sum(counts);
  const table = promptTable([
    { label: ctx.head, cells: vals },
    { label: dots ? "Dots" : "Frequency", cells: counts },
  ]);
  const how = dots ? `Each dot is one ${ctx.whoOne}.` : `Frequency is the number of ${ctx.who}.`;
  const unitMany = dots ? "dots" : "frequencies";
  const most = dots ? "the most dots" : "the highest frequency";
  const head = `${ctx.intro} ${table} ${how}`;
  const countAt = (v: number) => counts[v - ctx.lo];
  const maxCount = Math.max(...counts);
  const modeVal = vals[counts.indexOf(maxCount)];

  if (sub === 0) {
    return numCard(
      `${head} ${ctx.count}`,
      `Each ${ctx.whoOne} is counted once. Add up the ${unitMany} for all the numbers.`,
      total,
      [
        { value: vals.length, why: `That counts the different numbers on the top row. Add up the ${unitMany} to count the ${ctx.who}.`, step: 1 },
        { value: maxCount, why: `That is only the biggest count. Add the ${unitMany} for every number.`, step: 1 },
        { value: sum(vals), why: `That adds the numbers on the top row. The ${ctx.who} are counted by adding the ${unitMany}.`, step: 1 },
      ],
      [`each ${ctx.whoOne} counts once, so add all the ${unitMany}`, addExpr(counts), `so ${total} ${ctx.who}`].join(" → ")
    );
  }
  if (sub === 1) {
    const k = pick(vals);
    const c = countAt(k);
    const near = k === ctx.hi ? k - 1 : k + 1;
    return numCard(
      `${head} ${ctx.exact(k)}`,
      `Find ${k} on the top row, then read the ${unitMany} for it.`,
      c,
      [
        { value: k, why: `That is the number you looked up. The question asks how many ${ctx.who} have it, so read the ${unitMany}.`, step: 1 },
        { value: countAt(near), why: `That is the count for ${near}, a different number. Check which number the ${unitMany} belong to.`, step: 1 },
        { value: total, why: `That is every ${ctx.whoOne} in the survey. Only the ones with exactly ${k} count.`, step: 1 },
      ],
      [`find ${k} on the top row`, dots ? `the dots above ${k} are ${c}` : `the frequency of ${k} is ${c}`, `so ${c} ${pl(c, ctx.whoOne, ctx.who)}`].join(" → ")
    );
  }
  if (sub === 2) {
    const k = randInt(ctx.lo + 1, ctx.hi);
    const keep = vals.filter((v) => v >= k);
    const ans = sum(keep.map(countAt));
    return numCard(
      `${head} ${ctx.atLeast(k)}`,
      `"${k} or more" means ${k} and every number above it. Add their ${unitMany}.`,
      ans,
      [
        { value: countAt(k), why: `That counts only ${k}. "${k} or more" also includes the bigger numbers.`, step: 1 },
        k < ctx.hi && { value: sum(vals.filter((v) => v > k).map(countAt)), why: `"${k} or more" includes ${k} itself, so add its ${unitMany} too.`, step: 1 },
        { value: sum(vals.filter((v) => v < k).map(countAt)), why: `That counts the ones with fewer than ${k}. "${k} or more" goes the other way.`, step: 1 },
        { value: total, why: `That is every ${ctx.whoOne}. Leave out the ones with fewer than ${k}.`, step: 1 },
      ],
      [`"${k} or more" means ${keep.join(", ")}`, keep.length > 1 ? addExpr(keep.map(countAt)) : `only ${keep[0]} counts, with ${ans}`, `so ${ans} ${pl(ans, ctx.whoOne, ctx.who)}`].join(" → ")
    );
  }
  if (sub === 3) {
    return numCard(
      `${head} ${ctx.mode}`,
      `The most common number is the one with ${most}.`,
      modeVal,
      [
        { value: maxCount, why: `That is how many ${ctx.who} have the most common number. The question asks for the number itself.`, step: 2 },
        { value: ctx.hi, why: `That is the biggest number on the top row, not the most common one. Look for ${most}.`, step: 1 },
        { value: vals[Math.floor(vals.length / 2)], why: `The middle of the top row is not the most common number. Look for ${most}.`, step: 1 },
      ],
      [`the most common number has ${most}`, `${dots ? "the tallest stack" : "the biggest frequency"} is ${maxCount}, at ${modeVal}`, `so the most common number is ${modeVal}`].join(" → ")
    );
  }
  const all = sum(vals.map((v, i) => v * counts[i]));
  return numCard(
    `${head} ${ctx.total}`,
    `Each number is used as many times as it has ${unitMany}. Multiply, then add.`,
    all,
    [
      { value: total, why: `That counts the ${ctx.who}. The question asks for the total ${ctx.thing}, so multiply each number by its ${unitMany} first.`, step: 1 },
      { value: sum(vals), why: `That adds each number on the top row just once. Each number counts as many times as it has ${unitMany}.`, step: 1 },
      { value: maxCount * ctx.hi, why: "That uses only the biggest count. Every number adds to the total, each as many times as its count.", step: 1 },
    ],
    [
      `each number times its ${unitMany}: ${vals.map((v, i) => `${v} × ${counts[i]}`).join(", ")}`,
      addExpr(vals.map((v, i) => v * counts[i])),
      `so ${all} ${ctx.thing} in all`,
    ].join(" → ")
  );
}

/* ── Histograms (the bins and counts are given as a table in the prompt) ── */

interface HistCtx {
  intro: string;
  head: string;
  countHead: string;
  who: string;
  whoOne: string;
  unit: string;
  start: number;
  width: number;
  binQ: (lo: number, hi: number) => string;
  fewerQ: (n: number) => string;
  moreQ: (n: number) => string;
  total: string;
  most: string;
}

const HIST: HistCtx[] = [
  {
    intro: "A made-up homework survey shown as a histogram. Each bin is a group of times.",
    head: "Minutes",
    countHead: "Students",
    who: "students",
    whoOne: "student",
    unit: "minutes",
    start: 0,
    width: 10,
    binQ: (lo, hi) => `How many students did ${lo} to ${hi} minutes of homework?`,
    fewerQ: (n) => `How many students did fewer than ${n} minutes of homework?`,
    moreQ: (n) => `How many students did ${n} minutes or more of homework?`,
    total: "How many students were surveyed?",
    most: "Which bin has the most students?",
  },
  {
    intro: "A made-up plant study shown as a histogram. Each bin is a group of heights.",
    head: "Centimeters",
    countHead: "Plants",
    who: "plants",
    whoOne: "plant",
    unit: "centimeters",
    start: 0,
    width: 5,
    binQ: (lo, hi) => `How many plants are ${lo} to ${hi} centimeters tall?`,
    fewerQ: (n) => `How many plants are shorter than ${n} centimeters?`,
    moreQ: (n) => `How many plants are ${n} centimeters tall or more?`,
    total: "How many plants were measured?",
    most: "Which bin has the most plants?",
  },
  {
    intro: "A made-up basketball season shown as a histogram. Each bin is a group of scores.",
    head: "Points",
    countHead: "Games",
    who: "games",
    whoOne: "game",
    unit: "points",
    start: 30,
    width: 10,
    binQ: (lo, hi) => `In how many games did the team score ${lo} to ${hi} points?`,
    fewerQ: (n) => `In how many games did the team score fewer than ${n} points?`,
    moreQ: (n) => `In how many games did the team score ${n} points or more?`,
    total: "How many games did the team play?",
    most: "Which bin has the most games?",
  },
  {
    intro: "A made-up day at a pool shown as a histogram. Each bin is a group of ages.",
    head: "Years old",
    countHead: "People",
    who: "people",
    whoOne: "person",
    unit: "years",
    start: 0,
    width: 10,
    binQ: (lo, hi) => `How many people at the pool are ${lo} to ${hi} years old?`,
    fewerQ: (n) => `How many people at the pool are younger than ${n} years old?`,
    moreQ: (n) => `How many people at the pool are ${n} years old or older?`,
    total: "How many people were at the pool?",
    most: "Which bin has the most people?",
  },
  {
    intro: "A made-up school trip survey shown as a histogram. Each bin is a group of miles.",
    head: "Miles",
    countHead: "Students",
    who: "students",
    whoOne: "student",
    unit: "miles",
    start: 0,
    width: 2,
    binQ: (lo, hi) => `How many students live ${lo} to ${hi} miles from school?`,
    fewerQ: (n) => `How many students live fewer than ${n} miles from school?`,
    moreQ: (n) => `How many students live ${n} miles or more from school?`,
    total: "How many students were surveyed?",
    most: "Which bin has the most students?",
  },
];

function histCounts(len: number): number[] {
  for (;;) {
    const c = Array.from({ length: len }, () => randInt(1, 14));
    const mx = Math.max(...c);
    if (c.filter((v) => v === mx).length !== 1) continue;
    if (sum(c) > 40) continue;
    return c;
  }
}

function histCard(sub: number): PracticeProblem {
  const ctx = pick(HIST);
  const nBins = randInt(4, 5);
  const bins = Array.from({ length: nBins }, (_, i) => ({ lo: ctx.start + i * ctx.width, hi: ctx.start + (i + 1) * ctx.width - 1 }));
  const counts = histCounts(nBins);
  const total = sum(counts);
  const label = (i: number) => `${bins[i].lo} to ${bins[i].hi}`;
  const table = promptTable([
    { label: ctx.head, cells: bins.map((_, i) => label(i)) },
    { label: ctx.countHead, cells: counts },
  ]);
  const head = `${ctx.intro} ${table}`;

  if (sub === 0) {
    const i = randInt(0, nBins - 1);
    const near = i === nBins - 1 ? i - 1 : i + 1;
    return numCard(
      `${head} ${ctx.binQ(bins[i].lo, bins[i].hi)}`,
      `Find the bin ${label(i)} and read its count.`,
      counts[i],
      [
        { value: counts[near], why: "That is the count of a different bin. Match the numbers in the bin label to the question.", step: 1 },
        { value: total, why: "That is every value in the histogram. The question asks about just one bin.", step: 1 },
        { value: bins[i].lo, why: "That is the start of the bin, not its count. The count is the number in the second row.", step: 1 },
      ],
      [`find the bin ${label(i)}`, `its count is ${counts[i]}`, `so ${counts[i]} ${pl(counts[i], ctx.whoOne, ctx.who)}`].join(" → ")
    );
  }
  if (sub === 1 || sub === 2) {
    const j = randInt(1, nBins - 1);
    const n = bins[j].lo;
    if (sub === 1) {
      const idx = range(0, j - 1);
      const ans = sum(idx.map((i) => counts[i]));
      return numCard(
        `${head} ${ctx.fewerQ(n)}`,
        `Fewer than ${n} means every bin that ends before ${n}. Add their counts.`,
        ans,
        [
          j > 1 && { value: counts[j - 1], why: `That is only the bin just below ${n}. Every bin before ${n} counts.`, step: 1 },
          { value: ans + counts[j], why: `The bin that starts at ${n} has values of ${n} or more, so it does not belong.`, step: 1 },
          { value: total, why: `That is every value. Leave out the bins that start at ${n} or higher.`, step: 1 },
        ],
        [`the bins below ${n}: ${idx.map(label).join(", ")}`, idx.length > 1 ? addExpr(idx.map((i) => counts[i])) : `that is the only bin, with ${ans}`, `so ${ans} ${pl(ans, ctx.whoOne, ctx.who)}`].join(" → ")
      );
    }
    const idx = range(j, nBins - 1);
    const ans = sum(idx.map((i) => counts[i]));
    return numCard(
      `${head} ${ctx.moreQ(n)}`,
      `${n} or more means the bin that starts at ${n} and every bin above it. Add their counts.`,
      ans,
      [
        j < nBins - 1 && { value: counts[j], why: `That is only the bin that starts at ${n}. The bins above it count too.`, step: 1 },
        { value: ans + counts[j - 1], why: `The bin just below ${n} has values under ${n}, so it does not belong.`, step: 1 },
        { value: total, why: `That is every value. Leave out the bins below ${n}.`, step: 1 },
      ],
      [`the bins from ${n} up: ${idx.map(label).join(", ")}`, idx.length > 1 ? addExpr(idx.map((i) => counts[i])) : `that is the only bin, with ${ans}`, `so ${ans} ${pl(ans, ctx.whoOne, ctx.who)}`].join(" → ")
    );
  }
  if (sub === 3) {
    return numCard(
      `${head} ${ctx.total}`,
      "Every value is in exactly one bin, so add the counts of all the bins.",
      total,
      [
        { value: nBins, why: "That is the number of bins. Add up the counts inside the bins.", step: 1 },
        { value: Math.max(...counts), why: "That is only the tallest bar. Add the counts of every bin.", step: 1 },
        { value: total - counts[0], why: "Check that every bin was added, including the first one.", step: 1 },
      ],
      ["every value is in one bin, so add all the counts", addExpr(counts), `so ${total} ${ctx.who}`].join(" → ")
    );
  }
  const maxI = counts.indexOf(Math.max(...counts));
  const text = (i: number) => `${label(i)} ${ctx.unit}`;
  const others = seededShuffle(range(0, nBins - 1).filter((i) => i !== maxI)).slice(0, 3);
  return mcCard(
    `${head} ${ctx.most}`,
    "The bin with the most values has the biggest count, the tallest bar.",
    text(maxI),
    others.map((i) => ({
      value: text(i),
      why: i === nBins - 1 ? `This bin holds the biggest numbers, but the question asks for the most ${ctx.who}. Look at the counts.` : `This bin has only ${counts[i]} ${pl(counts[i], ctx.whoOne, ctx.who)}. Look for the biggest count.`,
      step: 1,
    })),
    [`the bin with the most ${ctx.who} has the biggest count`, `the counts are ${counts.join(", ")}, and the biggest is ${counts[maxI]}`, `that is the bin ${label(maxI)}`].join(" → ")
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   Data contexts shared by the mean, MAD and median skills
   ═══════════════════════════════════════════════════════════════════════ */

interface SetCtx {
  intro: string;
  idx: string;
  idxVals: string[];
  head: string;
  thing: string;
  u: [string, string];
  lo: number;
  hi: number;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const NUMS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const NAMES = ["Ana", "Ben", "Cy", "Dee", "Eli", "Fay", "Gus", "Hal", "Ida"];

const SETS: SetCtx[] = [
  { intro: "A made-up week of reading.", idx: "Day", idxVals: DAYS, head: "Minutes read", thing: "number of minutes read per day", u: ["minute", "minutes"], lo: 10, hi: 40 },
  { intro: "A made-up basketball season.", idx: "Game", idxVals: NUMS, head: "Points", thing: "number of points per game", u: ["point", "points"], lo: 8, hi: 26 },
  { intro: "A made-up savings plan.", idx: "Week", idxVals: NUMS, head: "Dollars saved", thing: "number of dollars saved per week", u: ["dollar", "dollars"], lo: 2, hi: 14 },
  { intro: "A made-up lemonade stand.", idx: "Day", idxVals: DAYS, head: "Cups sold", thing: "number of cups sold per day", u: ["cup", "cups"], lo: 10, hi: 40 },
  { intro: "A made-up swim team practice.", idx: "Practice", idxVals: NUMS, head: "Laps swum", thing: "number of laps per practice", u: ["lap", "laps"], lo: 4, hi: 16 },
  { intro: "A made-up soccer season.", idx: "Game", idxVals: NUMS, head: "Goals", thing: "number of goals per game", u: ["goal", "goals"], lo: 0, hi: 6 },
  { intro: "A made-up fitness test.", idx: "Student", idxVals: NAMES, head: "Pushups", thing: "number of pushups", u: ["pushup", "pushups"], lo: 6, hi: 24 },
];

/** The data as a table: an index row first when it fits, then the values. */
function setTable(ctx: SetCtx, vals: number[], withIdx: boolean): string {
  const rows: { label: string; cells: (string | number)[] }[] = [];
  if (withIdx && vals.length <= ctx.idxVals.length) rows.push({ label: ctx.idx, cells: ctx.idxVals.slice(0, vals.length) });
  rows.push({ label: ctx.head, cells: vals });
  return promptTable(rows);
}

/** n values from lo to hi with exactly this mean (it moves amounts between values, so the total stays fixed). */
function valuesWithMean(n: number, m: number, lo: number, hi: number): number[] {
  for (let tries = 0; tries < 400; tries++) {
    const v = Array.from({ length: n }, () => m);
    const moves = randInt(n, 2 * n + 2);
    const maxStep = Math.max(1, Math.round((hi - lo) / 3));
    for (let k = 0; k < moves; k++) {
      const i = randInt(0, n - 1);
      const j = randInt(0, n - 1);
      if (i === j) continue;
      const d = randInt(1, maxStep);
      if (v[i] + d <= hi && v[j] - d >= lo) {
        v[i] += d;
        v[j] -= d;
      }
    }
    if (new Set(v).size >= 3) return seededShuffle(v);
  }
  const v = Array.from({ length: n }, (_, i) => (i % 2 === 0 ? m - 1 : m + 1));
  if (n % 2 === 1) v[n - 1] = m;
  return v;
}

const sumDev = (vals: number[], m: number) => sum(vals.map((v) => Math.abs(v - m)));

/* ═══════════════════════════════════════════════════════════════════════
   Skill 2: Mean and MAD
   ═══════════════════════════════════════════════════════════════════════ */

function meanTableCard(): PracticeProblem {
  const ctx = pick(SETS);
  const n = randInt(4, Math.min(6, ctx.idxVals.length));
  const pad = Math.ceil(0.3 * (ctx.hi - ctx.lo));
  const m = randInt(ctx.lo + pad, ctx.hi - pad);
  const vals = valuesWithMean(n, m, ctx.lo, ctx.hi);
  const s = sum(vals);
  const med = medianOf(asc(vals));
  return numCard(
    `${ctx.intro} ${setTable(ctx, vals, true)} What is the mean ${ctx.thing}?`,
    `The mean is the fair share. Add all ${n} values, then divide by ${n}.`,
    m,
    [
      { value: s, why: "That is the total. The mean shares the total equally, so divide it by the number of values.", step: 1 },
      { value: round2(s / (n + 1)), why: `Divide by the number of values, which is ${n}.`, step: 1 },
      { value: round2(s / (n - 1)), why: `Divide by the number of values, which is ${n}.`, step: 1 },
      { value: med, why: "That is the middle value (the median). The mean is the total shared equally.", step: 0 },
    ],
    [`add the values: ${addExpr(vals)}`, `share the total equally among ${n} values: ${s} ÷ ${n} = ${m}`, `so the mean is ${m} ${pl(m, ctx.u[0], ctx.u[1])}`].join(" → ")
  );
}

interface ShareCtx {
  intro: string;
  idx: string;
  idxVals: string[];
  head: string;
  q: string;
  lo: number;
  hi: number;
  u: [string, string];
}

const SHARE: ShareCtx[] = [
  { intro: "Made-up stickers.", idx: "Friend", idxVals: NAMES, head: "Stickers", q: "The friends put all their stickers together and share them equally. How many stickers does each friend get?", lo: 2, hi: 12, u: ["sticker", "stickers"] },
  { intro: "Made-up trading cards.", idx: "Player", idxVals: NAMES, head: "Cards", q: "The players put all the cards in one pile and deal them out equally. How many cards does each player get?", lo: 3, hi: 15, u: ["card", "cards"] },
  { intro: "Made-up cookies on plates.", idx: "Plate", idxVals: NUMS, head: "Cookies", q: "The cookies are moved around so every plate has the same number. How many cookies are on each plate?", lo: 2, hi: 12, u: ["cookie", "cookies"] },
  { intro: "Made-up marbles in bags.", idx: "Bag", idxVals: NUMS, head: "Marbles", q: "All the marbles are poured out and put back so every bag has the same number. How many marbles are in each bag?", lo: 3, hi: 15, u: ["marble", "marbles"] },
  { intro: "Made-up money in jars.", idx: "Jar", idxVals: NUMS, head: "Dollars", q: "The money is moved so every jar has the same amount. How many dollars are in each jar?", lo: 3, hi: 15, u: ["dollar", "dollars"] },
];

function fairShareCard(): PracticeProblem {
  const ctx = pick(SHARE);
  const n = randInt(4, 6);
  const pad = Math.ceil(0.3 * (ctx.hi - ctx.lo));
  const m = randInt(ctx.lo + pad, ctx.hi - pad);
  const vals = valuesWithMean(n, m, ctx.lo, ctx.hi);
  const s = sum(vals);
  const table = promptTable([
    { label: ctx.idx, cells: ctx.idxVals.slice(0, n) },
    { label: ctx.head, cells: vals },
  ]);
  return numCard(
    `${ctx.intro} ${table} ${ctx.q}`,
    `Put everything together, then share it equally among ${n}. That is the mean.`,
    m,
    [
      { value: s, why: `That is everything put together. Now share it equally among ${n}.`, step: 1 },
      { value: Math.max(...vals), why: "That is the biggest amount. Sharing equally gives everyone the same, which is not the biggest.", step: 0 },
      { value: round2(s / (n + 1)), why: `Share among the ${n} that are in the table.`, step: 1 },
    ],
    [`put all together: ${addExpr(vals)}`, `share equally among ${n}: ${s} ÷ ${n} = ${m}`, `so each gets ${m} ${pl(m, ctx.u[0], ctx.u[1])}`].join(" → ")
  );
}

interface MissCtx {
  intro: string;
  idx: string;
  idxVals: string[];
  head: string;
  lo: number;
  hi: number;
  tLo: number;
  tHi: number;
  ask: (t: number, bigN: number) => string;
  what: string;
}

const MISS: MissCtx[] = [
  { intro: "Maya's made-up quiz scores, out of 10.", idx: "Quiz", idxVals: NUMS, head: "Score", lo: 5, hi: 10, tLo: 7, tHi: 9, ask: (t, N) => `She takes one more quiz. What score does she need to have a mean of ${t} on all ${N} quizzes?`, what: "points" },
  { intro: "A made-up player's points in games.", idx: "Game", idxVals: NUMS, head: "Points", lo: 8, hi: 24, tLo: 12, tHi: 20, ask: (t, N) => `In the next game, how many points does the player need to have a mean of ${t} points over all ${N} games?`, what: "points" },
  { intro: "Omar saves money for a bike.", idx: "Week", idxVals: NUMS, head: "Dollars saved", lo: 3, hi: 14, tLo: 6, tHi: 10, ask: (t, N) => `How many dollars must he save the next week to have a mean of ${t} dollars a week over all ${N} weeks?`, what: "dollars" },
  { intro: "Zoe tracks her reading.", idx: "Day", idxVals: DAYS, head: "Minutes read", lo: 10, hi: 40, tLo: 18, tHi: 30, ask: (t, N) => `How many minutes must she read on the next day to have a mean of ${t} minutes a day over all ${N} days?`, what: "minutes" },
  { intro: "Nia counts laps at swim practice.", idx: "Practice", idxVals: NUMS, head: "Laps", lo: 5, hi: 14, tLo: 8, tHi: 12, ask: (t, N) => `How many laps must she swim at the next practice to have a mean of ${t} laps over all ${N} practices?`, what: "laps" },
];

function missingValueCard(): PracticeProblem {
  for (;;) {
    const ctx = pick(MISS);
    const n = randInt(3, 5);
    const N = n + 1;
    const t = randInt(ctx.tLo, ctx.tHi);
    const vals = Array.from({ length: n }, () => randInt(ctx.lo, ctx.hi));
    const s = sum(vals);
    const ans = t * N - s;
    if (ans < ctx.lo || ans > ctx.hi || ans === t) continue;
    const table = promptTable([
      { label: ctx.idx, cells: ctx.idxVals.slice(0, n) },
      { label: ctx.head, cells: vals },
    ]);
    return numCard(
      `${ctx.intro} ${table} ${ctx.ask(t, N)}`,
      `A mean of ${t} over ${N} values means the total must be ${N} × ${t}. Take away what is already there.`,
      ans,
      [
        { value: t, why: "That is the mean you want, not the amount needed on the last one. Work out the total needed first.", step: 0 },
        { value: t * N, why: "That is the total needed for all of them. Take away what has already been added up.", step: 2 },
        { value: s, why: "That is what the known values add up to. Compare it with the total needed.", step: 1 },
        t * n - s >= 0 ? { value: t * n - s, why: `The new value makes ${N} in all, so the total needed uses ${N}, not ${n}.`, step: 0 } : { value: round2(s / n), why: "That is the mean of the values so far, not the amount needed next.", step: 0 },
      ],
      [`the total needed for ${N} values with a mean of ${t}: ${t} × ${N} = ${t * N}`, `the known values add up to ${addExpr(vals)}`, `${t * N} − ${s} = ${ans}, so ${ans} ${ctx.what} are needed`].join(" → ")
    );
  }
}

interface TotCtx {
  intro: string;
  s: (n: number, m: number) => string;
  lo: number;
  hi: number;
  nLo: number;
  nHi: number;
  thing: string;
}

const TOT: TotCtx[] = [
  { intro: "A made-up bake sale.", s: (n, m) => `In ${n} days, the bake sale sold a mean of ${m} cookies a day. How many cookies did it sell in all?`, lo: 8, hi: 30, nLo: 4, nHi: 9, thing: "cookies" },
  { intro: "A made-up sticker swap.", s: (n, m) => `A group of ${n} friends has a mean of ${m} stickers each. How many stickers do they have in all?`, lo: 4, hi: 15, nLo: 4, nHi: 9, thing: "stickers" },
  { intro: "A made-up basketball season.", s: (n, m) => `In ${n} games, the team scored a mean of ${m} points per game. How many points did it score in all?`, lo: 12, hi: 30, nLo: 5, nHi: 9, thing: "points" },
  { intro: "A made-up savings plan.", s: (n, m) => `In ${n} weeks, Ana saved a mean of ${m} dollars per week. How many dollars did she save in all?`, lo: 3, hi: 15, nLo: 4, nHi: 9, thing: "dollars" },
  { intro: "A made-up reading week.", s: (n, m) => `Over ${n} days, Leo read a mean of ${m} pages a day. How many pages did he read in all?`, lo: 10, hi: 30, nLo: 4, nHi: 9, thing: "pages" },
  { intro: "A made-up swim team.", s: (n, m) => `In ${n} practices, a swimmer swam a mean of ${m} laps per practice. How many laps did she swim in all?`, lo: 6, hi: 18, nLo: 4, nHi: 9, thing: "laps" },
  { intro: "A made-up lemonade stand.", s: (n, m) => `In ${n} days, the lemonade stand sold a mean of ${m} cups a day. How many cups did it sell in all?`, lo: 12, hi: 40, nLo: 4, nHi: 9, thing: "cups" },
];

function totalFromMeanCard(): PracticeProblem {
  const ctx = pick(TOT);
  const n = randInt(ctx.nLo, ctx.nHi);
  const m = randInt(ctx.lo, ctx.hi);
  return numCard(
    `${ctx.intro} ${ctx.s(n, m)}`,
    "The mean is the total shared equally, so the total is the mean times the number of values.",
    n * m,
    [
      { value: n + m, why: `Do not add. A mean of ${m} for each of ${n} values means multiply.`, step: 1 },
      { value: m, why: "That is the mean, the amount for one value. The total is for all of them.", step: 0 },
      { value: n, why: "That is how many values there are. The total adds up all of their amounts.", step: 0 },
    ],
    ["the mean is the total shared equally, so total = mean × number of values", `${m} × ${n} = ${n * m}`, `so ${n * m} ${ctx.thing} in all`].join(" → ")
  );
}

function madCard(): PracticeProblem {
  for (let tries = 0; tries < 600; tries++) {
    const ctx = pick(SETS);
    const n = randInt(4, 5);
    const pad = Math.ceil(0.3 * (ctx.hi - ctx.lo));
    const m = randInt(ctx.lo + pad, ctx.hi - pad);
    const vals = valuesWithMean(n, m, ctx.lo, ctx.hi);
    const sd = sumDev(vals, m);
    if (sd % n !== 0 || sd / n < 1) continue;
    const mad = sd / n;
    const given = randInt(0, 1) === 0;
    const s = sum(vals);
    const dist = vals.map((v) => Math.abs(v - m));
    const unit = pl(m, ctx.u[0], ctx.u[1]);
    const ask = given
      ? `The mean is ${m} ${unit}. The MAD is the mean of how far each value is from ${m}. What is the MAD?`
      : "What is the MAD (the mean of how far each value is from the mean)?";
    const steps = given
      ? [`how far each value is from ${m}: ${dist.join(", ")}`, `add the distances: ${addExpr(dist)}`, `share among ${n}: ${sd} ÷ ${n} = ${mad}, so the MAD is ${mad} ${pl(mad, ctx.u[0], ctx.u[1])}`]
      : [`the mean: ${s} ÷ ${n} = ${m}`, `how far each value is from ${m}: ${dist.join(", ")}, and they add up to ${sd}`, `share among ${n}: ${sd} ÷ ${n} = ${mad}, so the MAD is ${mad} ${pl(mad, ctx.u[0], ctx.u[1])}`];
    const card = numCard(
      `${ctx.intro} ${setTable(ctx, vals, true)} ${ask}`,
      "Find how far each value is from the mean (always a positive number), then find the mean of those distances.",
      mad,
      [
        { value: sd, why: `That is the total of the distances. The MAD is their mean, so divide by ${n}.`, step: 2 },
        { value: 0, why: "The values above and below the mean cancel out if you subtract without distances. Use distances, which are never negative.", step: 1 },
        { value: Math.max(...vals) - Math.min(...vals), why: "That is the range, a different measure. The MAD is the mean distance from the mean.", step: 1 },
        given ? { value: m, why: "That is the mean you were given. The MAD is the mean of the distances from it.", step: 0 } : { value: round2(sd / (n - 1)), why: `Divide by the number of values, which is ${n}.`, step: 2 },
      ],
      steps.join(" → ")
    );
    if (card.prompt.length > MAX_PROMPT) continue;
    return card;
  }
  throw new Error("no MAD card");
}

interface SpreadCtx {
  intro: (m: number) => string;
  names: string[];
  lo: number;
  hi: number;
  mLo: number;
  mHi: number;
  most: string;
  least: string;
}

const SPREAD: SpreadCtx[] = [
  { intro: (m) => `Made-up points in 4 games. All 3 teams have a mean of ${m}. A bigger MAD means more spread out.`, names: ["Reds", "Blues", "Greens"], lo: 1, hi: 16, mLo: 6, mHi: 11, most: "Which team's points are the most spread out?", least: "Which team's points are the closest together?" },
  { intro: (m) => `Made-up minutes read in 4 days. All 3 friends have a mean of ${m}. A bigger MAD means more spread out.`, names: ["Ana", "Ben", "Cy"], lo: 8, hi: 40, mLo: 18, mHi: 28, most: "Which friend's minutes are the most spread out?", least: "Which friend's minutes are the closest together?" },
  { intro: (m) => `Made-up muffins sold in 4 days. All 3 bakeries have a mean of ${m}. A bigger MAD means more spread out.`, names: ["Oak", "Elm", "Pine"], lo: 6, hi: 40, mLo: 14, mHi: 26, most: "Which bakery's sales are the most spread out?", least: "Which bakery's sales are the closest together?" },
];

function spreadCard(): PracticeProblem {
  for (let tries = 0; tries < 2000; tries++) {
    const ctx = pick(SPREAD);
    const m = randInt(ctx.mLo, ctx.mHi);
    const sets = ctx.names.map(() => valuesWithMean(4, m, Math.max(ctx.lo, m - 8), Math.min(ctx.hi, m + 8)));
    const dev = sets.map((v) => sumDev(v, m));
    const sorted = asc(dev);
    // A clear winner at the top and the bottom, so every card has one right choice.
    if (sorted[2] - sorted[1] < 2 || sorted[1] - sorted[0] < 2) continue;
    const most = randInt(0, 1) === 0;
    const bestI = dev.indexOf(most ? sorted[2] : sorted[0]);
    const best = ctx.names[bestI];
    const table = promptTable(ctx.names.map((nm, i) => ({ label: nm, cells: sets[i] })));
    const EQUAL = "All three are equally spread out because the means match.";
    const bigIdx = sets.map((v) => Math.max(...v));
    const topMax = Math.max(...bigIdx);
    const topI = bigIdx.indexOf(topMax);
    const bigUnique = bigIdx.filter((v) => v === topMax).length === 1;
    const others = ctx.names.map((nm, i) => ({ nm, i })).filter((o) => o.i !== bestI);
    const wrong: Wrong[] = [
      ...others.map((o) => ({
        value: o.nm,
        why: bigUnique && o.i === topI ? `${o.nm} has the biggest single value, but the MAD uses how far every value is from the mean.` : `Work out how far ${o.nm}'s values are from ${m}. Their total distance is not the ${most ? "largest" : "smallest"} here.`,
        step: 1,
      })),
      { value: EQUAL, why: "The means are the same, but the spread can still be different. The MAD compares how far the values sit from the mean.", step: 1 },
    ];
    const distText = ctx.names.map((nm, i) => `${nm} ${dev[i]}`).join(", ");
    const card = mcCard(
      `${ctx.intro(m)} ${table} ${most ? ctx.most : ctx.least}`,
      `All three have the same number of values, so compare the total distance of each set's values from ${m}.`,
      best,
      wrong,
      [`all three means are ${m}, so compare how far the values sit from ${m}`, `the total distances: ${distText} (a bigger total means a bigger MAD)`, `the ${most ? "largest" : "smallest"} is ${best}`].join(" → ")
    );
    if (card.prompt.length > MAX_PROMPT) continue;
    return card;
  }
  throw new Error("no spread card");
}

/* ═══════════════════════════════════════════════════════════════════════
   Skill 3: Median, Range and IQR
   ═══════════════════════════════════════════════════════════════════════ */

function randomVals(n: number, lo: number, hi: number): number[] {
  for (;;) {
    const v = Array.from({ length: n }, () => randInt(lo, hi));
    if (new Set(v).size < Math.min(n - 2, hi - lo)) continue;
    // Not already in order, so sorting is a real step.
    const s = asc(v);
    if (v.every((x, i) => x === s[i])) continue;
    return v;
  }
}

function medianCard(odd: boolean): PracticeProblem {
  for (;;) {
    const ctx = pick(SETS);
    const n = odd ? pick([5, 7, 9]) : pick([6, 8]);
    const vals = randomVals(n, ctx.lo, ctx.hi);
    const s = asc(vals);
    const med = medianOf(s);
    const mean = round2(sum(vals) / n);
    const prompt = `${ctx.intro} ${setTable(ctx, vals, false)} What is the median ${ctx.thing}?`;
    if (odd) {
      if (vals[(n - 1) / 2] === med) continue;
      return numCard(
        prompt,
        "Put the values in order from smallest to largest first. The median is the one in the middle.",
        med,
        [
          { value: vals[(n - 1) / 2], why: "That is the middle of the list as it was given. Put the values in order first.", step: 0 },
          { value: mean, why: "That is the mean. The median is the middle value after putting them in order.", step: 1 },
          { value: (n + 1) / 2, why: "That is the position of the middle value, not the value itself.", step: 1 },
          { value: s[(n - 1) / 2 + 1], why: "Count carefully: the same number of values sit on each side of the median.", step: 1 },
        ],
        [`put the values in order: ${listText(s)}`, `${n} values, so the median is the middle one, the ${ORD[(n + 1) / 2]}`, `so the median is ${fmtNum(med)}`].join(" → ")
      );
    }
    const a = s[n / 2 - 1];
    const b = s[n / 2];
    if (a === b) continue;
    return numCard(
      prompt,
      "Put the values in order. With an even number of values, the median is halfway between the two middle ones.",
      med,
      [
        { value: a, why: "That is only one of the two middle values. Find the number halfway between them.", step: 1 },
        { value: b, why: "That is only one of the two middle values. Find the number halfway between them.", step: 1 },
        { value: mean, why: "That is the mean. The median is halfway between the two middle values after putting them in order.", step: 1 },
        { value: (vals[n / 2 - 1] + vals[n / 2]) / 2, why: "Those are the middle two of the list as it was given. Put the values in order first.", step: 0 },
      ],
      [`put the values in order: ${listText(s)}`, `${n} values, so the middle two are the ${ORD[n / 2]} and ${ORD[n / 2 + 1]}: ${a} and ${b}`, `halfway between them: (${a} + ${b}) ÷ 2 = ${fmtNum(med)}`].join(" → ")
    );
  }
}

function rangeCard(): PracticeProblem {
  for (;;) {
    const ctx = pick(SETS);
    const n = randInt(5, 8);
    const vals = randomVals(n, ctx.lo, ctx.hi);
    const s = asc(vals);
    const mx = s[n - 1];
    const mn = s[0];
    if (mx - mn < 4) continue;
    const lastFirst = Math.abs(vals[n - 1] - vals[0]);
    return numCard(
      `${ctx.intro} ${setTable(ctx, vals, false)} What is the range of the data (the largest value minus the smallest)?`,
      "Find the largest and the smallest value in the table, then subtract.",
      mx - mn,
      [
        { value: mx, why: "That is the largest value. The range is the largest minus the smallest.", step: 1 },
        { value: mx + mn, why: "The range subtracts. It is the distance from the smallest to the largest.", step: 1 },
        { value: lastFirst, why: "That uses the first and last values of the list as given. Find the smallest and largest instead.", step: 0 },
        { value: mn, why: "That is the smallest value. The range is the largest minus the smallest.", step: 1 },
      ],
      [`the smallest value is ${mn} and the largest is ${mx}`, mn === 0 ? `the smallest is 0, so range = largest − smallest is just ${mx}` : `range = largest − smallest = ${mx} − ${mn}`, `so the range is ${mx - mn}`].join(" → ")
    );
  }
}

function quartileCard(which: "Q1" | "Q3"): PracticeProblem {
  for (;;) {
    const ctx = pick(SETS);
    const n = randInt(6, 11);
    const vals = randomVals(n, ctx.lo, ctx.hi);
    const s = asc(vals);
    const { lower, upper, q1, q3 } = quartilesOf(s);
    const med = medianOf(s);
    const odd = n % 2 === 1;
    const ans = which === "Q1" ? q1 : q3;
    const halfName = which === "Q1" ? "lower" : "upper";
    const half = which === "Q1" ? lower : upper;
    const withMid = which === "Q1" ? medianOf(s.slice(0, (n + 1) / 2)) : medianOf(s.slice((n - 1) / 2));
    const prompt = `${ctx.intro} ${setTable(ctx, vals, false)} ${which} is the median of the ${halfName} half of the data.${odd ? " Leave out the middle value." : ""} What is ${which}?`;
    if (prompt.length > MAX_PROMPT) continue;
    return numCard(
      prompt,
      `Put the values in order, split them into two halves, and find the median of the ${halfName} half.`,
      ans,
      [
        { value: med, why: `That is the median of all the values. ${which} is the median of just the ${halfName} half.`, step: 2 },
        { value: which === "Q1" ? q3 : q1, why: `That comes from the ${which === "Q1" ? "upper" : "lower"} half. Check which half the question asks about.`, step: 2 },
        odd ? { value: withMid, why: "The middle value belongs to neither half. Leave it out before finding the median of the half.", step: 1 } : { value: which === "Q1" ? s[0] : s[n - 1], why: `That is the ${which === "Q1" ? "smallest" : "largest"} value, not the middle of the ${halfName} half.`, step: 2 },
        { value: which === "Q1" ? s[Math.floor(n / 4)] : s[Math.ceil((3 * n) / 4) - 1], why: "A quartile is the median of a half, not a value picked a quarter of the way along the list.", step: 2 },
      ],
      [
        `put the values in order: ${listText(s)}`,
        `${n} values${odd ? `, so the median is ${fmtNum(med)} and it is left out` : ""}: the lower half is ${listText(lower)} and the upper half is ${listText(upper)}`,
        `${which} is the median of the ${halfName} half: ${listText(half)}, so ${which} = ${fmtNum(ans)}`,
      ].join(" → ")
    );
  }
}

function iqrCard(): PracticeProblem {
  for (;;) {
    const ctx = pick(SETS);
    const n = randInt(6, 9);
    const vals = randomVals(n, ctx.lo, ctx.hi);
    const s = asc(vals);
    const { lower, upper, q1, q3 } = quartilesOf(s);
    const iqr = q3 - q1;
    if (iqr < 2) continue;
    const odd = n % 2 === 1;
    const prompt = `${ctx.intro} ${setTable(ctx, vals, false)} The IQR is Q3 minus Q1, the medians of the upper and lower halves${odd ? " (leave out the middle value)" : ""}. What is the IQR?`;
    if (prompt.length > MAX_PROMPT) continue;
    const med = medianOf(s);
    const withMid = odd ? medianOf(s.slice((n - 1) / 2)) - medianOf(s.slice(0, (n + 1) / 2)) : null;
    return numCard(
      prompt,
      "Put the values in order and split them into a lower half and an upper half. Find Q1 and Q3, then subtract.",
      iqr,
      [
        { value: s[n - 1] - s[0], why: "That is the range, the largest minus the smallest. The IQR uses Q3 and Q1.", step: 2 },
        { value: q3, why: "That is Q3 itself. The IQR is Q3 minus Q1.", step: 2 },
        { value: q3 + q1, why: "The IQR subtracts: Q3 minus Q1.", step: 2 },
        withMid !== null && withMid !== iqr ? { value: withMid, why: "The middle value belongs to neither half. Leave it out before finding Q1 and Q3.", step: 1 } : { value: med, why: "That is the median of all the values. The IQR is Q3 minus Q1.", step: 2 },
      ],
      [
        `put the values in order: ${listText(s)}`,
        `${odd ? `leave out the middle value ${fmtNum(med)}: ` : ""}lower half ${listText(lower)}, upper half ${listText(upper)}, so Q1 = ${fmtNum(q1)} and Q3 = ${fmtNum(q3)}`,
        `IQR = Q3 − Q1 = ${fmtNum(q3)} − ${fmtNum(q1)} = ${fmtNum(iqr)}`,
      ].join(" → ")
    );
  }
}

function fiveNumberCard(): PracticeProblem {
  for (let tries = 0; tries < 600; tries++) {
    const ctx = pick(SETS);
    const n = randInt(6, 9);
    const vals = randomVals(n, ctx.lo, ctx.hi);
    const s = asc(vals);
    const { q1, q3 } = quartilesOf(s);
    const med = medianOf(s);
    const mn = s[0];
    const mx = s[n - 1];
    const mean = sum(vals) / n;
    if (mean === med || mx - mn < 8) continue;
    const text = (a: number[]) => a.map(fmtNum).join(", ");
    const key = text([mn, q1, med, q3, mx]);
    const odd = n % 2 === 1;
    const spanLen = mx - mn;
    const cand: Wrong[] = [];
    if (odd) {
      const l = medianOf(s.slice(0, (n + 1) / 2));
      const u = medianOf(s.slice((n - 1) / 2));
      cand.push({ value: text([mn, l, med, u, mx]), why: "The median belongs to neither half. Leave it out before finding Q1 and Q3.", step: 1 });
    } else {
      cand.push({ value: text([mn, q1, s[n / 2 - 1], q3, mx]), why: "With an even number of values, the median is halfway between the two middle values, not one of them.", step: 1 });
    }
    cand.push({ value: text([mn, q1, Math.round(mean * 10) / 10, q3, mx]), why: "The middle number of a five-number summary is the median, not the mean.", step: 1 });
    cand.push({ value: text([mn, round2(mn + spanLen / 4), med, round2(mn + (3 * spanLen) / 4), mx]), why: "Quartiles split the number of values into four equal groups. They are not a quarter of the way along the range.", step: 1 });
    cand.push({ value: text([mn, vals[Math.floor(n / 4)], vals[Math.floor(n / 2)], vals[Math.floor((3 * n) / 4)], mx]), why: "Put the values in order before picking the quartiles. The list was not in order.", step: 0 });
    if (wrongThree(key, cand).length < 3) continue;
    const prompt = `${ctx.intro} ${setTable(ctx, vals, false)} Which list gives the five-number summary (minimum, Q1, median, Q3, maximum) in order?`;
    if (prompt.length > MAX_PROMPT) continue;
    return mcCard(
      prompt,
      "Put the values in order. The minimum and maximum are the ends, the median is the middle, and Q1 and Q3 are the medians of the two halves.",
      key,
      cand,
      [
        `put the values in order: ${listText(s)}`,
        `the minimum is ${mn}, the maximum is ${mx}, the median is ${fmtNum(med)}, Q1 is ${fmtNum(q1)} and Q3 is ${fmtNum(q3)}`,
        `so the five-number summary is ${key}`,
      ].join(" → ")
    );
  }
  throw new Error("no five-number card");
}

interface BoxCtx {
  intro: string;
  lo: number;
  hi: number;
}

const BOX: BoxCtx[] = [
  { intro: "A made-up box plot of minutes spent on homework.", lo: 5, hi: 90 },
  { intro: "A made-up box plot of points scored per game.", lo: 4, hi: 40 },
  { intro: "A made-up box plot of dollars spent at a fair.", lo: 3, hi: 60 },
  { intro: "A made-up box plot of pages read per night.", lo: 2, hi: 50 },
  { intro: "A made-up box plot of cups sold per day.", lo: 6, hi: 70 },
  { intro: "A made-up box plot of laps swum per practice.", lo: 3, hi: 30 },
];

function boxCard(): PracticeProblem {
  for (;;) {
    const ctx = pick(BOX);
    const five = asc(Array.from({ length: 5 }, () => randInt(ctx.lo, ctx.hi)));
    if (new Set(five).size < 5) continue;
    const [mn, q1, med, q3, mx] = five;
    if (q3 - q1 < 4 || mx - mn < 10) continue;
    const askIqr = randInt(0, 1) === 0;
    const table = promptTable([
      { label: "Minimum", cells: [mn] },
      { label: "Q1", cells: [q1] },
      { label: "Median", cells: [med] },
      { label: "Q3", cells: [q3] },
      { label: "Maximum", cells: [mx] },
    ]);
    if (askIqr) {
      const iqr = q3 - q1;
      return numCard(
        `${ctx.intro} ${table} What is the IQR (Q3 minus Q1)?`,
        "The IQR uses only Q3 and Q1. Subtract Q1 from Q3.",
        iqr,
        [
          { value: mx - mn, why: "That is the range, the maximum minus the minimum. The IQR uses Q3 and Q1.", step: 1 },
          { value: q3, why: "That is Q3 itself. Subtract Q1 from it.", step: 1 },
          { value: q3 + q1, why: "The IQR subtracts: Q3 minus Q1.", step: 1 },
          { value: q3 - med, why: "That is only the top part of the box. The IQR goes from Q1 to Q3.", step: 1 },
        ],
        ["the IQR is Q3 minus Q1, the width of the box", `Q3 = ${q3} and Q1 = ${q1}`, `${q3} − ${q1} = ${iqr}`].join(" → ")
      );
    }
    const rg = mx - mn;
    return numCard(
      `${ctx.intro} ${table} What is the range (maximum minus minimum)?`,
      "The range uses the two ends: the maximum and the minimum.",
      rg,
      [
        { value: q3 - q1, why: "That is the IQR, the width of the box. The range goes from the minimum to the maximum.", step: 1 },
        { value: mx, why: "That is the maximum. Subtract the minimum from it.", step: 1 },
        { value: mx + mn, why: "The range subtracts: the maximum minus the minimum.", step: 1 },
        { value: mx - q1, why: "The range starts at the minimum, the smallest value, not at Q1.", step: 1 },
      ],
      ["the range is the maximum minus the minimum", `maximum = ${mx} and minimum = ${mn}`, `${mx} − ${mn} = ${rg}`].join(" → ")
    );
  }
}

interface OutCtx {
  intro: string;
  head: string;
  noun: string;
  lo: number;
  hi: number;
  lowOut?: boolean;
  outLo: number;
  outHi: number;
}

const OUT: OutCtx[] = [
  { intro: "Made-up money spent at a book fair, in dollars.", head: "Dollars spent", noun: "amount spent", lo: 5, hi: 12, outLo: 38, outHi: 52 },
  { intro: "Made-up minutes students waited in the lunch line.", head: "Minutes waited", noun: "wait", lo: 3, hi: 8, outLo: 25, outHi: 35 },
  { intro: "Made-up points a team scored in games.", head: "Points", noun: "score", lo: 20, hi: 30, lowOut: true, outLo: 2, outHi: 6 },
  { intro: "Made-up pages Ivy read each night.", head: "Pages read", noun: "number of pages", lo: 12, hi: 20, outLo: 70, outHi: 90 },
  { intro: "Made-up ages of people at a birthday party.", head: "Age (years)", noun: "age", lo: 9, hi: 13, outLo: 38, outHi: 46 },
];

function medianVsMeanCard(): PracticeProblem {
  for (let tries = 0; tries < 800; tries++) {
    const ctx = pick(OUT);
    const n = randInt(5, 7);
    const base = Array.from({ length: n - 1 }, () => randInt(ctx.lo, ctx.hi));
    if (new Set(base).size < 3) continue;
    let out = randInt(ctx.outLo, ctx.outHi);
    let ok = false;
    for (let k = 0; k < n; k++) {
      if ((sum(base) + out) % n === 0) {
        ok = true;
        break;
      }
      out += ctx.lowOut ? -1 : 1;
    }
    if (!ok || out < 0) continue;
    const vals = seededShuffle([...base, out]);
    const s = asc(vals);
    const med = medianOf(s);
    const mean = sum(vals) / n;
    const high = !ctx.lowOut;
    if (Math.abs(mean - med) < 3) continue;
    const key = `The median, because the one very ${high ? "large" : "small"} value pulls the mean ${high ? "up" : "down"}.`;
    const prompt = `${ctx.intro} ${promptTable([{ label: ctx.head, cells: vals }])} The mean is ${fmtNum(mean)} and the median is ${fmtNum(med)}. Which describes the typical ${ctx.noun} better, and why?`;
    if (prompt.length > MAX_PROMPT) continue;
    return mcCard(
      prompt,
      "A typical value should sit in the middle of most of the data. Which measure is pulled away by one far-off value?",
      key,
      [
        { value: "The mean, because it uses every value.", why: `Using every value is why the mean gets pulled by the ${high ? "very large" : "very small"} one. Compare it with where most values sit.`, step: 1 },
        { value: "The range, because it shows how far apart the values are.", why: "The range measures spread, not the center. A typical value needs a measure of center.", step: 1 },
        { value: "The largest value, because it shows the most that happened.", why: "One value, especially the largest, is not typical. A typical value sits in the middle of the data.", step: 1 },
      ],
      [
        `the values are ${listText(s)}`,
        `most of them sit near ${fmtNum(med)}, but ${fmtNum(high ? s[n - 1] : s[0])} is far from the rest, so the mean (${fmtNum(mean)}) is pulled ${high ? "up" : "down"}`,
        `the median stays in the middle of the data, so it describes the typical ${ctx.noun} better`,
      ].join(" → ")
    );
  }
  throw new Error("no median vs mean card");
}

/* ═══════════════════════════════════════════════════════════════════════ */

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-statistical-questions": (seeds) =>
    fillToCount("p6-statistical-questions", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 0) return statQuestionCard(true);
      if (kind === 1) return statQuestionCard(false);
      if (kind === 2) return short(() => dotCard(randInt(0, 1)));
      if (kind === 3) return short(() => dotCard(randInt(2, 4)));
      if (kind === 4) return short(() => histCard(0));
      if (kind === 5) return short(() => histCard(randInt(1, 2)));
      if (kind === 6) return short(() => dotCard(randInt(0, 4)));
      return short(() => histCard(randInt(3, 4)));
    }),

  "p6-mean-mad": (seeds) =>
    fillToCount("p6-mean-mad", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0) return short(meanTableCard);
      if (kind === 1) return short(missingValueCard);
      if (kind === 2) return short(totalFromMeanCard);
      if (kind === 3) return madCard();
      if (kind === 4) return spreadCard();
      if (kind === 5) return short(fairShareCard);
      return madCard();
    }),

  "p6-median-iqr": (seeds) =>
    fillToCount("p6-median-iqr", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 9;
      if (kind === 0) return short(() => medianCard(true));
      if (kind === 1) return short(() => medianCard(false));
      if (kind === 2) return short(rangeCard);
      if (kind === 3) return quartileCard(i % 2 === 0 ? "Q1" : "Q3");
      if (kind === 4) return iqrCard();
      if (kind === 5) return fiveNumberCard();
      if (kind === 6) return short(boxCard);
      if (kind === 7) return medianVsMeanCard();
      return short(() => medianCard(i % 2 === 0));
    }),
};
