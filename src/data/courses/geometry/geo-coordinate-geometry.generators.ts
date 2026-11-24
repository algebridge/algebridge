import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, fmtNum, frac, lin, mcChoices, plusTerm, randInt, trapsFor, twoVar } from "@/lib/problem-utils";

/* ── Small helpers ─────────────────────────────────────────────────────── */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

/** A nonzero integer in [-max, max]. */
function nz(max: number): number {
  const v = randInt(1, max);
  return randInt(0, 1) === 0 ? v : -v;
}

const sgn = () => (randInt(0, 1) === 0 ? 1 : -1);

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${fmtNum(n)})` : fmtNum(n === 0 ? 0 : n));

/** A point as a student writes it: (3, -2). */
const pt = (x: number, y: number) => `(${fmtNum(x === 0 ? 0 : x)}, ${fmtNum(y === 0 ? 0 : y)})`;

/** A number squared, with brackets for a negative: 4 → "4²", -4 → "(-4)²". */
const sqd = (n: number) => `${par(n)}²`;

/** A slope written as a factor in a product: 2 → "2", -2 → "(-2)", 3/4 → "(3/4)". */
const factor = (t: string) => (/[/-]/.test(t) ? `(${t})` : t);

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

type Wrong = { value: string; why: string; step?: number };

/** The first three candidate wrong answers that are distinct and differ from the key. */
function wrongThree(answer: string, candidates: (Wrong | null)[]): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (!c) continue;
    if (sameChoice(c.value, answer)) continue;
    if (out.some((o) => sameChoice(o.value, c.value))) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  return out;
}

function mcCard(prompt: string, hint: string, answer: string, wrong: (Wrong | null)[], steps: string[]): PracticeProblem {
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

/** A card whose choices are a fixed set of words (Parallel / Perpendicular / Neither). */
function labelCard(prompt: string, hint: string, answer: string, labels: string[], whys: Record<string, { why: string; step: number }>, steps: string[]): PracticeProblem {
  const others = labels.filter((l) => l !== answer);
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, others),
    traps: trapsFor(answer, others.map((l) => trap(l, whys[l].why, whys[l].step))),
    explanation: steps.join(" → "),
  };
}

const isWholeOrHalf = (n: number) => Number.isInteger(n * 2);

/* ── Distance, midpoint, partitions ────────────────────────────────────── */

const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
  [7, 24, 25],
  [15, 20, 25],
];

/** Legs of a triple, in either order, each with a random sign. */
function tripleLegs(): { dx: number; dy: number; c: number } {
  const [a, b, c] = pick(TRIPLES);
  const flip = randInt(0, 1) === 0;
  return { dx: (flip ? b : a) * sgn(), dy: (flip ? a : b) * sgn(), c };
}

const PLACES: [string, string][] = [
  ["the library", "the park"],
  ["the school", "the pool"],
  ["the bus stop", "the gym"],
  ["the bakery", "the bike shop"],
  ["the clinic", "the stadium"],
];

function distanceProblem(round: boolean): PracticeProblem {
  let x1 = nz(8);
  let y1 = nz(8);
  let dx: number, dy: number, c: number;
  if (round) {
    do {
      dx = nz(9);
      dy = nz(9);
    } while (Number.isInteger(Math.sqrt(dx * dx + dy * dy)));
    c = Math.sqrt(dx * dx + dy * dy);
  } else {
    ({ dx, dy, c } = tripleLegs());
    if (Math.abs(x1 + dx) > 20) x1 = -x1;
    if (Math.abs(y1 + dy) > 20) y1 = -y1;
  }
  const x2 = x1 + dx;
  const y2 = y1 + dy;
  const s = dx * dx + dy * dy;
  const answer = round ? Math.round(c * 10) / 10 : c;
  const style = randInt(0, 5);
  let prompt: string;
  if (style === 0) prompt = `Find the distance between A${pt(x1, y1)} and B${pt(x2, y2)}.`;
  else if (style === 1) prompt = `Find the length of segment PQ with P${pt(x1, y1)} and Q${pt(x2, y2)}.`;
  else if (style === 2) {
    const [from, to] = pick(PLACES);
    prompt = `${pick(PROBLEM_NAMES)} walks in a straight line from ${from} at ${pt(x1, y1)} to ${to} at ${pt(x2, y2)} on a town map where each unit is 1 block. How many blocks long is the walk?`;
  } else if (style === 3) prompt = `A drone flies in a straight line from its launch pad at ${pt(x1, y1)} to a landing pad at ${pt(x2, y2)} on a map where each unit is 1 meter. How many meters does it fly?`;
  else if (style === 4) prompt = `A ferry sails straight from the dock at ${pt(x1, y1)} to an island port at ${pt(x2, y2)} on a lake map where each unit is 1 kilometer. How many kilometers is the trip?`;
  else prompt = `In a video game, a player at ${pt(x1, y1)} runs in a straight line to a flag at ${pt(x2, y2)}. Each unit on the map is 1 meter. How many meters does the player run?`;
  if (round) prompt += " Round to the nearest tenth.";
  const steps = [
    `horizontal change: ${x2} − ${par(x1)} = ${dx}`,
    `vertical change: ${y2} − ${par(y1)} = ${dy}`,
    `d² = ${sqd(dx)} + ${sqd(dy)} = ${dx * dx} + ${dy * dy} = ${s}`,
    round ? `d = √${s} ≈ ${c.toFixed(3)}, which rounds to ${answer.toFixed(1)}` : `d = √${s} = ${c}`,
  ];
  const chopped = Math.floor(c * 10) / 10;
  const added = Math.sqrt((x1 + x2) ** 2 + (y1 + y2) ** 2);
  return {
    id: "",
    type: "numeric",
    prompt,
    hint: "Find how far apart the points are across and up, then use the Pythagorean theorem: d = √((change in x)² + (change in y)²).",
    answer,
    ...(round ? { decimalPlaces: 1 } : {}),
    traps: trapsFor(answer, [
      trap(Math.abs(dx) + Math.abs(dy), "The straight path is the slanted side of a right triangle, not the trip across plus the trip up. Square the changes, add, then take the square root.", 2),
      trap(s, "That is d², the sum of the squares. Take its square root to get the distance.", 3),
      round && chopped !== answer ? trap(chopped, "Round to the nearest tenth: look at the hundredths digit and round up when it is 5 or more.", 3) : null,
      round ? trap(Math.round(added * 10) / 10, "Subtract the coordinates to find how far apart the points are. Adding them does not give a change.", 0) : null,
    ]),
    explanation: steps.join(" → "),
  };
}

function midpointProblem(): PracticeProblem {
  const x1 = randInt(-10, 10);
  const y1 = randInt(-10, 10);
  let x2: number, y2: number;
  do {
    x2 = randInt(-10, 10);
    y2 = randInt(-10, 10);
    // Mostly whole midpoints; a half now and then.
    if (randInt(0, 3) > 0) {
      if ((x1 + x2) % 2 !== 0) x2 += x2 < 10 ? 1 : -1;
      if ((y1 + y2) % 2 !== 0) y2 += y2 < 10 ? 1 : -1;
    }
  } while (x2 === x1 || y2 === y1 || x2 === 0 || y2 === 0 || x1 + x2 === 0 || y1 + y2 === 0);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const answer = pt(mx, my);
  const steps = [
    `add the x-coordinates: ${x1} + ${par(x2)} = ${x1 + x2}`,
    `halve: ${x1 + x2} ÷ 2 = ${fmtNum(mx)}`,
    `y-coordinates: (${y1} + ${par(y2)}) ÷ 2 = ${y1 + y2} ÷ 2 = ${fmtNum(my)}`,
    `midpoint ${answer}`,
  ];
  const mstyle = randInt(0, 4);
  const midPrompt =
    mstyle === 0
      ? `What is the midpoint (the point exactly halfway) of the segment from A${pt(x1, y1)} to B${pt(x2, y2)}?`
      : mstyle === 1
        ? `Two friends stand at ${pt(x1, y1)} and ${pt(x2, y2)} on a map of the park. They agree to meet at the point exactly halfway between them. Where do they meet?`
        : mstyle === 2
          ? `A zip line runs straight between two towers at ${pt(x1, y1)} and ${pt(x2, y2)} on a camp map. A rest platform goes exactly halfway along it. What are the coordinates of the platform?`
          : `A new cell tower will be built exactly halfway between two villages at ${pt(x1, y1)} and ${pt(x2, y2)} on a map. What are the coordinates of the tower?`;
  return mcCard(
    midPrompt,
    "The midpoint averages the endpoints: add the two x-coordinates and halve, then do the same with the y-coordinates.",
    answer,
    [
      { value: pt((x2 - x1) / 2, (y2 - y1) / 2), why: "The midpoint is the average of the endpoints, so add the coordinates. Subtracting gives half the change, not a point on the segment.", step: 0 },
      { value: pt(x1 + x2, y1 + y2), why: "After adding the coordinates, divide by 2 to find the average.", step: 1 },
      { value: pt(my, mx), why: "The x-coordinate comes first in a point. Check the order.", step: 3 },
      { value: pt(mx, -my), why: "Check the sign of the y-coordinate when you add the two y-values.", step: 2 },
      { value: pt(-mx, my), why: "Check the sign of the x-coordinate when you add the two x-values.", step: 0 },
      { value: pt(x2 - x1, y2 - y1), why: "That is the change from A to B. The midpoint averages the coordinates: add them and halve.", step: 0 },
    ],
    steps
  );
}

function endpointProblem(): PracticeProblem {
  const x1 = nz(9);
  const y1 = nz(9);
  const dx = nz(7);
  const dy = nz(7);
  const mx = x1 + dx;
  const my = y1 + dy;
  const bx = mx + dx;
  const by = my + dy;
  const answer = pt(bx, by);
  const steps = [
    `from A to M: x changes by ${mx} − ${par(x1)} = ${dx}, y changes by ${my} − ${par(y1)} = ${dy}`,
    `B is the same step past M: x = ${mx} + ${par(dx)} = ${bx}`,
    `y = ${my} + ${par(dy)} = ${by}`,
    `B${answer}`,
  ];
  const endPrompt =
    randInt(0, 2) === 0
      ? `M${pt(mx, my)} is the midpoint (the point exactly halfway) of segment AB, and A is at ${pt(x1, y1)}. What are the coordinates of B?`
      : randInt(0, 1) === 0
        ? `A delivery drone starts at A${pt(x1, y1)} on a map. Halfway along its straight route it passes M${pt(mx, my)}. What are the coordinates of its destination, B?`
        : `A hiking trail starts at a camp A${pt(x1, y1)} on a map. The trail runs straight, and a lake M${pt(mx, my)} is exactly halfway along it. What are the coordinates of the trail's end, B?`;
  return mcCard(
    endPrompt,
    "M is halfway, so B is as far past M as M is past A. Find the step from A to M, then take that same step again from M.",
    answer,
    [
      { value: pt((x1 + mx) / 2, (y1 + my) / 2), why: "M is the midpoint of AB, so B lies past M. Averaging A and M lands between them instead.", step: 1 },
      { value: pt(dx, dy), why: "That is the step from A to M. Add it to M to reach B.", step: 1 },
      { value: pt(x1 - dx, y1 - dy), why: "B is past M, on the other side from A. Take the step forward from M, not backward from A.", step: 1 },
      { value: pt(mx - dx, my + dy), why: "Check the sign of the x-step: keep its direction when you take it again.", step: 1 },
    ],
    steps
  );
}

const RATIOS: [number, number][] = [
  [1, 2],
  [2, 1],
  [1, 3],
  [3, 1],
  [2, 3],
  [3, 2],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
];

function partitionProblem(): PracticeProblem {
  const [a, b] = pick(RATIOS);
  const n = a + b;
  const x1 = randInt(-8, 8);
  const y1 = randInt(-8, 8);
  const dx = n * nz(3);
  const dy = n * nz(3);
  const ax = (dx * a) / n;
  const ay = (dy * a) / n;
  const answer = pt(x1 + ax, y1 + ay);
  const steps = [
    `AP : PB = ${a} : ${b} cuts AB into ${a} + ${b} = ${n} equal parts, and P is ${a} of them from A, so P is ${a}/${n} of the way`,
    `change from A to B: x changes by ${dx}, y changes by ${dy}`,
    `${a}/${n} of each change: ${a}/${n} × ${par(dx)} = ${ax} and ${a}/${n} × ${par(dy)} = ${ay}`,
    `start at A and add: (${x1} + ${par(ax)}, ${y1} + ${par(ay)}) = ${answer}`,
  ];
  const fA = a / b;
  const wrongFrac = isWholeOrHalf(x1 + dx * fA) && isWholeOrHalf(y1 + dy * fA) ? pt(x1 + dx * fA, y1 + dy * fA) : null;
  return mcCard(
    randInt(0, 2) === 0
      ? `Point P is on segment AB, from A${pt(x1, y1)} to B${pt(x1 + dx, y1 + dy)}, so that AP : PB = ${a} : ${b} (AP is ${a} ${a === 1 ? "part" : "parts"} and PB is ${b} ${b === 1 ? "part" : "parts"}). What are the coordinates of P?`
      : randInt(0, 1) === 0
        ? `A trail runs straight from a trailhead at A${pt(x1, y1)} to a lookout at B${pt(x1 + dx, y1 + dy)}. A water station P is on the trail so that AP : PB = ${a} : ${b} (AP is ${a} ${a === 1 ? "part" : "parts"} and PB is ${b} ${b === 1 ? "part" : "parts"}). Where is P?`
        : `A cable runs straight from a pole at A${pt(x1, y1)} to a pole at B${pt(x1 + dx, y1 + dy)} on a map. A sensor P sits on it so that AP : PB = ${a} : ${b} (AP is ${a} ${a === 1 ? "part" : "parts"} and PB is ${b} ${b === 1 ? "part" : "parts"}). What are the coordinates of P?`,
    `The ratio ${a} : ${b} splits AB into ${n} equal parts. P is ${a} of those parts from A, so move ${a}/${n} of the way from A toward B.`,
    answer,
    [
      { value: pt(x1 + (dx * b) / n, y1 + (dy * b) / n), why: `AP is the first number in the ratio, so P is ${a} parts from A. Measuring those parts from B puts P on the wrong side.`, step: 0 },
      wrongFrac ? { value: wrongFrac, why: `The ratio ${a} : ${b} compares the two pieces. As a fraction of the whole segment it is ${a} out of ${a} + ${b} parts.`, step: 0 } : null,
      { value: pt(ax, ay), why: "That is how far P is from A. Add it to A's coordinates to get the point.", step: 3 },
      { value: pt(x1 + dx / 2, y1 + dy / 2), why: "That is the midpoint. P splits AB in the given ratio, which is not 1 : 1.", step: 0 },
      { value: pt(x1 - ax, y1 - ay), why: "Move from A toward B, in the same direction as the change from A to B.", step: 3 },
    ],
    steps
  );
}

function perimeterProblem(): PracticeProblem {
  const { dx, dy, c } = tripleLegs();
  const x = randInt(-8, 4);
  const y = randInt(-8, 4);
  if (randInt(0, 1) === 0) {
    // Right triangle: AB level, AC vertical, BC slanted.
    const p = Math.abs(dx);
    const q = Math.abs(dy);
    const B = [x + dx, y];
    const C = [x, y + dy];
    const answer = p + q + c;
    const steps = [
      `AB is level: the x-values ${x} and ${B[0]} are ${p} apart`,
      `AC is vertical: the y-values ${y} and ${C[1]} are ${q} apart`,
      `BC is slanted: √(${p}² + ${q}²) = √${p * p + q * q} = ${c}`,
      `perimeter = ${p} + ${q} + ${c} = ${answer}`,
    ];
    return {
      id: "",
      type: "numeric",
      prompt:
        randInt(0, 2) === 0
          ? `Find the perimeter (the distance around) of triangle ABC with A${pt(x, y)}, B${pt(B[0], B[1])} and C${pt(C[0], C[1])}.`
          : `A triangular garden has corners at A${pt(x, y)}, B${pt(B[0], B[1])} and C${pt(C[0], C[1])} on a map where each unit is 1 meter. How many meters of fence go around it?`,
      hint: "Perimeter is the sum of the side lengths. A level or vertical side is a simple difference; a slanted side needs the distance formula.",
      answer,
      traps: trapsFor(answer, [
        trap(p + q, "A triangle has three sides. Add the slanted side BC too.", 3),
        trap(2 * (p + q), "The slanted side is shorter than going across and then up. Use the distance formula for BC.", 2),
        trap((p * q) / 2, "That is the area. Perimeter adds the three side lengths.", 3),
      ]),
      explanation: steps.join(" → "),
    };
  }
  // Parallelogram: AB and DC level, BC and DA slanted.
  const w = randInt(3, 10);
  const B = [x + w, y];
  const C = [x + w + dx, y + dy];
  const D = [x + dx, y + dy];
  const answer = 2 * w + 2 * c;
  const steps = [
    `AB is level: the x-values ${x} and ${B[0]} are ${w} apart, and DC is level and ${w} long too`,
    `BC: x changes by ${dx}, y by ${dy}, so BC = √(${sqd(dx)} + ${sqd(dy)}) = √${dx * dx + dy * dy} = ${c}`,
    `DA has the same changes, so DA = ${c}`,
    `perimeter = ${w} + ${c} + ${w} + ${c} = ${answer}`,
  ];
  return {
    id: "",
    type: "numeric",
    prompt:
      randInt(0, 2) === 0
        ? `Find the perimeter (the distance around) of quadrilateral ABCD with A${pt(x, y)}, B${pt(B[0], B[1])}, C${pt(C[0], C[1])} and D${pt(D[0], D[1])}.`
        : `A field shaped like a parallelogram has corners at A${pt(x, y)}, B${pt(B[0], B[1])}, C${pt(C[0], C[1])} and D${pt(D[0], D[1])} on a map where each unit is 1 meter. How many meters is the walk around its edge?`,
    hint: "Find all four side lengths and add them. Level sides are a simple difference; slanted sides need the distance formula.",
    answer,
    traps: trapsFor(answer, [
      trap(2 * w + 2 * (Math.abs(dx) + Math.abs(dy)), "A slanted side is shorter than going across and then up. Use the distance formula for BC and DA.", 1),
      trap(w + c, "A quadrilateral has four sides. Add all of them.", 3),
      trap(2 * w + 2 * Math.abs(dy), "The vertical change is not the length of a slanted side. Use both changes in the distance formula.", 1),
    ]),
    explanation: steps.join(" → "),
  };
}

/* ── Parallel and perpendicular ────────────────────────────────────────── */

type Slope = { n: number; d: number };

const INT_SLOPES: Slope[] = [2, 3, 4, 5, -2, -3, -4, -5].map((n) => ({ n, d: 1 }));
const FRAC_SLOPES: Slope[] = [
  [1, 2],
  [-1, 2],
  [2, 3],
  [-2, 3],
  [3, 4],
  [-3, 4],
  [1, 3],
  [-1, 3],
  [3, 2],
  [-3, 2],
  [4, 3],
  [-4, 3],
  [5, 2],
  [-5, 2],
].map(([n, d]) => ({ n, d }));

const sText = (s: Slope) => frac(s.n, s.d);
/** The opposite reciprocal, denominator kept positive. */
const perpOf = (s: Slope): Slope => (s.n < 0 ? { n: s.d, d: -s.n } : { n: -s.d, d: s.n });

/** Ax + By = C with slope n/d, A kept positive. */
function standardForm(s: Slope, C: number): { text: string; A: number; B: number; C: number } {
  let A = -s.n;
  let B = s.d;
  if (A < 0) {
    A = -A;
    B = -B;
    C = -C;
  }
  return { text: `${twoVar(A, B)} = ${C}`, A, B, C };
}

const slopeStep = (f: { text: string; A: number; B: number }, s: Slope) => `${f.text} has slope −A ÷ B = −${f.A} ÷ ${par(f.B)} = ${sText(s)}`;

/** How a line is described in a prompt, and the step that reads its slope. */
function describeLine(s: Slope): { text: string; step: string } {
  const form = s.d === 1 ? randInt(0, 2) : randInt(1, 2);
  if (form === 0) {
    const b = nz(9);
    return { text: `the line y = ${lin(s.n, b)}`, step: `y = ${lin(s.n, b)} is in slope-intercept form, so its slope is ${sText(s)}` };
  }
  if (form === 1) {
    const f = standardForm(s, nz(12));
    return { text: `the line ${f.text}`, step: slopeStep(f, s) };
  }
  const k = randInt(1, 2);
  const x1 = randInt(-6, 6);
  const y1 = randInt(-6, 6);
  const x2 = x1 + s.d * k;
  const y2 = y1 + s.n * k;
  return {
    text: `the line through ${pt(x1, y1)} and ${pt(x2, y2)}`,
    step: `slope = (${y2} − ${par(y1)}) ÷ (${x2} − ${par(x1)}) = ${s.n * k} ÷ ${s.d * k} = ${sText(s)}`,
  };
}

function slopeChoiceProblem(): PracticeProblem {
  const s = pick(randInt(0, 1) === 0 ? INT_SLOPES : FRAC_SLOPES);
  const parallel = randInt(0, 2) === 0;
  const line = describeLine(s);
  const p = perpOf(s);
  const answer = parallel ? sText(s) : sText(p);
  const steps = [
    line.step,
    parallel ? "parallel lines have the same slope" : `a perpendicular slope is the opposite reciprocal: flip ${sText(s)} and change its sign`,
    `the slope is ${answer}`,
  ];
  return mcCard(
    randInt(0, 2) === 0
      ? `What is the slope of a line ${parallel ? "parallel" : "perpendicular"} to ${line.text}? (${parallel ? "Parallel lines never meet." : "Perpendicular lines cross at a right angle."})`
      : `A road on a map is ${line.text}. A new road ${parallel ? "must never meet it (it is parallel to it)" : "must cross it at a right angle (it is perpendicular to it)"}. What slope should the new road have?`,
    parallel ? "Find the slope of the given line first. Parallel lines never meet, so they rise at the same rate." : "Find the slope of the given line first. A perpendicular slope is its opposite reciprocal: flip the fraction and change the sign.",
    answer,
    parallel
      ? [
          { value: sText(p), why: "That is the perpendicular slope. Parallel lines keep the same slope.", step: 1 },
          { value: frac(-s.n, s.d), why: "Parallel lines have the same slope, sign included.", step: 1 },
          { value: frac(s.d, s.n), why: "Parallel lines have the same slope. Flipping the fraction is for perpendicular lines.", step: 1 },
        ]
      : [
          { value: sText(s), why: "Lines with the same slope are parallel. A perpendicular slope is flipped and has the opposite sign.", step: 1 },
          { value: frac(s.d, s.n), why: "Flipping is half of it. A perpendicular slope also has the opposite sign.", step: 1 },
          { value: frac(-s.n, s.d), why: "Changing the sign is half of it. A perpendicular slope is also flipped.", step: 1 },
        ],
    steps
  );
}

function perpSlopeNumeric(): PracticeProblem {
  const s = pick([...INT_SLOPES, ...FRAC_SLOPES]);
  const k = randInt(1, 2) * sgn();
  const x1 = randInt(-7, 7);
  const y1 = randInt(-7, 7);
  const x2 = x1 + s.d * k;
  const y2 = y1 + s.n * k;
  const p = perpOf(s);
  const answer = p.n / p.d;
  const steps = [
    `slope of k = (${y2} − ${par(y1)}) ÷ (${x2} − ${par(x1)}) = ${y2 - y1} ÷ ${par(x2 - x1)} = ${sText(s)}`,
    `flip ${sText(s)} and change its sign: ${sText(p)}`,
    `check: ${factor(sText(s))} × ${factor(sText(p))} = -1`,
  ];
  return {
    id: "",
    type: "numeric",
    prompt: `A straight road on a town map passes through ${pt(x1, y1)} and ${pt(x2, y2)}. A new road must cross it at a right angle. What slope should the new road have? Write a fraction if it is not a whole number.`,
    hint: "Find the slope of k as rise over run. Then take its opposite reciprocal: flip it and change the sign.",
    answer,
    traps: trapsFor(answer, [
      trap(s.n / s.d, "That is the slope of k. A perpendicular line has the opposite reciprocal slope.", 1),
      trap(s.d / s.n, "Flipping is half of it. A perpendicular slope also has the opposite sign.", 1),
      trap(-s.n / s.d, "Changing the sign is half of it. A perpendicular slope is also flipped.", 1),
    ]),
    explanation: steps.join(" → "),
  };
}

function parallelThroughPoint(): PracticeProblem {
  const m = pick([1, 2, 3, 4, -1, -2, -3, -4]);
  const c = nz(9);
  let x0: number, y0: number, b: number;
  do {
    x0 = nz(6);
    y0 = nz(9);
    b = y0 - m * x0;
  } while (b === c || Math.abs(b) > 20);
  const slopeForm = randInt(0, 1) === 0;
  const given = slopeForm ? `y = ${lin(m, c)}` : standardForm({ n: m, d: 1 }, c).text;
  const answer = `y = ${lin(m, b)}`;
  const steps = [
    slopeForm ? `the given line has slope ${m}, so the new line has slope ${m}` : `${given} is y = ${lin(m, c)}, slope ${m}, so the new line has slope ${m}`,
    `put in the point: ${y0} = ${m} × ${par(x0)} + b`,
    `${y0} = ${m * x0} + b, so b = ${y0} − ${par(m * x0)} = ${b}`,
    answer,
  ];
  const perp = m === 1 || m === -1 ? -m : null;
  return mcCard(
    randInt(0, 2) === 0
      ? `Which line passes through ${pt(x0, y0)} and is parallel to ${given}? (Parallel lines never meet.)`
      : `A road on a map is the line ${given}. A bike path never meets it (it is parallel) and passes through the park at ${pt(x0, y0)}. Which line is the bike path?`,
    "A parallel line keeps the same slope. Put the point into y = mx + b with that slope to find b.",
    answer,
    [
      { value: `y = ${lin(m, c)}`, why: "That is the given line itself. The new line has the same slope and must pass through the point, so find its own b.", step: 2 },
      { value: `y = ${lin(m, y0 + m * x0)}`, why: "To get b alone, subtract m times x from y. Check the sign.", step: 2 },
      { value: `y = ${lin(m, y0)}`, why: "b is where the line crosses the y-axis, at x = 0. The point's y-value is not b unless its x is 0.", step: 1 },
      perp !== null ? { value: `y = ${lin(perp, y0 - perp * x0)}`, why: "That line is perpendicular. A parallel line keeps the same slope.", step: 0 } : null,
      { value: `y = ${lin(-m, y0 + m * x0)}`, why: "A parallel line keeps the same slope, sign included.", step: 0 },
    ],
    steps
  );
}

function perpendicularThroughPoint(): PracticeProblem {
  const k = randInt(1, 4);
  const gs = sgn();
  const g: Slope = { n: gs, d: k };
  const m = -gs * k;
  const C = nz(10);
  const f = standardForm(g, C);
  const given = k === 1 ? `y = ${lin(gs, C)}` : f.text;
  let x0: number, y0: number, b: number;
  do {
    x0 = nz(5);
    y0 = nz(9);
    b = y0 - m * x0;
  } while (Math.abs(b) > 24);
  const answer = `y = ${lin(m, b)}`;
  const gText = sText(g);
  const steps = [
    k === 1 ? `the given line has slope ${gText}` : slopeStep(f, g),
    `a perpendicular slope is the opposite reciprocal of ${gText}: ${m}`,
    `put in the point: ${y0} = ${m} × ${par(x0)} + b, so b = ${y0} − ${par(m * x0)} = ${b}`,
    answer,
  ];
  return mcCard(
    randInt(0, 2) === 0
      ? `Which line passes through ${pt(x0, y0)} and is perpendicular to ${given}? (Perpendicular lines cross at a right angle.)`
      : `A road on a map is the line ${given}. A new street crosses it at a right angle (it is perpendicular) and passes through the school at ${pt(x0, y0)}. Which line is the street?`,
    "Find the given line's slope, then flip it and change its sign. Put the point into y = mx + b with the new slope to find b.",
    answer,
    [
      { value: `y = ${lin(-m, y0 + m * x0)}`, why: "Flipping is half of it. A perpendicular slope also has the opposite sign.", step: 1 },
      { value: `y = ${lin(m, y0 + m * x0)}`, why: "To get b alone, subtract m times x from y. Check the sign.", step: 2 },
      { value: `y = ${lin(m, y0)}`, why: "b is where the line crosses the y-axis, at x = 0. The point's y-value is not b unless its x is 0.", step: 2 },
      k === 1 ? { value: `y = ${lin(m, C)}`, why: "The new line has its own b, found from the point it passes through.", step: 2 } : null,
      { value: `y = ${lin(-m, y0 - m * x0)}`, why: "Flipping is half of it. A perpendicular slope also has the opposite sign.", step: 1 },
    ],
    steps
  );
}

const PAIR_LABELS = ["Parallel", "Perpendicular", "Neither"];

function classifyPair(): PracticeProblem {
  const s1 = pick([...INT_SLOPES, { n: 1, d: 1 }, { n: -1, d: 1 }]);
  const want = randInt(0, 2);
  let s2: Slope;
  if (want === 0) s2 = s1;
  else if (want === 1) s2 = perpOf(s1);
  else {
    // Near misses: flipped without the sign change, sign changed without the flip, or just another slope.
    const opts: Slope[] = [
      { n: s1.n > 0 ? 1 : -1, d: Math.abs(s1.n) },
      { n: -s1.n, d: 1 },
      { n: s1.n + (s1.n > 0 ? 1 : -1), d: 1 },
    ].filter((o) => o.n * s1.n !== -o.d * s1.d && o.n * s1.d !== s1.n * o.d);
    s2 = pick(opts);
  }
  const b1 = nz(8);
  let C = nz(12);
  let f = standardForm(s2, C);
  // Never the same line twice.
  while (want === 0 && f.C / f.B === b1) f = standardForm(s2, ++C);
  const answer = PAIR_LABELS[want];
  const l1 = `y = ${lin(s1.n, b1)}`;
  const m1 = sText(s1);
  const m2 = sText(s2);
  const compare =
    want === 0
      ? "the slopes are equal and the lines are different, so they are parallel"
      : want === 1
        ? `${factor(m1)} × ${factor(m2)} = -1, so they are perpendicular`
        : "the slopes are not equal and their product is not -1, so the lines are neither";
  const steps = [`${l1} has slope ${m1}`, slopeStep(f, s2), compare];
  return labelCard(
    randInt(0, 2) === 0
      ? `Are the lines ${l1} and ${f.text} parallel (never meet), perpendicular (cross at a right angle), or neither?`
      : `Two roads on a map are the lines ${l1} and ${f.text}. Do they never meet (parallel), cross at a right angle (perpendicular), or neither?`,
    "Find both slopes. Equal slopes mean parallel. Slopes that multiply to -1 (opposite reciprocals) mean perpendicular.",
    answer,
    PAIR_LABELS,
    {
      Parallel: { why: "Parallel lines need equal slopes, the same sign and size. Compare the two slopes again.", step: 2 },
      Perpendicular: { why: "Perpendicular slopes multiply to -1: one is the other flipped with its sign changed. Multiply the two slopes to test.", step: 2 },
      Neither: { why: "Compare the slopes: equal means parallel, and a product of -1 means perpendicular.", step: 2 },
    },
    steps
  );
}

const QUAD_LABELS = ["A rectangle", "A parallelogram that is not a rectangle", "Not a parallelogram"];

function slopePhrase(name: string, dx: number, dy: number): string {
  if (dx === 0) return `${name} is vertical`;
  if (dy === 0) return `${name} is level (slope 0)`;
  return `slope of ${name} = ${frac(dy, dx)}`;
}

function quadProblem(): PracticeProblem {
  const want = randInt(0, 2);
  const a = randInt(1, 5);
  const b = randInt(-3, 3);
  let v: [number, number];
  if (want === 0) {
    const k = randInt(1, 2);
    v = [b === 0 ? 0 : -b * k, a * k];
  } else {
    do {
      v = [randInt(-3, 3), randInt(1, 5)];
    } while (v[0] * a + v[1] * b === 0 || a * v[1] - b * v[0] === 0);
  }
  const A: [number, number] = [randInt(-6, 2), randInt(-6, 0)];
  const B: [number, number] = [A[0] + a, A[1] + b];
  const C: [number, number] = [B[0] + v[0], B[1] + v[1]];
  const D: [number, number] = want === 2 ? [A[0] + v[0] - a, A[1] + v[1] - b] : [A[0] + v[0], A[1] + v[1]];
  const answer = QUAD_LABELS[want];
  const sides = [
    `${slopePhrase("AB", a, b)}, ${slopePhrase("DC", C[0] - D[0], C[1] - D[1])}`,
    `${slopePhrase("BC", v[0], v[1])}, ${slopePhrase("AD", D[0] - A[0], D[1] - A[1])}`,
  ];
  let steps: string[];
  if (want === 2) steps = [...sides, "AB and DC are parallel, BC and AD are not, so only one pair of opposite sides is parallel: not a parallelogram"];
  else {
    const corner =
      want === 0
        ? b === 0
          ? "AB is level and BC is vertical, so the corner at B is a right angle: a rectangle"
          : `${factor(frac(b, a))} × ${factor(frac(v[1], v[0]))} = -1, so AB ⊥ BC and the corner at B is a right angle: a rectangle`
        : "the slopes of AB and BC do not multiply to -1, and they are not one level and one vertical, so the corners are not right angles";
    steps = [...sides, "both pairs of opposite sides are parallel, so ABCD is a parallelogram", corner];
  }
  return labelCard(
    randInt(0, 2) === 0
      ? `Quadrilateral ABCD has vertices A${pt(...A)}, B${pt(...B)}, C${pt(...C)} and D${pt(...D)}. Use slopes to decide which name fits best.`
      : `A plot of land has corners A${pt(...A)}, B${pt(...B)}, C${pt(...C)} and D${pt(...D)} on a map. Use the slopes of its sides to decide what shape the plot is.`,
    "Find the slopes of all four sides. Both pairs of opposite sides parallel means a parallelogram. If neighboring sides are also perpendicular, it is a rectangle.",
    answer,
    QUAD_LABELS,
    {
      "A rectangle": { why: "A rectangle needs right angles: neighboring sides whose slopes multiply to -1. Test AB and BC.", step: want === 2 ? 2 : 3 },
      "A parallelogram that is not a rectangle": { why: want === 0 ? "Check the corners too: multiply the slopes of AB and BC." : "A parallelogram needs both pairs of opposite sides parallel. Compare BC with AD.", step: want === 0 ? 3 : 1 },
      "Not a parallelogram": { why: "Compare each pair of opposite sides: AB with DC, and BC with AD.", step: 1 },
    },
    steps
  );
}

/* ── Circles ───────────────────────────────────────────────────────────── */

/** (x − h)² written the way a student does: h = 3 → "(x − 3)²", h = -3 → "(x + 3)²", h = 0 → "x²". */
function sq(v: string, h: number): string {
  if (h === 0) return `${v}²`;
  return h > 0 ? `(${v} − ${h})²` : `(${v} + ${-h})²`;
}

const circleEq = (h: number, k: number, rr: number) => `${sq("x", h)} + ${sq("y", k)} = ${rr}`;

/** A center: mostly nonzero coordinates, now and then a 0, never both. */
function center(): [number, number] {
  const cc = () => (randInt(0, 7) === 0 ? 0 : nz(9));
  let h: number, k: number;
  do {
    h = cc();
    k = cc();
  } while (h === 0 && k === 0);
  return [h, k];
}

/** How one bracket gives its coordinate: "(x − 3)² gives h = 3", "(x + 4)² is (x − (-4))², so h = -4". */
function readPart(v: string, c: number): string {
  const name = v === "x" ? "h" : "k";
  if (c > 0) return `${sq(v, c)} matches (${v} − ${name})² with ${name} = ${c}`;
  return `${sq(v, c)} is (${v} − ${par(c)})², so ${name} = ${c}`;
}

function readCenter(): PracticeProblem {
  const [h, k] = center();
  const r = randInt(2, 12);
  const answer = pt(h, k);
  const steps = [
    "match the form (x − h)² + (y − k)² = r²; the center is (h, k)",
    readPart("x", h),
    readPart("y", k),
    `center ${answer}`,
  ];
  return mcCard(
    randInt(0, 1) === 0
      ? `What is the center of the circle ${circleEq(h, k, r * r)}?`
      : `A sprinkler's watering circle on a lawn map is ${circleEq(h, k, r * r)}. Where is the sprinkler (the center of the circle)?`,
    "In (x − h)² + (y − k)² = r², the center is (h, k). The numbers in the brackets show up with the opposite sign.",
    answer,
    [
      { value: pt(-h, -k), why: "The form subtracts h and k. A plus sign in the bracket means a negative coordinate, and a minus sign means a positive one.", step: 1 },
      { value: pt(-h, k), why: "Check the x-coordinate: the form is x − h, so read the sign carefully.", step: 1 },
      { value: pt(h, -k), why: "Check the y-coordinate: the form is y − k, so read the sign carefully.", step: 2 },
      { value: pt(k, h), why: "The x-coordinate comes first: it is the number with x.", step: 3 },
    ],
    steps
  );
}

function readRadius(): PracticeProblem {
  const [h, k] = center();
  const r = randInt(2, 12);
  const diameter = randInt(0, 2) === 0;
  const answer = diameter ? 2 * r : r;
  const steps = [`the right side is r², so r² = ${r * r}`, `r = √${r * r} = ${r}`, ...(diameter ? [`diameter = 2r = 2 × ${r} = ${2 * r}`] : [])];
  return {
    id: "",
    type: "numeric",
    prompt:
      randInt(0, 1) === 0
        ? `What is the ${diameter ? "diameter" : "radius"} of the circle ${circleEq(h, k, r * r)}?`
        : `A phone tower's range on a map is the circle ${circleEq(h, k, r * r)} (each unit is 1 kilometer). ${diameter ? "How wide is the range from edge to edge, in kilometers (the diameter)?" : "How far does the signal reach, in kilometers (the radius)?"}`,
    hint: diameter ? "The number on the right is r², the radius squared. Take its square root, then double it for the diameter." : "The number on the right is r², the radius squared. Take its square root.",
    answer,
    traps: trapsFor(answer, [
      trap(r * r, "The right side is the radius squared. Take the square root.", 1),
      trap((r * r) / 2, "The right side is r², so take its square root. Halving does not undo squaring.", 1),
      diameter ? trap(r, "That is the radius. The diameter goes all the way across, twice the radius.", 2) : trap(2 * r, "That is the diameter. The radius is the square root of the right side.", 1),
    ]),
    explanation: steps.join(" → "),
  };
}

function writeFromRadius(): PracticeProblem {
  const [h, k] = center();
  const r = randInt(2, 11);
  const answer = circleEq(h, k, r * r);
  const steps = [
    h > 0 && k > 0
      ? `put h = ${h} and k = ${k} into (x − h)² + (y − k)²: ${sq("x", h)} + ${sq("y", k)}`
      : `put h = ${h} and k = ${k} into (x − h)² + (y − k)²: (x − ${par(h)})² + (y − ${par(k)})², which is ${sq("x", h)} + ${sq("y", k)}`,
    `the right side is r² = ${r}² = ${r * r}`,
    answer,
  ];
  return mcCard(
    randInt(0, 2) === 0
      ? `Which is an equation of the circle with center ${pt(h, k)} and radius ${r}?`
      : `A sprinkler at ${pt(h, k)} on a lawn map waters everything within ${r} feet (each unit is 1 foot). Which equation gives the edge of the watered circle?`,
    "Use (x − h)² + (y − k)² = r². Subtract each center coordinate inside its bracket, and square the radius.",
    answer,
    [
      { value: circleEq(-h, -k, r * r), why: "The form subtracts the center coordinates, so each sign in the brackets is the opposite of the center's sign.", step: 0 },
      { value: circleEq(h, k, r), why: "The right side is the radius squared.", step: 1 },
      { value: circleEq(-h, -k, r), why: "Two slips: the signs in the brackets are the opposite of the center's, and the radius must be squared.", step: 0 },
      { value: circleEq(h, k, 2 * r), why: "Squaring a number multiplies it by itself, not by 2.", step: 1 },
    ],
    steps
  );
}

function writeFromPoint(): PracticeProblem {
  const [h, k] = center();
  let dx: number, dy: number;
  do {
    dx = randInt(-6, 6);
    dy = randInt(-6, 6);
  } while (dx === 0 || dy === 0);
  const px = h + dx;
  const py = k + dy;
  const rr = dx * dx + dy * dy;
  const answer = circleEq(h, k, rr);
  const steps = [
    `the radius runs from the center to the point: x goes from ${h} to ${px}, a change of ${dx}, and y goes from ${k} to ${py}, a change of ${dy}`,
    `r² = ${sqd(dx)} + ${sqd(dy)} = ${dx * dx} + ${dy * dy} = ${rr}`,
    `center ${pt(h, k)} gives ${sq("x", h)} + ${sq("y", k)}`,
    answer,
  ];
  const r = Math.sqrt(rr);
  return mcCard(
    randInt(0, 2) === 0
      ? `A circle has center ${pt(h, k)} and passes through ${pt(px, py)}. Which is its equation?`
      : `A phone tower stands at ${pt(h, k)} on a map. Its signal reaches exactly as far as a house at ${pt(px, py)}. Which equation gives the edge of the tower's range?`,
    "The radius is the distance from the center to the point. You need r², so square the two changes and add them; no square root needed.",
    answer,
    [
      { value: circleEq(h, k, Math.abs(dx) + Math.abs(dy)), why: "r² is the sum of the squared changes, not the sum of the changes.", step: 1 },
      { value: circleEq(-h, -k, rr), why: "The form subtracts the center coordinates, so each sign in the brackets is the opposite of the center's sign.", step: 2 },
      { value: circleEq(px, py, rr), why: "The point is on the circle, not at its center. Use the center in the brackets.", step: 2 },
      Number.isInteger(r) ? { value: circleEq(h, k, r), why: "The right side is r², the radius squared.", step: 1 } : null,
      { value: circleEq(h, k, 2 * rr), why: "Add the two squared changes once: that sum is r².", step: 1 },
    ],
    steps
  );
}

/** x² − 2hx + y² − 2ky + F = 0, or with the constant moved to the right. */
function generalForm(h: number, k: number, r: number): { eq: string; R: number; grouped: string } {
  const D = -2 * h;
  const E = -2 * k;
  const F = h * h + k * k - r * r;
  const R = -F;
  const right = F === 0 || randInt(0, 1) === 0;
  const eq = right ? `x²${plusTerm(D, "x")} + y²${plusTerm(E, "y")} = ${R}` : `x²${plusTerm(D, "x")} + y²${plusTerm(E, "y")}${plusTerm(F)} = 0`;
  return { eq, R, grouped: `(x²${plusTerm(D, "x")}) + (y²${plusTerm(E, "y")}) = ${R}` };
}

function completeSquareSteps(h: number, k: number, r: number, g: { R: number; grouped: string }): string[] {
  return [
    `group the x terms and the y terms, constant on the right: ${g.grouped}`,
    `half of ${-2 * h} is ${-h}, squared is ${h * h}; half of ${-2 * k} is ${-k}, squared is ${k * k}`,
    `add both to each side: ${sq("x", h)} + ${sq("y", k)} = ${g.R} + ${h * h} + ${k * k} = ${r * r}`,
    `center ${pt(h, k)}, radius √${r * r} = ${r}`,
  ];
}

function completeSquareChoice(): PracticeProblem {
  const h = nz(6);
  const k = nz(6);
  const r = randInt(2, 9);
  const g = generalForm(h, k, r);
  const answer = `center ${pt(h, k)}, radius ${r}`;
  const sR = g.R > 0 && Number.isInteger(Math.sqrt(g.R)) ? Math.sqrt(g.R) : null;
  return mcCard(
    randInt(0, 2) === 0
      ? `Complete the square to find the center and radius of the circle ${g.eq}.`
      : `A radar's range on a map is the circle ${g.eq}. Complete the square to find where the radar is (the center) and how far it reaches (the radius).`,
    "Group the x terms and the y terms. Add (half the x-coefficient)² and (half the y-coefficient)² to both sides, then read (x − h)² + (y − k)² = r².",
    answer,
    [
      { value: `center ${pt(-h, -k)}, radius ${r}`, why: "x² − 2hx completes to (x − h)², so each center coordinate is half its coefficient with the sign changed.", step: 1 },
      { value: `center ${pt(h, k)}, radius ${r * r}`, why: "The right side after completing the square is r². Take its square root.", step: 3 },
      sR !== null && sR !== r ? { value: `center ${pt(h, k)}, radius ${sR}`, why: "Whatever you add to the left side, add to the right side too.", step: 2 } : null,
      { value: `center ${pt(-h, -k)}, radius ${r * r}`, why: "Two slips: each center coordinate is half its coefficient with the sign changed, and the right side is r², not r.", step: 1 },
    ],
    completeSquareSteps(h, k, r, g)
  );
}

function completeSquareRadius(): PracticeProblem {
  const h = nz(6);
  const k = nz(6);
  const r = randInt(2, 9);
  const g = generalForm(h, k, r);
  const sR = g.R > 0 ? Math.sqrt(g.R) : NaN;
  return {
    id: "",
    type: "numeric",
    prompt:
      randInt(0, 2) === 0
        ? `What is the radius of the circle ${g.eq}?`
        : `A radio tower's range on a map is the circle ${g.eq} (each unit is 1 kilometer). How far does the signal reach, in kilometers (the radius)?`,
    hint: "Complete the square for x and for y, adding the same amounts to the right side. The right side is then r².",
    answer: r,
    traps: trapsFor(r, [
      trap(r * r, "After completing the square the right side is r². Take its square root.", 3),
      Number.isInteger(sR) ? trap(sR, "Whatever you add to the left side to complete the squares, add to the right side too.", 2) : null,
      trap(Math.abs(h) + Math.abs(k), "The center does not give the radius. Complete the square and read r² on the right.", 3),
      trap((r * r) / 2, "The right side is r², so take its square root. Halving does not undo squaring.", 3),
    ]),
    explanation: completeSquareSteps(h, k, r, g).join(" → "),
  };
}

const PLACE_LABELS = ["Inside", "On the circle", "Outside"];

function pointPlace(): PracticeProblem {
  const [h, k] = center();
  let dx: number, dy: number;
  do {
    dx = randInt(-6, 6);
    dy = randInt(-6, 6);
  } while (dx * dx + dy * dy < 5 || dx === 0 || dy === 0);
  const d2 = dx * dx + dy * dy;
  const want = randInt(0, 2);
  const rr = want === 1 ? d2 : want === 0 ? d2 + randInt(1, 10) : d2 - randInt(1, 4);
  const px = h + dx;
  const py = k + dy;
  const answer = PLACE_LABELS[want];
  const steps = [
    `put the point into the left side: (${px} − ${par(h)})² + (${py} − ${par(k)})²`,
    `= ${sqd(dx)} + ${sqd(dy)} = ${d2}`,
    `compare with r² = ${rr}: ${d2} ${want === 1 ? "=" : want === 0 ? "<" : ">"} ${rr}, so the point is ${want === 1 ? "on the circle" : want === 0 ? "inside" : "outside"}`,
  ];
  return labelCard(
    randInt(0, 2) === 0
      ? `Is the point ${pt(px, py)} inside, on, or outside the circle ${circleEq(h, k, rr)}?`
      : `A phone tower's range on a map is the circle ${circleEq(h, k, rr)}. A house is at ${pt(px, py)}. Is the house inside the circle (it gets signal), on the circle, or outside the circle?`,
    "The left side is the squared distance from the center. Put the point in and compare with r²: smaller is inside, equal is on, bigger is outside.",
    answer,
    PLACE_LABELS,
    {
      Inside: { why: "Inside means the squared distance from the center is less than r². Compare the two numbers again.", step: 2 },
      "On the circle": { why: "On the circle means the point makes the left side exactly equal to r².", step: 2 },
      Outside: { why: "Outside means the squared distance from the center is more than r². Compare the two numbers again.", step: 2 },
    },
    steps
  );
}

/* ── The generators ────────────────────────────────────────────────────── */

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-distance-midpoint": (seeds) =>
    fillToCount("geo-distance-midpoint", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) return distanceProblem(false);
      if (kind === 1) return distanceProblem(true);
      if (kind === 2) return midpointProblem();
      if (kind === 3) return endpointProblem();
      if (kind === 4) return partitionProblem();
      return perimeterProblem();
    }),

  "geo-parallel-perpendicular": (seeds) =>
    fillToCount("geo-parallel-perpendicular", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) return slopeChoiceProblem();
      if (kind === 1) return perpSlopeNumeric();
      if (kind === 2) return parallelThroughPoint();
      if (kind === 3) return perpendicularThroughPoint();
      if (kind === 4) return classifyPair();
      return quadProblem();
    }),

  "geo-circle-equations": (seeds) =>
    fillToCount("geo-circle-equations", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0) return readCenter();
      if (kind === 1) return readRadius();
      if (kind === 2) return writeFromRadius();
      if (kind === 3) return writeFromPoint();
      if (kind === 4) return completeSquareChoice();
      if (kind === 5) return completeSquareRadius();
      return pointPlace();
    }),
};
