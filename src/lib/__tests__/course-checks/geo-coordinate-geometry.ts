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
      if (pts.length === 2 && /^(Find the distance between A\(|Find the length of segment PQ with P\(|.*How many (blocks|meters|kilometers) (long|does|is))/.test(prompt) && !/AP : PB/.test(prompt)) {
        const d = dist(pts[0], pts[1]);
        const round = /Round to the nearest tenth\.$/.test(prompt);
        if (round) {
          if (p.decimalPlaces !== 1) return "asks for tenths and the key is not rounded to tenths";
        } else if (!Number.isInteger(d)) return "the distance is not whole and no rounding is asked for";
        return expectAnswer(p, d);
      }
      if (pts.length === 2 && /AP : PB = (\d+) : (\d+) \(AP is \d+ parts? and PB is \d+ parts?\)\. (What are the coordinates of P|Where is P)\?$/.test(prompt)) {
        const [, a, b] = prompt.match(/AP : PB = (\d+) : (\d+)/)!.map(Number);
        const t = a / (a + b);
        const want = { x: pts[0].x + t * (pts[1].x - pts[0].x), y: pts[0].y + t * (pts[1].y - pts[0].y) };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if (pts.length === 2 && /(midpoint \(the point exactly halfway\) of the segment from A\(.*\) to B\(.*\)\?$|exactly halfway between them\. Where do they meet\?$|exactly halfway along it\. What are the coordinates of the platform\?$|exactly halfway between two villages at .* What are the coordinates of the tower\?$)/.test(prompt)) {
        const want = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if (pts.length === 2 && /(Halfway along its straight route it passes M.* What are the coordinates of its destination, B\?$|a lake M.* is exactly halfway along it\. What are the coordinates of the trail's end, B\?$)/.test(prompt)) {
        const want = { x: 2 * pts[1].x - pts[0].x, y: 2 * pts[1].y - pts[0].y };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if ((m = prompt.match(new RegExp(`^M${PT} is the midpoint \\(the point exactly halfway\\) of segment AB, and A is at ${PT}\\. What are the coordinates of B\\?$`)))) {
        const want = { x: 2 * +m[1] - +m[3], y: 2 * +m[2] - +m[4] };
        return onlyRight(p, (c) => samePoint(point(c), want));
      }
      if (/^(Find the perimeter \(the distance around\) of (triangle ABC|quadrilateral ABCD) with|A triangular garden has corners at .* How many meters of fence go around it\?$|A field shaped like a parallelogram has corners at .* How many meters is the walk around its edge\?$)/.test(prompt)) {
        const n = /triangle|triangular/.test(prompt) ? 3 : 4;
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
      let sm: string[] | null = null;
      let mm;
      if ((mm = prompt.match(/^What is the slope of a line (parallel|perpendicular) to (.+)\?(?: \((?:Parallel lines never meet|Perpendicular lines cross at a right angle)\.\))?$/))) sm = [mm[1], mm[2]];
      else if ((mm = prompt.match(/^A road on a map is (.+)\. A new road must (never meet it \(it is parallel to it\)|cross it at a right angle \(it is perpendicular to it\))\. What slope should the new road have\?$/))) sm = [mm[2].startsWith("never") ? "parallel" : "perpendicular", mm[1]];
      if (sm) {
        const L = readLine(sm[1]);
        if (!L || L.m === null || L.m === 0) return "could not read the line";
        const want = sm[0] === "parallel" ? L.m : -1 / L.m;
        return onlyRight(p, (c) => {
          const v = fracValue(c);
          return v !== null && eq(v, want);
        });
      }
      if ((m = prompt.match(/^A straight road on a town map passes through (.+)\. A new road must cross it at a right angle\. What slope should the new road have\? Write a fraction if it is not a whole number\.$/))) {
        const L = readLine(`through ${m[1]}`);
        if (!L || L.m === null || L.m === 0) return "could not read line k";
        return expectAnswer(p, -1 / L.m);
      }
      let lm: RegExpMatchArray | null = null;
      let given = "";
      let kind = "";
      let x0 = 0;
      let y0 = 0;
      if ((lm = prompt.match(new RegExp(`^Which line passes through ${PT} and is (parallel|perpendicular) to (.+?)\\?(?: \\((?:Parallel lines never meet|Perpendicular lines cross at a right angle)\\.\\))?$`)))) {
        [x0, y0, kind, given] = [+lm[1], +lm[2], lm[3], lm[4]];
      } else if ((lm = prompt.match(new RegExp(`^A road on a map is the line (.+)\\. A bike path never meets it \\(it is parallel\\) and passes through the park at ${PT}\\. Which line is the bike path\\?$`)))) {
        [given, x0, y0, kind] = [lm[1], +lm[2], +lm[3], "parallel"];
      } else if ((lm = prompt.match(new RegExp(`^A road on a map is the line (.+)\\. A new street crosses it at a right angle \\(it is perpendicular\\) and passes through the school at ${PT}\\. Which line is the street\\?$`)))) {
        [given, x0, y0, kind] = [lm[1], +lm[2], +lm[3], "perpendicular"];
      }
      if (lm) {
        const L = readLine(given);
        if (!L || L.m === null || L.m === 0) return "could not read the given line";
        const want = kind === "parallel" ? L.m : -1 / L.m;
        return onlyRight(p, (c) => {
          const C = readLine(c);
          return !!C && C.m !== null && C.b !== null && eq(C.m, want) && eq(C.m * x0 + C.b, y0);
        });
      }
      if ((m = prompt.match(/^Are the lines (.+?) and (.+) parallel \(never meet\), perpendicular \(cross at a right angle\), or neither\?$/) || prompt.match(/^Two roads on a map are the lines (.+?) and (.+)\. Do they never meet \(parallel\), cross at a right angle \(perpendicular\), or neither\?$/))) {
        const A = readLine(m[1]);
        const B = readLine(m[2]);
        if (!A || !B || A.m === null || B.m === null) return "could not read the lines";
        if (eq(A.m, B.m) && A.b !== null && B.b !== null && eq(A.b, B.b)) return "the two lines are the same line";
        const want = eq(A.m, B.m) ? "Parallel" : eq(A.m * B.m, -1) ? "Perpendicular" : "Neither";
        return onlyRight(p, (c) => c === want);
      }
      if ((m = prompt.match(/^Quadrilateral ABCD has vertices A(.+), B(.+), C(.+) and D(.+)\. Use slopes to decide which name fits best\.$/) || prompt.match(/^A plot of land has corners A(.+), B(.+), C(.+) and D(.+) on a map\. Use the slopes of its sides to decide what shape the plot is\.$/))) {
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
      if ((m = prompt.match(/^What is the center of the circle (.+)\?$/) || prompt.match(/^A sprinkler's watering circle on a lawn map is (.+)\. Where is the sprinkler \(the center of the circle\)\?$/))) {
        const c = readCircle(m[1]);
        if (!c) return "could not read the circle";
        return onlyRight(p, (ch) => samePoint(point(ch), { x: c.h, y: c.k }));
      }
      let rd: [string, string] | null = null;
      if ((m = prompt.match(/^What is the (radius|diameter) of the circle (.+)\?$/))) rd = [m[1], m[2]];
      else if ((m = prompt.match(/^A phone tower's range on a map is the circle (.+) \(each unit is 1 kilometer\)\. (How wide is the range from edge to edge, in kilometers \(the diameter\)|How far does the signal reach, in kilometers \(the radius\))\?$/))) rd = [m[2].includes("diameter") ? "diameter" : "radius", m[1]];
      else if ((m = prompt.match(/^A radio tower's range on a map is the circle (.+) \(each unit is 1 kilometer\)\. How far does the signal reach, in kilometers \(the radius\)\?$/))) rd = ["radius", m[1]];
      if (rd) {
        const c = readCircle(rd[1]);
        if (!c || c.rr <= 0) return "could not read the circle";
        const r = Math.sqrt(c.rr);
        if (!Number.isInteger(r)) return "the radius is not whole";
        return expectAnswer(p, rd[0] === "radius" ? r : 2 * r);
      }
      const sameCircle = (ch: string, want: Circle) => {
        const c = readCircle(ch);
        return !!c && eq(c.h, want.h) && eq(c.k, want.k) && eq(c.rr, want.rr);
      };
      if ((m = prompt.match(new RegExp(`^Which is an equation of the circle with center ${PT} and radius (\\d+)\\?$`)) || prompt.match(new RegExp(`^A sprinkler at ${PT} on a lawn map waters everything within (\\d+) feet \\(each unit is 1 foot\\)\\. Which equation gives the edge of the watered circle\\?$`)))) {
        const want = { h: +m[1], k: +m[2], rr: +m[3] * +m[3] };
        return onlyRight(p, (ch) => sameCircle(ch, want));
      }
      if ((m = prompt.match(new RegExp(`^A circle has center ${PT} and passes through ${PT}\\. Which is its equation\\?$`)) || prompt.match(new RegExp(`^A phone tower stands at ${PT} on a map\\. Its signal reaches exactly as far as a house at ${PT}\\. Which equation gives the edge of the tower's range\\?$`)))) {
        const ctr = { x: +m[1], y: +m[2] };
        const on = { x: +m[3], y: +m[4] };
        const want = { h: ctr.x, k: ctr.y, rr: (on.x - ctr.x) ** 2 + (on.y - ctr.y) ** 2 };
        return onlyRight(p, (ch) => sameCircle(ch, want));
      }
      if ((m = prompt.match(/^Complete the square to find the center and radius of the circle (.+)\.$/) || prompt.match(/^A radar's range on a map is the circle (.+)\. Complete the square to find where the radar is \(the center\) and how far it reaches \(the radius\)\.$/))) {
        const c = readCircle(m[1]);
        if (!c || c.rr <= 0) return "could not read the circle";
        const r = Math.sqrt(c.rr);
        return onlyRight(p, (ch) => {
          const t = norm(ch).match(/^center\((-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)\),radius(\d+(?:\.\d+)?)$/);
          return !!t && eq(+t[1], c.h) && eq(+t[2], c.k) && eq(+t[3], r);
        });
      }
      let pl = prompt.match(new RegExp(`^Is the point ${PT} inside, on, or outside the circle (.+)\\?$`));
      if (!pl) {
        const t = prompt.match(new RegExp(`^A phone tower's range on a map is the circle (.+)\\. A house is at ${PT}\\. Is the house inside the circle \\(it gets signal\\), on the circle, or outside the circle\\?$`));
        if (t) pl = [t[0], t[2], t[3], t[1]] as unknown as RegExpMatchArray;
      }
      if ((m = pl)) {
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
