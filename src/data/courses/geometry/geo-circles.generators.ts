import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, fmtNum, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** n/d of π, reduced: (3, 2) → "3π/2", (1, 4) → "π/4", (6, 1) → "6π", (0, 5) → "0". */
function piText(n: number, d: number): string {
  if (n === 0) return "0";
  const g = gcd(n, d);
  const top = n / g;
  const bottom = d / g;
  const head = top === 1 ? "π" : `${top}π`;
  return bottom === 1 ? head : `${head}/${bottom}`;
}

/** A plain fraction, reduced: (90, 360) → "1/4", (360, 360) → "1". */
function fracText(n: number, d: number): string {
  const g = gcd(n, d);
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
}

/** Half up from the exact value, the way a student rounds. */
function roundTo(v: number, dp: number): number {
  const f = 10 ** dp;
  return Math.round(v * f + 1e-9) / f;
}

/** True when the value sits on a rounding knife-edge (a 5 exactly at the next place), where float noise could flip it. */
function onEdge(v: number, dp: number): boolean {
  const scaled = v * 10 ** dp;
  return Math.abs(scaled - Math.floor(scaled) - 0.5) < 1e-6;
}

type Wrong = { value: string; why: string; step?: number };

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−\u2013]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−\u2013]/g, "-").toLowerCase();

/** The first three candidate wrong answers that are distinct, nonzero, and differ from the key. */
function wrongThree(answer: string, candidates: Wrong[]): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (!c.value || c.value === "0" || c.value === "0°") continue;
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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | null)[], steps: string[], decimalPlaces?: number): PracticeProblem {
  const p: PracticeProblem = {
    id: "",
    type: "numeric",
    prompt,
    hint,
    answer,
    traps: trapsFor(answer, traps.filter((t) => !t || t.value !== 0)),
    explanation: steps.join(" → "),
  };
  if (decimalPlaces !== undefined) p.decimalPlaces = decimalPlaces;
  return p;
}

/** Three different capital letters (never O, which names the center). */
const LETTER_SETS = [
  ["A", "B", "C"],
  ["P", "Q", "R"],
  ["D", "E", "F"],
  ["J", "K", "L"],
  ["X", "Y", "Z"],
  ["M", "N", "T"],
  ["S", "U", "V"],
] as const;

const QUAD_SETS = ["ABCD", "PQRS", "WXYZ", "EFGH", "JKLM", "STUV"] as const;

const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
  [7, 24, 25],
  [12, 16, 20],
  [20, 21, 29],
  [10, 24, 26],
  [15, 20, 25],
  [9, 40, 41],
] as const;

const UNITS = ["cm", "inches", "meters", "feet"] as const;
const SECTOR_ANGLES = [30, 36, 40, 45, 60, 72, 80, 90, 100, 120, 135, 150, 160, 200, 210, 225, 240, 270, 300] as const;
const DEGREES_FOR_PI = [15, 18, 20, 30, 36, 40, 45, 60, 72, 90, 108, 120, 135, 144, 150, 210, 225, 240, 270, 300, 315, 330, 360, 450, 540] as const;
/** Radian measures as k π / d, all with whole-degree values. */
const PI_ANGLES: [number, number][] = [
  [1, 6], [1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [5, 6], [1, 1], [7, 6], [5, 4], [4, 3], [3, 2], [5, 3], [7, 4], [11, 6], [2, 1], [1, 5], [2, 5], [3, 5], [1, 9], [5, 9], [1, 10], [3, 10], [1, 12], [5, 12], [7, 12],
];

const squareUnit = (u: string) => `square ${u}`;

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-circle-angles": (seeds) =>
    fillToCount("geo-circle-angles", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const [a, b, c] = pick(LETTER_SETS);
      if (kind === 0) {
        // Inscribed angle from its arc.
        const arc = 2 * randInt(20, 140);
        const ans = arc / 2;
        return numCard(
          `Points ${a}, ${b} and ${c} lie on a circle. Arc ${a}${c}, the arc that does not contain ${b}, measures ${arc}°. What is the measure of inscribed angle ${a}${b}${c}, in degrees?`,
          `The corner of angle ${a}${b}${c} is on the circle, so it is an inscribed angle. It is half of the arc it opens onto.`,
          ans,
          [
            trap(arc, "That is the arc itself. Only a central angle, with its corner at the center, equals its arc. An inscribed angle is half.", 1),
            trap(2 * arc, "Doubling goes the other way: the arc is twice the inscribed angle, so the angle is half the arc.", 1),
            trap(180 - ans, `That is half of the other arc, the one through ${b}. Angle ${a}${b}${c} opens onto the arc that does not contain ${b}.`, 0),
          ],
          [`inscribed angle ${a}${b}${c} opens onto arc ${a}${c}, which measures ${arc}°`, `an inscribed angle is half of its arc: ${arc}° ÷ 2`, `angle ${a}${b}${c} = ${ans}°`]
        );
      }
      if (kind === 1) {
        // Central and inscribed angles on the same arc.
        const toCentral = randInt(0, 1) === 0;
        const x = toCentral ? randInt(15, 85) : 2 * randInt(20, 85);
        const ans = toCentral ? 2 * x : x / 2;
        const deg = (n: number) => `${fmtNum(n)}°`;
        const prompt = toCentral
          ? `Points ${a}, ${b} and ${c} lie on a circle with center O. Inscribed angle ${a}${b}${c} measures ${x}°, and central angle ${a}O${c} opens onto the same arc ${a}${c}. What is the measure of angle ${a}O${c}?`
          : `Points ${a}, ${b} and ${c} lie on a circle with center O. Central angle ${a}O${c} measures ${x}°, and inscribed angle ${a}${b}${c} opens onto the same arc ${a}${c}. What is the measure of angle ${a}${b}${c}?`;
        const steps = [
          `both angles open onto arc ${a}${c}`,
          "the central angle equals the arc, and the inscribed angle is half the arc, so the central angle is twice the inscribed angle",
          toCentral ? `angle ${a}O${c} = 2 × ${x}° = ${ans}°` : `angle ${a}${b}${c} = ${x}° ÷ 2 = ${ans}°`,
        ];
        const wrong: Wrong[] = [
          { value: deg(x), why: "The two angles share an arc and are not equal: the one at the center is twice the one on the circle.", step: 1 },
          { value: deg(toCentral ? x / 2 : 2 * x), why: "That runs the rule backwards. The central angle is the bigger one, twice the inscribed angle.", step: 1 },
          { value: deg(180 - ans), why: "Supplements are not part of this rule. Compare the two angles on the same arc directly.", step: 1 },
          { value: deg(360 - ans), why: "That is the rest of the circle. The angle opens onto the arc it cuts off, not the other one.", step: 0 },
        ];
        return mcCard(
          prompt,
          "A central angle has its corner at the center and equals its arc. An inscribed angle has its corner on the circle and is half its arc.",
          deg(ans),
          wrong.filter((w) => Number.isInteger(Number(w.value.replace("°", "")))),
          steps.join(" → ")
        );
      }
      if (kind === 2) {
        // An angle inscribed on a diameter is 90°.
        const x = randInt(12, 78);
        const ans = 90 - x;
        return numCard(
          `Segment ${a}${b} is a diameter of a circle, and ${c} is another point on the circle. Angle ${c}${a}${b} measures ${x}°. What is the measure of angle ${a}${b}${c}, in degrees?`,
          `Angle ${a}${c}${b} is inscribed on a diameter, so it is a right angle. Then use the angle sum of triangle ${a}${b}${c}.`,
          ans,
          [
            trap(180 - x, `The angle at ${c} is a right angle, so take 90° away as well as the angle at ${a}.`, 2),
            trap(x, `The triangle is not isosceles. Use the right angle at ${c} and the angle sum of 180°.`, 1),
            trap(180 - 2 * x, `That treats the triangle as isosceles. The angle at ${c} is 90° because ${a}${b} is a diameter.`, 1),
            trap(90 + x, "The angles add to 180°, so subtract the known angles from 180°.", 2),
          ],
          [
            `${a}${b} is a diameter, so angle ${a}${c}${b} opens onto a half circle, an arc of 180°`,
            `half of 180° is 90°, so angle ${a}${c}${b} = 90°`,
            `the angles of triangle ${a}${b}${c} add to 180°: 180° − 90° − ${x}°`,
            `angle ${a}${b}${c} = ${ans}°`,
          ]
        );
      }
      if (kind === 3) {
        // A tangent meets the radius at 90°: Pythagoras.
        const [p, q, h] = pick(TRIPLES);
        const flip = randInt(0, 1) === 0;
        const r = flip ? q : p;
        const d = flip ? p : q;
        const u = pick(UNITS);
        if (randInt(0, 1) === 0) {
          return numCard(
            `Line t is tangent to a circle with center O at point P. Point Q is on line t, ${d} ${u} from P. The radius of the circle is ${r} ${u}. How far is Q from the center O, in ${u}?`,
            "The radius OP meets the tangent at a right angle, so O, P and Q make a right triangle. Use the Pythagorean theorem.",
            h,
            [
              trap(r + d, "Lengths in a right triangle do not add. Square the legs, add, then take the square root.", 2),
              trap(r * r + d * d, "That is OQ squared. Take the square root to get OQ.", 3),
              trap(Math.abs(d - r), "OQ is the hypotenuse, across from the right angle at P. It is the longest side.", 1),
            ],
            [
              "a tangent line meets the radius at the point of tangency at a right angle, so angle OPQ = 90°",
              `triangle OPQ is a right triangle with legs OP = ${r} and PQ = ${d}, and OQ is the hypotenuse`,
              `OQ² = ${r}² + ${d}² = ${r * r} + ${d * d} = ${h * h}`,
              `OQ = √${h * h} = ${h} ${u}`,
            ]
          );
        }
        return numCard(
          `Line t is tangent to a circle with center O at point P. Point Q is on line t, and Q is ${h} ${u} from the center O. The radius of the circle is ${r} ${u}. How long is segment PQ, in ${u}?`,
          "The radius OP meets the tangent at a right angle. OQ is the hypotenuse, so subtract squares to find the leg PQ.",
          d,
          [
            trap(h - r, "Subtract the squares, not the lengths: PQ² = OQ² − OP².", 2),
            trap(d * d, "That is PQ squared. Take the square root to get PQ.", 3),
            trap(roundTo(Math.sqrt(h * h + r * r), 1), "OQ is already the hypotenuse, across from the right angle at P. To find a leg, subtract the squares.", 1),
          ],
          [
            "a tangent line meets the radius at the point of tangency at a right angle, so angle OPQ = 90°",
            `OQ = ${h} is the hypotenuse, OP = ${r} is a leg, and PQ is the other leg`,
            `PQ² = ${h}² − ${r}² = ${h * h} − ${r * r} = ${d * d}`,
            `PQ = √${d * d} = ${d} ${u}`,
          ]
        );
      }
      if (kind === 4) {
        // Opposite angles of an inscribed quadrilateral.
        const L = pick(QUAD_SETS).split("");
        let x = randInt(55, 125);
        let y = randInt(55, 125);
        while (y === x || y === 180 - x || x === 90 || y === 90) {
          x = randInt(55, 125);
          y = randInt(55, 125);
        }
        const askThird = randInt(0, 1) === 0;
        const asked = askThird ? L[2] : L[3];
        const given = askThird ? L[0] : L[1];
        const givenVal = askThird ? x : y;
        const otherVal = askThird ? y : x;
        const ans = 180 - givenVal;
        return mcCard(
          `Quadrilateral ${L.join("")} is inscribed in a circle. Angle ${L[0]} measures ${x}° and angle ${L[1]} measures ${y}°. What is the measure of angle ${asked}?`,
          `Find the angle across from ${asked}. In a quadrilateral inscribed in a circle, opposite angles add to 180°.`,
          `${ans}°`,
          [
            { value: `${givenVal}°`, why: "Opposite angles of an inscribed quadrilateral are supplementary, not equal.", step: 1 },
            { value: `${180 - otherVal}°`, why: `Angle ${asked} is across from angle ${given}. The angle next to it is not its partner.`, step: 0 },
            { value: `${360 - x - y}°`, why: `That is angles ${L[2]} and ${L[3]} together. Pair angle ${asked} with the angle opposite it.`, step: 2 },
            { value: `${otherVal}°`, why: `Angle ${asked} pairs with the angle opposite it, angle ${given}, and the two add to 180°.`, step: 0 },
          ],
          [`angle ${asked} is opposite angle ${given} in quadrilateral ${L.join("")}`, "opposite angles of a quadrilateral inscribed in a circle add to 180°", `angle ${asked} = 180° − ${givenVal}° = ${ans}°`].join(" → ")
        );
      }
      // Kind 5: the angle between a radius and a tangent, or an arc from its inscribed angle.
      if (randInt(0, 1) === 0) {
        const x = randInt(14, 76);
        const ans = 90 - x;
        return numCard(
          `Line t is tangent to a circle with center O at point P, and Q is a point on line t. Angle POQ measures ${x}°. What is the measure of angle PQO, in degrees?`,
          "A tangent is perpendicular to the radius at the point where it touches the circle. That gives a 90° angle at P.",
          ans,
          [
            trap(180 - x, "The angle at P is a right angle, so subtract 90° as well.", 1),
            trap(x, "The two acute angles of a right triangle add to 90°; they are only equal when each is 45°.", 1),
            trap(90 + x, "Subtract the known angles from 180°.", 1),
          ],
          ["the radius OP meets the tangent line at P at a right angle, so angle OPQ = 90°", `the angles of triangle OPQ add to 180°: 180° − 90° − ${x}°`, `angle PQO = ${ans}°`]
        );
      }
      const x = randInt(16, 88);
      const ans = 2 * x;
      return numCard(
        `Points ${a}, ${b} and ${c} lie on a circle. Inscribed angle ${a}${b}${c} measures ${x}°. What is the measure of arc ${a}${c}, the arc that does not contain ${b}, in degrees?`,
        "An inscribed angle is half of the arc it opens onto. Work backwards to the arc.",
        ans,
        [
          trap(x, "Only a central angle equals its arc. The arc is twice an inscribed angle.", 1),
          x % 2 === 0 ? trap(x / 2, "That halves the angle. The angle is already half of the arc, so double it.", 1) : null,
          trap(360 - ans, `That is the other arc, the one through ${b}.`, 0),
          trap(180 - x, "Supplements are not part of this rule. Double the inscribed angle to get its arc.", 1),
        ],
        [`inscribed angle ${a}${b}${c} opens onto arc ${a}${c}`, "an inscribed angle is half of its arc, so the arc is twice the angle", `arc ${a}${c} = 2 × ${x}° = ${ans}°`]
      );
    }),

  "geo-arcs-sectors": (seeds) =>
    fillToCount("geo-arcs-sectors", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      const u = pick(UNITS);
      if (kind === 0) {
        // Arc length with 3.14.
        let r = randInt(3, 20);
        let t: number = pick(SECTOR_ANGLES);
        while (onEdge((t / 360) * 2 * 3.14 * r, 1)) {
          r = randInt(3, 20);
          t = pick(SECTOR_ANGLES);
        }
        const C = 2 * 3.14 * r;
        const exact = (t / 360) * C;
        const ans = roundTo(exact, 1);
        return numCard(
          `A circle has a radius of ${r} ${u}. Find the length of the arc cut off by a central angle of ${t}°. Use 3.14 for π and round to the nearest tenth.`,
          `The arc is ${t}/360 of the whole circle. Find the circumference 2πr, then take that fraction of it.`,
          ans,
          [
            trap(roundTo((t / 360) * 3.14 * r * r, 1), "That uses πr², the area. An arc is part of the circumference, 2πr.", 1),
            trap(roundTo((t / 360) * 3.14 * r, 1), "The circumference is 2πr. The 2 is missing.", 1),
            trap(roundTo(C, 1), `That is the whole circumference. The arc is only ${fracText(t, 360)} of it.`, 0),
            trap(roundTo((t / 180) * 3.14 * r * 2, 1), "A full turn is 360°, so the fraction is the angle over 360.", 0),
          ],
          [`the arc is ${t}/360 = ${fracText(t, 360)} of the circle`, `whole circumference: 2 × 3.14 × ${r} = ${fmtNum(C)}`, `arc = ${t}/360 × ${fmtNum(C)} = ${fmtNum(exact)}`, `rounded to the nearest tenth: ${ans.toFixed(1)} ${u}`],
          1
        );
      }
      if (kind === 1) {
        // Arc length in terms of π.
        const r = randInt(2, 18);
        const t: number = pick(SECTOR_ANGLES);
        const ans = piText(t * r, 180);
        return mcCard(
          `A circle has a radius of ${r} ${u}. What is the length of the arc cut off by a central angle of ${t}°? Leave your answer in terms of π.`,
          `The circumference is 2πr = ${2 * r}π. The arc is ${t}/360 of it.`,
          ans,
          [
            { value: piText(t * r * r, 360), why: "That uses πr², the area. An arc is part of the circumference, 2πr.", step: 1 },
            { value: piText(t * r, 360), why: "The circumference is 2πr. The 2 is missing.", step: 1 },
            { value: piText(2 * r, 1), why: `That is the whole circumference. The arc is only ${fracText(t, 360)} of it.`, step: 2 },
            { value: piText(t * r, 90), why: "Use the radius in 2πr, not the diameter: the circumference is 2πr or πd.", step: 1 },
            { value: piText(t * 2 * r, 1), why: "The angle belongs in a fraction, the angle over 360. Divide by 360.", step: 0 },
          ],
          [`the arc is ${t}/360 = ${fracText(t, 360)} of the circle`, `circumference = 2π × ${r} = ${2 * r}π`, `arc = ${fracText(t, 360)} × ${2 * r}π = ${ans}`].join(" → ")
        );
      }
      if (kind === 2) {
        // Sector area with 3.14, in a few settings.
        const setting = randInt(0, 2);
        const radius = () => (setting === 1 ? randInt(5, 30) : setting === 2 ? randInt(5, 9) : randInt(3, 16));
        const angle = (): number => (setting === 2 ? pick([30, 36, 40, 45, 60, 72]) : pick(SECTOR_ANGLES));
        let r = radius();
        let t = angle();
        while (onEdge((t / 360) * 3.14 * r * r, 1)) {
          r = radius();
          t = angle();
        }
        const A = 3.14 * r * r;
        const exact = (t / 360) * A;
        const ans = roundTo(exact, 1);
        const unit = setting === 1 ? "feet" : setting === 2 ? "inches" : u;
        const prompt =
          setting === 1
            ? `A lawn sprinkler sprays water ${r} ft out and turns through an angle of ${t}°. What area of lawn does it water, in square feet? Use 3.14 for π and round to the nearest tenth.`
            : setting === 2
              ? `A round pizza has a radius of ${r} inches. ${pick(PROBLEM_NAMES)} cuts a slice with a ${t}° angle at the center. What is the area of the slice, in square inches? Use 3.14 for π and round to the nearest tenth.`
              : `A circle has a radius of ${r} ${u}. Find the area of a sector with a central angle of ${t}°. Use 3.14 for π and round to the nearest tenth.`;
        return numCard(
          prompt,
          `The sector is ${t}/360 of the whole circle. Find the area πr², then take that fraction of it.`,
          ans,
          [
            trap(roundTo((t / 360) * 2 * 3.14 * r, 1), "That uses 2πr, the circumference. Area uses πr².", 1),
            trap(roundTo(A, 1), `That is the area of the whole circle. The sector is only ${fracText(t, 360)} of it.`, 0),
            trap(roundTo((t / 360) * 3.14 * 4 * r * r, 1), "Square the radius, not the diameter.", 1),
            trap(roundTo((t / 180) * A, 1), "A full turn is 360°, so the fraction is the angle over 360.", 0),
          ],
          [`the sector is ${t}/360 = ${fracText(t, 360)} of the circle`, `whole area: 3.14 × ${r}² = ${fmtNum(A)}`, `sector = ${t}/360 × ${fmtNum(A)} = ${fmtNum(exact)}`, `rounded to the nearest tenth: ${ans.toFixed(1)} ${squareUnit(unit)}`],
          1
        );
      }
      if (kind === 3) {
        // Sector area in terms of π.
        const r = randInt(2, 15);
        const t: number = pick(SECTOR_ANGLES);
        const ans = piText(t * r * r, 360);
        return mcCard(
          `A circle has a radius of ${r} ${u}. What is the area of a sector with a central angle of ${t}°? Leave your answer in terms of π.`,
          `The whole circle has area πr² = ${r * r}π. The sector is ${t}/360 of it.`,
          ans,
          [
            { value: piText(t * r, 180), why: "That is the arc length, from 2πr. Area uses πr².", step: 1 },
            { value: piText(r * r, 1), why: `That is the area of the whole circle. The sector is only ${fracText(t, 360)} of it.`, step: 2 },
            { value: piText(t * r * r, 180), why: "A full turn is 360°, so the fraction is the angle over 360.", step: 0 },
            { value: piText(t * 4 * r * r, 360), why: "Square the radius, not the diameter.", step: 1 },
            { value: piText(t * r, 360), why: "Area needs the radius squared, πr².", step: 1 },
          ],
          [`the sector is ${t}/360 = ${fracText(t, 360)} of the circle`, `whole area = π × ${r}² = ${r * r}π`, `sector = ${fracText(t, 360)} × ${r * r}π = ${ans}`].join(" → ")
        );
      }
      if (kind === 4) {
        // The angle back from an arc length or a sector area in π.
        const r = randInt(2, 15);
        const t: number = pick(SECTOR_ANGLES);
        if (randInt(0, 1) === 0) {
          const arc = piText(t * r, 180);
          return numCard(
            `An arc of a circle with a radius of ${r} ${u} has a length of ${arc} ${u}. What is the measure of its central angle, in degrees?`,
            `Compare the arc to the whole circumference, 2πr = ${2 * r}π. That fraction of 360° is the angle.`,
            t,
            [
              trap(t / 2, "A full circle is 360°, not 180°. Multiply the fraction by 360.", 2),
              trap(roundTo((t * 2) / r, 1), "Divide by the circumference 2πr, not the area πr².", 0),
              trap(2 * t, "The whole circumference is 2πr, so the fraction is the arc divided by 2πr, with the 2 included.", 1),
            ],
            [`whole circumference: 2π × ${r} = ${2 * r}π`, `fraction of the circle: ${arc} ÷ ${2 * r}π = ${fracText(t, 360)}`, `angle = ${fracText(t, 360)} × 360° = ${t}°`]
          );
        }
        const area = piText(t * r * r, 360);
        return numCard(
          `A sector of a circle with a radius of ${r} ${u} has an area of ${area} ${squareUnit(u)}. What is the measure of its central angle, in degrees?`,
          `Compare the sector to the whole area, πr² = ${r * r}π. That fraction of 360° is the angle.`,
          t,
          [
            trap(t / 2, "A full circle is 360°, not 180°. Multiply the fraction by 360.", 2),
            trap(roundTo((t * r) / 2, 1), "Divide by the whole area πr², not the circumference 2πr.", 0),
            trap(roundTo(t / 360, 3), "That is the fraction of the circle. Multiply it by 360° to get the angle.", 2),
          ],
          [`whole area: π × ${r}² = ${r * r}π`, `fraction of the circle: ${area} ÷ ${r * r}π = ${fracText(t, 360)}`, `angle = ${fracText(t, 360)} × 360° = ${t}°`]
        );
      }
      if (kind === 5) {
        // The radius back from an arc length.
        const r = randInt(2, 20);
        const t: number = pick(SECTOR_ANGLES);
        const arc = piText(t * r, 180);
        return numCard(
          `A sector with a central angle of ${t}° has an arc length of ${arc} ${u}. What is the radius of the circle, in ${u}?`,
          `The arc is ${t}/360 of the circumference. Find the whole circumference, then use C = 2πr.`,
          r,
          [
            trap(2 * r, "That is the diameter. The circumference is 2πr, so divide by 2 as well.", 2),
            trap(roundTo((t * r) / 180, 1), "That is the arc length without π. Find the whole circumference first, then divide by 2π.", 0),
            trap(r * r, "C = 2πr has no square. Divide the circumference by 2π.", 2),
          ],
          [`the arc is ${t}/360 = ${fracText(t, 360)} of the circumference`, `whole circumference = ${arc} ÷ ${fracText(t, 360)} = ${2 * r}π`, `2πr = ${2 * r}π, so r = ${r} ${u}`]
        );
      }
      // Kind 6: the tip of a clock's minute hand.
      const MINUTES = [5, 10, 12, 15, 20, 25, 35, 40, 45, 50] as const;
      let r = randInt(4, 15);
      let m: number = pick(MINUTES);
      while (onEdge((m / 60) * 2 * 3.14 * r, 1)) {
        r = randInt(4, 15);
        m = pick(MINUTES);
      }
      const C = 2 * 3.14 * r;
      const exact = (m / 60) * C;
      const ans = roundTo(exact, 1);
      return numCard(
        `The minute hand of a clock is ${r} cm long. How far does its tip travel in ${m} minutes? Use 3.14 for π and round to the nearest tenth.`,
        `In 60 minutes the tip goes once around a circle of radius ${r} cm. In ${m} minutes it goes ${m}/60 of the way.`,
        ans,
        [
          trap(roundTo((m / 360) * C, 1), `The hand turns 6° per minute, so ${m} minutes is ${m}/60 of the circle, not ${m}/360.`, 0),
          trap(roundTo((m / 60) * 3.14 * r * r, 1), "Distance along the circle comes from the circumference 2πr, not the area πr².", 1),
          trap(roundTo((m / 60) * 3.14 * r, 1), "The circumference is 2πr. The 2 is missing.", 1),
        ],
        [`60 minutes is a full turn, so ${m} minutes is ${fracText(m, 60)} of the circle`, `full circle: 2 × 3.14 × ${r} = ${fmtNum(C)} cm`, `distance = ${m}/60 × ${fmtNum(C)} = ${fmtNum(exact)}`, `rounded to the nearest tenth: ${ans.toFixed(1)} cm`],
        1
      );
    }),

  "geo-radians": (seeds) =>
    fillToCount("geo-radians", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      const u = pick(UNITS);
      if (kind === 0) {
        // Degrees to an exact multiple of π.
        const d: number = pick(DEGREES_FOR_PI);
        const ans = piText(d, 180);
        return mcCard(
          `Convert ${d}° to radians. Leave your answer in terms of π.`,
          `180° is π radians, so multiply by π/180 and reduce: ${d}π/180.`,
          ans,
          [
            { value: piText(d, 360), why: "A half turn, 180°, is π radians. The full turn 360° is 2π.", step: 0 },
            { value: piText(180, d), why: "That fraction is upside down. Degrees times π/180 puts the degrees on top.", step: 1 },
            { value: piText(2 * d, 180), why: "π radians is 180°, so divide by 180 once, without doubling.", step: 0 },
            { value: piText(d, 90), why: "π radians is 180°, not 90°.", step: 0 },
          ],
          ["180° = π radians, so multiply the degrees by π/180", `${d} × π/180 = ${d}π/180`, `reduce the fraction: ${ans}`].join(" → ")
        );
      }
      if (kind === 1) {
        // An exact multiple of π to degrees.
        const [k, d] = pick(PI_ANGLES);
        const text = piText(k, d);
        const ans = (180 * k) / d;
        return numCard(
          `Convert ${text} radians to degrees.`,
          "π radians is 180°, so replace π with 180° and work out the fraction.",
          ans,
          [
            trap(2 * ans, "π radians is a half turn, 180°, not 360°.", 0),
            trap(roundTo(k / d, 2), "That drops the π. Each π is 180°.", 0),
            trap(roundTo((180 * d) / k, 1), "That fraction is upside down. Multiply 180° by the number in front of π.", 1),
          ],
          ["π radians = 180°, so replace π with 180°", `${text} = ${k === 1 ? "" : `${k} × `}180°${d === 1 ? "" : ` ÷ ${d}`}`, `= ${ans}°`]
        );
      }
      if (kind === 2) {
        // Radian measure as arc length over radius.
        const THETAS = [0.5, 1.5, 2, 2.5, 3, 4, 1.25, 0.75, 1, 5] as const;
        let r = randInt(2, 12);
        let t: number = pick(THETAS);
        while (!Number.isInteger(r * t)) {
          r = randInt(2, 12);
          t = pick(THETAS);
        }
        const s = r * t;
        return numCard(
          `An arc of a circle with a radius of ${r} ${u} has a length of ${s} ${u}. What is the radian measure of its central angle?${Number.isInteger(t) ? "" : " Write it as a decimal."}`,
          "A radian measure says how many radii long the arc is: divide the arc length by the radius.",
          t,
          [
            trap(roundTo(r / s, 2), "The arc goes on top: θ = arc length ÷ radius.", 1),
            trap(roundTo(s / (2 * r), 2), "Divide by the radius, not the diameter.", 0),
            trap(roundTo((s / r) * (180 / Math.PI), 1), "That changes the answer to degrees. Arc length over radius is already in radians.", 2),
          ],
          ["a radian measure compares the arc to the radius: θ = arc length ÷ radius", `θ = ${s} ÷ ${r}`, `θ = ${fmtNum(t)} radians`]
        );
      }
      if (kind === 3) {
        // Arc length s = rθ with θ in radians, or the radius back.
        const t: number = pick([0.4, 0.6, 0.8, 1.2, 1.5, 1.6, 2, 2.4, 2.5, 3, 3.5]);
        const r = randInt(2, 14);
        const s = roundTo(r * t, 1);
        if (randInt(0, 1) === 0) {
          return numCard(
            `A central angle of ${t} radians sits in a circle with a radius of ${r} ${u}. How long is the arc it cuts off, in ${u}?${Number.isInteger(s) ? "" : " Write it as a decimal."}`,
            "With the angle in radians, arc length is radius times angle: s = rθ.",
            s,
            [
              trap(roundTo(t * r * Math.PI, 1), "The angle is already in radians, so no π goes in: s = rθ.", 0),
              trap(roundTo(r / t, 2), "Multiply the radius by the angle; do not divide.", 1),
              trap(roundTo(2 * r * t, 1), "s = rθ uses the radius, not the diameter.", 1),
            ],
            ["with θ in radians, arc length s = rθ", `s = ${r} × ${t}`, `s = ${fmtNum(s)} ${u}`]
          );
        }
        return numCard(
          `A central angle of ${t} radians cuts off an arc ${fmtNum(s)} ${u} long. What is the radius of the circle, in ${u}?`,
          "Start from s = rθ and divide the arc length by the angle.",
          r,
          [
            trap(roundTo(s * t, 2), "s = rθ, so r = s ÷ θ. Divide, do not multiply.", 1),
            trap(roundTo(t / s, 2), "The arc length goes on top: r = s ÷ θ.", 1),
            trap(roundTo(s / t / 2, 2), "s = rθ gives the radius directly; there is no extra half.", 2),
          ],
          ["with θ in radians, s = rθ, so r = s ÷ θ", `r = ${fmtNum(s)} ÷ ${t}`, `r = ${r} ${u}`]
        );
      }
      if (kind === 4) {
        // Arc length with θ a multiple of π.
        const [k, d] = pick(PI_ANGLES);
        const r = randInt(2, 15);
        const theta = piText(k, d);
        const ans = piText(r * k, d);
        return mcCard(
          `A circle has a radius of ${r} ${u}. How long is the arc cut off by a central angle of ${theta} radians? Leave your answer in terms of π.`,
          `With the angle in radians, arc length is s = rθ = ${r} × ${theta}.`,
          ans,
          [
            { value: piText(k, d * r), why: "Multiply the radius by the angle; do not divide.", step: 1 },
            { value: piText(r * r * k, 2 * d), why: "That is the sector area, (1/2)r²θ. Arc length is rθ.", step: 0 },
            { value: piText(2 * r * k, d), why: "s = rθ uses the radius, not the diameter.", step: 1 },
            { value: piText(r * k, 2 * d), why: "There is no half in arc length: s = rθ.", step: 0 },
          ],
          ["with θ in radians, arc length s = rθ", `s = ${r} × ${theta}`, `s = ${ans} ${u}`].join(" → ")
        );
      }
      if (kind === 5) {
        // Sector area (1/2)r²θ with θ in radians.
        const r = 2 * randInt(1, 7);
        const t: number = pick([0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 2, 2.4, 3]);
        const half = (r * r) / 2;
        const ans = roundTo(half * t, 1);
        return numCard(
          `A sector of a circle with a radius of ${r} ${u} has a central angle of ${t} radians. What is its area, in ${squareUnit(u)}?${Number.isInteger(ans) ? "" : " Write it as a decimal."}`,
          "With the angle in radians, the sector area is (1/2)r²θ.",
          ans,
          [
            trap(roundTo(r * r * t, 1), "The formula has a half: area = (1/2)r²θ.", 1),
            trap(roundTo(r * t, 1), "That is the arc length rθ. Area uses r².", 0),
            trap(roundTo(0.5 * r * t, 1), "Square the radius: area = (1/2)r²θ.", 1),
          ],
          ["with θ in radians, sector area = (1/2)r²θ", `(1/2) × ${r}² = ${half}`, `area = ${half} × ${t} = ${fmtNum(ans)} ${squareUnit(u)}`]
        );
      }
      // Kind 6: decimal conversions with 3.14.
      if (randInt(0, 1) === 0) {
        let d = randInt(10, 340);
        while (d % 15 === 0 || onEdge((d * 3.14) / 180, 2)) d = randInt(10, 340);
        const exact = (d * 3.14) / 180;
        const ans = roundTo(exact, 2);
        return numCard(
          `Convert ${d}° to radians. Use 3.14 for π and round to the nearest hundredth.`,
          "Multiply the degrees by π/180, using 3.14 for π.",
          ans,
          [
            trap(roundTo((d * 180) / 3.14, 2), "That multiplies by 180/π, which turns radians into degrees. Degrees to radians is × π/180.", 0),
            trap(roundTo(d / 180, 2), "The π is part of the factor π/180.", 1),
            trap(roundTo((d * 3.14) / 360, 2), "π radians is 180°, not 360°.", 0),
          ],
          ["degrees to radians: multiply by π/180", `${d} × 3.14 ÷ 180 = ${fmtNum(exact)}`, `rounded to the nearest hundredth: ${ans.toFixed(2)} radians`],
          2
        );
      }
      const TURNS = [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3, 4, 5] as const;
      let t: number = pick(TURNS);
      while (onEdge((t * 180) / 3.14, 1)) t = pick(TURNS);
      const exact = (t * 180) / 3.14;
      const ans = roundTo(exact, 1);
      return numCard(
        `Convert ${t} radians to degrees. Use 3.14 for π and round to the nearest tenth.`,
        "Multiply the radians by 180/π, using 3.14 for π.",
        ans,
        [
          trap(roundTo((t * 3.14) / 180, 2), "That multiplies by π/180, which turns degrees into radians. Radians to degrees is × 180/π.", 0),
          trap(roundTo(t * 180, 1), "This angle has no π in it, so after multiplying by 180, divide by π.", 1),
          trap(roundTo((t * 360) / 3.14, 1), "π radians is 180°, not 360°.", 0),
        ],
        ["radians to degrees: multiply by 180/π", `${t} × 180 ÷ 3.14 = ${fmtNum(exact)}`, `rounded to the nearest tenth: ${ans.toFixed(1)}°`],
        1
      );
    }),
};
