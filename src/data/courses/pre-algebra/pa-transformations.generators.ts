import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, coef, fillToCount, lin, mcChoices, plusTerm, randInt, trapsFor } from "@/lib/problem-utils";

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

/** A translation amount: 2 to 8 units, either way. */
function amount(): number {
  const v = randInt(2, 8);
  return randInt(0, 1) === 0 ? v : -v;
}

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);

const cap = (s: string) => `${s[0].toUpperCase()}${s.slice(1)}`;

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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | false)[], steps: string[]): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation: steps.join(" → ") };
}

/* ── Points and moves on the coordinate plane ───────────────────────────── */

type Pt = [number, number];
const P = (p: Pt) => `(${p[0]}, ${p[1]})`;
/** Never "-0". */
const neg = (v: number) => (v === 0 ? 0 : -v);

interface Move {
  /** As the prompt says it: "reflected over the x-axis". */
  text: string;
  /** As a choice names it: "a reflection over the x-axis". */
  noun: string;
  f: (p: Pt) => Pt;
  /** The two explanation steps that carry a point through this move. */
  steps: (p: Pt) => [string, string];
}

const REFLECT_X: Move = {
  text: "reflected (flipped) over the x-axis",
  noun: "a reflection over the x-axis",
  f: ([x, y]) => [x, neg(y)],
  steps: ([x, y]) => ["a reflection over the x-axis flips the point up or down: x stays the same and y changes sign", `x stays ${x} and y = ${y} becomes ${neg(y)}, so ${P([x, y])} goes to ${P([x, neg(y)])}`],
};
const REFLECT_Y: Move = {
  text: "reflected (flipped) over the y-axis",
  noun: "a reflection over the y-axis",
  f: ([x, y]) => [neg(x), y],
  steps: ([x, y]) => ["a reflection over the y-axis flips the point left or right: y stays the same and x changes sign", `x = ${x} becomes ${neg(x)} and y stays ${y}, so ${P([x, y])} goes to ${P([neg(x), y])}`],
};
const ROT_CCW: Move = {
  text: "rotated (turned) 90° counterclockwise about the origin (0, 0)",
  noun: "a 90° counterclockwise rotation about the origin",
  f: ([x, y]) => [neg(y), x],
  steps: ([x, y]) => ["a 90° counterclockwise turn about the origin sends (x, y) to (-y, x): swap the coordinates, then change the sign of the new first one", `swap to get (${y}, ${x}), then change the first sign: ${P([x, y])} goes to ${P([neg(y), x])}`],
};
const ROT_CW: Move = {
  text: "rotated (turned) 90° clockwise about the origin (0, 0)",
  noun: "a 90° clockwise rotation about the origin",
  f: ([x, y]) => [y, neg(x)],
  steps: ([x, y]) => ["a 90° clockwise turn about the origin sends (x, y) to (y, -x): swap the coordinates, then change the sign of the new second one", `swap to get (${y}, ${x}), then change the second sign: ${P([x, y])} goes to ${P([y, neg(x)])}`],
};
const ROT_180: Move = {
  text: "rotated (turned) 180° about the origin (0, 0)",
  noun: "a 180° rotation about the origin",
  f: ([x, y]) => [neg(x), neg(y)],
  steps: ([x, y]) => ["a 180° turn about the origin sends (x, y) to (-x, -y): both coordinates change sign", `x = ${x} becomes ${neg(x)} and y = ${y} becomes ${neg(y)}, so ${P([x, y])} goes to ${P([neg(x), neg(y)])}`],
};
const TURNS_AND_FLIPS: Move[] = [REFLECT_X, REFLECT_Y, ROT_CCW, ROT_CW, ROT_180];

function translation(dx: number, dy: number, unit = "units"): Move {
  const h = `${Math.abs(dx)} ${unit} ${dx > 0 ? "right" : "left"}`;
  const v = `${Math.abs(dy)} ${unit} ${dy > 0 ? "up" : "down"}`;
  return {
    text: `translated (slid) ${h} and ${v}`,
    noun: `a translation ${h} and ${v}`.replace(/ blocks/g, " units"),
    f: ([x, y]) => [x + dx, y + dy],
    steps: ([x, y]) => [`${h} changes x: ${x}${plusTerm(dx)} = ${x + dx}`, `${v} changes y: ${y}${plusTerm(dy)} = ${y + dy}`],
  };
}

const LETTERS = ["A", "B", "C", "D", "K", "M", "P", "Q", "R", "S", "T"] as const;

/** A point with both coordinates nonzero and of different sizes, so no two moves agree on it. */
function point(max = 9): Pt {
  for (;;) {
    const p: Pt = [nz(max), nz(max)];
    if (Math.abs(p[0]) !== Math.abs(p[1])) return p;
  }
}

/* ── Angles ─────────────────────────────────────────────────────────────── */

/** An angle measure for two crossing lines: not 90, so the two sizes differ. */
function crossingAngle(): number {
  for (;;) {
    const a = randInt(25, 155);
    if (a !== 90) return a;
  }
}

/** Angles 1 to 4 at the first crossing and 5 to 8 at the second, in the same positions. */
const PAIRS: Record<string, [number, number][]> = {
  corresponding: [[1, 5], [2, 6], [3, 7], [4, 8]],
  "alternate interior": [[3, 6], [4, 5]],
  "alternate exterior": [[1, 8], [2, 7]],
  "same-side interior": [[3, 5], [4, 6]],
};

const PAIR_DESCRIPTIONS: [string, string][] = [
  ["on opposite sides of the transversal, both between the two parallel lines", "alternate interior angles"],
  ["between the two parallel lines, one on each side of the transversal", "alternate interior angles"],
  ["on the same side of the transversal, both between the two parallel lines", "same-side interior angles"],
  ["between the two parallel lines, both on the left of the transversal", "same-side interior angles"],
  ["on opposite sides of the transversal, both outside the two parallel lines", "alternate exterior angles"],
  ["outside the two parallel lines, one on each side of the transversal", "alternate exterior angles"],
  ["in the same position at each crossing, both above their line and right of the transversal", "corresponding angles"],
  ["in the same position at each crossing, both below their line and left of the transversal", "corresponding angles"],
  ["directly across from each other at the same crossing", "vertical angles"],
  ["at the same crossing, touching only at the point where the lines meet", "vertical angles"],
];
const PAIR_NAMES = ["alternate interior angles", "same-side interior angles", "alternate exterior angles", "corresponding angles", "vertical angles"];
const PAIR_RULE: Record<string, string> = {
  "alternate interior angles": "alternate interior angles sit between the parallel lines on opposite sides of the transversal",
  "same-side interior angles": "same-side interior angles sit between the parallel lines on the same side of the transversal",
  "alternate exterior angles": "alternate exterior angles sit outside the parallel lines on opposite sides of the transversal",
  "corresponding angles": "corresponding angles sit in the same position at each of the two crossings",
  "vertical angles": "vertical angles sit across from each other at one crossing",
};

/** Plain words for each angle pair, for the street scene. */
const PAIR_GLOSS: Record<string, (road: string) => string> = {
  corresponding: () => "in the same spot at each crossing",
  "alternate interior": (r) => `between the streets, on opposite sides of ${r}`,
  "alternate exterior": (r) => `outside the streets, on opposite sides of ${r}`,
  "same-side interior": (r) => `between the streets, on the same side of ${r}`,
};

/** An angle written with x: (3, 10) → "3x + 10", (1, -4) → "x − 4". */
const ex = (a: number, b: number) => lin(a, b);

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-transform-points": (seeds) =>
    fillToCount("pa-transform-points", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      const L = pick(LETTERS);
      if (kind <= 2) {
        // One move: a translation, a reflection or a rotation.
        const p = point();
        const m = kind === 0 ? translation(amount(), amount()) : kind === 1 ? pick([REFLECT_X, REFLECT_Y]) : pick([ROT_CCW, ROT_CW, ROT_180]);
        const img = m.f(p);
        const answer = P(img);
        const [x, y] = p;
        let wrong: Wrong[];
        if (kind === 0) {
          const [dx, dy] = [img[0] - x, img[1] - y];
          wrong = [
            { value: P([x - dx, y + dy]), why: "Moving right adds to x and moving left subtracts from x. Check the direction of the left-right move.", step: 0 },
            { value: P([x + dx, y - dy]), why: "Moving up adds to y and moving down subtracts from y. Check the direction of the up-down move.", step: 1 },
            { value: P([x + dy, y + dx]), why: "The left-right move changes x and the up-down move changes y. Keep each amount with its own coordinate.", step: 0 },
            { value: P([x - dx, y - dy]), why: "Both moves went the wrong way. Right and up add, left and down subtract.", step: 0 },
          ];
        } else if (kind === 1) {
          const other = m === REFLECT_X ? REFLECT_Y : REFLECT_X;
          const keep = m === REFLECT_X ? "x" : "y";
          wrong = [
            { value: P(other.f(p)), why: `That flips across the other axis. Over the ${keep}-axis, the ${keep}-coordinate stays the same.`, step: 0 },
            { value: P(ROT_180.f(p)), why: "A reflection over one axis changes the sign of only one coordinate. Changing both is a 180° turn.", step: 1 },
            { value: P([y, x]), why: "A reflection over an axis never swaps the two coordinates. One keeps its value and the other changes sign.", step: 0 },
            { value: P([neg(y), neg(x)]), why: "A reflection over an axis keeps the coordinates in their places. Only one of them changes sign.", step: 0 },
          ];
        } else if (m === ROT_180) {
          wrong = [
            { value: P(REFLECT_X.f(p)), why: "A 180° turn changes the sign of both coordinates, not only y.", step: 1 },
            { value: P(REFLECT_Y.f(p)), why: "A 180° turn changes the sign of both coordinates, not only x.", step: 1 },
            { value: P([neg(y), neg(x)]), why: "A 180° turn keeps the coordinates in their places. Only quarter turns swap them.", step: 0 },
            { value: P(ROT_CCW.f(p)), why: "That is a quarter turn. A 180° turn is two quarter turns, so both signs change and nothing swaps.", step: 0 },
          ];
        } else {
          const other = m === ROT_CCW ? ROT_CW : ROT_CCW;
          wrong = [
            { value: P(other.f(p)), why: `That turns the point the other way. Check which rule goes with ${m === ROT_CCW ? "counterclockwise" : "clockwise"}.`, step: 0 },
            { value: P([y, x]), why: "Swapping the coordinates is only part of a quarter turn. One of them also changes sign.", step: 1 },
            { value: P(ROT_180.f(p)), why: "Changing both signs is a 180° turn. A 90° turn swaps the coordinates and changes one sign.", step: 0 },
            { value: P(REFLECT_X.f(p)), why: "That is a reflection over the x-axis. A 90° turn swaps the coordinates.", step: 0 },
          ];
        }
        const steps = [...m.steps(p), `${L}′ is ${answer}`];
        const hint =
          kind === 0
            ? "Right and left change x, up and down change y. Right and up add, left and down subtract."
            : kind === 1
              ? "Over the x-axis, x stays and y changes sign. Over the y-axis, y stays and x changes sign."
              : "180° turn: (x, y) goes to (-x, -y). 90° counterclockwise: (-y, x). 90° clockwise: (y, -x).";
        if (kind === 0 && randInt(0, 1) === 0) {
          // The same slide as a thing moving on a map grid.
          const thing = pick(["food truck", "delivery drone", "robot vacuum", "game character"]);
          const [dx, dy] = [img[0] - x, img[1] - y];
          const t = translation(dx, dy, "blocks");
          const story = [...t.steps(p), `the ${thing} ends at ${answer}`];
          const h = t.text.replace("translated (slid) ", "");
          return mcCard(`A ${thing} is at ${P(p)} on a map grid. It moves ${h}. Where is it now?`, hint, answer, wrong, story.join(" → "));
        }
        return mcCard(`Point ${L} at ${P(p)} is ${m.text}. Where is its image ${L}′ (the point after the move)?`, hint, answer, wrong, steps.join(" → "));
      }
      if (kind === 3) {
        // One coordinate after a quarter or half turn.
        const p = point();
        const m = pick([ROT_CCW, ROT_CW, ROT_CCW, ROT_CW, ROT_180]);
        const img = m.f(p);
        const axis = randInt(0, 1);
        const answer = img[axis];
        const name = axis === 0 ? "x" : "y";
        const steps = [...m.steps(p), `the ${name}-coordinate of ${L}′ is ${answer}`];
        const other = m === ROT_CCW ? ROT_CW : m === ROT_CW ? ROT_CCW : REFLECT_X;
        return numCard(
          `Point ${L} at ${P(p)} is ${m.text}. What is the ${name}-coordinate of its image ${L}′ (the point after the move)?`,
          "Find the whole image point first, then read off the coordinate asked for. 90° counterclockwise: (-y, x). 90° clockwise: (y, -x). 180°: (-x, -y).",
          answer,
          [
            trap(other.f(p)[axis], m === ROT_180 ? "A 180° turn changes the sign of both coordinates." : `That comes from turning the other way. Use the ${m === ROT_CCW ? "counterclockwise" : "clockwise"} rule.`, 0),
            trap(p[axis], m === ROT_180 ? "Every coordinate changes sign in a 180° turn." : "In a quarter turn the coordinates swap places, so the new value comes from the other coordinate.", 1),
            trap(neg(answer), "Check the sign. The rule says which coordinate changes sign.", 1),
          ],
          steps
        );
      }
      if (kind === 4) {
        // Which single move does this?
        const p = point();
        const m = pick(TURNS_AND_FLIPS);
        const img = m.f(p);
        const [x, y] = p;
        const seen =
          m === REFLECT_X
            ? `x stays ${x} and y changes sign`
            : m === REFLECT_Y
              ? `y stays ${y} and x changes sign`
              : m === ROT_180
                ? "both coordinates change sign and stay in place"
                : `the coordinates swap places and the new ${m === ROT_CCW ? "first" : "second"} one changes sign`;
        const rule =
          m === REFLECT_X
            ? "keeping x and changing the sign of y is a reflection over the x-axis"
            : m === REFLECT_Y
              ? "keeping y and changing the sign of x is a reflection over the y-axis"
              : m === ROT_180
                ? "(x, y) to (-x, -y) is a 180° rotation about the origin"
                : m === ROT_CCW
                  ? "(x, y) to (-y, x) is a 90° counterclockwise rotation about the origin"
                  : "(x, y) to (y, -x) is a 90° clockwise rotation about the origin";
        return mcCard(
          `Which single move (a slide, flip or turn) takes the point ${P(p)} to ${P(img)}?`,
          "Compare the two points. Did the coordinates swap places? Which signs changed?",
          m.noun,
          TURNS_AND_FLIPS.filter((o) => o !== m).map((o) => ({ value: o.noun, why: `${cap(o.noun)} sends ${P(p)} to ${P(o.f(p))}.`, step: 1 })),
          [`compare ${P(p)} with ${P(img)}: ${seen}`, rule, `the move is ${m.noun}`].join(" → ")
        );
      }
      if (kind === 5) {
        // Rigid moves keep lengths and angles.
        const m = pick([...TURNS_AND_FLIPS, translation(amount(), amount())]);
        if (randInt(0, 1) === 0) {
          const fixed = nz(9);
          let a = nz(9);
          let b = nz(9);
          while (Math.abs(a - b) < 2) b = nz(9);
          if (a > b) [a, b] = [b, a];
          const vertical = randInt(0, 1) === 0;
          const A: Pt = vertical ? [fixed, a] : [a, fixed];
          const B: Pt = vertical ? [fixed, b] : [b, fixed];
          const answer = b - a;
          const c = vertical ? "y" : "x";
          return numCard(
            `Segment AB runs from A${P(A)} to B${P(B)}. It is ${m.text}. How long is the image segment A′B′ (the segment after the move)?`,
            `A rigid move never stretches or shrinks a segment. Find the length of AB from the ${c}-values.`,
            answer,
            [
              a + b > 0 && trap(a + b, `Length is the distance between the ${c}-values, so subtract them, smaller from larger.`, 1),
              trap(Math.abs(b), "That is where B sits. The length runs from A to B, so subtract the two values.", 1),
              trap(2 * answer, "A rigid move keeps lengths exactly the same. It does not double them.", 0),
            ],
            [
              `${m.noun} is a rigid move, so it keeps every length the same`,
              `AB is ${vertical ? "vertical" : "horizontal"}, so its length is the difference of the ${c}-values: ${b} − ${par(a)} = ${answer}`,
              `A′B′ is ${answer} units long, the same as AB`,
            ]
          );
        }
        const a = randInt(20, 160);
        const names = pick(["ABC", "DEF", "PQR", "KLM", "XYZ"]);
        const turn = m === ROT_180 ? 180 : m === ROT_CCW || m === ROT_CW ? 90 : 0;
        return numCard(
          `Angle ${names} measures ${a}°. It is ${m.text}. What is the measure of its image, angle ${names.split("").join("′")}′ (the angle after the move)?`,
          "Translations, reflections and rotations move a shape without changing its size or its angles.",
          a,
          [
            trap(180 - a, "A rigid move keeps the angle exactly the same. It does not turn it into its supplement.", 0),
            turn > 0 && a + turn <= 360 && trap(a + turn, `Turning the whole angle by ${turn}° moves it without opening it any wider.`, 0),
            a < 90 && trap(90 - a, "A rigid move keeps the angle exactly the same. It does not turn it into its complement.", 0),
          ],
          [`${m.noun} is a rigid move, so it keeps every angle measure the same`, `angle ${names} measures ${a}°, so its image measures ${a}° too`]
        );
      }
      if (kind === 6) {
        // Two moves in a row.
        const p = point(7);
        const first = randInt(0, 2) === 0 ? translation(amount(), amount()) : pick(TURNS_AND_FLIPS);
        const second = pick(TURNS_AND_FLIPS.filter((o) => o !== first && !((o === ROT_CW && first === ROT_CCW) || (o === ROT_CCW && first === ROT_CW))));
        const [m1, m2] = randInt(0, 1) === 0 ? [first, second] : [second, first];
        const mid = m1.f(p);
        const end = m2.f(mid);
        const answer = P(end);
        const steps = [...m1.steps(p), ...m2.steps(mid), `${L}′ is ${answer}`];
        return mcCard(
          `Point ${L} at ${P(p)} is ${m1.text}, then ${m2.text}. Where is its image ${L}′ (the point after the moves)?`,
          "Do the first move and write down where the point lands. Then do the second move to that new point.",
          answer,
          [
            { value: P(mid), why: "That is where the first move leaves the point. The second move still has to happen.", step: 2 },
            { value: P(m1.f(m2.f(p))), why: "Do the moves in the order given. Here the order changes where the point ends up.", step: 0 },
            { value: P(m2.f(p)), why: "Start with the first move, then do the second move to where the point landed.", step: 0 },
            { value: P([neg(end[0]), end[1]]), why: "Check the sign of x after the second move.", step: 3 },
            { value: P([end[0], neg(end[1])]), why: "Check the sign of y after the second move.", step: 3 },
          ],
          steps.join(" → ")
        );
      }
      // The same translation applied to a new point.
      const p = point();
      const [dx, dy] = [amount(), amount()];
      let q = point();
      while (q[0] === p[0] && q[1] === p[1]) q = point();
      const img: Pt = [p[0] + dx, p[1] + dy];
      const answer = P([q[0] + dx, q[1] + dy]);
      return mcCard(
        `A translation (a slide) moves the point ${P(p)} to ${P(img)}. Where does the same translation move the point ${P(q)}?`,
        "Find how much x changes and how much y changes from the first point to its image. Then make the same changes to the new point.",
        answer,
        [
          { value: P([q[0] - dx, q[1] - dy]), why: "The change is image minus starting point. Subtracting the other way reverses the move.", step: 0 },
          { value: P([q[0] + dy, q[1] + dx]), why: "The change in x goes with x and the change in y goes with y.", step: 2 },
          { value: P([q[0] + img[0], q[1] + img[1]]), why: "Add the change in each coordinate, not the image's coordinates themselves.", step: 0 },
          { value: P([q[0] + dx, q[1] - dy]), why: "Check the sign of the change in y.", step: 1 },
        ],
        [
          `x changes by ${img[0]} − ${par(p[0])} = ${dx}`,
          `y changes by ${img[1]} − ${par(p[1])} = ${dy}`,
          `apply the same change to ${P(q)}: (${q[0]}${plusTerm(dx)}, ${q[1]}${plusTerm(dy)}) = ${answer}`,
        ].join(" → ")
      );
    }),

  "pa-angle-relationships": (seeds) =>
    fillToCount("pa-angle-relationships", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      const vertical = (a: number) =>
        numCard(
          `Two straight roads cross, making four angles. One angle measures ${a}°. What is the measure of the vertical angle, the angle directly across the crossing from it?`,
          "Vertical angles sit directly across from each other where two lines cross. They are always equal.",
          a,
          [
            trap(180 - a, "That is an angle next to it, which makes a straight line with it. The angle directly across is equal to it.", 0),
            a < 90 && trap(90 - a, "Vertical angles are equal. They do not add up to 90°.", 1),
          ],
          ["vertical angles sit directly across from each other where two lines cross", "vertical angles are always equal", `the vertical angle measures ${a}°`]
        );
      const linearPair = (a: number) =>
        numCard(
          `Two straight roads cross, making four angles. One angle measures ${a}°. What is the measure of an angle right next to it, sharing one side?`,
          "Two angles side by side on a straight line make a straight angle, 180°.",
          180 - a,
          [
            trap(a, "That is the angle directly across. The angle next to it shares a side and fills the rest of the straight line.", 0),
            a < 90 && trap(90 - a, "Angles that make a straight line add to 180°, not 90°.", 1),
            trap(360 - a, "Only two angles make the straight line, so they add to 180°. All four angles together add to 360°.", 1),
          ],
          ["the two angles sit side by side on one of the straight lines", "angles that make a straight line are supplementary: they add to 180°", `180 − ${a} = ${180 - a}`]
        );
      if (kind === 0) return vertical(crossingAngle());
      if (kind === 1) return linearPair(crossingAngle());
      if (kind === 2) {
        const comp = randInt(0, 1) === 0;
        const total = comp ? 90 : 180;
        const a = comp ? randInt(8, 82) : randInt(15, 165);
        if (a * 2 === total) return vertical(crossingAngle());
        const [P1, P2] = pick([["A", "B"], ["C", "D"], ["P", "Q"], ["M", "N"], ["J", "K"], ["S", "T"]]);
        const ans = total - a;
        return numCard(
          `Angles ${P1} and ${P2} are ${comp ? "complementary (together they make a right angle)" : "supplementary (together they make a straight line)"}. Angle ${P1} measures ${a}°. What is the measure of angle ${P2}?`,
          "Complementary angles add to 90°. Supplementary angles add to 180°.",
          ans,
          [
            comp ? trap(180 - a, "Complementary angles add to 90°. Supplementary ones add to 180°.", 0) : a < 90 && trap(90 - a, "Supplementary angles add to 180°. Complementary ones add to 90°.", 0),
            trap(a, "The two angles are equal only when each is half the total. Subtract from the total instead.", 1),
            trap(total + a, "The two angles add to the total, so subtract the known angle from it.", 1),
          ],
          [comp ? "complementary angles add to 90°" : "supplementary angles add to 180°", `angle ${P2} = ${total} − ${a}`, `${total} − ${a} = ${ans}`]
        );
      }
      if (kind === 3) {
        const a = randInt(20, 90);
        const b = randInt(20, 150 - a);
        const ans = 180 - a - b;
        return numCard(
          `Three angles sit side by side along a straight line, with no gaps or overlaps. Two of them measure ${a}° and ${b}°. What does the third angle measure?`,
          "Angles that fill a straight line add to 180°.",
          ans,
          [
            trap(360 - a - b, "A straight line is 180°. A full turn is 360°.", 0),
            trap(a + b, "That is the two known angles together. Subtract it from 180°.", 2),
            trap(180 - a, "All three angles fill the straight line together, so take both known angles away from 180°.", 1),
          ],
          ["angles that fill a straight line add to 180°", `the two known angles: ${a} + ${b} = ${a + b}`, `180 − ${a + b} = ${ans}`]
        );
      }
      if (kind === 4) {
        const rel = pick(Object.keys(PAIRS));
        const [k1, k2] = pick(PAIRS[rel]);
        const [first, second] = randInt(0, 1) === 0 ? [k1, k2] : [k2, k1];
        const a = crossingAngle();
        const equal = rel !== "same-side interior";
        const ans = equal ? a : 180 - a;
        const [l1, l2, cross] = pick([["Oak", "Pine", "Elm"], ["Maple", "Cedar", "Main"], ["Lake", "Hill", "River"], ["First", "Second", "Park"]]);
        return numCard(
          `${l1} and ${l2} Streets are parallel. ${cross} Road crosses both (a transversal). Angles ${first} and ${second} are ${rel} angles: ${PAIR_GLOSS[rel](cross)}. Angle ${first} is ${a}°. What is angle ${second}?`,
          "With parallel lines, corresponding, alternate interior and alternate exterior angles are equal. Same-side interior angles add to 180°.",
          ans,
          [
            equal ? trap(180 - a, `With parallel lines, ${rel} angles are equal. The pairs that add to 180° are the same-side interior ones.`, 1) : trap(a, "Same-side interior angles are not equal. With parallel lines they add to 180°.", 1),
            a < 90 && trap(90 - a, "No pair of angles made by a transversal adds to 90°. They are equal or they add to 180°.", 1),
          ],
          [
            PAIR_RULE[`${rel} angles`],
            equal ? `when the lines are parallel, ${rel} angles are equal` : "when the lines are parallel, same-side interior angles add to 180°",
            equal ? `angle ${second} = ${a}°` : `angle ${second} = 180 − ${a} = ${ans}°`,
          ]
        );
      }
      if (kind === 5) {
        const [desc, name] = pick(PAIR_DESCRIPTIONS);
        return mcCard(
          `Two parallel lines are cut by a transversal (a line crossing both). Two of the angles are ${desc}. What kind of angle pair are they?`,
          "Ask two questions: are the angles between the parallel lines or outside them, and are they on the same side of the transversal or opposite sides?",
          name,
          PAIR_NAMES.filter((n) => n !== name).map((n) => ({ value: n, why: `${cap(PAIR_RULE[n])}. These two are ${desc}.`, step: 1 })),
          [`the angles are ${desc}`, PAIR_RULE[name], `so they are ${name}`].join(" → ")
        );
      }
      if (kind === 6) {
        // Solve for x in two angles that are equal or add to a total.
        const RELS: { phrase: string; total: number }[] = [
          { phrase: "vertical angles (directly across from each other where two lines cross)", total: 0 },
          { phrase: "alternate interior angles (between two parallel lines, on opposite sides of the line crossing them)", total: 0 },
          { phrase: "corresponding angles (in the same spot at each of the two crossings of parallel lines)", total: 0 },
          { phrase: "a linear pair, side by side on a straight line", total: 180 },
          { phrase: "same-side interior angles (between two parallel lines, on the same side of the line crossing them)", total: 180 },
          { phrase: "complementary (together they make a right angle)", total: 90 },
        ];
        const r = pick(RELS);
        const x = randInt(4, 25);
        const a1 = randInt(2, 6);
        const a2 = r.total === 0 ? randInt(1, a1 - 1) : randInt(1, 5);
        const A = r.total === 90 ? randInt(25, 65) : randInt(35, 145);
        const B = r.total === 0 ? A : r.total - A;
        const b1 = A - a1 * x;
        const b2 = B - a2 * x;
        if (b1 === 0 || b2 === 0) return linearPair(A);
        const e1 = ex(a1, b1);
        const e2 = ex(a2, b2);
        let steps: string[];
        const wrongs: (Trap | false)[] = [];
        if (r.total === 0) {
          const d = a1 - a2;
          steps = [`these angles are equal, so ${e1} = ${e2}`, `move the x terms to one side and the numbers to the other: ${coef(d)} = ${b2} − ${par(b1)}`, `${coef(d)} = ${b2 - b1}`, d === 1 ? `x = ${x}` : `divide by ${d}: x = ${x}`];
          const xs = (180 - b1 - b2) / (a1 + a2);
          if (Number.isInteger(xs) && xs > 0) wrongs.push(trap(xs, "These angles are equal. Set the two expressions equal to each other, not adding to 180°.", 0));
        } else {
          const sa = a1 + a2;
          steps = [`these angles add to ${r.total}°, so (${e1}) + (${e2}) = ${r.total}`, `combine like terms: ${ex(sa, b1 + b2)} = ${r.total}`, `${coef(sa)} = ${r.total} − ${par(b1 + b2)} = ${r.total - b1 - b2}`, `divide by ${sa}: x = ${x}`];
          if (a1 !== a2) {
            const xe = (b2 - b1) / (a1 - a2);
            if (Number.isInteger(xe) && xe > 0) wrongs.push(trap(xe, `These angles add to ${r.total}°. They are not equal to each other.`, 0));
          }
          const xo = (r.total + b1 + b2) / sa;
          if (Number.isInteger(xo)) wrongs.push(trap(xo, "When the number term moves to the other side, its sign changes.", 2));
        }
        wrongs.push(trap(A, "That is the size of an angle. The question asks for x.", 3));
        wrongs.push(trap(-x, "Check the signs as the terms move across the equals sign.", 2));
        return numCard(
          `Two angles are ${r.phrase}. One measures (${e1})° and the other measures (${e2})°. Find x.`,
          r.total === 0 ? "These two angles are equal. Set the expressions equal and solve for x." : `These two angles add to ${r.total}°. Add the expressions, set the sum equal to ${r.total}, and solve.`,
          x,
          wrongs,
          steps
        );
      }
      // All four angles around a crossing.
      const a = crossingAngle();
      const b = 180 - a;
      const answer = `${a}°, ${b}°, ${a}°, ${b}°`;
      return mcCard(
        `Two straight roads cross. One of the four angles measures ${a}°. Going around the point, starting at that angle, which list gives all four angles?`,
        "Neighbors around the point add to 180°. Angles across from each other are equal.",
        answer,
        [
          { value: `${a}°, ${a}°, ${b}°, ${b}°`, why: "Equal angles sit across from each other, so going around the point the two sizes take turns.", step: 1 },
          ...(a < 90 ? [{ value: `${a}°, ${90 - a}°, ${a}°, ${90 - a}°`, why: "Neighbors make a straight line, so they add to 180°, not 90°.", step: 0 }] : []),
          { value: `${a}°, ${360 - a}°, ${a}°, ${360 - a}°`, why: "Two neighbors make a straight line, 180°. All four together make 360°.", step: 0 },
          { value: `${a}°, ${b}°, ${b}°, ${a}°`, why: "The angle across from the first one is third on the way around, and it equals the first.", step: 1 },
        ],
        [`each neighbor of the ${a}° angle makes a straight line with it: 180 − ${a} = ${b}`, "the angle across from each angle is vertical to it, so it is equal", `going around: ${answer}`].join(" → ")
      );
    }),

  "pa-triangle-angles": (seeds) =>
    fillToCount("pa-triangle-angles", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      const tri = pick(["ABC", "DEF", "PQR", "JKL", "XYZ", "RST"]);
      const [V1, V2, V3] = tri.split("");
      const scene = pick(["triangular sail", "triangular garden bed", "triangular roof end", "triangular road sign", "triangular pennant"]);
      const third = (a: number, b: number, named: boolean) =>
        numCard(
          named ? `In triangle ${tri}, angle ${V1} measures ${a}° and angle ${V2} measures ${b}°. What is the measure of angle ${V3}?` : `A ${scene} has two corners that measure ${a}° and ${b}°. What does its third corner measure?`,
          "The three angles inside any triangle add to 180°.",
          180 - a - b,
          [
            trap(360 - a - b, "The angles of a triangle add to 180°. 360° is a full turn.", 0),
            trap(a + b, "That is the two known angles together. Subtract it from 180°.", 2),
            a + b < 90 && trap(90 - a - b, "Only a right triangle's two small angles add to 90°. All three angles add to 180°.", 0),
          ],
          ["the three angles of a triangle add to 180°", `the two known angles: ${a} + ${b} = ${a + b}`, `180 − ${a + b} = ${180 - a - b}`]
        );
      const exterior = (a: number, b: number) =>
        numCard(
          `In triangle ${tri}, angle ${V1} measures ${a}° and angle ${V2} measures ${b}°. Side ${V2}${V3} is extended past ${V3}, making an exterior angle at ${V3} (the angle outside the triangle). What does that exterior angle measure?`,
          "An exterior angle of a triangle equals the two inside angles that are not next to it, added together.",
          a + b,
          [
            trap(180 - a - b, `That is the inside angle at ${V3}. The exterior angle sits next to it on the straight line.`, 2),
            trap(360 - a - b, "The exterior angle and the inside angle next to it make a straight line, 180°, not a full turn.", 0),
            a !== b && trap(Math.abs(a - b), "The two far angles are added, not subtracted.", 1),
          ],
          [`the exterior angle at ${V3} equals the two inside angles far from it, ${V1} and ${V2}`, `${a} + ${b} = ${a + b}`, `the exterior angle measures ${a + b}°`]
        );
      if (kind === 0) {
        const a = randInt(20, 100);
        return third(a, randInt(15, 160 - a), false);
      }
      if (kind === 1) {
        const a = randInt(20, 85);
        return exterior(a, randInt(20, 150 - a));
      }
      if (kind === 2) {
        const a = randInt(20, 80);
        const e = randInt(a + 20, 170);
        const b = e - a;
        return numCard(
          `In triangle ${tri}, side ${V2}${V3} is extended past ${V3}. The exterior angle at ${V3} (outside the triangle) measures ${e}°, and angle ${V1} measures ${a}°. What is the measure of angle ${V2}?`,
          "The exterior angle equals the two far inside angles added together. One of them is known.",
          b,
          [
            trap(180 - e, `That is the inside angle at ${V3}, next to the exterior angle. The question asks for angle ${V2}.`, 0),
            trap(a + e, "The exterior angle is the sum of the far angles, so subtract the known one from it.", 1),
            trap(180 - a, "Two angles of the triangle are unknown here. Use the exterior angle instead of 180°.", 0),
          ],
          [`the exterior angle at ${V3} equals angle ${V1} + angle ${V2}`, `so angle ${V2} = ${e} − ${a}`, `${e} − ${a} = ${b}`]
        );
      }
      if (kind === 3) {
        // Angles written with x, adding to 180.
        const x = randInt(5, 30);
        const a1 = randInt(1, 4);
        const a2 = randInt(1, 4);
        const A = randInt(30, 80);
        const B = randInt(25, 145 - A);
        const C = 180 - A - B;
        const a3 = randInt(0, 1);
        const b1 = A - a1 * x;
        const b2 = B - a2 * x;
        const b3 = C - a3 * x;
        if (b1 === 0 || b2 === 0 || b3 === 0) return third(A, B, false);
        const [e1, e2] = [ex(a1, b1), ex(a2, b2)];
        const e3 = a3 === 0 ? `${b3}` : ex(a3, b3);
        const shown = a3 === 0 ? `${b3}°` : `(${e3})°`;
        const sa = a1 + a2 + a3;
        const sb = b1 + b2 + b3;
        const xs = (360 - sb) / sa;
        const xo = (180 + sb) / sa;
        return numCard(
          `The corners of a ${scene} measure (${e1})°, (${e2})° and ${shown}. Find x.`,
          "Add the three angles, set the sum equal to 180°, and solve for x.",
          x,
          [
            Number.isInteger(xs) && trap(xs, "The angles of a triangle add to 180°, not 360°.", 0),
            Number.isInteger(xo) && trap(xo, "When the number term moves to the other side, its sign changes.", 2),
            trap(A, "That is the size of one angle. The question asks for x.", 3),
          ],
          [`the angles add to 180°: (${e1}) + (${e2}) + ${a3 === 0 ? e3 : `(${e3})`} = 180`, `combine like terms: ${ex(sa, sb)} = 180`, `${coef(sa)} = 180 − ${par(sb)} = ${180 - sb}`, `divide by ${sa}: x = ${x}`]
        );
      }
      if (kind === 4) {
        const v = randInt(0, 2);
        if (v === 0) {
          let a = randInt(12, 78);
          if (a === 45) a = 44;
          return numCard(
            `A ladder leans on a wall, making a right triangle with the wall and the ground. The ladder makes a ${a}° angle with the ground. What angle does it make with the wall?`,
            "A right triangle has a 90° angle, so its other two angles add to 90°.",
            90 - a,
            [
              trap(180 - a, "The right angle uses 90° of the 180°. Take the known angle away from what is left.", 0),
              trap(a, "The other two angles are equal only when each is 45°. Subtract from 90°.", 2),
              trap(270 - a, "All three angles add to 180°, and one of them is the 90° right angle.", 1),
            ],
            ["the three angles add to 180° and one of them is 90°", "so the other two angles add to 180 − 90 = 90°", `90 − ${a} = ${90 - a}`]
          );
        }
        if (v === 1) {
          let t = randInt(10, 80) * 2;
          if (t === 60) t = 64;
          const base = (180 - t) / 2;
          return numCard(
            `A triangular roof end has two equal sides, so the two angles at the bottom (the base angles) are equal. The angle at the top measures ${t}°. What does each base angle measure?`,
            "Take the top angle away from 180°. The two base angles share what is left equally.",
            base,
            [
              trap(180 - t, "That is both base angles together. Split it between the two equal angles.", 2),
              trap(t, "The base angles equal each other. The top angle can be a different size.", 0),
              trap((360 - t) / 2, "The angles of a triangle add to 180°, not 360°.", 1),
            ],
            ["the two base angles are equal, and all three angles add to 180°", `the two base angles together: 180 − ${t} = ${180 - t}`, `each base angle: ${180 - t} ÷ 2 = ${base}`]
          );
        }
        let b = randInt(20, 85);
        if (b === 60) b = 61;
        return numCard(
          `A triangular roof end is isosceles, so its two base angles are equal. Each base angle measures ${b}°. What does the top angle measure?`,
          "The two base angles are equal. Add them, then take that from 180°.",
          180 - 2 * b,
          [
            trap(180 - b, "There are two base angles. Take both of them away from 180°.", 1),
            trap(b, "Only the base angles are equal. The third angle is whatever is left of 180°.", 0),
            trap(2 * b, "That is the two base angles together. Subtract it from 180°.", 2),
          ],
          [`the two base angles are equal: ${b} + ${b} = ${2 * b}`, "the three angles add to 180°", `180 − ${2 * b} = ${180 - 2 * b}`]
        );
      }
      if (kind === 5) {
        // Which pair could be the other two angles?
        const a = randInt(30, 110);
        const rest = 180 - a;
        const pair = (sum: number): [number, number] => {
          const x = randInt(10, sum - 10);
          return [x, sum - x];
        };
        const txt = (t: number[]) => t.map((v) => `${v}°`).join(" and ");
        const right = pair(rest);
        const answer = txt(right);
        const wrong: Wrong[] = [
          ...[pick([10, -10]), pick([20, -20]), 30].map((o) => ({ value: txt(pair(rest + o)), why: `These two add to ${rest + o}°. With the ${a}° angle, all three must add to exactly 180°.`, step: 1 })),
          { value: txt(pair(180)), why: `These two add to 180° on their own, leaving no room for the ${a}° angle.`, step: 0 },
        ];
        return mcCard(
          `A ${scene} has one corner of ${a}°. Which pair could be its other two corners?`,
          "All three angles add to 180°. Find what the other two must add to, then check each pair.",
          answer,
          [wrong[3], wrong[0], wrong[1], wrong[2]],
          ["the three angles of a triangle add to 180°", `so the other two angles add to 180 − ${a} = ${rest}`, `${right[0]} + ${right[1]} = ${rest}, so the pair is ${answer}`].join(" → ")
        );
      }
      if (kind === 6) {
        // Exterior angle with x.
        const x = randInt(5, 25);
        const a1 = randInt(1, 3);
        const a2 = randInt(1, 3);
        const ca = randInt(1, 2);
        const a3 = a1 + a2 + ca;
        const A = randInt(25, 70);
        const B = randInt(25, 150 - A);
        const E = A + B;
        const b1 = A - a1 * x;
        const b2 = B - a2 * x;
        const b3 = E - a3 * x;
        if (b1 === 0 || b2 === 0 || b3 === 0) return exterior(A, B);
        const [e1, e2, e3] = [ex(a1, b1), ex(a2, b2), ex(a3, b3)];
        const cb = b1 + b2 - b3;
        const xs = (180 - b1 - b2 - b3) / (a1 + a2 + a3);
        return numCard(
          `In triangle ${tri}, the exterior angle at ${V3} measures (${e3})°. The two inside angles far from ${V3}, angles ${V1} and ${V2}, measure (${e1})° and (${e2})°. Find x.`,
          "The exterior angle equals the two far inside angles added together. Set up that equation and solve for x.",
          x,
          [
            Number.isInteger(xs) && xs > 0 && trap(xs, "The exterior angle equals the far angles added together. The three of them do not add to 180°.", 0),
            trap(E, "That is the size of the exterior angle. The question asks for x.", 3),
            trap(-x, "Check the signs as the terms move across the equals sign.", 2),
          ],
          [
            `exterior angle = sum of the two far angles: ${e3} = (${e1}) + (${e2})`,
            `combine the right side: ${e3} = ${ex(a1 + a2, b1 + b2)}`,
            `move the x terms to one side and the numbers to the other: ${coef(ca)} = ${cb}`,
            ca === 1 ? `x = ${x}` : `divide by ${ca}: x = ${x}`,
          ]
        );
      }
      // Angles in a ratio.
      const [p, q, r] = pick([
        [1, 2, 3],
        [2, 3, 4],
        [1, 2, 6],
        [2, 3, 5],
        [1, 3, 5],
        [3, 4, 5],
        [1, 4, 7],
        [2, 5, 8],
        [4, 5, 6],
        [1, 2, 9],
        [3, 5, 7],
        [5, 6, 7],
        [1, 5, 9],
        [2, 7, 9],
      ]);
      const s = p + q + r;
      const unit = 180 / s;
      const largest = randInt(0, 1) === 0;
      const parts = largest ? r : p;
      const ans = parts * unit;
      return numCard(
        `The three angles of a triangular banner are in the ratio ${p} : ${q} : ${r}, so they are ${p} parts, ${q} parts and ${r} parts of the same size. What is the measure of the ${largest ? "largest" : "smallest"} angle?`,
        "Add the ratio numbers to get the number of equal parts. All the parts together make 180°.",
        ans,
        [
          trap(unit, `That is one part. The ${largest ? "largest" : "smallest"} angle is ${parts} part${parts === 1 ? "" : "s"}.`, 2),
          trap((360 / s) * parts, "The parts share 180°, the angle sum of a triangle, not 360°.", 0),
          trap(parts, "The ratio number counts parts. Multiply it by the size of one part.", 2),
        ],
        [`${p} + ${q} + ${r} = ${s} equal parts make 180°`, `one part = 180 ÷ ${s} = ${unit}°`, `the ${largest ? "largest" : "smallest"} angle is ${parts} part${parts === 1 ? "" : "s"}: ${parts} × ${unit} = ${ans}`]
      );
    }),
};
