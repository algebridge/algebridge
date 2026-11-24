import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, fillToCount, fmtNum, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/*
 * Geometry, Solid Geometry (scope and order of Illustrative Mathematics
 * Geometry Unit 5, written in our own words). Every card is text only: the
 * solid, its sizes and the cut or spin are all said in words.
 *
 * π convention, per template: "Use 3.14 for π and round to the nearest
 * tenth." (numeric, decimalPlaces 1) or "Leave your answer in terms of π."
 * (multiple choice, choices like "48π").
 */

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
    if (!c.value || sameChoice(c.value, answer)) continue;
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

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | null)[], steps: string[], decimalPlaces?: number): PracticeProblem {
  const p: PracticeProblem = {
    id: "",
    type: "numeric",
    prompt,
    hint,
    answer,
    // A wrong value that is not whole is shown to three places at most.
    traps: trapsFor(answer, traps.map((t) => (t && typeof t.value === "number" ? { ...t, value: Math.round(t.value * 1000) / 1000 } : t))),
    explanation: steps.join(" → "),
  };
  if (decimalPlaces !== undefined) p.decimalPlaces = decimalPlaces;
  return p;
}

/** Rounded to the nearest tenth, half up, the way a student rounds. */
const r1 = (v: number) => Math.round(v * 10 + 1e-9) / 10;
/** A tenth written out: 113 → "113.0". */
const t1 = (v: number) => r1(v).toFixed(1);
/** k times π as a choice: 48 → "48π", 1 → "π". */
const piText = (k: number) => (k === 1 ? "π" : `${fmtNum(k)}π`);
/** A π-choice only when its number in front is whole (a wrong answer like "6.6667π" reads as junk). */
const piWrong = (k: number, why: string, step: number): Wrong => ({ value: Number.isInteger(k) && k > 0 ? piText(k) : "", why, step });

const USE_314 = "Use 3.14 for π and round to the nearest tenth.";
const IN_PI = "Leave your answer in terms of π.";

/* ── Cross sections ─────────────────────────────────────────────────────── */

type Slice = { solid: string; cut: string; answer: string; steps: string[]; wrong: Wrong[] };
type Asked = { prompt: string; answer: string; steps: string[]; wrong: Wrong[]; hint: string };

/** A solid, with sizes, in words, and one flat cut. Each solid is named exactly, so the cut can be read. */
function sliceCase(): Slice {
  const which = randInt(0, 16);
  const n = randInt(3, 12);
  if (which <= 3) {
    const solid = pick([`A cube of cheese with edges ${n} centimeters long`, `A wooden cube with edges ${n} inches long`]);
    if (which === 0)
      return {
        solid,
        cut: "is sliced by a flat cut parallel to one of its faces",
        answer: "square",
        steps: ["every face of a cube is a square, and all its edges are the same length", "a cut parallel to a face makes a copy of that face", "the cross section is a square"],
        wrong: [
          { value: "triangle", why: "A triangle comes from a slanted cut near a corner. A cut parallel to a face copies the face.", step: 1 },
          { value: "hexagon", why: "A hexagon needs a tilted cut that crosses all six faces. This cut runs parallel to one face.", step: 1 },
          { value: "trapezoid", why: "The cut is parallel to a face, so its sides are as long as the cube's edges, all equal.", step: 0 },
        ],
      };
    if (which === 1)
      return {
        solid,
        cut: "is cut corner to corner, through one top edge and the bottom edge farthest from it",
        answer: "rectangle",
        steps: [
          "the cut runs along two parallel edges of the cube, so two sides of the cross section are edges",
          "the other two sides run across faces from corner to corner, along diagonals, which are longer than an edge",
          "four right angles with two short sides and two long sides: the cross section is a rectangle",
        ],
        wrong: [
          { value: "square", why: "Two sides are edges of the cube, and the other two are diagonals of faces, which are longer. The sides are not all equal.", step: 1 },
          { value: "triangle", why: "The cut runs along two whole edges, so it has four sides.", step: 0 },
          { value: "hexagon", why: "This cut only crosses four faces of the cube, so it has four sides.", step: 0 },
        ],
      };
    if (which === 2)
      return {
        solid,
        cut: "has one corner sliced off by a flat cut through the three corners next to it",
        answer: "triangle",
        steps: ["three faces meet at the corner being cut off", "the cut crosses each of those three faces once, so it has three sides", "the cross section is a triangle"],
        wrong: [
          { value: "square", why: "The cut only crosses the three faces around one corner, so it has three sides.", step: 1 },
          { value: "hexagon", why: "A hexagon needs a cut that crosses all six faces. This one crosses three.", step: 1 },
          { value: "rectangle", why: "Count the faces the cut crosses: three faces meet at a corner, so three sides.", step: 0 },
        ],
      };
    return {
      solid,
      cut: "is sliced by a tilted flat cut through the midpoints of six of its edges, crossing all six faces",
      answer: "hexagon",
      steps: ["each face the cut crosses gives the cross section one side", "the cut crosses all six faces of the cube", "six sides: the cross section is a hexagon"],
      wrong: [
        { value: "square", why: "A square comes from a cut parallel to a face, which crosses only four faces. This cut crosses all six.", step: 1 },
        { value: "triangle", why: "A triangle comes from slicing off a corner, which crosses three faces. This cut crosses six.", step: 1 },
        { value: "pentagon", why: "Count the faces the cut crosses: all six, so six sides.", step: 2 },
      ],
    };
  }
  if (which === 4) {
    const a = randInt(2, 6);
    const b = randInt(7, 12);
    const c = randInt(2, 10);
    const solid = pick([`A block of tofu shaped like a rectangular prism, ${a} by ${b} by ${c} centimeters`, `A brick shaped like a rectangular prism, ${a} by ${b} by ${c} inches`]);
    return {
      solid,
      cut: `is sliced by a flat cut parallel to its ${a} by ${b} face`,
      answer: "rectangle",
      steps: [`the ${a} by ${b} face is a rectangle with unequal sides`, "a cut parallel to a face makes a copy of that face", "the cross section is a rectangle"],
      wrong: [
        { value: "square", why: `A square needs four equal sides. The face being copied is ${a} by ${b}.`, step: 0 },
        { value: "triangle", why: "A triangle comes from slicing off a corner. A cut parallel to a face copies the face.", step: 1 },
        { value: "trapezoid", why: "A cut parallel to a face copies it exactly, with the same right angles.", step: 1 },
      ],
    };
  }
  if (which <= 7) {
    const r = randInt(2, 8);
    let h = randInt(3, 20);
    if (h === 2 * r) h += 1;
    const solid = pick([`A candle shaped like a cylinder, with radius ${r} centimeters and height ${h} centimeters`, `A can shaped like a cylinder, with radius ${r} inches and height ${h} inches`]);
    if (which === 5)
      return {
        solid,
        cut: "is sliced by a flat cut parallel to its base",
        answer: "circle",
        steps: ["the base of a cylinder is a circle", "a cut parallel to the base makes a copy of the base", "the cross section is a circle"],
        wrong: [
          { value: "ellipse", why: "An ellipse comes from a slanted cut. A cut parallel to the base copies the base exactly.", step: 1 },
          { value: "rectangle", why: "A rectangle comes from a cut straight down through the cylinder. This cut runs across it, parallel to the base.", step: 1 },
          { value: "triangle", why: "A cylinder has no corners to make a triangle. Look at the base it copies.", step: 0 },
        ],
      };
    if (which === 6)
      return {
        solid,
        cut: "is cut straight down through the center of its top and its bottom",
        answer: "rectangle",
        steps: [
          `the cut goes across the top along a diameter, ${2 * r} long, and the same across the bottom`,
          `its other two sides run straight down the side of the cylinder, ${h} long`,
          "four sides that meet at right angles: the cross section is a rectangle",
        ],
        wrong: [
          { value: "circle", why: "A circle comes from a cut parallel to the base. This cut goes straight down, top to bottom.", step: 0 },
          { value: "triangle", why: "A triangle needs a point at the top, like a cone has. A cylinder is as wide at the top as at the bottom.", step: 1 },
          { value: "ellipse", why: "An ellipse comes from a slanted cut through the curved side. This cut goes straight down.", step: 1 },
        ],
      };
    return {
      solid,
      cut: "is sliced by a slanted flat cut that crosses only the curved side",
      answer: "ellipse",
      steps: ["a cut parallel to the base would give a circle", "tilting the cut stretches that circle longer in one direction", "the cross section is an ellipse (an oval)"],
      wrong: [
        { value: "circle", why: "A circle needs the cut parallel to the base. A slanted cut stretches it.", step: 1 },
        { value: "rectangle", why: "A rectangle comes from a cut straight down through the top and bottom. This cut misses both.", step: 0 },
        { value: "triangle", why: "The edge of this cut runs around the curved side, so it has no straight sides at all.", step: 2 },
      ],
    };
  }
  if (which <= 10) {
    const r = randInt(2, 8);
    const h = randInt(3, 15);
    const solid = pick([`A solid cone of modeling clay, with radius ${r} centimeters and height ${h} centimeters`, `A paperweight shaped like a cone, with radius ${r} inches and height ${h} inches`]);
    if (which === 8)
      return {
        solid,
        cut: "is sliced by a flat cut parallel to its base",
        answer: "circle",
        steps: ["the base of a cone is a circle", "a cut parallel to the base gives a smaller copy of the base", "the cross section is a circle"],
        wrong: [
          { value: "triangle", why: "A triangle comes from a cut straight down through the tip. This cut runs across, parallel to the base.", step: 1 },
          { value: "ellipse", why: "An ellipse comes from a slanted cut. A cut parallel to the base gives a true circle.", step: 1 },
          { value: "square", why: "A cone's base is round. A slice parallel to it is round too.", step: 0 },
        ],
      };
    if (which === 9)
      return {
        solid,
        cut: "is cut straight down through the tip and the center of the base",
        answer: "triangle",
        steps: [`the cut crosses the base along a diameter, ${2 * r} long`, "from both ends of that diameter, the cut runs up the side to the tip", "three straight sides: the cross section is a triangle"],
        wrong: [
          { value: "circle", why: "A circle comes from a cut parallel to the base. This cut stands straight up through the tip.", step: 0 },
          { value: "rectangle", why: "The sides of the cut meet at the tip, so there is no fourth side at the top.", step: 1 },
          { value: "ellipse", why: "An ellipse comes from a slanted cut through the curved side only. This cut goes through the tip.", step: 1 },
        ],
      };
    return {
      solid,
      cut: "is sliced by a slanted flat cut that crosses only the curved side",
      answer: "ellipse",
      steps: ["a cut parallel to the base would give a circle", "tilting the cut, while it still misses the base, stretches that circle in one direction", "the cross section is an ellipse (an oval)"],
      wrong: [
        { value: "circle", why: "A circle needs the cut parallel to the base. A slanted cut stretches it.", step: 1 },
        { value: "triangle", why: "A triangle comes from a cut through the tip. This cut stays on the curved side.", step: 0 },
        { value: "rectangle", why: "A cone has no straight edges going around it, so a cut on the curved side has no straight sides.", step: 2 },
      ],
    };
  }
  if (which <= 12) {
    const s = randInt(3, 12);
    const h = randInt(3, 15);
    const solid = pick([`A glass paperweight shaped like a square pyramid, base edges ${s} centimeters`, `A clay model shaped like a square pyramid, base edges ${s} inches`]);
    if (which === 11)
      return {
        solid,
        cut: "is sliced by a flat cut parallel to its base",
        answer: "square",
        steps: ["the base of a square pyramid is a square", "a cut parallel to the base gives a smaller copy of the base", "the cross section is a square"],
        wrong: [
          { value: "triangle", why: "Triangles come from cuts through the top point. This cut runs across, parallel to the base.", step: 1 },
          { value: "trapezoid", why: "A trapezoid comes from a cut straight down that misses the top point. This one is parallel to the base.", step: 1 },
          { value: "pentagon", why: "A slice parallel to the base copies the base, which has four sides.", step: 0 },
        ],
      };
    return {
      solid,
      cut: "is cut straight down through the top point, parallel to one edge of the base",
      answer: "triangle",
      steps: ["the cut crosses the base in a straight line", "from both ends of that line, the cut runs up the faces to the top point", "three straight sides: the cross section is a triangle"],
      wrong: [
        { value: "square", why: "A square comes from a cut parallel to the base. This one stands straight up through the top point.", step: 0 },
        { value: "trapezoid", why: "A trapezoid would need a flat top. This cut goes through the top point, so its sides meet there.", step: 1 },
        { value: "rectangle", why: "The sides of this cut meet at the top point, so there is no fourth side.", step: 1 },
      ],
    };
  }
  if (which <= 14) {
    const b = randInt(2, 8);
    const L = randInt(9, 20);
    const solid = pick([
      `A wedge of cheese shaped like a triangular prism`,
      `A wooden doorstop shaped like a triangular prism`,
    ]);
    if (which === 13)
      return {
        solid,
        cut: "is sliced by a flat cut parallel to its triangle ends",
        answer: "triangle",
        steps: ["the two ends of a triangular prism are matching triangles", "a cut parallel to the ends makes a copy of an end", "the cross section is a triangle"],
        wrong: [
          { value: "rectangle", why: "A rectangle comes from a cut parallel to a rectangular face. This one is parallel to the triangle ends.", step: 1 },
          { value: "square", why: "The cut copies a triangle end, which has three sides.", step: 0 },
          { value: "trapezoid", why: "A cut parallel to the ends copies an end exactly, three sides and all.", step: 1 },
        ],
      };
    return {
      solid,
      cut: "is sliced along its length by a flat cut parallel to one of its rectangular faces",
      answer: "rectangle",
      steps: ["the side faces of a prism are rectangles that run its whole length", "a cut parallel to one of them runs the whole length too, with straight ends", "the cross section is a rectangle"],
      wrong: [
        { value: "triangle", why: "A triangle comes from a cut parallel to the ends. This one is parallel to a rectangular face.", step: 0 },
        { value: "trapezoid", why: "The cut is parallel to a rectangular face and runs straight along the prism, so its corners are right angles.", step: 1 },
        { value: "hexagon", why: "This cut crosses four faces: two side faces and the two ends. Four sides.", step: 1 },
      ],
    };
  }
  if (which === 15) {
    const L = randInt(12, 20);
    return {
      solid: `A pencil shaped like a hexagonal prism, ${L} centimeters long`,
      cut: "is cut straight across, parallel to its hexagon ends",
      answer: "hexagon",
      steps: ["the ends of a hexagonal prism are hexagons", "a cut parallel to the ends makes a copy of an end", "the cross section is a hexagon"],
      wrong: [
        { value: "rectangle", why: "A rectangle comes from a cut along the length of the pencil. This one goes straight across.", step: 1 },
        { value: "pentagon", why: "The ends have six sides, so a copy of an end has six sides too.", step: 0 },
        { value: "circle", why: "This pencil has six flat sides, not a round one, so the cut has six straight sides.", step: 0 },
      ],
    };
  }
  const r = randInt(2, 9);
  const solid = pick([`An orange shaped like a sphere, with radius ${r} centimeters`, `A ball of clay shaped like a sphere, with radius ${r} inches`]);
  const through = randInt(0, 1) === 0;
  return {
    solid,
    cut: through ? "is cut in half by a flat cut through its center" : "is sliced by one flat cut anywhere that goes through it",
    answer: "circle",
    steps: ["every point on a sphere is the same distance from its center", "so every point on the edge of a flat cut is the same distance from one point in the cut", "the cross section is a circle"],
    wrong: [
      { value: "semicircle", why: "Each piece is part of a ball, and the flat face where it was cut is a whole circle.", step: 2 },
      { value: "ellipse", why: "A sphere looks the same from every direction, so no cut stretches it. Every cut gives a circle.", step: 1 },
      { value: "square", why: "A sphere has no flat faces or corners, so a cut has no straight sides.", step: 0 },
    ],
  };
}

/** A flat shape spun all the way around a line. */
function spinCase(): Asked {
  const which = randInt(0, 5);
  const u = pick(["centimeters", "inches"]);
  const tail = "What solid does it make?";
  if (which <= 2) {
    const a = randInt(2, 9);
    const b = randInt(a + 1, 15);
    const prompt =
      which === 0
        ? `A rectangle ${a} ${u} by ${b} ${u} is spun all the way around one of its sides that is ${b} ${u} long. ${tail}`
        : which === 1
          ? `A rectangle ${a} ${u} by ${b} ${u} is spun all the way around the line through the midpoints of its two sides that are ${a} ${u} long. ${tail}`
          : `A square with sides ${a} ${u} long is spun all the way around one of its sides. ${tail}`;
    const radius = which === 1 ? `half of ${a}, which is ${fmtNum(a / 2)}` : `${a}`;
    const height = which === 2 ? a : b;
    return {
      prompt,
      answer: "cylinder",
      hint: "Picture each point of the shape sweeping a circle around the line. What does the side across from the line sweep out?",
      steps: [
        "each point of the shape sweeps a circle around the line",
        `the side across from the line stays the same distance from it the whole way, ${radius} ${u}, so it sweeps a round tube`,
        `the two ends sweep matching flat circles, so the solid is a cylinder ${height} ${u} tall`,
      ],
      wrong: [
        { value: "cone", why: "A cone needs a slanted side that closes in to a point. Here the far side stays the same distance from the line all the way.", step: 1 },
        { value: "sphere", why: "A sphere comes from spinning a semicircle. A side that stays parallel to the line sweeps a straight tube.", step: 1 },
        { value: "rectangular prism", why: "Spinning sweeps circles, so the solid is round, not boxy.", step: 0 },
      ],
    };
  }
  if (which === 3) {
    const a = randInt(3, 12);
    let b = randInt(2, 12);
    if (b === a) b += 1;
    return {
      prompt: `A right triangle with legs ${a} ${u} and ${b} ${u} is spun all the way around the leg that is ${a} ${u} long. ${tail}`,
      answer: "cone",
      hint: "The leg on the line stays put. The other leg sweeps a flat circle, and the slanted side sweeps from that circle up to a point.",
      steps: [
        `the ${a} ${u} leg stays on the line and becomes the height`,
        `the ${b} ${u} leg sweeps a flat circle of radius ${b} ${u}, the base`,
        "the slanted side sweeps from the edge of that circle up to one point on the line: a cone",
      ],
      wrong: [
        { value: "cylinder", why: "A cylinder needs a side that stays the same distance from the line. The slanted side here closes in to a point.", step: 2 },
        { value: "square pyramid", why: "Spinning sweeps circles, so the base is round, not square.", step: 1 },
        { value: "sphere", why: "A sphere comes from spinning a semicircle. A triangle has straight sides.", step: 2 },
      ],
    };
  }
  const n = randInt(2, 10);
  const semi = which === 4;
  return {
    prompt: semi ? `A semicircle with a diameter of ${2 * n} ${u} is spun all the way around its diameter. ${tail}` : `A circle with a radius of ${n} ${u} is spun all the way around one of its diameters. ${tail}`,
    answer: "sphere",
    hint: "Every point on the curved edge is the same distance from the center. Where do those points end up after a full turn?",
    steps: [
      `every point on the curved edge is ${n} ${u} from the center`,
      "spinning keeps each point the same distance from the center, so the curve sweeps out every point that far away",
      `the solid is a sphere with radius ${n} ${u}`,
    ],
    wrong: [
      { value: "cylinder", why: "A cylinder needs a straight side parallel to the line. A curved edge sweeps a round ball.", step: 1 },
      { value: "cone", why: "A cone comes from spinning a right triangle. A curved edge sweeps a ball.", step: 0 },
      semi
        ? { value: "hemisphere", why: "A full turn sweeps the semicircle all the way around, making both halves of the ball.", step: 1 }
        : { value: "circle", why: "Spinning sweeps the flat circle through space, so the result is a solid, not a flat shape.", step: 1 },
    ],
  };
}

/** Questions that go the other way: which flat shape, or which solid. */
function reverseCase(): Asked {
  const which = randInt(0, 6);
  if (which <= 2) {
    const solid = ["cone", "cylinder", "sphere"][which];
    const answer = ["right triangle", "rectangle", "semicircle"][which];
    const prompt =
      which === 2
        ? "Which flat shape makes a sphere when it is spun all the way around its straight edge?"
        : `Which flat shape makes a ${solid} when it is spun all the way around one of its sides?`;
    const steps =
      which === 0
        ? ["a cone has a round base and a slanted side that closes to a point", "a right triangle spun around a leg: the other leg sweeps the base, and the slanted side sweeps up to a point", "the shape is a right triangle"]
        : which === 1
          ? ["a cylinder has two matching round ends and a straight side", "a rectangle spun around a side: the far side stays the same distance away and sweeps a tube", "the shape is a rectangle"]
          : ["every point on a sphere is the same distance from its center", "a semicircle's curve is all the same distance from the middle of its straight edge, so spinning it sweeps a ball", "the shape is a semicircle"];
    const all: Wrong[] = [
      { value: "right triangle", why: "A right triangle spun around a leg makes a cone, with a slanted side.", step: 1 },
      { value: "rectangle", why: "A rectangle spun around a side makes a cylinder, the same width all the way up.", step: 1 },
      { value: "semicircle", why: "A semicircle spun around its straight edge makes a sphere.", step: 1 },
      { value: "square", why: "A square spun around a side makes a cylinder, the same width all the way up.", step: 1 },
      { value: "trapezoid", why: "A trapezoid has a slanted side and a flat top, so it does not sweep this solid.", step: 0 },
    ];
    // A square spun around a side also makes a cylinder: it is never offered against that answer.
    const wrong = all.filter((w) => w.value !== answer && !(which === 1 && w.value === "square"));
    return { prompt, answer, steps, wrong, hint: `Think about what each shape sweeps out when it spins. Which one gives the round parts and the side of a ${solid}?` };
  }
  if (which === 3)
    return {
      prompt: "Which solid leaves a circle as the cross section (the flat face of a cut) with every cut, however it is sliced?",
      answer: "sphere",
      hint: "Think of a cut that is not parallel to a base. Which solid still gives a circle?",
      steps: ["a cylinder or a cone gives a circle only when it is cut parallel to its base", "a sphere is the same in every direction, so every flat cut is a circle", "the solid is a sphere"],
      wrong: [
        { value: "cylinder", why: "A cylinder cut straight down gives a rectangle, so not every slice is a circle.", step: 0 },
        { value: "cone", why: "A cone cut through its tip gives a triangle, so not every slice is a circle.", step: 0 },
        { value: "cube", why: "A cube has flat faces, so its slices have straight sides.", step: 1 },
      ],
    };
  const pairs: [string, string, string, Wrong[], string[]][] = [
    [
      "circle",
      "triangle",
      "cone",
      [
        { value: "cylinder", why: "A cylinder gives circles, and it has no point on top, so it cannot give a triangle.", step: 1 },
        { value: "square pyramid", why: "A square pyramid gives triangles, and its base is square, so it cannot give a circle.", step: 0 },
        { value: "sphere", why: "Every slice of a sphere is a circle, so it never gives a triangle.", step: 1 },
      ],
      ["a cut parallel to a round base gives a circle, so the solid needs a round base", "a cut straight down through a tip gives a triangle, so it needs a tip on top", "a round base and a tip: a cone"],
    ],
    [
      "circle",
      "rectangle",
      "cylinder",
      [
        { value: "cone", why: "A cone gives circles, and a cut straight down through it closes to a point, a triangle, not a rectangle.", step: 1 },
        { value: "sphere", why: "Every slice of a sphere is a circle, so it never gives a rectangle.", step: 1 },
        { value: "cube", why: "A cube gives rectangles, and it has no round part, so it cannot give a circle.", step: 0 },
      ],
      ["a cut parallel to a round base gives a circle, so the solid needs a round base", "a cut straight down gives a rectangle only if the solid is as wide at the top as at the bottom", "a round base and straight sides: a cylinder"],
    ],
    [
      "triangle",
      "hexagon",
      "cube",
      [
        { value: "square pyramid", why: "A square pyramid has only five faces, so no cut crosses six of them to make a hexagon.", step: 1 },
        { value: "cone", why: "A cone's curved side gives curved edges. It cannot give a hexagon.", step: 1 },
        { value: "cylinder", why: "A cylinder has a curved side. It cannot give a triangle or a hexagon.", step: 0 },
      ],
      ["each face a cut crosses gives the cross section one side", "a cube has six faces: slicing off a corner crosses three, and a tilted cut can cross all six", "triangles and hexagons: a cube"],
    ],
  ];
  const [x, y, answer, wrong, steps] = pairs[which - 4];
  return {
    prompt: `Which solid can show both a ${x} and a ${y} as cross sections (flat faces of a cut) when you cut it different ways?`,
    answer,
    hint: `Think about which cut would give a ${x} and which would give a ${y}. Does one solid allow both?`,
    steps,
    wrong,
  };
}

/* ── Volume ─────────────────────────────────────────────────────────────── */

const BOX = [
  { obj: "fish tank", u: "inches", L: [10, 30], W: [6, 15], H: [8, 18] },
  { obj: "shipping box", u: "inches", L: [6, 24], W: [4, 15], H: [3, 12] },
  { obj: "sandbox", u: "feet", L: [4, 10], W: [3, 8], H: [1, 3], deep: true },
  { obj: "storage bin", u: "centimeters", L: [20, 60], W: [10, 40], H: [10, 30] },
  { obj: "swimming pool", u: "meters", L: [8, 25], W: [4, 12], H: [2, 4], deep: true },
] as const;

const UNITS = ["centimeters", "inches", "feet", "meters"] as const;
const an = (s: string) => (/^[aeiou]/i.test(s) ? "an " : "a ") + s;
const An = (s: string) => { const t = an(s); return t[0].toUpperCase() + t.slice(1); };
/** Everyday objects shaped like each solid, with a length unit that suits them. */
const PYRAMID_OBJ: Record<string, string> = { centimeters: "glass paperweight", inches: "wooden toy", feet: "garden sculpture", meters: "stone monument" };
const CONE_OBJ: Record<string, string> = { centimeters: "party hat", inches: "funnel", feet: "pile of gravel", meters: "pile of gravel" };
const CONE_HOLDS: Record<string, string> = { centimeters: "paper cup", inches: "funnel", feet: "grain hopper", meters: "grain hopper" };
const CYL_HOLDS: Record<string, string> = { centimeters: "soup can", inches: "oil drum", feet: "water tank", meters: "water tank" };
const PLURAL: Record<string, string> = { prism: "stacks of sticky notes", cylinder: "stacks of coins", pyramid: "glass pyramids", cone: "glass cones" };
const SCALE_OBJ: [string, string, string][] = [
  ["cylinder", "soup can", "centimeters"],
  ["cylinder", "water tank", "feet"],
  ["cone", "paper cup", "centimeters"],
  ["cone", "funnel", "inches"],
  ["rectangular prism", "shipping box", "inches"],
  ["rectangular prism", "fish tank", "inches"],
  ["pyramid", "glass paperweight", "centimeters"],
  ["pyramid", "garden sculpture", "feet"],
];
const BOX_HOLDS: Record<string, string> = { centimeters: "storage box", inches: "fish tank", feet: "water tank", meters: "storage tank" };

/* ── Spheres and density ────────────────────────────────────────────────── */

const TOWNS = ["Pinecrest", "Riverbend", "Oak Hollow", "Stonefield", "Willow Glen", "Fox Ridge", "Cedar Falls", "Maple Run"] as const;

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-cross-sections": (seeds) =>
    fillToCount("geo-cross-sections", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind <= 2) {
        const s = sliceCase();
        return mcCard(
          `${s.solid}${s.solid.includes(",") ? "," : ""} ${s.cut}. What shape is the cross section (the flat face of the cut)?`,
          "Picture the flat face the cut leaves behind. Count its sides by counting the faces the cut crosses, or ask whether its edge is curved.",
          s.answer,
          s.wrong,
          s.steps
        );
      }
      const s = kind <= 4 ? spinCase() : reverseCase();
      return mcCard(s.prompt, s.hint, s.answer, s.wrong, s.steps);
    }),

  "geo-volume": (seeds) =>
    fillToCount("geo-volume", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 9;
      if (kind === 0) {
        // A rectangular prism: length × width × height.
        const box = pick(BOX);
        const l = randInt(box.L[0], box.L[1]);
        const w = randInt(box.W[0], box.W[1]);
        const h = randInt(box.H[0], box.H[1]);
        const u = box.u;
        const V = l * w * h;
        return numCard(
          `A ${box.obj} is a rectangular prism ${l} ${u} long, ${w} ${u} wide and ${h} ${u} ${"deep" in box ? "deep" : "tall"}. What is its volume (the space it takes up) in cubic ${u}?`,
          "Find the area of the base, length times width, then multiply by the height.",
          V,
          [
            trap(l * w, "That is the area of the base. Multiply by the height to stack it up.", 1),
            trap(l + w + h, "Volume multiplies the three lengths. Adding them gives a length, not a volume.", 0),
            trap(2 * (l * w + l * h + w * h), "That is the area of all six outside faces (the surface area), not the space inside.", 1),
          ],
          [`the base is ${l} by ${w}, so B = ${l} × ${w} = ${l * w} square ${u}`, `V = B × h = ${l * w} × ${h}`, `V = ${V} cubic ${u}`]
        );
      }
      if (kind === 1) {
        // A triangular prism: (1/2 · b · h) × length.
        const [obj, u] = pick([
          ["tent", "feet"],
          ["wedge of cheese", "centimeters"],
          ["wooden ramp", "inches"],
          ["chocolate bar box", "centimeters"],
        ] as const);
        const b = 2 * randInt(1, 7);
        const t = randInt(2, 10);
        const L = randInt(3, 16);
        const B = (b * t) / 2;
        const V = B * L;
        return numCard(
          `A ${obj} is a triangular prism ${L} ${u} long. Each triangle end has a base of ${b} ${u} and a height of ${t} ${u}. What is its volume (the space it takes up) in cubic ${u}?`,
          "The base of this prism is the triangle end. Find its area, one half times base times height, then multiply by the length.",
          V,
          [
            trap(b * t * L, "The triangle end is half of a rectangle, so its area is one half of base times height.", 0),
            trap(B, "That is the area of one triangle end. Multiply by the length to fill the prism.", 1),
            trap((b * t * L) / 3, "One third is for pyramids and cones, which come to a point. A prism keeps the same triangle all the way along.", 1),
          ],
          [`the triangle end has area B = 1/2 × ${b} × ${t} = ${B} square ${u}`, `V = B × length = ${B} × ${L}`, `V = ${V} cubic ${u}`]
        );
      }
      if (kind === 2) {
        // A pyramid: 1/3 · B · h.
        const u = pick(UNITS);
        const square = randInt(0, 1) === 0;
        const l = randInt(3, 12);
        let w = square ? l : randInt(2, 12);
        if (!square && w === l) w = l + 1;
        const B = l * w;
        let h = randInt(3, 15);
        if ((B * h) % 3 !== 0) h = 3 * randInt(1, 5);
        const V = (B * h) / 3;
        const base = square ? `a square base ${l} ${u} on each side` : `a rectangular base ${l} ${u} by ${w} ${u}`;
        return numCard(
          `${An(PYRAMID_OBJ[u])} is a pyramid with ${base} and a height of ${h} ${u}. What is its volume (the space it takes up) in cubic ${u}?`,
          "A pyramid holds one third of the prism with the same base and height: V = 1/3 × B × h.",
          V,
          [
            trap(B * h, "That is the volume of the prism with the same base and height. A pyramid holds one third of it.", 1),
            trap((B * h) / 2, "The pyramid fraction is one third, not one half.", 1),
            trap(B, "That is the base area. Multiply by the height and take one third.", 1),
          ],
          [`B = ${l} × ${w} = ${B} square ${u}`, `V = 1/3 × B × h = 1/3 × ${B} × ${h}`, `${B} × ${h} = ${B * h}, and ${B * h} ÷ 3 = ${V} cubic ${u}`]
        );
      }
      if (kind === 3) {
        // A cylinder with 3.14, rounded to a tenth.
        const [obj, u] = pick([
          ["water tank", "feet"],
          ["candle", "centimeters"],
          ["soup can", "centimeters"],
          ["round cake pan", "inches"],
          ["oil drum", "inches"],
        ] as const);
        const r = randInt(2, 10);
        const h = randInt(2, 15);
        const diam = randInt(0, 2) === 0;
        const base = 3.14 * r * r;
        const raw = base * h;
        const size = diam ? `a diameter of ${2 * r} ${u}` : `a radius of ${r} ${u}`;
        return numCard(
          `${An(obj)} is a cylinder with ${size} and a height of ${h} ${u}. What is its volume (the space it takes up) in cubic ${u}? ${USE_314}`,
          diam ? "Halve the diameter to get the radius. Then V = π r² h: the circle's area times the height." : "V = π r² h: the area of the circle on the bottom times the height.",
          r1(raw),
          [
            diam ? trap(r1(3.14 * 4 * r * r * h), "The formula uses the radius, half of the diameter.", 0) : null,
            trap(r1(3.14 * 2 * r * h), "r² means r times r, not r times 2.", 0),
            trap(r1(3.14 * r * h), "Square the radius before multiplying.", 0),
            trap(r1(raw / 3), "One third is for cones. A cylinder keeps the same circle all the way up.", 1),
          ],
          [
            `${diam ? `r = ${2 * r} ÷ 2 = ${r}, and ` : ""}B = π r² = 3.14 × ${r}² = 3.14 × ${r * r} = ${fmtNum(base)} square ${u}`,
            `V = B × h = ${fmtNum(base)} × ${h} = ${fmtNum(raw)}`,
            `rounded to the nearest tenth: V = ${t1(raw)} cubic ${u}`,
          ],
          1
        );
      }
      if (kind === 4) {
        // A cone, in terms of π.
        const u = pick(UNITS);
        let r: number;
        let h: number;
        let sl = 0;
        if (randInt(0, 1) === 0) {
          [r, h, sl] = pick([
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
            [9, 12, 15],
            [8, 15, 17],
            [12, 9, 15],
            [12, 5, 13],
          ] as const);
        } else {
          r = randInt(2, 9);
          h = r % 3 === 0 ? randInt(2, 15) : 3 * randInt(1, 5);
        }
        if ((r * r * h) % 3 !== 0) {
          h = 3 * randInt(1, 5);
          sl = 0;
        }
        const K = (r * r * h) / 3;
        return mcCard(
          `${An(CONE_OBJ[u])} is a cone with radius ${r} ${u} and height ${h} ${u}.${sl ? ` Its slanted side is ${sl} ${u} long.` : ""} What is its volume (the space it takes up) in cubic ${u}? ${IN_PI}`,
          "V = 1/3 × π r² × h. Use the height straight up from the base, and keep π as a symbol.",
          piText(K),
          [
            piWrong(r * r * h, "That is the cylinder with the same base and height. A cone holds one third of it.", 1),
            sl ? piWrong((r * r * sl) / 3, "The slant height runs along the side. The formula needs the height straight up from the base.", 1) : piWrong(0, "", 0),
            piWrong((r * h) / 3, "The base area is π r², so square the radius.", 0),
            piWrong((h * h * r) / 3, "It is the radius that is squared, not the height.", 0),
            piWrong(r * h, "Square the radius, and take one third.", 0),
            piWrong(4 * K, "Use the radius in r², not the diameter.", 0),
          ],
          [`B = π r² = π × ${r}² = ${r * r}π square ${u}`, `V = 1/3 × B × h = 1/3 × ${r * r}π × ${h}`, `${r * r} × ${h} = ${r * r * h}, and ${r * r * h} ÷ 3 = ${K}, so V = ${piText(K)} cubic ${u}`]
        );
      }
      if (kind === 5) {
        // A missing height.
        const u = pick(UNITS);
        const which = randInt(0, 3);
        if (which === 0) {
          const l = randInt(2, 12);
          const w = randInt(2, 10);
          const h = randInt(2, 12);
          const V = l * w * h;
          return numCard(
            `${An(BOX_HOLDS[u])} holds ${V} cubic ${u} when full. Its floor is ${l} ${u} by ${w} ${u}. How tall is it, in ${u}?`,
            "V = B × h. Find the base area B, then divide the volume by it.",
            h,
            [trap(V - l * w, "The base area times the height gives the volume, so divide by it, not subtract.", 1), trap(V / l, "Divide by the whole base area, length times width, not just one side.", 0), trap(V * l * w, "Undo the multiplying by dividing.", 1)],
            [`B = ${l} × ${w} = ${l * w} square ${u}`, `V = B × h, so h = V ÷ B = ${V} ÷ ${l * w}`, `h = ${h} ${u}`]
          );
        }
        if (which === 1) {
          const r = randInt(2, 9);
          const h = randInt(2, 15);
          const K = r * r * h;
          return numCard(
            `${An(CYL_HOLDS[u])} holds ${K}π cubic ${u} and has a radius of ${r} ${u}. How tall is it, in ${u}?`,
            "V = π r² h. The base area is π r², so divide the volume by it. The π's cancel.",
            h,
            [trap(K / r, "The base area uses r², so divide by r times r.", 0), trap(3 * h, "That uses the cone formula. A cylinder has no one third.", 1), trap(K / (2 * r), "r² means r times r, not r times 2.", 0)],
            [`B = π r² = π × ${r}² = ${r * r}π square ${u}`, `h = V ÷ B = ${K}π ÷ ${r * r}π`, `h = ${h} ${u}`]
          );
        }
        if (which === 2) {
          const r = randInt(2, 8);
          const h = r % 3 === 0 ? randInt(2, 15) : 3 * randInt(1, 5);
          const K = (r * r * h) / 3;
          return numCard(
            `${An(CONE_HOLDS[u])} holds ${K}π cubic ${u} and has a radius of ${r} ${u}. How tall is it, in ${u}?`,
            "V = 1/3 × π r² × h. Multiply the volume by 3, then divide by π r².",
            h,
            [trap(K / (r * r), "The cone is one third of a cylinder, so multiply the volume by 3 before dividing.", 1), trap((3 * K) / r, "The base area uses r², so divide by r times r.", 2), trap(K / (3 * r * r), "Undo the one third by multiplying by 3, not dividing.", 1)],
            [`B = π r² = ${r * r}π square ${u}`, `V = 1/3 × B × h, so 3V = B × h: 3 × ${K}π = ${3 * K}π`, `h = ${3 * K}π ÷ ${r * r}π = ${h} ${u}`]
          );
        }
        const B = randInt(4, 60);
        const h = B % 3 === 0 ? randInt(2, 18) : 3 * randInt(1, 6);
        const V = (B * h) / 3;
        return numCard(
          `${An(PYRAMID_OBJ[u])} is a pyramid with a volume of ${V} cubic ${u} and a base area of ${B} square ${u}. How tall is it, in ${u}?`,
          "V = 1/3 × B × h. Multiply the volume by 3, then divide by the base area.",
          h,
          [trap(V / B, "A pyramid is one third of a prism, so multiply the volume by 3 before dividing.", 1), trap(V / (3 * B), "Undo the one third by multiplying by 3, not dividing.", 1), trap(3 * V - B, "Divide by the base area, do not subtract it.", 2)],
          ["V = 1/3 × B × h, so 3V = B × h", `3 × ${V} = ${3 * V}, so ${3 * V} = ${B} × h`, `h = ${3 * V} ÷ ${B} = ${h} ${u}`]
        );
      }
      if (kind === 6) {
        // Cavalieri: a slanted solid with the same base area and height.
        const u = pick(UNITS);
        const shape = pick(["prism", "cylinder", "pyramid", "cone"] as const);
        const third = shape === "pyramid" || shape === "cone";
        const B = randInt(5, 60);
        let h = randInt(3, 15);
        if (third && (B * h) % 3 !== 0) h = 3 * randInt(1, 5);
        const s = h + randInt(1, 6);
        const V = third ? (B * h) / 3 : B * h;
        return numCard(
          `Two ${PLURAL[shape]}, one straight and one leaning, each have a base area of ${B} square ${u} and a height of ${h} ${u}. The leaning one's slanted side is ${s} ${u}. What is its volume in cubic ${u}?`,
          "Slice both solids at the same height: the slices have the same area. So the slanted solid has the same volume as the straight one, using the height straight up.",
          V,
          [
            trap(third ? (B * s) / 3 : B * s, "The slanted side is longer than the height. Volume uses the height straight up from the base.", 1),
            third ? trap(B * h, `A ${shape} holds one third of the prism with the same base and height.`, 2) : trap((B * h) / 3, `One third is for pyramids and cones. A ${shape} keeps the same base all the way up.`, 2),
            trap(B, "That is the base area. Multiply by the height.", 2),
          ],
          [
            "at every height, a slice of A and a slice of B at that height have the same area",
            "so A and B have the same volume (Cavalieri's principle), and the slanted side length does not matter",
            `V = ${third ? `1/3 × ${B} × ${h}` : `${B} × ${h}`} = ${V} cubic ${u}`,
          ]
        );
      }
      if (kind === 7) {
        // Scaling: every length, only the height, or only the radius.
        const mode = randInt(0, 2);
        const V = randInt(4, 60);
        if (mode === 0) {
          const [solid, obj, u] = pick(SCALE_OBJ);
          const k = randInt(2, 4);
          return numCard(
            `${An(obj)} has a volume of ${V} cubic ${u}. A bigger one is made with every length ${k} times as long. What is the volume of the bigger one in cubic ${u}?`,
            `Volume uses three lengths multiplied together, and each one is now ${k} times as long.`,
            V * k ** 3,
            [trap(V * k, "Volume uses three lengths, and each one grows. Multiply by the scale factor three times.", 1), trap(V * k * k, "That is how area grows. Volume has a third length, so multiply by the scale factor once more.", 1), trap(V + k, "Scaling multiplies, it does not add.", 1)],
            ["volume multiplies three lengths: two across the base and the height", `each is ${k} times as long, so the volume is ${k} × ${k} × ${k} = ${k ** 3} times as big`, `${V} × ${k ** 3} = ${V * k ** 3} cubic ${u}`]
          );
        }
        if (mode === 1) {
          const [solid, obj, u] = pick(SCALE_OBJ);
          const k = randInt(2, 5);
          return numCard(
            `${An(obj)} has a volume of ${V} cubic ${u}. A taller one is made with the same base and ${k} times the height. What is the volume of the taller one in cubic ${u}?`,
            "The base area does not change. Volume is base area times height (times 1/3 for a solid that comes to a point).",
            V * k,
            [trap(V * k ** 3, "Only one length changed, so the volume is multiplied by the scale factor once.", 1), trap(V * k * k, "The base did not change, so only one factor of the scale factor comes in.", 1)],
            [`the volume is base area × height${solid === "cone" || solid === "pyramid" ? " × 1/3" : ""}, and the base area stays the same`, `only the height grows, ${k} times as tall, so the volume is ${k} times as big`, `${V} × ${k} = ${V * k} cubic ${u}`]
          );
        }
        const [solid, obj, u] = pick(SCALE_OBJ.filter((s) => s[0] === "cylinder" || s[0] === "cone"));
        const k = randInt(2, 4);
        return numCard(
          `${An(obj)} has a volume of ${V} cubic ${u}. A wider one is made with ${k} times the radius and the same height. What is the volume of the wider one in cubic ${u}?`,
          "The base area is π r², and the radius is squared. What does that do to the base area?",
          V * k * k,
          [trap(V * k, "The radius is squared in the base area, so it multiplies the volume twice.", 0), trap(V * k ** 3, "The height did not change, so only the base area grows.", 1)],
          [`the base area is π r², so a radius ${k} times as long makes the base ${k} × ${k} = ${k * k} times as big`, `the height stays the same, so the volume is ${k * k} times as big`, `${V} × ${k * k} = ${V * k * k} cubic ${u}`]
        );
      }
      // A pointed solid and its prism or cylinder, same base and height.
      const u = pick(["centimeters", "inches"] as const);
      const [big, small, bigObj, smallObj] = pick([
        ["cylinder", "cone", "tin can", "paper cup"],
        ["rectangular prism", "pyramid", "box", "toy pyramid"],
      ] as const);
      const toSmall = randInt(0, 1) === 0;
      const V = toSmall ? 3 * randInt(3, 40) : randInt(3, 40);
      const ans = toSmall ? V / 3 : V * 3;
      const known = toSmall ? big : small;
      const other = toSmall ? small : big;
      const knownObj = toSmall ? bigObj : smallObj;
      const otherObj = toSmall ? smallObj : bigObj;
      return numCard(
        `${An(bigObj)} (a ${big}) and ${an(smallObj)} (a ${small}) have the same base and the same height. The ${knownObj} has a volume of ${V} cubic ${u}. What is the volume of the ${otherObj} in cubic ${u}?`,
        `A ${small} with the same base and height fills one third of the ${big}.`,
        ans,
        [
          trap(V, `They share a base and a height, and the ${small} comes to a point, so the two volumes differ.`, 0),
          trap(toSmall ? V * 3 : V / 3, `The ${small} is the smaller one: it is one third of the ${big}.`, 1),
          trap(toSmall ? V / 2 : V * 2, "The fraction is one third, not one half.", 1),
        ],
        [`the ${small} comes to a point, so it holds less than the ${big}`, `the ${small} holds 1/3 of the ${big}, so the ${big} holds 3 times the ${small}`, toSmall ? `${V} ÷ 3 = ${ans} cubic ${u}` : `3 × ${V} = ${ans} cubic ${u}`]
      );
    }),

  "geo-spheres-density": (seeds) =>
    fillToCount("geo-spheres-density", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 8;
      if (kind === 0) {
        // A sphere in terms of π.
        const [obj, u] = pick([
          ["ball", "centimeters"],
          ["ball", "inches"],
          ["water tank shaped like a sphere", "feet"],
          ["water tank shaped like a sphere", "meters"],
        ] as const);
        const r = 3 * randInt(1, 4);
        const diam = randInt(0, 1) === 0;
        const K = (4 * r ** 3) / 3;
        const size = diam ? `a diameter of ${2 * r} ${u}` : `a radius of ${r} ${u}`;
        return mcCard(
          `A ${obj} has ${size}. What is its volume (the space it takes up) in cubic ${u}? ${IN_PI}`,
          diam ? "Halve the diameter to get the radius. Then V = 4/3 × π r³." : "V = 4/3 × π r³. Cube the radius first.",
          piText(K),
          [
            diam ? piWrong((4 * (2 * r) ** 3) / 3, "The formula uses the radius, half of the diameter.", 0) : piWrong(0, "", 0),
            piWrong(r ** 3, "Multiply r³ by 4/3 as well.", 1),
            piWrong(4 * r * r, "4π r² is the area of the outside surface. Volume uses r³ and 4/3.", 1),
            piWrong((4 * r * r) / 3, "Volume uses r³, the radius three times, not r².", 0),
          ],
          [`${diam ? `r = ${2 * r} ÷ 2 = ${r}, and ` : ""}r³ = ${r}³ = ${r ** 3}`, `V = 4/3 × π × ${r ** 3}`, `4 × ${r ** 3} = ${4 * r ** 3}, and ${4 * r ** 3} ÷ 3 = ${K}, so V = ${piText(K)} cubic ${u}`]
        );
      }
      if (kind === 1) {
        // A sphere with 3.14.
        const [obj, u] = pick([
          ["ball", "centimeters"],
          ["ball", "inches"],
          ["tank shaped like a sphere", "feet"],
          ["tank shaped like a sphere", "meters"],
        ] as const);
        const r = randInt(2, 10);
        const raw = (4 / 3) * 3.14 * r ** 3;
        return numCard(
          `${An(obj)} has a radius of ${r} ${u}. What is its volume (the space it takes up) in cubic ${u}? ${USE_314}`,
          "V = 4/3 × π r³. Cube the radius, multiply by 3.14, then by 4/3.",
          r1(raw),
          [
            trap(r1(3.14 * r ** 3), "Multiply by 4/3 as well.", 1),
            trap(r1(4 * 3.14 * r * r), "4π r² is the area of the outside surface. Volume uses r³ and 4/3.", 0),
            trap(r1((4 / 3) * 3.14 * r * r), "Volume uses r³, the radius three times, not r².", 0),
          ],
          [`r³ = ${r}³ = ${r ** 3}`, `V = 4/3 × 3.14 × ${r ** 3} = ${fmtNum(raw)}`, `rounded to the nearest tenth: V = ${t1(raw)} cubic ${u}`],
          1
        );
      }
      if (kind === 2) {
        // A hemisphere: in terms of π, or with 3.14.
        const [obj, u] = pick([
          ["mixing bowl shaped like a hemisphere (half of a sphere)", "inches"],
          ["dome shaped like a hemisphere (half of a sphere)", "meters"],
          ["fruit bowl shaped like a hemisphere (half of a sphere)", "centimeters"],
        ] as const);
        if (randInt(0, 1) === 0) {
          const r = 3 * randInt(1, 4);
          const K = (2 * r ** 3) / 3;
          return mcCard(
            `A ${obj} has a radius of ${r} ${u}. What is its volume (the space it takes up) in cubic ${u}? ${IN_PI}`,
            "A hemisphere is half of a sphere: V = 1/2 × 4/3 × π r³ = 2/3 × π r³.",
            piText(K),
            [
              piWrong((4 * r ** 3) / 3, "That is the whole sphere. A hemisphere is half of it.", 1),
              piWrong(r ** 3 / 2, "Half of a sphere is half of 4/3 × π r³, which is 2/3 × π r³.", 1),
              piWrong((2 * r * r) / 3, "Volume uses r³, the radius three times, not r².", 0),
              piWrong(2 * r * r, "2π r² is the area of the curved surface. Volume uses r³.", 0),
            ],
            [`r³ = ${r}³ = ${r ** 3}`, `a hemisphere is half a sphere: V = 1/2 × 4/3 × π r³ = 2/3 × π × ${r ** 3}`, `2 × ${r ** 3} = ${2 * r ** 3}, and ${2 * r ** 3} ÷ 3 = ${K}, so V = ${piText(K)} cubic ${u}`]
          );
        }
        const r = randInt(2, 10);
        const raw = (2 / 3) * 3.14 * r ** 3;
        return numCard(
          `A ${obj} has a radius of ${r} ${u}. What is its volume (the space it takes up) in cubic ${u}? ${USE_314}`,
          "A hemisphere is half of a sphere: V = 2/3 × π r³.",
          r1(raw),
          [trap(r1((4 / 3) * 3.14 * r ** 3), "That is the whole sphere. A hemisphere is half of it.", 1), trap(r1((2 / 3) * 3.14 * r * r), "Volume uses r³, the radius three times, not r².", 0), trap(r1((3.14 * r ** 3) / 2), "Half of 4/3 × π r³ is 2/3 × π r³.", 1)],
          [`r³ = ${r}³ = ${r ** 3}`, `a hemisphere is half a sphere: V = 2/3 × 3.14 × ${r ** 3} = ${fmtNum(raw)}`, `rounded to the nearest tenth: V = ${t1(raw)} cubic ${u}`],
          1
        );
      }
      if (kind === 3) {
        // A composite solid with a hemisphere, in terms of π.
        const which = randInt(0, 2);
        const r = which === 0 ? 3 : pick([3, 6]);
        const h = which === 0 ? randInt(6, 14) : which === 1 ? randInt(8, 30) : randInt(4, 15);
        const hemi = (2 * r ** 3) / 3;
        const sphere = (4 * r ** 3) / 3;
        if (which === 0) {
          const cone = (r * r * h) / 3;
          const K = cone + hemi;
          return mcCard(
            `An ice cream cone (radius ${r} centimeters, height ${h} centimeters) is full of ice cream, with a half sphere of ice cream on top. What is the total volume of ice cream in cubic centimeters? ${IN_PI}`,
            "Add two parts: the cone, 1/3 × π r² h, and the half sphere on top, 2/3 × π r³.",
            piText(K),
            [
              piWrong(cone + sphere, "Only half a sphere sits on top. Use 2/3 × π r³.", 1),
              piWrong(cone, "Add the hemisphere on top as well.", 2),
              piWrong(r * r * h + hemi, "The cone holds one third of a cylinder, so use 1/3 × π r² h.", 0),
              piWrong(hemi, "Add the ice cream inside the cone as well.", 2),
            ],
            [`cone: 1/3 × π × ${r}² × ${h} = ${cone}π`, `hemisphere: 2/3 × π × ${r}³ = ${hemi}π`, `total: ${cone}π + ${hemi}π = ${piText(K)} cubic centimeters`]
          );
        }
        const u = which === 1 ? pick(["feet", "meters"]) : "millimeters";
        const cyl = r * r * h;
        if (which === 1) {
          const K = cyl + hemi;
          return mcCard(
            `A grain silo is a cylinder with a radius of ${r} ${u} and a height of ${h} ${u}, topped with a hemisphere with the same radius. What is its total volume in cubic ${u}? ${IN_PI}`,
            "Add two parts: the cylinder, π r² h, and the half sphere on top, 2/3 × π r³.",
            piText(K),
            [
              piWrong(cyl + sphere, "Only half a sphere sits on top. Use 2/3 × π r³.", 1),
              piWrong(cyl, "Add the hemisphere on top as well.", 2),
              piWrong(cyl / 3 + hemi, "One third is for cones. A cylinder's volume is π r² h.", 0),
            ],
            [`cylinder: π × ${r}² × ${h} = ${cyl}π`, `hemisphere: 2/3 × π × ${r}³ = ${hemi}π`, `total: ${cyl}π + ${hemi}π = ${piText(K)} cubic ${u}`]
          );
        }
        const K = cyl + sphere;
        return mcCard(
          `A medicine capsule is a cylinder (radius ${r} ${u}, length ${h} ${u}) with a half sphere of the same radius on each end. What is its total volume in cubic ${u}? ${IN_PI}`,
          "The two half spheres on the ends make one whole sphere. Add the cylinder, π r² h, and the sphere, 4/3 × π r³.",
          piText(K),
          [
            piWrong(cyl + hemi, "There is a hemisphere on each end. Two halves make a whole sphere.", 1),
            piWrong(cyl + 2 * sphere, "Each end is half a sphere, so the two ends together make one sphere.", 1),
            piWrong(cyl, "Add the rounded ends as well.", 2),
          ],
          [`cylinder: π × ${r}² × ${h} = ${cyl}π`, `two hemispheres make one sphere: 4/3 × π × ${r}³ = ${sphere}π`, `total: ${cyl}π + ${sphere}π = ${piText(K)} cubic ${u}`]
        );
      }
      if (kind === 4) {
        // The radius from the volume.
        const half = randInt(0, 2) === 0;
        const [obj, u] = half
          ? pick([["fruit bowl", "centimeters"], ["mixing bowl", "inches"], ["dome", "meters"]] as const)
          : pick([["ball", "centimeters"], ["ball", "inches"], ["tank shaped like a sphere", "feet"], ["tank shaped like a sphere", "meters"]] as const);
        const r = 3 * randInt(1, 5);
        const K = half ? (2 * r ** 3) / 3 : (4 * r ** 3) / 3;
        const f = half ? "2/3" : "4/3";
                return numCard(
          `${An(obj)}${half ? " shaped like a hemisphere (half of a sphere)" : ""} has a volume of ${K}π cubic ${u}. What is its radius in ${u}?`,
          `Set ${f} × π r³ equal to ${K}π. Divide both sides by π and by ${f} to get r³, then find the number whose cube is r³.`,
          r,
          [trap(r ** 3, "That is r³. Find the number that, cubed, gives it.", 2), trap(half ? (2 * K) / 3 : (4 * K) / 3, `Undo the ${f} by dividing by it, not multiplying.`, 1)],
          [`${f} × π r³ = ${K}π, so ${f} × r³ = ${K}`, `r³ = ${K} ÷ ${f} = ${K} × ${half ? "3/2" : "3/4"} = ${r ** 3}`, `${r} × ${r} × ${r} = ${r ** 3}, so r = ${r} ${u}`]
        );
      }
      if (kind === 5) {
        // Density from a lab block's mass and size.
        const cube = randInt(0, 2) === 0;
        const s = randInt(2, 6);
        const l = cube ? s : randInt(2, 8);
        const w = cube ? s : randInt(2, 6);
        const h = cube ? s : randInt(1, 5);
        const V = l * w * h;
        const d = randInt(2, 12);
        const m = d * V;
        const shape = cube ? `a cube with edges ${s} centimeters long` : `a rectangular prism ${l} centimeters by ${w} centimeters by ${h} centimeters`;
        return numCard(
          `A lab block of unknown material is ${shape}. Its mass is ${m} grams. What is its density (the mass in each cubic centimeter), in grams per cubic centimeter?`,
          "Density is mass divided by volume. Find the volume of the block first.",
          d,
          [
            h > 1 ? trap(m / (l * w), "Use the whole volume, all three lengths multiplied, not the area of one face.", 0) : null,
            trap(m * V, "Density is mass divided by volume, not multiplied.", 1),
            trap(Math.round((V / m) * 1000) / 1000, "Density is mass divided by volume, with grams on top.", 1),
          ],
          [`V = ${l} × ${w} × ${h} = ${V} cubic centimeters`, `density = mass ÷ volume = ${m} ÷ ${V}`, `density = ${d} grams per cubic centimeter`]
        );
      }
      if (kind === 6) {
        // Mass or volume from density.
        const which = randInt(0, 2);
        const d = randInt(2, 9);
        if (which === 0) {
          const s = randInt(2, 6);
          return numCard(
            `A lab sample of an unknown material has a density of ${d} grams per cubic centimeter. The sample is a cube with edges ${s} centimeters long. What is its mass in grams?`,
            "Find the volume of the cube, then mass = density × volume.",
            d * s ** 3,
            [trap(d * s * s, "Volume uses all three edges, s³, not the area of one face.", 0), trap(s ** 3, "That is the volume. Each cubic centimeter has a mass, so multiply by the density.", 1), trap(Math.round((s ** 3 / d) * 1000) / 1000, "Density times volume gives mass. Dividing goes the wrong way.", 1)],
            [`V = ${s}³ = ${s ** 3} cubic centimeters`, `mass = density × volume = ${d} × ${s ** 3}`, `mass = ${d * s ** 3} grams`]
          );
        }
        if (which === 1) {
          const V = randInt(5, 60);
          const m = d * V;
          return numCard(
            `A lab sample has a mass of ${m} grams and a density of ${d} grams per cubic centimeter. What is its volume in cubic centimeters?`,
            "Density = mass ÷ volume, so volume = mass ÷ density.",
            V,
            [trap(m * d, "Mass divided by density gives the volume. Multiplying goes the wrong way.", 0), trap(Math.round((d / m) * 1000) / 1000, "Put the mass on top: volume = mass ÷ density.", 0)],
            ["density = mass ÷ volume, so volume = mass ÷ density", `volume = ${m} ÷ ${d}`, `volume = ${V} cubic centimeters`]
          );
        }
        const r = randInt(2, 5);
        const V = (4 / 3) * 3.14 * r ** 3;
        const raw = d * V;
        return numCard(
          `A ball is made of a material with a density of ${d} grams per cubic centimeter, and its radius is ${r} centimeters. What is its mass in grams? ${USE_314}`,
          "Find the volume of the ball, 4/3 × π r³, then multiply by the density.",
          r1(raw),
          [trap(r1(V), "That is the volume. Multiply by the density to get the mass.", 1), trap(r1(d * 3.14 * r ** 3), "The sphere's volume has a 4/3 in front.", 0), trap(r1(d * 4 * 3.14 * r * r), "4π r² is the surface area. Volume uses 4/3 × π r³.", 0)],
          [`V = 4/3 × 3.14 × ${r}³ = 4/3 × 3.14 × ${r ** 3} = ${fmtNum(V)} cubic centimeters`, `mass = density × volume = ${d} × ${fmtNum(V)} = ${fmtNum(raw)}`, `rounded to the nearest tenth: ${t1(raw)} grams`],
          1
        );
      }
      // Population density in a made-up place.
      const town = pick(TOWNS);
      const which = randInt(0, 2);
      if (which === 0) {
        const a = randInt(2, 9);
        let b = randInt(2, 9);
        if (b === a) b = a === 9 ? 2 : a + 1;
        const dens = 10 * randInt(5, 90);
        const P = dens * a * b;
        return numCard(
          `In a made-up town called ${town}, ${P} people live on a rectangle of land ${a} miles by ${b} miles. What is the population density (the people on each square mile), in people per square mile?`,
          "Population density is people divided by area. Find the area of the rectangle first.",
          dens,
          [trap(P / (a + b), "Divide by the area, length times width, not the sum of the sides.", 0), trap(P / (2 * (a + b)), "That divides by the distance around the town. Density uses the area inside.", 0), trap(P * a * b, "Density divides the people by the area, it does not multiply.", 1)],
          [`area = ${a} × ${b} = ${a * b} square miles`, `density = people ÷ area = ${P} ÷ ${a * b}`, `density = ${dens} people per square mile`]
        );
      }
      if (which === 1) {
        const A = randInt(4, 40);
        const dens = 10 * randInt(3, 60);
        return numCard(
          `A made-up county called ${town} County covers ${A} square miles and has a population density of ${dens} people per square mile. How many people live there?`,
          "Population density is people per square mile, so multiply by the number of square miles.",
          A * dens,
          [trap(dens, "That is the number of people in one square mile. The county has many square miles.", 1), trap(A + dens, "Each square mile holds that many people, so multiply.", 1), trap(Math.round((dens / A) * 1000) / 1000, "Multiply the people per square mile by the square miles.", 0)],
          ["density = people ÷ area, so people = density × area", `people = ${dens} × ${A}`, `${A * dens} people`]
        );
      }
      const r = randInt(2, 6);
      const area = 3.14 * r * r;
      const P = 50 * randInt(4, 80);
      const ans = Math.round(P / area + 1e-9);
      return numCard(
        `On a made-up island, ${P} people live on a circle of land with a radius of ${r} miles. What is the population density (people on each square mile)? Use 3.14 for π and round to the nearest whole number.`,
        "Find the area of the circle, π r², then divide the number of people by it.",
        ans,
        [trap(Math.round(P / (2 * 3.14 * r) + 1e-9), "2π r is the distance around the island. Density divides by the area, π r².", 0), trap(Math.round(P / (r * r) + 1e-9), "The circle's area is π r², so include the 3.14.", 0), trap(Math.round(P / (3.14 * r) + 1e-9), "Square the radius to find the area.", 0)],
        [`area = 3.14 × ${r}² = 3.14 × ${r * r} = ${fmtNum(area)} square miles`, `density = ${P} ÷ ${fmtNum(area)} ≈ ${fmtNum(P / area)}`, `rounded to the nearest whole number: ${ans} people per square mile`],
        0
      );
    }),
};
