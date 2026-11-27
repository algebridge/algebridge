import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, fillToCount, fmtNum, frac, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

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

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** A point as the course writes it: (3, -6). */
const pt = (x: number, y: number) => `(${fmtNum(x)}, ${fmtNum(y)})`;

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${fmtNum(n)})` : fmtNum(n));

/** A rounded number for a trap value, never float garbage. */
const r4 = (x: number) => Math.round(x * 10000) / 10000;

/** The value of "3", "-2/3", "1.5"; NaN for anything else. */
function valueOf(text: string): number {
  const s = text.replace(/[−–]/g, "-").replace(/\s+/g, "");
  const m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/);
  if (!m) return NaN;
  return m[2] ? Number(m[1]) / Number(m[2]) : Number(m[1]);
}

const sameText = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

const sameValue = (a: string, b: string) => {
  const x = valueOf(a);
  const y = valueOf(b);
  return Number.isFinite(x) && Number.isFinite(y) ? Math.abs(x - y) < 1e-9 : sameText(a, b);
};

type Wrong = { value: string; why: string; step?: number };

/** The first three candidate wrong answers that are distinct from each other and from the key. */
function wrongThree(answer: string, candidates: Wrong[], same: (a: string, b: string) => boolean): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (!c.value || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  return out;
}

function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], steps: string[], same: (a: string, b: string) => boolean = sameText): PracticeProblem {
  const three = wrongThree(answer, wrong, same);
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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | null | false)[], steps: string[]): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation: steps.join(" → ") };
}

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "J", "K", "M", "N", "P", "Q", "R", "S", "T", "W"] as const;
const SHAPES = ["triangle", "rectangle", "square", "trapezoid", "parallelogram", "pentagon", "hexagon"] as const;
const UNITS = ["cm", "inches", "units", "mm", "feet"] as const;

/** Things people resize on purpose, with a side that has a natural word and sensible units. */
const THINGS = [
  { name: "photo", dim: "wide", units: ["cm", "inches"] },
  { name: "school logo", dim: "tall", units: ["cm", "inches"] },
  { name: "sticker", dim: "wide", units: ["mm", "cm"] },
  { name: "drawing", dim: "long", units: ["cm", "inches"] },
] as const;
function aThing() {
  const t = pick(THINGS);
  return { name: t.name as string, dim: t.dim as string, unit: pick(t.units) as string };
}

/** Fraction scale factors as [numerator, denominator]. */
const FRACTION_FACTORS: [number, number][] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [3, 2],
  [5, 2],
  [4, 3],
  [2, 5],
  [5, 4],
];
const DECIMAL_FACTORS = [0.5, 1.5, 2.5, 0.25, 0.75, 1.25, 0.2, 0.4, 0.6, 3.5] as const;

/** The smallest whole number a decimal scale factor turns into a whole number. */
function denomOf(k: number): number {
  for (let d = 1; d <= 100; d++) if (Number.isInteger(r4(k * d))) return d;
  return 100;
}

/* ── pa-dilations ─────────────────────────────────────────────────────── */

function dilatePoint(fractional: boolean): PracticeProblem {
  const L = pick(LETTERS);
  const [a, b] = fractional ? pick(FRACTION_FACTORS) : [randInt(2, 5), 1];
  const x = b * nz(fractional ? 5 : 7);
  const y = b * nz(fractional ? 5 : 7);
  const kText = frac(a, b);
  const X = (x * a) / b;
  const Y = (y * a) / b;
  const answer = pt(X, Y);
  const steps = [
    `a dilation from the origin multiplies both coordinates by the scale factor ${kText}`,
    b === 1 ? `x: ${x} × ${a} = ${X}` : `x: ${x} × ${kText} = ${x} ÷ ${b} × ${a} = ${X}`,
    b === 1 ? `y: ${y} × ${a} = ${Y}` : `y: ${y} × ${kText} = ${y} ÷ ${b} × ${a} = ${Y}`,
    `${L}′ = ${answer}`,
  ];
  const wrong: Wrong[] = [];
  if (b === 1) {
    wrong.push({ value: pt(x + a, y + a), why: "A dilation multiplies the coordinates by the scale factor. Adding it only slides the point.", step: 0 });
  } else {
    wrong.push({ value: pt(x * a, y * a), why: `Multiplying by ${kText} means multiplying by ${a} and dividing by ${b}. Both parts are needed.`, step: 1 });
    if (Number.isInteger((x * b) / a) && Number.isInteger((y * b) / a)) wrong.push({ value: pt((x * b) / a, (y * b) / a), why: `The scale factor is ${kText}, so that is what multiplies the coordinates, not its flip.`, step: 0 });
    wrong.push({ value: pt(x / b, y / b), why: `Dividing by ${b} is only half of multiplying by ${kText}. Multiply by ${a} too.`, step: 1 });
  }
  wrong.push({ value: pt(X, y), why: "Both coordinates are multiplied by the scale factor, not just x.", step: 2 });
  wrong.push({ value: pt(Y, X), why: "Keep the order of the coordinates: x first, then y.", step: 3 });
  return mcCard(
    `Point ${L}${pt(x, y)} is dilated using the origin (0, 0) as the center and a scale factor of ${kText} (every distance from the center is multiplied by ${kText}). What are the coordinates of its image ${L}′ (the new point)?`,
    `With the origin as the center, multiply each coordinate by ${kText}.`,
    answer,
    wrong,
    steps
  );
}

function scaleFromSides(): PracticeProblem {
  const k = randInt(0, 2) === 0 ? randInt(2, 4) : pick(DECIMAL_FACTORS);
  const d = denomOf(k);
  const L = d * randInt(1, Math.max(1, Math.floor(24 / d)));
  const M = r4(L * k);
  // "1 inches" reads wrong; pick other numbers.
  if (M === 1 || L === 1) return scaleFromSides();
  const { name, dim, unit } = aThing();
  const note = Number.isInteger(k) ? "" : " Write it as a decimal.";
  const steps = [
    "scale factor = new length ÷ original length",
    `${fmtNum(M)} ÷ ${L} = ${fmtNum(k)}`,
    k > 1 ? `${fmtNum(k)} is greater than 1, and the new side is longer, so it fits` : `${fmtNum(k)} is less than 1, and the new side is shorter, so it fits`,
  ];
  return numCard(
    `A ${name} is ${L} ${unit} ${dim}. It is resized (a dilation), and the new copy is ${fmtNum(M)} ${unit} ${dim}. What is the scale factor, the number every length is multiplied by?${note}`,
    "Divide the new copy's size by the original size: new ÷ old.",
    k,
    [
      trap(r4(L / M), "Divide the new length by the original length, not the other way round.", 0),
      trap(r4(M - L), "A dilation multiplies lengths. The scale factor is a quotient, not a difference.", 0),
    ],
    steps
  );
}

function imageLength(): PracticeProblem {
  const useFraction = randInt(0, 1) === 0;
  const [a, b] = useFraction ? pick(FRACTION_FACTORS) : [0, 0];
  const k = useFraction ? a / b : randInt(0, 1) === 0 ? randInt(2, 5) : pick(DECIMAL_FACTORS);
  const kText = useFraction ? frac(a, b) : fmtNum(k);
  const d = useFraction ? b : denomOf(k);
  const L = d * randInt(2, Math.max(2, Math.floor(30 / d)));
  const ans = r4(L * k);
  const { name, dim, unit } = aThing();
  const steps = [
    "every length in the copy is the original length times the scale factor",
    useFraction ? `${L} × ${kText} = ${L} ÷ ${b} × ${a}` : `${L} × ${kText}`,
    `= ${fmtNum(ans)} ${unit}`,
  ];
  return numCard(
    `A ${name} is ${L} ${unit} ${dim}. It is resized with a scale factor of ${kText} (every length is multiplied by ${kText}). How ${dim} is the new copy, in ${unit}?`,
    `Multiply the side length by the scale factor ${kText}.`,
    ans,
    [
      trap(r4(L / k), "The scale factor multiplies the length. Dividing by it goes back the other way.", 0),
      useFraction ? trap(L * a, `Multiplying by ${kText} means multiplying by ${a} and dividing by ${b}.`, 1) : trap(r4(L + k), "A dilation multiplies lengths by the scale factor. It does not add to them.", 0),
      useFraction && trap(r4(L / b), `Dividing by ${b} is only part of multiplying by ${kText}. Multiply by ${a} too.`, 1),
    ],
    steps
  );
}

const BIG = "The copy is larger (an enlargement).";
const SMALL = "The copy is smaller (a reduction).";
const SAME = "The copy is the same size.";

function enlargeOrReduce(): PracticeProblem {
  const r = randInt(0, 9);
  let kText: string, k: number;
  if (r === 0) [kText, k] = ["1", 1];
  else if (r < 5) {
    const [a, b] = pick(FRACTION_FACTORS);
    [kText, k] = [frac(a, b), a / b];
  } else {
    k = randInt(0, 2) === 0 ? randInt(2, 6) : pick(DECIMAL_FACTORS);
    kText = fmtNum(k);
  }
  const { name } = aThing();
  const answer = k > 1 ? BIG : k < 1 ? SMALL : SAME;
  const cmp = k > 1 ? "greater than 1" : k < 1 ? "less than 1" : "exactly 1";
  const steps = [
    `compare the scale factor ${kText} with 1`,
    `${kText} is ${cmp}`,
    k > 1 ? "multiplying every length by a number greater than 1 makes it longer, so the copy is an enlargement" : k < 1 ? "multiplying every length by a number less than 1 makes it shorter, so the copy is a reduction" : "multiplying every length by 1 leaves it the same, so the copy is the same size",
  ];
  return mcCard(
    `A ${name} is resized (a dilation) with a scale factor of ${kText} (the number every length is multiplied by). How does the new copy compare with the original?`,
    "Compare the scale factor with 1: more than 1 stretches, less than 1 shrinks.",
    answer,
    [
      { value: BIG, why: k < 1 ? `${kText} is less than 1, and multiplying by a number less than 1 shrinks a length.` : "An enlargement needs a scale factor greater than 1.", step: 1 },
      { value: SMALL, why: k > 1 ? `${kText} is greater than 1, and multiplying by a number greater than 1 stretches a length.` : "A reduction needs a scale factor less than 1.", step: 1 },
      { value: SAME, why: "Only a scale factor of exactly 1 keeps every length the same.", step: 1 },
    ],
    steps
  );
}

function scaleFromPoints(): PracticeProblem {
  const k = randInt(0, 1) === 0 ? randInt(2, 4) : pick([0.5, 1.5, 2.5, 0.25, 0.75] as const);
  const d = denomOf(k);
  const x = d * nz(Math.max(1, Math.floor(8 / d)));
  const y = d * nz(Math.max(1, Math.floor(8 / d)));
  const X = r4(x * k);
  const Y = r4(y * k);
  const L = pick(LETTERS);
  const note = Number.isInteger(k) ? "" : " Write it as a decimal.";
  const steps = [
    "with the origin as the center, each coordinate of the image is the scale factor times the original coordinate",
    `x: ${fmtNum(X)} ÷ ${par(x)} = ${fmtNum(k)}`,
    `y: ${fmtNum(Y)} ÷ ${par(y)} = ${fmtNum(k)}, the same, so the scale factor is ${fmtNum(k)}`,
  ];
  return numCard(
    `A dilation with its center at the origin (0, 0) takes point ${L}${pt(x, y)} to ${L}′${pt(X, Y)}. What is the scale factor (the number each coordinate is multiplied by)?${note}`,
    "Divide a coordinate of the image by the matching coordinate of the original point.",
    k,
    [
      trap(r4(x / X), "Divide the image's coordinate by the original's, not the other way round.", 1),
      trap(r4(X - x), "A dilation multiplies coordinates. The scale factor is a quotient, not a difference.", 0),
    ],
    steps
  );
}

function preimage(): PracticeProblem {
  const half = randInt(0, 3) === 0;
  const k = half ? 0.5 : randInt(2, 4);
  const kText = half ? "1/2" : String(k);
  const x = half ? 2 * nz(6) : nz(7);
  const y = half ? 2 * nz(6) : nz(7);
  const X = x * k;
  const Y = y * k;
  const L = pick(LETTERS);
  const answer = pt(x, y);
  const steps = [
    `the dilation multiplied each coordinate of ${L} by ${kText}`,
    half ? "to undo it, divide by 1/2, which is the same as multiplying by 2" : `to undo it, divide each coordinate of ${L}′ by ${k}`,
    `x: ${X} ÷ ${kText} = ${x}; y: ${Y} ÷ ${kText} = ${y}`,
    `${L} = ${answer}`,
  ];
  return mcCard(
    `A dilation with its center at the origin (0, 0) and a scale factor of ${kText} (each coordinate is multiplied by ${kText}) takes point ${L} to ${L}′${pt(X, Y)}. What are the coordinates of ${L}?`,
    `${L}′ is ${L} with its coordinates multiplied by ${kText}. Work backwards by dividing.`,
    answer,
    [
      { value: pt(r4(X * k), r4(Y * k)), why: `${L}′ is already the image. To find ${L}, undo the dilation by dividing by the scale factor.`, step: 1 },
      { value: half ? "" : pt(X - k, Y - k), why: "A dilation multiplies the coordinates, so undoing it means dividing, not subtracting.", step: 1 },
      { value: pt(y, x), why: "Keep the order of the coordinates: x first, then y.", step: 3 },
      { value: pt(-x, -y), why: "Dividing by a positive scale factor keeps each coordinate's sign.", step: 2 },
    ],
    steps
  );
}

/* ── pa-similar-triangles ─────────────────────────────────────────────── */

const TRIANGLE_PAIRS: [string, string][] = [
  ["ABC", "DEF"],
  ["PQR", "XYZ"],
  ["JKL", "STU"],
  ["GHK", "MNP"],
  ["RST", "UVW"],
  ["LMN", "XYZ"],
];

const YES = "Yes, they are similar by angle-angle.";
const NO = "No, their angles do not all match.";
const CANT = "There is no way to tell without side lengths.";

function aaSimilar(): PracticeProblem {
  const [T1, T2] = pick(TRIANGLE_PAIRS);
  const a = randInt(25, 85);
  const b = randInt(25, Math.min(100, 150 - a));
  const c = 180 - a - b;
  const own = [a, b, c];
  const similar = randInt(0, 2) > 0;
  let u: number, v: number;
  if (similar) {
    // Two of the three angles, often leaving out one the first triangle shows.
    const order = pick([[0, 2], [1, 2], [2, 0], [1, 0], [2, 1]] as const);
    [u, v] = [own[order[0]], own[order[1]]];
  } else {
    const keep = own[randInt(0, 2)];
    const sortedOwn = [...own].sort((p, q) => p - q).join(",");
    let other = 0;
    for (let tries = 0; tries < 30 && !other; tries++) {
      const cand = randInt(20, 160 - keep);
      const third = 180 - keep - cand;
      if (third < 20) continue;
      if ([keep, cand, third].sort((p, q) => p - q).join(",") !== sortedOwn) other = cand;
    }
    if (!other) return aaSimilar();
    [u, v] = randInt(0, 1) === 0 ? [keep, other] : [other, keep];
  }
  const w = 180 - u - v;
  const steps = [
    `third angle of triangle ${T1}: 180° − ${a}° − ${b}° = ${c}°`,
    `third angle of triangle ${T2}: 180° − ${u}° − ${v}° = ${w}°`,
    `${T1} has ${a}°, ${b}°, ${c}°; ${T2} has ${u}°, ${v}°, ${w}°`,
    similar ? "all three angles match, so the triangles are similar (two matching angles are enough)" : "the angles do not all match, so the triangles are not similar",
  ];
  return mcCard(
    `Triangle ${T1} has angles of ${a}° and ${b}°. Triangle ${T2} has angles of ${u}° and ${v}°. Are the two triangles similar (the same shape, maybe a different size)?`,
    "The angles in a triangle add to 180°. Find each third angle, then compare the full sets of angles.",
    similar ? YES : NO,
    [
      similar
        ? { value: NO, why: "Find each triangle's third angle first. The angles add to 180°, so a missing angle can still be one that matches.", step: 0 }
        : { value: YES, why: "One matching angle is not enough. Find each third angle and compare all three.", step: 2 },
      { value: CANT, why: "Angles are enough to decide: two pairs of matching angles make triangles similar, and anything else does not.", step: 3 },
    ],
    steps
  );
}

const SCENE_PAIRS = [["model sail", "real sail"], ["small flag", "big flag"], ["toy roof", "real roof"]] as const;
/** "A model sail ABC and the real sail DEF are similar triangles (...), with A matching D, ...". */
function simLead(t1: string, t2: string): string {
  const [a, b] = pick(SCENE_PAIRS);
  return `A ${a} ${t1} and ${b} ${t2} are similar (same shape). ${t1[0]} matches ${t2[0]}, ${t1[1]} matches ${t2[1]}, ${t1[2]} matches ${t2[2]}.`;
}

function matchText(t1: string, t2: string): string {
  return `with ${t1[0]} matching ${t2[0]}, ${t1[1]} matching ${t2[1]} and ${t1[2]} matching ${t2[2]}`;
}

function missingAngle(): PracticeProblem {
  const [T1, T2] = pick(TRIANGLE_PAIRS);
  const a = randInt(30, 85);
  const b = randInt(25, Math.min(100, 150 - a));
  const angles = [a, b, 180 - a - b];
  const [i, j] = pick([[0, 1], [1, 2], [0, 2]] as const);
  const kIdx = randInt(0, 2);
  const missingIdx = 3 - i - j;
  const ans = angles[kIdx];
  const steps =
    kIdx === missingIdx
      ? [
          `angle ${T2[kIdx]} matches angle ${T1[kIdx]}, and similar triangles have equal matching angles`,
          `angle ${T1[kIdx]} = 180° − ${angles[i]}° − ${angles[j]}° = ${ans}°`,
          `so angle ${T2[kIdx]} = ${ans}°`,
        ]
      : [
          `angle ${T2[kIdx]} matches angle ${T1[kIdx]}, and similar triangles have equal matching angles`,
          `angle ${T1[kIdx]} is given: ${ans}°`,
          `so angle ${T2[kIdx]} = ${ans}°`,
        ];
  return numCard(
    `${simLead(T1, T2)} Angle ${T1[i]} is ${angles[i]}° and angle ${T1[j]} is ${angles[j]}°. What is the measure of angle ${T2[kIdx]}, in degrees?`,
    `Angle ${T2[kIdx]} matches angle ${T1[kIdx]}. Matching angles of similar triangles are equal, and the three angles of a triangle add to 180°.`,
    ans,
    [
      kIdx === missingIdx ? trap(angles[i] + angles[j], "The angles add to 180°, so subtract the two known angles from 180°.", 1) : trap(angles[missingIdx], `Angle ${T2[kIdx]} matches angle ${T1[kIdx]}, which is one of the angles given.`, 0),
      kIdx === missingIdx ? trap(180 - angles[i], "Subtract both known angles from 180°, not just one.", 1) : trap(180 - ans, "Matching angles are equal. Nothing needs subtracting from 180°.", 1),
      trap(kIdx === i ? angles[j] : angles[i], `Angle ${T2[kIdx]} matches angle ${T1[kIdx]}. Check which letters match.`, 0),
    ],
    steps
  );
}

const SIDE_FACTORS: [number, number][] = [
  [2, 1],
  [3, 1],
  [3, 2],
  [5, 2],
  [1, 2],
  [4, 3],
  [5, 3],
  [5, 4],
  [1, 3],
  [2, 3],
];

function side(t: string, i: number): string {
  return `${t[i]}${t[(i + 1) % 3]}`;
}

function missingSide(): PracticeProblem {
  const [T1, T2] = pick(TRIANGLE_PAIRS);
  const [n, d] = pick(SIDE_FACTORS);
  const i = randInt(0, 2);
  const j = (i + randInt(1, 2)) % 3;
  const s1 = d * randInt(2, Math.max(2, Math.floor(18 / d)));
  let s2 = d * randInt(2, Math.max(2, Math.floor(18 / d)));
  if (s2 === s1) s2 += d;
  const t1 = (s1 * n) / d;
  const ans = (s2 * n) / d;
  const k = frac(n, d);
  const steps = [
    `scale factor from ${T1} to ${T2}: ${side(T2, i)} ÷ ${side(T1, i)} = ${t1} ÷ ${s1} = ${k}`,
    `${side(T2, j)} matches ${side(T1, j)}, so ${side(T2, j)} = ${s2} × ${k}`,
    `= ${ans}`,
  ];
  return numCard(
    `${simLead(T1, T2)} ${side(T1, i)} = ${s1}, ${side(T1, j)} = ${s2} and ${side(T2, i)} = ${t1}. What is ${side(T2, j)}?`,
    `Find the scale factor from a pair of matching sides, ${side(T2, i)} ÷ ${side(T1, i)}, then multiply ${side(T1, j)} by it.`,
    ans,
    [
      trap(s2 + (t1 - s1), "Similar triangles multiply every side by the same scale factor. They do not add the same amount.", 1),
      trap(r4((s2 * s1) / t1), `The scale factor from ${T1} to ${T2} is ${side(T2, i)} ÷ ${side(T1, i)}. Dividing the other way turns a stretch into a shrink.`, 0),
      trap(r4((s1 * t1) / s2), `Line up matching sides: ${side(T2, j)} goes with ${side(T1, j)}.`, 1),
    ],
    steps
  );
}

const REFS = [
  { name: "person", h: [5, 6] },
  { name: "fence post", h: [4, 5, 6] },
  { name: "mailbox", h: [4] },
  { name: "stop sign", h: [7, 8] },
] as const;
const TARGETS = ["tree", "flagpole", "light pole", "building", "water tower", "radio tower", "statue"] as const;

function shadow(): PracticeProblem {
  const ref = pick(REFS);
  const h = pick(ref.h as readonly number[]);
  const s = pick([2, 3, 4, 5, 8, 10] as const);
  if (s === h) return shadow();
  const g = gcd(h, s);
  const target = pick(TARGETS);
  // The target's shadow t is a multiple of s/g, so its height t·h/s is whole.
  let q = 0, t = 0, H = 0;
  for (let tries = 0; tries < 30; tries++) {
    q = randInt(2, 15);
    t = (s / g) * q;
    H = (h / g) * q;
    if (H >= 12 && H <= 90 && t <= 90) break;
  }
  if (H < 12 || H > 90 || t > 90) return shadow();
  const lead = `At the same time of day, a ${h}-foot-tall ${ref.name} casts a shadow ${s} feet long`;
  if (randInt(0, 2) > 0) {
    return numCard(
      `${lead}, and a ${target} casts a shadow ${t} feet long. How tall is the ${target}, in feet?`,
      `The ${ref.name} and its shadow make a small triangle shaped like the ${target}'s. Height ÷ shadow is the same for both.`,
      H,
      [
        trap(r4((t * s) / h), "Height goes with height and shadow with shadow. The ratio was set up upside down.", 1),
        trap(t + (h - s), "Similar triangles scale by multiplying. Adding the same difference does not keep the shape.", 2),
        trap(t * h, `Multiply the ${target}'s shadow by ${h} and divide by ${s}. The division was left out.`, 2),
      ],
      [
        "the sun's rays hit both at the same angle, so the two right triangles are similar: height ÷ shadow is the same for both",
        `${ref.name}: ${h} ÷ ${s}; ${target}: height ÷ ${t}`,
        `height = ${t} × ${h} ÷ ${s} = ${H} feet`,
      ]
    );
  }
  return numCard(
    `${lead}. A ${target} nearby is ${H} feet tall. How long is the ${target}'s shadow, in feet?`,
    `The ${ref.name} and its shadow make a small triangle shaped like the ${target}'s. Shadow ÷ height is the same for both.`,
    t,
    [
      trap(r4((H * h) / s), "Shadow goes with shadow and height with height. The ratio was set up upside down.", 1),
      H - (h - s) > 0 && trap(H - (h - s), "Similar triangles scale by multiplying. Subtracting the same difference does not keep the shape.", 2),
      trap(H * s, `Multiply the height by ${s} and divide by ${h}. The division was left out.`, 2),
    ],
    [
      "the sun's rays hit both at the same angle, so the two right triangles are similar: shadow ÷ height is the same for both",
      `${ref.name}: ${s} ÷ ${h}; ${target}: shadow ÷ ${H}`,
      `shadow = ${H} × ${s} ÷ ${h} = ${t} feet`,
    ]
  );
}

function triangleScale(): PracticeProblem {
  const [T1, T2] = pick(TRIANGLE_PAIRS);
  const k = randInt(0, 2) === 0 ? randInt(2, 4) : pick([0.5, 1.5, 2.5, 0.25, 0.75, 1.25] as const);
  const d = denomOf(k);
  const s = d * randInt(1, Math.max(1, Math.floor(20 / d)));
  const t = r4(s * k);
  const i = randInt(0, 2);
  const note = Number.isInteger(k) ? "" : " Write it as a decimal.";
  return numCard(
    `${simLead(T1, T2)} ${side(T1, i)} = ${s} and ${side(T2, i)} = ${fmtNum(t)}. What is the scale factor from ${T1} to ${T2} (what each side is multiplied by)?${note}`,
    `Divide the side of ${T2} by its matching side in ${T1}.`,
    k,
    [
      trap(r4(s / t), `The scale factor from ${T1} to ${T2} is new ÷ old: the side of ${T2} goes on top.`, 0),
      trap(r4(t - s), "Similar triangles multiply side lengths. The scale factor is a quotient, not a difference.", 0),
    ],
    [`scale factor from ${T1} to ${T2} = a side of ${T2} ÷ its matching side in ${T1}`, `${side(T2, i)} ÷ ${side(T1, i)} = ${fmtNum(t)} ÷ ${s}`, `= ${fmtNum(k)}`]
  );
}

const NESTED = ["ABCDE", "PQRST", "JKLMN", "FGHUV"] as const;

function parallelInside(): PracticeProblem {
  const [A, B, C, D, E] = pick(NESTED).split("");
  const [n, d] = pick([[2, 1], [3, 1], [3, 2], [4, 1], [5, 2], [4, 3], [5, 3]] as const);
  // AB ÷ AD = n ÷ d.
  const ad = d * randInt(1, Math.max(1, Math.floor(12 / d)));
  const ab = (ad * n) / d;
  const de = d * randInt(1, Math.max(1, Math.floor(12 / d)));
  const bc = (de * n) / d;
  const lead = `In triangle ${A}${B}${C}, point ${D} is on side ${A}${B} and point ${E} is on side ${A}${C}, so that ${D}${E} is parallel to ${B}${C}.`;
  const sim = `${D}${E} is parallel to ${B}${C}, so angle ${A} is shared and angles ${D} and ${B} are equal: triangle ${A}${D}${E} is similar to triangle ${A}${B}${C} by angle-angle`;
  const k = frac(n, d);
  const kBack = frac(d, n);
  if (randInt(0, 2) > 0) {
    return numCard(
      `${lead} ${A}${D} = ${ad}, ${A}${B} = ${ab} and ${D}${E} = ${de}. What is ${B}${C}?`,
      `Triangle ${A}${D}${E} is a smaller copy of triangle ${A}${B}${C}. Compare ${A}${B} with ${A}${D} to get the scale factor.`,
      bc,
      [
        ab - ad !== ad && trap(r4((de * ab) / (ab - ad)), `${A}${B} is the whole side. ${D}${B} is only the part past ${D}, so it does not match ${A}${D}.`, 1),
        trap(de + (ab - ad), "Similar triangles scale by multiplying, not by adding the same amount.", 2),
        trap(r4((de * ad) / ab), `${B}${C} is in the bigger triangle, so the scale factor from small to big is ${A}${B} ÷ ${A}${D}.`, 1),
      ],
      [sim, `scale factor from ${A}${D}${E} to ${A}${B}${C}: ${A}${B} ÷ ${A}${D} = ${ab} ÷ ${ad} = ${k}`, `${B}${C} = ${D}${E} × ${k} = ${de} × ${k} = ${bc}`]
    );
  }
  return numCard(
    `${lead} ${A}${D} = ${ad}, ${A}${B} = ${ab} and ${B}${C} = ${bc}. What is ${D}${E}?`,
    `Triangle ${A}${D}${E} is a smaller copy of triangle ${A}${B}${C}. Compare ${A}${D} with ${A}${B} to get the scale factor.`,
    de,
    [
      ab - ad !== ad && trap(r4((bc * (ab - ad)) / ab), `${A}${D} matches ${A}${B}. ${D}${B} is a different piece of the side.`, 1),
      bc - (ab - ad) > 0 && trap(bc - (ab - ad), "Similar triangles scale by multiplying, not by subtracting the same amount.", 2),
      trap(r4((bc * ab) / ad), `${D}${E} is in the smaller triangle, so the scale factor from big to small is ${A}${D} ÷ ${A}${B}.`, 1),
    ],
    [sim, `scale factor from ${A}${B}${C} to ${A}${D}${E}: ${A}${D} ÷ ${A}${B} = ${ad} ÷ ${ab} = ${kBack}`, `${D}${E} = ${B}${C} × ${kBack} = ${bc} × ${kBack} = ${de}`]
  );
}

/* ── pa-slope-intro ───────────────────────────────────────────────────── */

/** Two points a run dx and a rise dy apart, no zero coordinates, sometimes listed right to left. */
const PATHS = ["hiking trail", "zip line", "ski run", "bike path"] as const;
const CLIMBS = ["hiking trail", "bike path", "wheelchair ramp", "roof"] as const;
const DROPS = ["zip line", "ski run", "hiking trail", "bike path"] as const;
/** The slope question as a path on a grid: the two points stay in the prompt, with what slope means here. */
function pathAsk(p: [number, number], q: [number, number], tail = ""): string {
  return `A ${pick(PATHS)}, drawn on a grid in meters, passes through ${pt(...p)} and ${pt(...q)}. What is its slope (meters up for each meter across, negative if it goes down)?${tail}`;
}

function twoPoints(dx: number, dy: number): { p: [number, number]; q: [number, number] } | null {
  for (let tries = 0; tries < 30; tries++) {
    const x1 = nz(8);
    const y1 = nz(8);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    if (x2 === 0 || y2 === 0 || Math.abs(x2) > 14 || Math.abs(y2) > 14) continue;
    return randInt(0, 3) === 0 ? { p: [x2, y2], q: [x1, y1] } : { p: [x1, y1], q: [x2, y2] };
  }
  return null;
}

function slopeSteps(p: [number, number], q: [number, number], value: string): string[] {
  const dy = q[1] - p[1];
  const dx = q[0] - p[0];
  return [`rise = change in y: ${q[1]} − ${par(p[1])} = ${dy}`, `run = change in x: ${q[0]} − ${par(p[0])} = ${dx}`, `slope = rise ÷ run = ${dy} ÷ ${par(dx)} = ${value}`];
}

function slopeWhole(): PracticeProblem {
  const m = randInt(0, 8) === 0 ? 0 : nz(4);
  const run = randInt(1, 5);
  const pts = twoPoints(run, m * run);
  if (!pts) return slopeWhole();
  const { p, q } = pts;
  const dy = q[1] - p[1];
  const dx = q[0] - p[0];
  return numCard(
    pathAsk(p, q),
    "Slope is rise over run: the change in y divided by the change in x, subtracting in the same order both times.",
    m,
    [
      m !== 0 && trap(r4(dx / dy), "Slope is rise over run: the change in y goes on top.", 2),
      m === 0 && trap(Math.abs(dx), "The rise is 0 because y does not change. 0 divided by any run is 0.", 2),
      trap(r4(dy / -dx), "Subtract in the same order for y and for x. Mixing the order flips the sign.", 1),
      trap(dy, "Divide the rise by the run to get the slope.", 2),
    ],
    slopeSteps(p, q, String(m))
  );
}

function slopeFraction(): PracticeProblem {
  let num = 0, den = 0;
  while (!(gcd(num, den) === 1 && num !== 0 && Math.abs(num) !== den)) {
    den = randInt(2, 5);
    num = nz(7);
  }
  const c = randInt(1, 2);
  const pts = twoPoints(den * c, num * c);
  if (!pts) return slopeFraction();
  const { p, q } = pts;
  const dy = q[1] - p[1];
  const dx = q[0] - p[0];
  const answer = frac(dy, dx);
  return mcCard(
    pathAsk(p, q, " Choose the fraction in lowest terms."),
    "Slope is rise over run: the change in y divided by the change in x. Then simplify the fraction.",
    answer,
    [
      { value: frac(dx, dy), why: "Slope is rise over run: the change in y goes on top.", step: 2 },
      { value: frac(-dy, dx), why: "Subtract in the same order for y and for x. Mixing the order flips the sign.", step: 1 },
      { value: frac(-dx, dy), why: "Slope is the change in y over the change in x, and the order of subtraction must match.", step: 2 },
      { value: frac(q[1] + p[1], q[0] + p[0]), why: "Slope uses the differences between the coordinates, not their sums.", step: 0 },
    ],
    slopeSteps(p, q, answer),
    sameValue
  );
}

function slopeDecimal(): PracticeProblem {
  const m = pick([-0.5, -1.5, -2.5, -0.25, -0.75, -1.25, -0.2, -0.4, -0.6, -0.8, 0.5, 1.5, 0.25, 0.75, 0.4, 2.5] as const);
  const d = denomOf(m);
  const run = d * randInt(1, Math.max(1, Math.floor(8 / d)));
  const pts = twoPoints(run, r4(m * run));
  if (!pts) return slopeDecimal();
  const { p, q } = pts;
  const dy = q[1] - p[1];
  const dx = q[0] - p[0];
  return numCard(
    pathAsk(p, q, " Write it as a decimal."),
    "Find the change in y and the change in x in the same order, then divide: rise ÷ run.",
    m,
    [
      trap(r4(dx / dy), "Slope is rise over run: the change in y goes on top.", 2),
      trap(-m, "Subtract in the same order for y and for x. Mixing the order flips the sign.", 1),
      trap(dy, "Divide the rise by the run to get the slope.", 2),
    ],
    slopeSteps(p, q, fmtNum(m))
  );
}

function slopeTriangles(): PracticeProblem {
  let num = 0, den = 0;
  while (!(gcd(num, den) === 1 && num !== den)) {
    num = randInt(1, 6);
    den = randInt(1, 6);
  }
  const c1 = randInt(1, 3);
  let c2 = randInt(2, 6);
  if (c2 === c1) c2 += 1;
  const [r1, u1, r2, u2] = [num * c1, den * c1, num * c2, den * c2];
  const lead = `Two slope triangles (right triangles) sit on one rising line. The first has a vertical side of ${r1} and a horizontal side of ${u1}.`;
  const sim = "slope triangles on one line are similar, so vertical side ÷ horizontal side is the same for both";
  if (randInt(0, 1) === 0) {
    return numCard(
      `${lead} The second has a horizontal side of ${u2}. How long is its vertical side?`,
      "Both triangles show the line's slope. Use rise ÷ run from the first one.",
      r2,
      [
        trap(u2 + (r1 - u1), "Similar triangles scale by multiplying, not by adding the same amount.", 2),
        trap(r4((u2 * u1) / r1), "Slope is vertical over horizontal. The ratio was flipped.", 1),
        trap(u2 * r1, `Multiply ${u2} by the slope ${r1} ÷ ${u1}. The division was left out.`, 2),
      ],
      [sim, `slope = ${r1} ÷ ${u1} = ${frac(r1, u1)}`, `vertical side = ${u2} × ${frac(r1, u1)} = ${r2}`]
    );
  }
  return numCard(
    `${lead} The second has a vertical side of ${r2}. How long is its horizontal side?`,
    "Both triangles show the line's slope. The horizontal side is the vertical side divided by the slope.",
    u2,
    [
      r2 - (r1 - u1) > 0 && trap(r2 - (r1 - u1), "Similar triangles scale by multiplying, not by subtracting the same amount.", 2),
      trap(r4((r2 * r1) / u1), "To find a horizontal side, use horizontal ÷ vertical, the flip of the slope.", 1),
      trap(r2 * u1, `Multiply ${r2} by ${u1} ÷ ${r1}. The division was left out.`, 2),
    ],
    [sim, `slope = ${r1} ÷ ${u1} = ${frac(r1, u1)}, so horizontal ÷ vertical = ${frac(u1, r1)}`, `horizontal side = ${r2} × ${frac(u1, r1)} = ${u2}`]
  );
}

function missingCoordinate(): PracticeProblem {
  let num = nz(4);
  let den = 1;
  if (randInt(0, 2) === 0) {
    do {
      den = randInt(2, 4);
      num = nz(5);
    } while (gcd(num, den) !== 1);
  }
  const mText = frac(num, den);
  const x1 = nz(6);
  const y1 = nz(8);
  const dx = den * nz(Math.max(1, Math.floor(8 / den)));
  const x2 = x1 + dx;
  if (x2 === 0) return missingCoordinate();
  const dy = (num * dx) / den;
  const ans = y1 + dy;
  return numCard(
    `A line has a slope of ${mText} (how steep it is: rise ÷ run) and passes through ${pt(x1, y1)}. The point (${x2}, y) is also on the line. What is y?`,
    "Find the run from the first point to the second, then rise = slope × run. Add the rise to the first y.",
    ans,
    [
      trap(r4(y1 + num / den), "The slope is the rise for a run of 1. Multiply it by the actual run first.", 1),
      trap(y1 - dy, "Add the rise to the first point's y. A positive rise goes up, a negative one goes down.", 2),
      trap(r4((num / den) * x2), "The line does not pass through the origin, so start from the given point and add the rise.", 0),
    ],
    [`run: ${x2} − ${par(x1)} = ${dx}`, `rise = slope × run = ${mText} × ${par(dx)} = ${dy}`, `y = ${y1} + ${par(dy)} = ${ans}`]
  );
}

const UP = "It goes up (positive slope).";
const DOWN = "It goes down (negative slope).";
const FLAT = "It stays level (slope 0).";

function slopeDirection(): PracticeProblem {
  const r = randInt(0, 4);
  const dy = r === 0 ? 0 : r < 3 ? randInt(1, 7) : -randInt(1, 7);
  const pts = twoPoints(randInt(1, 6), dy);
  if (!pts) return slopeDirection();
  const { p, q } = pts;
  const left = p[0] < q[0] ? p : q;
  const right = p[0] < q[0] ? q : p;
  const answer = dy > 0 ? UP : dy < 0 ? DOWN : FLAT;
  return mcCard(
    `A ${pick(PATHS)}, drawn on a grid, passes through ${pt(...p)} and ${pt(...q)}. Going from left to right, what does it do?`,
    "Start at the point with the smaller x. Does y go up, go down, or stay the same as you move to the other point?",
    answer,
    [
      { value: UP, why: "Order the points by x first. Going left to right, check whether y increases.", step: 0 },
      { value: DOWN, why: "Order the points by x first. Going left to right, check whether y decreases.", step: 0 },
      { value: FLAT, why: "A level line has the same y at both points. Compare the two y-values.", step: 1 },
    ],
    [
      `read from left to right: start at ${pt(...left)} and move to ${pt(...right)}`,
      `y changes by ${right[1]} − ${par(left[1])} = ${right[1] - left[1]} while x increases`,
      dy > 0 ? "y increases, so the line goes up and the slope is positive" : dy < 0 ? "y decreases, so the line goes down and the slope is negative" : "y does not change, so the line is level and the slope is 0",
    ]
  );
}

function riseRunWords(): PracticeProblem {
  const right = pick([1, 2, 4, 5, 8, 10] as const);
  const up = randInt(0, 1) === 0;
  let vert = randInt(1, 12);
  if (vert === right) vert += 1;
  const rise = up ? vert : -vert;
  const m = r4(rise / right);
  const note = Number.isInteger(m) ? "" : " Write it as a decimal.";
  return numCard(
    `A ${pick(up ? CLIMBS : DROPS)} goes ${right} ${right === 1 ? "meter" : "meters"} across and ${up ? "rises" : "drops"} ${vert} ${vert === 1 ? "meter" : "meters"}. What is its slope (meters up for each meter across, negative if it goes down)?${note}`,
    "Slope = rise ÷ run. Going right is a positive run; going down is a negative rise.",
    m,
    [
      trap(r4(right / rise), "Slope is rise over run: the vertical change goes on top.", 1),
      trap(-m, up ? "Going up is a positive rise, so the slope is positive." : "Going down is a negative rise, so the slope is negative.", 0),
    ],
    [`rise = ${rise} (${up ? "up is positive" : "down is negative"}), run = ${right} (right is positive)`, `slope = rise ÷ run = ${rise} ÷ ${right}`, `= ${fmtNum(m)}`]
  );
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-dilations": (seeds) =>
    fillToCount("pa-dilations", seeds, PROBLEMS_PER_SKILL, (i) => [() => dilatePoint(false), scaleFromSides, imageLength, enlargeOrReduce, () => dilatePoint(true), scaleFromSides, imageLength, enlargeOrReduce, scaleFromPoints, scaleFromSides, imageLength, enlargeOrReduce, preimage, imageLength][i % 14]()),

  "pa-similar-triangles": (seeds) =>
    fillToCount("pa-similar-triangles", seeds, PROBLEMS_PER_SKILL, (i) => [aaSimilar, missingAngle, missingSide, shadow, triangleScale, parallelInside][i % 6]()),

  "pa-slope-intro": (seeds) =>
    fillToCount("pa-slope-intro", seeds, PROBLEMS_PER_SKILL, (i) => [slopeWhole, slopeFraction, slopeDecimal, slopeTriangles, missingCoordinate, slopeDirection, riseRunWords][i % 7]()),
};
