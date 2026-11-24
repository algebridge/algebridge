import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** "3", "3/2" → a number. */
const frac = (t: string) => {
  const [n, d] = t.split("/").map(Number);
  return d === undefined ? n : n / d;
};
const FRAC = "(\\d+(?:/\\d+)?)";
const INT = "(-?\\d+)";
const NUM = "(-?\\d+(?:\\.\\d+)?)";

/** "(3, -2)" → [3, -2]; anything else → null. */
function point(t: string): [number, number] | null {
  const m = t.replace(/[−–]/g, "-").match(/^\((-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)$/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** Every "XY = n" in a run of text, keyed by the two letters in sorted order. */
function lengths(text: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const m of text.matchAll(/\b([A-Z])([A-Z]) = (\d+)/g)) out.set([m[1], m[2]].sort().join(""), Number(m[3]));
  return out;
}
const key = (a: string, b: string) => [a, b].sort().join("");

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;
  return {
    "geo-dilations": (p) => {
      let m;
      if ((m = p.prompt.match(new RegExp(`^Point ([A-Z])\\(${INT}, ${INT}\\) is dilated from center ([A-Z])\\(${INT}, ${INT}\\) with scale factor ${FRAC}, so every distance from \\4 is multiplied by ${FRAC}\\. What are the coordinates of the image \\1′ \\(the new point\\)\\?$`)))) {
        const [x, y, a, b, k] = [Number(m[2]), Number(m[3]), Number(m[5]), Number(m[6]), frac(m[7])];
        const want = [a + k * (x - a), b + k * (y - b)];
        return onlyRight(p, (c) => {
          const q = point(c);
          return !!q && close(q[0], want[0]) && close(q[1], want[1]);
        });
      }
      if ((m = p.prompt.match(new RegExp(`^A dilation from center ([A-Z])\\(${INT}, ${INT}\\) multiplies every distance from \\1 by the scale factor\\. It takes [A-Z]\\(${INT}, ${INT}\\) to [A-Z]′\\(${NUM}, ${NUM}\\)\\. What is the scale factor\\? If it is not a whole number, write it as a decimal\\.$`)))) {
        const [a, b, x, y, x2, y2] = m.slice(2, 8).map(Number);
        const kx = (x2 - a) / (x - a);
        const ky = (y2 - b) / (y - b);
        if (!close(kx, ky)) return "the point and its image are not on one ray from the center";
        return expectAnswer(p, kx);
      }
      if ((m = p.prompt.match(new RegExp(`^A dilation multiplies every distance from its center by the scale factor ${FRAC}\\. It takes [A-Z]\\(${INT}, ${INT}\\) to [A-Z]′\\(${NUM}, ${NUM}\\)\\. What are the coordinates of the center of the dilation\\?$`)))) {
        const k = frac(m[1]);
        const [x, y, x2, y2] = m.slice(2, 6).map(Number);
        // P′ = C + k(P − C)  →  C = (P′ − kP) / (1 − k)
        const want = [(x2 - k * x) / (1 - k), (y2 - k * y) / (1 - k)];
        return onlyRight(p, (c) => {
          const q = point(c);
          return !!q && close(q[0], want[0]) && close(q[1], want[1]);
        });
      }
      if ((m = p.prompt.match(new RegExp(`^Segment ([A-Z]{2}) on a drawing is (\\d+) (cm|inches|units) long\\. The drawing is dilated \\(stretched or shrunk from a center point\\) with scale factor ${FRAC}, and the center is not on line \\1\\. How long is the image \\S+, in \\3\\?$`)))) {
        return expectAnswer(p, Number(m[2]) * frac(m[4]));
      }
      if ((m = p.prompt.match(new RegExp(`^A drawing is dilated \\(stretched or shrunk from a center point\\) with scale factor ${FRAC}\\. Segment ([A-Z]{2}) becomes \\S+, which is (\\d+) (cm|inches|units) long\\. How long is \\2, in \\4\\?$`)))) {
        return expectAnswer(p, Number(m[3]) / frac(m[1]));
      }
      if ((m = p.prompt.match(new RegExp(`^Segment ([A-Z]{2}) is dilated \\(stretched or shrunk from a center point\\) with scale factor ${FRAC}\\. The center (lies on line|is not on line) \\1\\. Which statement about the image (\\S+) is true\\?$`)))) {
        const [seg, k, on, I] = [m[1], frac(m[2]), m[3] === "lies on line", m[4]];
        return onlyRight(p, (c) => {
          const s = c.match(new RegExp(`^(\\S+) (lies on line|is on a new line parallel to|is perpendicular to|is parallel to) ([A-Z]{2}) and is (?:${FRAC} times as long as|the same length as) ([A-Z]{2})$`));
          if (!s || s[1] !== I || s[3] !== seg || s[5] !== seg) return false;
          const placeRight = on ? s[2] === "lies on line" : s[2] === "is on a new line parallel to";
          const lengthRight = s[4] !== undefined ? close(frac(s[4]), k) : k === 1;
          return placeRight && lengthRight;
        });
      }
      if ((m = p.prompt.match(new RegExp(`^Point ([A-Z]) is the center of a dilation, which multiplies every distance from \\1 by the scale factor ${FRAC}\\. Point ([A-Z]) is (\\d+) units from \\1, and \\3′ is its image\\. How far is \\3′ from ([A-Z])\\?$`)))) {
        const k = frac(m[2]);
        const d = Number(m[4]);
        if (m[5] === m[1]) return expectAnswer(p, k * d);
        if (m[5] === m[3]) return expectAnswer(p, Math.abs(k * d - d));
        return "asks about a point it never named";
      }
      return "unread";
    },

    "geo-similar-triangles": (p) => {
      let m;
      const corr = /^Sail ([A-Z]{3}) and model ([A-Z]{3}) are similar \(same shape, different size\), with corners ([A-Z]), ([A-Z]), ([A-Z]) matching ([A-Z]), ([A-Z]), ([A-Z])\. (.*)$/;
      if ((m = p.prompt.match(corr))) {
        const [t1, t2] = [m[1], m[2]];
        const map = new Map<string, string>([
          [m[3], m[6]],
          [m[4], m[7]],
          [m[5], m[8]],
        ]);
        if (![...t1].every((l) => map.has(l)) || new Set(map.values()).size !== 3 || ![...t2].every((l) => [...map.values()].includes(l))) return "the matching is not a one-to-one pairing";
        const image = (s: string) => key(map.get(s[0])!, map.get(s[1])!);
        const rest = m[9];
        let r;
        if ((r = rest.match(/^([A-Z]{2}) = (\d+) cm and ([A-Z]{2}) = (\d+) cm\. The perimeter \(distance around\) of sail ([A-Z]{3}) is (\d+) cm\. Find the model's perimeter, in cm\.$/))) {
          const [s1, v, s2, w, from, per, to] = [r[1], Number(r[2]), r[3], Number(r[4]), r[5], Number(r[6]), t2];
          if (from !== t1 || to !== t2 || image(s1) !== key(s2[0], s2[1])) return "the two sides given do not match";
          return expectAnswer(p, (per * w) / v);
        }
        if ((r = rest.match(/^(.*)\. Find ([A-Z]{2})\.$/))) {
          const known = lengths(r[1]);
          const ask = r[2];
          const inT1 = [...ask].every((l) => t1.includes(l));
          // The scale factor from t1 to t2, from any side known in both.
          let ratio = NaN;
          for (const [s, v] of known) if ([...s].every((l) => t1.includes(l)) && known.has(image(s))) ratio = known.get(image(s))! / v;
          if (!Number.isFinite(ratio)) return "no side is known in both triangles";
          if (!inT1) {
            // ask is in t2: find its partner in t1.
            const partner = [...known.keys()].find((s) => [...s].every((l) => t1.includes(l)) && image(s) === key(ask[0], ask[1]));
            if (!partner) return "the matching side is not given";
            return expectAnswer(p, known.get(partner)! * ratio);
          }
          const partner = known.get(image(ask));
          if (partner === undefined) return "the matching side is not given";
          return expectAnswer(p, partner / ratio);
        }
        return "unread";
      }
      const choiceIs = (want: "AA" | "SSS" | "SAS" | "no") => (c: string) => (want === "no" ? /^No\b/.test(c) : c === `Yes, by ${want} similarity`);
      if ((m = p.prompt.match(/^A flag is cut as triangle ([A-Z]{3}), with angle ([A-Z]) = (\d+)° and angle ([A-Z]) = (\d+)°\. A second flag is triangle ([A-Z]{3}), with angle ([A-Z]) = (\d+)° and angle ([A-Z]) = (\d+)°\. Are the flags similar \(same shape, different size\)\?$/))) {
        const a = [Number(m[3]), Number(m[5])];
        const b = [Number(m[8]), Number(m[10])];
        const all = (x: number[]) => [...x, 180 - x[0] - x[1]].sort((u, v) => u - v);
        const [A, B] = [all(a), all(b)];
        if (A[0] <= 0 || B[0] <= 0) return "angles add to 180 or more";
        return onlyRight(p, choiceIs(A.every((v, j) => v === B[j]) ? "AA" : "no"));
      }
      if ((m = p.prompt.match(/^Sail ([A-Z]{3}) has sides (\d+), (\d+) and (\d+) cm\. Sail ([A-Z]{3}) has sides (\d+), (\d+) and (\d+) cm\. Are the sails similar \(same shape, different size\)\?$/))) {
        const A = [m[2], m[3], m[4]].map(Number).sort((u, v) => u - v);
        const B = [m[6], m[7], m[8]].map(Number).sort((u, v) => u - v);
        if (A[0] + A[1] <= A[2] || B[0] + B[1] <= B[2]) return "a side list is not a triangle";
        const r = B[0] / A[0];
        return onlyRight(p, choiceIs(close(B[1] / A[1], r) && close(B[2] / A[2], r) ? "SSS" : "no"));
      }
      if ((m = p.prompt.match(/^Sail ([A-Z]{3}) \(lengths in cm\) has ([A-Z]{2}) = (\d+), ([A-Z]{2}) = (\d+) and angle ([A-Z]) = (\d+)°\. Sail ([A-Z]{3}) has ([A-Z]{2}) = (\d+), ([A-Z]{2}) = (\d+) and angle ([A-Z]) = (\d+)°\. Are the sails similar \(same shape, different size\)\?$/))) {
        // The angle must sit between its triangle's two given sides.
        const between = (s1: string, s2: string, v: string) => s1.includes(v) && s2.includes(v);
        if (!between(m[2], m[4], m[6]) || !between(m[9], m[11], m[13])) return "the angle is not between the given sides";
        const [p1, q1, ang1, p2, q2, ang2] = [m[3], m[5], m[7], m[10], m[12], m[14]].map(Number);
        const sas = ang1 === ang2 && (close(p2 / p1, q2 / q1) || close(p2 / q1, q2 / p1));
        return onlyRight(p, choiceIs(sas ? "SAS" : "no"));
      }
      if ((m = p.prompt.match(/^A roof frame is triangle ([A-Z]{3})\. A crossbeam ([A-Z]{2}) joins point ([A-Z]) on side ([A-Z]{2}) to point ([A-Z]) on side ([A-Z]{2}), parallel to the base ([A-Z]{2})\. Lengths are in feet\. (.*)\. Find ([A-Z]{2})\.$/))) {
        const [D, sideD, E, sideE, far] = [m[3], m[4], m[5], m[6], m[7]];
        const A = [...sideD].find((l) => sideE.includes(l));
        const B = [...sideD].find((l) => l !== A);
        const C = [...sideE].find((l) => l !== A);
        if (!A || !B || !C || key(B, C) !== key(far[0], far[1])) return "could not read the triangle";
        const known = lengths(m[8]);
        const get = (a: string, b: string) => known.get(key(a, b));
        const [AD, DB, AE, EC, BC] = [get(A, D), get(D, B), get(A, E), get(E, C), get(B, C)];
        const t = AD !== undefined && DB !== undefined ? AD / (AD + DB) : AE !== undefined && EC !== undefined ? AE / (AE + EC) : NaN;
        if (!Number.isFinite(t)) return "not enough pieces given";
        const ask = key(m[9][0], m[9][1]);
        if (ask === key(E, C) && AE !== undefined) return expectAnswer(p, (AE / t) * (1 - t));
        if (ask === key(A, E) && EC !== undefined) return expectAnswer(p, (EC / (1 - t)) * t);
        if (ask === key(D, E) && BC !== undefined) return expectAnswer(p, BC * t);
        return "unread";
      }
      if ((m = p.prompt.match(/^Triangle ([A-Z]{3}) has a right angle at ([A-Z])\. A line from \2 meets the hypotenuse ([A-Z]{2}) \(the side across from \2\) at a right angle, at point ([A-Z])\. ([A-Z]{2}) = (\d+) and ([A-Z]{2}) = (\d+)\. How long is (?:the line|leg) ([A-Z]{2})(?: \(the altitude\))?\?$/))) {
        // Coordinates: D at the origin, the hypotenuse on the x-axis, C straight above D.
        const [C, D] = [m[2], m[4]];
        const [A, B] = [m[3][0], m[3][1]];
        const known = lengths(`${m[5]} = ${m[6]} and ${m[7]} = ${m[8]}`);
        const AD = known.get(key(A, D));
        const DB = known.get(key(D, B));
        if (AD === undefined || DB === undefined) return "the two pieces of the hypotenuse are not given";
        const at: Record<string, [number, number]> = { [A]: [-AD, 0], [B]: [DB, 0], [D]: [0, 0], [C]: [0, Math.sqrt(AD * DB)] };
        // The angle at C must be right.
        const u = [at[A][0] - at[C][0], at[A][1] - at[C][1]];
        const v = [at[B][0] - at[C][0], at[B][1] - at[C][1]];
        if (!close(u[0] * v[0] + u[1] * v[1], 0)) return "the angle at the right-angle vertex is not right";
        const [P, Q] = [at[m[9][0]], at[m[9][1]]];
        if (!P || !Q) return "asks about a point it never named";
        return expectAnswer(p, Math.hypot(P[0] - Q[0], P[1] - Q[1]));
      }
      if ((m = p.prompt.match(/^[A-Z][a-z]+ is (\d+) feet tall and casts a shadow (\d+) feet long\. At the same moment, a ([a-z ]+) nearby casts a shadow (\d+) feet long\. How tall is the \3, in feet\?$/))) {
        return expectAnswer(p, (Number(m[1]) / Number(m[2])) * Number(m[4]));
      }
      if ((m = p.prompt.match(/^[A-Z][a-z]+ is (\d+) feet tall and casts a shadow (\d+) feet long\. At the same moment, a ([a-z ]+) nearby that is (\d+) feet tall casts a shadow\. How long is the \3's shadow, in feet\?$/))) {
        return expectAnswer(p, Number(m[4]) / (Number(m[1]) / Number(m[2])));
      }
      return "unread";
    },

    "geo-scale-area-volume": (p) => {
      let m;
      if ((m = p.prompt.match(new RegExp(`^A ([a-z ]+) covers (\\d+) square (\\w+)\\. A copy is made with scale factor ${FRAC} \\(every length is multiplied by ${FRAC}\\)\\. How much area does the copy cover, in square \\3\\?$`)))) {
        return expectAnswer(p, Number(m[2]) * frac(m[4]) ** 2);
      }
      if ((m = p.prompt.match(new RegExp(`^A ([a-z ]+) holds (\\d+) cubic (\\w+)\\. A copy is built with scale factor ${FRAC} \\(every length is multiplied by ${FRAC}\\)\\. How much does the copy hold, in cubic \\3\\?$`)))) {
        return expectAnswer(p, Number(m[2]) * frac(m[4]) ** 3);
      }
      if ((m = p.prompt.match(/^Two ([a-z ]+) have the same shape and cover (\d+) and (\d+) square (\w+)\. What scale factor \(the number every length is multiplied by\) takes the smaller to the larger\? If it is not a whole number, write it as a decimal\.$/))) {
        const [a, b] = [Number(m[2]), Number(m[3])];
        return expectAnswer(p, Math.sqrt(Math.max(a, b) / Math.min(a, b)));
      }
      if ((m = p.prompt.match(/^Two ([a-z ]+) have the same shape and hold (\d+) and (\d+) cubic (\w+)\. What scale factor \(the number every length is multiplied by\) takes the smaller to the larger\? If it is not a whole number, write it as a decimal\.$/))) {
        const [a, b] = [Number(m[2]), Number(m[3])];
        return expectAnswer(p, Math.cbrt(Math.max(a, b) / Math.min(a, b)));
      }
      if ((m = p.prompt.match(/^Two ([a-z ]+) have the same shape and hold (\d+) and (\d+) cubic cm\. The smaller needs (\d+) square cm of paint to cover its outside\. How many square cm of paint does the larger need\?$/))) {
        const [a, b, s] = [Number(m[2]), Number(m[3]), Number(m[4])];
        if (!(b > a)) return "the first solid is not the smaller";
        return expectAnswer(p, s * Math.cbrt(b / a) ** 2);
      }
      if ((m = p.prompt.match(/^Two ([a-z ]+) have the same shape and cover (\d+) and (\d+) square inches\. One side of the smaller is (\d+) inches long\. How long is the matching side of the larger, in inches\?$/))) {
        const [a, b, l] = [Number(m[2]), Number(m[3]), Number(m[4])];
        if (!(b > a)) return "the first figure is not the smaller";
        return expectAnswer(p, l * Math.sqrt(b / a));
      }
      if ((m = p.prompt.match(/^A ([a-z -]+) is rebuilt with every length multiplied by (\d+)\. The new ([a-z ]+) is how many times the old \3\?(?: \(Surface area is the area of the whole outside\.\))?$/))) {
        const k = Number(m[2]);
        const power = { volume: 3, "surface area": 2, "area of the base": 2, height: 1 }[m[3]];
        if (!power) return "unread";
        return onlyRight(p, (c) => {
          const t = c.match(/^(\d+) times$/);
          return !!t && Number(t[1]) === k ** power;
        });
      }
      if ((m = p.prompt.match(/^A model of a ([a-z ]+) is built so that every length is 1\/(\d+) of the real length\. The real \1 has a (volume|surface area)(?: \(the area to paint\))? of (\d+) (cubic|square) feet\. What is the model's \3, in \5 feet\?$/))) {
        const power = m[3] === "volume" ? 3 : 2;
        if ((power === 3) !== (m[5] === "cubic")) return "the units do not fit the measure";
        return expectAnswer(p, Number(m[4]) / Number(m[2]) ** power);
      }
      return "unread";
    },
  };
}
