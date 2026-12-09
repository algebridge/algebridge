import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, fmtNum, mcChoices, randInt, seededShuffle, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 7, Rational Numbers: negative numbers and absolute value,
   inequalities, the coordinate plane (all four quadrants), and common factors
   and multiples. Every card is text only. A negative number on its own keeps
   the hyphen ("-5"). */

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

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const list = (ns: number[]) => ns.map(fmtNum).join(", ");
const pickDistinct = (k: number, lo: number, hi: number): number[] => {
  const all: number[] = [];
  for (let v = lo; v <= hi; v++) all.push(v);
  return seededShuffle(all).slice(0, k);
};
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const pt = (x: number, y: number) => `(${fmtNum(x)}, ${fmtNum(y)})`;
const nz = (lo: number, hi: number) => (randInt(0, 1) === 0 ? -randInt(lo, hi) : randInt(lo, hi));

/* ══════════════════════════════════════════════════════════════════════
   1. Negative numbers and absolute value
   ══════════════════════════════════════════════════════════════════════ */

const TOWNS = ["Ridgeview", "Lakeside", "Pinecrest", "Stonebrook", "Oakhaven", "Fernwood", "Maplewood", "Brookdale"];

interface ExtCtx {
  intro: string;
  row: string;
  val: string;
  labels: readonly string[];
  noun: string;
  lowQ: string;
  highQ: string;
  farQ: string;
  nearQ: string;
  half: boolean;
}

const EXT_CTX: ExtCtx[] = [
  { intro: "Four towns reported their morning temperatures.", row: "Town", val: "Temperature (°F)", labels: TOWNS, noun: "temperatures", lowQ: "Which town was coldest?", highQ: "Which town was warmest?", farQ: "Which town's temperature is farthest from 0 °F?", nearQ: "Which town's temperature is closest to 0 °F?", half: true },
  { intro: "Four explorers recorded heights compared with sea level, where below is negative.", row: "Explorer", val: "Height (ft)", labels: PROBLEM_NAMES, noun: "heights", lowQ: "Which explorer is at the lowest height?", highQ: "Which explorer is at the highest height?", farQ: "Which explorer is farthest from sea level?", nearQ: "Which explorer is closest to sea level?", half: true },
  { intro: "Four friends checked their bank balances. A negative balance means the friend owes money.", row: "Friend", val: "Balance ($)", labels: PROBLEM_NAMES, noun: "balances", lowQ: "Who owes the most money?", highQ: "Who has the most money?", farQ: "Whose balance is farthest from $0?", nearQ: "Whose balance is closest to $0?", half: false },
];

/** Four distinct values: at least two negative, at least one positive. */
function fourValues(half: boolean, distinctAbs = false): number[] {
  for (let t = 0; t < 500; t++) {
    let v = pickDistinct(4, -15, 15);
    if (half) v = v.map((x) => (x !== 0 && randInt(1, 10) <= 3 ? (x > 0 ? x - 0.5 : x + 0.5) : x));
    if (new Set(v).size < 4) continue;
    const neg = v.filter((x) => x < 0).length;
    const pos = v.filter((x) => x > 0).length;
    if (neg < 2 || pos < 1) continue;
    if (distinctAbs && new Set(v.map(Math.abs)).size < 4) continue;
    return v;
  }
  return [-9, -4, 3, 6];
}

const pickLabels = (ctx: ExtCtx): string[] => seededShuffle([...ctx.labels]).slice(0, 4);

const extTable = (ctx: ExtCtx, labels: string[], vals: number[]) =>
  promptTable([
    { label: ctx.row, cells: labels },
    { label: ctx.val, cells: vals.map(fmtNum) },
  ]);

/** Which label holds the least or the greatest number. */
function extremeCard(): PracticeProblem {
  const ctx = pick(EXT_CTX);
  const labels = pickLabels(ctx);
  const vals = fourValues(ctx.half);
  const wantMin = randInt(0, 1) === 0;
  const ext = wantMin ? Math.min(...vals) : Math.max(...vals);
  const at = vals.indexOf(ext);
  const sorted = [...vals].sort((a, b) => a - b);
  const wrong: Wrong[] = vals
    .map((v, i) => ({ v, i }))
    .filter((o) => o.i !== at)
    .map(({ v, i }) => {
      let why: string;
      if (wantMin) {
        if (v > 0) why = "A positive number is to the right of 0, so it is greater than every negative number. Look for the number farthest to the left.";
        else if (v === 0) why = "0 is greater than every negative number. Look for the number farthest to the left on the number line.";
        else why = "This number is below 0, and another number is even farther below 0. The one farthest to the left is the least.";
      } else if (v < 0) why = "A negative number is below 0, so it is less than 0 and less than every positive number. Bigger digits do not make a negative number greater.";
      else why = "Another number is farther to the right on the number line, so it is greater than this one.";
      return { value: labels[i], why, step: 1 };
    });
  return mcCard(
    `${ctx.intro} ${extTable(ctx, labels, vals)} ${wantMin ? ctx.lowQ : ctx.highQ}`,
    "Picture a number line. Numbers farther to the left are less, and numbers farther to the right are greater.",
    labels[at],
    wrong,
    [`put the numbers in order from least to greatest: ${list(sorted)}`, `the ${wantMin ? "least" : "greatest"} number is ${fmtNum(ext)}`, `${fmtNum(ext)} belongs to ${labels[at]}, so the answer is ${labels[at]}`]
  );
}

/** Put four numbers in order. */
function orderCard(): PracticeProblem {
  const ctx = pick(EXT_CTX);
  const labels = pickLabels(ctx);
  const asc = randInt(0, 1) === 0;
  const vals = fourValues(ctx.half);
  const correct = [...vals].sort((a, b) => (asc ? a - b : b - a));
  const byAbs = [...vals].sort((a, b) => (asc ? Math.abs(a) - Math.abs(b) : Math.abs(b) - Math.abs(a)));
  // Negative numbers ordered as if they were positive: the bigger digits count as greater.
  const negs = vals.filter((v) => v < 0).sort((a, b) => (asc ? Math.abs(a) - Math.abs(b) : Math.abs(b) - Math.abs(a)));
  const nonneg = vals.filter((v) => v >= 0).sort((a, b) => (asc ? a - b : b - a));
  const flipNeg = asc ? [...negs, ...nonneg] : [...nonneg, ...negs];
  const swaps: number[][] = [0, 1, 2].map((i) => {
    const c = [...correct];
    [c[i], c[i + 1]] = [c[i + 1], c[i]];
    return c;
  });
  const dirWord = asc ? "least to greatest" : "greatest to least";
  const wrong: Wrong[] = [
    { value: list([...correct].reverse()), why: `That list goes the other way. The question wants the numbers from ${dirWord}.`, step: 1 },
    { value: list(byAbs), why: "That orders the numbers by how far they are from 0. Order on the number line also depends on the sign: negative numbers are to the left of 0.", step: 1 },
    { value: list(flipNeg), why: "For negative numbers, the one with the bigger digits is farther to the left, so it is the lesser number.", step: 1 },
    ...swaps.map((s) => ({ value: list(s), why: "Two numbers next to each other are swapped. Check each pair on the number line.", step: 1 })),
  ];
  return mcCard(
    `${ctx.intro} ${extTable(ctx, labels, vals)} Which list puts the ${ctx.noun} in order from ${dirWord}?`,
    "Picture a number line. Numbers farther to the left are less. Negative numbers are all to the left of 0.",
    list(correct),
    wrong,
    [asc ? "on a number line, the number farthest to the left is the least" : "on a number line, the number farthest to the right is the greatest", asc ? "start with the most negative number and move right" : "start with the greatest number and move left", `the order is ${list(correct)}`]
  );
}

/** Which comparison is true. */
function compareCard(): PracticeProblem {
  const intro = pick([
    "Mia compared pairs of morning temperatures in °F. Which comparison is true?",
    "Leo compared pairs of heights in feet, measured from sea level. Which comparison is true?",
    "Ana compared pairs of bank balances in dollars. Which comparison is true?",
  ]);
  const sym = pick([">", "<"] as const);
  type Pair = { hi: number; lo: number; kind: "nn" | "mixed" | "nz" };
  const make = (kind: Pair["kind"]): Pair => {
    if (kind === "nn") {
      const lo = -randInt(3, 20);
      return { lo, hi: lo + randInt(1, -lo - 1), kind };
    }
    if (kind === "mixed") return { lo: -randInt(1, 20), hi: randInt(1, 20), kind };
    return { lo: -randInt(1, 20), hi: 0, kind };
  };
  for (let t = 0; t < 100; t++) {
    const truePair = make(pick(["nn", "nn", "mixed", "nz"] as const));
    const falsePairs = [make(pick(["nn", "mixed"] as const)), make(pick(["nn", "mixed", "nz"] as const)), make(pick(["nn", "mixed"] as const))];
    const all = [truePair, ...falsePairs];
    if (new Set(all.map((p) => `${p.hi}|${p.lo}`)).size < 4) continue;
    const trueText = sym === ">" ? `${fmtNum(truePair.hi)} > ${fmtNum(truePair.lo)}` : `${fmtNum(truePair.lo)} < ${fmtNum(truePair.hi)}`;
    const wrong: Wrong[] = falsePairs.map((p) => ({
      value: sym === ">" ? `${fmtNum(p.lo)} > ${fmtNum(p.hi)}` : `${fmtNum(p.hi)} < ${fmtNum(p.lo)}`,
      why: p.kind === "nn" ? "Both numbers are negative. The one closer to 0 is greater, and the one with the bigger digits is less." : "Every negative number is less than 0 and less than every positive number, so this comparison is backwards.",
      step: 1,
    }));
    return mcCard(
      intro,
      "On a number line, a number farther to the right is greater. Check each statement by picturing the two numbers.",
      trueText,
      wrong,
      ["on a number line, a number farther to the right is greater", `${fmtNum(truePair.hi)} is to the right of ${fmtNum(truePair.lo)}, so ${trueText} is true`, "each other statement puts a lesser number where the greater one belongs"]
    );
  }
  return extremeCard();
}

/** A signed number from a situation. */
const SIGNED: { text: (n: number) => string; sign: -1 | 1; cue: string }[] = [
  { text: (n) => `The temperature at dawn was ${n} degrees below zero. Write the temperature as a number.`, sign: -1, cue: "below zero means less than 0" },
  { text: (n) => `The temperature at noon was ${n} degrees above zero. Write the temperature as a number.`, sign: 1, cue: "above zero means more than 0" },
  { text: (n) => `A diver is ${n} feet below sea level. Sea level is zero. Write the diver's elevation as a number.`, sign: -1, cue: "below sea level means less than 0" },
  { text: (n) => `A kite is ${n} feet above the ground, and the ground is zero. Write the kite's height as a number.`, sign: 1, cue: "above the ground means more than 0" },
  { text: (n) => `Dev owes his sister $${n}. Write his balance as a number. Money owed is negative.`, sign: -1, cue: "owing money is a balance below 0" },
  { text: (n) => `Rosa has $${n} in her savings account. Write her balance as a number.`, sign: 1, cue: "money you have is a balance above 0" },
  { text: (n) => `A football team lost ${n} yards on one play. Write the change in yards as a number. A loss is negative.`, sign: -1, cue: "a loss is a change below 0" },
  { text: (n) => `A football team gained ${n} yards on one play. Write the change in yards as a number.`, sign: 1, cue: "a gain is a change above 0" },
];

function signedCard(): PracticeProblem {
  const s = pick(SIGNED);
  const n = randInt(2, 40);
  const ans = s.sign * n;
  return numCard(
    s.text(n),
    s.sign < 0 ? "Below zero, owing and losing use negative numbers. Write the number with a minus sign." : "Above zero, having and gaining use positive numbers. Write the number without a minus sign.",
    ans,
    [s.sign < 0 ? trap(n, "The size is right, but the sign is missing. Below zero, owed or lost means a negative number.", 1) : trap(-n, "That adds a minus sign that does not belong. Above zero, having or gaining is positive.", 1)],
    [s.cue, `the size is ${n}`, `write it as ${fmtNum(ans)}`]
  );
}

/** Opposites. */
function oppositeCard(): PracticeProblem {
  const n = randInt(3, 30);
  const t = randInt(0, 5);
  if (t === 0) {
    return numCard(
      `Kai deposits $${n} into a bank account. What number shows the withdrawal that puts the balance back where it started?`,
      "Putting the balance back means undoing the change. Opposites are the same distance from 0 on opposite sides.",
      -n,
      [trap(n, "That repeats the deposit. A withdrawal takes money out, so it is a negative number.", 1)],
      [`a deposit of ${n} dollars is the change ${n}`, "undoing it takes the same amount out, so use the opposite", `the opposite of ${n} is ${-n}`]
    );
  }
  if (t === 1) {
    return numCard(
      `A balloon rises ${n} feet. What number shows the change in height that brings it back to where it started?`,
      "Coming back down means the opposite change. Opposites are the same distance from 0 on opposite sides.",
      -n,
      [trap(n, "That is the same rise again. Coming back down is a negative change.", 1)],
      [`rising ${n} feet is the change ${n}`, "coming back down is the opposite change", `the opposite of ${n} is ${-n}`]
    );
  }
  if (t === 2) {
    return numCard(
      `A diver sinks ${n} feet. What number shows the change in elevation that brings her back to where she started?`,
      "Coming back up means the opposite change. Opposites are the same distance from 0 on opposite sides.",
      n,
      [trap(-n, "That is the same sink again. Coming back up is a positive change.", 1)],
      [`sinking ${n} feet is the change ${-n}`, "swimming back up is the opposite change", `the opposite of ${-n} is ${n}`]
    );
  }
  if (t === 3) {
    return numCard(
      `On a number line, the opposite of a number is the same distance from 0 on the other side of 0. What is the opposite of -${n}?`,
      `-${n} is ${n} units to the left of 0. Go ${n} units to the right of 0 instead.`,
      n,
      [trap(-n, "That is the same number. The opposite sits on the other side of 0.", 1)],
      [`-${n} is ${n} units to the left of 0`, `the opposite is ${n} units to the right of 0`, `the opposite of -${n} is ${n}`]
    );
  }
  if (t === 4) {
    return numCard(
      `On a number line, the opposite of a number is the same distance from 0 on the other side of 0. What is the opposite of ${n}?`,
      `${n} is ${n} units to the right of 0. Go ${n} units to the left of 0 instead.`,
      -n,
      [trap(n, "That is the same number. The opposite sits on the other side of 0.", 1)],
      [`${n} is ${n} units to the right of 0`, `the opposite is ${n} units to the left of 0`, `the opposite of ${n} is ${-n}`]
    );
  }
  return numCard(
    `The temperature drops ${n} degrees overnight. What number shows the change that would bring the temperature back up to where it started?`,
    "Coming back up means the opposite change. Opposites are the same distance from 0 on opposite sides.",
    n,
    [trap(-n, "That is the same drop again. Warming back up is a positive change.", 1)],
    [`dropping ${n} degrees is the change ${-n}`, "warming back up is the opposite change", `the opposite of ${-n} is ${n}`]
  );
}

/** Absolute value as distance from 0. */
function absoluteCard(): PracticeProblem {
  const n = randInt(2, 45);
  const neg = randInt(1, 10) <= 7;
  const v = neg ? -n : n;
  const t = randInt(0, 4);
  let prompt: string;
  if (t === 0) prompt = `The temperature is ${v} °F. How many degrees is that from 0 °F?`;
  else if (t === 1) prompt = `${neg ? pick(["A diver", "A submarine", "A cave explorer"]) : pick(["A kite", "A hiker", "A bird"])}'s elevation is ${v} feet, where 0 feet is sea level. How many feet is that from sea level?`;
  else if (t === 2) prompt = `${pick(["Ana", "Ben", "Cy"])}'s account balance is ${neg ? "-" : ""}$${n}. How many dollars is that from a balance of $0?`;
  else if (t === 3) prompt = `What is the absolute value of ${v}? The absolute value is the distance from 0 on the number line.`;
  else prompt = `On a number line, a point is at ${v}. How many units is the point from 0?`;
  return numCard(
    prompt,
    "Distance is how far apart two points are, so it is never negative. Count the units from 0.",
    n,
    [trap(-n, "A distance is never negative. Count how far the number is from 0 and leave out the minus sign.", 1)],
    [`${fmtNum(v)} is ${n} units from 0 on the number line`, "a distance counts units and has no sign", `the distance is ${n}`]
  );
}

/** Farthest from, or closest to, zero. */
function farthestCard(): PracticeProblem {
  const ctx = pick(EXT_CTX);
  const far = randInt(0, 1) === 0;
  for (let t = 0; t < 200; t++) {
    const vals = fourValues(ctx.half, true);
    const abs = vals.map(Math.abs);
    const target = far ? Math.max(...abs) : Math.min(...abs);
    const at = abs.indexOf(target);
    const naive = far ? vals.indexOf(Math.max(...vals)) : vals.indexOf(Math.min(...vals));
    if (naive === at) continue;
    const labels = pickLabels(ctx);
    const wrong: Wrong[] = vals
      .map((v, i) => ({ v, i }))
      .filter((o) => o.i !== at)
      .map(({ i }) => ({
        value: labels[i],
        why:
          i === naive
            ? far
              ? "That is the greatest number. Absolute value is about distance from 0, not about being the greatest, and a number far below 0 can be farther away."
              : "That is the least number, and it can be far from 0. Closest to 0 means the smallest distance, not the least value."
            : far
              ? "Another number is even farther from 0 on the number line."
              : "Another number is even closer to 0 on the number line.",
        step: 1,
      }));
    return mcCard(
      `${ctx.intro} ${extTable(ctx, labels, vals)} ${far ? ctx.farQ : ctx.nearQ}`,
      "Ignore the signs and ask how far each number is from 0 on the number line. That is its absolute value.",
      labels[at],
      wrong,
      [`distances from 0: ${vals.map((v) => fmtNum(Math.abs(v))).join(", ")}`, `the ${far ? "largest" : "smallest"} distance is ${fmtNum(target)}`, `that belongs to ${labels[at]}, so the answer is ${labels[at]}`]
    );
  }
  return extremeCard();
}

/** How far did it rise or fall. */
function changeCard(): PracticeProblem {
  const ctx = pick([
    { first: (a: number, b: number) => `The temperature was ${a} °F at dawn and ${b} °F at noon.`, q: (up: boolean) => `How many degrees did it ${up ? "rise" : "fall"}?`, unit: "degrees", lowest: 1 },
    { first: (a: number, b: number) => `A diver went from an elevation of ${a} feet to an elevation of ${b} feet.`, q: (up: boolean) => `How many feet did the diver go ${up ? "up" : "down"}?`, unit: "feet", lowest: 2 },
  ]);
  const same = randInt(0, 1) === 0;
  let a: number;
  let b: number;
  if (same) {
    a = -randInt(2, 12);
    b = -randInt(2, 12);
    if (Math.abs(a - b) < 2) b = a - 3;
  } else {
    a = nz(2, 14);
    b = a < 0 ? randInt(ctx.lowest, 14) : -randInt(ctx.lowest, 14);
  }
  const up = b > a;
  const d = Math.abs(b - a);
  const steps = same
    ? [`both numbers are below 0: ${fmtNum(a)} is ${-a} units left of 0 and ${fmtNum(b)} is ${-b} units left of 0`, `they are on the same side of 0, so subtract the sizes: ${Math.max(-a, -b)} − ${Math.min(-a, -b)} = ${d}`, `the change is ${d} ${ctx.unit}`]
    : [`${fmtNum(a)} and ${fmtNum(b)} are on opposite sides of 0`, `the distance from ${fmtNum(a)} to 0 is ${Math.abs(a)}, and from 0 to ${fmtNum(b)} is ${Math.abs(b)}`, `${Math.abs(a)} + ${Math.abs(b)} = ${d}, so the change is ${d} ${ctx.unit}`];
  return numCard(
    `${ctx.first(a, b)} ${ctx.q(up)}`,
    "Picture the two numbers on a number line and count the distance between them.",
    d,
    [
      same ? trap(Math.abs(a) + Math.abs(b), "Adding the sizes counts the distance through 0. Both numbers are on the same side of 0, so subtract the sizes instead.", 1) : trap(Math.abs(Math.abs(b) - Math.abs(a)), "Subtracting the sizes only works when both numbers are on the same side of 0. This trip crosses 0, so add the two distances.", 1),
      trap(-d, "A distance is never negative. The words already tell the direction.", 2),
    ],
    steps
  );
}

/** Start, then go up or down. */
function moveCard(): PracticeProblem {
  const temp = randInt(0, 1) === 0;
  const start = nz(2, 14);
  const up = randInt(0, 1) === 0;
  const mag = start < 0 ? (up ? randInt(2, 20) : randInt(2, 12)) : up ? randInt(2, 12) : randInt(start + 1, start + 14);
  const end = up ? start + mag : start - mag;
  const prompt = temp
    ? `The temperature at dawn is ${start} °F. By noon it goes ${up ? "up" : "down"} ${mag} degrees. What is the temperature at noon, in °F?`
    : `A diver is at an elevation of ${start} feet. She goes ${up ? "up" : "down"} ${mag} feet. What is her new elevation, in feet?`;
  return numCard(
    prompt,
    "Start at the first number on a number line. Count units to the right to go up and to the left to go down.",
    end,
    [
      trap(up ? start - mag : start + mag, `That moves the wrong way. The words say ${up ? "up" : "down"}, so ${up ? "add" : "subtract"} ${mag}.`, 1),
      end < 0 && trap(-end, "The size is right, but the answer is below 0, so it needs a minus sign.", 2),
      start > 0 && !up && mag > start && trap(mag - start, "Going down does not stop at 0. The count keeps going below it, so the answer is negative.", 2),
    ],
    [`start at ${fmtNum(start)} on the number line`, `${up ? "up" : "down"} ${mag} means move ${up ? "right" : "left"} ${mag} units`, `${fmtNum(start)} ${up ? "+" : "−"} ${mag} = ${fmtNum(end)}`]
  );
}

/* ══════════════════════════════════════════════════════════════════════
   2. Inequalities
   ══════════════════════════════════════════════════════════════════════ */

type Op = ">" | "≥" | "<" | "≤";
const OPS: Op[] = ["≥", "≤", ">", "<"];
const STRICT: Record<Op, boolean> = { ">": true, "<": true, "≥": false, "≤": false };
const LOWER: Record<Op, boolean> = { ">": true, "≥": true, "<": false, "≤": false };

interface IneqCtx {
  v: string;
  def: string;
  lead: string;
  tails: Partial<Record<Op, (n: number) => string>>;
  /** Only contexts with all four tails: used by "which sentence says the same thing". */
  sign?: string;
  choiceLead?: string;
  ask: string;
  range: [number, number, number];
  count?: { thing: string; place: string };
}

const IC: IneqCtx[] = [
  { v: "h", def: "Let h be a rider's height in inches.", lead: "A ride sign says riders must be", tails: { ">": (n) => `taller than ${n} inches`, "≥": (n) => `at least ${n} inches tall`, "<": (n) => `shorter than ${n} inches`, "≤": (n) => `no taller than ${n} inches` }, sign: "A ride sign shows", choiceLead: "Riders must be", ask: "height, in inches,", range: [40, 60, 1] },
  { v: "a", def: "Let a be a member's age in years.", lead: "A youth club says members must be", tails: { ">": (n) => `older than ${n} years`, "≥": (n) => `at least ${n} years old`, "<": (n) => `younger than ${n} years`, "≤": (n) => `no older than ${n} years` }, sign: "A club flyer shows", choiceLead: "Members must be", ask: "age, in years,", range: [8, 15, 1] },
  { v: "c", def: "Let c be the cost of an order in dollars.", lead: "A coupon works only on orders that cost", tails: { ">": (n) => `more than $${n}`, "≥": (n) => `at least $${n}`, "<": (n) => `less than $${n}`, "≤": (n) => `at most $${n}` }, sign: "A coupon says", choiceLead: "Orders must cost", ask: "cost, in dollars,", range: [10, 50, 5] },
  { v: "w", def: "Let w be the bag's weight in pounds.", lead: "An airline says a carry-on bag must weigh", tails: { "<": (n) => `less than ${n} pounds`, "≤": (n) => `no more than ${n} pounds` }, ask: "weight, in pounds,", range: [10, 50, 5] },
  { v: "t", def: "Let t be the minutes a student reads.", lead: "Ms. Ortiz asks students to read", tails: { ">": (n) => `more than ${n} minutes`, "≥": (n) => `at least ${n} minutes` }, ask: "number of minutes", range: [15, 40, 5] },
  { v: "t", def: "Let t be the temperature in degrees Fahrenheit.", lead: "The outdoor pool opens when the temperature is", tails: { ">": (n) => `above ${n} degrees Fahrenheit`, "≥": (n) => `at least ${n} degrees Fahrenheit` }, ask: "temperature, in degrees Fahrenheit,", range: [70, 85, 1] },
  { v: "s", def: "Let s be the number of students who sign up.", lead: "A club can start a team when", tails: { ">": (n) => `more than ${n} students sign up`, "≥": (n) => `at least ${n} students sign up` }, ask: "number of students", range: [6, 15, 1] },
  { v: "s", def: "Let s be the number of students on the bus.", lead: "A school bus can carry", tails: { "<": (n) => `fewer than ${n} students`, "≤": (n) => `at most ${n} students` }, ask: "number of students", range: [20, 45, 1], count: { thing: "students", place: "bus" } },
  { v: "b", def: "Let b be the number of books on the shelf.", lead: "A shelf can hold", tails: { "<": (n) => `fewer than ${n} books`, "≤": (n) => `at most ${n} books` }, ask: "number of books", range: [8, 20, 1], count: { thing: "books", place: "shelf" } },
  { v: "p", def: "Let p be the number of people in the elevator.", lead: "An elevator can carry", tails: { "<": (n) => `fewer than ${n} people`, "≤": (n) => `no more than ${n} people` }, ask: "number of people", range: [7, 12, 1], count: { thing: "people", place: "elevator" } },
];

const opsOf = (c: IneqCtx) => Object.keys(c.tails) as Op[];
const nOf = (c: IneqCtx) => {
  const [lo, hi, step] = c.range;
  return lo + step * randInt(0, Math.floor((hi - lo) / step));
};
const sentence = (c: IneqCtx, op: Op, n: number) => `${c.lead} ${c.tails[op]!(n)}.`;
const meaning = (op: Op, n: number) => (op === ">" ? `${n} itself is not allowed, and bigger values are` : op === "≥" ? `${n} is allowed, and bigger values are too` : op === "<" ? `${n} itself is not allowed, and smaller values are` : `${n} is allowed, and smaller values are too`);

/** Write the inequality for a situation. */
function writeIneqCard(): PracticeProblem {
  const c = pick(IC);
  const op = pick(opsOf(c));
  const n = nOf(c);
  const wrong: Wrong[] = OPS.filter((o) => o !== op).map((o) => ({
    value: `${c.v} ${o} ${n}`,
    why: LOWER[o] === LOWER[op] ? `Ask whether exactly ${n} is allowed. If it is, use ≥ or ≤. If it is not, use > or <.` : "That sign points the other way. Check whether the rule allows values bigger than the number or smaller than it.",
    step: 1,
  }));
  return mcCard(
    `${sentence(c, op, n)} ${c.def} Which inequality shows the allowed values?`,
    "First decide if the rule wants bigger or smaller values. Then decide if exactly that number is allowed.",
    `${c.v} ${op} ${n}`,
    wrong,
    [`the rule says ${c.tails[op]!(n)}`, `that means ${meaning(op, n)}`, `so the inequality is ${c.v} ${op} ${n}`]
  );
}

/** Which value is allowed, or which is not allowed. */
function allowedCard(not: boolean): PracticeProblem {
  const c = pick(IC);
  const op = pick(opsOf(c));
  const n = nOf(c);
  const lower = LOWER[op];
  const strict = STRICT[op];
  const onGood = (k: number) => (lower ? n + k : n - k);
  const onBad = (k: number) => (lower ? n - k : n + k);
  const ks = seededShuffle([1, 2, 3, 4, 6]);
  let correct: number;
  const wrongs: { v: number; why: string }[] = [];
  const strictWhy = `The rule is strict: exactly ${n} is not allowed.`;
  const badWhy = lower ? "That is too small. The rule wants values on the bigger side." : "That is too big. The rule wants values on the smaller side.";
  const allowedWhy = "This value is allowed. The question asks for the one that is not allowed.";
  if (!not) {
    correct = !strict && randInt(1, 10) <= 4 ? n : onGood(ks[0]);
    if (strict) wrongs.push({ v: n, why: strictWhy });
    for (const k of ks.slice(1)) if (wrongs.length < 3) wrongs.push({ v: onBad(k), why: badWhy });
  } else {
    correct = strict && randInt(1, 10) <= 4 ? n : onBad(ks[0]);
    if (!strict && randInt(1, 10) <= 5) wrongs.push({ v: n, why: allowedWhy });
    for (const k of ks.slice(1)) if (wrongs.length < 3) wrongs.push({ v: onGood(k), why: allowedWhy });
  }
  const stepA = `the rule says ${c.tails[op]!(n)}, which means ${meaning(op, n)}`;
  const steps = not ? [stepA, `check each value: ${correct} does not fit the rule`, `${correct} is the value that is not allowed`] : [stepA, `check each value: ${correct} fits the rule`, `${correct} is the allowed value`];
  return mcCard(
    `${sentence(c, op, n)} Which ${c.ask} is ${not ? "NOT " : ""}allowed?`,
    "Decide if the rule wants bigger or smaller values, then check whether exactly the number in the rule is allowed.",
    String(correct),
    wrongs.map((w) => ({ value: String(w.v), why: w.why, step: 1 })),
    steps
  );
}

/** Read an inequality in words. */
function readIneqCard(): PracticeProblem {
  const c = pick(IC.filter((x) => x.sign));
  const op = pick(OPS);
  const n = nOf(c);
  const text = (o: Op) => `${c.choiceLead} ${c.tails[o]!(n)}.`;
  const wrong: Wrong[] = OPS.filter((o) => o !== op).map((o) => ({
    value: text(o),
    why: LOWER[o] === LOWER[op] ? `Check whether exactly ${n} fits the symbol. Does the symbol have a line under it?` : "That sentence points the other way. Check which way the symbol opens: it opens toward the bigger side.",
    step: 1,
  }));
  return mcCard(
    `${c.sign} ${c.v} ${op} ${n}. ${c.def} Which sentence says the same thing?`,
    "The wide side of the symbol opens toward the bigger number. A line under the symbol means the number itself fits.",
    text(op),
    wrong,
    [`${c.v} ${op} ${n} means ${c.v} is ${LOWER[op] ? "greater than" : "less than"}${STRICT[op] ? "" : " or equal to"} ${n}`, meaning(op, n), `the sentence is "${text(op)}"`]
  );
}

/** How many whole-number values fit. */
function countCard(): PracticeProblem {
  const c = pick(IC.filter((x) => x.count));
  const op = pick(opsOf(c));
  const n = randInt(4, 15);
  const top = STRICT[op] ? n - 1 : n;
  const ans = top + 1;
  return numCard(
    `${sentence(c, op, n)} How many different numbers of ${c.count!.thing} could be on the ${c.count!.place}? Count 0 as one of them.`,
    `The numbers of ${c.count!.thing} start at 0 and go up to the largest number allowed. Count every one, including 0.`,
    ans,
    [
      trap(top, "That leaves out 0. Zero is a possible number, so it counts.", 2),
      trap(STRICT[op] ? n + 1 : n + 2, STRICT[op] ? `Exactly ${n} is not allowed, so do not count it.` : "That counts one number too many. Count from 0 up to the largest allowed number.", 1),
    ],
    [`the rule says ${c.tails[op]!(n)}`, `the allowed numbers are 0 up to ${top}`, `0 through ${top} is ${ans} numbers`]
  );
}

/** Smallest or greatest allowed whole number. */
function edgeCard(): PracticeProblem {
  const c = pick(IC.filter((x) => !x.count));
  const op = pick(opsOf(c));
  const n = nOf(c);
  const lower = LOWER[op];
  const ans = op === ">" ? n + 1 : op === "<" ? n - 1 : n;
  return numCard(
    `${sentence(c, op, n)} Use whole numbers only. What is the ${lower ? "smallest" : "greatest"} ${c.ask} that is allowed?`,
    "Check if exactly the number in the rule is allowed. If it is not, take the next whole number on the allowed side.",
    ans,
    [
      STRICT[op] && trap(n, `The rule is strict, so exactly ${n} is not allowed. Move one whole number toward the allowed side.`, 1),
      trap(lower ? ans - 1 : ans + 1, "That is on the wrong side of the edge. Use a value the rule allows.", 1),
      STRICT[op] && trap(op === ">" ? n - 1 : n + 1, "That moves the wrong way. Strict means the edge itself is out, so step toward the allowed side.", 1),
    ],
    [`the rule says ${c.tails[op]!(n)}, which means ${meaning(op, n)}`, `the edge is ${n}${STRICT[op] ? ", and it is not allowed" : ", and it is allowed"}`, `the ${lower ? "smallest" : "greatest"} whole number allowed is ${ans}`]
  );
}

/* ══════════════════════════════════════════════════════════════════════
   3. The coordinate plane
   ══════════════════════════════════════════════════════════════════════ */

const QUAD: Record<string, string> = {
  I: "Quadrant I (right and up)",
  II: "Quadrant II (left and up)",
  III: "Quadrant III (left and down)",
  IV: "Quadrant IV (right and down)",
};
const quadOf = (x: number, y: number) => (x > 0 ? (y > 0 ? "I" : "IV") : y > 0 ? "II" : "III");
const THINGS = ["chest", "castle", "campsite", "tower", "lighthouse", "pond", "cave", "flag"];

function quadrantCard(): PracticeProblem {
  const x = nz(1, 9);
  const y = nz(1, 9);
  const thing = pick(THINGS);
  const q = quadOf(x, y);
  const swappedQ = quadOf(y, x);
  const wrong: Wrong[] = (["I", "II", "III", "IV"] as const)
    .filter((o) => o !== q)
    .map((o) => {
      const sx = o === "I" || o === "IV" ? 1 : -1;
      const sy = o === "I" || o === "II" ? 1 : -1;
      const xOk = Math.sign(x) === sx;
      const yOk = Math.sign(y) === sy;
      let why: string;
      if (o === swappedQ && Math.sign(x) !== Math.sign(y)) why = "That reads the numbers in the wrong order. The first number tells left or right, and the second tells up or down.";
      else if (!xOk && yOk) why = `The first number is ${x < 0 ? "negative, so the point is left of the center" : "positive, so the point is right of the center"}.`;
      else if (xOk && !yOk) why = `The second number is ${y < 0 ? "negative, so the point is below the center" : "positive, so the point is above the center"}.`;
      else why = "Both signs are wrong. Check left or right with the first number and up or down with the second.";
      return { value: QUAD[o], why, step: 1 };
    });
  return mcCard(
    `On a game map, the center is (0, 0). The first number of a pair tells steps right (+) or left (-). The second tells steps up (+) or down (-). A ${thing} is at ${pt(x, y)}. Which quadrant is it in?`,
    "Use the sign of the first number for left or right, then the sign of the second number for up or down.",
    QUAD[q],
    wrong,
    [`the first number ${fmtNum(x)} is ${x < 0 ? "negative: left" : "positive: right"}`, `the second number ${fmtNum(y)} is ${y < 0 ? "negative: down" : "positive: up"}`, `${x < 0 ? "left" : "right"} and ${y < 0 ? "down" : "up"} is ${QUAD[q]}`]
  );
}

const MOVERS = ["A robot", "A food cart", "A drone", "A bike courier"];

function moveMapCard(): PracticeProblem {
  const dxm = randInt(2, 9);
  let dym = randInt(2, 9);
  if (dym === dxm) dym = dxm === 9 ? 3 : dxm + 1;
  const left = randInt(0, 1) === 0;
  const down = randInt(0, 1) === 0;
  const dx = left ? -dxm : dxm;
  const dy = down ? -dym : dym;
  const wrong: Wrong[] = [
    { value: pt(dy, dx), why: "That swaps the numbers. The first number is left or right, and the second is up or down.", step: 1 },
    { value: pt(-dx, dy), why: `Check the ${left ? "left" : "right"} move. ${left ? "Left" : "Right"} is ${left ? "negative" : "positive"}.`, step: 1 },
    { value: pt(dx, -dy), why: `Check the ${down ? "down" : "up"} move. ${down ? "Down" : "Up"} is ${down ? "negative" : "positive"}.`, step: 1 },
    { value: pt(-dx, -dy), why: "Both signs are reversed. Left and down are negative, right and up are positive.", step: 1 },
  ];
  return mcCard(
    `On a map, the first number of a pair is right (+) or left (-), and the second is up (+) or down (-). ${pick(MOVERS)} starts at (0, 0) and goes ${dxm} blocks ${left ? "left" : "right"} and ${dym} blocks ${down ? "down" : "up"}. Where is it now?`,
    "Turn each move into a signed number: left and down are negative, right and up are positive. The left or right move goes first.",
    pt(dx, dy),
    wrong,
    [`${dxm} blocks ${left ? "left" : "right"} makes the first number ${fmtNum(dx)}`, `${dym} blocks ${down ? "down" : "up"} makes the second number ${fmtNum(dy)}`, `it is at ${pt(dx, dy)}`]
  );
}

const PAIRS: [string, string][] = [["library", "park"], ["school", "pool"], ["bakery", "bank"], ["gym", "shop"], ["museum", "zoo"], ["cafe", "farm stand"]];

function distanceCard(): PracticeProblem {
  const [a, b] = pick(PAIRS);
  const horizontal = randInt(0, 1) === 0;
  const common = nz(1, 8);
  for (let t = 0; t < 100; t++) {
    const p = nz(1, 9);
    const q = randInt(1, 10) <= 6 ? (p < 0 ? randInt(1, 9) : -randInt(1, 9)) : nz(1, 9);
    const d = Math.abs(p - q);
    if (d < 2) continue;
    const opposite = Math.sign(p) !== Math.sign(q);
    const p1 = horizontal ? pt(p, common) : pt(common, p);
    const p2 = horizontal ? pt(q, common) : pt(common, q);
    const steps = [
      `the points share the ${horizontal ? "second" : "first"} number ${fmtNum(common)}, so they are on one ${horizontal ? "horizontal" : "vertical"} line`,
      opposite ? `they are on opposite sides of 0: ${Math.abs(p)} + ${Math.abs(q)}` : `they are on the same side of 0, so subtract: ${Math.max(Math.abs(p), Math.abs(q))} − ${Math.min(Math.abs(p), Math.abs(q))}`,
      `the points are ${d} blocks apart`,
    ];
    return numCard(
      `On a city map, each unit is 1 block. The ${a} is at ${p1} and the ${b} is at ${p2}. How many blocks apart are they?`,
      "The points share one number, so they sit on a straight line. Find the distance between the numbers that are different.",
      d,
      [
        opposite ? trap(Math.abs(Math.abs(p) - Math.abs(q)), "That subtracts the sizes. The points are on opposite sides of 0, so add the two distances from 0.", 1) : trap(Math.abs(p) + Math.abs(q), "That adds the sizes. Both points are on the same side of 0, so subtract the sizes.", 1),
        trap(Math.abs(common), "That is the shared number. The distance uses the numbers that are different.", 0),
      ],
      steps
    );
  }
  return quadrantCard();
}

function reflectCard(): PracticeProblem {
  const x = nz(1, 9);
  let y = nz(1, 9);
  if (Math.abs(y) === Math.abs(x)) y = y > 0 ? y + 1 : y - 1;
  const overX = randInt(0, 1) === 0;
  const axis = overX ? "x-axis, the left-right line through (0, 0)" : "y-axis, the up-down line through (0, 0)";
  const ans = overX ? pt(x, -y) : pt(-x, y);
  const wrong: Wrong[] = [
    { value: overX ? pt(-x, y) : pt(x, -y), why: `That flips across the ${overX ? "y-axis" : "x-axis"}. Flip across the ${overX ? "x-axis" : "y-axis"} instead.`, step: 1 },
    { value: pt(-x, -y), why: "That flips both numbers. A mirror along one axis changes only one number's sign.", step: 1 },
    { value: pt(y, x), why: "That swaps the two numbers. A mirror does not change which number comes first.", step: 1 },
  ];
  return mcCard(
    `A game has a mirror along the ${axis}. A coin is at ${pt(x, y)}. The mirror shows the coin the same distance on the other side of the line. Where is the mirror image?`,
    overX ? "Across the x-axis the point goes to the other side up or down, so only the second number changes sign." : "Across the y-axis the point goes to the other side left or right, so only the first number changes sign.",
    ans,
    wrong,
    [`the mirror line is the ${overX ? "x-axis" : "y-axis"}`, `the image is the same distance away on the other side, so the ${overX ? "second" : "first"} number changes sign`, `the image is at ${ans}`]
  );
}

function axisDistanceCard(): PracticeProblem {
  const x = nz(1, 9);
  const y = nz(1, 9);
  const fromY = randInt(0, 1) === 0;
  const thing = pick(["cabin", "kiosk", "bench", "tent"]);
  const own = fromY ? x : y;
  const other = fromY ? y : x;
  const ans = Math.abs(own);
  return numCard(
    `On a map, the ${fromY ? "y-axis is the up-down" : "x-axis is the left-right"} line through (0, 0). A ${thing} is at ${pt(x, y)}. How many blocks is the ${thing} from the ${fromY ? "y-axis" : "x-axis"}?`,
    fromY ? "Distance from the up-down line is measured left or right, so it uses the first number." : "Distance from the left-right line is measured up or down, so it uses the second number.",
    ans,
    [trap(Math.abs(other), `That uses the other number. Distance from the ${fromY ? "y-axis" : "x-axis"} comes from the ${fromY ? "first" : "second"} number.`, 0), trap(own, "A distance is never negative. Leave out the minus sign.", 1)],
    [`the ${fromY ? "y-axis" : "x-axis"} is where the ${fromY ? "first" : "second"} number is 0`, `the ${fromY ? "first" : "second"} number is ${fmtNum(own)}, which is ${ans} units from 0`, `the ${thing} is ${ans} blocks away`]
  );
}

function fourthCornerCard(): PracticeProblem {
  for (let t = 0; t < 100; t++) {
    const xs = pickDistinct(2, -8, 8).sort((a, b) => a - b);
    const ys = pickDistinct(2, -8, 8).sort((a, b) => a - b);
    if (xs[1] - xs[0] < 3 || ys[1] - ys[0] < 2) continue;
    const corners: [number, number][] = [
      [xs[0], ys[0]],
      [xs[1], ys[0]],
      [xs[1], ys[1]],
      [xs[0], ys[1]],
    ];
    const missing = randInt(0, 3);
    const given = corners.filter((_, i) => i !== missing);
    const [mx, my] = corners[missing];
    if (mx === 0 || my === 0 || Math.abs(mx) === Math.abs(my)) continue;
    const ans = pt(mx, my);
    const wrong: Wrong[] = [
      { value: pt(mx, -my), why: "The second number has the wrong sign. It should match the second numbers of the corners on the same side.", step: 1 },
      { value: pt(-mx, my), why: "The first number has the wrong sign. It should match the first numbers of the corners on the same side.", step: 1 },
      { value: pt(my, mx), why: "That swaps the numbers. The first number is left or right, and the second is up or down.", step: 1 },
    ];
    return mcCard(
      `Three corners of a rectangular garden are at ${pt(given[0][0], given[0][1])}, ${pt(given[1][0], given[1][1])} and ${pt(given[2][0], given[2][1])}. What is the fourth corner?`,
      "In a rectangle, opposite sides line up. The missing corner shares a first number with one given corner and a second number with another.",
      ans,
      wrong,
      [`the first numbers are ${given.map(([a]) => fmtNum(a)).join(", ")}, and the one used only once is ${fmtNum(mx)}`, `the second numbers are ${given.map(([, b]) => fmtNum(b)).join(", ")}, and the one used only once is ${fmtNum(my)}`, `the fourth corner is ${ans}`]
    );
  }
  return quadrantCard();
}

const UNITS: [string, string][] = [["feet", "foot"], ["meters", "meter"], ["yards", "yard"]];

function perimeterCard(): PracticeProblem {
  for (let t = 0; t < 100; t++) {
    const xs = pickDistinct(2, -8, 8).sort((a, b) => a - b);
    const ys = pickDistinct(2, -8, 8).sort((a, b) => a - b);
    const w = xs[1] - xs[0];
    const h = ys[1] - ys[0];
    if (w < 3 || h < 2 || w === h) continue;
    const corners = [pt(xs[0], ys[1]), pt(xs[1], ys[1]), pt(xs[1], ys[0]), pt(xs[0], ys[0])];
    const [unit, one] = pick(UNITS);
    return numCard(
      `A rectangular garden on a map has corners at ${corners[0]}, ${corners[1]}, ${corners[2]} and ${corners[3]}. Each unit is 1 ${one}. What is the garden's perimeter, in ${unit}?`,
      "Find the length and the width from the corners that share a number, then add all four sides.",
      2 * (w + h),
      [trap(w + h, "That is only two sides. A rectangle has four sides, so double it.", 2), trap(w * h, "That multiplies the sides, which gives the area. Perimeter is the distance around.", 2)],
      [`length: from ${fmtNum(xs[0])} to ${fmtNum(xs[1])} is ${w} units, and width: from ${fmtNum(ys[0])} to ${fmtNum(ys[1])} is ${h} units`, `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}`, `the perimeter is ${2 * (w + h)} ${unit}`]
    );
  }
  return quadrantCard();
}

function wordsQuadrantCard(): PracticeProblem {
  const a = randInt(1, 9);
  let b = randInt(1, 9);
  if (a === b) b = a === 9 ? 2 : a + 1;
  const right = randInt(0, 1) === 0;
  const above = randInt(0, 1) === 0;
  const sx = right ? 1 : -1;
  const sy = above ? 1 : -1;
  const ans = pt(sx * a, sy * b);
  const wrong: Wrong[] = [
    { value: pt(-sx * a, sy * b), why: `A point ${right ? "right" : "left"} of the y-axis has a ${sx > 0 ? "positive" : "negative"} first number. This one has the other sign.`, step: 1 },
    { value: pt(sx * a, -sy * b), why: `A point ${above ? "above" : "below"} the x-axis has a ${sy > 0 ? "positive" : "negative"} second number. This one has the other sign.`, step: 1 },
    { value: pt(-sx * a, -sy * b), why: "Both signs are reversed. This point is on the opposite side in both directions.", step: 1 },
  ];
  return mcCard(
    `The x-axis is the left-right line through (0, 0). The y-axis is the up-down line. Which point is ${right ? "right" : "left"} of the y-axis and ${above ? "above" : "below"} the x-axis?`,
    "Right is a positive first number and left is negative. Above is a positive second number and below is negative.",
    ans,
    wrong,
    [`${right ? "right" : "left"} of the y-axis means the first number is ${right ? "positive" : "negative"}`, `${above ? "above" : "below"} the x-axis means the second number is ${above ? "positive" : "negative"}`, `the point is ${ans}`]
  );
}

function onAxisCard(): PracticeProblem {
  const onY = randInt(0, 1) === 0;
  const k = nz(2, 9);
  const j = nz(2, 9);
  const ans = onY ? pt(0, k) : pt(k, 0);
  const notOn = `Neither number is 0, so this point is not on an axis. A point on the ${onY ? "y-axis" : "x-axis"} has a ${onY ? "first" : "second"} number of 0.`;
  const wrong: Wrong[] = [
    { value: onY ? pt(k, 0) : pt(0, k), why: `That is on the ${onY ? "x-axis" : "y-axis"}. A point on the ${onY ? "y-axis" : "x-axis"} has a ${onY ? "first" : "second"} number of 0.`, step: 1 },
    { value: pt(j, k), why: notOn, step: 1 },
    { value: pt(-j, k), why: notOn, step: 1 },
  ];
  return mcCard(
    `On a map, the ${onY ? "y-axis is the up-down" : "x-axis is the left-right"} line through (0, 0). Which place is on the ${onY ? "y-axis" : "x-axis"}?`,
    onY ? "The y-axis is where you have gone no steps left or right, so the first number is 0." : "The x-axis is where you have gone no steps up or down, so the second number is 0.",
    ans,
    wrong,
    [`on the ${onY ? "y-axis" : "x-axis"}, the ${onY ? "first" : "second"} number is 0`, `look for a pair with 0 ${onY ? "first" : "second"}`, `the place is ${ans}`]
  );
}

/* ══════════════════════════════════════════════════════════════════════
   4. Common factors and multiples
   ══════════════════════════════════════════════════════════════════════ */

const GROUPS = [
  { who: "Zoe", a: "red beads", b: "blue beads", group: "bracelets", one: "bracelet" },
  { who: "A coach", a: "soccer balls", b: "cones", group: "stations", one: "station" },
  { who: "Omar", a: "cookies", b: "brownies", group: "snack plates", one: "plate" },
  { who: "A teacher", a: "pencils", b: "erasers", group: "supply kits", one: "kit" },
  { who: "A florist", a: "roses", b: "tulips", group: "bouquets", one: "bouquet" },
  { who: "Maya", a: "stickers", b: "bookmarks", group: "gift bags", one: "bag" },
];

function commonFactors(a: number, b: number): number[] {
  const out: number[] = [];
  for (let f = 1; f <= Math.min(a, b); f++) if (a % f === 0 && b % f === 0) out.push(f);
  return out;
}

/** a = g*m, b = g*n with m and n coprime and at least 2, so neither number divides the other. */
function gcfPair(gLo: number, gHi: number, max = 96): { a: number; b: number; g: number } {
  for (let t = 0; t < 300; t++) {
    const g = randInt(gLo, gHi);
    const m = randInt(2, 8);
    const n = randInt(2, 9);
    if (m === n || gcd(m, n) !== 1) continue;
    const [lo, hi] = m < n ? [m, n] : [n, m];
    if (g * hi > max) continue;
    return { a: g * lo, b: g * hi, g };
  }
  return { a: 24, b: 36, g: 12 };
}

function groupsCard(askEach: boolean): PracticeProblem {
  const c = pick(GROUPS);
  const { a, b, g } = gcfPair(3, 12, 72);
  const intro = `${c.who} has ${a} ${c.a} and ${b} ${c.b}. Every ${c.one} gets the same number of ${c.a} and of ${c.b}, with none left over.`;
  if (!askEach) {
    const smaller = commonFactors(a, b).filter((f) => f < g && f > 1);
    return numCard(
      `${intro} What is the greatest number of ${c.group} that can be made?`,
      `The number of ${c.group} must divide both ${a} and ${b} evenly. Find the greatest number that does.`,
      g,
      [
        smaller.length > 0 && trap(smaller[smaller.length - 1], "That number works, but it is not the greatest. Look for a larger number that divides both.", 1),
        trap(lcm(a, b), "That is the least common multiple. You need the greatest number that divides into both, not a number that both divide into.", 1),
        trap(Math.abs(a - b), "The difference is not a common factor. Test whether the number divides both counts evenly.", 1),
        trap(1, "One group would work, but more identical groups also work. Look for the greatest.", 1),
      ],
      [`the factors of ${a} that also divide ${b} are ${commonFactors(a, b).join(", ")}`, `the greatest common factor is ${g}`, `the most ${c.group} that can be made is ${g}`]
    );
  }
  const askA = randInt(0, 1) === 0;
  const per = (askA ? a : b) / g;
  const item = askA ? c.a : c.b;
  return numCard(
    `${intro} Make as many ${c.group} as possible. How many ${item} are in each ${c.one}?`,
    `First find the greatest number of ${c.group}: the greatest common factor of ${a} and ${b}. Then share the ${item} equally among them.`,
    per,
    [
      trap(g, `That is the number of ${c.group}, not how many are in each one. Divide the ${item} by it.`, 1),
      trap(askA ? a : b, `That is all of the ${item}. Share them equally among the ${c.group}.`, 1),
      trap((askA ? b : a) / g, `That is for the other kind of item. The question asks about the ${item}.`, 2),
    ],
    [`the greatest common factor of ${a} and ${b} is ${g}, so there are ${g} ${c.group}`, `share the ${item} equally: ${askA ? a : b} ÷ ${g} = ${per}`, `each ${c.one} has ${per} ${item}`]
  );
}

const SCHEDULES: { make: (a: number, b: number) => string; unit: string }[] = [
  { make: (a, b) => `Bus A leaves the station every ${a} minutes. Bus B leaves every ${b} minutes. They just left together. In how many minutes will they next leave together?`, unit: "minutes" },
  { make: (a, b) => `The art club meets every ${a} days and the chess club meets every ${b} days. Both met today. In how many days will both clubs meet on the same day again?`, unit: "days" },
  { make: (a, b) => `Two lighthouse lights flash every ${a} seconds and every ${b} seconds. They just flashed together. In how many seconds will they next flash together?`, unit: "seconds" },
  { make: (a, b) => `A front sprinkler runs every ${a} days and a back sprinkler runs every ${b} days. Both ran today. In how many days will they both run on the same day again?`, unit: "days" },
  { make: (a, b) => `One runner finishes a lap every ${a} minutes and another finishes a lap every ${b} minutes. They start together at the line. In how many minutes will they next cross it together?`, unit: "minutes" },
];

function lcmPair(): { a: number; b: number; g: number } {
  for (let t = 0; t < 300; t++) {
    const g = randInt(1, 4);
    const m = randInt(2, 7);
    const n = randInt(2, 8);
    if (m === n || gcd(m, n) !== 1) continue;
    if (g * m * n > 100) continue;
    const [lo, hi] = m < n ? [m, n] : [n, m];
    return { a: g * lo, b: g * hi, g };
  }
  return { a: 6, b: 8, g: 2 };
}

function scheduleCard(): PracticeProblem {
  const { a, b, g } = lcmPair();
  const l = lcm(a, b);
  const s = pick(SCHEDULES);
  return numCard(
    s.make(a, b),
    "They happen together at a number that is a multiple of both times. Find the least such number.",
    l,
    [
      a * b !== l && trap(a * b, "That is a common multiple, but not the first one. Look for a smaller number that both times divide into.", 1),
      g > 1 && trap(g, "That is a common factor. You need a number that both times divide into evenly, which is a multiple.", 1),
      trap(a + b, "Adding the times does not find when they match. Look for the first multiple that both share.", 1),
      trap(b, `The longer time alone does not work, because ${a} does not divide evenly into it. Check the multiples.`, 1),
    ],
    [`multiples of ${a} and multiples of ${b} are the numbers in both times tables`, `${a} × ${l / a} = ${l} and ${b} × ${l / b} = ${l}, and no smaller number is in both`, `they happen together after ${l} ${s.unit}`]
  );
}

const PACKS = [
  { a: "hot dogs", b: "buns" },
  { a: "pencils", b: "erasers" },
  { a: "juice boxes", b: "straws" },
  { a: "paper cups", b: "lids" },
  { a: "notebooks", b: "pens" },
];

function packsCard(): PracticeProblem {
  const c = pick(PACKS);
  const { a, b } = lcmPair();
  const l = lcm(a, b);
  return numCard(
    `${cap(c.a)} come in packs of ${a} and ${c.b} come in packs of ${b}. A school wants exactly the same number of each. What is the fewest ${c.a} it can buy?`,
    `Count ${c.a} by packs and ${c.b} by packs. Find the first total that both can make.`,
    l,
    [
      a * b !== l && trap(a * b, "That total works, but it is not the fewest. Look for a smaller number that both pack sizes can make.", 1),
      trap(l / a, "That is the number of packs, not the number of items. Multiply by the pack size.", 2),
      trap(gcd(a, b), "That is a common factor. Both pack sizes must multiply up to the same total.", 1),
      trap(a + b, "Adding the pack sizes does not make equal totals. Find a total that both pack sizes can make.", 1),
    ],
    [`${c.a} come in totals of ${a}, ${2 * a}, ${3 * a}, and so on; ${c.b} come in totals of ${b}, ${2 * b}, ${3 * b}, and so on`, `the least total that is on both lists is ${l}`, `the fewest ${c.a} to buy is ${l}`]
  );
}

function commonFactorCard(): PracticeProblem {
  for (let t = 0; t < 200; t++) {
    const { a, b } = gcfPair(2, 6, 72);
    const common = commonFactors(a, b).filter((f) => f > 1);
    if (!common.length) continue;
    const onlyA = Array.from({ length: a }, (_, i) => i + 1).filter((f) => f > 1 && a % f === 0 && b % f !== 0);
    const onlyB = Array.from({ length: b }, (_, i) => i + 1).filter((f) => f > 1 && b % f === 0 && a % f !== 0);
    if (!onlyA.length || !onlyB.length) continue;
    const f = pick(common);
    const fa = pick(onlyA);
    const fb = pick(onlyB);
    const wrong: Wrong[] = [
      { value: String(fa), why: `${fa} divides ${a} but not ${b}. A common factor must divide both numbers evenly.`, step: 1 },
      { value: String(fb), why: `${fb} divides ${b} but not ${a}. A common factor must divide both numbers evenly.`, step: 1 },
      { value: String(lcm(a, b)), why: "That is a multiple of both numbers, which is a different idea. A factor divides into the number.", step: 1 },
    ];
    return mcCard(
      `Which number is a common factor of ${a} and ${b}? A common factor divides evenly into both numbers.`,
      `A common factor divides into ${a} with no remainder and into ${b} with no remainder. Test each choice on both.`,
      String(f),
      wrong,
      [`test each choice on ${a}`, `then test it on ${b}`, `${f} divides evenly into both ${a} and ${b}, so it is the answer`]
    );
  }
  return scheduleCard();
}

function commonMultipleCard(): PracticeProblem {
  for (let t = 0; t < 200; t++) {
    const { a, b } = lcmPair();
    const l = lcm(a, b);
    const correct = l * randInt(1, 3);
    if (correct > 150) continue;
    const onlyA = Array.from({ length: 12 }, (_, i) => a * (i + 2)).filter((v) => v % b !== 0 && v <= 120);
    const onlyB = Array.from({ length: 12 }, (_, i) => b * (i + 2)).filter((v) => v % a !== 0 && v <= 120);
    if (!onlyA.length || !onlyB.length) continue;
    const fa = pick(onlyA);
    const fb = pick(onlyB);
    const wrong: Wrong[] = [
      { value: String(fa), why: `${fa} is a multiple of ${a}, but ${b} does not divide into it. A common multiple must be a multiple of both.`, step: 1 },
      { value: String(fb), why: `${fb} is a multiple of ${b}, but ${a} does not divide into it. A common multiple must be a multiple of both.`, step: 1 },
      { value: String(gcd(a, b)), why: "That is a common factor, which divides into both numbers. A common multiple is a number that both numbers divide into.", step: 1 },
    ];
    return mcCard(
      `Which number is a common multiple of ${a} and ${b}? A common multiple is a multiple of both numbers.`,
      `A common multiple is in the ${a} times table and in the ${b} times table. Check each choice against both.`,
      String(correct),
      wrong,
      [`check which choices are multiples of ${a}`, `check which of those are also multiples of ${b}`, `${correct} is a multiple of both, so it is the answer`]
    );
  }
  return scheduleCard();
}

const TEAMS = [
  { who: "A coach", a: "girls", b: "boys", group: "teams", one: "team", unit: "players" },
  { who: "A band director", a: "flute players", b: "drum players", group: "groups", one: "group", unit: "students" },
  { who: "A camp leader", a: "fifth graders", b: "sixth graders", group: "cabins", one: "cabin", unit: "campers" },
];

function distributiveCard(): PracticeProblem {
  for (let t = 0; t < 200; t++) {
    const { a, b, g } = gcfPair(4, 12, 80);
    if ([5, 7, 11].includes(g)) continue;
    const c = pick(TEAMS);
    const proper = commonFactors(a, b).filter((f) => f > 1 && f < g);
    const expr = (k: number, p: number, q: number) => `${k}(${p} + ${q})`;
    const wrong: Wrong[] = [
      ...proper.slice(-2).reverse().map((k) => ({ value: expr(k, a / k, b / k), why: `This equals the total, but ${k} is not the greatest common factor. The most ${c.group} means the greatest factor.`, step: 1 })),
      { value: expr(g, a / g, b), why: "The second number was not divided by the factor. Both numbers inside the parentheses are divided.", step: 2 },
      { value: expr(g, a, b / g), why: "The first number was not divided by the factor. Both numbers inside the parentheses are divided.", step: 2 },
    ];
    return mcCard(
      `${c.who} splits ${a} ${c.a} and ${b} ${c.b} into the most ${c.group} possible, with the same numbers of each in every one. Which expression shows all the ${c.unit} as (number of ${c.group}) × (${c.unit} in one)?`,
      `The most ${c.group} is the greatest common factor. Inside the parentheses put how many of each kind are in one.`,
      expr(g, a / g, b / g),
      wrong,
      [`the greatest common factor of ${a} and ${b} is ${g}, so there are ${g} ${c.group}`, `each one has ${a / g} ${c.a} and ${b / g} ${c.b}`, `${a} + ${b} = ${expr(g, a / g, b / g)}`]
    );
  }
  return groupsCard(false);
}

function perTeamCard(): PracticeProblem {
  const { a, b, g } = gcfPair(3, 12, 80);
  const c = pick(TEAMS);
  const per = (a + b) / g;
  return numCard(
    `${c.who} splits ${a} ${c.a} and ${b} ${c.b} into the most ${c.group} possible, with the same numbers of each in every one. How many ${c.unit} are in each ${c.one}?`,
    `The most ${c.group} is the greatest common factor of ${a} and ${b}. Find how many of each kind go in one, then add them.`,
    per,
    [
      trap(g, `That is the number of ${c.group}. The question asks how many ${c.unit} are in each one.`, 2),
      trap(a + b, `That is all the ${c.unit}. Share them among the ${c.group}.`, 2),
      trap(a / g, `That is only the ${c.a} in one. Add the ${c.b} too.`, 2),
    ],
    [`the greatest common factor of ${a} and ${b} is ${g}, so there are ${g} ${c.group}`, `each one has ${a / g} ${c.a} and ${b / g} ${c.b}`, `${a / g} + ${b / g} = ${per} ${c.unit} in each`]
  );
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-negatives-absolute-value": (seeds) =>
    fillToCount("p6-negatives-absolute-value", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 9) {
        case 0: return signedCard();
        case 1: return extremeCard();
        case 2: return absoluteCard();
        case 3: return orderCard();
        case 4: return oppositeCard();
        case 5: return compareCard();
        case 6: return farthestCard();
        case 7: return changeCard();
        default: return moveCard();
      }
    }),

  "p6-inequalities": (seeds) =>
    fillToCount("p6-inequalities", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 7) {
        case 0: return writeIneqCard();
        case 1: return allowedCard(false);
        case 2: return readIneqCard();
        case 3: return edgeCard();
        case 4: return allowedCard(true);
        case 5: return countCard();
        default: return writeIneqCard();
      }
    }),

  "p6-coordinate-plane": (seeds) =>
    fillToCount("p6-coordinate-plane", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 9) {
        case 0: return quadrantCard();
        case 1: return moveMapCard();
        case 2: return distanceCard();
        case 3: return reflectCard();
        case 4: return axisDistanceCard();
        case 5: return fourthCornerCard();
        case 6: return perimeterCard();
        case 7: return wordsQuadrantCard();
        default: return onAxisCard();
      }
    }),

  "p6-factors-multiples": (seeds) =>
    fillToCount("p6-factors-multiples", seeds, PROBLEMS_PER_SKILL, (i) => {
      switch (i % 8) {
        case 0: return groupsCard(false);
        case 1: return scheduleCard();
        case 2: return groupsCard(true);
        case 3: return packsCard();
        case 4: return distributiveCard();
        case 5: return commonFactorCard();
        case 6: return perTeamCard();
        default: return commonMultipleCard();
      }
    }),
};
