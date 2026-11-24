import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus, no spaces. */
const norm = (t: string) => t.replace(/[−–]/g, "-").replace(/\s+/g, "");

type P = { x: number; y: number };
const NUM = String.raw`-?\d+(?:\.\d+)?`;
const PT = String.raw`\((${NUM}), (${NUM})\)`;

/** Every point written in a text, in order. */
function points(text: string): P[] {
  return [...text.replace(/[−–]/g, "-").matchAll(new RegExp(PT, "g"))].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
}

function point(text: string): P | null {
  const m = norm(text).match(/^\((-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\)$/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
}

const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const samePoint = (a: P | null, b: P) => !!a && eq(a.x, b.x) && eq(a.y, b.y);
const dist = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);

/** "3", "-3/4" → number. */
function fracValue(text: string): number | null {
  const m = norm(text).match(/^(-?\d+)(?:\/(\d+))?$/);
  if (!m) return null;
  return Number(m[1]) / (m[2] ? Number(m[2]) : 1);
}

/** A coefficient as written before x or y: "" → 1, "-" → -1, "+3" → 3. */
function coefValue(t: string): number {
  if (t === "" || t === "+") return 1;
  if (t === "-") return -1;
  return Number(t);
}

type Line = { m: number | null; b: number | null };

/** "y = 3x − 2", "the line 2x − y = 5", "the line through (1, 2) and (4, 8)". */
function readLine(text: string): Line | null {
  const t = text.replace(/^the line /, "");
  const pts = points(t);
  if (/^through /.test(t) && pts.length === 2) {
    const [a, b] = pts;
    if (a.x === b.x) return { m: null, b: null };
    const m = (b.y - a.y) / (b.x - a.x);
    return { m, b: a.y - m * a.x };
  }
  const s = norm(t);
  let m;
  if ((m = s.match(/^y=(-?)(?:\((\d+)\/(\d+)\)|(\d*))x([+-]\d+)?$/))) {
    const size = m[2] ? Number(m[2]) / Number(m[3]) : m[4] ? Number(m[4]) : 1;
    return { m: (m[1] ? -1 : 1) * size, b: m[5] ? Number(m[5]) : 0 };
  }
  if ((m = s.match(/^y=(-?\d+)$/))) return { m: 0, b: Number(m[1]) };
  if ((m = s.match(/^(-?\d*)x([+-]\d*)y=(-?\d+)$/))) {
    const A = coefValue(m[1]);
    const B = coefValue(m[2]);
    return { m: -A / B, b: Number(m[3]) / B };
  }
  return null;
}

type Circle = { h: number; k: number; rr: number };

/** (x − h)² + (y − k)² = r², or x² + Dx + y² + Ey (+ F) = R. */
function readCircle(text: string): Circle | null {
  const s = norm(text);
  let m;
  if ((m = s.match(/^(?:x²|\(x([+-])(\d+)\)²)\+(?:y²|\(y([+-])(\d+)\)²)=(\d+)$/))) {
    const h = m[1] ? (m[1] === "-" ? 1 : -1) * Number(m[2]) : 0;
    const k = m[3] ? (m[3] === "-" ? 1 : -1) * Number(m[4]) : 0;
    return { h, k, rr: Number(m[5]) };
  }
  if ((m = s.match(/^x²(?:([+-]\d+)x)?\+y²(?:([+-]\d+)y)?([+-]\d+)?=(-?\d+)$/))) {
    const D = m[1] ? Number(m[1]) : 0;
    const E = m[2] ? Number(m[2]) : 0;
    const F = m[3] ? Number(m[3]) : 0;
    const R = Number(m[4]);
    const h = -D / 2;
    const k = -E / 2;
    return { h, k, rr: R - F + h * h + k * k };
  }
  return null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  return {
    "geo-distance-midpoint": (p) => {
      const prompt = p.prompt.replace(/[−–]/g, "-");
      const pts = points(prompt);
      let m;
      if (/^(Find the distance between A\(|Find the length of segment PQ with P\(|[A-Z][a-z]+ walks in a straight line from .+ at \(.+ on a town map where each unit is 1 block\. How many blocks long is the walk\?)/.test(prompt)) {
        if (pts.length !== 2) return "unread";
        const d = dist(pts[0], pts[1]);
        const round = /Round to the nearest tenth\.$/.test(prompt);
        if (round) {
          if (p.decimalPlaces !== 1) return "asks for tenths and the key is not rounded to tenths";
        } else if (!Number.isInteger(d)) return "the distance is not whole and no rounding is asked for";
        return expectAnswer(p, d);
      }
      if ((m = prompt.match(new RegExp(`^What is the midpoint of the segment from A${PT} to B${PT}\\?$`)))) {
        const want = { x: (+m[1] + +m[3]) / 2, y: (+m[2] + +m[4]) / 2 };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if ((m = prompt.match(new RegExp(`^M${PT} is the midpoint of segment AB, and A is at ${PT}\\. What are the coordinates of B\\?$`)))) {
        const want = { x: 2 * +m[1] - +m[3], y: 2 * +m[2] - +m[4] };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if ((m = prompt.match(new RegExp(`^Point P is on segment AB, from A${PT} to B${PT}, so that AP : PB = (\\d+) : (\\d+)\\. What are the coordinates of P\\?$`)))) {
        const [ax, ay, bx, by, a, b] = m.slice(1, 7).map(Number);
        const t = a / (a + b);
        const want = { x: ax + t * (bx - ax), y: ay + t * (by - ay) };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if ((m = prompt.match(/^Find the perimeter of (triangle ABC|quadrilateral ABCD) with (.+)\.$/))) {
        const n = m[1].startsWith("triangle") ? 3 : 4;
        if (pts.length !== n) return "unread";
        let total = 0;
        for (let i = 0; i < n; i++) total += dist(pts[i], pts[(i + 1) % n]);
        if (Math.abs(total - Math.round(total)) > 1e-9) return "the perimeter is not whole and no rounding is asked for";
        return expectAnswer(p, total);
      }
      return "unread";
    },

    "geo-parallel-perpendicular": (p) => {
      const prompt = p.prompt.replace(/[−–]/g, "-");
      let m;
      if ((m = prompt.match(/^What is the slope of a line (parallel|perpendicular) to (.+)\?$/))) {
        const L = readLine(m[2]);
        if (!L || L.m === null || L.m === 0) return "could not read the line";
        const want = m[1] === "parallel" ? L.m : -1 / L.m;
        return onlyRight(p, (c) => {
          const v = fracValue(c);
          return v !== null && eq(v, want);
        });
      }
      if ((m = prompt.match(/^Line k passes through (.+)\. What is the slope of a line perpendicular to k\? Write a fraction if it is not a whole number\.$/))) {
        const L = readLine(`through ${m[1]}`);
        if (!L || L.m === null || L.m === 0) return "could not read line k";
        return expectAnswer(p, -1 / L.m);
      }
      if ((m = prompt.match(new RegExp(`^Which line passes through ${PT} and is (parallel|perpendicular) to (.+)\\?$`)))) {
        const x0 = Number(m[1]);
        const y0 = Number(m[2]);
        const L = readLine(m[4]);
        if (!L || L.m === null || L.m === 0) return "could not read the given line";
        const want = m[3] === "parallel" ? L.m : -1 / L.m;
        return onlyRight(p, (c) => {
          const C = readLine(c);
          return !!C && C.m !== null && C.b !== null && eq(C.m, want) && eq(C.m * x0 + C.b, y0);
        });
      }
      if ((m = prompt.match(/^Are the lines (.+?) and (.+) parallel, perpendicular, or neither\?$/))) {
        const A = readLine(m[1]);
        const B = readLine(m[2]);
        if (!A || !B || A.m === null || B.m === null) return "could not read the lines";
        if (eq(A.m, B.m) && A.b !== null && B.b !== null && eq(A.b, B.b)) return "the two lines are the same line";
        const want = eq(A.m, B.m) ? "Parallel" : eq(A.m * B.m, -1) ? "Perpendicular" : "Neither";
        return onlyRight(p, (c) => c === want);
      }
      if ((m = prompt.match(/^Quadrilateral ABCD has vertices A(.+), B(.+), C(.+) and D(.+)\. Use slopes to decide which name fits best\.$/))) {
        const pts = points(prompt);
        if (pts.length !== 4) return "unread";
        const [A, B, C, D] = pts;
        const v = (a: P, b: P) => ({ x: b.x - a.x, y: b.y - a.y });
        const cross = (a: P, b: P) => a.x * b.y - a.y * b.x;
        const dot = (a: P, b: P) => a.x * b.x + a.y * b.y;
        const ab = v(A, B), dc = v(D, C), bc = v(B, C), ad = v(A, D);
        const para = eq(cross(ab, dc), 0) && eq(cross(bc, ad), 0);
        const want = para ? (eq(dot(ab, bc), 0) ? "A rectangle" : "A parallelogram that is not a rectangle") : "Not a parallelogram";
        if (!para && !(eq(cross(ab, dc), 0) || eq(cross(bc, ad), 0))) return "no pair of sides is parallel";
        return onlyRight(p, (c) => c === want);
      }
      return "unread";
    },

    "geo-circle-equations": (p) => {
      const prompt = p.prompt.replace(/[−–]/g, "-");
      let m;
      if ((m = prompt.match(/^What is the center of the circle (.+)\?$/))) {
        const c = readCircle(m[1]);
        if (!c) return "could not read the circle";
        return onlyRight(p, (ch) => samePoint(point(ch), { x: c.h, y: c.k }));
      }
      if ((m = prompt.match(/^What is the (radius|diameter) of the circle (.+)\?$/))) {
        const c = readCircle(m[2]);
        if (!c || c.rr <= 0) return "could not read the circle";
        const r = Math.sqrt(c.rr);
        if (!Number.isInteger(r)) return "the radius is not whole";
        return expectAnswer(p, m[1] === "radius" ? r : 2 * r);
      }
      const sameCircle = (ch: string, want: Circle) => {
        const c = readCircle(ch);
        return !!c && eq(c.h, want.h) && eq(c.k, want.k) && eq(c.rr, want.rr);
      };
      if ((m = prompt.match(new RegExp(`^Which is an equation of the circle with center ${PT} and radius (\\d+)\\?$`)))) {
        const want = { h: +m[1], k: +m[2], rr: +m[3] * +m[3] };
        return onlyRight(p, (ch) => sameCircle(ch, want));
      }
      if ((m = prompt.match(new RegExp(`^A circle has center ${PT} and passes through ${PT}\\. Which is its equation\\?$`)))) {
        const ctr = { x: +m[1], y: +m[2] };
        const on = { x: +m[3], y: +m[4] };
        const want = { h: ctr.x, k: ctr.y, rr: (on.x - ctr.x) ** 2 + (on.y - ctr.y) ** 2 };
        return onlyRight(p, (ch) => sameCircle(ch, want));
      }
      if ((m = prompt.match(/^Complete the square to find the center and radius of the circle (.+)\.$/))) {
        const c = readCircle(m[1]);
        if (!c || c.rr <= 0) return "could not read the circle";
        const r = Math.sqrt(c.rr);
        return onlyRight(p, (ch) => {
          const t = norm(ch).match(/^center\((-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\),radius(\d+(?:\.\d+)?)$/);
          return !!t && eq(+t[1], c.h) && eq(+t[2], c.k) && eq(+t[3], r);
        });
      }
      if ((m = prompt.match(new RegExp(`^Is the point ${PT} inside, on, or outside the circle (.+)\\?$`)))) {
        const c = readCircle(m[3]);
        if (!c) return "could not read the circle";
        const d2 = (+m[1] - c.h) ** 2 + (+m[2] - c.k) ** 2;
        const want = eq(d2, c.rr) ? "On the circle" : d2 < c.rr ? "Inside" : "Outside";
        return onlyRight(p, (ch) => ch === want);
      }
      return "unread";
    },
  };
}
