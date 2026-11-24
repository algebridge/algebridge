import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, fillToCount, fmtNum, lin, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 8 Unit 6, Associations in Data. Every data set here is made up
   for practice, and every prompt says so: a student recorded, a made-up
   survey. Nothing is presented as a real statistic. */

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

/* ── Data helpers ─────────────────────────────────────────────────────── */

type Pt = { x: number; y: number };

const mean = (v: number[]) => v.reduce((s, t) => s + t, 0) / v.length;

function corr(pts: Pt[]): number {
  const mx = mean(pts.map((p) => p.x));
  const my = mean(pts.map((p) => p.y));
  let sxy = 0, sxx = 0, syy = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

/** Least-squares line through the points. */
function fitLine(pts: Pt[]): { m: number; b: number } {
  const mx = mean(pts.map((p) => p.x));
  const my = mean(pts.map((p) => p.y));
  let sxy = 0, sxx = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const m = sxy / sxx;
  return { m, b: my - m * mx };
}

/** How much of the spread a parabola explains beyond a straight line: near 0 for line-like data, large for curved data. */
function bend(pts: Pt[]): number {
  const my = mean(pts.map((p) => p.y));
  const sst = pts.reduce((s, p) => s + (p.y - my) ** 2, 0);
  const l = fitLine(pts);
  const ssl = pts.reduce((s, p) => s + (p.y - l.m * p.x - l.b) ** 2, 0);
  // Normal equations for y = a + bx + cx².
  const S = (k: number) => pts.reduce((s, p) => s + p.x ** k, 0);
  const T = (k: number) => pts.reduce((s, p) => s + p.y * p.x ** k, 0);
  const A = [
    [S(0), S(1), S(2), T(0)],
    [S(1), S(2), S(3), T(1)],
    [S(2), S(3), S(4), T(2)],
  ];
  for (let c = 0; c < 3; c++) {
    for (let r = c + 1; r < 3; r++) {
      const f = A[r][c] / A[c][c];
      for (let k = c; k < 4; k++) A[r][k] -= f * A[c][k];
    }
  }
  const z = [0, 0, 0];
  for (let r = 2; r >= 0; r--) {
    let s = A[r][3];
    for (let k = r + 1; k < 3; k++) s -= A[r][k] * z[k];
    z[r] = s / A[r][r];
  }
  const ssq = pts.reduce((s, p) => s + (p.y - z[0] - z[1] * p.x - z[2] * p.x * p.x) ** 2, 0);
  return sst ? (ssl - ssq) / sst : 0;
}

/** k distinct whole numbers from lo..hi, smallest first. */
function distinct(k: number, lo: number, hi: number): number[] {
  const all: number[] = [];
  for (let v = lo; v <= hi; v++) all.push(v);
  for (let i = all.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, k).sort((a, b) => a - b);
}

const ptText = (p: Pt) => `(${fmtNum(p.x)}, ${fmtNum(p.y)})`;
const listText = (pts: Pt[]) => pts.map(ptText).join(", ");

/* ── Scatter contexts (all made up) ─────────────────────────────────────
   Base data has x from 1 to 10 and y from about 1 to 50; each context
   maps it to its own units with a stretch and a shift, which keeps the
   shape of the cloud. */

interface ScatterCtx {
  intro: string;
  xName: string;
  xUnit?: string;
  yName: string;
  yUnit?: string;
  X: (x: number) => number;
  Y: (y: number) => number;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const labelOf = (name: string, unit?: string) => (unit ? `${cap(name)} (${unit})` : cap(name));

/** The data as a table: the x row first, then the y row. */
const dataTable = (c: { xName: string; xUnit?: string; yName: string; yUnit?: string }, pts: Pt[]) =>
  promptTable([
    { label: labelOf(c.xName, c.xUnit), cells: pts.map((p) => fmtNum(p.x)) },
    { label: labelOf(c.yName, c.yUnit), cells: pts.map((p) => fmtNum(p.y)) },
  ]);

const POS: ScatterCtx[] = [
  { intro: "A student made up quiz data for 8 classmates.", xName: "hours studied", yName: "quiz score", X: (x) => x, Y: (y) => 40 + y },
  { intro: "A made-up lemonade stand's sales on 8 days.", xName: "temperature", xUnit: "°F", yName: "cups sold", X: (x) => 58 + 3 * x, Y: (y) => y },
  { intro: "A coach counted free throws (50 tries each) for 8 players.", xName: "practice time", xUnit: "min", yName: "free throws made", X: (x) => 10 * x, Y: (y) => y },
  { intro: "A student timed 8 made-up trips.", xName: "distance", xUnit: "miles", yName: "trip time", yUnit: "min", X: (x) => x, Y: (y) => 5 + y },
];

const NEG: ScatterCtx[] = [
  { intro: "A student made up the prices of 8 used bikes.", xName: "bike age", xUnit: "years", yName: "price", yUnit: "$", X: (x) => x, Y: (y) => 5 * y },
  { intro: "A teacher made up data for 8 students.", xName: "days absent", yName: "final grade", X: (x) => x, Y: (y) => 40 + y },
  { intro: "A made-up café's sales on 8 days.", xName: "temperature", xUnit: "°F", yName: "hot drinks sold", X: (x) => 30 + 5 * x, Y: (y) => y },
  { intro: "A student tested 8 made-up phone batteries.", xName: "hours of use", yName: "charge left", yUnit: "%", X: (x) => x, Y: (y) => 2 * y },
];

const NONE: (ScatterCtx & { lo: number; hi: number })[] = [
  { intro: "A made-up class survey of 8 students.", xName: "shoe size", yName: "quiz score", X: (x) => 3 + x, Y: (y) => y, lo: 55, hi: 98 },
  { intro: "A student made up data for 8 friends.", xName: "birth day of the month", yName: "height", yUnit: "in", X: (x) => 3 * x, Y: (y) => y, lo: 56, hi: 70 },
  { intro: "A made-up survey of 8 students' first names and 100 meter times.", xName: "number of letters", yName: "running time", yUnit: "s", X: (x) => 2 + x, Y: (y) => y, lo: 13, hi: 21 },
];

/** A linear cloud in base units: 8 distinct x from 1..hiX, y = c ± m·x with noise, y from 1 to 49. */
function linearBase(dir: "pos" | "neg", noise: number, hiX = 10, consecutive = false): Pt[] {
  const xs = consecutive ? [1, 2, 3, 4, 5, 6, 7, 8] : distinct(8, 1, hiX);
  const m = randInt(2, 4);
  const c = dir === "pos" ? randInt(3, 5) : 46 - randInt(0, 2);
  return xs.map((x) => ({ x, y: Math.max(1, (dir === "pos" ? c + m * x : c - m * x) + randInt(-noise, noise)) }));
}

const mapPts = (ctx: ScatterCtx, pts: Pt[]) => pts.map((p) => ({ x: ctx.X(p.x), y: ctx.Y(p.y) }));

/** First three and last three y-values, for the explanation. */
function ends(pts: Pt[]): { left: number[]; right: number[]; L: number; R: number } {
  const left = pts.slice(0, 3).map((p) => p.y);
  const right = pts.slice(-3).map((p) => p.y);
  return { left, right, L: Math.round(mean(left)), R: Math.round(mean(right)) };
}

/** A direction card (positive, negative, none), in one of two wordings. */
function directionCard(words: boolean): PracticeProblem {
  const dir = pick(["pos", "neg", "none"] as const);
  let ctx: ScatterCtx = POS[0];
  let pts: Pt[] = [];
  for (let tries = 0; tries < 200; tries++) {
    if (dir === "none") {
      const n = pick(NONE);
      ctx = n;
      pts = distinct(8, 1, 10).map((x) => ({ x: n.X(x), y: randInt(n.lo, n.hi) }));
      const e = ends(pts);
      if (Math.abs(corr(pts)) <= 0.15 && Math.abs(e.L - e.R) <= 0.12 * (n.hi - n.lo)) break;
    } else {
      ctx = pick(dir === "pos" ? POS : NEG);
      pts = mapPts(ctx, linearBase(dir, 3));
      if (dir === "pos" ? corr(pts) >= 0.85 : corr(pts) <= -0.85) break;
    }
  }
  const e = ends(pts);
  const steps = [
    `the points are listed from the smallest x, ${fmtNum(pts[0].x)}, to the largest, ${fmtNum(pts[7].x)}`,
    `the 3 smallest x-values have y-values ${e.left.join(", ")} (about ${e.L} on average); the 3 largest have ${e.right.join(", ")} (about ${e.R})`,
    dir === "pos"
      ? `y tends to go up as x goes up, so the association is positive`
      : dir === "neg"
        ? `y tends to go down as x goes up, so the association is negative`
        : `y jumps up and down with no trend as x goes up, so there is no association`,
  ];
  if (!words) {
    const UP = `Higher ${ctx.xName} goes with higher ${ctx.yName} (positive association)`;
    const DOWN = `Higher ${ctx.xName} goes with lower ${ctx.yName} (negative association)`;
    const FLAT = `No clear link between ${ctx.xName} and ${ctx.yName} (no association)`;
    const answer = dir === "pos" ? UP : dir === "neg" ? DOWN : FLAT;
    return mcCard(
      `${ctx.intro} ${dataTable(ctx, pts)} What kind of association does the data show?`,
      "Read the points from the smallest x to the largest. Does y tend to go up, go down, or show no trend?",
      answer,
      [
        { value: UP, why: "Positive means y tends to go up as x goes up. Compare the y-values at the small-x end with those at the large-x end.", step: 1 },
        { value: DOWN, why: "Negative means y tends to go down as x goes up. Compare the y-values at the small-x end with those at the large-x end.", step: 1 },
        { value: FLAT, why: "No association means y shows no trend as x grows. Check whether the y-values at the two ends are clearly different.", step: 2 },
      ],
      steps.join(" → ")
    );
  }
  const answer = dir === "pos" ? "It tends to go up." : dir === "neg" ? "It tends to go down." : "It shows no clear trend.";
  return mcCard(
    `${ctx.intro} ${dataTable(ctx, pts)} As the ${ctx.xName} goes up, what happens to the ${ctx.yName}?`,
    `Compare the ${ctx.yName} for the few smallest x-values with the ${ctx.yName} for the few largest.`,
    answer,
    [
      { value: "It tends to go up.", why: "Going up would mean the y-values near the large-x end are clearly bigger. Compare the two ends again.", step: 1 },
      { value: "It tends to go down.", why: "Going down would mean the y-values near the large-x end are clearly smaller. Compare the two ends again.", step: 1 },
      { value: "It shows no clear trend.", why: "No trend would mean the two ends have about the same y-values. Compare their averages.", step: 2 },
    ],
    steps.join(" → ")
  );
}

/* Curved data: each one made up, with x = 1 to 8. */
const CURVES: { intro: (k: number) => string; xName: string; xUnit?: string; yName: string; yUnit?: string; ys: (k: number) => number[]; ks: number[]; shape: string }[] = [
  {
    intro: () => "A made-up club page counted its followers each week.",
    xName: "week",
    yName: "followers",
    ys: (k) => [1, 2, 3, 4, 5, 6, 7, 8].map((x) => k * 2 ** x),
    ks: [2, 3, 5],
    shape: "the jumps keep getting bigger, so the points bend upward",
  },
  {
    intro: () => "A student recorded a made-up model rocket's height each second.",
    xName: "seconds after launch",
    yName: "height",
    yUnit: "ft",
    ys: (k) => [1, 2, 3, 4, 5, 6, 7, 8].map((x) => k * x * (9 - x)),
    ks: [2, 3, 4, 5],
    shape: "y goes up and then comes back down, so the points form a curve",
  },
  {
    intro: (k) => `A made-up group splits a $${k} bill, each share rounded to the nearest dollar.`,
    xName: "friends",
    yName: "each one paid",
    yUnit: "$",
    ys: (k) => [1, 2, 3, 4, 5, 6, 7, 8].map((x) => Math.round(k / x)),
    ks: [96, 120, 144, 180],
    shape: "y drops fast at first and then levels off, so the points bend",
  },
];

const FORM = ["The points sit near a line going up (positive linear association)", "The points sit near a line going down (negative linear association)", "The points follow a curve (nonlinear association)", "The points show no pattern (no association)"] as const;

function formCard(): PracticeProblem {
  const curved = randInt(0, 1) === 0;
  let intro: string;
  let nm: ScatterCtx | (typeof CURVES)[number] = POS[0];
  let pts: Pt[] = [];
  let shape: string;
  let answer: string;
  if (curved) {
    const c = pick(CURVES);
    const k = pick(c.ks);
    intro = c.intro(k);
    nm = c;
    pts = c.ys(k).map((y, i) => ({ x: i + 1, y }));
    shape = c.shape;
    answer = FORM[2];
  } else {
    const dir = randInt(0, 1) === 0 ? "pos" : "neg";
    let ctx = pick(dir === "pos" ? POS : NEG);
    for (let tries = 0; tries < 200; tries++) {
      ctx = pick(dir === "pos" ? POS : NEG);
      pts = mapPts(ctx, linearBase(dir, 1, 8, true));
      if (bend(pts) <= 0.02 && Math.abs(corr(pts)) >= 0.95) break;
    }
    intro = ctx.intro;
    nm = ctx;
    shape = `the jumps stay about the same size, so the points lie close to a straight line going ${dir === "pos" ? "up" : "down"}`;
    answer = dir === "pos" ? FORM[0] : FORM[1];
  }
  const jumps = pts.slice(1).map((p, i) => p.y - pts[i].y);
  const dx = pts[1].x - pts[0].x;
  const steps = [
    `each time x goes up by ${fmtNum(dx)}, y changes by ${jumps.map((j) => (j > 0 ? `+${fmtNum(j)}` : fmtNum(j))).join(", ")}`,
    shape,
    curved ? "a clear pattern that is not a line is a nonlinear association" : `so the association is ${answer.replace(" association", "")}`,
  ];
  const up = pts[7].y > pts[0].y;
  return mcCard(
    `${intro} ${dataTable(nm, pts)} Which best describes the association?`,
    "List how much y changes each time x goes up by the same step. Jumps that stay about the same size mean a line; jumps that grow, shrink or switch sign mean a curve.",
    answer,
    curved
      ? [
          { value: up ? FORM[0] : FORM[1], why: "A line needs y to change by about the same amount at every step. Look at how the jumps change size.", step: 1 },
          { value: up ? FORM[1] : FORM[0], why: "Read the points in order of x and check whether y goes up or down, and whether the jumps stay the same size.", step: 0 },
          { value: FORM[3], why: "y follows a clear pattern as x grows, so there is an association.", step: 2 },
        ]
      : [
          { value: FORM[2], why: "The jumps in y stay about the same size, so the points stay close to one straight line.", step: 1 },
          { value: answer === FORM[0] ? FORM[1] : FORM[0], why: "Check the direction: read whether y goes up or down as x goes up.", step: 0 },
          { value: FORM[3], why: "y changes steadily as x grows, so there is an association.", step: 2 },
        ],
    steps.join(" → ")
  );
}

/** A linear cloud with one point pushed far off the pattern. */
function outlierData(): { ctx: ScatterCtx; pts: Pt[]; idx: number; dir: "pos" | "neg" } {
  const dir = randInt(0, 1) === 0 ? "pos" : "neg";
  for (;;) {
    const ctx = pick(dir === "pos" ? POS : NEG);
    const base = linearBase(dir, 2);
    const idx = randInt(1, 6);
    const s = randInt(16, 22);
    const y = base[idx].y;
    const ny = y + s <= 50 && (y - s < 1 || randInt(0, 1) === 0) ? y + s : y - s;
    if (ny < 1 || ny > 50) continue;
    const others = base.filter((_, i) => i !== idx);
    const l = fitLine(others);
    if (others.some((p) => Math.abs(p.y - l.m * p.x - l.b) > 3.5)) continue;
    base[idx] = { x: base[idx].x, y: ny };
    return { ctx, pts: mapPts(ctx, base), idx, dir };
  }
}

function outlierSteps(pts: Pt[], idx: number, dir: string): string[] {
  const o = pts[idx];
  const a = pts[idx - 1];
  const b = pts[idx + 1];
  const high = o.y > (a.y + b.y) / 2;
  return [
    `read the points in order of x: y goes ${dir === "pos" ? "up" : "down"} steadily from point to point`,
    `${ptText(o)} breaks the pattern: its y-value, ${fmtNum(o.y)}, is far ${high ? "above" : "below"} what its neighbors ${ptText(a)} and ${ptText(b)} suggest`,
    `so ${ptText(o)} is the outlier`,
  ];
}

function outlierCard(): PracticeProblem {
  const { ctx, pts, idx, dir } = outlierData();
  const steps = outlierSteps(pts, idx, dir);
  const answer = ptText(pts[idx]);
  const others = pts.filter((_, i) => i !== idx);
  const extreme = dir === "pos" ? others[others.length - 1] : others[0];
  const why = "This point sits in line with its neighbors. Look for the point whose y-value jumps away from the steady pattern.";
  return mcCard(
    `${ctx.intro} ${dataTable(ctx, pts)} Which pair is an outlier, far from the pattern of the others?`,
    "Read the points in order of x and watch how y changes. The outlier is the one whose y-value jumps away from that steady change.",
    answer,
    [
      { value: ptText(extreme), why: "An outlier is not the point with the biggest y-value. It is the point that does not follow the pattern.", step: 1 },
      { value: ptText(pts[idx === 1 ? 3 : idx - 1]), why, step: 1 },
      { value: ptText(pts[idx === 6 ? 4 : idx + 1]), why, step: 1 },
      { value: ptText(pts[0]), why, step: 1 },
      { value: ptText(pts[7]), why, step: 1 },
    ],
    steps.join(" → ")
  );
}

function outlierValueCard(): PracticeProblem {
  const { ctx, pts, idx, dir } = outlierData();
  const steps = outlierSteps(pts, idx, dir);
  const askY = randInt(0, 2) > 0;
  const o = pts[idx];
  const answer = askY ? o.y : o.x;
  steps[2] = `so ${ptText(o)} is the outlier, and its ${askY ? "y" : "x"}-value is ${fmtNum(answer)}`;
  return {
    id: "",
    type: "numeric",
    prompt: `${ctx.intro} ${dataTable(ctx, pts)} One pair is an outlier, far from the pattern of the others. What is the outlier's ${askY ? ctx.yName : ctx.xName}?`,
    hint: "Read the points in order of x and find the one whose y-value jumps away from the steady pattern. Then read the coordinate asked for.",
    answer,
    traps: trapsFor(answer, [
      trap(askY ? o.x : o.y, askY ? "That is the x-value of the point. The question asks for its y-value, the second number." : "That is the y-value of the point. The question asks for its x-value, the first number.", 2),
      trap(askY ? pts[idx - 1].y : pts[idx - 1].x, "That point fits the pattern of its neighbors. Find the one that jumps away from it.", 1),
      trap(askY ? pts[idx + 1].y : pts[idx + 1].x, "That point fits the pattern of its neighbors. Find the one that jumps away from it.", 1),
      trap(askY ? Math.max(...pts.map((p) => p.y)) : pts[7].x, "The outlier is not simply the largest value. It is the point that breaks the pattern.", 0),
    ]),
    explanation: steps.join(" → "),
  };
}

/* ── Line of fit contexts (all made up) ─────────────────────────────── */

interface FitCtx {
  intro: string;
  xLabel: string;
  yLabel: string;
  xS: string;
  xP: string;
  yS: string;
  yP: string;
  ms: number[];
  bs: number[];
  xs: number[];
  /** Residual sizes that make sense for this data. */
  res: number[];
  /** x = 0 means something here (it does not for a temperature in °F). */
  interceptOk: boolean;
}

const range = (lo: number, hi: number, step = 1) => {
  const out: number[] = [];
  for (let v = lo; v <= hi; v += step) out.push(v);
  return out;
};

const FIT: FitCtx[] = [
  { intro: "A teacher made up study and quiz data.", xLabel: "Study time (hours)", yLabel: "Quiz score (points)", xS: "hour", xP: "hours", yS: "point", yP: "points", ms: [2, 2.5, 3, 4, 5], bs: [40, 45, 50, 55], xs: range(2, 8), res: range(1, 9), interceptOk: true },
  { intro: "A student made up used car prices by age.", xLabel: "Car age (years)", yLabel: "Price ($)", xS: "year", xP: "years", yS: "dollar", yP: "dollars", ms: [-500, -750, -800, -1000, -1200], bs: [14000, 15000, 16000, 18000, 20000], xs: range(2, 10), res: range(200, 1500, 100), interceptOk: true },
  { intro: "A student made up reading times.", xLabel: "Pages read", yLabel: "Time (minutes)", xS: "page", xP: "pages", yS: "minute", yP: "minutes", ms: [1.5, 2, 2.5, 3], bs: [2, 3, 4, 5], xs: range(4, 30, 2), res: range(1, 8), interceptOk: true },
  { intro: "A runner made up mile times in training.", xLabel: "Weeks of training", yLabel: "Mile time (seconds)", xS: "week", xP: "weeks", yS: "second", yP: "seconds", ms: [-2, -3, -4, -5], bs: [420, 450, 480], xs: range(1, 12), res: range(2, 15), interceptOk: true },
  { intro: "A class made up bean plant heights.", xLabel: "Days", yLabel: "Plant height (cm)", xS: "day", xP: "days", yS: "centimeter", yP: "centimeters", ms: [0.5, 1.5, 2], bs: [2, 3, 4, 5], xs: range(2, 20, 2), res: range(1, 4), interceptOk: true },
  { intro: "A lemonade stand made up sales by temperature.", xLabel: "Temperature (degrees)", yLabel: "Cups sold", xS: "degree", xP: "degrees", yS: "cup", yP: "cups", ms: [2, 3, 4], bs: [-100, -120, -150], xs: range(70, 90, 2), res: range(2, 12), interceptOk: false },
];

const absTxt = (v: number) => fmtNum(Math.abs(v));
/** " + 40" or " − 150": the y-intercept as it is added on. */
const onTxt = (b: number) => `${b < 0 ? " − " : " + "}${absTxt(b)}`;

function fitSetup(ctx: FitCtx): { m: number; b: number; head: string } {
  const m = pick(ctx.ms);
  const b = pick(ctx.bs);
  return { m, b, head: `${ctx.intro} Its line of fit (a line through the pattern) is y = ${lin(m, b)}, with x in ${ctx.xP} and y in ${ctx.yP}.` };
}

/** An x from the context's list that keeps every prediction whole and positive. */
function goodX(ctx: FitCtx, m: number, b: number): number {
  const ok = ctx.xs.filter((x) => Number.isInteger(m * x) && m * x + b > 0);
  return pick(ok.length ? ok : ctx.xs);
}

/* Two yes-or-no questions per made-up survey. Row labels follow "students
   who"; column labels also follow "more likely to", so they start with a verb. */
const TABLES: { rows: [string, string]; cols: [string, string]; topics: [string, string] }[] = [
  { rows: ["play a sport", "do not play a sport"], cols: ["have a pet", "have no pet"], topics: ["playing a sport", "having a pet"] },
  { rows: ["are in 7th grade", "are in 8th grade"], cols: ["have a curfew", "have no curfew"], topics: ["grade", "having a curfew"] },
  { rows: ["walk to school", "ride to school"], cols: ["eat breakfast", "skip breakfast"], topics: ["how students get to school", "eating breakfast"] },
  { rows: ["play an instrument", "play no instrument"], cols: ["like math class", "dislike math class"], topics: ["playing an instrument", "liking math class"] },
  { rows: ["have a phone", "have no phone"], cols: ["go to bed by 10", "go to bed after 10"], topics: ["having a phone", "bedtime"] },
  { rows: ["read for fun", "do not read for fun"], cols: ["watch a movie weekly", "watch no movie weekly"], topics: ["reading for fun", "watching movies"] },
];

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-scatter-association": (seeds) =>
    fillToCount("pa-scatter-association", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      if (kind === 0) return directionCard(false);
      if (kind === 1) return formCard();
      if (kind === 2) return outlierCard();
      if (kind === 3) return directionCard(true);
      return outlierValueCard();
    }),

  "pa-line-of-fit": (seeds) =>
    fillToCount("pa-line-of-fit", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        // Predict y from x.
        const ctx = pick(FIT);
        const { m, b, head } = fitSetup(ctx);
        const x = goodX(ctx, m, b);
        const answer = m * x + b;
        const steps = [`put x = ${x} into the line: y = ${fmtNum(m)}(${x})${onTxt(b)}`, `${fmtNum(m)} × ${x} = ${fmtNum(m * x)}`, `${fmtNum(m * x)}${onTxt(b)} = ${fmtNum(answer)}, so about ${fmtNum(answer)} ${ctx.yP}`];
        return {
          id: "",
          type: "numeric",
          prompt: `${head} Use the line to predict the number of ${ctx.yP} for ${x} ${ctx.xP}.`,
          hint: `Replace x with ${x} in the equation, multiply, then ${b < 0 ? `subtract ${absTxt(b)}` : "add the y-intercept"}.`,
          answer,
          traps: trapsFor(answer, [
            trap(m * x, `That is only the slope times x. The line also ${b < 0 ? "subtracts" : "adds"} the number at the end.`, 2),
            trap(m + x + b, "The slope multiplies x. It is not added to it.", 1),
            trap(m * x - b, "Check the sign of the number at the end of the equation.", 2),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 1) {
        // Residual: actual minus predicted.
        const ctx = pick(FIT);
        const { m, b, head } = fitSetup(ctx);
        const x = goodX(ctx, m, b);
        const pred = m * x + b;
        const r = pick(ctx.res) * (randInt(0, 1) === 0 ? 1 : -1);
        const actual = pred + r;
        const steps = [
          `predicted: y = ${fmtNum(m)}(${x})${onTxt(b)} = ${fmtNum(pred)}`,
          `residual = actual − predicted = ${fmtNum(actual)} − ${fmtNum(pred)} = ${fmtNum(r)}`,
          `the residual is ${r > 0 ? "positive, so the point is above the line" : "negative, so the point is below the line"}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${head} One data point is ${x} ${ctx.xP} and ${fmtNum(actual)} ${ctx.yP}. What is its residual (actual minus predicted)?`,
          hint: `First use the line to predict y for x = ${x}. Then subtract: the actual ${ctx.yP} minus the predicted ${ctx.yP}.`,
          answer: r,
          traps: trapsFor(r, [
            trap(-r, "The residual is actual minus predicted, in that order. Its sign tells you if the point is above or below the line.", 1),
            trap(pred, "That is the predicted value. The residual is how far the actual value is from it.", 1),
            trap(actual - b, "Predict with the whole equation first, slope times x and the number at the end, then subtract.", 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // What the slope means.
        const ctx = pick(FIT);
        const { m, b, head } = fitSetup(ctx);
        const word = m > 0 ? "more" : "fewer";
        const other = m > 0 ? "fewer" : "more";
        const answer = `Each extra ${ctx.xS} goes with about ${absTxt(m)} ${word} ${ctx.yP}.`;
        const steps = [
          `the slope is the number multiplying x: ${fmtNum(m)}`,
          `slope is the change in y for each 1 more x, so each extra ${ctx.xS} changes the ${ctx.yP} by ${fmtNum(m)}`,
          `${m > 0 ? "positive" : "negative"} slope: ${absTxt(m)} ${word} ${ctx.yP} for each extra ${ctx.xS}`,
        ];
        return mcCard(
          `${head} What does the slope, ${fmtNum(m)}, mean in this situation?`,
          `The slope tells how much y changes when x goes up by 1. Here x is in ${ctx.xP} and y is in ${ctx.yP}.`,
          answer,
          [
            { value: `Each extra ${ctx.xS} goes with about ${absTxt(m)} ${other} ${ctx.yP}.`, why: "Check the sign of the slope: a positive slope means y goes up, a negative slope means y goes down.", step: 2 },
            { value: `Each extra ${ctx.yS} goes with about ${absTxt(m)} ${word} ${ctx.xP}.`, why: `The slope is the change in y for 1 more x. Here x is in ${ctx.xP}, so it is per extra ${ctx.xS}.`, step: 1 },
            { value: `At 0 ${ctx.xP}, the line predicts about ${absTxt(m)} ${ctx.yP}.`, why: "The value at x = 0 is the y-intercept. The slope is a rate of change.", step: 1 },
            { value: `Each extra ${ctx.xS} goes with about ${absTxt(b)} ${word} ${ctx.yP}.`, why: "That number is the y-intercept. The slope is the number multiplying x.", step: 0 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // What the y-intercept means.
        const ctx = pick(FIT.filter((c) => c.interceptOk));
        const { m, b, head } = fitSetup(ctx);
        const answer = `At 0 ${ctx.xP}, the line predicts about ${fmtNum(b)} ${ctx.yP}.`;
        const steps = [
          `the y-intercept is the number added on: ${fmtNum(b)}`,
          `it is the value of y when x = 0, because y = ${fmtNum(m)}(0) + ${fmtNum(b)} = ${fmtNum(b)}`,
          `at 0 ${ctx.xP}, the line predicts about ${fmtNum(b)} ${ctx.yP}`,
        ];
        return mcCard(
          `${head} What does the y-intercept, ${fmtNum(b)}, mean in this situation?`,
          "The y-intercept is the value of y when x is 0. Put x = 0 into the equation and say what that means.",
          answer,
          [
            { value: `At 0 ${ctx.xP}, the line predicts about ${absTxt(m)} ${ctx.yP}.`, why: "That number multiplies x, so it is the slope. The y-intercept is the number added on.", step: 0 },
            { value: `At 0 ${ctx.yP}, the line predicts about ${fmtNum(b)} ${ctx.xP}.`, why: `The y-intercept is where x = 0, and x is in ${ctx.xP}. Keep x and y in their places.`, step: 1 },
            { value: `Each extra ${ctx.xS} goes with about ${fmtNum(b)} more ${ctx.yP}.`, why: "A change for each extra x describes the slope. The y-intercept is a single starting value.", step: 1 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 4) {
        // Work backward: which x goes with this y?
        const ctx = pick(FIT);
        const { m, b, head } = fitSetup(ctx);
        const x = goodX(ctx, m, b);
        const yv = m * x + b;
        const steps = [
          `set y = ${fmtNum(yv)}: ${fmtNum(yv)} = ${lin(m, b)}`,
          `${b < 0 ? "add" : "subtract"} ${absTxt(b)} on both sides: ${fmtNum(yv - b)} = ${fmtNum(m)}x`,
          `divide by ${fmtNum(m)}: x = ${fmtNum(yv - b)} ÷ ${fmtNum(m)} = ${x}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${head} Use the line to predict the number of ${ctx.xP} that goes with ${fmtNum(yv)} ${ctx.yP}.`,
          hint: `This time y is known. Set y = ${fmtNum(yv)} and solve the equation for x.`,
          answer: x,
          traps: trapsFor(x, [
            trap(m * yv + b, `${fmtNum(yv)} is a y-value, not an x-value. Set y equal to it and solve for x.`, 0),
            trap(Math.round((yv / m) * 100) / 100, `Undo the ${b < 0 ? "subtraction" : "addition"} of ${absTxt(b)} first, then divide by the slope.`, 1),
            trap((yv - b) * m, "To undo multiplying by the slope, divide by it.", 2),
          ]),
          explanation: steps.join(" → "),
        };
      }
      // The slope of a hand-drawn line through two points.
      const ctx = pick(FIT);
      const m = pick(ctx.ms);
      const b = pick(ctx.bs);
      let x1 = 0, x2 = 0;
      for (let tries = 0; tries < 80; tries++) {
        [x1, x2] = distinct(2, 0, ctx.xs.length - 1).map((k) => ctx.xs[k]);
        if (Number.isInteger(m * x1) && Number.isInteger(m * x2) && m * x1 + b > 0 && m * x2 + b > 0) break;
      }
      const y1 = m * x1 + b;
      const y2 = m * x2 + b;
      const whole = Number.isInteger(m);
      const steps = [`change in y: ${fmtNum(y2)} − ${fmtNum(y1)} = ${fmtNum(y2 - y1)}`, `change in x: ${x2} − ${x1} = ${x2 - x1}`, `slope = ${fmtNum(y2 - y1)} ÷ ${x2 - x1} = ${fmtNum(m)} ${ctx.yP} per ${ctx.xS}`];
      return {
        id: "",
        type: "numeric",
        prompt: `${ctx.intro} A student drew a line through two of the points: ${promptTable([{ label: ctx.xLabel, cells: [x1, x2] }, { label: ctx.yLabel, cells: [fmtNum(y1), fmtNum(y2)] }])} What is the slope of the line, in ${ctx.yP} per ${ctx.xS}?${whole ? "" : " Write it as a decimal."}`,
        hint: "Slope = change in y ÷ change in x. Subtract the y-values and the x-values in the same order.",
        answer: m,
        traps: trapsFor(m, [
          trap(Math.round(((x2 - x1) / (y2 - y1)) * 10000) / 10000, "Slope is change in y over change in x, not the other way around.", 2),
          trap(y2 - y1, "That is only the change in y. Divide it by the change in x.", 2),
          trap(-m, "Subtract the y-values and the x-values in the same order, so the sign comes out right.", 0),
        ]),
        explanation: steps.join(" → "),
      };
    }),

  "pa-two-way-tables": (seeds) =>
    fillToCount("pa-two-way-tables", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      const t = pick(TABLES);
      // List the "yes" or the "no" answer first, so the order varies.
      const rows = randInt(0, 1) === 0 ? t.rows : ([t.rows[1], t.rows[0]] as [string, string]);
      const cols = randInt(0, 1) === 0 ? t.cols : ([t.cols[1], t.cols[0]] as [string, string]);
      const R0 = pick([20, 30, 40, 50, 60]);
      const R1 = pick([20, 30, 40, 50, 60].filter((v) => v !== R0));
      let p0 = randInt(2, 8) / 10;
      let p1 = randInt(2, 8) / 10;
      if (kind === 3) {
        // Association: either the same percent in both rows, or a clear gap.
        if (randInt(0, 2) === 0) p1 = p0;
        else p1 = pick([2, 3, 4, 5, 6, 7, 8].map((v) => v / 10).filter((v) => Math.abs(v - p0) >= 0.3));
      }
      const a = Math.round(p0 * R0);
      const b = R0 - a;
      const c = Math.round(p1 * R1);
      const d = R1 - c;
      const N = R0 + R1;
      const surveyTable = (second: (string | number)[]) =>
        promptTable([
          { label: "Students", cells: [cap(cols[0]), cap(cols[1])] },
          { label: cap(rows[0]), cells: [a, b] },
          { label: cap(rows[1]), cells: second },
        ]);
      const head = `A made-up survey. ${surveyTable([c, d])}`;
      const pct = (n: number, dd: number) => (100 * n) / dd;
      const pctTxt = (n: number, dd: number) => {
        const v = pct(n, dd);
        return Number.isInteger(v) ? `${v}%` : `about ${Math.round(v)}%`;
      };

      if (kind === 0) {
        // A total: a row, a column, or everyone.
        const which = randInt(0, 4);
        if (which === 4) {
          const steps = [`the students who ${rows[0]}: ${a} + ${b} = ${R0}`, `the students who ${rows[1]}: ${c} + ${d} = ${R1}`, `everyone: ${R0} + ${R1} = ${N}`];
          return {
            id: "",
            type: "numeric",
            prompt: `${head} How many students took the survey?`,
            hint: "Every student is in exactly one of the four groups. Add all four counts.",
            answer: N,
            traps: trapsFor(N, [trap(R0, `That is only the students who ${rows[0]}. Add the other group too.`, 2), trap(R1, `That is only the students who ${rows[1]}. Add the other group too.`, 2), trap(a + c, `That counts only the students who ${cols[0]}.`, 0)]),
            explanation: steps.join(" → "),
          };
        }
        const isRow = which < 2;
        const k = which % 2;
        const label = isRow ? rows[k] : cols[k];
        const answer = isRow ? (k === 0 ? R0 : R1) : k === 0 ? a + c : b + d;
        const parts = isRow ? (k === 0 ? [a, b] : [c, d]) : k === 0 ? [a, c] : [b, d];
        const steps = isRow
          ? [`the students who ${label} are all in one sentence: ${parts[0]} ${cols[0]} and ${parts[1]} ${cols[1]}`, `add them: ${parts[0]} + ${parts[1]} = ${answer}`]
          : [`the students who ${label} show up in both sentences: ${parts[0]} who ${rows[0]} and ${parts[1]} who ${rows[1]}`, `add them: ${parts[0]} + ${parts[1]} = ${answer}`];
        return {
          id: "",
          type: "numeric",
          prompt: `${head} How many students ${label}?`,
          hint: isRow ? `Find the sentence about students who ${label} and add its two counts.` : `Students who ${label} show up in both sentences. Add the count from each.`,
          answer,
          traps: trapsFor(answer, [
            trap(parts[0], "That is only part of the group. Add the matching count from the other part.", 1),
            trap(parts[1], "That is only part of the group. Add the matching count from the other part.", 1),
            trap(isRow ? (k === 0 ? a + c : b + d) : k === 0 ? R0 : R1, isRow ? "That adds a count from each sentence. This group is all in one sentence: add its two counts." : "That adds the two counts in one sentence. This group shows up in both sentences.", 0),
            trap(N, "That is everyone in the survey. Add only the group asked about.", 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 1 || kind === 2) {
        // A relative frequency inside a row (kind 1) or a column (kind 2), as a percent.
        const k = randInt(0, 1);
        const j = randInt(0, 1);
        const cell = [
          [a, b],
          [c, d],
        ];
        const rowT = [R0, R1];
        const colT = [a + c, b + d];
        const byRow = kind === 1;
        const top = cell[k][j];
        const bottom = byRow ? rowT[k] : colT[j];
        const exact = pct(top, bottom);
        const whole = Number.isInteger(exact);
        const answer = whole ? exact : Math.round(exact);
        const group = byRow ? rows[k] : cols[j];
        const trait = byRow ? cols[j] : rows[k];
        const groupParts = byRow ? `${cell[k][0]} + ${cell[k][1]}` : `${cell[0][j]} + ${cell[1][j]}`;
        const steps = [
          `the group is the students who ${group}: ${groupParts} = ${bottom}`,
          `${top} of those ${bottom} ${trait}`,
          `${top} ÷ ${bottom} = ${fmtNum(Math.round((top / bottom) * 10000) / 10000)}, which is ${whole ? `${answer}%` : `about ${answer}%`}`,
        ];
        const wrongBottom = byRow ? colT[j] : rowT[k];
        const otherCell = byRow ? cell[k][1 - j] : cell[1 - k][j];
        const card: PracticeProblem = {
          id: "",
          type: "numeric",
          prompt: `${head} What percent of the students who ${group} ${trait}?${whole ? "" : " Round to a whole percent."}`,
          hint: `Only the students who ${group} count here. Divide the number of them who ${trait} by the total number who ${group}, then write it as a percent.`,
          answer,
          traps: trapsFor(answer, [
            trap(Math.round(pct(top, wrongBottom)), `Divide by the total of the group named right after "students who": the students who ${group}.`, 0),
            trap(Math.round(pct(top, N)), `Divide by the students who ${group}, not by everyone in the survey.`, 0),
            trap(Math.round(pct(otherCell, bottom)), `That is the percent who do the opposite. Use the count of students who ${trait}.`, 1),
            trap(top, "That is the count. Divide it by the group total and write it as a percent.", 2),
          ]),
          explanation: steps.join(" → "),
        };
        if (!whole) card.decimalPlaces = 0;
        return card;
      }
      if (kind === 3) {
        // Is there an association? Compare the row percents for the "yes"
        // answer (it reads well after "more likely to").
        const yes = t.cols[0];
        const [ya, yc] = cols[0] === yes ? [a, c] : [b, d];
        const q0 = pct(ya, R0);
        const q1 = pct(yc, R1);
        const gap = Math.abs(q0 - q1);
        const more = `Yes: students who ${rows[0]} are more likely to ${yes}.`;
        const less = `Yes: students who ${rows[0]} are less likely to ${yes}.`;
        const none = "No: the percents are about the same for both groups.";
        const answer = gap === 0 ? none : q0 > q1 ? more : less;
        const steps = [
          `students who ${rows[0]}: ${ya} of ${R0} ${yes}, which is ${pctTxt(ya, R0)}`,
          `students who ${rows[1]}: ${yc} of ${R1} ${yes}, which is ${pctTxt(yc, R1)}`,
          gap === 0 ? `the two percents are the same, so there is no association` : `${fmtNum(q0)}% and ${fmtNum(q1)}% are ${fmtNum(gap)} points apart, a big gap, so there is an association`,
        ];
        const countsWhy = "Compare percents, not counts: the two groups have different sizes, so the raw counts can mislead.";
        return mcCard(
          `${head} Is there an association (a clear difference) between ${t.topics[0]} and ${t.topics[1]}?`,
          `Find the percent of each group who ${yes}. Close percents mean no association; a big gap means there is one.`,
          answer,
          gap === 0
            ? [
                { value: ya > yc ? more : less, why: countsWhy, step: 0 },
                { value: ya > yc ? less : more, why: "Work out the percent for each group and compare them.", step: 2 },
              ]
            : [
                { value: q0 > q1 ? less : more, why: `Check which group has the larger percent who ${yes}.`, step: 2 },
                { value: none, why: `A gap of ${fmtNum(gap)} percentage points between the groups is large, so the groups differ.`, step: 2 },
              ],
          steps.join(" → ")
        );
      }
      // A missing count, found from the survey total.
      const steps = [`the students who ${rows[0]}: ${a} + ${b} = ${R0}`, `the students who ${rows[1]}: ${N} − ${R0} = ${R1}`, `of those ${R1}, ${c} ${cols[0]}, so ${R1} − ${c} = ${d} ${cols[1]}`];
      return {
        id: "",
        type: "numeric",
        prompt: `A made-up survey of ${N} students. ${surveyTable([c, "?"])} How many students who ${rows[1]} ${cols[1]}?`,
        hint: `First find how many students ${rows[1]}: the survey total minus the other group. Then take away the ${c} who ${cols[0]}.`,
        answer: d,
        traps: trapsFor(d, [
          trap(N - c, `Not all ${N} students are in this group. Take away the students who ${rows[0]} first.`, 1),
          trap(R1, `That is all the students who ${rows[1]}. Take away the ${c} who ${cols[0]}.`, 2),
          trap(b, "That count belongs to the other group.", 2),
          trap(N - R0 + c, `The ${c} who ${cols[0]} are part of this group. Subtract them, do not add them.`, 2),
        ]),
        explanation: steps.join(" → "),
      };
    }),
};
