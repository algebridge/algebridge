import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, frac, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/**
 * IM Grade 8 Unit 8 (Pythagorean Theorem and Irrational Numbers), in our own
 * words: square and cube roots, rational and irrational numbers, the
 * Pythagorean Theorem, and its uses (distance, the converse, a box diagonal).
 * Every card is text only, so each prompt states every number it needs.
 */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
/** Rounded half up to the nearest tenth (a square root of a whole number never lands exactly on a half). */
const r1 = (v: number) => Math.round(v * 10 + 1e-9) / 10;
const sq = (n: number) => n * n;
const ROUND = " Round to the nearest tenth.";

type Wrong = { text: string; key: number | string; why: string; step?: number };

/** Multiple choice: a wrong answer is kept only when its value differs from the key's and from the others'. */
function mcCard(prompt: string, hint: string, answer: string, answerKey: number | string, wrong: Wrong[], explanation: string): PracticeProblem {
  const same = (a: number | string, b: number | string) => (typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-9 : a === b);
  const kept: Wrong[] = [];
  for (const w of wrong) {
    if (same(w.key, answerKey) || w.text === answer) continue;
    if (kept.some((k) => same(k.key, w.key) || k.text === w.text)) continue;
    kept.push(w);
    if (kept.length === 3) break;
  }
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, kept.map((w) => w.text)),
    traps: trapsFor(answer, kept.map((w) => trap(w.text, w.why, w.step))),
    explanation,
  };
}

/** A numeric card. A non-whole answer is rounded to a tenth, and its prompt already says so. */
function numCard(prompt: string, hint: string, exact: number, traps: (Trap | false)[], steps: string[]): PracticeProblem {
  const whole = Number.isInteger(exact);
  const answer = whole ? exact : r1(exact);
  return {
    id: "",
    type: "numeric",
    prompt,
    hint,
    answer,
    ...(whole ? {} : { decimalPlaces: 1 }),
    traps: trapsFor(answer, traps.filter((t): t is Trap => !!t)),
    explanation: steps.join(" → "),
  };
}

/** A root's value in a step: "= 13" or "≈ 9.4". */
const approx = (v: number) => (Number.isInteger(v) ? `= ${v}` : `≈ ${r1(v).toFixed(1)}`);

const BASE_TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
  [9, 40, 41],
] as const;

/** Every scaled Pythagorean triple with hypotenuse at most `max`. */
function triples(max: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (const [a, b, c] of BASE_TRIPLES) for (let k = 1; k * c <= max; k++) out.push([k * a, k * b, k * c]);
  return out;
}
const TRIPLES = triples(65);
const SMALL_TRIPLES = triples(30);

/** l² + w² + h² = d² with whole numbers. */
const QUADRUPLES = [
  [2, 3, 6, 7],
  [4, 4, 7, 9],
  [2, 6, 9, 11],
  [6, 6, 7, 11],
  [3, 4, 12, 13],
  [2, 10, 11, 15],
  [2, 5, 14, 15],
  [8, 9, 12, 17],
  [6, 10, 15, 19],
  [6, 6, 17, 19],
  [4, 5, 20, 21],
  [4, 8, 19, 21],
  [2, 4, 4, 6],
  [4, 6, 12, 14],
  [2, 8, 16, 18],
] as const;

const LEN_UNITS = ["cm", "m", "inches", "feet"] as const;
const SIDE_UNITS = ["centimeters", "inches", "feet", "meters"] as const;

/** Two different legs whose a² + b² is not a perfect square. */
function nonTripleLegs(lo: number, hi: number): [number, number] {
  for (;;) {
    const a = randInt(lo, hi);
    const b = randInt(lo, hi);
    if (a !== b && !isSquare(a * a + b * b)) return [a, b];
  }
}

/** A hypotenuse and a leg whose c² − a² is not a perfect square. */
function nonTripleLeg(cLo: number, cHi: number): [number, number] {
  for (;;) {
    const c = randInt(cLo, cHi);
    const a = randInt(2, c - 2);
    if (!isSquare(c * c - a * a)) return [c, a];
  }
}

const pt = (x: number, y: number) => `(${x}, ${y})`;

/* ── Rational and irrational numbers for the "which one" cards ──────────── */

type Num = { text: string; rational: boolean; why: string };

function rationalNumber(): Num {
  const kind = randInt(0, 4);
  if (kind === 0) {
    const k = randInt(2, 12);
    return { text: `√${k * k}`, rational: true, why: `√${k * k} = ${k}, a whole number, so it is rational.` };
  }
  if (kind === 1) {
    let a = randInt(1, 11);
    const b = randInt(2, 12);
    if (a % b === 0) a += 1;
    return { text: frac(a, b), rational: true, why: "A fraction of two integers is rational by definition." };
  }
  if (kind === 2) {
    const d = randInt(1, 8);
    const rep = randInt(0, 1) === 1 ? `${d}${(d + randInt(1, 8)) % 10}` : String(d);
    const text = rep.length === 2 ? `0.${rep}${rep}${rep}...` : `0.${rep}${rep}${rep}${rep}...`;
    return { text, rational: true, why: "A decimal that repeats the same digits forever can be written as a fraction, so it is rational." };
  }
  if (kind === 3) {
    let v = randInt(11, 99) / 4;
    if (Number.isInteger(v)) v += 0.5;
    return { text: String(v), rational: true, why: "A decimal that stops is a fraction over 10 or 100, so it is rational." };
  }
  return { text: String(-randInt(2, 15)), rational: true, why: "Every integer, negative ones too, is a fraction over 1, so it is rational." };
}

function irrationalNumber(): Num {
  if (randInt(0, 5) === 0) return { text: "π", rational: false, why: "π never ends and never repeats, so it is irrational." };
  let m = randInt(2, 99);
  while (isSquare(m)) m = randInt(2, 99);
  return { text: `√${m}`, rational: false, why: `${m} is not a perfect square, so √${m} never ends or repeats. It is irrational.` };
}

/* ── The generators ─────────────────────────────────────────────────────── */

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-roots-irrationals": (seeds) =>
    fillToCount("pa-roots-irrationals", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0) {
        // The side of a square from its area, or √ of a perfect square.
        const s = randInt(4, 25);
        const A = s * s;
        if (randInt(0, 1) === 0) {
          const u = pick(SIDE_UNITS);
          return numCard(
            `A square has an area of ${A} square ${u}. How long is each side, in ${u}?`,
            `The area of a square is side × side. Find the number that times itself makes ${A}.`,
            s,
            [
              trap(A / 2, `Halving the area does not give the side. The side times itself must make ${A}.`, 0),
              A % 4 === 0 && trap(A / 4, "Dividing by 4 works for the perimeter, not the area. The side times itself is the area.", 0),
              trap(s - 1, `Check by squaring: ${s - 1} × ${s - 1} = ${sq(s - 1)}, not ${A}.`, 1),
            ],
            [`side × side = area, so s² = ${A}`, `${s} × ${s} = ${A}`, `s = √${A} = ${s}`]
          );
        }
        return numCard(
          `What is √${A}?`,
          `√${A} is the positive number that times itself makes ${A}.`,
          s,
          [
            trap(A / 2, `A square root is not half the number. Look for a number times itself that makes ${A}.`, 0),
            trap(s + 1, `Check by squaring: ${s + 1} × ${s + 1} = ${sq(s + 1)}, not ${A}.`, 1),
            trap(-s, "The √ symbol means the positive square root.", 2),
          ],
          [`√${A} asks for the positive number whose square is ${A}`, `${s} × ${s} = ${A}`, `√${A} = ${s}`]
        );
      }
      if (kind === 1) {
        // The edge of a cube from its volume, or ∛ of a perfect cube.
        const e = randInt(2, 12);
        const V = e ** 3;
        if (randInt(0, 1) === 0) {
          const u = pick(SIDE_UNITS);
          return numCard(
            `A cube has a volume of ${V} cubic ${u}. How long is each edge, in ${u}?`,
            `The volume of a cube is edge × edge × edge. Find the number that used three times makes ${V}.`,
            e,
            [
              V % 3 === 0 && trap(V / 3, "Dividing by 3 is not a cube root. The edge times itself three times must make the volume.", 0),
              isSquare(V) && trap(Math.sqrt(V), "That is a square root. A cube's volume uses the edge three times, so take the cube root.", 0),
              trap(e + 1, `Check: ${e + 1} × ${e + 1} × ${e + 1} = ${(e + 1) ** 3}, not ${V}.`, 1),
            ],
            [`edge × edge × edge = volume, so e³ = ${V}`, `${e} × ${e} × ${e} = ${V}`, `e = ∛${V} = ${e}`]
          );
        }
        const neg = randInt(0, 2) === 0;
        const n = neg ? -V : V;
        const ans = neg ? -e : e;
        const shown = neg ? `∛(-${V})` : `∛${V}`;
        return numCard(
          `What is ${shown}?`,
          `Find the number that, used as a factor three times, makes ${n}.`,
          ans,
          [
            neg && trap(e, `${e} × ${e} × ${e} is positive. Three negative factors make a negative product.`, 1),
            V % 3 === 0 && trap(n / 3, "A cube root is not the number divided by 3. Look for a number cubed.", 0),
            trap(neg ? -(e + 1) : e + 1, `Check: ${e + 1} × ${e + 1} × ${e + 1} = ${(e + 1) ** 3}, not ${V}.`, 1),
          ],
          [`${shown} asks for the number whose cube is ${n}`, `${ans} × ${ans} × ${ans} = ${n}`, `${shown} = ${ans}`]
        );
      }
      if (kind === 2) {
        // x² = p: two solutions, whole or irrational.
        const perfect = randInt(0, 3) !== 0;
        let p: number;
        let root: string;
        if (perfect) {
          const s = randInt(3, 15);
          p = s * s;
          root = String(s);
        } else {
          p = randInt(5, 60);
          while (isSquare(p)) p = randInt(5, 60);
          root = `√${p}`;
        }
        const both = (r: string) => `x = ${r} or x = -${r}`;
        const low = Math.floor(Math.sqrt(p));
        const steps = [
          `x² = ${p} asks for every number whose square is ${p}`,
          perfect ? `${root} × ${root} = ${p}, and (-${root}) × (-${root}) = ${p} too` : `${p} is not a perfect square, so the solutions stay as roots: (√${p})² = ${p} and (-√${p})² = ${p}`,
          `x = ${root} or x = -${root}`,
        ];
        return mcCard(
          `Solve x² = ${p}.`,
          "A positive number and its opposite have the same square, so look for two solutions.",
          both(root),
          `±${p}`,
          [
            { text: `x = ${root}`, key: `+${p}`, why: "A negative number squared is positive too, so there is a second solution.", step: 1 },
            p % 2 === 0
              ? { text: both(String(p / 2)), key: `±${sq(p / 2)}`, why: "x² means x times x, not 2 times x, so halving does not undo it.", step: 0 }
              : { text: both(String(p)), key: `±${sq(p)}`, why: `That number squared is far more than ${p}. Undo squaring with a square root.`, step: 0 },
            perfect
              ? { text: both(String(Number(root) + 1)), key: `±${sq(Number(root) + 1)}`, why: `Square it to check: ${Number(root) + 1}² is not ${p}.`, step: 1 }
              : { text: both(String(low)), key: `±${sq(low)}`, why: `${low}² = ${sq(low)}, not ${p}. A number that is not a perfect square keeps its √.`, step: 1 },
            { text: `x = -${root}`, key: `-${p}`, why: "A positive number squared also gives this, so there are two solutions.", step: 1 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 3) {
        // x³ = p: one solution, sign included.
        const e = randInt(2, 10);
        const neg = randInt(0, 2) === 0;
        const p = neg ? -(e ** 3) : e ** 3;
        const ans = neg ? -e : e;
        return numCard(
          `Solve x³ = ${p}.`,
          `Find the one number that, used as a factor three times, makes ${p}.`,
          ans,
          [
            neg ? trap(e, "A positive number cubed is positive. Three negative factors give a negative product.", 1) : trap(-e, `A negative number cubed is negative, so it cannot make ${p}.`, 1),
            p % 3 === 0 && trap(p / 3, "x³ means x · x · x, not 3 times x, so dividing by 3 does not undo it.", 0),
            trap(neg ? -(e + 1) : e + 1, `Check: ${e + 1} × ${e + 1} × ${e + 1} = ${(e + 1) ** 3}.`, 1),
          ],
          [`x³ = ${p} asks for the number whose cube is ${p}`, `${ans} × ${ans} × ${ans} = ${p}`, `a cube root has only one value, so x = ${ans}`]
        );
      }
      if (kind === 4) {
        // Between which two whole numbers is √n?
        let n = randInt(3, 170);
        while (isSquare(n)) n = randInt(3, 170);
        const a = Math.floor(Math.sqrt(n));
        const pair = (x: number) => `${x} and ${x + 1}`;
        const half = Math.floor(n / 2);
        return mcCard(
          `√${n} is between which two whole numbers?`,
          `Find the perfect squares just below and just above ${n}.`,
          pair(a),
          a,
          [
            { text: pair(a - 1), key: a - 1, why: `${a}² = ${a * a}, which is still less than ${n}, so √${n} is more than ${a}.`, step: 1 },
            { text: pair(a + 1), key: a + 1, why: `${a + 1}² = ${sq(a + 1)}, which is already more than ${n}, so √${n} is less than ${a + 1}.`, step: 1 },
            { text: pair(half), key: half, why: "A square root is not half the number. Compare the number with perfect squares.", step: 0 },
            { text: pair(a + 2), key: a + 2, why: `${a + 2}² is far more than ${n}. Use the perfect squares closest to ${n}.`, step: 0 },
          ],
          [`perfect squares near ${n}: ${a}² = ${a * a} and ${a + 1}² = ${sq(a + 1)}`, `${a * a} < ${n} < ${sq(a + 1)}`, `so ${a} < √${n} < ${a + 1}`].join(" → ")
        );
      }
      if (kind === 5) {
        // Rational or irrational: one of four numbers is the odd one out.
        const wantIrr = randInt(0, 2) !== 0;
        const right = wantIrr ? irrationalNumber() : rationalNumber();
        const others: Num[] = [];
        while (others.length < 3) {
          const x = wantIrr ? rationalNumber() : irrationalNumber();
          if (![right, ...others].some((t) => t.text === x.text)) others.push(x);
        }
        const list = [right, ...others].sort((p, q) => (p.text < q.text ? -1 : 1));
        const word = wantIrr ? "irrational" : "rational";
        const exp = [
          "rational means it can be written as a fraction of two integers: integers, fractions, decimals that stop, and decimals that repeat",
          "irrational means its decimal never stops and never repeats, like √ of a whole number that is not a perfect square, or π",
          list.map((x) => `${x.text} is ${x.rational ? "rational" : "irrational"}`).join("; "),
          `so ${right.text} is the ${word} one`,
        ];
        return mcCard(
          `Which of these numbers is ${word} (it ${wantIrr ? "cannot" : "can"} be written as a fraction of two whole numbers): ${list.map((x) => x.text).join(", ")}? (A decimal ending in ... repeats its pattern forever.)`,
          "Rational numbers can be written as a fraction of integers. A square root is rational only when the number under it is a perfect square.",
          right.text,
          right.text,
          others.map((o) => ({ text: o.text, key: o.text, why: o.why, step: 2 })),
          exp.join(" → ")
        );
      }
      // A repeating decimal as a fraction.
      const two = randInt(0, 2) !== 0;
      let rep: string;
      if (two) {
        let n = randInt(10, 98);
        while (n % 11 === 0) n = randInt(10, 98);
        rep = String(n);
      } else rep = String(randInt(1, 8));
      const r = Number(rep);
      const tens = two ? 100 : 10;
      const nines = tens - 1;
      const dec = two ? `0.${rep}${rep}${rep}...` : `0.${rep}${rep}${rep}${rep}...`;
      const answer = frac(r, nines);
      const steps = [
        `let x = ${dec}`,
        `${tens}x = ${rep}.${two ? `${rep}${rep}` : `${rep}${rep}${rep}`}..., moving the point past one full repeat`,
        `${tens}x − x = ${rep}, because the repeating tails cancel, so ${nines}x = ${rep}`,
        `x = ${rep}/${nines}${answer !== `${rep}/${nines}` ? ` = ${answer}` : ""}`,
      ];
      return mcCard(
        `The decimal ${dec} repeats ${rep} forever. Write it as a fraction in lowest terms.`,
        `Call it x. Multiply by ${tens} to shift one full repeat, then subtract x so the endless part cancels.`,
        answer,
        r / nines,
        [
          { text: frac(r, tens), key: r / tens, why: `${frac(r, tens)} is a decimal that stops. A repeating decimal ends up over 9s, not over 10s.`, step: 2 },
          { text: frac(r, tens * 10), key: r / (tens * 10), why: "That decimal stops. Subtract x from the shifted copy so the repeating tail cancels.", step: 2 },
          { text: frac(r, nines * 10 + 9), key: r / (nines * 10 + 9), why: `${rep} repeats in a block of ${rep.length} digit${two ? "s" : ""}, so shift by ${tens}, which leaves ${nines}x.`, step: 1 },
          { text: frac(1, r === 1 ? 7 : r), key: 1 / (r === 1 ? 7 : r), why: "The repeating digits go on top of the fraction, over the 9s.", step: 3 },
        ],
        steps.join(" → ")
      );
    }),

  "pa-pythagorean-theorem": (seeds) =>
    fillToCount("pa-pythagorean-theorem", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 0 || kind === 2) {
        // The hypotenuse from two legs.
        let a: number, b: number;
        if (kind === 0) {
          const t = pick(TRIPLES);
          [a, b] = randInt(0, 1) ? [t[0], t[1]] : [t[1], t[0]];
        } else [a, b] = nonTripleLegs(2, 15);
        const S = a * a + b * b;
        const c = Math.sqrt(S);
        let u: string = pick(LEN_UNITS);
        let text = `A right triangle has legs (the two sides that meet at the right angle) of ${a} ${u} and ${b} ${u}. How long is the hypotenuse (the longest side)?`;
        let rel = "a² + b² = c², with c the hypotenuse, the side across from the right angle";
        if (randInt(0, 9) < 7) {
          let which = pick(["garden", "pole", "gate"] as const);
          if (which === "pole" && Math.min(a, b) < 6) which = "garden";
          if (which === "garden") {
            u = pick(["feet", "m"]);
            text = `A rectangular garden is ${a} ${u} long and ${b} ${u} wide. How long is the path straight across it, corner to corner?`;
            rel = "the garden's length and width meet at a right angle, so they are the legs, and the path across is the hypotenuse c";
          } else if (which === "pole") {
            u = pick(["feet", "m"]);
            text = `A flagpole is ${a} ${u} tall. A wire runs from the top to a spot ${b} ${u} from the base. How long is the wire?`;
            rel = "the pole and the ground meet at a right angle, so they are the legs, and the wire is the hypotenuse c";
          } else {
            u = "feet";
            text = `A rectangular gate is ${a} ${u} wide and ${b} ${u} tall. A brace goes from one corner to the opposite corner. How long is the brace?`;
            rel = "the gate's width and height meet at a right angle, so they are the legs, and the brace is the hypotenuse c";
          }
        }
        return numCard(
          `${text}${kind === 2 ? ROUND : ""}`,
          "Square the two sides that meet at the right angle, add the squares, then take the square root of the sum.",
          c,
          [
            trap(a + b, "The legs are not added. Their squares are added, and then you take the square root.", 0),
            trap(S, `${S} is the hypotenuse squared. Take its square root.`, 2),
            trap(r1(Math.sqrt(Math.abs(b * b - a * a))), "The squares of the legs are added to make the hypotenuse squared, not subtracted.", 1),
          ],
          [rel, `${a}² + ${b}² = ${a * a} + ${b * b} = ${S}`, `c² = ${S}, so c = √${S} ${approx(c)}`]
        );
      }
      if (kind === 1 || kind === 3) {
        // A leg from the hypotenuse and the other leg.
        let c: number, a: number;
        if (kind === 1) {
          const t = pick(TRIPLES);
          c = t[2];
          a = t[randInt(0, 1)];
        } else [c, a] = nonTripleLeg(6, 20);
        const D = c * c - a * a;
        const b = Math.sqrt(D);
        let u: string = pick(LEN_UNITS);
        let text = `A right triangle has a hypotenuse (the longest side) of ${c} ${u} and one leg (a side next to the right angle) of ${a} ${u}. How long is the other leg?`;
        let rel = `a² + b² = c², and the hypotenuse c = ${c}`;
        if (randInt(0, 9) < 7) {
          const which = pick(["wire", "frame", "garden"] as const);
          if (which === "wire") {
            u = pick(["feet", "m"]);
            text = `A wire ${c} ${u} long runs from the top of a pole to the ground. The pole is ${a} ${u} tall. How far from the base of the pole does the wire reach the ground?`;
            rel = `the pole and the ground meet at a right angle, so the wire (${c} ${u}) is the hypotenuse c`;
          } else if (which === "frame") {
            u = pick(["cm", "inches"]);
            text = `A picture frame is ${a} ${u} wide. Its diagonal, from corner to corner, is ${c} ${u}. How tall is the frame?`;
            rel = `the frame's width and height are the legs, and the diagonal (${c} ${u}) is the hypotenuse c`;
          } else {
            u = pick(["feet", "m"]);
            text = `A rectangular garden is ${a} ${u} wide. The path from corner to corner is ${c} ${u} long. How long is the garden?`;
            rel = `the garden's width and length are the legs, and the path across (${c} ${u}) is the hypotenuse c`;
          }
        }
        return numCard(
          `${text}${kind === 3 ? ROUND : ""}`,
          "The side across from the right angle is the longest, so subtract: other side² = longest side² − known side².",
          b,
          [
            trap(c - a, "The lengths are not subtracted. Their squares are, and then you take the square root.", 1),
            trap(r1(Math.sqrt(c * c + a * a)), "The hypotenuse is the longest side, so the leg must be shorter. Subtract the squares.", 1),
            trap(D, `${D} is the missing leg squared. Take its square root.`, 2),
          ],
          [rel, `${a}² + b² = ${c}², so b² = ${c * c} − ${a * a} = ${D}`, `b = √${D} ${approx(b)}`]
        );
      }
      if (kind === 4) {
        // A ladder against a wall.
        const whole = randInt(0, 1) === 0;
        const t = pick(SMALL_TRIPLES.filter(([x, , z]) => x * 2 < z));
        const L = whole ? t[2] : randInt(10, 26);
        const d = whole ? t[0] : randInt(3, Math.floor(L / 3));
        const D = L * L - d * d;
        const h = Math.sqrt(D);
        return numCard(
          `A ${L}-foot ladder leans against a wall with its base ${d} feet from the wall. How high up the wall does the ladder reach?${Number.isInteger(h) ? "" : ROUND}`,
          "The wall, the ground and the ladder make a right triangle. The ladder is the hypotenuse.",
          h,
          [
            trap(L - d, "The lengths are not subtracted. Subtract their squares, then take the square root.", 2),
            trap(r1(Math.sqrt(L * L + d * d)), "The ladder is the longest side, so the height must be shorter than it. Subtract the squares.", 2),
            trap(D, `${D} is the height squared. Take its square root.`, 3),
          ],
          [`the ladder (${L} ft) is the hypotenuse; the ground distance (${d} ft) and the height h are the legs`, `${d}² + h² = ${L}²`, `h² = ${L * L} − ${d * d} = ${D}`, `h = √${D} ${approx(h)} feet`]
        );
      }
      if (kind === 5) {
        // A TV screen's diagonal.
        let w: number, h: number;
        if (randInt(0, 2) === 0) {
          const k = randInt(4, 15);
          [w, h] = [4 * k, 3 * k];
        } else {
          w = randInt(20, 64);
          h = Math.round((w * 9) / 16);
          if (isSquare(w * w + h * h)) h += 1;
        }
        const S = w * w + h * h;
        const dg = Math.sqrt(S);
        return numCard(
          `A TV screen is ${w} inches wide and ${h} inches tall. How long is the diagonal of the screen?${Number.isInteger(dg) ? "" : ROUND}`,
          "The width, the height and the diagonal make a right triangle. The diagonal is the hypotenuse.",
          dg,
          [
            trap(w + h, "The sides are not added. Square them, add the squares, then take the square root.", 1),
            trap(S, `${S} is the diagonal squared. Take its square root.`, 3),
          ],
          [`the width and height are the legs, and the diagonal d is the hypotenuse`, `${w}² + ${h}² = d²`, `${w * w} + ${h * h} = ${S}, so d² = ${S}`, `d = √${S} ${approx(dg)} inches`]
        );
      }
      if (kind === 6) {
        // A ramp's sloped surface.
        let rise: number, run: number;
        if (randInt(0, 3) === 0) [rise, run] = pick([[3, 4], [5, 12], [6, 8], [8, 15], [7, 24], [9, 12], [10, 24], [9, 40]] as const);
        else [rise, run] = [randInt(1, 5), randInt(8, 30)];
        const S = rise * rise + run * run;
        const len = Math.sqrt(S);
        return numCard(
          `A ramp rises ${rise} ${rise === 1 ? "foot" : "feet"} over a distance of ${run} feet along the ground. How long is the sloped surface of the ramp?${Number.isInteger(len) ? "" : ROUND}`,
          "The rise and the ground distance are the legs of a right triangle, and the ramp is the hypotenuse.",
          len,
          [
            trap(rise + run, "The legs are not added. Square them, add the squares, then take the square root.", 1),
            trap(S, `${S} is the ramp length squared. Take its square root.`, 3),
            trap(r1(Math.sqrt(run * run - rise * rise)), "The ramp is the hypotenuse, the longest side, so add the squares of the legs.", 1),
          ],
          [`the rise and the ground distance are the legs, and the ramp r is the hypotenuse`, `${rise}² + ${run}² = r²`, `${rise * rise} + ${run * run} = ${S}`, `r = √${S} ${approx(len)} feet`]
        );
      }
      // The exact length, written with a square root.
      if (randInt(0, 1) === 0) {
        const [a, b] = nonTripleLegs(1, 9);
        const S = a * a + b * b;
        const D = Math.abs(b * b - a * a);
        return mcCard(
          `A right triangle has legs of length ${a} and ${b}. What is the exact length of the hypotenuse (the longest side)? Leave it as a square root.`,
          "Add the squares of the legs. When the sum is not a perfect square, the exact answer stays a square root.",
          `√${S}`,
          S,
          [
            { text: String(a + b), key: sq(a + b), why: "The legs are not added. Their squares are.", step: 0 },
            { text: `√${D}`, key: D, why: "For the hypotenuse, the squares of the legs are added, not subtracted.", step: 1 },
            { text: String(S), key: S * S, why: `${S} is the hypotenuse squared. Take its square root.`, step: 2 },
            { text: `√${a + b}`, key: a + b, why: "Square each leg before adding.", step: 1 },
          ],
          [`a² + b² = c²`, `${a}² + ${b}² = ${a * a} + ${b * b} = ${S}`, `c = √${S}, which stays a root because ${S} is not a perfect square`].join(" → ")
        );
      }
      const [c, a] = nonTripleLeg(4, 11);
      const D = c * c - a * a;
      const S = c * c + a * a;
      return mcCard(
        `A right triangle has a hypotenuse (the longest side) of length ${c} and one leg (a side next to the right angle) of length ${a}. What is the exact length of the other leg? Leave it as a square root.`,
        "Subtract the square of the leg from the square of the hypotenuse, then take the square root.",
        `√${D}`,
        D,
        [
          { text: `√${S}`, key: S, why: "The hypotenuse is the longest side. Subtract the leg's square from its square.", step: 1 },
          { text: String(c - a), key: sq(c - a), why: "The lengths are not subtracted. Their squares are.", step: 1 },
          { text: String(D), key: D * D, why: `${D} is the leg squared. Take its square root.`, step: 2 },
        ],
        [`a² + b² = c², with c = ${c}`, `b² = ${c}² − ${a}² = ${c * c} − ${a * a} = ${D}`, `b = √${D}, which stays a root because ${D} is not a perfect square`].join(" → ")
      );
    }),

  "pa-pythagorean-applications": (seeds) =>
    fillToCount("pa-pythagorean-applications", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind <= 2) {
        // Distance between two points: whole, rounded, or exact.
        let dx: number, dy: number;
        if (kind === 0) {
          const t = pick(SMALL_TRIPLES.filter(([, , z]) => z <= 20));
          [dx, dy] = randInt(0, 1) ? [t[0], t[1]] : [t[1], t[0]];
        } else [dx, dy] = nonTripleLegs(1, 9);
        const x1 = randInt(-8, 8);
        const y1 = randInt(-8, 8);
        const x2 = x1 + dx * (randInt(0, 1) ? 1 : -1);
        const y2 = y1 + dy * (randInt(0, 1) ? 1 : -1);
        const S = dx * dx + dy * dy;
        const dist = Math.sqrt(S);
        const steps = [
          `draw a right triangle with a horizontal leg and a vertical leg`,
          `horizontal leg: from x = ${x1} to x = ${x2} is ${dx} unit${dx === 1 ? "" : "s"}; vertical leg: from y = ${y1} to y = ${y2} is ${dy} unit${dy === 1 ? "" : "s"}`,
          `${dx}² + ${dy}² = ${dx * dx} + ${dy * dy} = ${S}`,
          kind === 2 ? `distance = √${S}, exact because ${S} is not a perfect square` : `distance = √${S} ${approx(dist)}`,
        ];
        const P = pt(x1, y1);
        const Q = pt(x2, y2);
        const [from, to] = pick([
          ["a library", "a park"],
          ["a school", "a pool"],
          ["a cafe", "a bus stop"],
          ["a bakery", "a library"],
        ]);
        const onMap = randInt(0, 9) < 8;
        const mapText = `On a map grid where 1 unit is 1 km, ${from} is at ${P} and ${to} is at ${Q}. How far apart are they in a straight line`;
        if (kind === 2) {
          const D = Math.abs(dx * dx - dy * dy);
          return mcCard(
            onMap ? `${mapText}? Give the exact distance in km, as a square root.` : `What is the exact distance between ${P} and ${Q}?`,
            "Find how far apart the x-coordinates are and how far apart the y-coordinates are. Those are the legs of a right triangle.",
            `√${S}`,
            S,
            [
              { text: String(dx + dy), key: sq(dx + dy), why: "Adding the legs walks along the grid lines. Square each leg, add, then take the square root.", step: 2 },
              { text: String(S), key: S * S, why: `${S} is the distance squared. Take its square root.`, step: 3 },
              { text: `√${D}`, key: D, why: "The distance is the hypotenuse, so the squares of the legs are added.", step: 2 },
              { text: `√${dx + dy}`, key: dx + dy, why: "Square each leg before adding.", step: 2 },
            ],
            steps.join(" → ")
          );
        }
        return numCard(
          `${onMap ? `${mapText}, in km?` : `What is the distance between ${P} and ${Q}?`}${kind === 1 ? ROUND : ""}`,
          "Find how far apart the x-coordinates are and how far apart the y-coordinates are. Those are the legs of a right triangle.",
          dist,
          [
            trap(dx + dy, "That is the distance along the grid lines. The straight-line distance is the hypotenuse.", 2),
            trap(S, `${S} is the distance squared. Take its square root.`, 3),
          ],
          steps
        );
      }
      if (kind === 3) {
        // The converse: is a triangle with these sides a right triangle?
        const t = pick(TRIPLES.filter(([, , z]) => z <= 45));
        let [a, b, c] = t;
        if (randInt(0, 1) === 0) {
          const nudge = pick([
            [0, 0, 1],
            [0, 0, -1],
            [1, 0, 0],
            [0, 1, 0],
            [-1, 0, 0],
          ] as const);
          [a, b, c] = [a + nudge[0], b + nudge[1], c + nudge[2]].sort((p, q) => p - q);
        }
        const shown = pick([
          [a, b, c],
          [c, a, b],
          [b, c, a],
        ]);
        const lhs = a * a + b * b;
        const isRight = lhs === c * c;
        const yes = `Yes, because ${a}² + ${b}² = ${c}²`;
        const no = `No, because ${a}² + ${b}² ≠ ${c}²`;
        const steps = [
          `the longest side, ${c}, is the only side that could be the hypotenuse`,
          `${a}² + ${b}² = ${a * a} + ${b * b} = ${lhs}`,
          `${c}² = ${c * c}`,
          isRight ? `${lhs} = ${c * c}, so by the converse of the Pythagorean Theorem it is a right triangle` : `${lhs} ≠ ${c * c}, so it is not a right triangle`,
        ];
        const frame = randInt(0, 9) < 7;
        return mcCard(
          frame
            ? `A builder checks a corner of a frame. The two sides at the corner are ${a} and ${b} inches long, and the straight line between their far ends is ${c} inches. Is the corner a right angle?`
            : `A triangle has sides of ${shown[0]}, ${shown[1]} and ${shown[2]} units. Is it a right triangle?`,
          frame
            ? "Square the two sides at the corner and add. If that equals the square of the line across, the corner is a right angle (the Pythagorean Theorem works backwards)."
            : "Square the two shorter sides and add. If that equals the square of the longest side, the triangle is right.",
          isRight ? yes : no,
          isRight ? "yes" : "no",
          [
            isRight
              ? { text: no, key: "no", why: `Work out both sides: ${a}² + ${b}² and ${c}². Compare them carefully.`, step: 1 }
              : { text: yes, key: "yes", why: `Work out both sides: ${a}² + ${b}² and ${c}². Compare them carefully.`, step: 3 },
            { text: `Yes, because ${a} + ${b} > ${c}`, key: "sum", why: "Every triangle has two sides that add to more than the third. Only comparing the squares tests for a right angle.", step: 1 },
          ],
          steps.join(" → ")
        );
      }
      if (kind === 4) {
        // The diagonal of a box.
        let l: number, w: number, h: number;
        if (randInt(0, 2) !== 0) {
          const q = pick(QUADRUPLES);
          [l, w, h] = pick([
            [q[0], q[1], q[2]],
            [q[2], q[1], q[0]],
            [q[1], q[0], q[2]],
          ]);
        } else {
          do [l, w, h] = [randInt(2, 12), randInt(2, 12), randInt(2, 12)];
          while (isSquare(l * l + w * w + h * h));
        }
        const u = pick(LEN_UNITS);
        const B = l * l + w * w;
        const S = B + h * h;
        const d = Math.sqrt(S);
        return numCard(
          `A box is ${l} ${u} long, ${w} ${u} wide and ${h} ${u} tall. How long is the diagonal from one bottom corner to the opposite top corner?${Number.isInteger(d) ? "" : ROUND}`,
          "First find the diagonal across the bottom. That diagonal and the height are the legs of a second right triangle.",
          d,
          [
            trap(l + w + h, "The edges are not added. Use the Pythagorean Theorem twice: across the bottom, then up.", 0),
            trap(r1(Math.sqrt(B)), "That is only the diagonal across the bottom. The height still has to go in.", 1),
            trap(S, `${S} is the diagonal squared. Take its square root.`, 3),
          ],
          [
            `across the bottom: ${l}² + ${w}² = ${l * l} + ${w * w} = ${B}, so the bottom diagonal squared is ${B}`,
            `the bottom diagonal and the height ${h} are the legs of a right triangle whose hypotenuse is the box diagonal`,
            `${B} + ${h}² = ${B} + ${h * h} = ${S}`,
            `diagonal = √${S} ${approx(d)} ${u}`,
          ]
        );
      }
      // Walking, sailing or biking two legs at a right angle.
      let a: number, b: number;
      if (randInt(0, 1) === 0) {
        const t = pick(SMALL_TRIPLES);
        [a, b] = randInt(0, 1) ? [t[0], t[1]] : [t[1], t[0]];
      } else [a, b] = nonTripleLegs(2, 12);
      const S = a * a + b * b;
      const d = Math.sqrt(S);
      const ctx = randInt(0, 2);
      const name = pick(PROBLEM_NAMES);
      const unit = ctx === 0 ? "blocks" : ctx === 1 ? "km" : "miles";
      const prompt =
        ctx === 0
          ? `${name} walks ${a} blocks east and then ${b} blocks north. How far is ${name} from the starting point in a straight line, in blocks?`
          : ctx === 1
            ? `A boat sails ${a} km west and then ${b} km south. How far is the boat from where it started, in km?`
            : `${name} bikes ${a} miles north and then ${b} miles east. How far is ${name} from the starting point in a straight line, in miles?`;
      return numCard(
        `${prompt}${Number.isInteger(d) ? "" : ROUND}`,
        "The two parts of the trip meet at a right angle, so they are the legs of a right triangle. The straight path back is the hypotenuse.",
        d,
        [
          trap(a + b, "That is the distance traveled along the two legs. The straight-line distance is the hypotenuse.", 0),
          trap(S, `${S} is the distance squared. Take its square root.`, 2),
          trap(Math.abs(a - b), "The legs are not subtracted. Square them and add the squares.", 1),
        ],
        [`the two parts of the trip meet at a right angle: ${a} ${unit} and ${b} ${unit} are the legs`, `${a}² + ${b}² = ${a * a} + ${b * b} = ${S}`, `distance = √${S} ${approx(d)} ${unit}`]
      );
    }),
};
