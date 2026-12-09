import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Area and Surface Area. Each reads the numbers from
   the prompt text and works the answer out a different way than the
   generator does: Heron's formula for the right triangle, the average of the
   parallel sides for the trapezoid, the box around an L-shape, the
   perimeter-times-length for a tent, and every choice evaluated as arithmetic. */

const S = (t: string) => t.replace(/\s+/g, " ").trim();

/** Heron's formula: a triangle's area from its three sides alone. */
function heron(a: number, b: number, c: number): number {
  const s = (a + b + c) / 2;
  return Math.sqrt(s * (s - a) * (s - b) * (s - c));
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close, evaluate } = h;
  return {
    "p6-parallelogram-triangle-area": (p) => {
      const t = S(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^(\w+) cuts a parallelogram from felt with a base of (\d+) inches and a height of (\d+) inches\. (\w+) cuts a triangle with a base of (\d+) inches and a height of (\d+) inches\. Whose piece has more area, and by how much\?$/))) {
        const [n1, n2] = [m[1], m[4]];
        const pg = +m[2] * +m[3];
        const tr = (+m[5] * +m[6]) / 2;
        return onlyRight(p, (c) => {
          if (c === "Their pieces have the same area.") return pg === tr;
          const w = c.match(/^(\w+)'s piece, by (\d+) square inches$/);
          if (!w || pg === tr) return false;
          const winner = pg > tr ? n1 : n2;
          return w[1] === winner && +w[2] === Math.abs(pg - tr);
        });
      }
      if ((m = t.match(/is a parallelogram with a base of (\d+) (\w+), a slanted side of (\d+) \2 and a height of (\d+) \2\. What is its area in square \2\?$/))) {
        if (+m[3] <= +m[4]) return "the slanted side must be longer than the height";
        return expectAnswer(p, +m[1] * +m[4]);
      }
      if ((m = t.match(/^A corner of a garden is a triangle\. Two sides meet at a square corner and measure (\d+) and (\d+) (\w+)\. The long side is (\d+) \3\. What is its area in square \3\?$/))) {
        const [a, b, c] = [+m[1], +m[2], +m[4]];
        if (a * a + b * b !== c * c) return "the sides do not make a right triangle";
        return expectAnswer(p, heron(a, b, c));
      }
      if ((m = t.match(/^A (triangular|parallelogram-shaped) .+ has an area of (\d+) square (\w+) and a (base|height) of (\d+) \3\. What is its (base|height) in \3\?$/))) {
        if (m[4] === m[6]) return "the question asks for the side it gives";
        const A = +m[2];
        const known = +m[5];
        const want = m[1] === "triangular" ? (2 * A) / known : A / known;
        if (!Number.isInteger(want)) return "the missing side does not come out whole";
        return expectAnswer(p, want);
      }
      if ((m = t.match(/^(.+?) with a base of (\d+) (\w+) and a height of (\d+) \3\. What is its area in square \3\?$/))) {
        const area = +m[2] * +m[4];
        if (/parallelogram/.test(m[1])) return expectAnswer(p, area);
        if (/triangle/.test(m[1])) return expectAnswer(p, area / 2);
        return "the shape is not named";
      }
      return "unread";
    },

    "p6-polygon-area": (p) => {
      const t = S(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^A floor plan is a rectangle (\d+) feet by (\d+) feet with a corner (\d+) feet by (\d+) feet removed\. Which expression gives its area in square feet\?$/))) {
        const want = +m[1] * +m[2] - +m[3] * +m[4];
        return onlyRight(p, (c) => close(evaluate(c), want));
      }
      if ((m = t.match(/^The front of a barn is a rectangle (\d+) feet wide and (\d+) feet tall, with a triangle on top\. The triangle has a base of (\d+) feet and a height of (\d+) feet\. Which expression gives the area in square feet\?$/))) {
        const want = +m[1] * +m[2] + (+m[3] * +m[4]) / 2;
        return onlyRight(p, (c) => close(evaluate(c), want));
      }
      if ((m = t.match(/^An L-shaped .+ is (\d+) (\w+) across the bottom and (\d+) \2 tall\. The bottom bar of the L is (\d+) \2 wide\. The upright bar is (\d+) \2 wide\. What is its area in square \2\?$/))) {
        const [W, H, t1, t2] = [+m[1], +m[3], +m[4], +m[5]];
        // The box around the L, minus the empty corner.
        return expectAnswer(p, W * H - (W - t2) * (H - t1));
      }
      if ((m = t.match(/^An? .+ is a trapezoid\. Its two parallel sides \(they never meet\) are (\d+) (\w+) and (\d+) \2 long and (\d+) \2 apart\. Split it into a rectangle and triangles\. What is its area in square \2\?$/))) {
        // The average of the parallel sides times the distance between them.
        return expectAnswer(p, ((+m[1] + +m[3]) / 2) * +m[4]);
      }
      if ((m = t.match(/^.+ is a rectangle (\d+) (\w+) wide and (\d+) \2 tall, with a triangle on top\. The triangle has a base of (\d+) \2 and a height of (\d+) \2\. What is the area in square \2\?$/))) {
        return expectAnswer(p, +m[1] * +m[3] + (+m[4] * +m[5]) / 2);
      }
      if ((m = t.match(/^An? \w+ is made of two rectangles\. The first is (\d+) (\w+) by (\d+) \2\. The second is (\d+) \2 wide\. The whole area is (\d+) square \2\. How many \2 long is the second rectangle\?$/))) {
        const rest = +m[5] - +m[1] * +m[3];
        if (rest <= 0 || rest % +m[4] !== 0) return "the second rectangle's length does not come out whole";
        return expectAnswer(p, rest / +m[4]);
      }
      // Two rectangles, one taken out of the other.
      const pairs = [...t.matchAll(/(\d+) (feet|meters|inches) by (\d+) \2/g)];
      if (pairs.length === 2 && /How many|What is the area of the poster that is left/.test(t)) {
        const [W, L] = [+pairs[0][1], +pairs[0][3]];
        const [w, l] = [+pairs[1][1], +pairs[1][3]];
        if (w >= W || l >= L) return "the cut-out does not fit inside";
        if (!new RegExp(`square ${pairs[0][2]}`).test(t)) return "the unit asked for does not match";
        return expectAnswer(p, W * L - w * l);
      }
      return "unread";
    },

    "p6-surface-area": (p) => {
      const t = S(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(/^A box is (\d+) (\w+) by (\d+) \2 by (\d+) \2\. Which measurement tells (.+)\?$/))) {
        const [l, w, hh] = [+m[1], +m[3], +m[4]];
        const faces = [l * w, l * w, l * hh, l * hh, w * hh, w * hh];
        const SA = faces.reduce((s, f) => s + f, 0);
        const V = l * w * hh;
        const covers = /cover/.test(m[5]);
        const holds = /holds|fills/.test(m[5]);
        if (covers === holds) return "the question is not clearly about covering or holding";
        const unit = m[2];
        return onlyRight(p, (c) => {
          const k = c.match(/^(\d+) (square|cubic) (\w+)$/);
          if (!k || k[3] !== unit) return false;
          return covers ? +k[1] === SA && k[2] === "square" : +k[1] === V && k[2] === "cubic";
        });
      }
      if ((m = t.match(/^A cube-shaped .+ needs (\d+) square (\w+) of .+ to cover all its faces\. How long is each edge, in \2\?$/))) {
        const edge = Math.sqrt(+m[1] / 6);
        if (!Number.isInteger(edge)) return "the edge does not come out whole";
        return expectAnswer(p, edge);
      }
      if ((m = t.match(/^A cube-shaped .+ has edges that are (\d+) (\w+) long\. How many square \2 of .+ cover all 6 of its faces\?$/))) {
        const faces = Array.from({ length: 6 }, () => +m![1] * +m![1]);
        return expectAnswer(p, faces.reduce((s, f) => s + f, 0));
      }
      if ((m = t.match(/^A net \(a flat pattern\) folds into a box\. (\[\[.+\]\]) What is its surface area \(all faces added\) in square (\w+)\?$/))) {
        const tab = tablesIn(m[1])[0];
        const sizeRow = tab?.find((r) => /^Size \(/.test(r.label));
        const countRow = tab?.find((r) => r.label === "Number of faces");
        if (!sizeRow || !countRow || sizeRow.cells.length !== countRow.cells.length) return "could not read the table";
        const abbr = sizeRow.label.match(/^Size \((\w+)\)$/)?.[1];
        const full = abbr === "cm" ? "centimeters" : abbr === "in" ? "inches" : "";
        if (full !== m[2]) return "the unit in the table does not match the unit asked for";
        let total = 0;
        for (let i = 0; i < sizeRow.cells.length; i++) {
          const dim = sizeRow.cells[i].match(/^(\d+) by (\d+)$/);
          if (!dim) return "could not read a face size";
          total += +dim[1] * +dim[2] * Number(countRow.cells[i]);
        }
        return expectAnswer(p, total);
      }
      if ((m = t.match(/^A gift box is a square pyramid\. Its square base is (\d+) (\w+) on each side\. Each of its 4 triangle faces has a base of (\d+) \2 and a height of (\d+) \2\. How many square \2 of paper cover all of it\?$/))) {
        if (m[1] !== m[3]) return "the triangle base is not the side of the square";
        return expectAnswer(p, +m[1] * +m[1] + 4 * ((+m[3] * +m[4]) / 2));
      }
      if ((m = t.match(/^The roof of a gazebo is a square pyramid with no bottom\. Each of its 4 triangle faces has a base of (\d+) (\w+) and a height of (\d+) \2\. How many square \2 of shingles cover the roof\?$/))) {
        return expectAnswer(p, 4 * ((+m[1] * +m[3]) / 2));
      }
      if ((m = t.match(/^A tent is a triangular prism\. Its floor is (\d+) feet by (\d+) feet\. Its 2 triangle ends are (\d+) feet wide and (\d+) feet tall\. Its 2 sloped sides are (\d+) feet by (\d+) feet\. How many square feet of fabric cover all 5 faces\?$/))) {
        const [fw, len, base, ht, slope, sideLen] = m.slice(1, 7).map(Number);
        if (fw !== base || len !== sideLen) return "the floor does not match the triangle and the sides";
        // The slope must be the slanted side of an even (isosceles) triangle end.
        if (Math.abs(Math.hypot(base / 2, ht) - slope) > 1e-9) return "the sloped side does not fit the triangle end";
        // The distance around the triangle times the length covers the floor and both slopes; the two ends are the triangles.
        return expectAnswer(p, (base + 2 * slope) * len + 2 * ((base * ht) / 2));
      }
      if ((m = t.match(/^(?:A|An) .+ is (\d+) (\w+) long, (\d+) \2 wide and (\d+) \2 tall\. How many square \2 of .+\?$/))) {
        const [l, w, hh] = [+m[1], +m[3], +m[4]];
        // Every face, one at a time: 2 of each size.
        const faces = [l * w, l * w, l * hh, l * hh, w * hh, w * hh];
        return expectAnswer(p, faces.reduce((s, f) => s + f, 0));
      }
      return "unread";
    },
  };
}
