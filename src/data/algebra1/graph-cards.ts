import type { PracticeProblem, ProblemGraph } from "@/types";
import { coef, frac, lin, mcChoices, plusTerm, quad, randInt, trapsFor, twoVar } from "@/lib/problem-utils";
import { evalLin, fracX, gcd, nonZero, par, pick, shift, trap } from "@/data/algebra1/gen-helpers";
import { curveOf, GRAPH_SPAN, gridPoints } from "@/lib/graph-answer";

/*
 * Cards with a graph: one to read, or a grid to draw on.
 *
 * The grid runs from -6 to 6 both ways, so every card here keeps the points
 * that matter on it, and every line passes through at least three whole-number
 * points a student can place. A graph's own equation never appears in the
 * question unless drawing it is the question.
 */

const S = GRAPH_SPAN;
const onGrid = (v: number) => Math.abs(v) <= S;
const at = (x: number, y: number) => `(${x}, ${y})`;
const spots = (rel: string) => gridPoints(curveOf(rel)!);
type Card = Omit<PracticeProblem, "id">;

/** Mixes graph cards into a skill: `slots` of every ten come from `graph`, the rest from the skill's own cards in their usual order. */
export function withGraphs(slots: number[], graph: (n: number) => Card, own: (i: number) => PracticeProblem): (i: number) => PracticeProblem {
  return (i) => {
    const [block, k] = [Math.floor(i / 10), i % 10];
    const g = slots.indexOf(k);
    if (g >= 0) return { id: "", ...graph(block * slots.length + g) };
    return own(block * (10 - slots.length) + k - slots.filter((s) => s < k).length);
  };
}

// ---- Lines -------------------------------------------------------------------

interface Line {
  /** Rise and run of the slope, run positive, lowest terms. */
  rise: number;
  run: number;
  b: number;
  /** The right side: "2x + 1", "-(2/3)x − 4". */
  text: string;
}

/** A line through three or more grid points, crossing the y-axis on the grid. */
function someLine(steep = false): Line {
  for (;;) {
    const run = steep ? 1 : pick([1, 1, 1, 2, 3]);
    const rise = nonZero(run === 1 ? -3 : -4, run === 1 ? 3 : 4);
    if (gcd(rise, run) !== 1) continue;
    const b = nonZero(-4, 4);
    const text = `${fracX(rise, run)}${plusTerm(b)}`;
    if (spots(`y = ${text}`).length >= 3) return { rise, run, b, text };
  }
}

const valueAt = (l: Line, x: number) => (l.rise * x) / l.run + l.b;

/** Two marked points of a line with room between them, left first. */
function twoMarks(l: Line, away = false): [[number, number], [number, number]] {
  const all = spots(`y = ${l.text}`).filter(([x]) => !away || x !== 0);
  const i = randInt(0, all.length - 2);
  const j = Math.min(all.length - 1, i + randInt(1, 2));
  return [all[i], all[j]];
}

const slopeWords = (l: Line) =>
  `${l.rise > 0 ? "up" : "down"} ${Math.abs(l.rise)} and right ${l.run}`;

/** The second point a student would step to from the y-intercept, on whichever side stays on the grid. */
function stepFrom(l: Line): [number, number] {
  return onGrid(l.b + l.rise) ? [l.run, l.b + l.rise] : [-l.run, l.b - l.rise];
}

/** Graph y = mx + b: the start, then the slope. */
export function drawLine(): Card {
  const kind = randInt(0, 9);
  if (kind === 0) {
    const k = nonZero(-5, 5);
    const up = randInt(0, 1) === 0;
    const eq = up ? `x = ${k}` : `y = ${k}`;
    return {
      type: "numeric",
      answerForm: "graph-line",
      prompt: `Graph the line ${eq}. Place two points it goes through.`,
      hint: up ? `Every point on this line has an x of ${k}. The y can be anything.` : `Every point on this line has a y of ${k}. The x can be anything.`,
      answer: eq,
      explanation: up
        ? `${eq} says the x is ${k} at every point → two points with that x are ${at(k, 0)} and ${at(k, 3)} → the line through them is vertical`
        : `${eq} says the y is ${k} at every point → two points with that y are ${at(0, k)} and ${at(3, k)} → the line through them is horizontal`,
    };
  }
  const l = someLine();
  const [x, y] = stepFrom(l);
  const back = x < 0;
  return {
    type: "numeric",
    answerForm: "graph-line",
    prompt: `Graph the line y = ${l.text}. Place two points it goes through.`,
    hint: `Start on the y-axis at ${l.b}, the number on its own. Then use the slope to step to a second point.`,
    answer: `y = ${l.text}`,
    explanation: [
      `the number on its own is ${l.b}, so the line crosses the y-axis at ${at(0, l.b)}`,
      `the slope is ${frac(l.rise, l.run)}: ${slopeWords(l)}${back ? `, or the other way, ${l.rise > 0 ? "down" : "up"} ${Math.abs(l.rise)} and left ${l.run}` : ""}, to ${at(x, y)}`,
      `draw the line through ${at(0, l.b)} and ${at(x, y)}`,
    ].join(" → "),
  };
}

/** Graph ax + by = c from its two intercepts. */
export function drawIntercepts(): Card {
  for (;;) {
    const p = nonZero(-S, S);
    const q = nonZero(-S, S);
    const g = gcd(p, q);
    // x/p + y/q = 1, cleared of fractions, x's number positive.
    let [a, b, c] = [q / g, p / g, (p * q) / g];
    if (a < 0) [a, b, c] = [-a, -b, -c];
    if (a === 1 && b === 1 && randInt(0, 2) > 0) continue;
    const eq = `${twoVar(a, b)} = ${c}`;
    return {
      type: "numeric",
      answerForm: "graph-line",
      prompt: `Graph ${eq}. Find where it crosses each axis, and place those two points.`,
      hint: "On the x-axis, y is 0. On the y-axis, x is 0. Put 0 in for one letter and solve for the other.",
      answer: eq,
      explanation: [
        `on the x-axis y = 0: ${coef(a)} = ${c}${a === 1 ? "" : `, so x = ${p}`}, the point ${at(p, 0)}`,
        `on the y-axis x = 0: ${coef(b, "y")} = ${c}${b === 1 ? "" : `, so y = ${q}`}, the point ${at(0, q)}`,
        `draw the line through ${at(p, 0)} and ${at(0, q)}`,
      ].join(" → "),
    };
  }
}

/** The slope of a line on the grid, from two marked points. */
export function readSlope(): Card {
  const l = someLine();
  const [p, q] = twoMarks(l);
  const [rise, run] = [q[1] - p[1], q[0] - p[0]];
  const m = l.rise / l.run;
  return {
    type: "numeric",
    graph: { lines: [{ rel: `y = ${l.text}`, marks: [p, q] }] },
    prompt: "What is the slope of the line in the graph? Give it as a whole number or a fraction.",
    hint: "Go from the left dot to the right dot. Count how far up or down, then how far right. Slope is the first over the second.",
    answer: m,
    traps: trapsFor(m, [
      trap(l.run / l.rise, "That is run over rise. Slope puts the up-or-down count on top.", 2),
      trap(-m, m > 0 ? "The line climbs from left to right, so its slope is positive." : "The line falls from left to right, so its slope is negative.", 0),
      trap(rise, "That is the rise on its own. Divide it by how far right you went.", 2),
      trap(l.b, "That is where the line crosses the y-axis. Slope is how steep it is.", 0),
    ]),
    explanation: [
      `from ${at(p[0], p[1])} to ${at(q[0], q[1])}, the line goes ${rise > 0 ? "up" : "down"} ${Math.abs(rise)}: the rise is ${rise}`,
      `it goes right ${run}: the run is ${run}`,
      `slope = rise ÷ run = ${rise}/${run}${frac(rise, run) === `${rise}/${run}` ? "" : ` = ${frac(rise, run)}`}`,
    ].join(" → "),
  };
}

interface Scene {
  what: string;
  axes: [string, string];
  /** One more of the x-axis unit. */
  each: string;
  unit: string;
  down?: boolean;
  /** What y is at x = 0, as a question. */
  start: string;
}

const SCENES: Scene[] = [
  { what: "the water left in a tank", axes: ["Minutes", "Gallons"], each: "minute", unit: "gallons", down: true, start: "How many gallons were in the tank at the start?" },
  { what: "the battery left on a phone", axes: ["Hours", "Percent"], each: "hour", unit: "percent", down: true, start: "What percent was the battery at when the graph begins?" },
  { what: "the money in a savings jar", axes: ["Weeks", "Dollars"], each: "week", unit: "dollars", start: "How many dollars were in the jar at the start?" },
  { what: "the total cost of a bike rental", axes: ["Hours", "Dollars"], each: "hour", unit: "dollars", start: "What is the fee before any hours are added, in dollars?" },
  { what: "the height of a plant", axes: ["Weeks", "Centimeters"], each: "week", unit: "centimeters", start: "How tall was the plant when the graph begins, in centimeters?" },
];

/** A real situation drawn on scaled axes: its rate, or where it starts. */
export function readRate(ask: "rate" | "start"): Card {
  const sc = pick(SCENES);
  const rate = 5 * randInt(1, 3) * (sc.down ? -1 : 1);
  // Starts on a labeled grid line and stays on the paper for all ten squares.
  const start = sc.down ? 10 * randInt(Math.ceil((-rate * 6) / 10), 10) : 10 * randInt(1, Math.floor((100 - rate * 4) / 10));
  const whole = Array.from({ length: 11 }, (_, x) => [x, start + rate * x] as [number, number]).filter(([, y]) => y >= 0 && y <= 100 && y % 10 === 0);
  const first = whole[0];
  const later = whole.filter(([x]) => x >= 2);
  const second = later[randInt(0, Math.min(2, later.length - 1))];
  const graph: ProblemGraph = { x: [0, 10], y: [0, 100], yStep: 10, axes: sc.axes, lines: [{ rel: `y = ${lin(rate, start)}`, marks: [first, second] }] };
  if (ask === "start") {
    return {
      type: "numeric",
      graph,
      prompt: `The graph shows ${sc.what}. ${sc.start}`,
      hint: `The start is where ${sc.axes[0].toLowerCase()} is 0. Find where the line meets the axis on the left.`,
      answer: start,
      traps: trapsFor(start, [
        trap(rate, `That is how much it changes each ${sc.each}. The start is where the line meets the left axis.`, 0),
        trap(-rate, `That is how much it changes each ${sc.each}. The start is where the line meets the left axis.`, 0),
        trap(second[1], "That is the height at the second dot. The start is at the left edge, where the count is 0.", 0),
        trap(start / 10, "Each square going up is worth 10, so read the number printed on the axis.", 1),
      ]),
      explanation: `at the start, ${sc.axes[0].toLowerCase()} = 0, which is the left axis → the line meets it at ${start} → so it starts at ${start} ${sc.unit}`,
    };
  }
  const change = second[1] - first[1];
  const amount = Math.abs(rate);
  return {
    type: "numeric",
    graph,
    prompt: `The graph shows ${sc.what}. By how many ${sc.unit} does it go ${sc.down ? "down" : "up"} each ${sc.each}?`,
    hint: "Read both dots. Find how much the height changed between them, then divide by how far across they are.",
    answer: amount,
    traps: trapsFor(amount, [
      trap(Math.abs(change), `That is the change between the two dots, over ${second[0]} ${sc.axes[0].toLowerCase()}. Divide to get one ${sc.each}.`, 2),
      trap(Math.abs(change) / 10 / second[0], "Each square going up is worth 10, not 1. Read the numbers on the axis.", 1),
      trap(start, `That is where it starts. The question asks how much it changes each ${sc.each}.`, 0),
      trap(-amount, `The question already says ${sc.down ? "down" : "up"}, so give the size of the change.`, 2),
    ]),
    explanation: [
      `the dots are at ${at(first[0], first[1])} and ${at(second[0], second[1])}`,
      `the height changes by ${Math.abs(change)} ${sc.unit} over ${second[0] - first[0]} ${sc.axes[0].toLowerCase()}`,
      `${Math.abs(change)} ÷ ${second[0] - first[0]} = ${amount} ${sc.unit} each ${sc.each}`,
    ].join(" → "),
  };
}

/** Which equation is this line? */
export function matchLine(): Card {
  for (;;) {
    const l = someLine();
    if (Math.abs(l.rise / l.run) === 1 && Math.abs(l.b) === 1) continue;
    const mark = twoMarks(l, true);
    const answer = `y = ${l.text}`;
    const flipB = `y = ${fracX(l.rise, l.run)}${plusTerm(-l.b)}`;
    const flipM = `y = ${fracX(-l.rise, l.run)}${plusTerm(l.b)}`;
    const traded = l.run === 1 ? `y = ${lin(l.b, l.rise)}` : `y = ${fracX(l.run * Math.sign(l.rise), Math.abs(l.rise))}${plusTerm(l.b)}`;
    if (new Set([answer, flipB, flipM, traded]).size < 4) continue;
    return {
      type: "multiple-choice",
      graph: { lines: [{ rel: answer, marks: mark }] },
      prompt: "Which equation matches the line in the graph?",
      hint: "Read where the line crosses the y-axis: that is the number on its own. Then count the slope between the dots.",
      answer,
      choices: mcChoices(answer, [flipB, flipM, traded]),
      traps: trapsFor(answer, [
        trap(flipB, "Look again at where the line crosses the y-axis: above 0 is positive, below 0 is negative.", 0),
        trap(flipM, l.rise > 0 ? "The line climbs from left to right, so its slope is positive." : "The line falls from left to right, so its slope is negative.", 1),
        trap(traded, l.run === 1 ? "The slope and the crossing traded places. The number multiplying x is the slope." : "The slope is upside down. The up-or-down count goes on top.", 1),
      ]),
      explanation: [
        `the line crosses the y-axis at ${l.b}, so the number on its own is ${l.b}`,
        `from ${at(mark[0][0], mark[0][1])} to ${at(mark[1][0], mark[1][1])} it goes ${mark[1][1] - mark[0][1] > 0 ? "up" : "down"} ${Math.abs(mark[1][1] - mark[0][1])} and right ${mark[1][0] - mark[0][0]}, a slope of ${frac(l.rise, l.run)}`,
        `the equation is ${answer}`,
      ].join(" → "),
    };
  }
}

/** Where a line on the grid crosses one of the axes. */
export function readIntercept(axis?: "x" | "y"): Card {
  for (;;) {
    const p = nonZero(-5, 5);
    const q = nonZero(-5, 5);
    if (Math.abs(p) === Math.abs(q)) continue;
    const eq = `y = ${fracX(-q, p)}${plusTerm(q)}`;
    const ask = axis ?? pick(["x", "y"] as const);
    const [answer, other] = ask === "x" ? [p, q] : [q, p];
    return {
      type: "numeric",
      graph: { lines: [{ rel: eq }] },
      prompt: `What is the ${ask}-intercept of the line in the graph? Type its ${ask}-value.`,
      hint: `The ${ask}-intercept is where the line crosses the ${ask}-axis, the one that runs ${ask === "x" ? "left to right" : "up and down"}.`,
      answer,
      traps: trapsFor(answer, [
        trap(other, `That is the ${ask === "x" ? "y" : "x"}-intercept, on the other axis.`, 0),
        trap(-answer, `Right distance from 0, wrong side. ${ask === "x" ? "Left of 0 is negative, right of 0 is positive." : "Below 0 is negative, above 0 is positive."}`, 1),
        trap(0, `At the ${ask}-intercept the other value is 0. The question asks for the ${ask}-value.`, 1),
      ]),
      explanation: `the ${ask}-axis runs ${ask === "x" ? "left to right" : "up and down"}, and the line crosses it at ${ask === "x" ? at(p, 0) : at(0, q)} → so the ${ask}-intercept is ${answer}`,
    };
  }
}

// ---- Points ------------------------------------------------------------------

/** Place a point: straight, reflected, or after a slide. */
export function plotPoint(n: number): Card {
  const [x, y] = [nonZero(-5, 5), nonZero(-5, 5)];
  const way = (v: number, plus: string, minus: string) => (v > 0 ? `${v} ${plus}` : `${-v} ${minus}`);
  const walk = (px: number, py: number) => `from (0, 0), go ${px === 0 ? "neither left nor right" : way(px, "right", "left")}, then ${py === 0 ? "stay on the axis" : way(py, "up", "down")}`;
  if (n % 3 === 1) {
    const overY = randInt(0, 1) === 0;
    const [ax, ay] = overY ? [-x, y] : [x, -y];
    return {
      type: "numeric",
      answerForm: "graph-point",
      graph: { points: [{ x, y, label: "A" }] },
      prompt: `Point A is reflected across the ${overY ? "y" : "x"}-axis. Plot where it lands.`,
      hint: `The ${overY ? "y" : "x"}-axis is the mirror. The new point is the same distance from it, on the other side.`,
      answer: at(ax, ay),
      explanation: [
        `A is at ${at(x, y)}, ${Math.abs(overY ? x : y)} from the ${overY ? "y" : "x"}-axis`,
        `the mirror image is ${Math.abs(overY ? x : y)} on the other side, at the same ${overY ? "height" : "distance left or right"}`,
        `it lands at ${at(ax, ay)}`,
      ].join(" → "),
    };
  }
  if (n % 3 === 2) {
    let [dx, dy] = [nonZero(-6, 6), nonZero(-6, 6)];
    while (!onGrid(x + dx) || !onGrid(y + dy)) [dx, dy] = [nonZero(-6, 6), nonZero(-6, 6)];
    const units = (v: number) => `${Math.abs(v)} ${Math.abs(v) === 1 ? "unit" : "units"}`;
    return {
      type: "numeric",
      answerForm: "graph-point",
      graph: { points: [{ x, y, label: "A" }] },
      prompt: `Move point A ${units(dx)} ${dx > 0 ? "right" : "left"} and ${units(dy)} ${dy > 0 ? "up" : "down"}. Plot where it lands.`,
      hint: "Count the squares from A: across first, then up or down.",
      answer: at(x + dx, y + dy),
      explanation: `A is at ${at(x, y)} → x: ${x} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${x + dx} → y: ${y} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${y + dy} → it lands at ${at(x + dx, y + dy)}`,
    };
  }
  const onAxis = randInt(0, 4) === 0;
  const [px, py] = onAxis ? (randInt(0, 1) ? [x, 0] : [0, y]) : [x, y];
  return {
    type: "numeric",
    answerForm: "graph-point",
    prompt: `Plot the point ${at(px, py)}.`,
    hint: "The first number goes left or right. The second goes up or down. Negative means left, or down.",
    answer: at(px, py),
    explanation: `${walk(px, py)} → that spot is ${at(px, py)}`,
  };
}

/** Which labeled point is at these coordinates, or what are this point's coordinates? */
export function readPoint(n: number): Card {
  let [x, y] = [nonZero(-5, 5), nonZero(-5, 5)];
  while (Math.abs(x) === Math.abs(y)) [x, y] = [nonZero(-5, 5), nonZero(-5, 5)];
  // The four points a slip would lead to, so the graph tests order and signs.
  const all: [number, number][] = [
    [x, y],
    [y, x],
    [-x, y],
    [x, -y],
  ];
  const labels = ["A", "B", "C", "D"];
  const turn = randInt(0, 3);
  const placed = all.map((p, i) => ({ x: p[0], y: p[1], label: labels[(i + turn) % 4] }));
  const mine = placed[0];
  const graph: ProblemGraph = { points: [...placed].sort((p, q) => p.label.localeCompare(q.label)) };
  if (n % 2 === 0) {
    return {
      type: "numeric",
      answerForm: "point",
      graph,
      prompt: `What are the coordinates of point ${mine.label} in the graph?`,
      hint: "Start at the point and go straight to the x-axis to read the first number. Then read how high or low it is for the second.",
      answer: at(x, y),
      explanation: `point ${mine.label} is ${Math.abs(x)} ${x > 0 ? "right" : "left"} of the y-axis, so x = ${x} → it is ${Math.abs(y)} ${y > 0 ? "above" : "below"} the x-axis, so y = ${y} → its coordinates are ${at(x, y)}`,
    };
  }
  return {
    type: "multiple-choice",
    graph,
    prompt: `Which point in the graph is at ${at(x, y)}?`,
    hint: "The first number is left or right. The second is up or down.",
    answer: mine.label,
    choices: mcChoices(mine.label, placed.slice(1).map((p) => p.label)),
    traps: trapsFor(mine.label, [
      trap(placed[1].label, "That point has the two numbers in the other order. The first one goes left or right.", 0),
      trap(placed[2].label, `Check left and right: ${x > 0 ? "a positive first number is right of the y-axis" : "a negative first number is left of the y-axis"}.`, 0),
      trap(placed[3].label, `Check up and down: ${y > 0 ? "a positive second number is above the x-axis" : "a negative second number is below the x-axis"}.`, 1),
    ]),
    explanation: `x = ${x}: go ${Math.abs(x)} ${x > 0 ? "right" : "left"} → y = ${y}: go ${Math.abs(y)} ${y > 0 ? "up" : "down"} → the point there is ${mine.label}`,
  };
}

// ---- Systems -----------------------------------------------------------------

/** Two lines that meet at a whole-number point on the grid. */
function crossing(): { x: number; y: number; one: Line; two: Line } {
  for (;;) {
    const [x, y] = [nonZero(-4, 4), randInt(-4, 4)];
    const [m1, m2] = [nonZero(-3, 3), nonZero(-3, 3)];
    if (m1 === m2) continue;
    const [b1, b2] = [y - m1 * x, y - m2 * x];
    if (!onGrid(b1) || !onGrid(b2) || b1 === 0 || b2 === 0) continue;
    const one: Line = { rise: m1, run: 1, b: b1, text: lin(m1, b1) };
    const two: Line = { rise: m2, run: 1, b: b2, text: lin(m2, b2) };
    if (spots(`y = ${one.text}`).length < 3 || spots(`y = ${two.text}`).length < 3) continue;
    return { x, y, one, two };
  }
}

/** Read a system's solution off its graph, or draw the second line of one. */
export function systemGraph(n: number): Card {
  if (n % 3 === 2) {
    const parallel = randInt(0, 1) === 0;
    let a: Line;
    let b: Line;
    if (parallel) {
      a = someLine(true);
      let shiftBy = nonZero(-4, 4);
      while (!onGrid(a.b + shiftBy) || a.b + shiftBy === 0 || Math.abs(shiftBy) < 2) shiftBy = nonZero(-4, 4);
      b = { ...a, b: a.b + shiftBy, text: lin(a.rise, a.b + shiftBy) };
    } else {
      const c = crossing();
      [a, b] = [c.one, c.two];
    }
    const answer = parallel ? "None" : "One";
    return {
      type: "multiple-choice",
      graph: { lines: [{ rel: `y = ${a.text}` }, { rel: `y = ${b.text}` }] },
      prompt: "The graph shows the two lines of a system. How many solutions does the system have?",
      hint: "A solution is a point on both lines. Count the places where they meet.",
      answer,
      choices: mcChoices(answer, ["One", "None", "Two", "Infinitely many"]),
      traps: trapsFor(answer, [
        trap("One", "These lines keep the same distance apart and never meet, so no point is on both.", 1),
        trap("None", "The lines do meet. A point on both of them is a solution.", 1),
        trap("Two", "Two straight lines can meet at one point at most, unless they are the same line.", 1),
        trap("Infinitely many", "That needs the very same line drawn twice. These are two different lines.", 1),
      ]),
      explanation: parallel
        ? `both lines have a slope of ${a.rise}, so they are parallel → parallel lines never meet, so no point is on both → the system has no solution`
        : `one line has a slope of ${a.rise}, the other ${b.rise}, so they are not parallel → they meet at a single point → the system has one solution`,
    };
  }
  const { x, y, one, two } = crossing();
  if (n % 3 === 1) {
    const [sx, sy] = stepFrom(two);
    return {
      type: "numeric",
      answerForm: "graph-line",
      graph: { lines: [{ rel: `y = ${one.text}` }] },
      prompt: `The graph shows y = ${one.text}. Graph y = ${two.text} on the same grid, and see where they meet.`,
      hint: `Start on the y-axis at ${two.b}, then step by the slope, ${two.rise}, to a second point.`,
      answer: `y = ${two.text}`,
      explanation: [
        `y = ${two.text} crosses the y-axis at ${at(0, two.b)}`,
        `its slope is ${two.rise}, which steps to ${at(sx, sy)}`,
        `draw the line through them`,
        `the lines meet at ${at(x, y)}, the solution of the system`,
      ].join(" → "),
    };
  }
  return {
    type: "numeric",
    answerForm: "graph-point",
    graph: { lines: [{ rel: `y = ${one.text}` }, { rel: `y = ${two.text}` }] },
    prompt: `The graph shows y = ${one.text} and y = ${two.text}. Plot the point that solves both equations.`,
    hint: "A point on a line makes its equation true. Find the point that is on both lines.",
    answer: at(x, y),
    explanation: [
      "a solution of both equations is a point on both lines",
      `the lines cross at ${at(x, y)}`,
      `check: ${evalLin(one.rise, one.b, x)}, and ${evalLin(two.rise, two.b, x)}`,
    ].join(" → "),
  };
}

// ---- Inequalities ------------------------------------------------------------

type Sign = "<" | ">" | "≤" | "≥";
const strictSign = (s: Sign) => s === "<" || s === ">";
const aboveSign = (s: Sign) => s === ">" || s === "≥";
const MIRROR: Record<Sign, Sign> = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const LOOSEN: Record<Sign, Sign> = { "<": "≤", ">": "≥", "≤": "<", "≥": ">" };

/** Graph an inequality: the line, its style, and the side. */
export function drawInequality(): Card {
  const l = someLine();
  const sign = pick(["<", ">", "≤", "≥"] as const);
  const [x, y] = stepFrom(l);
  const eq = `y ${sign} ${l.text}`;
  return {
    type: "numeric",
    answerForm: "graph-inequality",
    prompt: `Graph ${eq}. Place two points on its line, choose solid or dashed, and shade the side with the solutions.`,
    hint: `Draw y = ${l.text} first. ${strictSign(sign) ? "The sign has no equal bar under it, so the line itself is left out." : "The sign has an equal bar under it, so the line itself counts."} Then ask whether y is bigger or smaller than the line.`,
    answer: eq,
    explanation: [
      `the line is y = ${l.text}, through ${at(0, l.b)} and ${at(x, y)}`,
      `${sign} ${strictSign(sign) ? "leaves the line out, so it is dashed" : "includes the line, so it is solid"}`,
      `y is ${aboveSign(sign) ? "greater" : "less"} than the line, so shade ${aboveSign(sign) ? "above" : "below"}`,
    ].join(" → "),
  };
}

/** Which inequality is shaded here? */
export function matchInequality(): Card {
  const l = someLine();
  const sign = pick(["<", ">", "≤", "≥"] as const);
  const write = (s: Sign) => `y ${s} ${l.text}`;
  const answer = write(sign);
  const wrong = [write(MIRROR[sign]), write(LOOSEN[sign]), write(LOOSEN[MIRROR[sign]])];
  const side = aboveSign(sign) ? "above" : "below";
  return {
    type: "multiple-choice",
    graph: { lines: [{ rel: answer, marks: twoMarks(l) }] },
    prompt: "Which inequality does the graph show?",
    hint: "Two things to read: is the line solid or dashed, and is the shading above it or below it?",
    answer,
    choices: mcChoices(answer, wrong),
    traps: trapsFor(answer, [
      trap(wrong[0], `The line's style fits. The shading is ${side} the line, where y is ${aboveSign(sign) ? "greater" : "less"} than the line.`, 1),
      trap(wrong[1], strictSign(sign) ? "The side fits. A dashed line leaves its own points out, so there is no equal bar." : "The side fits. A solid line counts its own points, so the sign has an equal bar.", 0),
      trap(wrong[2], "Both parts are the other way: check the line's style, then the side that is shaded.", 0),
    ]),
    explanation: [
      strictSign(sign) ? "the line is dashed, so its points are left out: < or >" : "the line is solid, so its points count: ≤ or ≥",
      `the shading is ${side} the line, so y is ${aboveSign(sign) ? "greater" : "less"} than the line`,
      `the inequality is ${answer}`,
    ].join(" → "),
  };
}

/** A system of inequalities: the point in both shaded regions, or the second region to draw. */
export function regionGraph(n: number): Card {
  for (;;) {
    const { one, two } = crossing();
    const [s1, s2] = [pick(["<", ">", "≤", "≥"] as const), pick(["<", ">", "≤", "≥"] as const)];
    const [e1, e2] = [`y ${s1} ${one.text}`, `y ${s2} ${two.text}`];
    if (n % 2 === 1) {
      const [sx, sy] = stepFrom(two);
      return {
        type: "numeric",
        answerForm: "graph-inequality",
        graph: { lines: [{ rel: e1 }] },
        prompt: `The graph shows ${e1}. Graph ${e2} on the same grid. Where the two shadings overlap, both are true.`,
        hint: `Draw y = ${two.text}, starting at ${two.b} on the y-axis. The sign decides solid or dashed, and which side to shade.`,
        answer: e2,
        explanation: [
          `the line y = ${two.text} goes through ${at(0, two.b)} and ${at(sx, sy)}`,
          `${s2} ${strictSign(s2) ? "leaves the line out, so it is dashed" : "includes the line, so it is solid"}`,
          `y is ${aboveSign(s2) ? "greater" : "less"} than the line, so shade ${aboveSign(s2) ? "above" : "below"}`,
          "the system's solutions are where the two shadings overlap",
        ].join(" → "),
      };
    }
    // One labeled point in both regions, one in each alone, one in neither, all clear of the lines.
    const gap = (l: Line, x: number, y: number) => y - valueAt(l, x);
    const side = (l: Line, s: Sign, x: number, y: number) => (gap(l, x, y) > 0) === aboveSign(s);
    const pool: Record<string, [number, number][]> = { both: [], first: [], second: [], neither: [] };
    for (let x = -5; x <= 5; x += 1)
      for (let y = -5; y <= 5; y += 1) {
        if (Math.abs(gap(one, x, y)) < 1.5 || Math.abs(gap(two, x, y)) < 1.5) continue;
        const [a, b] = [side(one, s1, x, y), side(two, s2, x, y)];
        pool[a && b ? "both" : a ? "first" : b ? "second" : "neither"].push([x, y]);
      }
    if (Object.values(pool).some((list) => list.length === 0)) continue;
    const chosen = (["both", "first", "second", "neither"] as const).map((k) => pool[k][randInt(0, pool[k].length - 1)]);
    const turn = randInt(0, 3);
    const placed = chosen.map(([x, y], i) => ({ x, y, label: ["A", "B", "C", "D"][(i + turn) % 4] }));
    const answer = placed[0].label;
    return {
      type: "multiple-choice",
      graph: { lines: [{ rel: e1 }, { rel: e2 }], points: [...placed].sort((p, q) => p.label.localeCompare(q.label)) },
      prompt: "The graph shows a system of two inequalities. Which point is a solution of the system?",
      hint: "A solution of the system makes both inequalities true, so it sits where the two shadings overlap.",
      answer,
      choices: mcChoices(answer, placed.slice(1).map((p) => p.label)),
      traps: trapsFor(answer, [
        trap(placed[1].label, "That point is in one shading only. A solution has to be in both.", 1),
        trap(placed[2].label, "That point is in one shading only. A solution has to be in both.", 1),
        trap(placed[3].label, "That point is in neither shading.", 1),
      ]),
      explanation: `a solution makes both inequalities true → so it lies where the two shadings overlap → only point ${answer}, at ${at(placed[0].x, placed[0].y)}, is there`,
    };
  }
}

// ---- Parabolas ---------------------------------------------------------------

interface Curve {
  a: number;
  h: number;
  k: number;
  /** (x − h)² + k, with its number in front. */
  text: string;
}

function someParabola(): Curve {
  for (;;) {
    const a = pick([1, 1, 1, -1, -1, 2, -2]);
    // The vertex sits where the curve has room to open: low when it opens up, high when it opens down.
    const [h, k] = [nonZero(-3, 3), a > 0 ? nonZero(-5, 2) : nonZero(-2, 5)];
    return { a, h, k, text: `${a === 1 ? "" : a === -1 ? "-" : a}(${shift("x", h)})²${plusTerm(k)}` };
  }
}

/** Graph a parabola from its vertex and one more point. */
export function drawParabola(n: number): Card {
  const { a, h, k, text } = someParabola();
  if (n % 2 === 1) {
    const [b, c] = [-2 * a * h, a * h * h + k];
    const std = `y = ${quad(a, b, c)}`;
    return {
      type: "numeric",
      answerForm: "graph-parabola",
      prompt: `Graph ${std}. Place the vertex first, then one more point on the curve.`,
      hint: "The vertex is at x = −b / (2a). Put that x into the equation for its height, then try the x next to it.",
      answer: std,
      explanation: [
        `the vertex is at x = −b / (2a) = ${-b} ÷ ${par(2 * a)} = ${h}, and there y = ${k}: ${at(h, k)}`,
        `one step right, x = ${h + 1} gives y = ${k + a}: ${at(h + 1, k + a)}`,
        `draw the curve through both, the same on each side of the vertex`,
      ].join(" → "),
    };
  }
  return {
    type: "numeric",
    answerForm: "graph-parabola",
    prompt: `Graph y = ${text}. Place the vertex first, then one more point on the curve.`,
    hint: "In y = a(x − h)² + k the vertex is (h, k). For a second point, step 1 to the side: the square is 1 there.",
    answer: `y = ${text}`,
    explanation: [
      `y = a(x − h)² + k has its vertex at (h, k): here ${at(h, k)}`,
      `one step right, x = ${h + 1}, the square is 1, so y = ${a}${plusTerm(k)} = ${k + a}: ${at(h + 1, k + a)}`,
      `the number in front is ${a > 0 ? "positive, so the curve opens up" : "negative, so the curve opens down"}`,
    ].join(" → "),
  };
}

/** Read a parabola: its vertex, its axis of symmetry, or its equation. */
export function readParabola(n: number): Card {
  let q = someParabola();
  if (n % 3 === 2) {
    while (Math.abs(q.h) === Math.abs(q.k)) q = someParabola();
    const { a, h, k } = q;
    const lead = a === 1 ? "" : a === -1 ? "-" : `${a}`;
    const flipped = a === 1 ? "-" : a === -1 ? "" : `${-a}`;
    const answer = `y = ${q.text}`;
    const wrong = [`y = ${lead}(${shift("x", -h)})²${plusTerm(k)}`, `y = ${flipped}(${shift("x", h)})²${plusTerm(k)}`, `y = ${lead}(${shift("x", h)})²${plusTerm(-k)}`];
    return {
      type: "multiple-choice",
      graph: { lines: [{ rel: answer, marks: [[h, k]] }] },
      prompt: "Which equation matches the parabola in the graph?",
      hint: "Read the vertex (h, k) first and match it to y = a(x − h)² + k. Then check which way the curve opens.",
      answer,
      choices: mcChoices(answer, wrong),
      traps: trapsFor(answer, [
        trap(wrong[0], "Check the sign in the bracket: (x − 2)² is centered at 2, and (x + 2)² at -2.", 0),
        trap(wrong[1], `The curve opens ${a > 0 ? "up, so the number in front is positive" : "down, so the number in front is negative"}.`, 1),
        trap(wrong[2], "Check the vertex's height: above the x-axis is positive, below it is negative.", 0),
      ]),
      explanation: `the vertex is ${at(h, k)}, so h = ${h} and k = ${k} → the curve opens ${a > 0 ? "up, so a is positive" : "down, so a is negative"} → the equation is ${answer}`,
    };
  }
  const { a, h, k, text } = q;
  const graph: ProblemGraph = { lines: [{ rel: `y = ${text}` }] };
  if (n % 3 === 1) {
    return {
      type: "numeric",
      graph,
      prompt: "The axis of symmetry of the parabola in the graph is the line x = k. What is k?",
      hint: "The axis of symmetry cuts the curve into two mirror halves, straight through the vertex.",
      answer: h,
      traps: trapsFor(h, [
        trap(k, "That is how high the vertex is. The axis of symmetry is an x-value.", 1),
        trap(-h, "Right distance from 0, wrong side. Left of 0 is negative.", 1),
        trap(0, "This curve is not centered on the y-axis. Find its turning point.", 0),
      ]),
      explanation: `the mirror line goes through the vertex, ${at(h, k)} → every point on that line has x = ${h}, so k = ${h}`,
    };
  }
  return {
    type: "numeric",
    answerForm: "point",
    graph,
    prompt: "What is the vertex of the parabola in the graph? Give its x and its y.",
    hint: `The vertex is the turning point, ${a > 0 ? "the lowest" : "the highest"} spot on this curve.`,
    answer: at(h, k),
    explanation: `the curve opens ${a > 0 ? "up, so the vertex is its lowest point" : "down, so the vertex is its highest point"} → that point is ${Math.abs(h)} ${h > 0 ? "right" : "left"} and ${Math.abs(k)} ${k > 0 ? "up" : "down"} from (0, 0) → the vertex is ${at(h, k)}`,
  };
}
