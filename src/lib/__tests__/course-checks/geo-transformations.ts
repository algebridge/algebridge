import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus, single spaces. */
const norm = (t: string) => t.replace(/[−–]/g, "-").replace(/\s+/g, " ").trim();

type Pt = [number, number];
type Fn = (p: Pt) => Pt;

function point(t: string): Pt | null {
  const m = norm(t).match(/^\((-?\d+), (-?\d+)\)$/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

const same = (a: Pt, b: Pt) => Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9;
const round = (v: number) => Math.round(v * 1e9) / 1e9;

/**
 * A move read from words, worked out with trigonometry rather than a table:
 * a rotation by θ about the origin, a reflection over a line through the
 * origin at angle φ, or a translation.
 */
function move(text: string): { f: Fn; slide: boolean } | null {
  const t = norm(text).replace(/^a /, "");
  let m;
  if ((m = t.match(/^translat(?:ed|ion) by ⟨(-?\d+), (-?\d+)⟩$/))) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    return { f: ([x, y]) => [x + a, y + b], slide: true };
  }
  if ((m = t.match(/^reflect(?:ed|ion) over the (x-axis|y-axis|line y = x|line y = -x)$/))) {
    const phi = ({ "x-axis": 0, "y-axis": 90, "line y = x": 45, "line y = -x": 135 } as Record<string, number>)[m[1]];
    const r = (2 * phi * Math.PI) / 180;
    return { f: ([x, y]) => [round(x * Math.cos(r) + y * Math.sin(r)), round(x * Math.sin(r) - y * Math.cos(r))], slide: false };
  }
  if ((m = t.match(/^rotat(?:ed|ion)(?: of)? (\d+)° (?:(counterclockwise|clockwise) )?about the origin$/))) {
    const deg = Number(m[1]);
    if (!m[2] && deg !== 180) return null;
    const r = ((m[2] === "clockwise" ? -deg : deg) * Math.PI) / 180;
    return { f: ([x, y]) => [round(x * Math.cos(r) - y * Math.sin(r)), round(x * Math.sin(r) + y * Math.cos(r))], slide: false };
  }
  return null;
}

const TESTS: Pt[] = [[2, 5], [-3, 1], [0, 0], [7, -4]];
const sameMap = (f: Fn, g: Fn) => TESTS.every((p) => same(f(p), g(p)));

/** Regular polygons by name, and other shapes by their folds and turns. */
const REGULAR: Record<string, number> = {
  "an equilateral triangle": 3,
  "a square": 4,
  "a regular pentagon": 5,
  "a regular hexagon": 6,
  "a regular octagon": 8,
  "a regular nonagon (9 sides)": 9,
  "a regular decagon (10 sides)": 10,
  "a regular dodecagon (12 sides)": 12,
};
const OTHER: Record<string, { lines: number; turns: number }> = {
  "a rectangle that is not a square": { lines: 2, turns: 2 },
  "a rhombus that is not a square": { lines: 2, turns: 2 },
  "a parallelogram with no right angles and two different side lengths": { lines: 0, turns: 2 },
  "an isosceles trapezoid": { lines: 1, turns: 1 },
  "a kite that is not a rhombus": { lines: 1, turns: 1 },
  "an isosceles triangle that is not equilateral": { lines: 1, turns: 1 },
  "a scalene triangle": { lines: 0, turns: 1 },
};

/** Lines of symmetry and number of turns (counting 360°) of a named shape. */
function shape(text: string): { lines: number; turns: number } | null {
  const t = norm(text);
  let low = t.charAt(0).toLowerCase() + t.slice(1);
  // "a stop sign (a regular octagon)": the shape is the last bracket when it is a shape we know.
  const br = low.match(/^[^()]+ \((.+)\)$/);
  if (br && !OTHER[low] && !REGULAR[low]) {
    const inner = br[1];
    if (REGULAR[inner] || OTHER[inner] || /^a regular polygon with \d+ sides$/.test(inner)) low = inner;
  }
  const m = low.match(/^a regular polygon with (\d+) sides$/);
  const n = m ? Number(m[1]) : REGULAR[low];
  if (n) return { lines: n, turns: n };
  return OTHER[low] ?? null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  /** The x where a linear expression in x is zero. */
  const root = (g: (x: number) => number) => {
    const g0 = g(0);
    const slope = g(1) - g0;
    if (!h.close(g(7), g0 + 7 * slope) || slope === 0) throw new Error("not linear");
    return -g0 / slope;
  };
  const ev = (e: string, x: number) => h.evaluate(norm(e), { x });

  return {
    "geo-rigid-motions": (p) => {
      // Take the plain-word glosses and the game-piece frame back off so the math can be read.
      const q = norm(p.prompt)
        .replace(/ \(0, 0\)/g, "")
        .replace(", and then the new point (its image) is ", ", and then its image is ")
        .replace(/^A game piece on a coordinate grid is at point ([A-Z]\(.+?\))\. It /, "Point $1 ")
        .replace(/ Where does it land\? That spot is ([A-Z])′ \(its image\)\.$/, " Where is its image $1′?")
        .replace(/ Where does it land\? Give the coordinates of that spot, ([A-Z])′ \(its image\)\.$/, " What are the coordinates of its image $1′?")
        .replace(/^Which rule tells where every point \(x, y\) lands after (.+)\?$/, "Which rule describes $1?")
        .replace(/ \(x changes by -?\d+, y changes by -?\d+\)/, "");
      let m;
      if ((m = q.match(/^Point ([A-Z])\((-?\d+), (-?\d+)\) is translated by the vector ⟨(-?\d+), (-?\d+)⟩\. What are the coordinates of its image \1′\?$/))) {
        const want: Pt = [Number(m[2]) + Number(m[4]), Number(m[3]) + Number(m[5])];
        return onlyRight(p, (c) => !!point(c) && same(point(c)!, want));
      }
      if ((m = q.match(/^Point ([A-Z])\((-?\d+), (-?\d+)\) slides (\d+) units? (right|left) and (\d+) units? (up|down)\. Where is its image \1′\?$/))) {
        const want: Pt = [Number(m[2]) + (m[5] === "right" ? 1 : -1) * Number(m[4]), Number(m[3]) + (m[7] === "up" ? 1 : -1) * Number(m[6])];
        return onlyRight(p, (c) => !!point(c) && same(point(c)!, want));
      }
      if ((m = q.match(/^Point ([A-Z])(\(.+?\)) is (.+)\. Where is its image \1′\?$/))) {
        const start = point(m[2]);
        const mv = move(m[3]);
        if (!start || !mv) return "unread";
        const want = mv.f(start);
        return onlyRight(p, (c) => !!point(c) && same(point(c)!, want));
      }
      if ((m = q.match(/^Point ([A-Z])(\(.+?\)) is (.+?), and then its image is (.+?)\. Where does \1 end up\?$/))) {
        const start = point(m[2]);
        const [m1, m2] = [move(m[3]), move(m[4])];
        if (!start || !m1 || !m2) return "unread";
        const want = m2.f(m1.f(start));
        return onlyRight(p, (c) => !!point(c) && same(point(c)!, want));
      }
      if ((m = q.match(/^Which rule describes (.+)\?$/))) {
        const mv = move(m[1]);
        if (!mv) return "unread";
        return onlyRight(p, (c) => {
          const r = norm(c).match(/^\(x, y\) → \((-?[xy]), (-?[xy])\)$/);
          if (!r) return false;
          const part = (s: string, [x, y]: Pt) => (s.startsWith("-") ? -1 : 1) * (s.endsWith("x") ? x : y);
          return sameMap((pt) => [part(r[1], pt), part(r[2], pt)], mv.f);
        });
      }
      if ((m = q.match(/^A point is (.+?), and then its image is (.+?)\. Which single move does the same job for every point\?$/))) {
        const [m1, m2] = [move(m[1]), move(m[2])];
        if (!m1 || !m2) return "unread";
        const both: Fn = (pt) => m2.f(m1.f(pt));
        return onlyRight(p, (c) => {
          const mv = move(c);
          return !!mv && sameMap(mv.f, both);
        });
      }
      if ((m = q.match(/^Point (\(.+?\)) is reflected over a line through the origin or rotated about the origin, and its image is (\(.+?\))\. Which move was it\?$/))) {
        const [a, b] = [point(m[1]), point(m[2])];
        if (!a || !b) return "unread";
        return onlyRight(p, (c) => {
          const mv = move(c);
          return !!mv && !mv.slide && same(mv.f(a), b);
        });
      }
      if ((m = q.match(/^Segment PQ has endpoints P(\(.+?\)) and Q(\(.+?\))\. It is (.+)\. How long is the image segment P′Q′\?$/))) {
        const [a, b] = [point(m[1]), point(m[2])];
        const mv = move(m[3]);
        if (!a || !b || !mv) return "unread";
        const [a2, b2] = [mv.f(a), mv.f(b)];
        return expectAnswer(p, Math.hypot(b2[0] - a2[0], b2[1] - a2[1]));
      }
      if ((m = q.match(/^In (?:triangle ABC|quadrilateral ABCD), angle ABC measures (\d+)°\. The shape is (.+)\. What is the measure of angle A′B′C′, in degrees\?$/))) {
        if (!move(m[2])) return "unread";
        // Build the angle, move it, and measure it again.
        const deg = (Number(m[1]) * Math.PI) / 180;
        const mv = move(m[2])!;
        const B: Pt = [1, 2];
        const A: Pt = [B[0] + 3, B[1]];
        const C: Pt = [B[0] + 3 * Math.cos(deg), B[1] + 3 * Math.sin(deg)];
        const [A2, B2, C2] = [mv.f(A), mv.f(B), mv.f(C)];
        const u = [A2[0] - B2[0], A2[1] - B2[1]];
        const v = [C2[0] - B2[0], C2[1] - B2[1]];
        const got = (Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(u[0], u[1]) / Math.hypot(v[0], v[1])) * 180) / Math.PI;
        return expectAnswer(p, Math.round(got * 1e6) / 1e6);
      }
      if ((m = q.match(/^Triangle ABC has vertices A(\(.+?\)), B(\(.+?\)) and C(\(.+?\))\. It is (.+)\. What is the (x|y)-coordinate of ([ABC])′, the image of \6\?$/))) {
        const verts = [point(m[1]), point(m[2]), point(m[3])];
        const mv = move(m[4]);
        if (verts.some((v) => !v) || !mv) return "unread";
        const img = mv.f(verts["ABC".indexOf(m[6])]!);
        return expectAnswer(p, img[m[5] === "x" ? 0 : 1]);
      }
      return "unread";
    },

    "geo-symmetry": (p) => {
      const q = norm(p.prompt);
      let m;
      if ((m = q.match(/^(.+) is turned about its center\. What is the smallest turn, more than 0°, that makes it look exactly as it did before\? Give the angle in degrees\.$/))) {
        const s = shape(m[1]);
        if (!s) return "unread";
        return expectAnswer(p, 360 / s.turns);
      }
      if ((m = q.match(/^A logo is shaped like (.+)\. A line of symmetry is a fold line where the two halves match exactly\. How many lines of symmetry does the logo have\?$/))) {
        const s = shape(m[1]);
        if (!s) return "unread";
        return expectAnswer(p, s.lines);
      }
      if ((m = q.match(/^A line of symmetry is a fold line where the two halves match exactly\. How many lines of symmetry does (.+) have\?$/))) {
        const s = shape(m[1]);
        if (!s) return "unread";
        return expectAnswer(p, s.lines);
      }
      if ((m = q.match(/^(.+) is turned about its center\. Which of these turns leaves it looking exactly as it did before\?$/))) {
        const s = shape(m[1]);
        if (!s) return "unread";
        return onlyRight(p, (c) => {
          const a = norm(c).match(/^(\d+)°$/);
          return !!a && Number(a[1]) > 0 && Number(a[1]) < 360 && h.close(((Number(a[1]) * s.turns) / 360) % 1, 0);
        });
      }
      if ((m = q.match(/^Counting the full 360° turn, how many different turns about its center leave (.+) looking exactly as it did before\?$/))) {
        const s = shape(m[1]);
        if (!s) return "unread";
        return expectAnswer(p, s.turns);
      }
      if ((m = q.match(/^A regular polygon \(equal sides, equal angles\) is turned about its center\. The smallest turn, more than 0°, that leaves it looking the same is (\d+)°\. How many sides does it have\?$/))) {
        return expectAnswer(p, 360 / Number(m[1]));
      }
      if ((m = q.match(/^Which of these shapes has exactly (\d+) lines? of symmetry \(fold lines where the two halves match exactly\)\?$/))) {
        const k = Number(m[1]);
        return onlyRight(p, (c) => shape(c)?.lines === k);
      }
      if ((m = q.match(/^Which of these shapes looks exactly the same after it is turned (\d+)° about its center\?$/))) {
        const a = Number(m[1]);
        return onlyRight(p, (c) => {
          const s = shape(c);
          return !!s && (a * s.turns) % 360 === 0;
        });
      }
      if ((m = q.match(/^(Square|Regular pentagon|Regular hexagon|Regular octagon) ([A-H]+) has its corners \(vertices\) labeled in counterclockwise order\. It is turned (\d+)° (counterclockwise|clockwise) about its center\. After the turn, vertex ([A-H]) sits where which vertex was before\?$/))) {
        const n = { Square: 4, "Regular pentagon": 5, "Regular hexagon": 6, "Regular octagon": 8 }[m[1]]!;
        const letters = m[2];
        if (letters !== "ABCDEFGH".slice(0, n)) return "the labels do not match the polygon";
        // Put the vertices on a circle, turn the one asked about, and see which old vertex it lands on.
        const spot = (j: number): Pt => [Math.cos((2 * Math.PI * j) / n), Math.sin((2 * Math.PI * j) / n)];
        const turn = ((m[4] === "clockwise" ? -1 : 1) * Number(m[3]) * Math.PI) / 180;
        const [x, y] = spot(letters.indexOf(m[5]));
        const landed: Pt = [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)];
        const hit = letters.split("").findIndex((_, j) => Math.hypot(spot(j)[0] - landed[0], spot(j)[1] - landed[1]) < 1e-6);
        if (hit < 0) return "the turn does not land on a vertex";
        return onlyRight(p, (c) => norm(c) === letters[hit]);
      }
      return "unread";
    },

    "geo-angle-proofs": (p) => {
      const q = norm(p.prompt);
      let m;
      // Two angle expressions in x, with what the pair must satisfy.
      const pairAnswer = (e1: string, e2: string, equal: boolean, ask: string): string | null => {
        const x = root((v) => (equal ? ev(e1, v) - ev(e2, v) : ev(e1, v) + ev(e2, v) - 180));
        const [A1, A2] = [ev(e1, x), ev(e2, x)];
        if (!(A1 > 0 && A2 > 0 && A1 < 180 && A2 < 180)) return `the angles come out ${A1} and ${A2}`;
        if (/^What is x\?$/.test(ask)) return expectAnswer(p, x);
        if (/each angle/.test(ask)) return equal ? expectAnswer(p, A1) : "asks for each angle of a pair that is not equal";
        if (/larger angle/.test(ask)) return expectAnswer(p, Math.max(A1, A2));
        return "unread";
      };
      if ((m = q.match(/^Two streets cross at a corner\. Two angles directly across from each other \(vertical angles\) measure \((.+?)\)° and \((.+?)\)°\. (.+)$/))) return pairAnswer(m[1], m[2], true, m[3]);
      if ((m = q.match(/^Two streets cross at a corner\. Two angles side by side that make a straight line together \(a linear pair\) measure \((.+?)\)° and \((.+?)\)°\. (.+)$/))) return pairAnswer(m[1], m[2], false, m[3]);
      if ((m = q.match(/^Two parallel rails are cut by a line \(a transversal\)\. Two angles [^()]+ \((corresponding|alternate interior|alternate exterior|same-side interior|same-side exterior) angles\) measure \((.+?)\)° and \((.+?)\)°\. (.+)$/))) {
        return pairAnswer(m[2], m[3], !m[1].startsWith("same-side"), m[4]);
      }
      if ((m = q.match(/^A garden bed is shaped like a polygon with (\d+) sides\. What do the angles inside it \(its interior angles\) add up to, in degrees\?$/))) return expectAnswer(p, (Number(m[1]) - 2) * 180);
      if ((m = q.match(/^The angles inside a polygon \(its interior angles\) add up to (\d+)°\. How many sides does the polygon have\?$/))) return expectAnswer(p, Number(m[1]) / 180 + 2);
      if ((m = q.match(/^A floor tile is a regular polygon \(all sides and angles equal\) with (\d+) sides\. What is each angle inside the tile \(each interior angle\), in degrees\?$/))) return expectAnswer(p, ((Number(m[1]) - 2) * 180) / Number(m[1]));
      if ((m = q.match(/^You walk once around a regular polygon \(all sides and angles equal\) with (\d+) sides, turning at each corner\. How many degrees do you turn at each corner \(its exterior angle\)\?$/))) return expectAnswer(p, 360 / Number(m[1]));
      if ((m = q.match(/^Each angle inside a regular polygon \(each interior angle\) measures (\d+)°\. How many sides does the polygon have\?$/))) {
        // (n − 2) × 180 / n = I, so n = 360 / (180 − I).
        return expectAnswer(p, 360 / (180 - Number(m[1])));
      }
      if ((m = q.match(/^Walking around a convex polygon with (\d+) sides, you turn at each corner\. Those turns \(exterior angles\) are (.+) at (\d+) of the corners\. How many degrees is the turn at the last corner\?$/))) {
        const known = [...m[2].matchAll(/(\d+)°/g)].map((x) => Number(x[1]));
        if (known.length !== Number(m[1]) - 1 || Number(m[3]) !== known.length) return "the count of angles is off";
        return expectAnswer(p, 360 - known.reduce((a, b) => a + b, 0));
      }
      if ((m = q.match(/^A polygon with (\d+) sides has interior angles \(angles inside it\) of (.+)\. What is its last interior angle, in degrees\?$/))) {
        const n = Number(m[1]);
        const known = [...m[2].matchAll(/(\d+)°/g)].map((x) => Number(x[1]));
        if (known.length !== n - 1) return "the count of angles is off";
        const last = (n - 2) * 180 - known.reduce((a, b) => a + b, 0);
        if (!(last > 0 && last < 180)) return `the last angle comes out ${last}`;
        return expectAnswer(p, last);
      }
      if ((m = q.match(/^A triangular sail is shaped like triangle ABC\. Angle A measures \((.+?)\)°, angle B measures \((.+?)\)° and angle C measures \((.+?)\)°\. What is x\?$/))) {
        const [a, b, c] = [m[1], m[2], m[3]];
        const x = root((v) => ev(a, v) + ev(b, v) + ev(c, v) - 180);
        if ([a, b, c].some((e) => !(ev(e, x) > 0))) return "an angle comes out 0 or less";
        return expectAnswer(p, x);
      }
      if ((m = q.match(/^A triangular sail is shaped like triangle ABC\. Angle A measures \((.+?)\)° and angle B measures \((.+?)\)°\. The exterior angle at C \(made by extending side BC past C\) measures \((.+?)\)°\. What is x\?$/))) {
        const [a, b, c] = [m[1], m[2], m[3]];
        const x = root((v) => ev(a, v) + ev(b, v) - ev(c, v));
        if (!(ev(a, x) > 0 && ev(b, x) > 0 && ev(c, x) < 180)) return "the angles do not make a triangle";
        return expectAnswer(p, x);
      }
      if ((m = q.match(/^Point P lies on the perpendicular bisector of segment AB \(the line that crosses AB at its midpoint at a right angle\)\. PA = (.+?) and PB = (.+?)\. (What is x\?|How long is PA\?)$/))) {
        const [a, b] = [m[1], m[2]];
        const x = root((v) => ev(a, v) - ev(b, v));
        if (!(ev(a, x) > 0)) return "PA comes out 0 or less";
        return expectAnswer(p, m[3] === "What is x?" ? x : ev(a, x));
      }
      if ((m = q.match(/^(Two streets cross at a corner\.|Two parallel rails are cut by a line \(a transversal\)\.) What is always true about (.+?) \([^()]+\)\?$/))) {
        const pair = m[2];
        const parallel = m[1].startsWith("Two parallel");
        let equal: boolean;
        if (pair === "a pair of vertical angles" && !parallel) equal = true;
        else if (pair === "two angles that form a linear pair" && !parallel) equal = false;
        else if (parallel && /^a pair of (corresponding|alternate interior|alternate exterior) angles$/.test(pair)) equal = true;
        else if (parallel && /^a pair of same-side (interior|exterior) angles$/.test(pair)) equal = false;
        else return "unread";
        return onlyRight(p, (c) => {
          const t = norm(c);
          if (t === "They are equal.") return equal;
          const s = t.match(/^They add up to (\d+)°\.$/);
          return !!s && !equal && Number(s[1]) === 180;
        });
      }
      return "unread";
    },
  };
}
