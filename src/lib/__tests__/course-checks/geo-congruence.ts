import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/**
 * Independent solvers for Geometry Unit 2 (Congruence). Each reads the prompt
 * text, works the geometry out on its own (criteria from where the parts sit,
 * quadrilateral facts from coordinates), and checks the key.
 */

type Crit = "SSS" | "SAS" | "ASA" | "AAS" | "HL" | "Not enough information";
const NONE: Crit = "Not enough information";

/** Which congruence criterion three matching-part facts give, or null when they are not three matched pairs. */
function classify(t1: string, t2: string, text: string): Crit | null {
  const rights: number[] = [];
  const angles: number[] = [];
  const sides: number[][] = [];
  const at = (a: string, b: string): number | null => {
    const i = t1.indexOf(a);
    const j = t2.indexOf(b);
    return i >= 0 && i === j ? i : null;
  };
  let rest = text;
  for (const m of text.matchAll(/∠([A-Z]) and ∠([A-Z]) are right angles/g)) {
    const i = at(m[1], m[2]);
    if (i === null) return null;
    rights.push(i);
    angles.push(i);
  }
  rest = rest.replace(/∠([A-Z]) and ∠([A-Z]) are right angles/g, "");
  for (const m of rest.matchAll(/∠([A-Z]) = ∠([A-Z])/g)) {
    const i = at(m[1], m[2]);
    if (i === null) return null;
    angles.push(i);
  }
  rest = rest.replace(/∠([A-Z]) = ∠([A-Z])/g, "");
  for (const m of rest.matchAll(/\b([A-Z])([A-Z]) = ([A-Z])([A-Z])\b/g)) {
    const i = at(m[1], m[3]);
    const j = at(m[2], m[4]);
    if (i === null || j === null || i === j) return null;
    sides.push([i, j]);
  }
  if (new Set(angles).size !== angles.length) return null;
  const nS = sides.length;
  const nA = angles.length;
  if (nS === 3 && nA === 0) return "SSS";
  if (nA === 3 && nS === 0) return NONE;
  if (nS === 2 && nA === 1) {
    const k = angles[0];
    if (sides.every((s) => s.includes(k))) return "SAS";
    if (rights.includes(k) && sides.some((s) => !s.includes(k))) return "HL";
    return NONE;
  }
  if (nS === 1 && nA === 2) {
    const s = sides[0];
    return s.includes(angles[0]) && s.includes(angles[1]) ? "ASA" : "AAS";
  }
  return null;
}

/** Where a letter sits in a triangle pair: its index (0 to 2), or -1. */
function idx(t1: string, t2: string, L: string): number {
  return t1.includes(L) ? t1.indexOf(L) : t2.indexOf(L);
}

/** "(3x + 2)°" or "3x + 2" or "48°" → "3x + 2" / "48". */
const bare = (e: string) => e.trim().replace(/°$/, "").replace(/^\((.*)\)$/, "$1");

type Pt = [number, number];
const sub2 = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const len = (v: Pt) => Math.hypot(v[0], v[1]);
/** The angle at b, in degrees, between rays toward a and c. */
function angleAt(a: Pt, b: Pt, c: Pt): number {
  const u = sub2(a, b);
  const v = sub2(c, b);
  return (Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / len(u) / len(v)))) * 180) / Math.PI;
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** Facts about a quadrilateral P0 P1 P2 P3, measured. */
const QUAD_FACTS: Record<string, (P: Pt[]) => boolean> = {
  "Both pairs of opposite sides are equal in length.": (P) => near(len(sub2(P[1], P[0])), len(sub2(P[3], P[2]))) && near(len(sub2(P[2], P[1])), len(sub2(P[0], P[3]))),
  "Both pairs of opposite angles are equal.": (P) => near(angleAt(P[3], P[0], P[1]), angleAt(P[1], P[2], P[3])) && near(angleAt(P[0], P[1], P[2]), angleAt(P[2], P[3], P[0])),
  "Any two consecutive angles add to 180°.": (P) => [0, 1, 2, 3].every((i) => near(angleAt(P[(i + 3) % 4], P[i], P[(i + 1) % 4]) + angleAt(P[i], P[(i + 1) % 4], P[(i + 2) % 4]), 180)),
  "The diagonals bisect each other.": (P) => near((P[0][0] + P[2][0]) / 2, (P[1][0] + P[3][0]) / 2) && near((P[0][1] + P[2][1]) / 2, (P[1][1] + P[3][1]) / 2),
  "The diagonals are equal in length.": (P) => near(len(sub2(P[2], P[0])), len(sub2(P[3], P[1]))),
  "All four angles are right angles.": (P) => [0, 1, 2, 3].every((i) => near(angleAt(P[(i + 3) % 4], P[i], P[(i + 1) % 4]), 90)),
  "The diagonals are perpendicular.": (P) => {
    const u = sub2(P[2], P[0]);
    const v = sub2(P[3], P[1]);
    return near(u[0] * v[0] + u[1] * v[1], 0);
  },
  "All four sides are equal in length.": (P) => [0, 1, 2, 3].every((i) => near(len(sub2(P[(i + 1) % 4], P[i])), len(sub2(P[1], P[0])))),
  "Each diagonal bisects two of the angles.": (P) =>
    near(angleAt(P[1], P[0], P[2]), angleAt(P[2], P[0], P[3])) && near(angleAt(P[0], P[1], P[3]), angleAt(P[3], P[1], P[2])),
  "Exactly one pair of sides is parallel.": (P) => {
    const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
    const par1 = near(cross(sub2(P[1], P[0]), sub2(P[2], P[3])), 0);
    const par2 = near(cross(sub2(P[2], P[1]), sub2(P[3], P[0])), 0);
    return par1 !== par2;
  },
};

/** A parallelogram from A(0,0), B(w,0), D(s,h): C = B + D. */
const para = (w: number, s: number, h: number): Pt[] => [
  [0, 0],
  [w, 0],
  [w + s, h],
  [s, h],
];
const SAMPLES: Record<string, Pt[][]> = {
  parallelogram: [para(5, 2, 3), para(7, -1, 4), para(4, 3, 5), para(6, 0, 3), para(5, 3, 4)],
  rectangle: [para(5, 0, 3), para(2, 0, 7), para(4, 0, 4)],
  rhombus: [para(5, 3, 4), para(13, 5, 12), para(1, Math.cos(1.1), Math.sin(1.1)), para(4, 0, 4)],
};

/** Solve a monotone f(t) = target for t in [lo, hi] by scanning then bisecting. */
function solveFor(f: (t: number) => number, target: number, lo: number, hi: number): number | null {
  const N = 400;
  let prev = lo;
  let fp = f(lo) - target;
  for (let k = 1; k <= N; k++) {
    const t = lo + ((hi - lo) * k) / N;
    const ft = f(t) - target;
    if (fp === 0) return prev;
    if (fp * ft <= 0) {
      let a = prev;
      let b = t;
      let fa = fp;
      for (let it = 0; it < 80; it++) {
        const m = (a + b) / 2;
        const fm = f(m) - target;
        if (fa * fm <= 0) b = m;
        else {
          a = m;
          fa = fm;
        }
      }
      return (a + b) / 2;
    }
    prev = t;
    fp = ft;
  }
  return null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  /** The x that makes two linear expressions equal. */
  const solve = (l: string, r: string): number => {
    const g = (x: number) => h.evaluate(l, { x }) - h.evaluate(r, { x });
    const g0 = g(0);
    const slope = g(1) - g0;
    if (!h.close(g(7), g0 + 7 * slope)) throw new Error(`not linear: ${l} = ${r}`);
    return -g0 / slope;
  };
  const at = (e: string, x: number) => h.evaluate(e, { x });
  const sameSet = (a: string, b: string) => a.length === b.length && [...a].every((c) => b.includes(c));

  return {
    "geo-congruence-criteria": (p0) => {
      let m;
      // Take the plain-word glosses and the roof-brace frame back off so the facts can be read.
      const p = {
        ...p0,
        prompt: p0.prompt
          .replace(/^Two roof braces are △([A-Z]{3}) and △([A-Z]{3})\. Measured parts: (.+)\. Which criterion, if any, proves the braces congruent \(same size and shape\)\?$/, "In △$1 and △$2, $3. Which criterion, if any, proves the triangles congruent?")
          .replace(/^Two roof braces are △([A-Z]{3}) and △([A-Z]{3})\. Measured parts: (.+)\. Which additional fact would prove the braces congruent by (SSS|SAS|ASA|AAS|HL) \([^()]+\)\?$/, "In △$1 and △$2, $3. Which additional fact would prove the triangles congruent by $4?")
          .replace(/^(△[A-Z]{3} ≅ △[A-Z]{3}) means the triangles are congruent, and the letters match up in order\. /, "$1. ")
          .replace(/ \(congruent: same size and shape\)\?$/, "?"),
      };
      if ((m = p.prompt.match(/^In △([A-Z]{3}) and △([A-Z]{3}), (.+)\. Which criterion, if any, proves the triangles congruent\?$/))) {
        const crit = classify(m[1], m[2], m[3]);
        if (!crit) return "could not read the facts";
        return onlyRight(p, (c) => c === crit);
      }
      if ((m = p.prompt.match(/^In △([A-Z]{3}) and △([A-Z]{3}), (.+)\. Which additional fact would prove the triangles congruent by (SSS|SAS|ASA|AAS|HL)\?$/))) {
        const [, t1, t2, given, want] = m;
        return onlyRight(p, (c) => classify(t1, t2, `${given}, ${c}`) === want);
      }
      if ((m = p.prompt.match(/^△([A-Z]{3}) ≅ △([A-Z]{3})\. Which (side|angle) of △([A-Z]{3}) corresponds to (∠?)([A-Z]+)\?$/))) {
        const [, s1, s2, kind, to, , part] = m;
        const from = to === s1 ? s2 : to === s2 ? s1 : null;
        if (!from) return "the asked triangle is neither one";
        const mapped = [...part].map((L) => to[from.indexOf(L)]).join("");
        if (kind === "angle") return onlyRight(p, (c) => c === `∠${mapped}`);
        return onlyRight(p, (c) => /^[A-Z]{2}$/.test(c) && sameSet(c, mapped));
      }
      if ((m = p.prompt.match(/^△([A-Z]{3}) ≅ △([A-Z]{3})\. ∠([A-Z]) = (\d+)° and ∠([A-Z]) = (\d+)°\. What is the measure of ∠([A-Z]), in degrees\?$/))) {
        const [, s1, s2, a, va, b, vb, t] = m;
        const ids = [a, b, t].map((L) => idx(s1, s2, L));
        if (new Set(ids).size !== 3) return "the given angles do not cover the other two corners";
        return expectAnswer(p, 180 - Number(va) - Number(vb));
      }
      if ((m = p.prompt.match(/^△([A-Z]{3}) ≅ △([A-Z]{3})\. (∠?[A-Z]+) = (.+?) and (∠?[A-Z]+) = (.+?)\. (Find x\.|What is the measure of (∠[A-Z]), in degrees\?|What is the length of ([A-Z]{2})\?)$/))) {
        const [, s1, s2, n1, e1, n2, e2, , askAngle, askSide] = m;
        // The two named parts must sit in the same places.
        const pos = (n: string) => [...n.replace("∠", "")].map((L) => idx(s1, s2, L)).sort().join("");
        const inT1 = (n: string) => [...n.replace("∠", "")].every((L) => s1.includes(L));
        if (pos(n1) !== pos(n2) || inT1(n1) === inT1(n2) || n1.startsWith("∠") !== n2.startsWith("∠")) return "the two parts do not match";
        const x = solve(bare(e1), bare(e2));
        const asked = askAngle ?? askSide;
        if (!asked) return expectAnswer(p, x);
        if (asked !== n1) return "asks for a part with no expression";
        return expectAnswer(p, at(bare(e1), x));
      }
      if ((m = p.prompt.match(/^△([A-Z]{3}) ≅ △([A-Z]{3})\. In △\1, (.+)\. What is the length of ([A-Z]{2})\?$/))) {
        const [, s1, s2, list, target] = m;
        const want = [...target].map((L) => s1[s2.indexOf(L)]).join("");
        for (const g of list.matchAll(/([A-Z]{2}) = (\d+)/g)) if (sameSet(g[1], want)) return expectAnswer(p, Number(g[2]));
        return "the matching side is not given";
      }
      // Figures described in words.
      const L = "([A-Z])";
      const scen: [RegExp, Crit][] = [
        [new RegExp(`^Segments ${L}${L} and ${L}${L} cross at ${L}, and \\5 is the midpoint of both segments\\. Which criterion, if any, proves △\\1\\5\\3 ≅ △\\2\\5\\4\\?$`), "SAS"],
        [new RegExp(`^Segments ${L}${L} and ${L}${L} cross at ${L}\\. \\5 is the midpoint of \\1\\2, and \\1\\3 is parallel to \\2\\4\\. Which criterion, if any, proves △\\1\\5\\3 ≅ △\\2\\5\\4\\?$`), "ASA"],
        [new RegExp(`^In quadrilateral ${L}${L}${L}${L}, \\1\\2 = \\1\\4 and \\3\\2 = \\3\\4\\. Which criterion, if any, proves △\\1\\2\\3 ≅ △\\1\\4\\3\\?$`), "SSS"],
        [new RegExp(`^Segment ${L}${L} bisects ∠${L}\\1${L}, and \\1\\3 = \\1\\4\\. Which criterion, if any, proves △\\1\\3\\2 ≅ △\\1\\4\\2\\?$`), "SAS"],
        [new RegExp(`^Point ${L} is on segment ${L}${L}, segment ${L}\\1 is perpendicular to \\2\\3, and \\2\\4 = \\3\\4\\. Which criterion, if any, proves △\\2\\4\\1 ≅ △\\3\\4\\1\\?$`), "HL"],
        [new RegExp(`^In quadrilateral ${L}${L}${L}${L}, diagonal \\1\\3 bisects both ∠\\2\\1\\4 and ∠\\2\\3\\4\\. Which criterion, if any, proves △\\1\\2\\3 ≅ △\\1\\4\\3\\?$`), "ASA"],
        [new RegExp(`^Segments ${L}${L} and ${L}${L} cross at ${L}, and \\1\\3 = \\2\\4\\. Which criterion, if any, proves △\\1\\5\\3 ≅ △\\2\\5\\4\\?$`), NONE],
      ];
      for (const [re, crit] of scen) if (re.test(p.prompt)) return onlyRight(p, (c) => c === crit);
      return "unread";
    },

    "geo-triangle-properties": (p0) => {
      // Take the real-thing frame and the exterior-angle gloss back off so the facts can be read.
      const p = {
        ...p0,
        prompt: p0.prompt
          .replace(/ \(this makes an exterior angle\)/, "")
          .replace(/^An? [A-Za-z ]+ is shaped like (?:isosceles )?△([A-Z]{3})(?: \(two equal sides\))?\. (Side )?/, (_m, t, side) => `In △${t}, ${side ? "side " : ""}`),
      };
      let m;
      if ((m = p.prompt.match(/^In △([A-Z]{3}), ([A-Z]{2}) = ([A-Z]{2}) and ∠([A-Z]) = (\d+)°\. What is the measure of ∠([A-Z]), in degrees\?$/))) {
        const [, t, s1, s2, g, gv, ask] = m;
        const apex = [...s1].find((c) => s2.includes(c));
        if (!apex) return "the equal sides share no corner";
        const val = Number(gv);
        const angle: Record<string, number> = {};
        if (g === apex) {
          angle[apex] = val;
          for (const c of t) if (c !== apex) angle[c] = (180 - val) / 2;
        } else {
          for (const c of t) angle[c] = c === apex ? 180 - 2 * val : val;
        }
        return expectAnswer(p, angle[ask]);
      }
      if ((m = p.prompt.match(/^In △([A-Z]{3}), ([A-Z]{2}) = ([A-Z]{2}), ∠([A-Z]) = (.+), and ∠([A-Z]) = (.+)\. (Find x\.|What is the measure of ∠([A-Z]), in degrees\?)$/))) {
        const [, , s1, s2, a, ea, b, eb, , ask] = m;
        const apex = [...s1].find((c) => s2.includes(c));
        if (!apex || a === apex || b === apex || a === b) return "the angles are not the two base angles";
        const x = solve(bare(ea), bare(eb));
        if (!ask) return expectAnswer(p, x);
        if (ask !== apex) return "asks for a base angle";
        return expectAnswer(p, 180 - 2 * at(bare(ea), x));
      }
      if ((m = p.prompt.match(/^In △([A-Z]{3}), ∠([A-Z]) = ∠([A-Z]), ([A-Z]{2}) = (.+), and ([A-Z]{2}) = (.+)\. Find x\.$/))) {
        const [, , a, b, sa, ea, sb, eb] = m;
        // Each side must be the one across from one of the equal angles.
        const across = (s: string, v: string) => !s.includes(v);
        if (!((across(sa, a) && across(sb, b)) || (across(sa, b) && across(sb, a))) || sa === sb) return "the sides are not across from the equal angles";
        return expectAnswer(p, solve(ea, eb));
      }
      if ((m = p.prompt.match(/^Two sides of a triangle are (\d+) and (\d+) units long\. Which could (NOT )?be the length of the third side\?$/))) {
        const [a, b] = [Number(m[1]), Number(m[2])];
        const ok = (c: number) => a + b > c && a + c > b && b + c > a;
        return onlyRight(p, (c) => (m[3] ? !ok(Number(c)) : ok(Number(c))));
      }
      if ((m = p.prompt.match(/^Two sides of a triangle measure (\d+) (\w+) and (\d+) \2\. The third side is a whole number of \2\. (What is the (largest|smallest) possible length of the third side\?|How many different lengths are possible for the third side\?)$/))) {
        const [a, b] = [Number(m[1]), Number(m[3])];
        const fits: number[] = [];
        for (let c = 1; c <= 200; c++) if (a + b > c && a + c > b && b + c > a) fits.push(c);
        if (m[5] === "largest") return expectAnswer(p, Math.max(...fits));
        if (m[5] === "smallest") return expectAnswer(p, Math.min(...fits));
        return expectAnswer(p, fits.length);
      }
      if ((m = p.prompt.match(/^In △([A-Z]{3}), side ([A-Z])([A-Z]) is extended past \3 to point ([A-Z])\. (.*)$/))) {
        const [, t, q, r, D, rest] = m;
        const pLetter = [...t].find((c) => c !== q && c !== r)!;
        const ext = `∠${pLetter}${r}${D}`;
        // The inside angle at r and the exterior angle make a straight line.
        let k;
        if ((k = rest.match(/^∠([A-Z]) = (\d+)° and ∠([A-Z]) = (\d+)°\. What is the measure of (∠[A-Z]{3}), in degrees\?$/))) {
          if (k[5] !== ext || new Set([k[1], k[3], r]).size !== 3) return "the given angles are not the two far ones";
          const inside = 180 - Number(k[2]) - Number(k[4]);
          return expectAnswer(p, 180 - inside);
        }
        if ((k = rest.match(/^(∠[A-Z]{3}) = (\d+)° and ∠([A-Z]) = (\d+)°\. What is the measure of ∠([A-Z]), in degrees\?$/))) {
          if (k[1] !== ext || new Set([k[3], k[5], r]).size !== 3) return "the angles are not the two far ones";
          const inside = 180 - Number(k[2]);
          return expectAnswer(p, 180 - inside - Number(k[4]));
        }
        if ((k = rest.match(/^∠([A-Z]) = (.+), ∠([A-Z]) = (.+), and (∠[A-Z]{3}) = (.+)\. Find x\.$/))) {
          if (k[5] !== ext || new Set([k[1], k[3], r]).size !== 3) return "the angles are not the two far ones";
          return expectAnswer(p, solve(`(${bare(k[2])}) + (${bare(k[4])})`, bare(k[6])));
        }
        return "unread";
      }
      if ((m = p.prompt.match(/^In △([A-Z]{3}), ([A-Z]{2}) = ([A-Z]{2})\. Side ([A-Z])([A-Z]) is extended past \5 to point ([A-Z]), and ∠([A-Z])([A-Z])([A-Z]) = (\d+)°\. What is the measure of ∠([A-Z]), in degrees\?$/))) {
        const [, , s1, s2, b1, b2, D, e1, e2, e3, E, ask] = m;
        const apex = [...s1].find((c) => s2.includes(c));
        if (!apex || ask !== apex || e1 !== apex || e2 !== b2 || e3 !== D || b1 === apex || b2 === apex) return "the figure does not fit";
        const base = 180 - Number(E);
        return expectAnswer(p, 180 - 2 * base);
      }
      return "unread";
    },

    "geo-quadrilaterals": (p0) => {
      // Take the real-thing frame and the diagonal gloss back off so the facts can be read.
      const p = {
        ...p0,
        prompt: p0.prompt
          .replace(/^An? [A-Za-z -]+ is shaped like (parallelogram|rectangle|rhombus) ([A-Z]{4}) \([^()]+\)\. Its diagonals \(lines joining opposite corners\) (meet at|are) (.*)$/, (_m, s, q, v, r) => (v === "are" || /^[A-Z]\. /.test(r) ? `The diagonals of ${s} ${q} ${v} ${r}` : `In ${s} ${q}, the diagonals ${v} ${r}`))
          .replace(/^An? [A-Za-z -]+ is shaped like (parallelogram|rectangle|rhombus) ([A-Z]{4}) \([^()]+\)\. (Diagonal )?/, (_m, s, q, d) => `In ${s} ${q}, ${d ? "diagonal " : ""}`),
      };
      let m;
      const pos = (q: string, L: string) => q.indexOf(L);
      const opposite = (q: string, a: string, b: string) => Math.abs(pos(q, a) - pos(q, b)) === 2;
      const isSide = (q: string, s: string) => s.length === 2 && [1, 3].includes(Math.abs(pos(q, s[0]) - pos(q, s[1]))) && pos(q, s[0]) >= 0 && pos(q, s[1]) >= 0;
      if ((m = p.prompt.match(/^In parallelogram ([A-Z]{4}), ∠([A-Z]) = (\d+)°\. What is the measure of ∠([A-Z]), in degrees\?$/))) {
        const [, q, a, v, b] = m;
        // Build it: angle v at a, and measure the angle at b.
        const P = para(5, 3 * Math.cos((Number(v) * Math.PI) / 180), 3 * Math.sin((Number(v) * Math.PI) / 180));
        const shift = pos(q, a);
        const angleOf = (L: string) => {
          const i = (pos(q, L) - shift + 4) % 4;
          return angleAt(P[(i + 3) % 4], P[i], P[(i + 1) % 4]);
        };
        return expectAnswer(p, angleOf(b));
      }
      if ((m = p.prompt.match(/^In parallelogram ([A-Z]{4}), ∠([A-Z]) = (.+) and ∠([A-Z]) = (.+)\. (Find x\.|What is the measure of ∠([A-Z]), in degrees\?)$/))) {
        const [, q, a, ea, b, eb, , ask] = m;
        const x = opposite(q, a, b) ? solve(bare(ea), bare(eb)) : solve(`(${bare(ea)}) + (${bare(eb)})`, "180");
        if (!ask) return expectAnswer(p, x);
        return expectAnswer(p, at(bare(ask === a ? ea : ask === b ? eb : "0"), x));
      }
      // Diagonal pieces: a vertex to the center is half a diagonal; two opposite vertices are a whole one.
      const piece = (q: string, E: string | null, s: string): { diag: number; mult: number } | null => {
        if (E && s.length === 2 && s[1] === E && pos(q, s[0]) >= 0) return { diag: pos(q, s[0]) % 2, mult: 1 };
        if (s.length === 2 && opposite(q, s[0], s[1])) return { diag: pos(q, s[0]) % 2, mult: 2 };
        return null;
      };
      if ((m = p.prompt.match(/^(?:The diagonals of (parallelogram|rectangle) ([A-Z]{4}) meet at ([A-Z])\.|In (rectangle) ([A-Z]{4}),) (?:diagonal )?([A-Z]{2}) = (.+) and (?:diagonal )?([A-Z]{2}) = (.+)\. (Find x\.|What is the length of ([A-Z]{2})\?)$/))) {
        const shape = m[1] ?? m[4];
        const q = m[2] ?? m[5];
        const E = m[3] ?? null;
        const [s1, e1, s2, e2, , ask] = [m[6], m[7], m[8], m[9], m[10], m[11]];
        const a = piece(q, E, s1);
        const b = piece(q, E, s2);
        if (!a || !b) return "could not read the segments";
        const sameDiag = shape === "rectangle" || a.diag === b.diag;
        if (!sameDiag) return "the two pieces are on different diagonals of a parallelogram";
        // e1 / mult1 and e2 / mult2 are both half a diagonal.
        const x = solve(`(${e1}) * ${b.mult}`, `(${e2}) * ${a.mult}`);
        if (!ask) return expectAnswer(p, x);
        const t = piece(q, E, ask);
        if (!t) return "could not read the asked segment";
        return expectAnswer(p, (at(e1, x) / a.mult) * t.mult);
      }
      if ((m = p.prompt.match(/^In rhombus ([A-Z]{4}), ([A-Z]{2}) = (.+) and ([A-Z]{2}) = (.+)\. Find x\.$/))) {
        if (!isSide(m[1], m[2]) || !isSide(m[1], m[4])) return "not two sides";
        return expectAnswer(p, solve(m[3], m[5]));
      }
      if ((m = p.prompt.match(/^The diagonals of rhombus ([A-Z]{4}) meet at ([A-Z])\. ∠([A-Z])([A-Z])([A-Z]) = (.+)\. Find x\.$/))) {
        const [, q, E, a, mid, b, e] = m;
        if (mid !== E || !isSide(q, a + b)) return "not an angle between the diagonals";
        // A rhombus with sides 1, at 70°: measure the angle between its diagonals.
        const P = para(1, Math.cos(1.2), Math.sin(1.2));
        const C: Pt = [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2];
        const deg = angleAt(P[pos(q, a)], C, P[pos(q, b)]);
        return expectAnswer(p, solve(bare(e), String(deg)));
      }
      if ((m = p.prompt.match(/^The diagonals of rhombus ([A-Z]{4}) are (\d+) and (\d+) units long\. What is the length of one side\?$/))) {
        const P: Pt[] = [
          [Number(m[2]) / 2, 0],
          [0, Number(m[3]) / 2],
        ];
        return expectAnswer(p, len(sub2(P[1], P[0])));
      }
      if ((m = p.prompt.match(/^Which statement is (NOT )?always true for every (parallelogram|rectangle|rhombus)\?$/))) {
        const samples = SAMPLES[m[2]];
        const always = (c: string) => {
          const f = QUAD_FACTS[c];
          if (!f) return null;
          return samples.every((P) => f(P));
        };
        if (p.choices.some((c: string) => always(c) === null)) return "a statement the checker cannot test";
        return onlyRight(p, (c) => (m[1] ? !always(c) : !!always(c)));
      }
      if ((m = p.prompt.match(/^A parallelogram has (.+)\. What is the most specific name it must have\?$/))) {
        const d = m[1];
        const angle = d.match(/an angle of (\d+)°/);
        const sides = d.match(/two consecutive sides of (\d+) cm and (\d+) cm/);
        const rect = /diagonals that are equal in length/.test(d) || (!!angle && angle[1] === "90");
        const rhom = /perpendicular/.test(d) || /four sides of \d+ cm/.test(d);
        if (angle && angle[1] !== "90" && rect) return "contradiction";
        if (sides && sides[1] === sides[2]) return "the sides are equal";
        const name = rect && rhom ? "Square" : rect ? "Rectangle" : rhom ? "Rhombus" : "Parallelogram";
        return onlyRight(p, (c) => c === name);
      }
      if ((m = p.prompt.match(/^In rectangle ([A-Z]{4}), the diagonals meet at ([A-Z]), and ∠([A-Z]{3}) = (\d+)°\. What is the measure of ∠([A-Z]{3}), in degrees\?$/))) {
        const [, q, E, given, gv, ask] = m;
        const build = (t: number) => {
          const P: Pt[] = [
            [0, 0],
            [1, 0],
            [1, t],
            [0, t],
          ];
          const pt = (L: string): Pt => (L === E ? [0.5, t / 2] : P[pos(q, L)]);
          return (n: string) => angleAt(pt(n[0]), pt(n[1]), pt(n[2]));
        };
        const t = solveFor((t) => build(t)(given), Number(gv), 0.01, 100);
        if (t === null) return "no rectangle has that angle";
        return expectAnswer(p, build(t)(ask));
      }
      if ((m = p.prompt.match(/^In rhombus ([A-Z]{4}), ∠([A-Z]{3}) = (\d+)°\. What is the measure of ∠([A-Z]{3}), in degrees\?$/))) {
        const [, q, given, gv, ask] = m;
        const build = (alpha: number) => {
          const P = para(1, Math.cos(alpha), Math.sin(alpha));
          return (n: string) => angleAt(P[pos(q, n[0])], P[pos(q, n[1])], P[pos(q, n[2])]);
        };
        const al = solveFor((a) => build(a)(given), Number(gv), 0.001, Math.PI - 0.001);
        if (al === null) return "no rhombus has that angle";
        return expectAnswer(p, build(al)(ask));
      }
      if ((m = p.prompt.match(/^In parallelogram ([A-Z]{4}), ([A-Z]{2}) = (\d+) and ([A-Z]{2}) = (\d+)\. What is the perimeter of \1\?$/))) {
        const [, q, s1, v1, s2, v2] = m;
        if (!isSide(q, s1) || !isSide(q, s2) || [...s1].every((c) => !s2.includes(c))) return "the sides are not consecutive";
        return expectAnswer(p, 2 * (Number(v1) + Number(v2)));
      }
      if ((m = p.prompt.match(/^In parallelogram ([A-Z]{4}), ([A-Z]{2}) = (.+) and ([A-Z]{2}) = (.+)\. What is the length of \2\?$/))) {
        const [, q, s1, e1, s2, e2] = m;
        if (!isSide(q, s1) || !isSide(q, s2) || [...s1].some((c) => s2.includes(c))) return "the sides are not opposite";
        const x = solve(e1, e2);
        return expectAnswer(p, at(e1, x));
      }
      return "unread";
    },
  };
}
