import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/*
 * Independent solvers for Geometry, Solid Geometry. Each reads the prompt's
 * words and numbers and works the answer out on its own: shapes from what a
 * cut or a spin does to a solid, volumes from the formulas.
 */

const U = "(?:centimeters|inches|feet|meters|millimeters)";
/** A pattern with each "~" standing for a length unit. */
const re = (src: string) => new RegExp(src.replace(/~/g, U));

/** "48π" → 48, "π" → 1, anything else → null. */
function piCoef(choice: string): number | null {
  const t = choice.replace(/\s+/g, "");
  if (t === "π") return 1;
  const m = t.match(/^(\d+(?:\.\d+)?)π$/);
  return m ? Number(m[1]) : null;
}

/** Every cross section each solid can have (by a single flat cut). */
const SECTIONS: Record<string, string[]> = {
  cube: ["square", "rectangle", "triangle", "trapezoid", "pentagon", "hexagon"],
  "rectangular prism": ["square", "rectangle", "triangle", "trapezoid", "pentagon", "hexagon"],
  cylinder: ["circle", "ellipse", "rectangle", "square"],
  cone: ["circle", "ellipse", "triangle"],
  sphere: ["circle"],
  "square pyramid": ["square", "rectangle", "triangle", "trapezoid", "pentagon"],
};

/** What a flat shape sweeps when spun all the way around one of its sides (a leg, for a right triangle). */
const SPUN: Record<string, string> = {
  rectangle: "cylinder",
  square: "cylinder",
  "right triangle": "cone",
  semicircle: "sphere",
  trapezoid: "frustum",
};

function solidIn(text: string): string | null {
  for (const s of ["square pyramid", "triangular prism", "hexagonal prism", "rectangular prism", "cube", "cylinder", "cone", "sphere"]) if (text.includes(s)) return s;
  return null;
}

/** The shape a described cut leaves, worked out from the solid and the kind of cut. */
function sliceShape(prompt: string): string | null | "bad" {
  const m = prompt.match(/^(.*?),? (is sliced|is cut|has one corner)(.*)\. What shape is the cross section \(the flat face of the cut\)\?$/);
  if (!m) return null;
  const desc = m[1];
  const cut = m[2] + m[3];
  const solid = solidIn(desc);
  if (!solid) return null;
  let x;
  if (solid === "sphere") return "circle";
  if (/slanted flat cut that crosses only the curved side/.test(cut)) return solid === "cylinder" || solid === "cone" ? "ellipse" : "bad";
  if (solid === "cube") {
    if (/parallel to one of its faces/.test(cut)) return "square";
    if (/one top edge and the bottom edge farthest from it/.test(cut)) return "rectangle";
    if (/corner sliced off by a flat cut through the three corners next to it/.test(cut)) return "triangle";
    if (/midpoints of six of its edges/.test(cut)) return "hexagon";
    return null;
  }
  if (solid === "rectangular prism" && (x = cut.match(/parallel to its (\d+) by (\d+) face/))) return x[1] === x[2] ? "square" : "rectangle";
  if (solid === "triangular prism") {
    if (/parallel to its triangle ends/.test(cut)) return "triangle";
    if (/parallel to one of its rectangular faces/.test(cut)) return "rectangle";
    return null;
  }
  if (solid === "hexagonal prism") return /parallel to its hexagon ends/.test(cut) ? "hexagon" : null;
  if (/parallel to its base/.test(cut)) return { cylinder: "circle", cone: "circle", "square pyramid": "square" }[solid] ?? null;
  if (solid === "cylinder" && /straight down through the center of its top and its bottom/.test(cut)) {
    const r = Number(desc.match(/radius (\d+)/)?.[1]);
    const h = Number(desc.match(/height (\d+)/)?.[1]);
    return 2 * r === h ? "bad" : "rectangle";
  }
  if (solid === "cone" && /straight down through the tip and the center of the base/.test(cut)) return "triangle";
  if (solid === "square pyramid" && /straight down through the top point/.test(cut)) return "triangle";
  return null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  const tenth = (p: any, want: number) => (p.decimalPlaces === 1 ? expectAnswer(p, want) : "the prompt asks for a tenth, the key has no decimalPlaces 1");
  const piKey = (p: any, want: number) => onlyRight(p, (c) => {
    const k = piCoef(c);
    return k !== null && h.close(k, want);
  });
  return {
    "geo-cross-sections": (p) => {
      let m;
      const shape = sliceShape(p.prompt);
      if (shape === "bad") return "the cut does not give one named shape";
      if (shape) return onlyRight(p, (c) => c === shape);
      if ((m = p.prompt.match(re("^A (rectangle|square) .*? is spun all the way around (one of its sides|the line through the midpoints of its two sides)"))))
        return onlyRight(p, (c) => c === "cylinder");
      if ((m = p.prompt.match(re("^A right triangle with legs (\\d+) ~ and (\\d+) ~ is spun all the way around the leg that is (\\d+) ~ long\\.")))) {
        if (m[3] !== m[1] && m[3] !== m[2]) return "the spin line is not a leg";
        return onlyRight(p, (c) => c === "cone");
      }
      if (/^A (semicircle|circle) with a (diameter|radius) of \d+ \w+ is spun all the way around (its|one of its) diameters?\./.test(p.prompt)) return onlyRight(p, (c) => c === "sphere");
      if ((m = p.prompt.match(/^Which flat shape makes a (cone|cylinder) when it is spun all the way around one of its sides\?$/))) {
        const want = m[1];
        return onlyRight(p, (c) => SPUN[c] === want);
      }
      if (p.prompt === "Which flat shape makes a sphere when it is spun all the way around its straight edge?") return onlyRight(p, (c) => SPUN[c] === "sphere");
      if (p.prompt === "Which solid leaves a circle as the cross section (the flat face of a cut) with every cut, however it is sliced?")
        return onlyRight(p, (c) => !!SECTIONS[c] && SECTIONS[c].every((s) => s === "circle"));
      if ((m = p.prompt.match(/^Which solid can show both a (\w+) and a (\w+) as cross sections \(flat faces of a cut\) when you cut it different ways\?$/))) {
        const [x, y] = [m[1], m[2]];
        return onlyRight(p, (c) => !!SECTIONS[c] && SECTIONS[c].includes(x) && SECTIONS[c].includes(y));
      }
      return "unread";
    },

    "geo-volume": (p) => {
      let m;
      if ((m = p.prompt.match(re("^A .+ is a rectangular prism (\\d+) ~ long, (\\d+) ~ wide and (\\d+) ~ (?:tall|deep)\\. What is its volume \\(the space it takes up\\) in cubic ~\\?$"))))
        return expectAnswer(p, +m[1] * +m[2] * +m[3]);
      if ((m = p.prompt.match(re("^A .+ is a triangular prism (\\d+) ~ long\\. Each triangle end has a base of (\\d+) ~ and a height of (\\d+) ~\\. What is its volume \\(the space it takes up\\) in cubic ~\\?$"))))
        return expectAnswer(p, ((+m[2] * +m[3]) / 2) * +m[1]);
      if ((m = p.prompt.match(re("^An? .+ is a pyramid with a (?:square base (\\d+) ~ on each side|rectangular base (\\d+) ~ by (\\d+) ~) and a height of (\\d+) ~\\. What is its volume \\(the space it takes up\\) in cubic ~\\?$")))) {
        const B = m[1] ? +m[1] * +m[1] : +m[2] * +m[3];
        return expectAnswer(p, (B * +m[4]) / 3);
      }
      if ((m = p.prompt.match(re("^An? .+ is a cylinder with a (radius|diameter) of (\\d+) ~ and a height of (\\d+) ~\\. What is its volume \\(the space it takes up\\) in cubic ~\\? Use 3\\.14 for π and round to the nearest tenth\\.$")))) {
        const r = m[1] === "radius" ? +m[2] : +m[2] / 2;
        return tenth(p, 3.14 * r * r * +m[3]);
      }
      if ((m = p.prompt.match(re("^An? .+ is a cone with radius (\\d+) ~ and height (\\d+) ~\\.(?: Its slanted side is (\\d+) ~ long\\.)? What is its volume \\(the space it takes up\\) in cubic ~\\? Leave your answer in terms of π\\.$")))) {
        const [r, ht] = [+m[1], +m[2]];
        if (m[3] && r * r + ht * ht !== +m[3] * +m[3]) return "the slant height does not fit the radius and height";
        return piKey(p, (r * r * ht) / 3);
      }
      if ((m = p.prompt.match(re("^An? .+ holds (\\d+) cubic ~ when full\\. Its floor is (\\d+) ~ by (\\d+) ~\\. How tall is it, in ~\\?$"))))
        return expectAnswer(p, +m[1] / (+m[2] * +m[3]));
      if ((m = p.prompt.match(re("^An? (soup can|oil drum|water tank|paper cup|funnel|grain hopper) holds (\\d+)π cubic ~ and has a radius of (\\d+) ~\\. How tall is it, in ~\\?$")))) {
        const k = /paper cup|funnel|grain hopper/.test(m[1]) ? 3 : 1;
        return expectAnswer(p, (k * +m[2]) / (+m[3] * +m[3]));
      }
      if ((m = p.prompt.match(re("^An? .+ is a pyramid with a volume of (\\d+) cubic ~ and a base area of (\\d+) square ~\\. How tall is it, in ~\\?$"))))
        return expectAnswer(p, (3 * +m[1]) / +m[2]);
      if ((m = p.prompt.match(re("^Two (stacks of sticky notes|stacks of coins|glass pyramids|glass cones), one straight and one leaning, each have a base area of (\\d+) square ~ and a height of (\\d+) ~\\. The leaning one's slanted side is (\\d+) ~\\. What is its volume in cubic ~\\?$")))) {
        if (+m[4] <= +m[3]) return "a slanted side must be longer than the height";
        const pointed = /pyramids|cones/.test(m[1]);
        return expectAnswer(p, (+m[2] * +m[3]) / (pointed ? 3 : 1));
      }
      if ((m = p.prompt.match(re("^An? (.+) has a volume of (\\d+) cubic ~\\. A bigger one is made with every length (\\d+) times as long\\. What is the volume of the bigger one in cubic ~\\?$"))))
        return expectAnswer(p, +m[2] * Number(m[3]) ** 3);
      if ((m = p.prompt.match(re("^An? (.+) has a volume of (\\d+) cubic ~\\. A taller one is made with the same base and (\\d+) times the height\\. What is the volume of the taller one in cubic ~\\?$"))))
        return expectAnswer(p, +m[2] * +m[3]);
      if ((m = p.prompt.match(re("^An? (soup can|water tank|paper cup|funnel) has a volume of (\\d+) cubic ~\\. A wider one is made with (\\d+) times the radius and the same height\\. What is the volume of the wider one in cubic ~\\?$"))))
        return expectAnswer(p, +m[2] * Number(m[3]) ** 2);
      if ((m = p.prompt.match(re("^An? (tin can|box) \\(a (cylinder|rectangular prism)\\) and an? (paper cup|toy pyramid) \\(a (cone|pyramid)\\) have the same base and the same height\\. The (.+) has a volume of (\\d+) cubic ~\\. What is the volume of the (.+) in cubic ~\\?$")))) {
        if (m[5] === m[7]) return "the question names the same solid twice";
        if (m[5] !== m[1] && m[5] !== m[3]) return "the question names a different solid";
        return expectAnswer(p, m[5] === m[3] ? 3 * +m[6] : +m[6] / 3);
      }
      return "unread";
    },

    "geo-spheres-density": (p) => {
      let m;
      if ((m = p.prompt.match(re("^An? (.+) has a (radius|diameter) of (\\d+) ~\\. What is its volume \\(the space it takes up\\) in cubic ~\\? (Leave your answer in terms of π\\.|Use 3\\.14 for π and round to the nearest tenth\\.)$")))) {
        if (!/sphere|ball/.test(m[1])) return "unread";
        const f = /hemisphere/.test(m[1]) ? 2 / 3 : 4 / 3;
        const r = m[2] === "radius" ? +m[3] : +m[3] / 2;
        return m[4].startsWith("Leave") ? piKey(p, f * r ** 3) : tenth(p, f * 3.14 * r ** 3);
      }
      if ((m = p.prompt.match(/^An ice cream cone \(radius (\d+) centimeters, height (\d+) centimeters\) is full of ice cream, with a half sphere of ice cream on top\. What is the total volume of ice cream in cubic centimeters\? Leave your answer in terms of π\.$/))) {
        const [r, ht] = [+m[1], +m[2]];
        return piKey(p, (r * r * ht) / 3 + (2 * r ** 3) / 3);
      }
      if ((m = p.prompt.match(re("^A grain silo is a cylinder with a radius of (\\d+) ~ and a height of (\\d+) ~, topped with a hemisphere with the same radius\\. What is its total volume in cubic ~\\? Leave your answer in terms of π\\.$")))) {
        const [r, ht] = [+m[1], +m[2]];
        return piKey(p, r * r * ht + (2 * r ** 3) / 3);
      }
      if ((m = p.prompt.match(re("^A medicine capsule is a cylinder \\(radius (\\d+) ~, length (\\d+) ~\\) with a half sphere of the same radius on each end\\. What is its total volume in cubic ~\\? Leave your answer in terms of π\\.$")))) {
        const [r, ht] = [+m[1], +m[2]];
        return piKey(p, r * r * ht + 2 * ((2 * r ** 3) / 3));
      }
      if ((m = p.prompt.match(re("^An? (.+) has a volume of (\\d+)π cubic ~\\. What is its radius in ~\\?$")))) {
        const f = /hemisphere/.test(m[1]) ? 2 / 3 : 4 / 3;
        return expectAnswer(p, Math.cbrt(+m[2] / f));
      }
      if ((m = p.prompt.match(/^A lab block of unknown material is (?:a cube with edges (\d+) centimeters long|a rectangular prism (\d+) centimeters by (\d+) centimeters by (\d+) centimeters)\. Its mass is (\d+) grams\. What is its density \(the mass in each cubic centimeter\), in grams per cubic centimeter\?$/))) {
        const V = m[1] ? Number(m[1]) ** 3 : +m[2] * +m[3] * +m[4];
        return expectAnswer(p, +m[5] / V);
      }
      if ((m = p.prompt.match(/^A lab sample of an unknown material has a density of (\d+) grams per cubic centimeter\. The sample is a cube with edges (\d+) centimeters long\. What is its mass in grams\?$/)))
        return expectAnswer(p, +m[1] * Number(m[2]) ** 3);
      if ((m = p.prompt.match(/^A lab sample has a mass of (\d+) grams and a density of (\d+) grams per cubic centimeter\. What is its volume in cubic centimeters\?$/)))
        return expectAnswer(p, +m[1] / +m[2]);
      if ((m = p.prompt.match(/^A ball is made of a material with a density of (\d+) grams per cubic centimeter, and its radius is (\d+) centimeters\. What is its mass in grams\? Use 3\.14 for π and round to the nearest tenth\.$/)))
        return tenth(p, +m[1] * (4 / 3) * 3.14 * Number(m[2]) ** 3);
      if ((m = p.prompt.match(/^In a made-up town called [A-Z][a-z]+(?: [A-Z][a-z]+)?, (\d+) people live on a rectangle of land (\d+) miles by (\d+) miles\. What is the population density \(the people on each square mile\), in people per square mile\?$/)))
        return expectAnswer(p, +m[1] / (+m[2] * +m[3]));
      if ((m = p.prompt.match(/^A made-up county called [A-Z][a-z]+(?: [A-Z][a-z]+)? County covers (\d+) square miles and has a population density of (\d+) people per square mile\. How many people live there\?$/)))
        return expectAnswer(p, +m[1] * +m[2]);
      if ((m = p.prompt.match(/^On a made-up island, (\d+) people live on a circle of land with a radius of (\d+) miles\. What is the population density \(people on each square mile\)\? Use 3\.14 for π and round to the nearest whole number\.$/))) {
        if (p.decimalPlaces !== 0) return "the prompt asks for a whole number, the key has no decimalPlaces 0";
        return expectAnswer(p, +m[1] / (3.14 * Number(m[2]) ** 2));
      }
      return "unread";
    },
  };
}
