import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, frac, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

const LADDER = "A ladder leans against a wall. Ladder, wall and ground make a 30-60-90 triangle, with the ladder meeting the ground at 60°.";
const ladder = () => randInt(0, 2) !== 0;
const UNITS = ["cm", "m", "ft", "yd"] as const;

/** k√m as a student writes it: (7, 2) → "7√2", (7, 1) → "7", (1, 3) → "√3". */
function rad(k: number, m: number): string {
  if (m === 1) return String(k);
  return k === 1 ? `√${m}` : `${k}√${m}`;
}

type Wrong = { value: string; why: string; step?: number };

/** The value of "7√2", "7", "√3", "3/5". */
function valueOf(t: string): number {
  const f = t.match(/^(\d+)\/(\d+)$/);
  if (f) return Number(f[1]) / Number(f[2]);
  const m = t.match(/^(\d*)√(\d+)$/);
  if (m) return (m[1] === "" ? 1 : Number(m[1])) * Math.sqrt(Number(m[2]));
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

/** A multiple-choice card. Wrong answers are kept only when their value differs from the key and from each other. */
function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], explanation: string): PracticeProblem {
  const keep: Wrong[] = [];
  const seen = [valueOf(answer)];
  for (const w of wrong) {
    const v = valueOf(w.value);
    if (!Number.isFinite(v) || seen.some((s) => Math.abs(s - v) < 1e-9)) continue;
    seen.push(v);
    keep.push(w);
    if (keep.length === 3) break;
  }
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, keep.map((w) => w.value)),
    traps: trapsFor(answer, keep.map((w) => trap(w.value, w.why, w.step))),
    explanation,
  };
}

const round = (v: number, dp: number) => Math.round(v * 10 ** dp + 1e-9) / 10 ** dp;

/** Wrong numbers, rounded the way the card asks, kept only when they round to something other than the key. */
function roundedTraps(answer: number, dp: number, list: Trap[]): Trap[] {
  return trapsFor(
    answer,
    list
      .filter((t) => typeof t.value === "number" && Number.isFinite(t.value) && t.value > 0 && round(t.value as number, dp) !== answer)
      .map((t) => ({ ...t, value: round(t.value as number, dp) }))
  );
}

const deg = (d: number) => (d * Math.PI) / 180;
const four = (v: number) => v.toFixed(4);

/** Triangle names, the right angle always at the third letter. */
const TRIANGLES = [
  ["A", "B", "C"],
  ["D", "E", "F"],
  ["P", "Q", "R"],
  ["X", "Y", "Z"],
  ["J", "K", "L"],
  ["L", "M", "N"],
  ["R", "S", "T"],
] as const;

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
] as const;

/**
 * A right triangle v0 v1 v2 with the right angle at v2. a = v1v2 (opposite v0),
 * b = v0v2 (opposite v1), c = v0v1 (the hypotenuse).
 */
interface Tri {
  v: readonly [string, string, string];
  a: number;
  b: number;
  c: number;
}

function newTri(scaled = true): Tri {
  const v = pick(TRIANGLES);
  const t = pick(TRIPLES);
  const k = !scaled || t[2] >= 25 ? 1 : randInt(1, t[2] <= 5 ? 4 : 2);
  const flip = randInt(0, 1) === 0;
  return { v, a: (flip ? t[0] : t[1]) * k, b: (flip ? t[1] : t[0]) * k, c: t[2] * k };
}

/** Side names in the triangle's own letter order: "BC", "AC", "AB". */
const sideA = (t: Tri) => `${t.v[1]}${t.v[2]}`;
const sideB = (t: Tri) => `${t.v[0]}${t.v[2]}`;
const sideC = (t: Tri) => `${t.v[0]}${t.v[1]}`;

/** For angle v0 (at = 0) or v1 (at = 1): opposite and adjacent legs, with names. */
function legs(t: Tri, at: 0 | 1) {
  return at === 0
    ? { opp: t.a, oppName: sideA(t), adj: t.b, adjName: sideB(t) }
    : { opp: t.b, oppName: sideB(t), adj: t.a, adjName: sideA(t) };
}

type Fn = "sin" | "cos" | "tan";
const FNS: Fn[] = ["sin", "cos", "tan"];
const an = (n: number) => ([8, 11, 18].includes(n) || (n >= 80 && n < 90) ? "an" : "a");
const GLOSS = (fn: Fn, X: string) => (fn === "sin" ? `side across from ${X} ÷ hypotenuse, the longest side` : fn === "cos" ? `side next to ${X} ÷ hypotenuse, the longest side` : `side across from ${X} ÷ side next to ${X}`);
/** A real setting for a right triangle: the first two letters are the ends of the slanted side, the third is the right angle on the ground. */
function scene(t: Tri): { text: string; unit: string } {
  const [J, K, L] = t.v;
  return t.c <= 30
    ? { text: `Ladder ${J}${K} leans on a wall, foot ${J}, top ${K}. ${L} is the ground below ${K}.`, unit: " (ft)" }
    : { text: `Kite string ${J}${K} runs from ${J} on the ground to kite ${K}. ${L} is the ground below ${K}.`, unit: " (m)" };
}
const RATIO_WORDS: Record<Fn, string> = { sin: "opposite / hypotenuse", cos: "adjacent / hypotenuse", tan: "opposite / adjacent" };

function ratio(t: Tri, fn: Fn, at: 0 | 1): [number, number] {
  const l = legs(t, at);
  return fn === "sin" ? [l.opp, t.c] : fn === "cos" ? [l.adj, t.c] : [l.opp, l.adj];
}

/** "In right triangle ABC with the right angle at C" */
const opener = (v: readonly string[]) => `In right triangle ${v.join("")} with the right angle at ${v[2]}`;

/** Wrong ratios for fn of angle `at`, each a real slip. */
function ratioWrongs(t: Tri, fn: Fn, at: 0 | 1, ratioStep: number): Wrong[] {
  const X = t.v[at];
  const [n, d] = ratio(t, fn, at);
  const other = (at === 0 ? 1 : 0) as 0 | 1;
  const out: Wrong[] = [];
  for (const g of FNS) {
    if (g === fn) continue;
    const [p, q] = ratio(t, g, at);
    out.push({ value: frac(p, q), why: `That is ${g} ${X}, which is ${RATIO_WORDS[g]}. ${fn} is ${RATIO_WORDS[fn]}.`, step: ratioStep });
  }
  out.push({ value: frac(d, n), why: `The fraction is upside down. ${fn} ${X} = ${RATIO_WORDS[fn]}.`, step: ratioStep });
  const [p, q] = ratio(t, fn, other);
  out.push({ value: frac(p, q), why: `That is ${fn} ${t.v[other]}. Opposite and adjacent are measured from angle ${X}.`, step: ratioStep - 1 });
  return out;
}

/** Steps naming the sides from angle X, then the ratio. */
function ratioSteps(t: Tri, fn: Fn, at: 0 | 1): string[] {
  const X = t.v[at];
  const l = legs(t, at);
  const [n, d] = ratio(t, fn, at);
  const steps = [
    `the hypotenuse is ${sideC(t)} = ${t.c}, the side across from the right angle ${t.v[2]}`,
    `from angle ${X}: the opposite side is ${l.oppName} = ${l.opp} and the adjacent side is ${l.adjName} = ${l.adj}`,
    `${fn} ${X} = ${RATIO_WORDS[fn]} = ${n}/${d}`,
  ];
  if (frac(n, d) !== `${n}/${d}`) steps.push(`${n}/${d} = ${frac(n, d)} in lowest terms`);
  return steps;
}

/** The sides "AC = 8, BC = 6, AB = 10" in a shuffled order. */
function sidesText(t: Tri, show: ("a" | "b" | "c")[]): string {
  const parts = show.map((s) => (s === "a" ? `${sideA(t)} = ${t.a}` : s === "b" ? `${sideB(t)} = ${t.b}` : `${sideC(t)} = ${t.c}`));
  for (let i = parts.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [parts[i], parts[j]] = [parts[j], parts[i]];
  }
  return parts.length === 3 ? `${parts[0]}, ${parts[1]}, ${parts[2]}` : `${parts[0]} and ${parts[1]}`;
}

/** An acute angle for a trig card: 15° to 75°, never 45° (where sine and cosine tie). */
function acute(): number {
  const x = randInt(15, 75);
  return x === 45 ? 46 : x;
}

const fnOf: Record<Fn, (x: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-special-right-triangles": (seeds) =>
    fillToCount("geo-special-right-triangles", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      const u = pick(UNITS);
      if (kind === 0) {
        // 45-45-90: leg to hypotenuse (or a square's diagonal).
        const a = randInt(2, 15);
        const square = randInt(0, 3) !== 0;
        const answer = rad(a, 2);
        const steps = square
          ? [`the diagonal cuts the square into two 45-45-90 triangles with legs of ${a} ${u}`, "in a 45-45-90 triangle, hypotenuse = leg × √2", `diagonal = ${a} × √2 = ${answer} ${u}`]
          : [`the two 45° angles make the legs equal, both ${a} ${u}`, "in a 45-45-90 triangle, hypotenuse = leg × √2", `hypotenuse = ${a} × √2 = ${answer} ${u}`];
        return mcCard(
          square ? `A square patio has sides of ${a} ${u}. How long is its diagonal (corner to opposite corner), in ${u}?` : `A right triangle has two 45° angles, and each leg is ${a} ${u} long. How long is the hypotenuse (the longest side), in ${u}?`,
          "A 45-45-90 triangle has sides in the ratio 1 : 1 : √2. Multiply a leg by √2 to get the hypotenuse.",
          answer,
          [
            { value: String(2 * a), why: "Doubling a side is the 30-60-90 rule for the hypotenuse. With two 45° angles the multiplier is √2.", step: 1 },
            { value: rad(a, 3), why: "√3 belongs to the 30-60-90 triangle. A 45-45-90 triangle uses √2.", step: 1 },
            { value: String(a), why: "The hypotenuse is the longest side, so it is longer than a leg.", step: 2 },
            { value: rad(2 * a, 2), why: "Multiply the leg by √2 once. Nothing is doubled in a 45-45-90 triangle.", step: 2 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 1) {
        // 45-45-90: hypotenuse to leg.
        const k = randInt(2, 12);
        const sq = randInt(0, 3) !== 0;
        if (randInt(0, 1) === 0) {
          const steps = ["the legs of a 45-45-90 triangle are equal, and hypotenuse = leg × √2", "so leg = hypotenuse ÷ √2", `${k}√2 ÷ √2 = ${k}, so each leg is ${k} ${u}`];
          return {
            id: "",
            type: "numeric",
            prompt: sq ? `A square window has a diagonal (corner to opposite corner) of ${k}√2 ${u}. How long is each side, in ${u}?` : `In an isosceles right triangle (two equal legs), the hypotenuse (the longest side) is ${k}√2 ${u} long. How long is each leg, in ${u}?`,
            hint: "Hypotenuse = leg × √2, so divide the hypotenuse by √2.",
            answer: k,
            traps: trapsFor(k, [
              trap(2 * k, "Multiplying by √2 again goes the wrong way. A leg is shorter than the hypotenuse, so divide by √2.", 1),
              trap(k / 2, "Halving the hypotenuse is the 30-60-90 rule. Here the hypotenuse is leg × √2.", 1),
            ]),
            explanation: steps.join(" → "),
          };
        }
        const h = 2 * k;
        const answer = rad(k, 2);
        const steps = [
          "the legs of a 45-45-90 triangle are equal, and hypotenuse = leg × √2",
          `so leg = ${h} ÷ √2 = ${h}/√2`,
          `multiply top and bottom by √2: ${h}√2 / 2`,
          `${h}√2 / 2 = ${answer} ${u}`,
        ];
        return mcCard(
          sq ? `A square window has a diagonal (corner to opposite corner) of ${h} ${u}. How long is each side, in ${u}?` : `In an isosceles right triangle (two equal legs), the hypotenuse (the longest side) is ${h} ${u} long. How long is each leg, in ${u}?`,
          "Divide the hypotenuse by √2, then clear the root from the bottom by multiplying top and bottom by √2.",
          answer,
          [
            { value: String(k), why: "Halving the hypotenuse is the 30-60-90 rule. In a 45-45-90 triangle you divide by √2.", step: 1 },
            { value: rad(h, 2), why: "Multiplying by √2 makes the leg longer than the hypotenuse. Divide by √2 instead.", step: 1 },
            { value: rad(k, 3), why: "√3 belongs to the 30-60-90 triangle. A 45-45-90 triangle uses √2.", step: 0 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 2) {
        // 30-60-90: shorter leg to hypotenuse or longer leg.
        const s = randInt(2, 15);
        const base = `In a 30-60-90 triangle, the shorter leg (across from the 30° angle) is ${s} ${u} long.`;
        const lad = ladder();
        if (randInt(0, 1) === 0) {
          const steps = ["a 30-60-90 triangle has sides in the ratio 1 : √3 : 2", "the hypotenuse is twice the shorter leg", `hypotenuse = 2 × ${s} = ${2 * s} ${u}`];
          return {
            id: "",
            type: "numeric",
            prompt: lad ? `${LADDER} Its foot is ${s} ${u} from the wall. How long is the ladder, in ${u}?` : `${base} How long is the hypotenuse (the longest side), in ${u}?`,
            hint: "In a 30-60-90 triangle the hypotenuse is twice the shorter leg.",
            answer: 2 * s,
            traps: trapsFor(2 * s, [
              trap(s / 2, "The hypotenuse is the longest side, so it is twice the shorter leg, not half of it.", 1),
              trap(s, "The hypotenuse is the longest side, so it is longer than the shorter leg.", 1),
              trap(3 * s, "The hypotenuse is 2 times the shorter leg. The 3 belongs to the √3 on the longer leg.", 1),
            ]),
            explanation: steps.join(" → "),
          };
        }
        const answer = rad(s, 3);
        const steps = ["a 30-60-90 triangle has sides in the ratio 1 : √3 : 2", "the longer leg is the shorter leg times √3", `longer leg = ${s} × √3 = ${answer} ${u}`];
        return mcCard(
          lad ? `${LADDER} Its foot is ${s} ${u} from the wall. How high up the wall does it reach, in ${u}?` : `${base} How long is the longer leg, in ${u}?`,
          "The sides of a 30-60-90 triangle are in the ratio 1 : √3 : 2, shorter leg first.",
          answer,
          [
            { value: String(2 * s), why: "Doubling the shorter leg gives the hypotenuse. The longer leg sits across from the 60° angle.", step: 1 },
            { value: rad(s, 2), why: "√2 belongs to the 45-45-90 triangle. A 30-60-90 triangle uses √3.", step: 1 },
            { value: rad(2 * s, 3), why: "Multiply the shorter leg by √3 once. Doubling is only for the hypotenuse.", step: 2 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // 30-60-90: hypotenuse to shorter or longer leg.
        const s = randInt(2, 12);
        const h = 2 * s;
        const base = `In a 30-60-90 triangle, the hypotenuse (the longest side) is ${h} ${u} long.`;
        const lad = ladder();
        if (randInt(0, 1) === 0) {
          const steps = ["a 30-60-90 triangle has sides in the ratio 1 : √3 : 2", "the shorter leg is half the hypotenuse", `shorter leg = ${h} ÷ 2 = ${s} ${u}`];
          return {
            id: "",
            type: "numeric",
            prompt: lad ? `${LADDER} The ladder is ${h} ${u} long. How far is its foot from the wall, in ${u}?` : `${base} How long is the shorter leg (across from the 30° angle), in ${u}?`,
            hint: "The hypotenuse is twice the shorter leg, so halve it.",
            answer: s,
            traps: trapsFor(s, [
              trap(2 * h, "The shorter leg is smaller than the hypotenuse. Halve it instead of doubling.", 1),
              trap(h, "The hypotenuse is the longest side, so the shorter leg must be less.", 1),
            ]),
            explanation: steps.join(" → "),
          };
        }
        const answer = rad(s, 3);
        const steps = ["a 30-60-90 triangle has sides in the ratio 1 : √3 : 2", `the shorter leg is half the hypotenuse: ${h} ÷ 2 = ${s}`, `the longer leg is the shorter leg times √3: ${s} × √3 = ${answer} ${u}`];
        return mcCard(
          lad ? `${LADDER} The ladder is ${h} ${u} long. How high up the wall does it reach, in ${u}?` : `${base} How long is the longer leg (across from the 60° angle), in ${u}?`,
          "Halve the hypotenuse to get the shorter leg first, then multiply by √3.",
          answer,
          [
            { value: rad(h, 3), why: "√3 multiplies the shorter leg. Halve the hypotenuse first.", step: 1 },
            { value: String(s), why: "That is the shorter leg, across from 30°. The longer leg is √3 times as long.", step: 2 },
            { value: rad(s, 2), why: "√2 belongs to the 45-45-90 triangle. A 30-60-90 triangle uses √3.", step: 2 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 4) {
        // 30-60-90: longer leg s√3 to shorter leg or hypotenuse.
        const s = randInt(2, 12);
        const base = `In a 30-60-90 triangle, the longer leg (across from the 60° angle) is ${s}√3 ${u} long.`;
        const wantHyp = randInt(0, 1) === 0;
        const lad = ladder();
        const answer = wantHyp ? 2 * s : s;
        const steps = [
          "a 30-60-90 triangle has sides in the ratio 1 : √3 : 2",
          `longer leg = shorter leg × √3, so shorter leg = ${s}√3 ÷ √3 = ${s}`,
          wantHyp ? `hypotenuse = 2 × shorter leg = 2 × ${s} = ${2 * s} ${u}` : `the shorter leg is ${s} ${u}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: lad ? `${LADDER} Its top reaches ${s}√3 ${u} up the wall. How ${wantHyp ? "long is the ladder" : "far is its foot from the wall"}, in ${u}?` : `${base} How long is the ${wantHyp ? "hypotenuse (the longest side)" : "shorter leg"}, in ${u}?`,
          hint: "Divide the longer leg by √3 to get the shorter leg. The hypotenuse is twice the shorter leg.",
          answer,
          traps: trapsFor(answer, [
            trap(3 * s, "Multiplying by √3 again goes the wrong way. Divide the longer leg by √3 to get the shorter leg.", 1),
            wantHyp ? trap(s, "That is the shorter leg. The hypotenuse is twice as long.", 2) : trap(2 * s, "That is the hypotenuse. The shorter leg is half of it.", 1),
            wantHyp ? trap(6 * s, "Divide by √3 first to reach the shorter leg, then double it.", 1) : null,
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 5) {
        // 30-60-90: a whole-number longer leg to the shorter leg (clear the root).
        const t = randInt(2, 10);
        const L = 3 * t;
        const answer = rad(t, 3);
        const steps = [
          "longer leg = shorter leg × √3, so shorter leg = longer leg ÷ √3",
          `shorter leg = ${L}/√3`,
          `multiply top and bottom by √3: ${L}√3 / 3`,
          `${L}√3 / 3 = ${answer} ${u}`,
        ];
        return mcCard(
          ladder() ? `${LADDER} Its top reaches ${L} ${u} up the wall. How far is its foot from the wall, in ${u}?` : `In a 30-60-90 triangle, the longer leg (across from the 60° angle) is ${L} ${u} long. How long is the shorter leg, in ${u}?`,
          "Divide the longer leg by √3, then clear the root from the bottom by multiplying top and bottom by √3.",
          answer,
          [
            { value: rad(L, 3), why: "Multiplying by √3 makes the shorter leg longer. Divide by √3 instead.", step: 0 },
            { value: String(t), why: `Dividing by 3 is a different step from dividing by √3. ${L}/√3 = ${L}√3 / 3, and the √3 stays.`, step: 3 },
            { value: rad(2 * t, 3), why: "That is the hypotenuse, twice the shorter leg.", step: 3 },
            { value: rad(t, 2), why: "√2 belongs to the 45-45-90 triangle. A 30-60-90 triangle uses √3.", step: 0 },
          ],
          steps.join(" → ")
        );
      }
      // The height of an equilateral triangle.
      const s = randInt(2, 12);
      const side = 2 * s;
      const answer = rad(s, 3);
      const steps = [
        "the height splits the triangle into two 30-60-90 triangles",
        `each one has hypotenuse ${side} (a full side) and shorter leg ${side} ÷ 2 = ${s}`,
        `the height is the longer leg: ${s} × √3 = ${answer} ${u}`,
      ];
      return mcCard(
        `A sign is an equilateral triangle (three equal sides), each ${side} ${u} long. How tall is it, measured from one corner straight down to the middle of the opposite side, in ${u}?`,
        "The height cuts the triangle into two 30-60-90 triangles. The half side is the shorter leg, and the height is the longer leg.",
        answer,
        [
          { value: rad(side, 3), why: "Multiply the half side by √3, not the whole side. The height meets the middle of the opposite side.", step: 1 },
          { value: String(s), why: "That is half the side, the shorter leg. The height is √3 times as long.", step: 2 },
          { value: rad(s, 2), why: "√2 belongs to the 45-45-90 triangle. The halves of an equilateral triangle are 30-60-90 triangles.", step: 0 },
        ],
        steps.join(" → ")
      );
    }),

  "geo-trig-ratios": (seeds) =>
    fillToCount("geo-trig-ratios", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const t = newTri(kind !== 3);
      const at = randInt(0, 1) as 0 | 1;
      const X = t.v[at];
      const other = (at === 0 ? 1 : 0) as 0 | 1;
      const Y = t.v[other];
      const fn = pick(FNS);
      const [n, d] = ratio(t, fn, at);
      const answer = frac(n, d);
      if (kind === 0 || kind === 1) {
        // Three sides given: one ratio, as a choice or typed as a fraction.
        const steps = ratioSteps(t, fn, at);
        const sc = scene(t);
        const prompt = `${sc.text} ${sidesText(t, ["a", "b", "c"])}${sc.unit}. What is ${fn} ${X} (${GLOSS(fn, X)})?`;
        const hint = `Stand at angle ${X}. ${fn} ${X} = ${RATIO_WORDS[fn]}. The hypotenuse is across from the right angle.`;
        if (kind === 0) return mcCard(prompt, hint, answer, ratioWrongs(t, fn, at, 2), steps.join(" → "));
        return {
          id: "",
          type: "numeric",
          prompt: `${prompt} Write it as a fraction in lowest terms.`,
          hint,
          answer: n / d,
          traps: trapsFor(
            n / d,
            ratioWrongs(t, fn, at, 2).map((w) => trap(valueOf(w.value), w.why, w.step))
          ),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // Two sides given: find the third with the Pythagorean theorem first.
        const missing = pick(["a", "b", "c"] as const);
        const show = (["a", "b", "c"] as const).filter((s) => s !== missing);
        const mName = missing === "a" ? sideA(t) : missing === "b" ? sideB(t) : sideC(t);
        const mVal = t[missing];
        const pyth =
          missing === "c"
            ? `${mName}² = ${t.a}² + ${t.b}² = ${t.a * t.a + t.b * t.b}, so ${mName} = ${t.c}`
            : `${mName}² = ${t.c}² − ${missing === "a" ? t.b : t.a}² = ${mVal * mVal}, so ${mName} = ${mVal}`;
        const steps = [pyth, ...ratioSteps(t, fn, at)];
        const sc = scene(t);
        return mcCard(
          `${sc.text} ${sidesText(t, [...show])}${sc.unit}. What is ${fn} ${X} (${GLOSS(fn, X)})?`,
          `Find the missing side with the Pythagorean theorem first. Then ${fn} ${X} = ${RATIO_WORDS[fn]}.`,
          answer,
          ratioWrongs(t, fn, at, 3),
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // Given sin or cos of angle X, find a ratio of the other angle (or of X itself).
        const given: Fn = pick(["sin", "cos"] as const);
        const [gn, gd] = ratio(t, given, at);
        const sameAngle = randInt(0, 3) === 0;
        const askFn: Fn = given === "sin" ? "cos" : "sin";
        const askAt = sameAngle ? at : other;
        const [an, ad] = ratio(t, askFn, askAt);
        const key = frac(an, ad);
        const l = legs(t, at);
        const knownLeg = given === "sin" ? l.opp : l.adj;
        const otherLeg = given === "sin" ? l.adj : l.opp;
        const steps = sameAngle
          ? [
              `${given} ${X} = ${gn}/${gd}, so picture the ${given === "sin" ? "opposite" : "adjacent"} side ${knownLeg} and the hypotenuse ${t.c}`,
              `the other leg: √(${t.c}² − ${knownLeg}²) = √${t.c * t.c - knownLeg * knownLeg} = ${otherLeg}`,
              `${askFn} ${X} = ${RATIO_WORDS[askFn]} = ${key}`,
            ]
          : [
              `the side opposite ${X} is the side adjacent to ${Y}, and the two angles share the hypotenuse`,
              `so ${askFn} ${Y} = ${given} ${X}`,
              `${askFn} ${Y} = ${key}`,
            ];
        const cofn: Fn = askFn === "sin" ? "cos" : "sin";
        const [cn, cd] = ratio(t, cofn, askAt);
        const [tn, td] = ratio(t, "tan", askAt);
        return mcCard(
          `${opener(t.v)}, ${given} ${X} = ${gn}/${gd}. What is ${askFn} ${t.v[askAt]}? (Sine is the side across from the angle divided by the hypotenuse; cosine uses the side next to the angle.)`,
          sameAngle
            ? `Build the triangle: ${given} ${X} gives two sides. Find the third with the Pythagorean theorem.`
            : "The two acute angles share the hypotenuse, and the side opposite one angle is adjacent to the other.",
          key,
          [
            { value: frac(cn, cd), why: sameAngle ? `That is ${given} ${X} itself. ${askFn} ${X} uses the other leg.` : `The side opposite ${X} is adjacent to ${Y}, so ${askFn} ${Y} matches ${given} ${X}.`, step: sameAngle ? 2 : 1 },
            { value: frac(ad, an), why: "The fraction is upside down. Sine and cosine put the hypotenuse on the bottom.", step: 2 },
            { value: frac(tn, td), why: "Tangent is opposite over adjacent. The question asks for a ratio with the hypotenuse on the bottom.", step: sameAngle ? 2 : 1 },
            { value: frac(cd, cn), why: "Sine and cosine of an acute angle are always less than 1, since the hypotenuse is the longest side.", step: 2 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 4) {
        // sin a° = cos x°: complementary angles.
        const a0 = randInt(10, 80);
        const a = a0 === 45 ? 44 : a0;
        const useSin = randInt(0, 1) === 0;
        const g = useSin ? "sin" : "cos";
        const h = useSin ? "cos" : "sin";
        const ans = 90 - a;
        const steps = [
          `in a right triangle with acute angles ${a}° and x°, the side opposite one angle is adjacent to the other`,
          `so ${g} ${a}° = ${h} of the other acute angle`,
          `the two acute angles add to 90°: x = 90 − ${a} = ${ans}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${g} ${a}° = ${h} x°, where x is between 0 and 90 (sine and cosine are side ratios in a right triangle). What is x?`,
          hint: "The sine of an angle equals the cosine of its complement. The two acute angles of a right triangle add to 90°.",
          answer: ans,
          traps: trapsFor(ans, [
            trap(a, `${g} and ${h} are different ratios, so the same angle only works at 45°.`, 1),
            trap(180 - a, "Complementary angles add to 90°, not 180°.", 2),
            trap(90 + a, "Subtract from 90°. The two acute angles of a right triangle add to 90°.", 2),
          ]),
          explanation: steps.join(" → "),
        };
      }
      // Which ratio equals a fraction of side names?
      const l = legs(t, at);
      const useCos = randInt(0, 1) === 0;
      const top = useCos ? l.adjName : l.oppName;
      const f1: Fn = useCos ? "cos" : "sin";
      const f2: Fn = useCos ? "sin" : "cos";
      const key = randInt(0, 2) === 0 ? `${f2} ${Y}` : `${f1} ${X}`;
      const steps = [
        `${sideC(t)} is the hypotenuse, so ${top}/${sideC(t)} is a sine or a cosine`,
        `from angle ${X}, ${top} is the ${useCos ? "adjacent" : "opposite"} side; from angle ${Y}, it is the ${useCos ? "opposite" : "adjacent"} side`,
        `so ${top}/${sideC(t)} = ${f1} ${X} = ${f2} ${Y}, and ${key} is the one listed`,
      ];
      const wrongs: Wrong[] = [
        { value: `${f2} ${X}`, why: `From angle ${X}, ${f2} ${X} puts the other leg on top.`, step: 1 },
        { value: `${f1} ${Y}`, why: `From angle ${Y}, ${f1} ${Y} puts the other leg on top.`, step: 1 },
        { value: `tan ${randInt(0, 1) === 0 ? X : Y}`, why: "Tangent is opposite over adjacent. This fraction has the hypotenuse on the bottom.", step: 0 },
      ];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `${scene(t).text} Which ratio equals ${top}/${sideC(t)}? (sin is across ÷ hypotenuse, cos is next to ÷ hypotenuse, tan is across ÷ next to.)`,
        hint: `The hypotenuse is ${sideC(t)}. Stand at each acute angle and ask whether ${top} is opposite or adjacent.`,
        answer: key,
        choices: mcChoices(key, wrongs.map((w) => w.value)),
        traps: trapsFor(key, wrongs.map((w) => trap(w.value, w.why, w.step))),
        explanation: steps.join(" → "),
      };
    }),

  "geo-solving-right-triangles": (seeds) =>
    fillToCount("geo-solving-right-triangles", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind0 = i % 7;
      // Most cards are set in a real place; only the "hypotenuse given" and "which equation" kinds stay on a bare triangle.
      if (kind0 !== 1 && kind0 !== 6) return story();
      const kind: number = kind0;
      const v = pick(TRIANGLES);
      const at = randInt(0, 1);
      const X = v[at];
      const oppName = at === 0 ? `${v[1]}${v[2]}` : `${v[0]}${v[2]}`;
      const adjName = at === 0 ? `${v[0]}${v[2]}` : `${v[1]}${v[2]}`;
      const hypName = `${v[0]}${v[1]}`;
      const open = opener(v);
      const A = acute();
      const r = deg(A);
      const tenth = "Round to the nearest tenth.";

      if (kind === 0 || kind === 1) {
        // Hypotenuse and angle: a leg by sine or cosine.
        const c = randInt(6, 40);
        const wantOpp = kind === 0;
        const fn: Fn = wantOpp ? "sin" : "cos";
        const exact = c * fnOf[fn](r);
        const answer = round(exact, 1);
        const target = wantOpp ? oppName : adjName;
        const steps = [
          `from angle ${X}: ${target} is the ${wantOpp ? "opposite" : "adjacent"} side and ${hypName} = ${c} is the hypotenuse, so use ${fn}`,
          `${fn} ${A}° = ${target} / ${c}`,
          `${target} = ${c} × ${fn} ${A}° = ${c} × ${four(fnOf[fn](r))} ≈ ${exact.toFixed(3)}`,
          `rounded to the nearest tenth, ${target} ≈ ${answer.toFixed(1)}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${open}, angle ${X} = ${A}° and ${hypName} = ${c}. Find ${target}. ${tenth}`,
          hint: `From angle ${X}, is ${target} opposite or adjacent? Pick sine or cosine, then multiply the hypotenuse by it.`,
          answer,
          decimalPlaces: 1,
          traps: roundedTraps(answer, 1, [
            trap(c * fnOf[wantOpp ? "cos" : "sin"](r), `From angle ${X}, ${target} is the ${wantOpp ? "opposite" : "adjacent"} side, so the ratio is ${fn}.`, 0),
            trap(c / fnOf[fn](r), `${target} is a leg, so it is shorter than the hypotenuse. Multiply by ${fn} ${A}° instead of dividing.`, 2),
            trap(c * Math.tan(r), "Tangent pairs the two legs. With the hypotenuse given, use sine or cosine.", 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 2) {
        // One leg and the angle: the other leg by tangent.
        const known = randInt(5, 30);
        const knowAdj = randInt(0, 1) === 0;
        const exact = knowAdj ? known * Math.tan(r) : known / Math.tan(r);
        const answer = round(exact, 1);
        const kName = knowAdj ? adjName : oppName;
        const target = knowAdj ? oppName : adjName;
        const steps = [
          `from angle ${X}: ${oppName} is opposite and ${adjName} is adjacent, so use tan`,
          knowAdj ? `tan ${A}° = ${target} / ${known}` : `tan ${A}° = ${known} / ${target}`,
          knowAdj ? `${target} = ${known} × tan ${A}° = ${known} × ${four(Math.tan(r))} ≈ ${exact.toFixed(3)}` : `${target} = ${known} ÷ tan ${A}° = ${known} ÷ ${four(Math.tan(r))} ≈ ${exact.toFixed(3)}`,
          `rounded to the nearest tenth, ${target} ≈ ${answer.toFixed(1)}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${open}, angle ${X} = ${A}° and ${kName} = ${known}. Find ${target}. ${tenth}`,
          hint: "Both sides are legs, so the ratio is tangent: tan = opposite / adjacent.",
          answer,
          decimalPlaces: 1,
          traps: roundedTraps(answer, 1, [
            trap(knowAdj ? known / Math.tan(r) : known * Math.tan(r), `${target} is the ${knowAdj ? "opposite side, on top" : "adjacent side, on the bottom"} of tan ${A}°. Check whether to multiply or divide.`, 2),
            trap(knowAdj ? known * Math.sin(r) : known / Math.sin(r), "Sine needs the hypotenuse. Two legs pair up with tangent.", 0),
            trap(known * Math.cos(r), "Cosine needs the hypotenuse. Two legs pair up with tangent.", 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 3) {
        // A leg and the angle: the hypotenuse.
        const known = randInt(5, 30);
        const knowOpp = randInt(0, 1) === 0;
        const fn: Fn = knowOpp ? "sin" : "cos";
        const exact = known / fnOf[fn](r);
        const answer = round(exact, 1);
        const kName = knowOpp ? oppName : adjName;
        const steps = [
          `from angle ${X}: ${kName} = ${known} is the ${knowOpp ? "opposite" : "adjacent"} side and ${hypName} is the hypotenuse, so use ${fn}`,
          `${fn} ${A}° = ${known} / ${hypName}`,
          `${hypName} = ${known} ÷ ${fn} ${A}° = ${known} ÷ ${four(fnOf[fn](r))} ≈ ${exact.toFixed(3)}`,
          `rounded to the nearest tenth, ${hypName} ≈ ${answer.toFixed(1)}`,
        ];
        return {
          id: "",
          type: "numeric",
          prompt: `${open}, angle ${X} = ${A}° and ${kName} = ${known}. Find ${hypName}. ${tenth}`,
          hint: `From angle ${X}, is ${kName} opposite or adjacent? The hypotenuse goes on the bottom of that ratio, so divide.`,
          answer,
          decimalPlaces: 1,
          traps: roundedTraps(answer, 1, [
            trap(known * fnOf[fn](r), `The hypotenuse is the longest side. ${hypName} is on the bottom of ${fn} ${A}°, so divide.`, 2),
            trap(known / fnOf[knowOpp ? "cos" : "sin"](r), `From angle ${X}, ${kName} is the ${knowOpp ? "opposite" : "adjacent"} side, so the ratio is ${fn}.`, 0),
          ]),
          explanation: steps.join(" → "),
        };
      }
      if (kind === 4) {
        // Two sides: an angle with an inverse ratio.
        const which = pick(FNS);
        let p: number, q: number;
        if (which === "tan") {
          p = randInt(3, 25);
          q = randInt(3, 25);
          if (p === q) q += 2;
        } else {
          q = randInt(8, 30);
          p = randInt(2, q - 2);
        }
        const names = which === "sin" ? [oppName, hypName] : which === "cos" ? [adjName, hypName] : [oppName, adjName];
        const exact = ((which === "sin" ? Math.asin(p / q) : which === "cos" ? Math.acos(p / q) : Math.atan(p / q)) * 180) / Math.PI;
        const answer = round(exact, 0);
        const inv = `${which}⁻¹`;
        const steps = [
          `from angle ${X}: ${names[0]} is the ${which === "cos" ? "adjacent" : "opposite"} side and ${names[1]} is the ${which === "tan" ? "adjacent side" : "hypotenuse"}, so use ${which}`,
          `${which} ${X} = ${p}/${q}`,
          `${X} = ${inv}(${p}/${q}) ≈ ${exact.toFixed(2)}°`,
          `rounded to the nearest degree, angle ${X} ≈ ${answer}°`,
        ];
        const alt = (f: Fn) => (f === "tan" ? (Math.atan(p / q) * 180) / Math.PI : p < q ? ((f === "sin" ? Math.asin(p / q) : Math.acos(p / q)) * 180) / Math.PI : NaN);
        return {
          id: "",
          type: "numeric",
          prompt: `${open}, ${names[0]} = ${p} and ${names[1]} = ${q}. Find the measure of angle ${X}. Round to the nearest degree.`,
          hint: `Decide which ratio of angle ${X} uses these two sides, then undo it with the inverse key (${inv}).`,
          answer,
          decimalPlaces: 0,
          traps: roundedTraps(answer, 0, [
            trap(90 - exact, `That is the other acute angle. Name the sides from angle ${X}.`, 0),
            ...FNS.filter((f) => f !== which).map((f) => trap(alt(f), `From angle ${X}, these sides make ${RATIO_WORDS[which]}, so the inverse to use is ${inv}.`, 0)),
          ]),
          explanation: steps.join(" → "),
        };
      }
      // Which equation gives the side?
      const c = randInt(6, 30);
      const mode = randInt(0, 2);
      // mode 0: hypotenuse given, find the opposite leg; 1: adjacent given, find opposite; 2: adjacent given, find hypotenuse.
      const known = mode === 0 ? hypName : adjName;
      const target = mode === 2 ? hypName : oppName;
      const eq = (f: Fn, divide = false) => `${target} = ${c}${divide ? " / " : " "}${f} ${A}°`;
      const key = mode === 0 ? eq("sin") : mode === 1 ? eq("tan") : eq("cos", true);
      const steps = [
        `from angle ${X}: ${known} = ${c} is the ${mode === 0 ? "hypotenuse" : "adjacent side"} and ${target} is the ${mode === 2 ? "hypotenuse" : "opposite side"}`,
        mode === 0 ? `sin pairs opposite with hypotenuse: sin ${A}° = ${target} / ${c}` : mode === 1 ? `tan pairs opposite with adjacent: tan ${A}° = ${target} / ${c}` : `cos pairs adjacent with hypotenuse: cos ${A}° = ${c} / ${target}`,
        mode === 2 ? `solve for ${target}: ${key}` : `multiply both sides by ${c}: ${key}`,
      ];
      const cand: Wrong[] =
        mode === 0
          ? [
              { value: eq("cos"), why: `Cosine uses the adjacent side. ${target} is opposite angle ${X}.`, step: 1 },
              { value: eq("tan"), why: "Tangent pairs the two legs. Here the hypotenuse is given.", step: 1 },
              { value: eq("sin", true), why: `${target} is a leg, shorter than the hypotenuse, so multiply by sin ${A}°.`, step: 2 },
            ]
          : mode === 1
            ? [
                { value: eq("sin"), why: "Sine needs the hypotenuse. Here both sides are legs.", step: 1 },
                { value: eq("cos"), why: "Cosine needs the hypotenuse. Here both sides are legs.", step: 1 },
                { value: eq("tan", true), why: `${target} is on top of tan ${A}°, so multiply by ${c}.`, step: 2 },
              ]
            : [
                { value: eq("cos"), why: `${target} is on the bottom of cos ${A}°, so divide by it.`, step: 2 },
                { value: eq("sin", true), why: `Sine uses the opposite side. ${known} is adjacent to angle ${X}.`, step: 1 },
                { value: eq("tan", true), why: "Tangent pairs the two legs. The hypotenuse needs sine or cosine.", step: 1 },
              ];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `${open}, angle ${X} = ${A}° and ${known} = ${c}. Which equation gives ${target}?`,
        hint: `From angle ${X}, name ${known} and ${target}: opposite, adjacent or hypotenuse. Then pick the ratio that uses both.`,
        answer: key,
        choices: mcChoices(key, cand.map((w) => w.value)),
        traps: trapsFor(key, cand.map((w) => trap(w.value, w.why, w.step))),
        explanation: steps.join(" → "),
      };
    }),
};

/** Angle of elevation and depression stories. */
function story(): PracticeProblem {
  const kind = randInt(0, 10);
  const A = acute();
  const r = deg(A);
  const name = pick(PROBLEM_NAMES);
  const num = (exact: number, dp: number, prompt: string, hint: string, steps: string[], wrong: Trap[]): PracticeProblem => {
    const answer = round(exact, dp);
    return { id: "", type: "numeric", prompt, hint, answer, decimalPlaces: dp, traps: roundedTraps(answer, dp, wrong), explanation: steps.join(" → ") };
  };
  if (kind === 0) {
    const L = randInt(10, 30);
    const B = randInt(55, 80);
    const rb = deg(B);
    const x = L * Math.sin(rb);
    return num(
      x,
      1,
      `${an(L) === "an" ? "An" : "A"} ${L}-foot ladder leans against a wall. It makes a ${B}° angle with the level ground. How high up the wall does the top of the ladder reach? Round to the nearest tenth of a foot.`,
      "The ladder is the hypotenuse, and the height on the wall is the side opposite the angle at the ground. Use sine.",
      [`the ladder is the hypotenuse (${L} ft); the height is opposite the ${B}° angle`, `sin ${B}° = height / ${L}`, `height = ${L} × sin ${B}° = ${L} × ${four(Math.sin(rb))} ≈ ${x.toFixed(3)}`, `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} ft`],
      [trap(L * Math.cos(rb), "Cosine gives the distance along the ground. The height is opposite the angle, so use sine.", 0), trap(L * Math.tan(rb), "The ladder is the hypotenuse, so use sine, not tangent.", 0)]
    );
  }
  if (kind === 1) {
    const s = randInt(8, 40);
    const x = s * Math.tan(r);
    return num(
      x,
      1,
      `The angle of elevation of the sun (the angle between its rays and the ground) is ${A}°, and a flagpole casts a shadow ${s} meters long on flat ground. How tall is the flagpole? Round to the nearest tenth of a meter.`,
      "The shadow runs along the ground next to the angle, and the pole is opposite it. Two legs means tangent.",
      [`the shadow (${s} m) is adjacent to the ${A}° angle; the pole is opposite it`, `tan ${A}° = height / ${s}`, `height = ${s} × tan ${A}° = ${s} × ${four(Math.tan(r))} ≈ ${x.toFixed(3)}`, `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} m`],
      [trap(s * Math.sin(r), "The shadow is a leg, so it is no hypotenuse. Two legs pair up with tangent.", 0), trap(s / Math.tan(r), "The height is on top of tan, so multiply the shadow by tan.", 2)]
    );
  }
  if (kind === 2 || kind === 3) {
    const h = randInt(15, 90);
    const x = h / Math.tan(r);
    const cliff = kind === 2;
    return num(
      x,
      1,
      cliff
        ? `From the top of a cliff ${h} meters above the water, the angle of depression (looking down from level) to a boat is ${A}°. How far is the boat from the base of the cliff? Round to the nearest tenth of a meter.`
        : `A drone hovers ${h} meters above flat ground. Its angle of depression (looking down from level) to a car is ${A}°. How far is the car from the spot on the ground below the drone? Round to the nearest tenth of a meter.`,
      "The angle of depression from above equals the angle of elevation from the ground. At the ground angle, the height is opposite and the distance is adjacent.",
      [
        `the angle of depression equals the angle of elevation from the ${cliff ? "boat" : "car"}: ${A}°`,
        `at that angle the height ${h} m is opposite and the distance d is adjacent, so tan ${A}° = ${h} / d`,
        `d = ${h} ÷ tan ${A}° = ${h} ÷ ${four(Math.tan(r))} ≈ ${x.toFixed(3)}`,
        `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} m`,
      ],
      [trap(h * Math.tan(r), "The distance is on the bottom of tan, so divide the height by tan.", 2), trap(h / Math.sin(r), "That is the straight-line distance, the hypotenuse. The question asks for the distance along the ground.", 1)]
    );
  }
  if (kind === 4) {
    const rise = randInt(2, 6); // never "1 feet", and never a ramp flatter than about 3°
    const run = randInt(12, 40);
    const x = (Math.atan(rise / run) * 180) / Math.PI;
    return num(
      x,
      0,
      `A ramp rises ${rise} feet over a level distance of ${run} feet. What angle does the ramp make with the ground? Round to the nearest degree.`,
      "The rise is opposite the angle and the level distance is adjacent, so use the inverse tangent.",
      [`the rise ${rise} ft is opposite the angle and the level distance ${run} ft is adjacent`, `tan θ = ${rise}/${run}`, `θ = tan⁻¹(${rise}/${run}) ≈ ${x.toFixed(2)}°`, `rounded to the nearest degree, about ${round(x, 0)}°`],
      [trap(90 - x, "That is the angle at the top of the ramp. The question asks for the angle with the ground.", 0), trap((Math.asin(rise / run) * 180) / Math.PI, "The level distance is a leg, so it is no hypotenuse. Two legs pair up with tangent.", 1)]
    );
  }
  if (kind === 5) {
    const L = randInt(20, 80);
    const x = L * Math.sin(r);
    return num(
      x,
      1,
      `${name} flies a kite on a string ${L} meters long, pulled tight. The string makes a ${A}° angle with the level ground. How high is the kite above ${name}'s hand? Round to the nearest tenth of a meter.`,
      "The string is the hypotenuse and the height is opposite the angle. Use sine.",
      [`the string (${L} m) is the hypotenuse; the height is opposite the ${A}° angle`, `sin ${A}° = height / ${L}`, `height = ${L} × sin ${A}° = ${L} × ${four(Math.sin(r))} ≈ ${x.toFixed(3)}`, `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} m`],
      [trap(L * Math.cos(r), "Cosine gives the distance along the ground. The height is opposite the angle, so use sine.", 0), trap(L * Math.tan(r), "The string is the hypotenuse, so use sine, not tangent.", 0)]
    );
  }
  if (kind === 7) {
    const rise = randInt(2, 4);
    const A7 = randInt(5, 12);
    const r7 = deg(A7);
    const x = rise / Math.sin(r7);
    return num(
      x,
      1,
      `A wheelchair ramp rises ${rise} feet and makes a ${A7}° angle with the ground. How long is the ramp? Round to the nearest tenth of a foot.`,
      "The ramp is the hypotenuse and the rise is the side opposite the angle at the ground. Sine pairs them, with the hypotenuse on the bottom.",
      [`the ramp is the hypotenuse; the rise (${rise} ft) is opposite the ${A7}° angle`, `sin ${A7}° = ${rise} / ramp`, `ramp = ${rise} ÷ sin ${A7}° = ${rise} ÷ ${four(Math.sin(r7))} ≈ ${x.toFixed(3)}`, `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} ft`],
      [trap(rise * Math.sin(r7), "The ramp is on the bottom of the sine ratio, so divide the rise by sine. Multiplying gives a length shorter than the rise.", 2), trap(rise / Math.tan(r7), "The ramp is the hypotenuse, so use sine, not tangent.", 1)]
    );
  }
  if (kind === 8) {
    const L = randInt(10, 30);
    const B = randInt(55, 80);
    const rb = deg(B);
    const x = L * Math.cos(rb);
    return num(
      x,
      1,
      `${an(L) === "an" ? "An" : "A"} ${L}-foot ladder leans against a wall and makes a ${B}° angle with the level ground. How far is the foot of the ladder from the wall? Round to the nearest tenth of a foot.`,
      "The ladder is the hypotenuse, and the distance from the wall is the side next to the angle at the ground. Use cosine.",
      [`the ladder is the hypotenuse (${L} ft); the distance from the wall is next to the ${B}° angle`, `cos ${B}° = distance / ${L}`, `distance = ${L} × cos ${B}° = ${L} × ${four(Math.cos(rb))} ≈ ${x.toFixed(3)}`, `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} ft`],
      [trap(L * Math.sin(rb), "Sine gives the height up the wall. The distance from the wall is next to the angle, so use cosine.", 0), trap(L * Math.tan(rb), "The ladder is the hypotenuse, so use cosine, not tangent.", 0)]
    );
  }
  if (kind === 9) {
    const h = randInt(6, 20);
    const A9 = randInt(50, 70);
    const r9 = deg(A9);
    const x = h / Math.sin(r9);
    return num(
      x,
      1,
      `A guy wire is tied to the top of ${an(h)} ${h}-meter pole and pulled tight to the ground. It makes a ${A9}° angle with the ground. How long is the wire? Round to the nearest tenth of a meter.`,
      "The wire is the hypotenuse and the pole is the side opposite the angle at the ground. Sine pairs them, with the hypotenuse on the bottom.",
      [`the wire is the hypotenuse; the pole (${h} m) is opposite the ${A9}° angle`, `sin ${A9}° = ${h} / wire`, `wire = ${h} ÷ sin ${A9}° = ${h} ÷ ${four(Math.sin(r9))} ≈ ${x.toFixed(3)}`, `rounded to the nearest tenth, about ${round(x, 1).toFixed(1)} m`],
      [trap(h * Math.sin(r9), "The wire is on the bottom of the sine ratio, so divide the pole height by sine. Multiplying gives a length shorter than the pole.", 2), trap(h / Math.tan(r9), "The wire is the hypotenuse, so use sine, not tangent.", 1)]
    );
  }
  if (kind === 10) {
    const L = randInt(10, 30);
    const dd = randInt(3, Math.floor(L / 2));
    const x = (Math.acos(dd / L) * 180) / Math.PI;
    return num(
      x,
      0,
      `The foot of ${an(L)} ${L}-foot ladder is ${dd} feet from a wall. What angle does the ladder make with the level ground? Round to the nearest degree.`,
      "The distance from the wall is next to the angle and the ladder is the hypotenuse, so use the inverse cosine.",
      [`the distance ${dd} ft is next to the angle and the ladder ${L} ft is the hypotenuse`, `cos θ = ${dd}/${L}`, `θ = cos⁻¹(${dd}/${L}) ≈ ${x.toFixed(2)}°`, `rounded to the nearest degree, about ${round(x, 0)}°`],
      [trap(90 - x, "That is the angle at the top of the ladder. The question asks for the angle with the ground.", 0), trap((Math.asin(dd / L) * 180) / Math.PI, "The distance from the wall is next to the angle, so the ratio is cosine, not sine.", 1)]
    );
  }
  const d = randInt(10, 60);
  const h = randInt(10, 80);
  const x = (Math.atan(h / d) * 180) / Math.PI;
  return num(
    x,
    0,
    `${name} stands on level ground ${d} meters from the base of a building that is ${h} meters tall. What is the angle of elevation (looking up from level) from ${name} to the top of the building? Round to the nearest degree.`,
    "The building's height is opposite the angle and the distance along the ground is adjacent, so use the inverse tangent.",
    [`the height ${h} m is opposite the angle and the distance ${d} m is adjacent`, `tan θ = ${h}/${d}`, `θ = tan⁻¹(${h}/${d}) ≈ ${x.toFixed(2)}°`, `rounded to the nearest degree, about ${round(x, 0)}°`],
    [trap(90 - x, "That is the angle at the top of the building. The angle of elevation is at the ground.", 0), trap((Math.atan(d / h) * 180) / Math.PI, "The fraction is upside down. Tangent is opposite over adjacent, and the height is opposite.", 1)]
  );
}
