import type { PracticeProblem, Trap } from "@/types";
import { promptTable } from "@/lib/prompt-table";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* IM Grade 6 Unit 1, Area and Surface Area. Every shape is a real thing
   (a quilt piece, a patio, a gift box) with its units. Every side length is
   2 or more, so "1 feet" never prints. */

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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | false)[], explanation: string): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation };
}

/* ── Units ───────────────────────────────────────────────────────────── */

interface Unit {
  pl: string;
  sq: string;
  cu: string;
}
const IN: Unit = { pl: "inches", sq: "square inches", cu: "cubic inches" };
const FT: Unit = { pl: "feet", sq: "square feet", cu: "cubic feet" };
const M: Unit = { pl: "meters", sq: "square meters", cu: "cubic meters" };
const CM: Unit = { pl: "centimeters", sq: "square centimeters", cu: "cubic centimeters" };

/* ═══ Skill 1: parallelograms and triangles ══════════════════════════════ */

interface Shape {
  /** A sentence start that names the shape: "A quilt piece is a parallelogram". */
  thing: string;
  /** The same thing as a noun phrase: "A parallelogram-shaped quilt piece". */
  noun: string;
  unit: Unit;
  b: [number, number];
  h: [number, number];
}

const PAR: Shape[] = [
  { thing: "A quilt piece is a parallelogram", noun: "A parallelogram-shaped quilt piece", unit: IN, b: [4, 12], h: [3, 9] },
  { thing: "A parking space is drawn as a parallelogram", noun: "A parallelogram-shaped parking space", unit: FT, b: [14, 20], h: [8, 12] },
  { thing: "A flower bed is shaped like a parallelogram", noun: "A parallelogram-shaped flower bed", unit: M, b: [5, 12], h: [3, 8] },
  { thing: "A paper banner is cut as a parallelogram", noun: "A parallelogram-shaped paper banner", unit: CM, b: [10, 30], h: [6, 15] },
  { thing: "A skate ramp side is a parallelogram", noun: "A parallelogram-shaped ramp side", unit: FT, b: [6, 14], h: [3, 7] },
];

const TRI: Shape[] = [
  { thing: "A sail on a toy boat is a triangle", noun: "A triangular toy sail", unit: IN, b: [6, 16], h: [5, 14] },
  { thing: "A pennant flag is a triangle", noun: "A triangular pennant flag", unit: IN, b: [8, 20], h: [6, 18] },
  { thing: "A corner of a garden is a triangle", noun: "A triangular garden corner", unit: M, b: [4, 12], h: [3, 10] },
  { thing: "A road sign is a triangle", noun: "A triangular road sign", unit: CM, b: [20, 60], h: [20, 50] },
  { thing: "A roof end on a doghouse is a triangle", noun: "A triangular doghouse roof end", unit: FT, b: [4, 10], h: [2, 6] },
];

/** A base and a height for a shape; a triangle gets an even product so its half is whole. */
function dims(s: Shape, triangle: boolean): [number, number] {
  for (let t = 0; t < 60; t++) {
    const b = randInt(s.b[0], s.b[1]);
    const h = randInt(s.h[0], s.h[1]);
    if (!triangle || (b * h) % 2 === 0) return [b, h];
  }
  return [s.b[0] + (s.b[0] % 2), s.h[0] + (s.h[0] % 2)];
}

function parallelogramCard(): PracticeProblem {
  const s = pick(PAR);
  const [b, h] = dims(s, false);
  const A = b * h;
  return numCard(
    `${s.thing} with a base of ${b} ${s.unit.pl} and a height of ${h} ${s.unit.pl}. What is its area in ${s.unit.sq}?`,
    "Multiply the base by the height. The height is the straight-across distance from the base to the opposite side.",
    A,
    [
      trap((b * h) / 2, "Halving is for triangles. A parallelogram has the same area as a rectangle with its base and height: no halving.", 1),
      trap(b + h, "Area comes from multiplying, not adding. Multiply the base by the height.", 0),
      trap(2 * (b + h), "That is the distance around a rectangle. Area is base times height.", 0),
    ],
    `area of a parallelogram = base × height → ${b} × ${h} = ${A} → ${A} ${s.unit.sq}`
  );
}

function triangleCard(): PracticeProblem {
  const s = pick(TRI);
  const [b, h] = dims(s, true);
  const A = (b * h) / 2;
  return numCard(
    `${s.thing} with a base of ${b} ${s.unit.pl} and a height of ${h} ${s.unit.pl}. What is its area in ${s.unit.sq}?`,
    "A triangle is half of a parallelogram with the same base and height. Multiply base times height, then take half.",
    A,
    [
      trap(b * h, "That is the area of a parallelogram with the same base and height. A triangle is half of it.", 1),
      trap(b + h, "Area comes from multiplying, not adding.", 0),
      trap((b * h) / 4, "Take half just once. Base times height is cut in half, not in quarters.", 1),
    ],
    `area of a triangle = base × height ÷ 2 → ${b} × ${h} = ${b * h} → ${b * h} ÷ 2 = ${A} → ${A} ${s.unit.sq}`
  );
}

const SLANT_THINGS = ["A lawn", "A garden bed", "A craft board", "A flag", "A tile"];

function slantedCard(): PracticeProblem {
  const thing = pick(SLANT_THINGS);
  const u = pick([FT, M, CM] as const);
  const b = randInt(8, 16);
  const h = randInt(4, 9);
  const slant = h + randInt(1, 4);
  const A = b * h;
  return numCard(
    `${thing} is a parallelogram with a base of ${b} ${u.pl}, a slanted side of ${slant} ${u.pl} and a height of ${h} ${u.pl}. What is its area in ${u.sq}?`,
    "The height is the straight-across distance, at a square corner to the base. The slanted side is longer and does not go in the formula.",
    A,
    [
      trap(b * slant, `The slanted side is not the height. Use the ${h}, the distance straight across at a square corner.`, 0),
      trap((b * h) / 2, "A parallelogram is not cut in half. Multiply the full base by the height.", 1),
      trap(b + h, "Area comes from multiplying, not adding.", 0),
    ],
    `the height is the straight-across ${h}, not the slanted ${slant} → ${b} × ${h} = ${A} → ${A} ${u.sq}`
  );
}

const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
  [12, 16, 20],
];

function rightTriangleCard(): PracticeProblem {
  const [a, b, c] = pick(TRIPLES);
  const u = pick([FT, M, CM] as const);
  const A = (a * b) / 2;
  return numCard(
    `A corner of a garden is a triangle. Two sides meet at a square corner and measure ${a} and ${b} ${u.pl}. The long side is ${c} ${u.pl}. What is its area in ${u.sq}?`,
    "Two sides that meet at a square corner are a base and its height. The long side is not a height.",
    A,
    [
      trap((c * b) / 2, "The long side is slanted, so it is not a height. Use the two sides that meet at the square corner.", 0),
      trap(a * b, "Take half: a triangle is half of the rectangle with the same two sides.", 1),
      trap((a * c) / 2, "The long side is slanted, so it is not a height. Use the two sides that meet at the square corner.", 0),
    ],
    `the sides at the square corner are the base ${a} and the height ${b} → ${a} × ${b} ÷ 2 = ${A} → ${A} ${u.sq}`
  );
}

function missingCard(): PracticeProblem {
  const triangle = randInt(0, 1) === 0;
  const s = triangle ? pick(TRI) : pick(PAR);
  const [b, h] = dims(s, triangle);
  const A = triangle ? (b * h) / 2 : b * h;
  const askBase = randInt(0, 1) === 0;
  const known = askBase ? h : b;
  const want = askBase ? b : h;
  const field = askBase ? "height" : "base";
  const ask = askBase ? "base" : "height";
  const traps: Trap[] = triangle
    ? [
        trap(A / known, "A triangle's area is half of base times height. Double the area first, then divide.", 0),
        trap(A * known, "To undo multiplying, divide. Double the area first, then divide by the side you know.", 1),
        trap(A - known, "Subtracting does not undo multiplying. Double the area, then divide by the known side.", 0),
      ]
    : [
        trap((2 * A) / known, "A parallelogram is not halved, so there is nothing to double. Just divide the area by the known side.", 0),
        trap(A * known, "To undo multiplying, divide the area by the side you know.", 0),
        trap(A - known, "Subtracting does not undo multiplying. Divide the area by the side you know.", 0),
      ];
  return numCard(
    `${s.noun} has an area of ${A} ${s.unit.sq} and a ${field} of ${known} ${s.unit.pl}. What is its ${ask} in ${s.unit.pl}?`,
    triangle
      ? `Area = base × height ÷ 2, so base × height is double the area. Divide that by the ${field} you know.`
      : `Area = base × height, so divide the area by the ${field} you know.`,
    want,
    traps,
    triangle
      ? `a triangle's area is base × height ÷ 2, so base × height = ${A} × 2 = ${2 * A} → ${2 * A} ÷ ${known} = ${want} → the ${ask} is ${want} ${s.unit.pl}`
      : `area = base × height, so the ${ask} is the area divided by the ${field} → ${A} ÷ ${known} = ${want} → the ${ask} is ${want} ${s.unit.pl}`
  );
}

function compareCard(): PracticeProblem {
  const n1 = pick(PROBLEM_NAMES);
  let n2 = pick(PROBLEM_NAMES);
  while (n2 === n1) n2 = pick(PROBLEM_NAMES);
  let b1 = 0, h1 = 0, b2 = 0, h2 = 0, A1 = 0, A2 = 0;
  for (let t = 0; t < 200; t++) {
    b1 = randInt(4, 12);
    h1 = randInt(3, 9);
    b2 = randInt(6, 16);
    h2 = randInt(4, 10);
    if ((b2 * h2) % 2) continue;
    A1 = b1 * h1;
    A2 = (b2 * h2) / 2;
    const d = Math.abs(A1 - A2);
    if (d >= 3 && d <= 40 && Math.abs(A1 - b2 * h2) !== d) break;
  }
  const win = A1 > A2 ? n1 : n2;
  const lose = A1 > A2 ? n2 : n1;
  const d = Math.abs(A1 - A2);
  const noHalf = Math.abs(A1 - b2 * h2);
  const noHalfWinner = A1 > b2 * h2 ? n1 : n2;
  return mcCard(
    `${n1} cuts a parallelogram from felt with a base of ${b1} inches and a height of ${h1} inches. ${n2} cuts a triangle with a base of ${b2} inches and a height of ${h2} inches. Whose piece has more area, and by how much?`,
    "Work out each area first. The parallelogram is base × height. The triangle is base × height ÷ 2. Then subtract.",
    `${win}'s piece, by ${d} square inches`,
    [
      { value: `${lose}'s piece, by ${d} square inches`, why: "Check which area is bigger before you name the winner.", step: 2 },
      { value: `${noHalfWinner}'s piece, by ${noHalf} square inches`, why: "A triangle is half of base × height. Take half for the triangle before you compare.", step: 1 },
      { value: `${win}'s piece, by ${A1 + A2} square inches`, why: "To find how much bigger, subtract the two areas. Do not add them.", step: 2 },
      { value: "Their pieces have the same area.", why: "Work out both areas. They are not equal.", step: 2 },
    ],
    `parallelogram: ${b1} × ${h1} = ${A1} square inches → triangle: ${b2} × ${h2} ÷ 2 = ${A2} square inches → ${win}'s is bigger: ${Math.max(A1, A2)} − ${Math.min(A1, A2)} = ${d} → ${win}'s piece, by ${d} square inches`
  );
}

/* ═══ Skill 2: polygons ══════════════════════════════════════════════════ */

const CUTS: { text: (W: number, L: number, w: number, l: number, u: Unit) => string; ask: (u: Unit) => string; unit: Unit; big: [number, number]; small: [number, number] }[] = [
  {
    text: (W, L, w, l, u) => `A bedroom floor is ${W} ${u.pl} by ${L} ${u.pl}. A closet in one corner, ${w} ${u.pl} by ${l} ${u.pl}, gets no carpet.`,
    ask: (u) => `How many ${u.sq} of carpet are needed?`,
    unit: FT,
    big: [10, 16],
    small: [3, 6],
  },
  {
    text: (W, L, w, l, u) => `A yard is ${W} ${u.pl} by ${L} ${u.pl}. A pool ${w} ${u.pl} by ${l} ${u.pl} is cut out of the grass.`,
    ask: (u) => `How many ${u.sq} of grass are left?`,
    unit: M,
    big: [12, 24],
    small: [4, 9],
  },
  {
    text: (W, L, w, l, u) => `A poster is ${W} ${u.pl} by ${L} ${u.pl}. A rectangle ${w} ${u.pl} by ${l} ${u.pl} is cut from one corner.`,
    ask: (u) => `What is the area of the poster that is left, in ${u.sq}?`,
    unit: IN,
    big: [12, 20],
    small: [3, 7],
  },
  {
    text: (W, L, w, l, u) => `A classroom floor is ${W} ${u.pl} by ${L} ${u.pl}. A rug ${w} ${u.pl} by ${l} ${u.pl} covers part of it.`,
    ask: (u) => `How many ${u.sq} of floor can you still see?`,
    unit: FT,
    big: [14, 22],
    small: [5, 9],
  },
];

function cutoutCard(): PracticeProblem {
  const c = pick(CUTS);
  const W = randInt(c.big[0], c.big[1]);
  const L = randInt(c.big[0], c.big[1]);
  const w = randInt(c.small[0], Math.min(c.small[1], W - 3));
  const l = randInt(c.small[0], Math.min(c.small[1], L - 3));
  const answer = W * L - w * l;
  return numCard(
    `${c.text(W, L, w, l, c.unit)} ${c.ask(c.unit)}`,
    "Find the area of the whole rectangle, then take away the area of the part that is not counted.",
    answer,
    [
      trap(W * L, "That is the whole rectangle. Take away the part that does not count.", 1),
      trap(W * L + w * l, "The small rectangle is taken out, not added on. Subtract its area.", 1),
      trap((W - w) * (L - l), "Do not subtract the small sides from the big sides. Subtract the small rectangle's area from the big one's.", 1),
    ],
    `whole rectangle: ${W} × ${L} = ${W * L} → the part left out: ${w} × ${l} = ${w * l} → ${W * L} − ${w * l} = ${answer} → ${answer} ${c.unit.sq}`
  );
}

function lShapeCard(): PracticeProblem {
  const u = pick([FT, M] as const);
  const thing = pick(["patio", "garden bed", "hallway", "stage"]);
  let W = 0, H = 0, t1 = 0, t2 = 0;
  for (let t = 0; t < 60; t++) {
    W = randInt(9, 16);
    H = randInt(8, 14);
    t1 = randInt(2, 5);
    t2 = randInt(2, 6);
    if (t1 <= H - 3 && t2 <= W - 3) break;
  }
  const answer = W * t1 + t2 * (H - t1);
  return numCard(
    `An L-shaped ${thing} is ${W} ${u.pl} across the bottom and ${H} ${u.pl} tall. The bottom bar of the L is ${t1} ${u.pl} wide. The upright bar is ${t2} ${u.pl} wide. What is its area in ${u.sq}?`,
    "Cut the L into two rectangles. The upright bar sits on top of the bottom bar, so it is shorter than the whole height.",
    answer,
    [
      trap(W * H, "That is the box around the L. The empty corner is not part of the L.", 2),
      trap(W * t1 + t2 * H, `The upright bar stands on the bottom bar, so it is only ${H - t1} ${u.pl} tall. Using the whole height counts the corner twice.`, 1),
      trap((W - t2) * (H - t1), "That is the empty corner of the box, not the L itself.", 2),
    ],
    `bottom bar: ${W} × ${t1} = ${W * t1} → the upright bar stands on it, so it is ${H} − ${t1} = ${H - t1} tall: ${t2} × ${H - t1} = ${t2 * (H - t1)} → ${W * t1} + ${t2 * (H - t1)} = ${answer} → ${answer} ${u.sq}`
  );
}

function trapezoidCard(): PracticeProblem {
  const u = pick([FT, M] as const);
  const thing = pick(["garden plot", "pool deck", "skate park", "school lot"]);
  let a = 0, b = 0, h = 0;
  for (let t = 0; t < 80; t++) {
    b = randInt(5, 12);
    a = b + randInt(2, 8);
    h = randInt(3, 9);
    if (((a + b) * h) % 2 === 0) break;
  }
  const answer = ((a + b) * h) / 2;
  return numCard(
    `A ${thing} is a trapezoid. Its two parallel sides (they never meet) are ${a} ${u.pl} and ${b} ${u.pl} long and ${h} ${u.pl} apart. Split it into a rectangle and triangles. What is its area in ${u.sq}?`,
    "Cut off a rectangle as wide as the short side. What is left over is triangles, with a base equal to the difference between the two sides.",
    answer,
    [
      trap(a * h, "That treats the whole shape as a rectangle as wide as the long side. The short side leaves out part of it.", 1),
      trap(b * h, "That is only the rectangle. The triangle pieces on the end add more area.", 1),
      trap((a + b) * h, "That is double the area. The two sides together make two rectangles' worth, so take half.", 2),
    ],
    `rectangle: ${b} × ${h} = ${b * h} → leftover triangle base: ${a} − ${b} = ${a - b}, area ${a - b} × ${h} ÷ 2 = ${((a - b) * h) / 2} → ${b * h} + ${((a - b) * h) / 2} = ${answer} → ${answer} ${u.sq}`
  );
}

function houseCard(): PracticeProblem {
  const u = pick([FT, M] as const);
  const thing = pick(["The front of a shed", "The end wall of a barn", "The front of a toy house", "The side of a playhouse"]);
  const W = pick([6, 8, 10, 12, 14]);
  const H = randInt(5, 10);
  const T = randInt(3, 6);
  const answer = W * H + (W * T) / 2;
  return numCard(
    `${thing} is a rectangle ${W} ${u.pl} wide and ${H} ${u.pl} tall, with a triangle on top. The triangle has a base of ${W} ${u.pl} and a height of ${T} ${u.pl}. What is the area in ${u.sq}?`,
    "Find the rectangle and the triangle separately, then add them.",
    answer,
    [
      trap(W * H + W * T, "The triangle is half of base × height. Take half before you add.", 1),
      trap(W * H, "That is only the rectangle. Add the triangle on top.", 2),
      trap((W * T) / 2, "That is only the triangle. Add the rectangle below it.", 2),
    ],
    `rectangle: ${W} × ${H} = ${W * H} → triangle: ${W} × ${T} ÷ 2 = ${(W * T) / 2} → ${W * H} + ${(W * T) / 2} = ${answer} → ${answer} ${u.sq}`
  );
}

function missingSideCard(): PracticeProblem {
  const u = pick([FT, M] as const);
  const thing = pick(["A patio", "A stage", "A garden"]);
  const a = randInt(6, 10);
  const b = randInt(4, 7);
  const w = randInt(3, 8);
  const len = randInt(4, 10);
  const total = a * b + w * len;
  return numCard(
    `${thing} is made of two rectangles. The first is ${a} ${u.pl} by ${b} ${u.pl}. The second is ${w} ${u.pl} wide. The whole area is ${total} ${u.sq}. How many ${u.pl} long is the second rectangle?`,
    "Find the area of the first rectangle and take it from the whole. What is left is the second rectangle's area. Then divide by its width.",
    len,
    [
      trap(total / w, "That ignores the first rectangle. Take its area away before you divide.", 1),
      trap(total - a * b, "That is the second rectangle's area. Divide it by the width to get the length.", 2),
      trap((total + a * b) / w, "The first rectangle's area is taken away from the whole, not added.", 1),
    ],
    `first rectangle: ${a} × ${b} = ${a * b} → second rectangle's area: ${total} − ${a * b} = ${w * len} → length = area ÷ width = ${w * len} ÷ ${w} = ${len} → ${len} ${u.pl}`
  );
}

function expressionCard(): PracticeProblem {
  if (randInt(0, 1) === 0) {
    let W = 0, L = 0, w = 0, l = 0;
    for (let t = 0; t < 80; t++) {
      W = randInt(8, 15);
      L = randInt(6, 12);
      w = randInt(2, 5);
      l = randInt(2, 4);
      if (new Set([W * L - w * l, W * L + w * l, (W - w) * (L - l), W * L - w - l]).size === 4) break;
    }
    return mcCard(
      `A floor plan is a rectangle ${W} feet by ${L} feet with a corner ${w} feet by ${l} feet removed. Which expression gives its area in square feet?`,
      "Area of the whole rectangle minus the area of the corner that was removed. Each area is a length times a width.",
      `${W} × ${L} − ${w} × ${l}`,
      [
        { value: `${W} × ${L} + ${w} × ${l}`, why: "The corner is removed, so its area is subtracted, not added.", step: 1 },
        { value: `(${W} − ${w}) × (${L} − ${l})`, why: "That shrinks both sides of the rectangle. The shape is the big rectangle with one corner missing.", step: 1 },
        { value: `${W} × ${L} − ${w} − ${l}`, why: "Subtract the corner's area, which is its length times its width, not each side by itself.", step: 1 },
      ],
      `whole rectangle: ${W} × ${L} → removed corner: ${w} × ${l} → area = ${W} × ${L} − ${w} × ${l} = ${W * L} − ${w * l} = ${W * L - w * l}`
    );
  }
  let W = 0, H = 0, T = 0;
  for (let t = 0; t < 80; t++) {
    W = pick([6, 8, 10, 12, 14]);
    H = randInt(5, 9);
    T = randInt(3, 6);
    if (new Set([W * H + (W * T) / 2, W * H + W * T, (W * H + W * T) / 2, W * H - (W * T) / 2]).size === 4) break;
  }
  return mcCard(
    `The front of a barn is a rectangle ${W} feet wide and ${H} feet tall, with a triangle on top. The triangle has a base of ${W} feet and a height of ${T} feet. Which expression gives the area in square feet?`,
    "Rectangle area plus triangle area. The triangle is base × height ÷ 2. Remember that × and ÷ are done before +.",
    `${W} × ${H} + ${W} × ${T} ÷ 2`,
    [
      { value: `${W} × ${H} + ${W} × ${T}`, why: "The triangle is half of base × height. This expression adds the whole parallelogram's worth.", step: 1 },
      { value: `(${W} × ${H} + ${W} × ${T}) ÷ 2`, why: "The parentheses cut the rectangle in half too. Only the triangle gets halved.", step: 1 },
      { value: `${W} × ${H} − ${W} × ${T} ÷ 2`, why: "The triangle sits on top of the rectangle, so its area is added.", step: 1 },
    ],
    `rectangle: ${W} × ${H} → triangle: ${W} × ${T} ÷ 2 → total = ${W} × ${H} + ${W} × ${T} ÷ 2 = ${W * H} + ${(W * T) / 2} = ${W * H + (W * T) / 2}`
  );
}

/* ═══ Skill 3: nets and surface area ═════════════════════════════════════ */

const BOXES: { intro: string; ask: (u: Unit) => string; unit: Unit; max: number }[] = [
  { intro: "A gift box is", ask: (u) => `How many ${u.sq} of wrapping paper cover all of it, with no overlap?`, unit: IN, max: 12 },
  { intro: "A storage crate is", ask: (u) => `How many ${u.sq} of paint cover the whole outside, top and bottom too?`, unit: FT, max: 6 },
  { intro: "A jewelry box is", ask: (u) => `How many ${u.sq} of felt cover the whole outside?`, unit: CM, max: 20 },
  { intro: "A moving box is", ask: (u) => `How many ${u.sq} of cardboard make the whole box?`, unit: IN, max: 24 },
];

function prismCard(): PracticeProblem {
  const bx = pick(BOXES);
  const l = randInt(Math.max(4, Math.floor(bx.max / 2)), bx.max);
  const w = randInt(3, Math.max(3, Math.min(l, bx.max - 2)));
  const h = randInt(2, Math.max(2, Math.min(w, bx.max - 3)));
  const u = bx.unit;
  const SA = 2 * (l * w + l * h + w * h);
  return numCard(
    `${bx.intro} ${l} ${u.pl} long, ${w} ${u.pl} wide and ${h} ${u.pl} tall. ${bx.ask(u)}`,
    "A box has 6 faces in 3 matching pairs: top and bottom, front and back, left and right. Find one of each, add, then double.",
    SA,
    [
      trap(l * w * h, "That is the volume, how much fits inside. Covering the outside needs the area of the faces.", 0),
      trap(l * w + l * h + w * h, "That counts only 3 faces. A box has 3 pairs of matching faces, so double it.", 2),
      trap(2 * l * w, "That is only the top and bottom. Add the other four faces.", 2),
    ],
    `top and bottom: ${l} × ${w} = ${l * w} each → front and back: ${l} × ${h} = ${l * h} each → left and right: ${w} × ${h} = ${w * h} each → 2 × (${l * w} + ${l * h} + ${w * h}) = ${SA} → ${SA} ${u.sq}`
  );
}

function cubeCard(): PracticeProblem {
  const things: { thing: string; stuff: string; unit: Unit; r: [number, number] }[] = [
    { thing: "toy block", stuff: "paint", unit: CM, r: [4, 9] },
    { thing: "ottoman", stuff: "fabric", unit: FT, r: [2, 3] },
    { thing: "gift box", stuff: "wrapping paper", unit: IN, r: [4, 10] },
  ];
  const c = pick(things);
  const s = randInt(c.r[0], c.r[1]);
  const SA = 6 * s * s;
  return numCard(
    `A cube-shaped ${c.thing} has edges that are ${s} ${c.unit.pl} long. How many ${c.unit.sq} of ${c.stuff} cover all 6 of its faces?`,
    "All 6 faces of a cube are the same square. Find the area of one face, then multiply by 6.",
    SA,
    [
      trap(s * s * s, "That is the volume. Surface area is the area of the faces.", 0),
      trap(4 * s * s, "A cube has 6 faces, not 4. Count the top and the bottom too.", 1),
      trap(6 * s, "That adds the edges. Each face is a square, so its area is edge × edge.", 0),
      trap(s * s, "That is one face. A cube has 6.", 1),
    ],
    `one face is a square: ${s} × ${s} = ${s * s} → a cube has 6 faces: 6 × ${s * s} = ${SA} → ${SA} ${c.unit.sq}`
  );
}

function netCard(): PracticeProblem {
  const u = pick([CM, IN] as const);
  const lab = u === CM ? "cm" : "in";
  const variant = randInt(0, 2);
  let rows: { label: string; cells: (string | number)[] }[];
  let areas: number[];
  let counts: number[];
  if (variant === 0) {
    const l = randInt(5, 9);
    const w = randInt(3, l - 1);
    const h = randInt(2, w - 1);
    rows = [
      { label: "Face", cells: ["top", "front", "side"] },
      { label: `Size (${lab})`, cells: [`${l} by ${w}`, `${l} by ${h}`, `${w} by ${h}`] },
      { label: "Number of faces", cells: [2, 2, 2] },
    ];
    areas = [l * w, l * h, w * h];
    counts = [2, 2, 2];
  } else if (variant === 1) {
    const s = randInt(3, 8);
    const h = randInt(s + 1, 12);
    rows = [
      { label: "Face", cells: ["end", "side"] },
      { label: `Size (${lab})`, cells: [`${s} by ${s}`, `${s} by ${h}`] },
      { label: "Number of faces", cells: [2, 4] },
    ];
    areas = [s * s, s * h];
    counts = [2, 4];
  } else {
    const s = randInt(3, 9);
    rows = [
      { label: "Face", cells: ["square"] },
      { label: `Size (${lab})`, cells: [`${s} by ${s}`] },
      { label: "Number of faces", cells: [6] },
    ];
    areas = [s * s];
    counts = [6];
  }
  const SA = areas.reduce((t, a, i) => t + a * counts[i], 0);
  const sumOnce = areas.reduce((t, a) => t + a, 0);
  const pieces = areas.map((a, i) => `${counts[i]} × ${a}`).join(" + ");
  return numCard(
    `A net (a flat pattern) folds into a box. ${promptTable(rows)} What is its surface area (all faces added) in ${u.sq}?`,
    "For each row, multiply the area of one face by the number of faces. Then add the rows.",
    SA,
    [
      trap(sumOnce, "Each face size appears more than once. Multiply each area by how many faces have it.", 1),
      trap(counts.reduce((t, c) => t + c, 0) * areas[0], "The faces are not all the same size. Use each face's own area.", 0),
      areas.length > 1 && trap(SA - areas[0] * counts[0], "Every row of the table counts. One face size is missing from this total.", 2),
    ],
    `area of one face of each size: ${areas.join(", ")} → times how many faces: ${pieces} → add: ${SA} → ${SA} ${u.sq}`
  );
}

function pyramidCard(): PracticeProblem {
  const u = pick([IN, FT, M] as const);
  const b = randInt(4, 10);
  let h = randInt(3, 9);
  if ((b * h) % 2) h += 1;
  const tri = (b * h) / 2;
  if (randInt(0, 1) === 0) {
    const SA = b * b + 4 * tri;
    return numCard(
      `A gift box is a square pyramid. Its square base is ${b} ${u.pl} on each side. Each of its 4 triangle faces has a base of ${b} ${u.pl} and a height of ${h} ${u.pl}. How many ${u.sq} of paper cover all of it?`,
      "Add the area of the square base to the area of the 4 triangle faces. A triangle is base × height ÷ 2.",
      SA,
      [
        trap(4 * tri, "That is only the 4 triangles. The square base is a face too.", 2),
        trap(b * b + 4 * b * h, "Each triangle is half of base × height. Take half before you multiply by 4.", 1),
        trap(b * b + tri, "There are 4 triangle faces, not 1. Count all of them.", 1),
      ],
      `square base: ${b} × ${b} = ${b * b} → one triangle: ${b} × ${h} ÷ 2 = ${tri}, so 4 triangles: ${4 * tri} → ${b * b} + ${4 * tri} = ${SA} → ${SA} ${u.sq}`
    );
  }
  const SA = 4 * tri;
  return numCard(
    `The roof of a gazebo is a square pyramid with no bottom. Each of its 4 triangle faces has a base of ${b} ${u.pl} and a height of ${h} ${u.pl}. How many ${u.sq} of shingles cover the roof?`,
    "The roof is just the 4 triangles. Find one triangle with base × height ÷ 2, then multiply by 4.",
    SA,
    [
      trap(4 * b * h, "Each triangle is half of base × height. Take half before you multiply by 4.", 1),
      trap(tri, "There are 4 triangle faces, not 1. Count all of them.", 1),
      trap(b * b + SA, "The roof has no bottom, so there is no square base to add.", 2),
    ],
    `one triangle: ${b} × ${h} ÷ 2 = ${tri} → 4 triangles: 4 × ${tri} = ${SA} → ${SA} ${u.sq}`
  );
}

function unitCard(): PracticeProblem {
  const u = pick([IN, FT, CM, M] as const);
  const l = randInt(5, 9);
  const w = randInt(3, l - 1);
  const h = randInt(2, w - 1);
  const SA = 2 * (l * w + l * h + w * h);
  const V = l * w * h;
  const covers = randInt(0, 1) === 0;
  const how = covers
    ? pick(["how much paint covers the whole outside of the box", "how much paper it takes to cover the box", "how much cloth covers the box"])
    : pick(["how much the box holds when it is full", "how much sand fills the box", "how much water the box holds"]);
  const wrong: Wrong[] = covers
    ? [
        { value: `${V} ${u.cu}`, why: "That is the volume, the space inside. Covering the outside is surface area.", step: 0 },
        { value: `${SA} ${u.cu}`, why: "The number counts flat faces, so the unit is square, not cubic.", step: 2 },
        { value: `${V} ${u.sq}`, why: "That number multiplies all three sides. It measures the space inside, in cubic units.", step: 0 },
      ]
    : [
        { value: `${SA} ${u.sq}`, why: "That is the surface area, the outside. How much a box holds is the volume.", step: 0 },
        { value: `${V} ${u.sq}`, why: "How much fits inside is measured in cubic units, not square units.", step: 2 },
        { value: `${SA} ${u.cu}`, why: "That number adds up faces, which are flat. The space inside is length × width × height.", step: 0 },
      ];
  return mcCard(
    `A box is ${l} ${u.pl} by ${w} ${u.pl} by ${h} ${u.pl}. Which measurement tells ${how}?`,
    covers ? "Covering the outside means the area of all the faces, in square units." : "How much fits inside is volume: length × width × height, in cubic units.",
    covers ? `${SA} ${u.sq}` : `${V} ${u.cu}`,
    wrong,
    covers
      ? `covering the outside is surface area → 2 × (${l * w} + ${l * h} + ${w * h}) = ${SA} → faces are flat, so the unit is square: ${SA} ${u.sq}`
      : `holding something is volume → ${l} × ${w} × ${h} = ${V} → the space inside is counted in cubes, so the unit is cubic: ${V} ${u.cu}`
  );
}

function cubeEdgeCard(): PracticeProblem {
  const combo = pick([
    { thing: "box", stuff: "paper", u: IN, r: [2, 10] },
    { thing: "toy block", stuff: "paint", u: CM, r: [2, 10] },
    { thing: "ottoman", stuff: "fabric", u: FT, r: [2, 4] },
  ] as const);
  const u = combo.u;
  const s = randInt(combo.r[0], combo.r[1]);
  const SA = 6 * s * s;
  const thing = combo.thing;
  const stuff = combo.stuff;
  return numCard(
    `A cube-shaped ${thing} needs ${SA} ${u.sq} of ${stuff} to cover all its faces. How long is each edge, in ${u.pl}?`,
    "A cube has 6 faces that match. Divide the total by 6 to get one face, then find the side of that square.",
    s,
    [
      trap(s * s, "That is the area of one face. The edge is the side of that square.", 2),
      trap(SA / 4, "A cube has 6 faces, not 4. Divide the total by 6.", 0),
      trap(SA / 12, "Divide by 6 for the faces, then find the side of the square. Dividing by 12 does not find the edge.", 2),
    ],
    `6 matching faces: ${SA} ÷ 6 = ${s * s} for one face → a square with area ${s * s} has sides ${s}, since ${s} × ${s} = ${s * s} → ${s} ${u.pl}`
  );
}

function tentCard(): PracticeProblem {
  const [k, h, sl] = pick([
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [4, 3, 5],
  ] as [number, number, number][]);
  const base = 2 * k;
  const len = randInt(6, 14);
  const floor = base * len;
  const tri = (base * h) / 2;
  const SA = floor + 2 * tri + 2 * sl * len;
  return numCard(
    `A tent is a triangular prism. Its floor is ${base} feet by ${len} feet. Its 2 triangle ends are ${base} feet wide and ${h} feet tall. Its 2 sloped sides are ${sl} feet by ${len} feet. How many square feet of fabric cover all 5 faces?`,
    "Add up all 5 faces: the floor, the 2 triangle ends and the 2 sloped sides. A triangle is base × height ÷ 2.",
    SA,
    [
      trap(SA - floor, "The floor is a face too. Add it in.", 2),
      trap(floor + 2 * base * h + 2 * sl * len, "Each triangle end is half of base × height. Take half.", 1),
      trap(floor + tri + 2 * sl * len, "There are 2 triangle ends, one at each end of the tent.", 1),
    ],
    `floor: ${base} × ${len} = ${floor} → 2 triangle ends: 2 × (${base} × ${h} ÷ 2) = ${2 * tri} → 2 sloped sides: 2 × (${sl} × ${len}) = ${2 * sl * len} → ${floor} + ${2 * tri} + ${2 * sl * len} = ${SA} → ${SA} square feet`
  );
}

/* ── The banks ────────────────────────────────────────────────────────── */

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "p6-parallelogram-triangle-area": (seeds) =>
    fillToCount("p6-parallelogram-triangle-area", seeds, PROBLEMS_PER_SKILL, (i) => {
      const makers = [parallelogramCard, triangleCard, slantedCard, rightTriangleCard, missingCard, compareCard, missingCard];
      return makers[i % makers.length]();
    }),

  "p6-polygon-area": (seeds) =>
    fillToCount("p6-polygon-area", seeds, PROBLEMS_PER_SKILL, (i) => {
      const makers = [cutoutCard, lShapeCard, trapezoidCard, houseCard, missingSideCard, expressionCard, lShapeCard];
      return makers[i % makers.length]();
    }),

  "p6-surface-area": (seeds) =>
    fillToCount("p6-surface-area", seeds, PROBLEMS_PER_SKILL, (i) => {
      const makers = [prismCard, cubeCard, netCard, pyramidCard, unitCard, cubeEdgeCard, tentCard, netCard];
      return makers[i % makers.length]();
    }),
};
