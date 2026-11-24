import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, coef, fillToCount, lin, mcChoices, plusTerm, randInt, trapsFor } from "@/lib/problem-utils";

/* ── Shared helpers ─────────────────────────────────────────────────────── */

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

/** The list turned to start at a random place, so the same wrong answers are not always picked. */
function rotated<T>(items: T[]): T[] {
  if (!items.length) return items;
  const s = randInt(0, items.length - 1);
  return [...items.slice(s), ...items.slice(0, s)];
}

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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | null)[], steps: string[]): PracticeProblem {
  // Only whole-number slips: a student types whole degrees and lengths here.
  const kept = traps.filter((t): t is Trap => !!t && typeof t.value === "number" && Number.isInteger(t.value));
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, kept), explanation: steps.join(" → ") };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/* ── Rigid motions ──────────────────────────────────────────────────────── */

type P2 = [number, number];
const pt = ([x, y]: P2) => `(${x}, ${y})`;
const vec = (a: number, b: number) => `⟨${a}, ${b}⟩`;
/** One coordinate of a rule: "x", "-x", "y" or "-y". */
type Part = "x" | "-x" | "y" | "-y";

interface Move {
  key: string;
  /** In a sentence: "Point A is ___." */
  verb: string;
  /** As a choice: "a reflection over the x-axis". */
  name: string;
  /** The image of (x, y), as two parts. */
  parts: [Part, Part];
}

const D4: Move[] = [
  { key: "rx", verb: "reflected over the x-axis", name: "a reflection over the x-axis", parts: ["x", "-y"] },
  { key: "ry", verb: "reflected over the y-axis", name: "a reflection over the y-axis", parts: ["-x", "y"] },
  { key: "ryx", verb: "reflected over the line y = x", name: "a reflection over the line y = x", parts: ["y", "x"] },
  { key: "rynx", verb: "reflected over the line y = −x", name: "a reflection over the line y = -x", parts: ["-y", "-x"] },
  { key: "r90", verb: "rotated 90° counterclockwise about the origin", name: "a rotation of 90° counterclockwise about the origin", parts: ["-y", "x"] },
  { key: "r180", verb: "rotated 180° about the origin", name: "a rotation of 180° about the origin", parts: ["-x", "-y"] },
  { key: "r270", verb: "rotated 90° clockwise about the origin", name: "a rotation of 90° clockwise about the origin", parts: ["y", "-x"] },
];
const REFLECTIONS = D4.slice(0, 4);
const ROTATIONS = D4.slice(4);
const byKey = (k: string) => D4.find((m) => m.key === k)!;

function partOf(part: Part, [x, y]: P2): number {
  const v = part.endsWith("x") ? x : y;
  return part.startsWith("-") ? -v : v;
}
const apply = (m: Move, p: P2): P2 => [partOf(m.parts[0], p), partOf(m.parts[1], p)];
const ruleOf = (m: Move) => `(${m.parts[0]}, ${m.parts[1]})`;
const ruleText = (m: Move) => `(x, y) → ${ruleOf(m)}`;
const partName = (part: Part) => (part.startsWith("-") ? `the opposite of ${part[1]}` : part);
const partWords = (part: Part, p: P2) => (part.startsWith("-") ? `the opposite of ${part[1]}, ${partOf(part, p)}` : `${part} = ${partOf(part, p)}`);

/** The move as a sentence, sometimes said the other way round: 90° clockwise is 270° counterclockwise. */
function verbOf(m: Move): string {
  if (m.key === "r270" && randInt(0, 2) === 0) return "rotated 270° counterclockwise about the origin";
  return m.verb;
}

/** The move's name for a worked line, saying so when the card called it 270° counterclockwise. */
const nameFor = (m: Move, verb: string) => (verb.includes("270°") ? "a rotation of 270° counterclockwise about the origin (the same as 90° clockwise)" : m.name);

/** A point whose images under the square's moves are all different: both coordinates nonzero, different sizes. */
function freePoint(max = 9): P2 {
  for (;;) {
    const x = nz(max);
    const y = nz(max);
    if (Math.abs(x) !== Math.abs(y)) return [x, y];
  }
}

const LABELS = ["A", "B", "C", "D", "K", "M", "P", "Q", "R", "S", "T"] as const;

/** Any move of the plane used here: one of the square's moves, or a translation. */
type AnyMove = { verb: string; f: (p: P2) => P2 };
const asAny = (m: Move): AnyMove => ({ verb: verbOf(m), f: (p) => apply(m, p) });
const translation = (a: number, b: number): AnyMove => ({ verb: `translated by ${vec(a, b)}`, f: ([x, y]) => [x + a, y + b] });

/** The square's move that does the same as m1 then m2, or null when the two undo each other. */
function composeD4(m1: Move, m2: Move): Move | null {
  const tests: P2[] = [[2, 5], [-3, 1]];
  const after = tests.map((t) => apply(m2, apply(m1, t)));
  if (after.every((r, j) => pt(r) === pt(tests[j]))) return null;
  return D4.find((m) => tests.every((t, j) => pt(apply(m, t)) === pt(after[j]))) ?? null;
}

const TRIPLES: [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
  [12, 16, 20],
];

/** Plain words for the terms (image, origin, vector) and a real frame for some slides. */
function gloss(prompt: string): string {
  let t = prompt
    .replace(/about the origin/g, "about the origin (0, 0)")
    .replace(", and then its image is ", ", and then the new point (its image) is ")
    .replace(/^Point ([A-Z])(\(.+?\)) slides (.+)\. Where is its image \1′\?$/, (_m, L, c, rest) =>
      randInt(0, 2) === 0 ? `A game piece on a coordinate grid is at point ${L}${c}. It slides ${rest}. Where does it land? That spot is ${L}′ (its image).` : `Point ${L}${c} slides ${rest}. Where does it land? That spot is ${L}′ (its image).`
    )
    .replace(/ Where is its image ([A-Z])′\?$/, " Where does it land? That spot is $1′ (its image).")
    .replace(/ What are the coordinates of its image ([A-Z])′\?$/, " Where does it land? Give the coordinates of that spot, $1′ (its image).")
    .replace(/^Which rule describes (.+)\?$/, "Which rule tells where every point (x, y) lands after $1?");
  t = t.replace(/(translated by (?:the vector )?)(⟨-?\d+, -?\d+⟩)/, (_m, a, v) => {
    const [dx, dy] = v.slice(1, -1).split(", ");
    return `${a}${v} (x changes by ${dx}, y changes by ${dy})`;
  });
  return t;
}

function rigidMotions(i: number): PracticeProblem {
  const pr = rigidMotionsRaw(i);
  return { ...pr, prompt: gloss(pr.prompt) };
}

function rigidMotionsRaw(i: number): PracticeProblem {
  const kind = i % 8;
  const L = pick(LABELS);
  if (kind === 0) {
    // Translate a point by a vector, or by "units right and down".
    const [x, y] = [randInt(-9, 9), randInt(-9, 9)];
    const [a, b] = [nz(8), nz(8)];
    const ans = pt([x + a, y + b]);
    const words = randInt(0, 1) === 0;
    const prompt = words
      ? `Point ${L}(${x}, ${y}) slides ${Math.abs(a)} unit${Math.abs(a) === 1 ? "" : "s"} ${a > 0 ? "right" : "left"} and ${Math.abs(b)} unit${Math.abs(b) === 1 ? "" : "s"} ${b > 0 ? "up" : "down"}. Where is its image ${L}′?`
      : `Point ${L}(${x}, ${y}) is translated by the vector ${vec(a, b)}. What are the coordinates of its image ${L}′?`;
    return mcCard(
      prompt,
      words ? "Right and left change the x-coordinate; up and down change the y-coordinate. Left and down are negative." : "Add the first number of the vector to x and the second number to y.",
      ans,
      [
        { value: pt([x - a, y - b]), why: "A translation adds the move to each coordinate; it does not take it away.", step: 0 },
        { value: pt([x + b, y + a]), why: "The left or right move changes x, and the up or down move changes y. These got swapped.", step: 0 },
        { value: pt([x + a, y - b]), why: "Check the sign of the up or down move before adding it to y.", step: 2 },
        { value: pt([x - a, y + b]), why: "Check the sign of the left or right move before adding it to x.", step: 1 },
      ],
      [
        words ? `${a > 0 ? "right" : "left"} ${Math.abs(a)} changes x by ${a}, and ${b > 0 ? "up" : "down"} ${Math.abs(b)} changes y by ${b}` : `a translation by ${vec(a, b)} adds ${a} to the x-coordinate and ${b} to the y-coordinate`,
        `x: ${x}${plusTerm(a)} = ${x + a}`,
        `y: ${y}${plusTerm(b)} = ${y + b}`,
        `${L}′ = ${ans}`,
      ]
    );
  }
  if (kind === 1 || kind === 2) {
    // Reflect over an axis or a diagonal line, or rotate about the origin.
    const m = kind === 1 ? pick(REFLECTIONS) : pick(ROTATIONS);
    const p = freePoint();
    const img = apply(m, p);
    const ans = pt(img);
    const pool = kind === 1 ? [...REFLECTIONS, byKey("r180")] : [...ROTATIONS, byKey("ryx"), byKey("rynx")];
    const verb = verbOf(m);
    return mcCard(
      `Point ${L}${pt(p)} is ${verb}. Where is its image ${L}′?`,
      kind === 1
        ? "Over the x-axis only y changes sign; over the y-axis only x does. Over y = x the coordinates swap; over y = −x they swap and both change sign."
        : "90° counterclockwise sends (x, y) to (-y, x). 180° changes both signs. 90° clockwise sends (x, y) to (y, -x).",
      ans,
      [
        ...rotated(pool.filter((w) => w.key !== m.key)).map((w) => ({ value: pt(apply(w, p)), why: `That is where ${w.name} sends the point. This move sends (x, y) to ${ruleOf(m)}.`, step: 0 })),
        { value: pt([img[0], -img[1]]), why: "Check the sign of the second coordinate.", step: 1 },
      ],
      [
        `${nameFor(m, verb)} sends (x, y) to ${ruleOf(m)}`,
        `with x = ${p[0]} and y = ${p[1]}, the first coordinate is ${partWords(m.parts[0], p)}, and the second is ${partWords(m.parts[1], p)}`,
        `${L}′ = ${ans}`,
      ]
    );
  }
  if (kind === 3) {
    // Two moves in a row on one point.
    const d = pick(D4);
    let m1: AnyMove, m2: AnyMove;
    if (randInt(0, 2) > 0) {
      const t = translation(nz(6), nz(6));
      [m1, m2] = randInt(0, 1) === 0 ? [asAny(d), t] : [t, asAny(d)];
    } else {
      let e = pick(D4);
      while (e.key === d.key || composeD4(d, e) === null) e = pick(D4);
      [m1, m2] = [asAny(d), asAny(e)];
    }
    const p = freePoint(7);
    const p1 = m1.f(p);
    const p2 = m2.f(p1);
    const ans = pt(p2);
    return mcCard(
      `Point ${L}${pt(p)} is ${m1.verb}, and then its image is ${m2.verb}. Where does ${L} end up?`,
      "Do one move at a time, in the order given. The second move acts on the image from the first move.",
      ans,
      [
        { value: pt(m1.f(m2.f(p))), why: "The order matters here. Do the first move, then apply the second move to that image.", step: 0 },
        { value: pt(p1), why: "That is the image after the first move only. The second move still has to act on it.", step: 1 },
        { value: pt(m2.f(p)), why: "That is the second move applied to the starting point. It should act on the first image.", step: 1 },
        { value: pt([-p2[0], p2[1]]), why: "Check the sign of the x-coordinate after each move.", step: 1 },
        { value: pt([p2[0], -p2[1]]), why: "Check the sign of the y-coordinate after each move.", step: 1 },
        { value: pt([p2[1], p2[0]]), why: "Keep x first and y second when you write the final point.", step: 2 },
      ],
      [`first, ${m1.verb}: ${pt(p)} becomes ${pt(p1)}`, `then, ${m2.verb}: ${pt(p1)} becomes ${ans}`, `${L} ends up at ${ans}`]
    );
  }
  if (kind === 4) {
    // The coordinate rule for a move.
    const m = pick(D4);
    const asked = m.key === "r270" && randInt(0, 1) === 0 ? "a rotation of 270° counterclockwise about the origin" : m.name;
    const confuse: Record<string, string[]> = {
      rx: ["ry", "r180", "ryx"],
      ry: ["rx", "r180", "rynx"],
      ryx: ["rynx", "r90", "r270"],
      rynx: ["ryx", "r90", "r270"],
      r90: ["r270", "ryx", "rynx"],
      r180: ["rx", "ry", "rynx"],
      r270: ["r90", "ryx", "rynx"],
    };
    return mcCard(
      `Which rule describes ${asked}?`,
      "Test a point such as (2, 5): picture where the move sends it, then see which rule gives that point.",
      ruleText(m),
      confuse[m.key].map((k) => {
        const w = byKey(k);
        return { value: ruleText(w), why: `That rule is ${w.name}. Test the point (2, 5) to tell them apart.`, step: 1 };
      }),
      [
        `test the point (2, 5): ${asked} sends it to ${pt(apply(m, [2, 5]))}`,
        `the first coordinate of the image is ${partName(m.parts[0])}, and the second is ${partName(m.parts[1])}`,
        `so the rule sends (x, y) to ${ruleOf(m)}`,
      ]
    );
  }
  if (kind === 5) {
    // Two moves that do the job of one.
    if (randInt(0, 3) === 0) {
      const [a, b, c, d] = [nz(7), nz(7), nz(7), nz(7)];
      const ans = `a translation by ${vec(a + c, b + d)}`;
      return mcCard(
        `A point is translated by ${vec(a, b)}, and then its image is translated by ${vec(c, d)}. Which single move does the same job for every point?`,
        "Two slides in a row are one slide. Add up the total change in x and the total change in y.",
        ans,
        [
          { value: `a translation by ${vec(a - c, b - d)}`, why: "Both slides happen, so their moves add up. Nothing is taken away.", step: 1 },
          { value: `a translation by ${vec(a + d, b + c)}`, why: "Add the x-parts together and the y-parts together.", step: 1 },
          { value: `a translation by ${vec(a * c, b * d)}`, why: "The moves add up; they do not multiply.", step: 1 },
          { value: "a rotation of 180° about the origin", why: "Slides never turn a shape. Two slides in a row are still a slide.", step: 2 },
        ],
        [
          `the first translation adds ${a} to x and ${b} to y; the second adds ${c} to x and ${d} to y`,
          `in all, x changes by ${a}${plusTerm(c)} = ${a + c} and y changes by ${b}${plusTerm(d)} = ${b + d}`,
          `so one translation by ${vec(a + c, b + d)} does the same job`,
        ]
      );
    }
    const m1 = pick(D4);
    let m2 = pick(D4);
    while (m2.key === m1.key || composeD4(m1, m2) === null) m2 = pick(D4);
    const one = composeD4(m1, m2)!;
    const reversed = composeD4(m2, m1);
    const t1 = apply(m1, [2, 5]);
    const t2 = apply(m2, t1);
    const [v1, v2] = [verbOf(m1), verbOf(m2)];
    const wrong: Wrong[] = [];
    if (reversed && reversed.key !== one.key) wrong.push({ value: reversed.name, why: "That is what the moves do in the other order. Follow a test point through the first move first.", step: 0 });
    for (const w of [m1, m2, ...rotated(D4)]) wrong.push({ value: w.name, why: `Test the point (2, 5): ${w.name} sends it to ${pt(apply(w, [2, 5]))}, a different place from where the two moves send it.`, step: 2 });
    return mcCard(
      `A point is ${v1}, and then its image is ${v2}. Which single move does the same job for every point?`,
      "Follow one test point, such as (2, 5), through both moves. Then find the single move that sends (2, 5) to the same place.",
      one.name,
      wrong,
      [
        `test the point (2, 5): ${v1}, it goes to ${pt(t1)}`,
        `then ${v2}, it goes to ${pt(t2)}`,
        `${one.name} also sends (2, 5) to ${pt(t2)}, and its rule ${ruleOf(one)} matches the two moves for every point`,
      ]
    );
  }
  if (kind === 6) {
    // Which move took a point to its image?
    const m = pick(D4);
    const p = freePoint();
    const img = apply(m, p);
    return mcCard(
      `Point ${pt(p)} is reflected over a line through the origin or rotated about the origin, and its image is ${pt(img)}. Which move was it?`,
      "Compare the coordinates: did they swap places, and which ones changed sign? Then match that to a move's rule.",
      m.name,
      rotated(D4.filter((w) => w.key !== m.key)).map((w) => ({ value: w.name, why: `${cap(w.name)} sends ${pt(p)} to ${pt(apply(w, p))}, not to ${pt(img)}.`, step: 1 })),
      [
        `the point ${pt(p)} has x = ${p[0]} and y = ${p[1]}; its image is ${pt(img)}`,
        `the image's first coordinate is ${partName(m.parts[0])} and its second is ${partName(m.parts[1])}, so the move sends (x, y) to ${ruleOf(m)}`,
        `that rule is ${m.name}`,
      ]
    );
  }
  // kind 7: what a rigid motion keeps, or one coordinate of an image.
  const sub = Math.floor(i / 8) % 3;
  const mv = randInt(0, 3) === 0 ? translation(nz(6), nz(6)) : asAny(pick(D4));
  if (sub === 0) {
    const [a, b, c] = pick(TRIPLES);
    const [dx, dy] = randInt(0, 1) === 0 ? [a, b] : [b, a];
    const P: P2 = [randInt(-6, 6), randInt(-6, 6)];
    const Q: P2 = [P[0] + dx * (randInt(0, 1) ? 1 : -1), P[1] + dy * (randInt(0, 1) ? 1 : -1)];
    return numCard(
      `Segment PQ has endpoints P${pt(P)} and Q${pt(Q)}. It is ${mv.verb}. How long is the image segment P′Q′?`,
      "Rigid motions never stretch or shrink anything. Find the length of PQ with the distance formula.",
      c,
      [
        trap(dx + dy, "Distance is not the two changes added. Square them, add, then take the square root.", 2),
        trap(c * c, "That is the length squared. Take the square root.", 3),
        trap(Math.abs(dx - dy), "Square the two changes and add them; do not subtract.", 2),
      ],
      [
        "a rigid motion keeps every length, so P′Q′ is as long as PQ",
        `from P to Q, x changes by ${Math.abs(dx)} and y changes by ${Math.abs(dy)}`,
        `PQ = √(${dx}² + ${dy}²) = √${dx * dx + dy * dy}`,
        `√${dx * dx + dy * dy} = ${c}, so P′Q′ = ${c}`,
      ]
    );
  }
  if (sub === 1) {
    const A = randInt(25, 155);
    const shape = pick(["triangle ABC", "quadrilateral ABCD"]);
    return numCard(
      `In ${shape}, angle ABC measures ${A}°. The shape is ${mv.verb}. What is the measure of angle A′B′C′, in degrees?`,
      "A rigid motion moves a shape without bending or stretching it. What happens to its angles?",
      A,
      [
        trap(180 - A, "A rigid motion does not turn an angle into its supplement. The angle keeps its size.", 1),
        /90°/.test(mv.verb) ? trap(A + 90, "Turning the whole shape by 90° does not add 90° to its angles.", 1) : null,
        90 - A > 0 ? trap(90 - A, "Moving a shape does not change the size of its angles.", 1) : trap(360 - A, "Moving a shape does not change the size of its angles.", 1),
      ],
      [`a shape ${mv.verb} keeps its size and shape, because this is a rigid motion`, "rigid motions keep every angle the same size, so angle A′B′C′ = angle ABC", `angle A′B′C′ = ${A}°`]
    );
  }
  const m = pick(D4);
  const verts: P2[] = [freePoint(8), freePoint(8), freePoint(8)];
  const which = randInt(0, 2);
  const name = "ABC"[which];
  const want = randInt(0, 1);
  const img = apply(m, verts[which]);
  const answer = img[want];
  const axis = want === 0 ? "x" : "y";
  const verb = verbOf(m);
  return numCard(
    `Triangle ABC has vertices A${pt(verts[0])}, B${pt(verts[1])} and C${pt(verts[2])}. It is ${verb}. What is the ${axis}-coordinate of ${name}′, the image of ${name}?`,
    "Only the vertex asked about matters. Apply the move's rule to it.",
    answer,
    [
      trap(img[1 - want], `That is the other coordinate of ${name}′.`, 2),
      trap(-answer, "Check the sign: which coordinates change sign under this move?", 1),
      trap(verts[which][want], "That is the coordinate before the move.", 1),
    ],
    [`${nameFor(m, verb)} sends (x, y) to ${ruleOf(m)}`, `${name} = ${pt(verts[which])}, so ${name}′ = ${pt(img)}`, `the ${axis}-coordinate of ${name}′ is ${answer}`]
  );
}

/* ── Symmetry ───────────────────────────────────────────────────────────── */

const REGULAR_NAME: Record<number, string> = {
  3: "an equilateral triangle",
  4: "a square",
  5: "a regular pentagon",
  6: "a regular hexagon",
  8: "a regular octagon",
  9: "a regular nonagon (9 sides)",
  10: "a regular decagon (10 sides)",
  12: "a regular dodecagon (12 sides)",
};
/** Regular polygons whose smallest turn is a whole number of degrees. */
const WHOLE_N = [3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36] as const;

/** A real object that is a regular polygon, named first and the polygon in brackets. */
const REAL_REGULAR: Record<number, string[]> = {
  3: ["a yield sign"],
  4: ["a square floor tile", "a square window"],
  5: ["a pentagon-shaped patio"],
  6: ["a hex nut", "a honeycomb cell"],
  8: ["a stop sign"],
};
const OBJECTS = ["a gazebo floor", "a logo", "a coaster", "a garden bed", "a tile in a floor pattern"];
function regular(n: number): string {
  const poly = REGULAR_NAME[n] && randInt(0, 2) > 0 ? REGULAR_NAME[n] : `a regular polygon with ${n} sides`;
  const real = REAL_REGULAR[n];
  const thing = real ? pick(real) : pick(OBJECTS);
  const inner = n === 4 ? "a square" : poly;
  return `${thing} (${inner})`;
}

interface Shape {
  name: string;
  lines: number;
  /** How many turns up to and including 360° carry it onto itself (1: only the full turn). */
  order: number;
  wrongLines?: number;
  wrongWhy?: string;
  reason: string;
}

const SHAPES: Shape[] = [
  { name: "a rectangle that is not a square", lines: 2, order: 2, wrongLines: 4, wrongWhy: "Folding this rectangle along a diagonal does not match the halves, so the diagonals do not count.", reason: "the two lines through the midpoints of opposite sides work, and the diagonals do not" },
  { name: "a rhombus that is not a square", lines: 2, order: 2, wrongLines: 4, wrongWhy: "A line through the midpoints of opposite sides does not fold this rhombus onto itself.", reason: "the two diagonals work, and lines through the midpoints of opposite sides do not" },
  { name: "a parallelogram with no right angles and two different side lengths", lines: 0, order: 2, wrongLines: 2, wrongWhy: "Folding along a diagonal does not match the halves. A half turn maps it onto itself, and that is a rotation, not a fold.", reason: "no fold matches the halves, even though a half turn maps it onto itself" },
  { name: "an isosceles trapezoid", lines: 1, order: 1, wrongLines: 2, wrongWhy: "A fold across the middle the other way puts the long parallel side onto the short one.", reason: "only the line through the midpoints of the two parallel sides works" },
  { name: "a kite that is not a rhombus", lines: 1, order: 1, wrongLines: 2, wrongWhy: "Only one diagonal works: the one through the corners where the equal sides meet.", reason: "only the diagonal through the corners where the pairs of equal sides meet works" },
  { name: "an isosceles triangle that is not equilateral", lines: 1, order: 1, wrongLines: 3, wrongWhy: "Only the line from the corner between the equal sides to the middle of the opposite side works.", reason: "only the line from the corner between the equal sides to the middle of the opposite side works" },
  { name: "a scalene triangle", lines: 0, order: 1, wrongLines: 3, wrongWhy: "All three sides are different lengths, so no fold matches the halves.", reason: "its sides are all different, so no fold matches the halves" },
  { name: "a square", lines: 4, order: 4, wrongLines: 2, wrongWhy: "The two diagonals of a square are fold lines too.", reason: "the two diagonals and the two lines through midpoints of opposite sides all work" },
  { name: "an equilateral triangle", lines: 3, order: 3, reason: "each line from a corner to the middle of the opposite side works" },
  { name: "a regular pentagon", lines: 5, order: 5, reason: "each line from a corner to the middle of the opposite side works" },
  { name: "a regular hexagon", lines: 6, order: 6, reason: "three lines join opposite corners and three join midpoints of opposite sides" },
  { name: "a regular octagon", lines: 8, order: 8, reason: "four lines join opposite corners and four join midpoints of opposite sides" },
];

const VERTEX_POLY: Record<number, string> = { 4: "Square ABCD", 5: "Regular pentagon ABCDE", 6: "Regular hexagon ABCDEF", 8: "Regular octagon ABCDEFGH" };

function symmetry(i: number): PracticeProblem {
  const kind = i % 8;
  if (kind === 0) {
    // The smallest turn that maps a regular polygon onto itself.
    const n = pick(WHOLE_N);
    const shape = regular(n);
    const s = 360 / n;
    return numCard(
      `${cap(shape)} is turned about its center. What is the smallest turn, more than 0°, that makes it look exactly as it did before? Give the angle in degrees.`,
      "A regular polygon lands on itself when each vertex moves to the next one. A full turn of 360° is shared equally by the vertices.",
      s,
      [
        trap(180 - s, "That is the size of each interior angle. The turn is measured at the center, from one vertex to the next.", 0),
        trap(n, "That is how many rotations work. The question asks for the smallest angle.", 2),
        trap(180 / n, "A full turn is 360°, not 180°.", 1),
        trap(2 * s, "That turn works, and a smaller one moves each vertex just one place.", 2),
      ],
      [`${shape} has ${n} equal sides and ${n} equal angles, so a turn that moves each vertex to the next one carries it onto itself`, `a full turn of 360° is shared equally by the ${n} vertices`, `360° ÷ ${n} = ${s}°`]
    );
  }
  if (kind === 1) {
    // Lines of symmetry: a regular polygon or a named shape.
    if (randInt(0, 1) === 0) {
      const n = randInt(3, 20);
      const shape = regular(n);
      return numCard(
        `A line of symmetry is a fold line where the two halves match exactly. How many lines of symmetry does ${shape} have?`,
        "A line of symmetry is a fold line where the two halves match exactly. In a regular polygon, count the lines through a vertex and the lines through the middle of a side.",
        n,
        [
          n % 2 === 0 ? trap(n / 2, "Count both kinds of fold lines: through opposite vertices and through midpoints of opposite sides.", 1) : null,
          trap(2 * n, "Each fold line passes through two points on the shape. Count each line once.", 2),
          trap(0, "Regular polygons have equal sides and angles, so they fold onto themselves in many ways.", 0),
        ],
        [
          "a line of symmetry is a fold where the two halves match exactly",
          n % 2 === 0 ? `with ${n} sides (an even number), ${n / 2} lines join opposite vertices and ${n / 2} lines join midpoints of opposite sides` : `with ${n} sides (an odd number), each line runs from a vertex to the midpoint of the opposite side, one for each vertex`,
          `in all, ${shape} has ${n} lines of symmetry`,
        ]
      );
    }
    const s = pick(SHAPES.slice(0, 8));
    return numCard(
      `A logo is shaped like ${s.name}. A line of symmetry is a fold line where the two halves match exactly. How many lines of symmetry does the logo have?`,
      "Picture folding the shape. A fold counts only when the two halves match exactly, corner on corner.",
      s.lines,
      [trap(s.wrongLines!, s.wrongWhy!, 1)],
      ["a line of symmetry is a fold where the two halves match exactly", `for ${s.name}, ${s.reason}`, `so it has ${s.lines}`]
    );
  }
  if (kind === 2) {
    // Which of these turns carries a regular polygon onto itself?
    const n = pick([5, 6, 8, 9, 10, 12]);
    const shape = regular(n);
    const s = 360 / n;
    const k = randInt(1, n - 1);
    const ans = k * s;
    const wrong: Wrong[] = [];
    for (const j of [2 * randInt(0, n - 1) + 1, 2 * randInt(0, n - 1) + 1]) {
      const v = (j * 180) / n;
      if (Number.isInteger(v) && v > 0 && v < 360) wrong.push({ value: `${v}°`, why: `A turn of ${v}° stops halfway between two places where the shape fits. A turn that works is a whole number of ${s}° steps.`, step: 1 });
    }
    for (const v of rotated([ans + 10, ans - 10, ans + 15, ans - 20, ans + 30, ans - 30, 180 - s, 90, 100, 50])) {
      if (v > 0 && v < 360 && v % s !== 0) wrong.push({ value: `${v}°`, why: `${v}° is not a whole number of ${s}° steps, so the vertices do not land on vertices.`, step: 2 });
    }
    return mcCard(
      `${cap(shape)} is turned about its center. Which of these turns leaves it looking exactly as it did before?`,
      `Find the smallest turn first: 360° ÷ ${n}. A turn works when it is a whole number of those steps.`,
      `${ans}°`,
      wrong,
      [`the smallest turn is 360° ÷ ${n} = ${s}°`, `every turn that works is a whole number of ${s}° steps: ${s}°, ${2 * s}°, ${3 * s}°, and so on`, `${ans}° = ${k} × ${s}°, so it carries the shape onto itself`]
    );
  }
  if (kind === 3) {
    // How many turns, counting the full turn?
    const n = pick(WHOLE_N);
    const shape = regular(n);
    const s = 360 / n;
    return numCard(
      `Counting the full 360° turn, how many different turns about its center leave ${shape} looking exactly as it did before?`,
      "Find the smallest turn that works. Then count its multiples up to 360°.",
      n,
      [
        trap(n - 1, "The question counts the full 360° turn as well.", 1),
        trap(s, "That is the smallest angle that works, not the number of rotations.", 2),
        trap(2 * n, "Count rotations only. Reflections are a different kind of move.", 2),
      ],
      [`the smallest turn is 360° ÷ ${n} = ${s}°`, `the turns that work are ${s}°, ${2 * s}°, and so on, up to 360°`, `360 ÷ ${s} = ${n} rotations`]
    );
  }
  if (kind === 4) {
    // From the smallest turn back to the number of sides.
    const n = pick(WHOLE_N);
    const s = 360 / n;
    return numCard(
      `A regular polygon (equal sides, equal angles) is turned about its center. The smallest turn, more than 0°, that leaves it looking the same is ${s}°. How many sides does it have?`,
      "The smallest turn moves each vertex to the next one, so the vertices share 360° equally.",
      n,
      [
        trap(360 / (180 - s), `That would be right if ${s}° were each interior angle. It is the turn at the center from one vertex to the next.`, 0),
        trap(n / 2, "A full turn is 360°, not 180°.", 1),
        trap(n + 1, "Each step of the turn moves one vertex to the next. Divide 360° by the angle.", 1),
      ],
      [`each ${s}° turn moves every vertex one place, and the turns add up to a full 360°`, `number of vertices = 360° ÷ ${s}° = ${n}`, `the polygon has ${n} sides`]
    );
  }
  if (kind === 5) {
    // Which shape has exactly k lines of symmetry?
    const ans = pick(SHAPES);
    const k = ans.lines;
    return mcCard(
      `Which of these shapes has exactly ${k} line${k === 1 ? "" : "s"} of symmetry (fold lines where the two halves match exactly)?`,
      "For each shape, picture every fold that makes the halves match exactly, and count them.",
      ans.name,
      rotated(SHAPES.filter((s) => s.lines !== k)).map((s) => ({ value: s.name, why: `${cap(s.name)} has ${s.lines} line${s.lines === 1 ? "" : "s"} of symmetry: ${s.reason}.`, step: 1 })),
      ["a line of symmetry is a fold where the two halves match exactly", `for ${ans.name}, ${ans.reason}`, `that is exactly ${k}`]
    );
  }
  if (kind === 6) {
    // Which shape lands on itself after this turn?
    const angle = pick([90, 120, 180, 60, 72, 45]);
    const fits = (s: Shape) => (angle * s.order) % 360 === 0;
    const ans = pick(SHAPES.filter(fits));
    const step = (s: Shape) => 360 / s.order;
    return mcCard(
      `Which of these shapes looks exactly the same after it is turned ${angle}° about its center?`,
      "For each shape, find the smallest turn that carries it onto itself. A turn works when it is a whole number of those smallest turns.",
      ans.name,
      rotated(SHAPES.filter((s) => !fits(s))).map((s) => ({
        value: s.name,
        why: s.order === 1 ? `${cap(s.name)} lands on itself only after a full 360° turn.` : `${cap(s.name)} lands on itself every ${step(s)}°, and ${angle}° is not a whole number of those turns.`,
        step: 1,
      })),
      [`${ans.name} lands on itself every ${step(ans)}°`, `${angle}° = ${angle / step(ans)} × ${step(ans)}°, a whole number of those turns`, `so ${ans.name} lands exactly on itself`]
    );
  }
  // kind 7: where a vertex lands after a turn.
  const n = pick([4, 5, 6, 8]);
  const letters = "ABCDEFGH".slice(0, n);
  const s = 360 / n;
  const k = randInt(1, n - 1);
  const ccw = randInt(0, 1) === 0;
  const v = randInt(0, n - 1);
  const at = (j: number) => letters[((j % n) + n) % n];
  const to = ccw ? v + k : v - k;
  const path: string[] = [];
  for (let j = 1; j <= k; j++) path.push(at(ccw ? v + j : v - j));
  const dir = ccw ? "counterclockwise" : "clockwise";
  const places = `${k} place${k === 1 ? "" : "s"}`;
  return mcCard(
    `${VERTEX_POLY[n]} has its corners (vertices) labeled in counterclockwise order. It is turned ${k * s}° ${dir} about its center. After the turn, vertex ${letters[v]} sits where which vertex was before?`,
    `Each turn of 360° ÷ ${n} = ${s}° moves every vertex one place. Count the places in the direction of the turn.`,
    at(to),
    [
      {
        value: at(ccw ? v - k : v + k),
        why: ccw ? "That is counting clockwise. This turn goes the same way as the labels, so count forward through the letters." : "That is counting counterclockwise. This turn goes against the labels, so count backward through the letters.",
        step: 2,
      },
      { value: at(to + 1), why: `Count the places again: ${k * s}° is ${places} of ${s}°.`, step: 1 },
      { value: at(to - 1), why: `Count the places again: ${k * s}° is ${places} of ${s}°.`, step: 1 },
      { value: letters[v], why: "Only a full 360° turn puts every vertex back where it started.", step: 1 },
    ],
    [
      `each turn of 360° ÷ ${n} = ${s}° moves every vertex one place`,
      `${k * s}° ÷ ${s}° = ${places}`,
      `the labels go counterclockwise, so counting ${places} ${dir} from ${letters[v]} gives ${path.join(", ")}`,
      `${letters[v]} lands where ${at(to)} was`,
    ]
  );
}

/* ── Angles: lines, parallels and polygons ──────────────────────────────── */

/** (ax + b)° as written on a card. */
const ang = (a: number, b: number) => `(${lin(a, b)})°`;

/** Two expressions a1·x + b1 and a2·x + b2 that are equal (same) or add to 180, at a whole x. */
function pairExpr(same: boolean) {
  for (;;) {
    const x = randInt(4, 25);
    const a1 = randInt(2, 9);
    const a2 = randInt(2, 9);
    if (Math.abs(a2 - a1) < 2) continue;
    const A1 = randInt(30, 150);
    const A2 = same ? A1 : 180 - A1;
    if (!same && A1 === 90) continue;
    const b1 = A1 - a1 * x;
    const b2 = A2 - a2 * x;
    if (Math.abs(b1) > 70 || Math.abs(b2) > 70) continue;
    return { x, a1, b1, a2, b2, A1, A2 };
  }
}

/** The two steps that solve a1·x + b1 = a2·x + b2 for x (a1 ≠ a2). */
function solveEqual(a1: number, b1: number, a2: number, b2: number, x: number): string[] {
  const [hi, lo] = a1 > a2 ? [[a1, b1], [a2, b2]] : [[a2, b2], [a1, b1]];
  const c = hi[0] - lo[0];
  const d = lo[1] - hi[1];
  return [`move the x-terms to one side and the numbers to the other: ${coef(c)} = ${d}`, `x = ${d} ÷ ${c} = ${x}`];
}

const EQUAL_PAIRS = ["corresponding", "alternate interior", "alternate exterior"] as const;
const SUPP_PAIRS = ["same-side interior", "same-side exterior"] as const;

const PAIR_WORDS: Record<string, string> = {
  corresponding: "in the same spot at the two crossings",
  "alternate interior": "between the rails on opposite sides of the line",
  "alternate exterior": "outside the rails on opposite sides of the line",
  "same-side interior": "between the rails on the same side of the line",
  "same-side exterior": "outside the rails on the same side of the line",
};
const PAIR_GLOSS: Record<string, string> = {
  "a pair of vertical angles": "angles directly across from each other",
  "two angles that form a linear pair": "angles side by side that make a straight line",
  "a pair of corresponding angles": "angles in the same spot at the two crossings",
  "a pair of alternate interior angles": "between the rails, opposite sides of the line",
  "a pair of alternate exterior angles": "outside the rails, opposite sides of the line",
  "a pair of same-side interior angles": "between the rails, same side of the line",
  "a pair of same-side exterior angles": "outside the rails, same side of the line",
};
const RELATIONS: { setup: string; pair: string; equal: boolean; reason: string }[] = [
  { setup: "Two streets cross at a corner.", pair: "a pair of vertical angles", equal: true, reason: "each one makes a straight line with the same angle between them, so both equal 180° minus that angle" },
  { setup: "Two streets cross at a corner.", pair: "two angles that form a linear pair", equal: false, reason: "they sit side by side and together make a straight line" },
  { setup: "Two parallel rails are cut by a line (a transversal).", pair: "a pair of corresponding angles", equal: true, reason: "a translation along the transversal slides one parallel line onto the other and one angle onto the other" },
  { setup: "Two parallel rails are cut by a line (a transversal).", pair: "a pair of alternate interior angles", equal: true, reason: "a half turn about the point halfway between the two crossings swaps the parallel lines and swaps the two angles" },
  { setup: "Two parallel rails are cut by a line (a transversal).", pair: "a pair of alternate exterior angles", equal: true, reason: "each one is vertical to one of a pair of alternate interior angles, and those are equal" },
  { setup: "Two parallel rails are cut by a line (a transversal).", pair: "a pair of same-side interior angles", equal: false, reason: "one of them equals the angle that makes a straight line with the other" },
  { setup: "Two parallel rails are cut by a line (a transversal).", pair: "a pair of same-side exterior angles", equal: false, reason: "one of them equals the angle that makes a straight line with the other" },
];

function angleProofs(i: number): PracticeProblem {
  const kind = i % 8;
  if (kind <= 3) {
    // Angle pairs with expressions: equal pairs (0, 2) or pairs adding to 180° (1, 3).
    const equal = kind === 0 || kind === 2;
    const e = pairExpr(equal);
    const askAngle = randInt(0, 2) === 0;
    let setup: string;
    let pairName: string;
    if (kind === 0) {
      setup = `Two streets cross at a corner. Two angles directly across from each other (vertical angles) measure ${ang(e.a1, e.b1)} and ${ang(e.a2, e.b2)}.`;
      pairName = "vertical angles";
    } else if (kind === 1) {
      setup = `Two streets cross at a corner. Two angles side by side that make a straight line together (a linear pair) measure ${ang(e.a1, e.b1)} and ${ang(e.a2, e.b2)}.`;
      pairName = "the angles of a linear pair";
    } else {
      const type = kind === 2 ? pick(EQUAL_PAIRS) : pick(SUPP_PAIRS);
      setup = `Two parallel rails are cut by a line (a transversal). Two angles ${PAIR_WORDS[type]} (${type} angles) measure ${ang(e.a1, e.b1)} and ${ang(e.a2, e.b2)}.`;
      pairName = `${type} angles`;
    }
    const big = Math.max(e.A1, e.A2);
    const ask = askAngle ? (equal ? " How big is each angle, in degrees?" : " How big is the larger angle, in degrees?") : " What is x?";
    const steps = equal
      ? [`${pairName} are equal, so ${lin(e.a1, e.b1)} = ${lin(e.a2, e.b2)}`, ...solveEqual(e.a1, e.b1, e.a2, e.b2, e.x)]
      : [
          `${pairName} add up to 180°, so (${lin(e.a1, e.b1)}) + (${lin(e.a2, e.b2)}) = 180`,
          e.b1 + e.b2 === 0 ? `combine like terms: the numbers cancel, so ${coef(e.a1 + e.a2)} = 180` : `combine like terms: ${lin(e.a1 + e.a2, e.b1 + e.b2)} = 180, so ${coef(e.a1 + e.a2)} = ${180 - e.b1 - e.b2}`,
          `x = ${180 - e.b1 - e.b2} ÷ ${e.a1 + e.a2} = ${e.x}`,
        ];
    if (askAngle) {
      if (equal) steps.push(`each angle is ${e.a1}(${e.x})${plusTerm(e.b1)} = ${e.A1}°`);
      else steps.push(`the angles are ${e.a1}(${e.x})${plusTerm(e.b1)} = ${e.A1}° and ${e.a2}(${e.x})${plusTerm(e.b2)} = ${e.A2}°, so the larger is ${big}°`);
    }
    const last = steps.length - 1;
    const wrongX = equal ? (180 - e.b1 - e.b2) / (e.a1 + e.a2) : (e.b2 - e.b1) / (e.a1 - e.a2);
    const traps: (Trap | null)[] = askAngle
      ? [
          trap(e.x, "That is x. Put it back into the expression to get the angle.", last),
          equal ? trap(180 - e.A1, "That is the supplement. These angles are equal; they do not add up to 180°.", 0) : trap(Math.min(e.A1, e.A2), "That is the smaller angle of the pair.", last),
        ]
      : [
          wrongX > 0 ? trap(wrongX, equal ? `${cap(pairName)} are equal; they do not add up to 180°.` : `${cap(pairName)} add up to 180°; they are not equal.`, 0) : null,
          trap(-e.x, "When a term moves across the equals sign, its sign changes. Check the signs.", 1),
          equal ? null : trap((90 - e.b1 - e.b2) / (e.a1 + e.a2), "A straight line is 180°, not 90°.", 0),
          trap(e.A1, "That is the measure of an angle. The question asks for x.", last),
        ];
    return numCard(
      `${setup}${ask}`,
      equal ? `${cap(pairName)} are equal. Set the two expressions equal and solve for x.` : `${cap(pairName)} add up to 180°. Add the expressions, set the sum equal to 180, and solve.`,
      askAngle ? (equal ? e.A1 : big) : e.x,
      traps,
      steps
    );
  }
  if (kind === 4) {
    // Interior angle sum, or the number of sides from the sum.
    const n = randInt(5, 20);
    const S = (n - 2) * 180;
    if (randInt(0, 1) === 0) {
      return numCard(
        `A garden bed is shaped like a polygon with ${n} sides. What do the angles inside it (its interior angles) add up to, in degrees?`,
        "Diagonals from one vertex cut the polygon into triangles. Count the triangles and use 180° for each.",
        S,
        [
          trap(n * 180, "Diagonals from one vertex make 2 fewer triangles than the polygon has sides.", 0),
          trap((n - 1) * 180, "Diagonals from one vertex make 2 fewer triangles than the polygon has sides.", 0),
          trap(360, "360° is the sum of the exterior angles, one at each vertex. The interior angles add up to more.", 1),
        ],
        [`diagonals from one vertex cut a polygon with ${n} sides into ${n} − 2 = ${n - 2} triangles`, "each triangle's angles add up to 180°", `${n - 2} × 180° = ${S}°`]
      );
    }
    return numCard(
      `The angles inside a polygon (its interior angles) add up to ${S}°. How many sides does the polygon have?`,
      "Use (n − 2) × 180 = the sum, and solve for n.",
      n,
      [
        trap(n - 2, "That is the number of triangles, n − 2. The polygon has 2 more sides than that.", 2),
        trap(n - 4, "Add 2 to the number of triangles; do not subtract.", 2),
        trap(S / 360, "Divide by 180°, the angle sum of one triangle.", 1),
      ],
      [`(n − 2) × 180 = ${S}`, `n − 2 = ${S} ÷ 180 = ${n - 2}`, `n = ${n - 2} + 2 = ${n}`]
    );
  }
  if (kind === 5) {
    // A regular polygon: each interior angle, each exterior angle, or the sides from an interior angle.
    const n = pick(WHOLE_N);
    const S = (n - 2) * 180;
    const ext = 360 / n;
    const int = 180 - ext;
    const sub = randInt(0, 2);
    if (sub === 0) {
      return numCard(
        `A floor tile is a regular polygon (all sides and angles equal) with ${n} sides. What is each angle inside the tile (each interior angle), in degrees?`,
        "Find the sum of the interior angles, (n − 2) × 180°, then share it equally among the angles.",
        int,
        [trap(ext, "That is each exterior angle. Each interior angle makes a straight line with it.", 1), trap(S, "That is the sum of all the interior angles. Share it equally among them.", 1)],
        [`the interior angles add up to (${n} − 2) × 180° = ${S}°`, `a regular polygon's ${n} angles are all equal, so each is ${S}° ÷ ${n}`, `${S}° ÷ ${n} = ${int}°`]
      );
    }
    if (sub === 1) {
      return numCard(
        `You walk once around a regular polygon (all sides and angles equal) with ${n} sides, turning at each corner. How many degrees do you turn at each corner (its exterior angle)?`,
        "The exterior angles, one at each vertex, always add up to 360°.",
        ext,
        [trap(int, "That is each interior angle. Each exterior angle makes a straight line with it.", 1), trap(180 / n, "The exterior angles add up to 360°, not 180°.", 0), trap(S, "That is the sum of the interior angles.", 0)],
        ["the exterior angles of a polygon, one at each vertex, add up to 360°", `a regular polygon's exterior angles are equal, so each is 360° ÷ ${n} = ${ext}°`]
      );
    }
    return numCard(
      `Each angle inside a regular polygon (each interior angle) measures ${int}°. How many sides does the polygon have?`,
      "Each exterior angle makes a straight line with an interior angle. The exterior angles add up to 360°.",
      n,
      [trap(360 / int, "Divide 360° by the exterior angle, not the interior one.", 1), trap(ext, "That is each exterior angle. The number of sides is 360° divided by it.", 1)],
      [`each exterior angle is 180° − ${int}° = ${ext}°`, `the exterior angles add up to 360°, so the number of sides is 360° ÷ ${ext}°`, `360 ÷ ${ext} = ${n}`]
    );
  }
  if (kind === 6) {
    const sub = randInt(0, 3);
    if (sub === 0) {
      // The last exterior angle of a convex polygon.
      for (;;) {
        const n = randInt(5, 8);
        const known = Array.from({ length: n - 1 }, () => randInt(25, 75));
        const sum = known.reduce((a, b) => a + b, 0);
        const last = 360 - sum;
        if (last < 20 || last > 120) continue;
        const list = `${known.slice(0, -1).map((v) => `${v}°`).join(", ")} and ${known[known.length - 1]}°`;
        return numCard(
          `Walking around a convex polygon with ${n} sides, you turn at each corner. Those turns (exterior angles) are ${list} at ${n - 1} of the corners. How many degrees is the turn at the last corner?`,
          "The exterior angles of a convex polygon, one at each vertex, always add up to 360°.",
          last,
          [
            trap((n - 2) * 180 - sum, "That uses the interior angle sum. Exterior angles add up to 360°.", 0),
            trap(180 - last, "That is the interior angle at that vertex. The question asks for the exterior angle.", 2),
          ],
          ["the exterior angles of a convex polygon, one at each vertex, add up to 360°", `the known ones add up to ${known.join(" + ")} = ${sum}°`, `the last one is 360° − ${sum}° = ${last}°`]
        );
      }
    }
    if (sub === 1) {
      // The last interior angle.
      for (;;) {
        const n = randInt(4, 6);
        const S = (n - 2) * 180;
        const known = Array.from({ length: n - 1 }, () => randInt(70, 160));
        const sum = known.reduce((a, b) => a + b, 0);
        const last = S - sum;
        if (last < 50 || last > 170) continue;
        const list = `${known.slice(0, -1).map((v) => `${v}°`).join(", ")} and ${known[known.length - 1]}°`;
        return numCard(
          `A polygon with ${n} sides has interior angles (angles inside it) of ${list}. What is its last interior angle, in degrees?`,
          "First find the total, (n − 2) × 180°. Then take away the angles you know.",
          last,
          [
            360 - sum > 0 ? trap(360 - sum, `The interior angles of a polygon with ${n} sides add up to (${n} − 2) × 180°, not 360°.`, 0) : null,
            trap(n * 180 - sum, "The total is (n − 2) × 180°, not n × 180°.", 0),
            trap(180 - last, "That is the exterior angle at that vertex.", 2),
          ],
          [`the interior angles add up to (${n} − 2) × 180° = ${S}°`, `the known ones add up to ${known.join(" + ")} = ${sum}°`, `the last one is ${S}° − ${sum}° = ${last}°`]
        );
      }
    }
    // Triangles with expressions: the angle sum (sub 2), or an exterior angle (sub 3).
    for (;;) {
      const x = randInt(3, 20);
      const [a1, a2, a3] = [randInt(2, 6), randInt(2, 5), randInt(2, 9)];
      const A = randInt(30, 80);
      const B = randInt(30, 80);
      const b1 = A - a1 * x;
      const b2 = B - a2 * x;
      if (sub === 2) {
        const C = 180 - A - B;
        const b3 = C - a3 * x;
        if ([b1, b2, b3].some((b) => Math.abs(b) > 60) || C < 20) continue;
        const ta = a1 + a2 + a3;
        const tb = b1 + b2 + b3;
        return numCard(
          `A triangular sail is shaped like triangle ABC. Angle A measures ${ang(a1, b1)}, angle B measures ${ang(a2, b2)} and angle C measures ${ang(a3, b3)}. What is x?`,
          "The three angles of a triangle add up to 180°. Add the expressions and set the sum equal to 180.",
          x,
          [trap((360 - tb) / ta, "A triangle's angles add up to 180°, not 360°.", 0), trap(-x, "When a number moves across the equals sign, its sign changes.", 2), trap(A, "That is the measure of angle A. The question asks for x.", 3)],
          [
            `the angles of a triangle add up to 180°, so (${lin(a1, b1)}) + (${lin(a2, b2)}) + (${lin(a3, b3)}) = 180`,
            `combine like terms: ${lin(ta, tb)} = 180`,
            `${coef(ta)} = ${180 - tb}`,
            `x = ${180 - tb} ÷ ${ta} = ${x}`,
          ]
        );
      }
      const E = A + B;
      const b3 = E - a3 * x;
      if (Math.abs(a3 - a1 - a2) < 2 || [b1, b2, b3].some((b) => Math.abs(b) > 60)) continue;
      const da = a3 - a1 - a2;
      const db = b1 + b2 - b3;
      return numCard(
        `A triangular sail is shaped like triangle ABC. Angle A measures ${ang(a1, b1)} and angle B measures ${ang(a2, b2)}. The exterior angle at C (made by extending side BC past C) measures ${ang(a3, b3)}. What is x?`,
        "An exterior angle of a triangle equals the sum of the two angles inside the triangle that are not next to it.",
        x,
        [
          trap((180 - b1 - b2 - b3) / (a1 + a2 + a3), "The exterior angle is not one of the triangle's three angles. It equals the two far angles added together.", 0),
          trap(-x, "When a term moves across the equals sign, its sign changes.", 1),
          trap(E, "That is the exterior angle. The question asks for x.", 2),
        ],
        [
          `the exterior angle at C equals angle A + angle B, so ${lin(a3, b3)} = (${lin(a1, b1)}) + (${lin(a2, b2)}) = ${lin(a1 + a2, b1 + b2)}`,
          `move the x-terms to one side and the numbers to the other: ${coef(Math.abs(da))} = ${da > 0 ? db : -db}`,
          `x = ${da > 0 ? db : -db} ÷ ${Math.abs(da)} = ${x}`,
        ]
      );
    }
  }
  // kind 7: the perpendicular bisector, or what is always true of an angle pair.
  if (randInt(0, 2) > 0) {
    for (;;) {
      const x = randInt(2, 12);
      const a1 = randInt(2, 7);
      const a2 = randInt(2, 8);
      if (Math.abs(a2 - a1) < 2) continue;
      const len = randInt(8, 45);
      const b1 = len - a1 * x;
      const b2 = len - a2 * x;
      if (Math.abs(b1) > 40 || Math.abs(b2) > 40) continue;
      const askLen = randInt(0, 2) === 0;
      const steps = ["every point on the perpendicular bisector of AB is the same distance from A as from B, so PA = PB", `${lin(a1, b1)} = ${lin(a2, b2)}`, ...solveEqual(a1, b1, a2, b2, x)];
      if (askLen) steps.push(`PA = ${a1}(${x})${plusTerm(b1)} = ${len}`);
      return numCard(
        `Point P lies on the perpendicular bisector of segment AB (the line that crosses AB at its midpoint at a right angle). PA = ${lin(a1, b1)} and PB = ${lin(a2, b2)}. ${askLen ? "How long is PA?" : "What is x?"}`,
        "Every point on the perpendicular bisector of a segment is the same distance from both ends. Set PA equal to PB.",
        askLen ? len : x,
        askLen
          ? [trap(x, "That is x. Put it back into the expression for PA.", steps.length - 1), trap(2 * len, "That is PA + PB. The question asks for PA alone.", 0)]
          : [trap(-x, "When a term moves across the equals sign, its sign changes.", 2), trap(len, "That is the length of PA. The question asks for x.", 3)],
        steps
      );
    }
  }
  const r = pick(RELATIONS);
  const EQ = "They are equal.";
  const SUP = "They add up to 180°.";
  return mcCard(
    `${r.setup} What is always true about ${r.pair} (${PAIR_GLOSS[r.pair]})?`,
    "Picture the two angles. Do they match in position (equal), or do they fill a straight line together (180°)?",
    r.equal ? EQ : SUP,
    [
      r.equal
        ? { value: SUP, why: "Angles that add up to 180° fill a straight line together. These two match each other in size.", step: 0 }
        : { value: EQ, why: "These two are equal only when both are 90°. Together they fill a straight line.", step: 0 },
      { value: "They add up to 90°.", why: "Angles that add up to 90° make a right angle together. Nothing here forces a right angle.", step: 1 },
      { value: "They add up to 360°.", why: "360° is a full turn around a point. These two angles do not fill a full turn.", step: 1 },
    ],
    [`${r.pair}: ${r.reason}`, r.equal ? "so the two angles are always equal" : "so the two angles always add up to 180°"]
  );
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-rigid-motions": (seeds) => fillToCount("geo-rigid-motions", seeds, PROBLEMS_PER_SKILL, rigidMotions),
  "geo-symmetry": (seeds) => fillToCount("geo-symmetry", seeds, PROBLEMS_PER_SKILL, symmetry),
  "geo-angle-proofs": (seeds) => fillToCount("geo-angle-proofs", seeds, PROBLEMS_PER_SKILL, angleProofs),
};
