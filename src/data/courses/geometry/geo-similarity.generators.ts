import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, fmtNum, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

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

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${fmtNum(n)})` : fmtNum(n));

/** A point as a student writes it: (3, -2). */
const pt = (x: number, y: number) => `(${fmtNum(x)}, ${fmtNum(y)})`;

/** A scale factor as a fraction n/d in lowest terms. */
type K = { n: number; d: number };
const kv = (k: K) => k.n / k.d;
const ks = (k: K) => (k.d === 1 ? String(k.n) : `${k.n}/${k.d}`);
const kSquared = (k: K): K => ({ n: k.n * k.n, d: k.d * k.d });
const kCubed = (k: K): K => ({ n: k.n ** 3, d: k.d ** 3 });

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

type Wrong = { value: string; why: string; step?: number };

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

/** A ratio for an explanation line: 2.5 → "2.5", 2.6667 → "about 2.67". */
function ratioText(x: number): string {
  const r = Math.round(x * 100) / 100;
  return Math.abs(r - x) < 1e-9 ? fmtNum(r) : `about ${fmtNum(r)}`;
}

/** Two places, for trap values that are not whole. */
const r2 = (x: number) => Math.round(x * 100) / 100;

const POINT_NAMES = ["P", "A", "Q", "R", "B", "T"] as const;
const CENTER_NAMES = ["C", "M", "H", "K"] as const;
const SEGMENTS = ["AB", "PQ", "DE", "MN", "JK", "ST", "GH"] as const;
const img = (seg: string) => `${seg[0]}′${seg[1]}′`;

/* ── Dilations ─────────────────────────────────────────────────────────── */

const K_POINT: K[] = [
  { n: 2, d: 1 },
  { n: 3, d: 1 },
  { n: 4, d: 1 },
  { n: 1, d: 2 },
  { n: 3, d: 2 },
  { n: 1, d: 3 },
];

/** A center (never the origin), a point and its image, all with whole coordinates. */
function dilationSetup(choices: K[]) {
  const k = pick(choices);
  const a = nz(6);
  const b = nz(6);
  const r = k.n >= 3 && k.d === 1 ? 3 : 4;
  const dx = k.d * nz(r);
  const dy = k.d * nz(r);
  const x = a + dx;
  const y = b + dy;
  const kdx = (dx * k.n) / k.d;
  const kdy = (dy * k.n) / k.d;
  return { k, a, b, dx, dy, x, y, kdx, kdy, x2: a + kdx, y2: b + kdy, C: pick(CENTER_NAMES), P: pick(POINT_NAMES) };
}

function dilations(i: number): PracticeProblem {
  const kind = i % 6;
  if (kind === 0) {
    // The image of a point under a dilation from a center that is not the origin.
    const s = dilationSetup(K_POINT);
    const kS = ks(s.k);
    const kk = kv(s.k);
    const answer = pt(s.x2, s.y2);
    return mcCard(
      `Point ${s.P}(${s.x}, ${s.y}) is dilated from center ${s.C}(${s.a}, ${s.b}) with scale factor ${kS}, so every distance from ${s.C} is multiplied by ${kS}. What are the coordinates of the image ${s.P}′ (the new point)?`,
      `Find how far ${s.P} is from ${s.C} in x and in y, multiply both by ${kS}, then add the results to the coordinates of ${s.C}.`,
      answer,
      [
        { value: pt(kk * s.x, kk * s.y), why: `That dilates from the origin. Here the center is ${s.C}, so measure from ${s.C}.`, step: 0 },
        { value: pt(s.kdx, s.kdy), why: `That is only the stretched move from ${s.C}. Add it to the coordinates of ${s.C}.`, step: 2 },
        { value: pt(s.x + s.kdx, s.y + s.kdy), why: `The stretched move starts at the center ${s.C}, not at ${s.P}.`, step: 2 },
        { value: pt(s.x + kk, s.y + kk), why: "A scale factor multiplies distances from the center. It is never added to the coordinates.", step: 1 },
      ],
      [
        `from ${s.C} to ${s.P}: x changes by ${s.x} − ${par(s.a)} = ${s.dx}, y changes by ${s.y} − ${par(s.b)} = ${s.dy}`,
        `multiply each change by ${kS}: ${s.dx} × ${kS} = ${fmtNum(s.kdx)} and ${s.dy} × ${kS} = ${fmtNum(s.kdy)}`,
        `start at ${s.C} and add: (${s.a} + ${par(s.kdx)}, ${s.b} + ${par(s.kdy)}) = ${answer}`,
      ]
    );
  }
  if (kind === 1) {
    // The scale factor from a point and its image.
    const s = dilationSetup([...K_POINT, { n: 5, d: 2 }, { n: 1, d: 4 }]);
    const k = kv(s.k);
    return numCard(
      `A dilation from center ${s.C}(${s.a}, ${s.b}) multiplies every distance from ${s.C} by the scale factor. It takes ${s.P}(${s.x}, ${s.y}) to ${s.P}′(${fmtNum(s.x2)}, ${fmtNum(s.y2)}). What is the scale factor? If it is not a whole number, write it as a decimal.`,
      `Compare distances from the center: how far ${s.P}′ is from ${s.C}, divided by how far ${s.P} is from ${s.C}. Use the x changes, then check with the y changes.`,
      k,
      [
        trap(r2(1 / k), "The scale factor is image over original: the distance to the image divided by the distance to the original point.", 2),
        s.x !== 0 && trap(r2(s.x2 / s.x), `Distances are measured from the center ${s.C}, not from the origin.`, 0),
        trap(s.kdx - s.dx, "A scale factor is a multiple, so divide the two distances. Subtracting them gives how far the point moved.", 2),
      ],
      [
        `from ${s.C} to ${s.P}: x changes by ${s.dx}, y changes by ${s.dy}`,
        `from ${s.C} to ${s.P}′: x changes by ${fmtNum(s.kdx)}, y changes by ${fmtNum(s.kdy)}`,
        `scale factor = ${fmtNum(s.kdx)} ÷ ${par(s.dx)} = ${fmtNum(k)}`,
        `check with y: ${fmtNum(s.kdy)} ÷ ${par(s.dy)} = ${fmtNum(k)} too`,
      ]
    );
  }
  if (kind === 2) {
    // The center from a point, its image and the scale factor.
    const s = dilationSetup([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 1, d: 2 },
      { n: 3, d: 2 },
    ]);
    const k = kv(s.k);
    const m = k - 1;
    const ex = s.kdx - s.dx;
    const ey = s.kdy - s.dy;
    const answer = pt(s.a, s.b);
    const swapped = { x: (s.x - k * s.x2) / (1 - k), y: (s.y - k * s.y2) / (1 - k) };
    const mid = { x: (s.x + s.x2) / 2, y: (s.y + s.y2) / 2 };
    const wrong: Wrong[] = [];
    if (Number.isInteger(swapped.x) && Number.isInteger(swapped.y)) wrong.push({ value: pt(swapped.x, swapped.y), why: `The image ${s.P}′ is the point that ends up ${ks(s.k)} times as far from the center. Keep ${s.P} as the original.`, step: 1 });
    if (Number.isInteger(mid.x) && Number.isInteger(mid.y)) wrong.push({ value: pt(mid.x, mid.y), why: `The center is not halfway between ${s.P} and ${s.P}′. It is on line ${s.P}${s.P}′, past one end of the segment.`, step: 1 });
    wrong.push(
      { value: pt(s.x + s.dx, s.y + s.dy), why: `Subtract the change from ${s.P} to find the center. Adding it goes the wrong way.`, step: 3 },
      { value: pt(ex, ey), why: `That is how far ${s.P} moved, not a location. Use it to step back from ${s.P} to the center.`, step: 2 },
      { value: pt(0, 0), why: "The center of a dilation can be any point. Work it out from the two points and the scale factor.", step: 0 }
    );
    return mcCard(
      `A dilation multiplies every distance from its center by the scale factor ${ks(s.k)}. It takes ${s.P}(${s.x}, ${s.y}) to ${s.P}′(${fmtNum(s.x2)}, ${fmtNum(s.y2)}). What are the coordinates of the center of the dilation?`,
      `The center, ${s.P} and ${s.P}′ are on one line. The move from ${s.P} to ${s.P}′ is (${ks(s.k)} − 1) times the move from the center to ${s.P}.`,
      answer,
      wrong,
      [
        `${s.P} to ${s.P}′: x changes by ${fmtNum(ex)}, y changes by ${fmtNum(ey)}`,
        `${s.P}′ is ${ks(s.k)} times as far from the center as ${s.P}, so that change is ${ks(s.k)} − 1 = ${fmtNum(m)} times the change from the center to ${s.P}`,
        `center to ${s.P}: x changes by ${fmtNum(ex)} ÷ ${par(m)} = ${s.dx}, y changes by ${fmtNum(ey)} ÷ ${par(m)} = ${s.dy}`,
        `center: (${s.x} − ${par(s.dx)}, ${s.y} − ${par(s.dy)}) = ${answer}`,
      ]
    );
  }
  if (kind === 3) {
    // The length of a dilated segment, or the original from the image.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 4, d: 1 },
      { n: 1, d: 2 },
      { n: 1, d: 3 },
      { n: 3, d: 2 },
      { n: 2, d: 3 },
      { n: 5, d: 2 },
      { n: 3, d: 4 },
    ]);
    const seg = pick(SEGMENTS);
    const base = randInt(2, 9);
    const L = base * k.d;
    const L2 = base * k.n;
    const unit = pick(["cm", "inches", "units"]);
    if (randInt(0, 1) === 0) {
      return numCard(
        `Segment ${seg} on a drawing is ${L} ${unit} long. The drawing is dilated (stretched or shrunk from a center point) with scale factor ${ks(k)}, and the center is not on line ${seg}. How long is the image ${img(seg)}, in ${unit}?`,
        "A dilation multiplies every length by the scale factor.",
        L2,
        [
          trap(L + kv(k), "A scale factor multiplies lengths. Adding it does not keep the shape.", 1),
          trap(L / kv(k), `The image is ${ks(k)} times the original, so multiply by the scale factor.`, 1),
          trap(r2(L * kv(k) * kv(k)), "Lengths change by the scale factor itself. Squaring it is for areas.", 1),
        ],
        [`a dilation multiplies every length by the scale factor ${ks(k)}`, `${img(seg)} = ${L} × ${ks(k)} = ${L2}`]
      );
    }
    return numCard(
      `A drawing is dilated (stretched or shrunk from a center point) with scale factor ${ks(k)}. Segment ${seg} becomes ${img(seg)}, which is ${L2} ${unit} long. How long is ${seg}, in ${unit}?`,
      `The image is ${ks(k)} times as long as the original. Undo that by dividing.`,
      L,
      [
        trap(r2(L2 * kv(k)), `${L2} is already the image length. To go back to the original, divide by the scale factor.`, 1),
        trap(r2(L2 - kv(k)), "A scale factor multiplies lengths, so undo it by dividing, not subtracting.", 1),
        trap(L2, "The image and the original have the same length only when the scale factor is 1.", 0),
      ],
      [`${img(seg)} = ${ks(k)} × ${seg}`, `${seg} = ${L2} ÷ ${ks(k)} = ${L}`]
    );
  }
  if (kind === 4) {
    // Which statement about a dilated segment is true.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 4, d: 1 },
      { n: 5, d: 1 },
      { n: 1, d: 2 },
      { n: 1, d: 3 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
    ]);
    const seg = pick(SEGMENTS);
    const on = randInt(0, 2) === 0;
    const I = img(seg);
    const kS = ks(k);
    const onLine = `${I} lies on line ${seg} and is ${kS} times as long as ${seg}`;
    const newLine = `${I} is on a new line parallel to ${seg} and is ${kS} times as long as ${seg}`;
    const answer = on ? onLine : newLine;
    return mcCard(
      `Segment ${seg} is dilated (stretched or shrunk from a center point) with scale factor ${kS}. The center ${on ? `lies on line ${seg}` : `is not on line ${seg}`}. Which statement about the image ${I} is true?`,
      "A dilation never turns a segment. Where the center sits decides whether the image stays on the same line, and the scale factor decides its length.",
      answer,
      [
        { value: on ? newLine : onLine, why: on ? "When the center is on the line, every point slides along that same line." : "Only a center on the line keeps the image on that line.", step: 1 },
        { value: `${I} is perpendicular to ${seg} and is ${kS} times as long as ${seg}`, why: "A dilation stretches or shrinks. It never turns a segment.", step: 0 },
        { value: `${I} is parallel to ${seg} and is the same length as ${seg}`, why: "Same length would need a scale factor of 1.", step: 2 },
        { value: on ? `${I} lies on line ${seg} and is ${ks(kSquared(k))} times as long as ${seg}` : `${I} is on a new line parallel to ${seg} and is ${ks(kSquared(k))} times as long as ${seg}`, why: "Lengths change by the scale factor itself. Its square is for areas.", step: 2 },
      ],
      [
        "a dilation keeps directions: the image of a line is parallel to it, or is the very same line when the center is on it",
        on ? `the center is on line ${seg}, so ${I} stays on line ${seg}` : `the center is not on line ${seg}, so ${I} lands on a different line, parallel to ${seg}`,
        `every length is multiplied by ${kS}, so ${I} is ${kS} times as long as ${seg}`,
      ]
    );
  }
  // Distances from the center, or between a point and its image.
  const k = pick<K>([
    { n: 2, d: 1 },
    { n: 3, d: 1 },
    { n: 4, d: 1 },
    { n: 1, d: 2 },
    { n: 1, d: 3 },
    { n: 3, d: 2 },
    { n: 5, d: 2 },
  ]);
  const C = pick(CENTER_NAMES);
  const A = pick(POINT_NAMES);
  const d = k.d * randInt(2, 8);
  const far = (d * k.n) / k.d;
  const fromA = randInt(0, 1) === 0;
  const prompt = `Point ${C} is the center of a dilation, which multiplies every distance from ${C} by the scale factor ${ks(k)}. Point ${A} is ${d} units from ${C}, and ${A}′ is its image. How far is ${A}′ from ${fromA ? A : C}?`;
  if (!fromA) {
    return numCard(
      prompt,
      "A dilation multiplies every distance from the center by the scale factor.",
      far,
      [
        trap(Math.abs(far - d), `That is how far ${A} moved. The question asks the distance from ${C}.`, 1),
        trap(r2(d + kv(k)), "A scale factor multiplies the distance from the center. It is not added.", 1),
        trap(r2(d / kv(k)), "The image is the scale factor times as far from the center, so multiply.", 1),
      ],
      [`a dilation multiplies distances from the center ${C} by ${ks(k)}`, `${C}${A}′ = ${d} × ${ks(k)} = ${far}`]
    );
  }
  const gap = Math.abs(far - d);
  return numCard(
    prompt,
    `First find how far ${A}′ is from ${C}. ${A} and ${A}′ are on the same ray from ${C}, so subtract the two distances.`,
    gap,
    [
      trap(far, `That is the distance from ${C} to ${A}′. The question asks the distance from ${A}.`, 1),
      trap(far + d, `${A} and ${A}′ are on the same side of ${C}, along one ray, so subtract the distances.`, 1),
      trap(r2(Math.abs(d - kv(k))), `Find the distance from ${C} to ${A}′ first, by multiplying ${d} by the scale factor.`, 0),
    ],
    [
      `${A}′ is on ray ${C}${A}, ${ks(k)} times as far from ${C}: ${C}${A}′ = ${d} × ${ks(k)} = ${far}`,
      `${A} and ${A}′ are on the same side of ${C}, so ${A}${A}′ = ${Math.max(far, d)} − ${Math.min(far, d)} = ${gap}`,
    ]
  );
}

/* ── Similar triangles ─────────────────────────────────────────────────── */

const TRI_PAIRS: [string, string][] = [
  ["ABC", "DEF"],
  ["PQR", "XYZ"],
  ["JKL", "MNP"],
  ["RST", "UVW"],
  ["LMN", "QRS"],
  ["GHJ", "KLM"],
];

const K_TRI: K[] = [
  { n: 2, d: 1 },
  { n: 3, d: 1 },
  { n: 3, d: 2 },
  { n: 5, d: 2 },
  { n: 4, d: 3 },
  { n: 2, d: 3 },
  { n: 1, d: 2 },
  { n: 5, d: 3 },
  { n: 3, d: 4 },
];

const SIDE_IDX: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 2],
];
const side = (t: string, s: [number, number]) => `${t[s[0]]}${t[s[1]]}`;
const sailIntro = (t1: string, t2: string) => `Sail ${t1} and model ${t2} are similar (same shape, different size), with corners ${t1[0]}, ${t1[1]}, ${t1[2]} matching ${t2[0]}, ${t2[1]}, ${t2[2]}.`;

const SIM_YES_AA = "Yes, by AA similarity";
const SIM_YES_SSS = "Yes, by SSS similarity";
const SIM_YES_SAS = "Yes, by SAS similarity";
const SIM_NO = "No, they are not similar";

/** Triangles with whole sides, shortest first, that pass the triangle inequality. */
const BASE_TRIANGLES: [number, number, number][] = [
  [2, 3, 4],
  [3, 4, 6],
  [4, 5, 7],
  [3, 5, 7],
  [4, 6, 7],
  [5, 6, 8],
  [2, 4, 5],
  [3, 4, 5],
  [5, 7, 9],
  [4, 7, 9],
  [3, 6, 7],
  [5, 8, 11],
];

const isTriangle = (s: number[]) => {
  const [a, b, c] = [...s].sort((x, y) => x - y);
  return a > 0 && a + b > c;
};

function similarTriangles(i: number): PracticeProblem {
  const kind = i % 7;
  const [t1, t2] = pick(TRI_PAIRS);
  if (kind === 0) {
    // A missing side from a similarity statement.
    const k = pick(K_TRI);
    const i1 = randInt(0, 2);
    const first = SIDE_IDX[i1];
    const second = SIDE_IDX[(i1 + randInt(1, 2)) % 3];
    const a = randInt(2, 9);
    let b = randInt(2, 9);
    if (a === b) b = a + 1;
    // The fully known triangle is t1 (sides × d) or, now and then, t2.
    const forward = randInt(0, 2) !== 0;
    const [kn, kd] = forward ? [k.n, k.d] : [k.d, k.n];
    const [tk, tu] = forward ? [t1, t2] : [t2, t1];
    const v1 = kd * a;
    const v2 = kd * b;
    const w1 = kn * a;
    const ans = kn * b;
    const s1 = side(tk, first);
    const s2 = side(tk, second);
    const s1i = side(tu, first);
    const s2i = side(tu, second);
    return numCard(
      `${sailIntro(t1, t2)} Lengths are in cm. ${s1} = ${v1}, ${s2} = ${v2} and ${s1i} = ${w1}. Find ${s2i}.`,
      `Matching sides are named by matching letters. Find the scale factor from ${s1} to ${s1i}, then use it on ${s2}.`,
      ans,
      [
        trap(v2 + (w1 - v1), "Similar triangles grow by multiplying every side by one scale factor, not by adding the same amount.", 1),
        trap(r2((v2 * v1) / w1), `Check the direction: ${s2i} is in triangle ${tu}, so the scale factor is ${s1i} ÷ ${s1}.`, 1),
        trap(r2((w1 * v1) / v2), `Match sides by their letters: ${s2} goes with ${s2i}.`, 0),
      ],
      [
        `${s1} matches ${s1i} and ${s2} matches ${s2i}, by the order of the letters`,
        `scale factor from triangle ${tk} to triangle ${tu}: ${s1i} ÷ ${s1} = ${w1} ÷ ${v1} = ${ratioText(w1 / v1)}`,
        `${s2i} = ${s2} × ${w1} ÷ ${v1} = ${v2} × ${w1} ÷ ${v1} = ${ans}`,
      ]
    );
  }
  if (kind === 1) {
    // AA: two triangles with two given angles each.
    let a1 = 5 * randInt(6, 16);
    let a2 = 5 * randInt(6, 16);
    while (180 - a1 - a2 < 20) {
      a1 = 5 * randInt(6, 14);
      a2 = 5 * randInt(6, 14);
    }
    const a3 = 180 - a1 - a2;
    const set = [a1, a2, a3];
    const pair = pick<[number, number]>([
      [0, 1],
      [0, 2],
      [1, 2],
    ]);
    let g1 = set[pair[0]];
    let g2 = set[pair[1]];
    if (randInt(0, 1) === 0) {
      const bump = pick([-10, -5, 5, 10]);
      if (180 - g1 - g2 - bump >= 15 && g2 + bump >= 15) g2 += bump;
      else g1 -= Math.abs(bump);
    }
    if (randInt(0, 1) === 0) [g1, g2] = [g2, g1];
    const g3 = 180 - g1 - g2;
    const s1 = [...set].sort((x, y) => x - y);
    const s2 = [g1, g2, g3].sort((x, y) => x - y);
    const same = s1.every((v, j) => v === s2[j]);
    const noSides = [
      { value: SIM_YES_SSS, why: "SSS needs three side lengths, and no sides are given here.", step: 3 },
      { value: SIM_YES_SAS, why: "SAS needs two sides, and no sides are given here.", step: 3 },
    ];
    return mcCard(
      `A flag is cut as triangle ${t1}, with angle ${t1[0]} = ${a1}° and angle ${t1[1]} = ${a2}°. A second flag is triangle ${t2}, with angle ${t2[0]} = ${g1}° and angle ${t2[2]} = ${g2}°. Are the flags similar (same shape, different size)?`,
      "Find the third angle of each triangle (the three angles add to 180°), then compare the two lists of angles.",
      same ? SIM_YES_AA : SIM_NO,
      same
        ? [{ value: SIM_NO, why: "The matching angles can sit at different letters. Find each third angle and compare the full lists.", step: 2 }, ...noSides]
        : [{ value: SIM_YES_AA, why: "AA needs two pairs of equal angles. Compare all three angles of each triangle.", step: 2 }, ...noSides],
      [
        `third angle of triangle ${t1}: 180 − ${a1} − ${a2} = ${a3}°`,
        `third angle of triangle ${t2}: 180 − ${g1} − ${g2} = ${g3}°`,
        `triangle ${t1} has ${s1.join("°, ")}°; triangle ${t2} has ${s2.join("°, ")}°`,
        same ? "all three angles match, so the triangles are similar by AA" : "the angles do not all match, so the triangles are not similar",
      ]
    );
  }
  if (kind === 2) {
    // SSS or SAS, similar or not.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
      { n: 1, d: 2 },
    ]);
    const breakIt = randInt(0, 2) === 0;
    if (randInt(0, 1) === 0) {
      const tri = pick(BASE_TRIANGLES);
      const base = tri.map((v) => v * k.d);
      let other = tri.map((v) => v * k.n);
      if (breakIt) {
        const j = randInt(1, 2);
        for (const delta of [pick([-1, 1, 2]), 1, 2]) {
          const tryIt = other.map((v, idx) => (idx === j ? v + delta : v));
          if (isTriangle(tryIt)) {
            other = tryIt;
            break;
          }
        }
      }
      const order = pick([
        [0, 1, 2],
        [2, 0, 1],
        [1, 2, 0],
        [2, 1, 0],
        [0, 2, 1],
      ]);
      const shown = order.map((idx) => other[idx]);
      const sorted = [...other].sort((x, y) => x - y);
      const ratios = sorted.map((v, idx) => v / base[idx]);
      const same = ratios.every((v) => Math.abs(v - ratios[0]) < 1e-9);
      const noAngles = [
        { value: SIM_YES_SAS, why: "SAS needs an angle between two sides, and no angles are given here.", step: 2 },
        { value: SIM_YES_AA, why: "AA needs angles, and only sides are given here.", step: 2 },
      ];
      return mcCard(
        `Sail ${t1} has sides ${base[0]}, ${base[1]} and ${base[2]} cm. Sail ${t2} has sides ${shown[0]}, ${shown[1]} and ${shown[2]} cm. Are the sails similar (same shape, different size)?`,
        "Sort each triangle's sides from shortest to longest, then divide each side of one by the matching side of the other. Similar means every ratio is the same.",
        same ? SIM_YES_SSS : SIM_NO,
        same
          ? [{ value: SIM_NO, why: "Match shortest with shortest and longest with longest before you divide.", step: 0 }, ...noAngles]
          : [{ value: SIM_YES_SSS, why: "All three ratios must be equal for SSS. Check every pair of matching sides, not only the first.", step: 1 }, ...noAngles],
        [
          `list each triangle's sides from shortest to longest: ${base.join(", ")} and ${sorted.join(", ")}`,
          `divide matching sides: ${sorted.map((v, idx) => `${v} ÷ ${base[idx]} = ${ratioText(v / base[idx])}`).join(", ")}`,
          same ? `every ratio is ${ratioText(ratios[0])}, so the triangles are similar by SSS` : "the ratios are not all equal, so the triangles are not similar",
        ]
      );
    }
    const ang = 5 * randInt(6, 22);
    const p = randInt(2, 7);
    let q = randInt(2, 7);
    if (p === q) q = p + 2;
    let ang2 = ang;
    const P1 = p * k.d;
    const Q1 = q * k.d;
    let P2 = p * k.n;
    const Q2 = q * k.n;
    let broken = "";
    if (breakIt) {
      if (randInt(0, 1) === 0) {
        ang2 = ang + pick([-10, -5, 5, 10]);
        broken = "angle";
      } else {
        // Off by a little, and never proportional the other way round either.
        for (const delta of [pick([-1, 1, 2]), 1, 2, 3]) {
          const t = p * k.n + delta;
          if (Math.abs(t / P1 - Q2 / Q1) > 1e-9 && Math.abs(t / Q1 - Q2 / P1) > 1e-9) {
            P2 = t;
            break;
          }
        }
        broken = "side";
      }
    }
    const rA = P2 / P1;
    const rB = Q2 / Q1;
    const same = ang === ang2 && Math.abs(rA - rB) < 1e-9;
    const sA = `${t1[0]}${t1[1]}`;
    const sB = `${t1[0]}${t1[2]}`;
    const tA = `${t2[0]}${t2[1]}`;
    const tB = `${t2[0]}${t2[2]}`;
    const notGiven = [
      { value: SIM_YES_SSS, why: "SSS needs all three sides of each triangle, and the third sides are not given.", step: 2 },
      { value: SIM_YES_AA, why: "AA needs two pairs of equal angles, and only one angle of each triangle is given.", step: 2 },
    ];
    return mcCard(
      `Sail ${t1} (lengths in cm) has ${sA} = ${P1}, ${sB} = ${Q1} and angle ${t1[0]} = ${ang}°. Sail ${t2} has ${tA} = ${P2}, ${tB} = ${Q2} and angle ${t2[0]} = ${ang2}°. Are the sails similar (same shape, different size)?`,
      "For SAS, the angles between the two given sides must be equal, and the two pairs of sides around them must have the same ratio.",
      same ? SIM_YES_SAS : SIM_NO,
      same
        ? [{ value: SIM_NO, why: "Divide each side of the second triangle by its matching side in the first. Equal ratios with an equal angle between them is enough.", step: 1 }, ...notGiven]
        : [{ value: SIM_YES_SAS, why: broken === "angle" ? "SAS needs the angles between the sides to be equal. Compare them." : "SAS needs both pairs of sides in the same ratio. Divide both pairs.", step: broken === "angle" ? 0 : 1 }, ...notGiven],
      [
        `the angles between the given sides: angle ${t1[0]} = ${ang}° and angle ${t2[0]} = ${ang2}°, ${ang === ang2 ? "equal" : "not equal"}`,
        `ratios of the sides around them: ${tA} ÷ ${sA} = ${P2} ÷ ${P1} = ${ratioText(rA)} and ${tB} ÷ ${sB} = ${Q2} ÷ ${Q1} = ${ratioText(rB)}`,
        same ? "equal included angles and equal ratios, so the triangles are similar by SAS" : ang !== ang2 ? "the included angles are not equal, so the triangles are not similar" : "the two ratios are not equal, so the triangles are not similar",
      ]
    );
  }
  if (kind === 3) {
    // Side splitter: a segment parallel to one side cuts the other two sides proportionally.
    const [A, B, C] = t1.split("");
    const [D, E] = [t2[0], t2[1]];
    const m = randInt(1, 3);
    const n = randInt(1, 3) + (m === 1 ? 1 : 0);
    const p = randInt(2, 6);
    let q = randInt(2, 7);
    if (p === q) q = p + 1;
    const AD = p * m;
    const DB = q * m;
    const AE = p * n;
    const EC = q * n;
    const setup = `A roof frame is triangle ${t1}. A crossbeam ${D}${E} joins point ${D} on side ${A}${B} to point ${E} on side ${A}${C}, parallel to the base ${B}${C}. Lengths are in feet.`;
    const ratioLine = `${D}${E} ∥ ${B}${C}, so ${A}${D} ÷ ${D}${B} = ${A}${E} ÷ ${E}${C}`;
    const v = randInt(0, 2);
    if (v === 0) {
      return numCard(
        `${setup} ${A}${D} = ${AD}, ${D}${B} = ${DB} and ${A}${E} = ${AE}. Find ${E}${C}.`,
        `A segment parallel to one side splits the other two sides in the same ratio: ${A}${D} ÷ ${D}${B} = ${A}${E} ÷ ${E}${C}.`,
        EC,
        [
          trap(r2((AE * AD) / DB), `Keep the pieces in the same order on both sides: ${A}${D} ÷ ${D}${B} = ${A}${E} ÷ ${E}${C}.`, 0),
          trap(AE + (DB - AD), "The pieces are in proportion, so multiply by a ratio. Adding the same amount does not keep the proportion.", 1),
          trap(AE + EC, `That is the whole side ${A}${C}. The question asks only for the piece ${E}${C}.`, 2),
        ],
        [ratioLine, `${AD} ÷ ${DB} = ${AE} ÷ ${E}${C}`, `${E}${C} = ${AE} × ${DB} ÷ ${AD} = ${EC}`]
      );
    }
    if (v === 1) {
      return numCard(
        `${setup} ${A}${D} = ${AD}, ${D}${B} = ${DB} and ${E}${C} = ${EC}. Find ${A}${E}.`,
        `A segment parallel to one side splits the other two sides in the same ratio: ${A}${D} ÷ ${D}${B} = ${A}${E} ÷ ${E}${C}.`,
        AE,
        [
          trap(r2((EC * DB) / AD), `Keep the pieces in the same order on both sides: ${A}${D} ÷ ${D}${B} = ${A}${E} ÷ ${E}${C}.`, 0),
          trap(EC - (DB - AD), "The pieces are in proportion, so multiply by a ratio. Subtracting the same amount does not keep the proportion.", 1),
          trap(AE + EC, `That is the whole side ${A}${C}. The question asks only for the piece ${A}${E}.`, 2),
        ],
        [ratioLine, `${AD} ÷ ${DB} = ${A}${E} ÷ ${EC}`, `${A}${E} = ${EC} × ${AD} ÷ ${DB} = ${AE}`]
      );
    }
    // DE from BC: the small triangle ADE is similar to triangle ABC.
    const AB = AD + DB;
    const t = randInt(1, 3);
    const BC = AB * t;
    const DE = AD * t;
    return numCard(
      `${setup} ${A}${D} = ${AD}, ${D}${B} = ${DB} and ${B}${C} = ${BC}. Find ${D}${E}.`,
      `Triangle ${A}${D}${E} is similar to triangle ${A}${B}${C}. Compare ${A}${D} with the whole side ${A}${B}, not with ${D}${B}.`,
      DE,
      [
        trap(r2((BC * AD) / DB), `${D}${E} matches ${B}${C}, so compare ${A}${D} with the whole side ${A}${B}, which is ${A}${D} + ${D}${B}.`, 1),
        trap(BC - DB, "The triangles are similar, so the sides are in proportion. Subtracting a length does not keep the proportion.", 2),
        trap(r2((BC * DB) / AB), `${D}${E} is in the small triangle ${A}${D}${E}, so use ${A}${D}, the side it shares with that triangle.`, 2),
      ],
      [
        `${D}${E} ∥ ${B}${C}, so triangle ${A}${D}${E} is similar to triangle ${A}${B}${C}: they share angle ${A}, and the corresponding angles at ${D} and ${B} are equal`,
        `${A}${B} = ${AD} + ${DB} = ${AB}`,
        `${D}${E} = ${B}${C} × ${A}${D} ÷ ${A}${B} = ${BC} × ${AD} ÷ ${AB} = ${DE}`,
      ]
    );
  }
  if (kind === 4) {
    // The altitude to the hypotenuse.
    const [A, B, C] = t1.split("");
    const D = t2[0];
    const tt = randInt(1, 3);
    let m = randInt(1, 4);
    let n = randInt(1, 4);
    if (m === n) n = m + 1;
    const v = randInt(0, 2);
    const setup = `Triangle ${t1} has a right angle at ${C}. A line from ${C} meets the hypotenuse ${A}${B} (the side across from ${C}) at a right angle, at point ${D}.`;
    if (v === 0) {
      const AD = tt * m * m;
      const DB = tt * n * n;
      const CD = tt * m * n;
      return numCard(
        `${setup} ${A}${D} = ${AD} and ${D}${B} = ${DB}. How long is the line ${C}${D} (the altitude)?`,
        `The two small triangles are similar, so ${A}${D} ÷ ${C}${D} = ${C}${D} ÷ ${D}${B}. That means ${C}${D}² = ${A}${D} × ${D}${B}.`,
        CD,
        [
          trap((AD + DB) / 2, "The altitude is the geometric mean of the two pieces: multiply them and take the square root. Averaging is a different mean.", 1),
          trap(AD * DB, `${AD} × ${DB} is ${C}${D}². Take its square root.`, 3),
          trap(r2(Math.sqrt(AD * (AD + DB))), `That uses the whole hypotenuse, which gives a leg. The altitude uses the two pieces ${A}${D} and ${D}${B}.`, 1),
        ],
        [
          `the altitude splits triangle ${t1} into two smaller triangles that are similar to each other`,
          `so ${A}${D} ÷ ${C}${D} = ${C}${D} ÷ ${D}${B}, which means ${C}${D}² = ${A}${D} × ${D}${B}`,
          `${C}${D}² = ${AD} × ${DB} = ${AD * DB}`,
          `${C}${D} = √${AD * DB} = ${CD}`,
        ]
      );
    }
    // A leg: leg² = (the piece next to it) × (the whole hypotenuse).
    if (m > n) [m, n] = [n, m];
    const near = tt * m * m;
    const whole = tt * n * n;
    const other = whole - near;
    const leg = tt * m * n;
    const useA = v === 1;
    const L = useA ? `${A}${C}` : `${B}${C}`;
    const nearName = useA ? `${A}${D}` : `${D}${B}`;
    const otherName = useA ? `${D}${B}` : `${A}${D}`;
    const [AD, DB] = useA ? [near, other] : [other, near];
    return numCard(
      `${setup} ${A}${D} = ${AD} and ${D}${B} = ${DB}. How long is leg ${L}?`,
      `The small triangle that holds ${L} is similar to triangle ${t1}. So ${L}² = ${nearName} × ${A}${B}: the piece next to ${L} times the whole hypotenuse.`,
      leg,
      [
        trap(r2(Math.sqrt(AD * DB)), "Multiplying the two pieces gives the altitude squared. A leg uses the piece next to it and the whole hypotenuse.", 1),
        trap(near * whole, `${near} × ${whole} is ${L}². Take its square root.`, 4),
        trap(r2(Math.sqrt(other * whole)), `Use the piece next to ${L}, which is ${nearName}, not ${otherName}.`, 1),
      ],
      [
        `the small triangle holding ${L} and triangle ${t1} share angle ${useA ? A : B} and both have a right angle, so they are similar`,
        `so ${nearName} ÷ ${L} = ${L} ÷ ${A}${B}, which means ${L}² = ${nearName} × ${A}${B}`,
        `${A}${B} = ${AD} + ${DB} = ${whole}`,
        `${L}² = ${near} × ${whole} = ${near * whole}`,
        `${L} = √${near * whole} = ${leg}`,
      ]
    );
  }
  if (kind === 5) {
    // Perimeters of similar triangles.
    const k = pick(K_TRI);
    const sIdx = SIDE_IDX[randInt(0, 2)];
    const a = randInt(2, 8);
    const v = a * k.d;
    const w = a * k.n;
    const per = k.d * randInt(2 * a + 2, 3 * a);
    const ans = (per * k.n) / k.d;
    const s1 = side(t1, sIdx);
    const s2 = side(t2, sIdx);
    return numCard(
      `${sailIntro(t1, t2)} ${s1} = ${v} cm and ${s2} = ${w} cm. The perimeter (distance around) of sail ${t1} is ${per} cm. Find the model's perimeter, in cm.`,
      "Every length of a similar triangle, the perimeter included, is multiplied by the same scale factor.",
      ans,
      [
        trap(per + (w - v), "Each of the three sides grows by the scale factor, so the perimeter is multiplied, not increased by one side's change.", 2),
        trap(r2((per * v) / w), `Check the direction: the scale factor from ${t1} to ${t2} is ${s2} ÷ ${s1}.`, 0),
        trap(r2((per * w * w) / (v * v)), "Perimeter is a length, so it scales by the scale factor itself. Squaring it is for areas.", 1),
      ],
      [
        `${s1} matches ${s2}, so the scale factor from triangle ${t1} to triangle ${t2} is ${w} ÷ ${v} = ${ratioText(w / v)}`,
        "a perimeter is a sum of lengths, so it is multiplied by the same scale factor",
        `perimeter of ${t2} = ${per} × ${w} ÷ ${v} = ${ans}`,
      ]
    );
  }
  // Shadows: similar right triangles made by the sun.
  const name = pick(PROBLEM_NAMES);
  const h = pick([5, 6]);
  const s = randInt(2, 8);
  const r = randInt(3, 8);
  const S = s * r;
  const H = h * r;
  const thing = pick(["flagpole", "tree", "light pole", "billboard post", "climbing wall"]);
  const sun = "the sun's rays make the same angle with the flat ground for both, and both stand at right angles to it, so the two triangles are similar by AA";
  if (randInt(0, 1) === 0) {
    return numCard(
      `${name} is ${h} feet tall and casts a shadow ${s} feet long. At the same moment, a ${thing} nearby casts a shadow ${S} feet long. How tall is the ${thing}, in feet?`,
      "The sun hits both at the same angle and both stand straight up, so the two triangles are similar. Height ÷ shadow is the same for both.",
      H,
      [
        trap(h + (S - s), "Similar triangles multiply, they do not add: the shadow grew by a factor, so the height grows by the same factor.", 1),
        trap(r2((h * s) / S), `Set up height ÷ shadow the same way for both: ${h} ÷ ${s} = height ÷ ${S}.`, 1),
        trap(r2((S * s) / h), "Keep heights with heights and shadows with shadows in the proportion.", 1),
      ],
      [sun, `height ÷ shadow is the same: ${h} ÷ ${s} = height ÷ ${S}`, `height = ${h} × ${S} ÷ ${s} = ${H}`]
    );
  }
  return numCard(
    `${name} is ${h} feet tall and casts a shadow ${s} feet long. At the same moment, a ${thing} nearby that is ${H} feet tall casts a shadow. How long is the ${thing}'s shadow, in feet?`,
    "The sun hits both at the same angle and both stand straight up, so the two triangles are similar. Shadow ÷ height is the same for both.",
    S,
    [
      trap(s + (H - h), "Similar triangles multiply, they do not add: the height grew by a factor, so the shadow grows by the same factor.", 1),
      trap(r2((s * h) / H), `Set up shadow ÷ height the same way for both: ${s} ÷ ${h} = shadow ÷ ${H}.`, 1),
      trap(r2((H * h) / s), "Keep heights with heights and shadows with shadows in the proportion.", 1),
    ],
    [sun, `shadow ÷ height is the same: ${s} ÷ ${h} = shadow ÷ ${H}`, `shadow = ${s} × ${H} ÷ ${h} = ${S}`]
  );
}

/* ── Scale factor, area and volume ─────────────────────────────────────── */

const FLAT = ["photo print", "poster", "garden bed", "floor plan", "park map", "banner"] as const;
const FLAT_PLURAL = ["photo prints", "posters", "garden beds", "floor plans", "park maps", "banners"] as const;
const SOLIDS = ["storage box", "flower pot", "paper cup", "water tank", "fish tank"] as const;
const SOLIDS_PLURAL = ["storage boxes", "flower pots", "paper cups", "water tanks", "fish tanks"] as const;

const K_DEC: K[] = [
  { n: 2, d: 1 },
  { n: 3, d: 1 },
  { n: 4, d: 1 },
  { n: 5, d: 1 },
  { n: 3, d: 2 },
  { n: 5, d: 2 },
];

function scaleAreaVolume(i: number): PracticeProblem {
  const kind = i % 8;
  if (kind === 0) {
    // New area after a dilation.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 4, d: 1 },
      { n: 5, d: 1 },
      { n: 1, d: 2 },
      { n: 1, d: 3 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
      { n: 2, d: 3 },
    ]);
    const A = k.d * k.d * randInt(2, 12);
    const ans = (A * k.n * k.n) / (k.d * k.d);
    const k2 = ks(kSquared(k));
    const u = pick(["cm", "inches", "feet", "meters"]);
    return numCard(
      `A ${pick(FLAT)} covers ${A} square ${u}. A copy is made with scale factor ${ks(k)} (every length is multiplied by ${ks(k)}). How much area does the copy cover, in square ${u}?`,
      "Area multiplies two lengths, and each length is multiplied by the scale factor. So area is multiplied by the scale factor squared.",
      ans,
      [
        trap(r2(A * kv(k)), "Area is length times length, and both lengths change, so use the scale factor twice.", 0),
        trap(r2(A * kv(k) ** 3), "Cubing the scale factor is for volume. Area uses two lengths, so square it.", 0),
        trap(r2(A * 2 * kv(k)), `Squaring ${ks(k)} means ${ks(k)} × ${ks(k)}, not 2 × ${ks(k)}.`, 1),
      ],
      [
        "every length is multiplied by the scale factor, and area multiplies two lengths, so area is multiplied by the scale factor squared",
        `(${ks(k)})² = ${ks(k)} × ${ks(k)} = ${k2}`,
        `new area = ${A} × ${k2} = ${ans}`,
      ]
    );
  }
  if (kind === 1) {
    // New volume after scaling.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 4, d: 1 },
      { n: 1, d: 2 },
      { n: 1, d: 3 },
      { n: 3, d: 2 },
    ]);
    const V = k.d ** 3 * randInt(2, 15);
    const ans = (V * k.n ** 3) / k.d ** 3;
    const k3 = ks(kCubed(k));
    const solid = pick(SOLIDS);
    const u = pick(["cm", "inches", "feet"]);
    return numCard(
      `A ${solid} holds ${V} cubic ${u}. A copy is built with scale factor ${ks(k)} (every length is multiplied by ${ks(k)}). How much does the copy hold, in cubic ${u}?`,
      "Volume multiplies three lengths. Each one is multiplied by the scale factor, so volume is multiplied by the scale factor cubed.",
      ans,
      [
        trap(r2(V * kv(k)), "Volume uses three lengths, and all three change, so use the scale factor three times.", 0),
        trap(r2(V * kv(k) ** 2), "Squaring the scale factor is for area. Volume uses three lengths, so cube it.", 0),
        trap(r2(V * 3 * kv(k)), `Cubing ${ks(k)} means ${ks(k)} × ${ks(k)} × ${ks(k)}, not 3 × ${ks(k)}.`, 1),
      ],
      [
        "volume multiplies three lengths, and each is multiplied by the scale factor, so volume is multiplied by the scale factor cubed",
        `(${ks(k)})³ = ${ks(k)} × ${ks(k)} × ${ks(k)} = ${k3}`,
        `new volume = ${V} × ${k3} = ${ans}`,
      ]
    );
  }
  if (kind === 2) {
    // The scale factor from two areas.
    const k = pick(K_DEC);
    const c = randInt(2, 9);
    const A1 = c * k.d * k.d;
    const A2 = c * k.n * k.n;
    const r = A2 / A1;
    const u = pick(["cm", "inches", "units"]);
    return numCard(
      `Two ${pick(FLAT_PLURAL)} have the same shape and cover ${A1} and ${A2} square ${u}. What scale factor (the number every length is multiplied by) takes the smaller to the larger? If it is not a whole number, write it as a decimal.`,
      "Divide the areas. Areas grow by the scale factor squared, so the scale factor is the square root of the area ratio.",
      kv(k),
      [
        trap(r, "That is the area ratio. Areas grow by the scale factor squared, so take the square root.", 2),
        trap(r2(r / 2), "To undo squaring, take the square root. Halving is a different thing.", 2),
        trap(r2(1 / kv(k)), "From the smaller to the larger means the larger divided by the smaller.", 0),
      ],
      [`area ratio: ${A2} ÷ ${A1} = ${fmtNum(r)}`, `areas grow by the scale factor squared, so (scale factor)² = ${fmtNum(r)}`, `scale factor = √${fmtNum(r)} = ${fmtNum(kv(k))}`]
    );
  }
  if (kind === 3) {
    // The scale factor from two volumes.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 4, d: 1 },
      { n: 3, d: 2 },
      { n: 5, d: 2 },
    ]);
    const c = randInt(2, 6);
    const V1 = c * k.d ** 3;
    const V2 = c * k.n ** 3;
    const r = V2 / V1;
    const u = pick(["cm", "inches", "feet"]);
    return numCard(
      `Two ${pick(SOLIDS_PLURAL)} have the same shape and hold ${V1} and ${V2} cubic ${u}. What scale factor (the number every length is multiplied by) takes the smaller to the larger? If it is not a whole number, write it as a decimal.`,
      "Divide the volumes. Volumes grow by the scale factor cubed, so the scale factor is the cube root of the volume ratio.",
      kv(k),
      [
        trap(r, "That is the volume ratio. Volumes grow by the scale factor cubed, so take the cube root.", 2),
        trap(r2(r / 3), "To undo cubing, take the cube root. Dividing by 3 is a different thing.", 2),
        trap(r2(Math.sqrt(r)), "A square root undoes squaring, which is for areas. Volume needs the cube root.", 2),
      ],
      [`volume ratio: ${V2} ÷ ${V1} = ${fmtNum(r)}`, `volumes grow by the scale factor cubed, so (scale factor)³ = ${fmtNum(r)}`, `scale factor = ∛${fmtNum(r)} = ${fmtNum(kv(k))}`]
    );
  }
  if (kind === 4) {
    // The surface area of the larger solid, from two volumes.
    const k = pick<K>([
      { n: 2, d: 1 },
      { n: 3, d: 1 },
      { n: 3, d: 2 },
      { n: 4, d: 3 },
      { n: 5, d: 2 },
    ]);
    const c = randInt(1, 4);
    const V1 = c * k.d ** 3;
    const V2 = c * k.n ** 3;
    const S1 = k.d * k.d * randInt(3, 15);
    const S2 = (S1 * k.n * k.n) / (k.d * k.d);
    const r = V2 / V1;
    return numCard(
      `Two ${pick(SOLIDS_PLURAL)} have the same shape and hold ${V1} and ${V2} cubic cm. The smaller needs ${S1} square cm of paint to cover its outside. How many square cm of paint does the larger need?`,
      "Find the scale factor from the volumes first: the cube root of their ratio. Surface area is an area, so it grows by the scale factor squared.",
      S2,
      [
        trap(r2(S1 * r), "Surface area is an area, so it scales by the scale factor squared. The volume ratio is the cube.", 2),
        trap(r2(S1 * kv(k)), "Surface area is an area, so square the scale factor before multiplying.", 2),
        trap(S1 + (V2 - V1), "Areas and volumes are different kinds of measure, so they cannot be added together.", 0),
      ],
      [
        `volume ratio: ${V2} ÷ ${V1} = ${ks(kCubed(k))}`,
        `(scale factor)³ = ${ks(kCubed(k))}, so the scale factor is ${ks(k)}`,
        `surface area grows by (${ks(k)})² = ${ks(kSquared(k))}`,
        `larger surface area = ${S1} × ${ks(kSquared(k))} = ${S2}`,
      ]
    );
  }
  if (kind === 5) {
    // A matching length from two areas.
    const k = pick(K_DEC);
    const c = randInt(2, 7);
    const A1 = c * k.d * k.d;
    const A2 = c * k.n * k.n;
    const e = randInt(2, 9);
    const L = e * k.d;
    const ans = e * k.n;
    const r = A2 / A1;
    return numCard(
      `Two ${pick(FLAT_PLURAL)} have the same shape and cover ${A1} and ${A2} square inches. One side of the smaller is ${L} inches long. How long is the matching side of the larger, in inches?`,
      "Lengths grow by the scale factor, and areas by its square. Take the square root of the area ratio to get the scale factor first.",
      ans,
      [
        trap(r2(L * r), "The area ratio is the scale factor squared. A length grows by the scale factor itself, so take the square root first.", 1),
        trap(L + (A2 - A1), "A length and an area are different kinds of measure, so they cannot be added together.", 0),
        trap(r2((L * r) / 2), "Undo the square with a square root, not by halving.", 1),
      ],
      [`area ratio: ${A2} ÷ ${A1} = ${fmtNum(r)}`, `scale factor = √${fmtNum(r)} = ${fmtNum(kv(k))}`, `matching side = ${L} × ${fmtNum(kv(k))} = ${ans}`]
    );
  }
  if (kind === 6) {
    // How many times as large: a length, an area or a volume.
    const k = pick([2, 3, 4, 5, 10]);
    const solid = pick(SOLIDS);
    const measure = pick(["volume", "surface area", "area of the base", "height", "volume"] as const);
    const power = measure === "volume" ? 3 : measure === "height" ? 1 : 2;
    const times = (v: number) => `${v} times`;
    const kind2 = power === 3 ? "three lengths" : power === 2 ? "two lengths" : "one length";
    return mcCard(
      `A ${solid} is rebuilt with every length multiplied by ${k}. The new ${measure} is how many times the old ${measure}?${measure === "surface area" ? " (Surface area is the area of the whole outside.)" : ""}`,
      "Count how many lengths the measure multiplies together: one for a length, two for an area, three for a volume. Use the scale factor that many times.",
      times(k ** power),
      [
        { value: times(k ** 3), why: "Cubing the scale factor is for volume, which uses three lengths.", step: 0 },
        { value: times(k ** 2), why: "Squaring the scale factor is for areas, which use two lengths.", step: 0 },
        { value: times(k), why: "Only lengths grow by the scale factor itself. Areas and volumes use it more than once.", step: 0 },
        { value: times(3 * k), why: `Using ${k} three times means ${k} × ${k} × ${k}, not 3 × ${k}.`, step: 1 },
        { value: times(2 * k), why: `Using ${k} twice means ${k} × ${k}, not 2 × ${k}.`, step: 1 },
      ],
      [
        `the ${measure} ${power === 1 ? "is" : "uses"} ${kind2}, so the scale factor ${k} is used ${power === 1 ? "once" : power === 2 ? "twice" : "three times"}`,
        power === 1 ? `the new ${measure} is ${k} times the old` : `${Array(power).fill(k).join(" × ")} = ${k ** power}, so the new ${measure} is ${k ** power} times the old`,
      ]
    );
  }
  // A smaller model: divide by the scale factor squared or cubed.
  const q = pick([2, 3, 4, 5, 10]);
  const thing = pick(["statue", "fountain", "lighthouse", "rocket", "sailboat"]);
  const vol = randInt(0, 1) === 0;
  const p = vol ? 3 : 2;
  const c = q >= 5 ? randInt(1, 6) : randInt(2, 12);
  const X = c * q ** p;
  const ans = X / q ** p;
  const measure = vol ? "volume" : "surface area";
  const u = vol ? "cubic feet" : "square feet";
  return numCard(
    `A model of a ${thing} is built so that every length is 1/${q} of the real length. The real ${thing} has a ${measure}${vol ? "" : " (the area to paint)"} of ${X} ${u}. What is the model's ${measure}, in ${u}?`,
    `Every length is multiplied by 1/${q}. ${vol ? `Volume uses three lengths, so divide by ${q} three times.` : `Surface area uses two lengths, so divide by ${q} twice.`}`,
    ans,
    [
      trap(X / q, `${vol ? "Volume" : "Surface area"} uses ${vol ? "three" : "two"} lengths, so the scale factor 1/${q} is used ${vol ? "three times" : "twice"}, not once.`, 0),
      trap(vol ? X / (q * q) : X / q ** 3, vol ? "Squaring the scale factor is for areas. Volume uses three lengths, so cube it." : "Cubing the scale factor is for volume. Surface area uses two lengths, so square it.", 0),
      trap(X * q ** p, "The model is smaller, so its measures shrink. Divide instead of multiplying.", 1),
    ],
    [`${measure} multiplies ${vol ? "three" : "two"} lengths, so it is multiplied by (1/${q})${vol ? "³" : "²"} = 1/${q ** p}`, `model ${measure} = ${X} ÷ ${q ** p} = ${ans}`]
  );
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-dilations": (seeds) => fillToCount("geo-dilations", seeds, PROBLEMS_PER_SKILL, dilations),
  "geo-similar-triangles": (seeds) => fillToCount("geo-similar-triangles", seeds, PROBLEMS_PER_SKILL, similarTriangles),
  "geo-scale-area-volume": (seeds) => fillToCount("geo-scale-area-volume", seeds, PROBLEMS_PER_SKILL, scaleAreaVolume),
};
