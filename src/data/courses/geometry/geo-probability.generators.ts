import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, fillToCount, fmtNum, frac, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/*
 * IM Geometry Unit 8, Conditional Probability. Every survey, model and game
 * here is made up for practice, and each story says so ("a made-up survey").
 * Two-way tables are drawn with the table marker; spinners and bags are
 * described in words.
 */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

/** Two different items from a list. */
function pickTwo<T>(items: readonly T[]): [T, T] {
  const a = randInt(0, items.length - 1);
  let b = randInt(0, items.length - 2);
  if (b >= a) b += 1;
  return [items[a], items[b]];
}

/** Three different items from a list. */
function pickThree<T>(items: readonly T[]): [T, T, T] {
  const [a, b] = pickTwo(items);
  const rest = items.filter((x) => x !== a && x !== b);
  return [a, b, pick(rest)];
}

/** A probability in hundredths written as a decimal: 35 → "0.35", 100 → "1". */
const dec = (hundredths: number) => fmtNum(hundredths / 100);
/** A probability in ten-thousandths written as a decimal: 1575 → "0.1575". */
const dec4 = (tenThousandths: number) => fmtNum(tenThousandths / 10000);

type FracWrong = { n: number; d: number; why: string; step?: number };

/** A multiple-choice card whose choices are fractions in lowest terms, distinct by value. */
function fracCard(prompt: string, hint: string, n: number, d: number, wrong: FracWrong[], explanation: string): PracticeProblem {
  const answer = frac(n, d);
  const key = n / d;
  const kept: FracWrong[] = [];
  for (const w of wrong) {
    if (!(w.d > 0) || w.n < 0) continue;
    const v = w.n / w.d;
    if (Math.abs(v - key) < 1e-9) continue;
    if (kept.some((k) => Math.abs(k.n / k.d - v) < 1e-9)) continue;
    kept.push(w);
    if (kept.length === 3) break;
  }
  const texts = kept.map((w) => frac(w.n, w.d));
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, texts),
    traps: trapsFor(answer, kept.map((w, i) => trap(texts[i], w.why, w.step))),
    explanation,
  };
}

/* ── Two dice ─────────────────────────────────────────────────────────── */

const DIE = [1, 2, 3, 4, 5, 6] as const;
/** Ordered pairs (first, second) of two dice. */
const PAIRS: [number, number][] = DIE.flatMap((a) => DIE.map((b) => [a, b] as [number, number]));
const waysToSum = (s: number) => PAIRS.filter(([a, b]) => a + b === s).length;
const pairList = (pairs: [number, number][]) => pairs.map(([a, b]) => `(${a}, ${b})`).join(", ");

/* ── Numbered cards and their events ──────────────────────────────────── */

type CardEvent = { text: string; has: (n: number) => boolean; kind: string };

function cardEvents(N: number): CardEvent[] {
  const evs: CardEvent[] = [
    { text: "an even number", has: (n) => n % 2 === 0, kind: "parity" },
    { text: "an odd number", has: (n) => n % 2 === 1, kind: "parity" },
  ];
  for (const m of [3, 4, 5, 6]) if (m * 2 <= N) evs.push({ text: `a multiple of ${m}`, has: (n) => n % m === 0, kind: "multiple" });
  const g = randInt(Math.floor(N / 2), N - 3);
  evs.push({ text: `a number greater than ${g}`, has: (n) => n > g, kind: "greater" });
  const l = randInt(3, Math.ceil(N / 2));
  evs.push({ text: `a number less than ${l}`, has: (n) => n < l, kind: "less" });
  return evs;
}

/** "6/36 = 1/6", or just "3/8" when it is already in lowest terms. */
const fracEq = (n: number, d: number) => (frac(n, d) === `${n}/${d}` ? `${n}/${d}` : `${n}/${d} = ${frac(n, d)}`);

const upTo = (N: number) => Array.from({ length: N }, (_, i) => i + 1);
const setText = (xs: number[]) => (xs.length ? `{${xs.join(", ")}}` : "no cards");

/* ── Two-way tables ───────────────────────── */

interface TableStory {
  who: string;
  /** The two values of the first attribute, as "they ___" phrases. */
  B: [string, string];
  /** The two values of the second attribute. */
  A: [string, string];
  /** Short table labels: the two rows (B values), the header and its two columns (A values). */
  rows: [string, string];
  head: string;
  cols: [string, string];
}

const TABLES: TableStory[] = [
  { who: "students", B: ["play a sport", "play no sport"], A: ["have a pet", "have no pet"], rows: ["Sport", "No sport"], head: "Pet?", cols: ["Yes", "No"] },
  { who: "students", B: ["ride the bus", "walk or bike"], A: ["eat breakfast", "skip breakfast"], rows: ["Bus", "Walk"], head: "Breakfast?", cols: ["Yes", "No"] },
  { who: "members", B: ["are in 9th grade", "are in 10th grade"], A: ["like video games", "like board games"], rows: ["9th", "10th"], head: "Likes", cols: ["Video", "Board"] },
  { who: "shoppers", B: ["bought a drink", "bought no drink"], A: ["bought a snack", "bought no snack"], rows: ["Drink", "No drink"], head: "Snack?", cols: ["Yes", "No"] },
  { who: "students", B: ["read for fun", "do not read"], A: ["play an instrument", "do not play one"], rows: ["Read", "No read"], head: "Plays?", cols: ["Yes", "No"] },
  { who: "campers", B: ["chose swimming", "chose hiking"], A: ["sleep in a cabin", "sleep in a tent"], rows: ["Swim", "Hike"], head: "Sleeps in", cols: ["Cabin", "Tent"] },
  { who: "students", B: ["have a job", "have no job"], A: ["drive to school", "do not drive"], rows: ["Job", "No job"], head: "Drives?", cols: ["Yes", "No"] },
];

/** Counts: g[b][a] = how many are in group (B value b, A value a). */
type Grid = [[number, number], [number, number]];

/** The survey and its two-way table, as a table the card draws. */
function tableText(t: TableStory, g: Grid): string {
  const N = g[0][0] + g[0][1] + g[1][0] + g[1][1];
  const table = promptTable([
    { label: t.head, cells: t.cols },
    { label: t.rows[0], cells: g[0] },
    { label: t.rows[1], cells: g[1] },
  ]);
  return `Made-up survey of ${N} ${t.who}: ${table}`;
}

/* ── Stories for the multiplication rule and the addition rule ────────── */

const CHAIN_STORIES = [
  { first: "of a team's games are home games", second: "of those home games are wins", ask: "a random game is a home game that the team wins" },
  { first: "of the songs on a playlist are pop songs", second: "of those pop songs are longer than 3 minutes", ask: "a random song is a pop song over 3 minutes long" },
  { first: "of the days in a town's spring are rainy", second: "of those rainy days are also windy", ask: "a random spring day is rainy and windy" },
  { first: "of museum visitors buy tickets online", second: "of those buyers visit the gift shop", ask: "a random visitor buys online and visits the shop" },
  { first: "of the students at a school join a club", second: "of those club members also play a sport", ask: "a random student is in a club and plays a sport" },
] as const;

const OR_STORIES = [
  { who: "student", x: "takes art", y: "takes music", both: "takes both" },
  { who: "student", x: "plays soccer", y: "plays basketball", both: "plays both" },
  { who: "family", x: "has a cat", y: "has a dog", both: "has both" },
  { who: "customer", x: "orders fries", y: "orders a shake", both: "orders both" },
  { who: "student", x: "walks to school", y: "brings a lunch", both: "does both" },
] as const;

/** Two events that do not affect each other: the setup, each event, and the two questions. */
const INDEP_STORIES = [
  { setup: "In a made-up game, Ana and Ben each spin a wheel.", a: "Ana wins", b: "Ben wins", and: "both win", or: "one or both win" },
  { setup: "Two buses run on different routes.", a: "Bus 1 is late", b: "Bus 2 is late", and: "both buses are late", or: "at least one bus is late" },
  { setup: "Kai and Rosa each shoot once.", a: "Kai makes his shot", b: "Rosa makes hers", and: "both make their shots", or: "one or both make a shot" },
  { setup: "Two pots each get one seed.", a: "Pot 1 sprouts", b: "pot 2 sprouts", and: "both sprout", or: "one or both sprout" },
] as const;
const COMPLEMENT_STORIES = [
  { yes: "Kai makes a free throw", no: "Kai misses a free throw" },
  { yes: "a light bulb from a box works", no: "a light bulb from the box does not work" },
  { yes: "the school bus is on time", no: "the school bus is not on time" },
  { yes: "Rosa wins a round of a card game", no: "Rosa does not win a round" },
  { yes: "a seed sprouts", no: "a seed does not sprout" },
] as const;

const COLORS = ["red", "blue", "green", "yellow", "purple", "white"] as const;

const choose = (a: number, b: number) => {
  let r = 1;
  for (let j = 1; j <= b; j++) r = (r * (a - b + j)) / j;
  return r;
};

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  /* ═══ Sample spaces and probability ═══ */
  "geo-probability-basics": (seeds) =>
    fillToCount("geo-probability-basics", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        // Two dice: a sum, at least a sum, or less than a sum.
        const v = randInt(0, 2);
        const S = v === 0 ? randInt(2, 12) : v === 1 ? randInt(8, 11) : randInt(4, 7);
        const fits = (s: number) => (v === 0 ? s === S : v === 1 ? s >= S : s < S);
        const hits = PAIRS.filter(([a, b]) => fits(a + b));
        const count = hits.length;
        const event = v === 0 ? `the sum is ${S}` : v === 1 ? `the sum is at least ${S}` : `the sum is less than ${S}`;
        const sums = upTo(12).filter((s) => s >= 2 && fits(s));
        const unordered = hits.filter(([a, b]) => a <= b).length;
        const steps = [
          "each die has 6 faces, so there are 6 × 6 = 36 equally likely outcomes",
          v === 0
            ? `the pairs with a sum of ${S}: ${pairList(hits)}, so ${count} outcome${count === 1 ? "" : "s"}`
            : `count the ways for each sum: ${sums.map((s) => `${s} has ${waysToSum(s)}`).join(", ")}, so ${count} outcomes in all`,
          `P = ${fracEq(count, 36)}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `Two fair six-sided dice are rolled. What is the probability that ${event}? Write it as a fraction.`,
          hint: "There are 36 equally likely ordered pairs (first die, second die). Count the pairs that fit, then divide by 36.",
          answer: count / 36,
          traps: trapsFor(count / 36, [
            trap(sums.length / 11, "The 11 possible sums are not equally likely: a sum of 7 happens 6 ways, a sum of 2 only 1 way. Count ordered pairs out of 36.", 0),
            trap(count / 12, "Two dice give 6 × 6 outcomes, not 6 + 6.", 0),
            trap(unordered / 21, "(2, 5) and (5, 2) are different outcomes. Count both orders, out of all 36 ordered pairs.", 1),
            v !== 0 ? trap(waysToSum(S) / 36, `"At least" and "less than" cover more than one sum. Add the ways for every sum that fits.`, 1) : null,
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 1) {
        // Coins: exactly k heads, or at least one head.
        const n = randInt(2, 4);
        const total = 2 ** n;
        const atLeastOne = randInt(0, 3) === 0;
        const k = atLeastOne ? 1 : randInt(1, n);
        const count = atLeastOne ? total - 1 : choose(n, k);
        const event = atLeastOne ? "at least one head" : `exactly ${k} head${k === 1 ? "" : "s"}`;
        const steps = atLeastOne
          ? [
              `each flip has 2 outcomes, so ${n} flips have 2^${n} = ${total} equally likely outcomes`,
              `the complement of "at least one head" is "all tails", which is only 1 outcome`,
              `${total} − 1 = ${count} outcomes have at least one head, so P = ${count}/${total}`,
            ]
          : [
              `each flip has 2 outcomes, so ${n} flips have 2^${n} = ${total} equally likely outcomes`,
              `count the strings of H and T with exactly ${k} H: there ${count === 1 ? "is" : "are"} ${count}`,
              `P = ${fracEq(count, total)}`,
            ];
        return {
          id: "",
          type: "numeric",
          prompt: `A fair coin is flipped ${n} times. What is the probability of getting ${event}? Write it as a fraction.`,
          hint: atLeastOne ? `There are 2^${n} equally likely outcomes. Only one of them has no heads at all.` : `There are 2^${n} equally likely strings of H and T. Count the ones with exactly ${k} H.`,
          answer: count / total,
          traps: trapsFor(count / total, [
            trap(1 / (n + 1), `The numbers of heads (0 to ${n}) are not equally likely. Count the ${total} strings of H and T instead.`, 0),
            atLeastOne
              ? trap(1 / total, "That is the chance of all tails, the complement. Subtract it from 1.", 2)
              : trap(1 / total, `There can be more than one order with ${k} heads, like HT and TH. Count every order.`, 1),
            atLeastOne ? trap(1 / 2, "Each flip is a new chance. With more flips, at least one head gets more likely.", 1) : trap(k / n, "That is the share of flips that are heads, not the probability of the whole outcome.", 1),
            trap(count / (2 * n), `${n} flips give 2 × 2 × ... = 2^${n} outcomes, not 2 × ${n}.`, 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // A spinner: the probability of a color, or of not landing on it.
        const n = pick([6, 8, 9, 10, 12]);
        const names = pickThree(COLORS);
        const a = randInt(1, n - 2);
        const b = randInt(1, n - a - 1);
        const counts = [a, b, n - a - b];
        const t = randInt(0, 2);
        const k = counts[t];
        const not = randInt(0, 2) !== 0;
        const num = not ? n - k : k;
        const steps = not
          ? [`all ${n} sections are equally likely`, `P(${names[t]}) = ${k}/${n}`, `P(not ${names[t]}) = 1 − ${k}/${n} = ${fracEq(n - k, n)}`]
          : [`all ${n} sections are equally likely`, `${k} of the ${n} sections ${k === 1 ? "is" : "are"} ${names[t]}, so P(${names[t]}) = ${k}/${n}`, frac(k, n) === `${k}/${n}` ? `${k}/${n} is already in lowest terms` : `in lowest terms: ${frac(k, n)}`];
        return fracCard(
          `A spinner has ${n} equal sections: ${counts[0]} ${names[0]}, ${counts[1]} ${names[1]}, and ${counts[2]} ${names[2]}. What is the probability that it ${not ? "does not land" : "lands"} on ${names[t]}? Write it as a fraction in lowest terms.`,
          not ? `Find the chance it lands on ${names[t]}, then subtract from 1. Or count the sections that are not ${names[t]}.` : `Count the ${names[t]} sections and divide by the total number of equal sections.`,
          num,
          n,
          [
            not ? { n: k, d: n, why: `That is the chance it does land on ${names[t]}. The question asks for the complement.`, step: 2 } : { n: n - k, d: n, why: `That is the chance it does not land on ${names[t]}.`, step: 1 },
            { n: not ? 2 : 1, d: 3, why: "The three colors are not equally likely, because they have different numbers of sections.", step: 0 },
            { n: num, d: n - num, why: "Divide by all the sections, not by the sections that do not count.", step: 1 },
            { n: num, d: n + 1, why: `The spinner has ${n} sections in all. Use that as the bottom of the fraction.`, step: 1 },
            { n: 1, d: n, why: `Count every section that fits, not just one.`, step: 1 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // Counting a sample space: coin flips and a spinner, or a menu.
        if (randInt(0, 2) === 0) {
          const s = randInt(3, 10);
          const n = randInt(2, 3);
          const total = 2 ** n * s;
          return {
            id: "",
            type: "numeric",
            prompt: `A coin is flipped ${n === 2 ? "twice" : "3 times"}, and then a spinner with ${s} equal sections is spun once. How many different results are possible in total (the sample space)?`,
            hint: "Each stage multiplies the number of outcomes: 2 for every flip, then the number of spinner sections.",
            answer: total,
            traps: trapsFor(total, [
              trap(2 * n + s, "Outcomes multiply, they do not add: every coin result can pair with every spinner result.", 1),
              trap(2 * s, `The coin is flipped ${n === 2 ? "twice" : "3 times"}, so the coin part alone has 2^${n} outcomes.`, 0),
              trap(n * s, `Each flip doubles the count. ${n} flips give 2^${n}, not ${n}.`, 0),
            ]),
            explanation: [`the coin flips give 2^${n} = ${2 ** n} outcomes`, `each of those pairs with any of the ${s} sections: ${2 ** n} × ${s} = ${total}`].join(" → "),
          };
        }
        const [p, q, r] = [randInt(3, 8), randInt(2, 6), randInt(2, 7)];
        const three = randInt(0, 1) === 0;
        const total = three ? p * q * r : p * q;
        const shop = pick([
          { place: "A food truck", items: ["tacos", "sides", "drinks"], one: "combo", many: "combos" },
          { place: "A sandwich shop", items: ["breads", "fillings", "sauces"], one: "sandwich", many: "sandwiches" },
          { place: "A phone case store", items: ["colors", "patterns", "sizes"], one: "case", many: "cases" },
          { place: "A pizza place", items: ["crusts", "toppings", "cheeses"], one: "pizza", many: "pizzas" },
        ]);
        const list = three ? `${p} ${shop.items[0]}, ${q} ${shop.items[1]}, and ${r} ${shop.items[2]}` : `${p} ${shop.items[0]} and ${q} ${shop.items[1]}`;
        return {
          id: "",
          type: "numeric",
          prompt: `${shop.place} offers ${list}. A ${shop.one} uses exactly one of each. How many different ${shop.many} are possible?`,
          hint: "Every choice from one list can go with every choice from the others, so multiply the counts.",
          answer: total,
          traps: trapsFor(total, [
            trap(three ? p + q + r : p + q, "Choices that go together multiply. Adding counts the options, not the combinations.", 0),
            three ? trap(p * q, `Every pair of the first two choices can still go with any of the ${r} ${shop.items[2]}.`, 1) : null,
            three ? trap(p * q + r, "Multiply all three counts, the last one too.", 1) : trap(p * q + 1, "Each cell of the grid is one choice. Count the cells.", 1),
          ]),
          explanation: three
            ? [`each of the ${p} ${shop.items[0]} goes with each of the ${q} ${shop.items[1]}: ${p} × ${q} = ${p * q}`, `each of those goes with each of the ${r} ${shop.items[2]}: ${p * q} × ${r} = ${total}`].join(" → ")
            : [`picture a grid: ${p} rows for the ${shop.items[0]}, ${q} columns for the ${shop.items[1]}`, `${p} × ${q} = ${total} cells, one for each ${shop.one}`].join(" → "),
        };
      }
      if (kind === 4) {
        // A bag of marbles, as a percent.
        const total = pick([20, 25, 50]);
        const a = randInt(2, total - 6);
        const b = randInt(2, total - a - 2);
        const counts = [a, b, total - a - b];
        const names = pickThree(COLORS);
        const t = randInt(0, 2);
        const k = counts[t];
        const not = randInt(0, 3) === 0;
        const want = not ? total - k : k;
        const answer = (want * 100) / total;
        return {
          id: "",
          type: "numeric",
          prompt: `A bag holds ${counts[0]} ${names[0]}, ${counts[1]} ${names[1]}, and ${counts[2]} ${names[2]} marbles. One marble is drawn at random. What is the probability that it is ${not ? "not " : ""}${names[t]}? Write it as a percent.`,
          hint: `Add the marbles to get the total. Then put ${not ? `the ones that are not ${names[t]}` : `the ${names[t]} ones`} over the total and write the fraction as a percent.`,
          answer,
          traps: trapsFor(answer, [
            trap(want, "That is a count of marbles. Divide by the total and write it out of 100.", 1),
            trap(100 - answer, not ? `That is the chance it is ${names[t]}. The question asks for not ${names[t]}.` : `That is the chance it is not ${names[t]}.`, 1),
            (100 * want) / (total - want) <= 100 ? trap(Math.round((100 * want) / (total - want)), "Divide by every marble in the bag, not just the other colors.", 1) : null,
          ]),
          explanation: [`total: ${counts[0]} + ${counts[1]} + ${counts[2]} = ${total} marbles`, `P = ${want}/${total}`, `${want}/${total} = ${fmtNum(want / total)} = ${fmtNum(answer)}%`].join(" → "),
        };
      }
      // The complement of an event given as a decimal.
      const p = randInt(5, 95);
      const st = pick(COMPLEMENT_STORIES);
      const answer = (100 - p) / 100;
      return {
        id: "",
        type: "numeric",
        prompt: `In a made-up model, the probability that ${st.yes} is ${dec(p)}. What is the probability that ${st.no}? Write it as a decimal.`,
        hint: "An event and its complement cover every outcome, so their probabilities add to 1.",
        answer,
        traps: trapsFor(answer, [
          trap(p / 100, "That is the chance of the event itself. The question asks for the opposite.", 1),
          trap(100 - p, "Probabilities are between 0 and 1. Subtract from 1, not from 100.", 1),
          trap(1 + p / 100, "Subtract the event's probability from 1, do not add it.", 1),
        ]),
        explanation: [`P(event) + P(not event) = 1`, `P(not event) = 1 − ${dec(p)}`, `= ${dec(100 - p)}`].join(" → "),
      };
    }),

  /* ═══ Conditional probability ═══ */
  "geo-conditional-probability": (seeds) =>
    fillToCount("geo-conditional-probability", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0 || kind === 1) {
        // From a two-way table written out as four groups.
        const t = pick(TABLES);
        const g: Grid = [
          [randInt(5, 45), randInt(5, 45)],
          [randInt(5, 45), randInt(5, 45)],
        ];
        const N = g[0][0] + g[0][1] + g[1][0] + g[1][1];
        // Given one value of one attribute, ask about one value of the other.
        const givenIsB = randInt(0, 1) === 0;
        const gv = randInt(0, 1);
        const tv = randInt(0, 1);
        const hit = givenIsB ? g[gv][tv] : g[tv][gv];
        const otherHit = givenIsB ? g[gv][1 - tv] : g[1 - tv][gv];
        const given = hit + otherHit;
        const targetTotal = givenIsB ? g[0][tv] + g[1][tv] : g[tv][0] + g[tv][1];
        const gPhrase = givenIsB ? t.B[gv] : t.A[gv];
        const tPhrase = givenIsB ? t.A[tv] : t.B[tv];
        const prompt = `${tableText(t, g)} Pick one at random. Given that they ${gPhrase}, what is the chance they ${tPhrase}?`;
        const steps = [
          `only the ${t.who} who ${gPhrase} count: ${hit} + ${otherHit} = ${given}`,
          `of those ${given}, ${hit} also ${tPhrase}`,
          `P = ${fracEq(hit, given)}`,
        ];
        const hint = `"Given that they ${gPhrase}" shrinks the group to just those ${t.who}. Their total is the bottom of the fraction.`;
        if (kind === 0) {
          return {
            id: "",
            type: "numeric",
            prompt: `${prompt} Give a fraction.`,
            hint,
            answer: hit / given,
            traps: trapsFor(hit / given, [
              trap(hit / N, `That divides by all ${N} ${t.who}. "Given that" means only the ones who ${gPhrase} count.`, 0),
              trap(hit / targetTotal, `That divides by all the ones who ${tPhrase}. The condition is that they ${gPhrase}, so divide by that group.`, 0),
              trap(targetTotal / N, "That is the chance for anyone in the survey. The condition changes the group you count from.", 0),
              trap(otherHit / given, `Of the ones who ${gPhrase}, count the ones who ${tPhrase}.`, 1),
            ]),
            explanation: steps.join(" → "),
          };
        }
        return fracCard(
          `${prompt} Give a fraction in lowest terms.`,
          hint,
          hit,
          given,
          [
            { n: hit, d: N, why: `That divides by everyone in the survey. "Given that" means only the ones who ${gPhrase} count.`, step: 0 },
            { n: hit, d: targetTotal, why: `That divides by all the ones who ${tPhrase}, which flips the condition around.`, step: 0 },
            { n: targetTotal, d: N, why: "That is the chance for anyone in the survey. The condition changes the group you count from.", step: 0 },
            { n: otherHit, d: given, why: `Of the ones who ${gPhrase}, count the ones who ${tPhrase}.`, step: 1 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 2) {
        // Two draws without putting the first back.
        const [c1, c2] = pickTwo(COLORS);
        const r = randInt(2, 8);
        const s = randInt(2, 9);
        const n = r + s;
        const item = pick(["tiles", "marbles", "cards", "chips"]);
        const v = randInt(0, 2);
        const first = v === 1 ? s : r;
        const second = v === 0 ? r - 1 : v === 1 ? s - 1 : s;
        const event = v === 0 ? `both are ${c1}` : v === 1 ? `both are ${c2}` : `the first is ${c1} and the second is ${c2}`;
        const firstColor = v === 1 ? c2 : c1;
        const secondColor = v === 2 ? c2 : firstColor;
        const answer = (first * second) / (n * (n - 1));
        const steps = [
          `P(first is ${firstColor}) = ${first}/${n}`,
          `one ${firstColor} is gone, so ${n - 1} are left and ${second} of them are ${secondColor}: P(second ${secondColor} | first ${firstColor}) = ${second}/${n - 1}`,
          `multiply: ${first}/${n} × ${second}/${n - 1} = ${fracEq(first * second, n * (n - 1))}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `A bag holds ${r} ${c1} and ${s} ${c2} ${item}. Two are drawn, one at a time, without putting the first back. What is the chance ${event}? Give a fraction.`,
          hint: "Multiply the chance of the first draw by the chance of the second draw given the first. After the first draw the bag has one fewer.",
          answer,
          traps: trapsFor(answer, [
            trap((first * (v === 2 ? s : first)) / (n * n), "That puts the first one back. Without replacement the bag has one fewer for the second draw.", 1),
            trap(first / n + second / (n - 1), "Both draws must happen, so the probabilities multiply. Adding them is for \"or\".", 2),
            v === 2
              ? trap((2 * first * second) / (n * (n - 1)), `The order is fixed: ${c1} first, then ${c2}. Do not count the other order.`, 2)
              : trap(second / (n - 1), "That is only the second draw. Multiply by the chance of the first draw too.", 2),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 3) {
        // The multiplication rule in a story with percents.
        const st = pick(CHAIN_STORIES);
        const p = pick([20, 25, 30, 40, 50, 60, 70, 75, 80, 90]);
        const q = pick([10, 20, 30, 40, 50, 60, 70, 80, 90]);
        const answer = (p * q) / 10000;
        return {
          id: "",
          type: "numeric",
          prompt: `In a made-up model, ${p}% ${st.first} and ${q}% ${st.second}. What is the chance ${st.ask}? Give a decimal.`,
          hint: "P(A and B) = P(A) · P(B | A). The second percent is already a \"given\" probability, because it is a percent of those.",
          answer,
          traps: trapsFor(answer, [
            trap(q / 100, "That is P(B | A), a share of only the first group. Multiply by the chance of the first group too.", 2),
            trap((p + q) / 100, "\"And\" with a given probability multiplies. Adding is not the rule here.", 2),
            trap(p / 100, "That is only the chance of the first event. Both must happen.", 2),
            trap(p * q, "Change each percent to a decimal before multiplying.", 0),
          ]),
          explanation: [`P(A) = ${p}% = ${dec(p)}`, `P(B | A) = ${q}% = ${dec(q)}`, `P(A and B) = ${dec(p)} × ${dec(q)} = ${dec4(p * q)}`].join(" → "),
        };
      }
      if (kind === 4) {
        // P(B | A) = P(A and B) / P(A), with the other probability given too.
        const pg = pick([20, 25, 40, 50, 60, 80]);
        const q = pick([10, 20, 30, 40, 50, 60, 70, 80, 90]);
        const joint = pg * q; // ten-thousandths
        // The other probability: at least P(A and B), and small enough that P(A or B) stays at most 1.
        const lo = Math.max(10, Math.ceil(joint / 100) + 1);
        const hi = Math.min(95, 100 - pg + Math.floor(joint / 100));
        let po = randInt(lo, hi);
        if (po === pg) po = po + 1 <= hi ? po + 1 : po - 1;
        const askAgivenB = randInt(0, 1) === 0;
        const pa = askAgivenB ? po : pg;
        const pb = askAgivenB ? pg : po;
        const answer = q / 100;
        const cond = askAgivenB ? "P(A | B)" : "P(B | A)";
        const giv = askAgivenB ? "B" : "A";
        const st = pick(OR_STORIES);
        const [ev, other] = askAgivenB ? [st.x, st.y] : [st.y, st.x];
        return {
          id: "",
          type: "numeric",
          prompt: `In a made-up town, a ${st.who} ${st.x} with probability ${dec(pa)}, ${st.y} with ${dec(pb)}, and ${st.both} with ${dec4(joint)}. Given that a ${st.who} ${other}, what is the chance ${st.who} ${ev}? Give a decimal.`,
          hint: `${cond} = P(A and B) ÷ P(${giv}). Divide by the probability of the event after the bar.`,
          answer,
          traps: trapsFor(answer, [
            trap(joint / (po * 100), `Divide by P(${giv}), the event after the bar, not the other one.`, 0),
            trap(joint / 10000, "That is P(A and B). The condition means dividing by the given event's probability.", 1),
            trap((joint * pg) / 1000000, "Divide by the given probability, do not multiply.", 1),
          ]),
          explanation: [`${cond} = P(A and B) ÷ P(${giv})`, `= ${dec4(joint)} ÷ ${dec(pg)}`, `= ${dec(q)}`].join(" → "),
        };
      }
      // Two dice, one red and one blue, with a condition.
      const v = randInt(0, 2);
      if (v === 0) {
        // Given the sum, the chance the red die shows k.
        const S = randInt(3, 11);
        const ways = PAIRS.filter(([a, b]) => a + b === S);
        const k = pick(ways)[0];
        const answer = 1 / ways.length;
        return {
          id: "",
          type: "numeric",
          prompt: `Two fair six-sided dice, one red and one blue, are rolled. Given that the sum is ${S}, what is the chance the red die shows ${k}? Give a fraction.`,
          hint: `Knowing the sum is ${S} leaves only the pairs that add to ${S}. Count them, then count the ones with red = ${k}.`,
          answer,
          traps: trapsFor(answer, [
            trap(1 / 6, `Without the condition the red die shows ${k} with chance 1/6. Knowing the sum changes which outcomes are left.`, 0),
            trap(1 / 36, "That divides by all 36 outcomes. Given the sum, only the pairs with that sum are left.", 0),
            trap(ways.length / 36, `That is P(sum is ${S}). The question asks about the red die once the sum is known.`, 1),
          ]),
          explanation: [`pairs (red, blue) with a sum of ${S}: ${pairList(ways)}, so ${ways.length} outcomes`, `exactly 1 of them has red = ${k}`, `P = 1/${ways.length}`].join(" → "),
        };
      }
      // Given the red die shows k, the chance the sum is at least / exactly S.
      const k = randInt(1, 6);
      const atLeast = v === 1;
      const S = atLeast ? randInt(k + 2, k + 6) : randInt(k + 1, k + 6);
      const fits = DIE.filter((b) => (atLeast ? k + b >= S : k + b === S));
      const all = PAIRS.filter(([a, b]) => (atLeast ? a + b >= S : a + b === S)).length;
      const answer = fits.length / 6;
      return {
        id: "",
        type: "numeric",
        prompt: `Two fair six-sided dice, one red and one blue, are rolled. Given that the red die shows ${k}, what is the chance the sum is ${atLeast ? "at least " : ""}${S}? Give a fraction.`,
        hint: `With red fixed at ${k}, only the blue die is left to chance: 6 equally likely outcomes. Which blue numbers work?`,
        answer,
        traps: trapsFor(answer, [
          trap(all / 36, `That is the chance before you know the red die. Given red = ${k}, only 6 outcomes are left.`, 0),
          trap(fits.length / 36, "Given the red die, there are only 6 outcomes left, not 36.", 0),
          atLeast ? trap(1 / 6, `"At least ${S}" includes every blue number that reaches ${S} or more.`, 1) : trap(1 / 11, "The sums are not equally likely, and the red die is already known. Count blue numbers out of 6.", 0),
        ]),
        explanation: [
          `given red = ${k}, the outcomes are (${k}, 1) to (${k}, 6): 6 equally likely`,
          atLeast ? `blue must be at least ${S - k}: ${fits.join(", ")}, so ${fits.length} outcome${fits.length === 1 ? "" : "s"}` : `blue must be ${S - k}, so 1 outcome`,
          `P = ${fracEq(fits.length, 6)}`,
        ].join(" → "),
      };
    }),

  /* ═══ Independence and the addition rule ═══ */
  "geo-independence-addition": (seeds) =>
    fillToCount("geo-independence-addition", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        // The addition rule in a story.
        const st = pick(OR_STORIES);
        const c = randInt(1, 6) * 5;
        const a = c + randInt(1, 8) * 5;
        const b = c + randInt(1, Math.min(8, (95 - a) / 5)) * 5;
        const answer = (a + b - c) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `In a made-up town, a ${st.who} ${st.x} with probability ${dec(a)}, ${st.y} with ${dec(b)}, and ${st.both} with ${dec(c)}. What is the chance a ${st.who} ${st.x} or ${st.y}, or both? Give a decimal.`,
          hint: "P(A or B) = P(A) + P(B) − P(A and B). The ones who do both were counted twice.",
          answer,
          traps: trapsFor(answer, [
            trap((a + b) / 100, "The overlap was counted in both P(A) and P(B). Subtract it once.", 1),
            trap((a + b - 2 * c) / 100, "Subtract the overlap only once. Those who do both still count for \"or\".", 1),
            trap(c / 100, "That is \"and\". \"Or\" means at least one of the two.", 0),
          ]),
          explanation: [`P(A or B) = P(A) + P(B) − P(A and B)`, `= ${dec(a)} + ${dec(b)} − ${dec(c)}`, `= ${dec(a + b - c)}`].join(" → "),
        };
      }
      if (kind === 1 || kind === 2) {
        // Numbered cards: "or" by counting, or a mutually exclusive check.
        const N = pick([10, 12, 15, 16, 18, 20, 24, 30]);
        const cards = upTo(N);
        const wantOverlap = kind === 1 || randInt(0, 1) === 0;
        let A: CardEvent, B: CardEvent;
        let tries = 0;
        const ok = (A: CardEvent, B: CardEvent) => {
          const overlap = cards.some((x) => A.has(x) && B.has(x));
          if (!cards.some((x) => A.has(x) && !B.has(x)) || !cards.some((x) => B.has(x) && !A.has(x))) return false;
          if (overlap !== wantOverlap) return false;
          if (kind === 1 && A.kind === B.kind) return false;
          return true;
        };
        do {
          [A, B] = pickTwo(cardEvents(N));
          tries++;
        } while (tries < 200 && !ok(A, B));
        const inA = cards.filter(A.has);
        const inB = cards.filter(B.has);
        const both = cards.filter((x) => A.has(x) && B.has(x));
        const either = cards.filter((x) => A.has(x) || B.has(x));
        const stem = `Cards numbered 1 to ${N} are shuffled and one is drawn.`;
        if (kind === 1) {
          const answer = either.length / N;
          return {
            id: "",
            type: "numeric",
            prompt: `${stem} What is the chance the card shows ${A.text} or ${B.text}? Give a fraction.`,
            hint: "P(A or B) = P(A) + P(B) − P(A and B). Find the cards that fit both, so they are not counted twice.",
            answer,
            traps: trapsFor(answer, [
              trap((inA.length + inB.length) / N, "Some cards fit both events and were counted twice. Subtract them once.", 3),
              trap(both.length / N, "That is \"and\": cards that fit both. \"Or\" means cards that fit at least one.", 3),
              trap(either.length / (inA.length + inB.length), `Divide by all ${N} cards, the whole sample space.`, 3),
            ]),
            explanation: [
              `A: ${setText(inA)}, ${inA.length} cards`,
              `B: ${setText(inB)}, ${inB.length} cards`,
              `both: ${setText(both)}, ${both.length} card${both.length === 1 ? "" : "s"}`,
              `P(A or B) = ${inA.length}/${N} + ${inB.length}/${N} − ${both.length}/${N} = ${fracEq(either.length, N)}`,
            ].join(" → "),
          };
        }
        // Mutually exclusive?
        const onlyA = inA.filter((x) => !B.has(x));
        const onlyB = inB.filter((x) => !A.has(x));
        const YES = "Yes. No card fits both events.";
        const noCard = (x: number) => `No. Card ${x} fits both events.`;
        const answer = both.length ? noCard(pick(both)) : YES;
        const cands = [
          both.length
            ? { value: YES, why: "Check the two lists again: some card is in A and in B at the same time.", step: 2 }
            : { value: noCard(onlyA[onlyA.length - 1]), why: `That card is ${A.text}, but it is not ${B.text}.`, step: 1 },
          { value: noCard(pick(onlyA)), why: `That card is ${A.text}, but it is not ${B.text}.`, step: 1 },
          { value: noCard(pick(onlyB)), why: `That card is ${B.text}, but it is not ${A.text}.`, step: 0 },
          { value: noCard(onlyB[0]), why: `That card is ${B.text}, but it is not ${A.text}.`, step: 0 },
        ].filter((w, j, arr) => w.value !== answer && arr.findIndex((o) => o.value === w.value) === j);
        const outside = cards.find((x) => !A.has(x) && !B.has(x));
        if (cands.length < 3 && outside !== undefined) cands.push({ value: noCard(outside), why: "That card fits neither event.", step: 2 });
        const wrong = cands.slice(0, 3);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${stem} Event A: the card shows ${A.text}. Event B: the card shows ${B.text}. Are A and B mutually exclusive (no card fits both)?`,
          hint: "Mutually exclusive means the events cannot happen together. List the cards in A and in B, and look for a card in both lists.",
          answer,
          choices: mcChoices(answer, wrong.map((w) => w.value)),
          traps: trapsFor(answer, wrong.map((w) => trap(w.value, w.why, w.step))),
          explanation: [
            `A: ${setText(inA)}`,
            `B: ${setText(inB)}`,
            both.length ? `both lists share ${setText(both)}` : "the lists share no card",
            both.length ? "A and B can happen together, so they are not mutually exclusive" : "A and B cannot happen together, so they are mutually exclusive",
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // Independence from a two-way table.
        const t = pick(TABLES);
        const independent = randInt(0, 1) === 0;
        const [num, den] = pick([
          [1, 2],
          [1, 3],
          [2, 3],
          [1, 4],
          [3, 4],
          [2, 5],
          [3, 5],
        ] as const);
        const nB = den * randInt(3, 10);
        const nNotB = den * randInt(3, 10);
        const fair = (nB * num) / den;
        let x = fair; // B and A
        const y = (nNotB * num) / den; // not B and A
        if (!independent) {
          x = fair + randInt(1, 3) * (randInt(0, 1) === 0 ? 1 : -1);
          if (x < 1 || x > nB - 1) x = fair + 1 <= nB - 1 ? fair + 1 : fair - 1;
        }
        const g: Grid = [
          [x, nB - x],
          [y, nNotB - y],
        ];
        const N = nB + nNotB;
        const nA = x + y;
        const condTxt = frac(x, nB);
        const margTxt = frac(nA, N);
        const isInd = x * N === nA * nB;
        const say = (yes: boolean, c: string, m: string) => `${yes ? "Yes" : "No"}. P(A | B) = ${c} and P(A) = ${m}.`;
        const answer = say(isInd, condTxt, margTxt);
        const joint = frac(x, N);
        const rev = frac(x, nA);
        const cands = [
          { value: say(!isInd, condTxt, margTxt), why: isInd ? "The two probabilities match, and that is exactly what independent means." : "The two probabilities differ, so knowing B changes the chance of A.", step: 2 },
          { value: say(joint === margTxt, joint, margTxt), why: "P(A | B) divides by the B group only, not by everyone in the survey.", step: 1 },
          { value: say(rev === margTxt, rev, margTxt), why: "P(A | B) divides by the B group. Dividing by the A group gives P(B | A).", step: 1 },
          { value: say(joint !== margTxt, joint, margTxt), why: "P(A | B) divides by the B group only, not by everyone in the survey.", step: 1 },
          { value: say(isInd, condTxt, frac(nB, N)), why: "P(A) counts everyone in A, out of the whole survey.", step: 0 },
        ].filter((w, j, arr) => w.value !== answer && arr.findIndex((o) => o.value === w.value) === j);
        const wrong = cands.slice(0, 3);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${tableText(t, g)} Pick one at random. A: they ${t.A[0]}. B: they ${t.B[0]}. Are A and B independent (does B change A's chance)?`,
          hint: "A and B are independent when knowing B does not change the chance of A: compare P(A | B) with P(A).",
          answer,
          choices: mcChoices(answer, wrong.map((w) => w.value)),
          traps: trapsFor(answer, wrong.map((w) => trap(w.value, w.why, w.step))),
          explanation: [
            `P(A) = (${x} + ${y})/${N} = ${fracEq(nA, N)}`,
            `P(A | B) = ${x}/(${x} + ${nB - x}) = ${fracEq(x, nB)}`,
            isInd ? `${condTxt} = ${margTxt}, so knowing B does not change the chance of A: independent` : `${condTxt} ≠ ${margTxt}, so knowing B changes the chance of A: not independent`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // Independent events: P(A and B), or P(A or B).
        const a = randInt(1, 9) * 10;
        const b = randInt(1, 9) * 10;
        const and = a * b; // ten-thousandths
        const askOr = randInt(0, 1) === 0;
        const orTT = a * 100 + b * 100 - and;
        const answer = askOr ? orTT / 10000 : and / 10000;
        const st = pick(INDEP_STORIES);
        return {
          id: "",
          type: "numeric",
          prompt: `${st.setup} ${st.a} with chance ${dec(a)} and ${st.b} with ${dec(b)}, and they are independent (neither affects the other). What is the chance that ${askOr ? st.or : st.and}? Give a decimal.`,
          hint: askOr ? "First find P(A and B) = P(A) · P(B), since they are independent. Then use P(A or B) = P(A) + P(B) − P(A and B)." : "For independent events, P(A and B) = P(A) · P(B).",
          answer,
          traps: trapsFor(
            answer,
            askOr
              ? [
                  trap((a + b) / 100, "A and B can happen together, so subtract P(A and B) once.", 1),
                  trap(and / 10000, "That is P(A and B). \"Or\" means at least one happens.", 0),
                  trap((a * 100 + b * 100 - 2 * and) / 10000, "Subtract the overlap only once.", 1),
                ]
              : [
                  trap((a + b) / 100, "\"And\" for independent events multiplies. Adding is part of the rule for \"or\".", 0),
                  trap(orTT / 10000, "That is P(A or B). The question asks for both to happen.", 0),
                  trap(Math.min(a, b) / 100, "Both must happen, so multiply the two probabilities.", 0),
                ]
          ),
          explanation: (askOr
            ? [`independent, so P(A and B) = ${dec(a)} × ${dec(b)} = ${dec4(and)}`, `P(A or B) = ${dec(a)} + ${dec(b)} − ${dec4(and)}`, `= ${dec4(orTT)}`]
            : [`independent means P(A and B) = P(A) · P(B)`, `= ${dec(a)} × ${dec(b)}`, `= ${dec4(and)}`]
          ).join(" → "),
        };
      }
      // Find P(A and B) from P(A or B).
      const c = randInt(1, 6) * 5;
      const a = c + randInt(1, 8) * 5;
      const b = c + randInt(1, Math.min(8, (95 - a) / 5)) * 5;
      const o = a + b - c;
      const st5 = pick(OR_STORIES);
      return {
        id: "",
        type: "numeric",
        prompt: `In a made-up town, a ${st5.who} ${st5.x} with probability ${dec(a)} and ${st5.y} with ${dec(b)}. A ${st5.who} ${st5.x} or ${st5.y}, or both, with ${dec(o)}. What is the chance a ${st5.who} ${st5.both}? Give a decimal.`,
        hint: "Start from P(A or B) = P(A) + P(B) − P(A and B) and solve it for P(A and B).",
        answer: c / 100,
        traps: trapsFor(c / 100, [
          trap((a * b) / 10000, "Multiplying works only for independent events, and nothing says these are.", 0),
          trap((a + b) / 100, "P(A) + P(B) counts the overlap twice. Subtract P(A or B) from it.", 1),
          trap((a + b + o) / 100, "Solve for P(A and B): it is P(A) + P(B) − P(A or B).", 1),
          trap((o - a) / 100, "Use both P(A) and P(B): P(A and B) = P(A) + P(B) − P(A or B).", 2),
        ]),
        explanation: [`P(A or B) = P(A) + P(B) − P(A and B)`, `P(A and B) = P(A) + P(B) − P(A or B)`, `= ${dec(a)} + ${dec(b)} − ${dec(o)} = ${dec(c)}`].join(" → "),
      };
    }),
};
