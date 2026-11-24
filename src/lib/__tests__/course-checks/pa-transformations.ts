import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus, spaces collapsed. */
const norm = (t: string) => t.replace(/[−–]/g, "-").replace(/\s+/g, " ").trim();

type Pt = [number, number];

/** "(3, -2)" → [3, -2]; anything else → null. */
function readPoint(t: string): Pt | null {
  const m = norm(t).match(/^\((-?\d+), ?(-?\d+)\)$/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** A move as a prompt or a choice words it, as a function on points; null when the words are not a move. */
function readMove(text: string): ((p: Pt) => Pt) | null {
  const t = norm(text);
  let m;
  if ((m = t.match(/^(?:translated|a translation) (\d+) units? (left|right) and (\d+) units? (up|down)$/))) {
    const dx = Number(m[1]) * (m[2] === "right" ? 1 : -1);
    const dy = Number(m[3]) * (m[4] === "up" ? 1 : -1);
    return ([x, y]) => [x + dx, y + dy];
  }
  if ((m = t.match(/^(?:reflected over the|a reflection over the) (x|y)-axis$/))) return m[1] === "x" ? ([x, y]) => [x, -y] : ([x, y]) => [-x, y];
  // Turning about the origin, done with an actual rotation of the vector, rounded.
  const turn = (deg: number) => ([x, y]: Pt): Pt => {
    const r = (deg * Math.PI) / 180;
    return [Math.round(x * Math.cos(r) - y * Math.sin(r)), Math.round(x * Math.sin(r) + y * Math.cos(r))];
  };
  if ((m = t.match(/^rotated (90|180)° (?:(clockwise|counterclockwise) )?about the origin$/)) || (m = t.match(/^a (90|180)° (?:(clockwise|counterclockwise) )?rotation about the origin$/))) {
    if (m[1] === "90" && !m[2]) return null;
    if (m[1] === "180" && m[2]) return null;
    return turn(m[1] === "180" ? 180 : m[2] === "counterclockwise" ? 90 : -90);
  }
  return null;
}

/** The prompt with its plain-word glosses taken out, so the strict patterns below still read it. */
const stripGlosses = (t: string) =>
  norm(t)
    .replace(/ \((?:slid|flipped|turned)\)/g, "")
    .replace(/ about the origin \(0, 0\)/g, " about the origin")
    .replace(/ \((?:the (?:point|segment|angle) after the moves?|a slide, flip or turn|a slide)\)/g, "");

/** Takes out a plain-word gloss in brackets (letters inside), leaving expressions like "(5x + 20)°" alone. */
const stripBrackets = (t: string) => norm(t).replace(/ \([^()]*[a-z]{3}[^()]*\)(?=[ .,:?])/g, "");

const same = (a: Pt, b: Pt) => a[0] === b[0] && a[1] === b[1];

/** "3x + 10", "x − 4", "35" at a given x, through the harness's own evaluator. */
export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  const at = (e: string, x: number) => h.evaluate(norm(e), { x });
  /** Solve f(x) = g(x) for linear f, g. */
  const solve = (f: (x: number) => number, g: (x: number) => number) => {
    const d0 = f(0) - g(0);
    const d1 = f(1) - g(1);
    return -d0 / (d1 - d0);
  };
  const deg = (t: string) => {
    const m = norm(t).match(/^(\d+)°$/);
    return m ? Number(m[1]) : NaN;
  };
  return {
    "pa-transform-points": (p) => {
      const q = stripGlosses(p.prompt);
      let m;
      if ((m = q.match(/^A (food truck|delivery drone|robot vacuum|game character) is at (\(-?\d+, -?\d+\)) on a map grid\. It moves (\d+) blocks? (left|right) and (\d+) blocks? (up|down)\. Where is it now\?$/))) {
        const start = readPoint(m[2]);
        const f = readMove(`translated ${m[3]} units ${m[4]} and ${m[5]} units ${m[6]}`);
        if (!start || !f) return "unread";
        const want = f(start);
        return onlyRight(p, (c) => {
          const r = readPoint(c);
          return !!r && same(r, want);
        });
      }
      if ((m = q.match(/^Point ([A-Z]) at (\(-?\d+, -?\d+\)) is (.+?)(?:, then (.+?))?\. Where is its image \1′\?$/))) {
        const start = readPoint(m[2]);
        const f1 = readMove(m[3]);
        const f2 = m[4] ? readMove(m[4]) : (v: Pt) => v;
        if (!start || !f1 || !f2) return "unread";
        const want = f2(f1(start));
        return onlyRight(p, (c) => {
          const r = readPoint(c);
          return !!r && same(r, want);
        });
      }
      if ((m = q.match(/^Point ([A-Z]) at (\(-?\d+, -?\d+\)) is (.+)\. What is the (x|y)-coordinate of its image \1′\?$/))) {
        const start = readPoint(m[2]);
        const f = readMove(m[3]);
        if (!start || !f) return "unread";
        return expectAnswer(p, f(start)[m[4] === "x" ? 0 : 1]);
      }
      if ((m = q.match(/^Which single move takes the point (\(-?\d+, -?\d+\)) to (\(-?\d+, -?\d+\))\?$/))) {
        const a = readPoint(m[1])!;
        const b = readPoint(m[2])!;
        return onlyRight(p, (c) => {
          const f = readMove(c);
          return !!f && same(f(a), b);
        });
      }
      if ((m = q.match(/^Segment AB runs from A(\(-?\d+, -?\d+\)) to B(\(-?\d+, -?\d+\))\. It is (.+)\. How long is the image segment A′B′\?$/))) {
        const a = readPoint(m[1])!;
        const b = readPoint(m[2])!;
        const f = readMove(m[3]);
        if (!f) return "unread";
        const [fa, fb] = [f(a), f(b)];
        return expectAnswer(p, Math.hypot(fb[0] - fa[0], fb[1] - fa[1]));
      }
      if ((m = q.match(/^Angle ([A-Z])([A-Z])([A-Z]) measures (\d+)°\. It is (.+)\. What is the measure of its image, angle \1′\2′\3′\?$/))) {
        if (!readMove(m[5])) return "unread";
        return expectAnswer(p, Number(m[4]));
      }
      if ((m = q.match(/^A translation moves the point (\(-?\d+, -?\d+\)) to (\(-?\d+, -?\d+\))\. Where does the same translation move the point (\(-?\d+, -?\d+\))\?$/))) {
        const [a, b, c] = [readPoint(m[1])!, readPoint(m[2])!, readPoint(m[3])!];
        const want: Pt = [c[0] + b[0] - a[0], c[1] + b[1] - a[1]];
        return onlyRight(p, (choice) => {
          const r = readPoint(choice);
          return !!r && same(r, want);
        });
      }
      return "unread";
    },

    "pa-angle-relationships": (p) => {
      const q = stripBrackets(p.prompt);
      let m;
      if ((m = q.match(/^Two straight roads cross, making four angles\. One angle measures (\d+)°\. What is the measure of the vertical angle, the angle directly across the crossing from it\?$/))) return expectAnswer(p, Number(m[1]));
      if ((m = q.match(/^Two straight roads cross, making four angles\. One angle measures (\d+)°\. What is the measure of an angle right next to it, sharing one side\?$/))) return expectAnswer(p, 180 - Number(m[1]));
      if ((m = q.match(/^Angles ([A-Z]) and ([A-Z]) are (complementary|supplementary)\. Angle \1 measures (\d+)°\. What is the measure of angle \2\?$/))) return expectAnswer(p, (m[3] === "complementary" ? 90 : 180) - Number(m[4]));
      if ((m = q.match(/^Three angles sit side by side along a straight line, with no gaps or overlaps\. Two of them measure (\d+)° and (\d+)°\. What does the third angle measure\?$/))) return expectAnswer(p, 180 - Number(m[1]) - Number(m[2]));
      if ((m = q.match(/^(\w+) and (\w+) Streets are parallel\. (?:\w+) Road crosses both\. Angles (\d) and (\d) are (alternate interior|corresponding|alternate exterior|same-side interior) angles: (.+?)\. Angle \3 is (\d+)°\. What is angle \4\?$/))) {
        // The numbering: 1 to 4 at the first crossing, 5 to 8 at the second, same positions (top-left, top-right, bottom-left, bottom-right).
        const [u, v] = [Number(m[3]), Number(m[4])].sort((s, t) => s - t);
        const pos = (n: number) => (n - 1) % 4;
        const top = (n: number) => pos(n) < 2;
        const left = (n: number) => pos(n) % 2 === 0;
        const interior = (n: number) => (n <= 4 ? !top(n) : top(n));
        if (!(u <= 4 && v >= 5)) return "the pair is not at two crossings";
        const kind = pos(u) === pos(v) ? "corresponding" : interior(u) && interior(v) ? (left(u) === left(v) ? "same-side interior" : "alternate interior") : !interior(u) && !interior(v) && left(u) !== left(v) ? "alternate exterior" : "other";
        if (kind !== m[5]) return `angles ${u} and ${v} are ${kind}, the prompt says ${m[5]}`;
        const gloss: Record<string, RegExp> = { corresponding: /^in the same spot at each crossing$/, "alternate interior": /^between the streets, on opposite sides of \w+$/, "alternate exterior": /^outside the streets, on opposite sides of \w+$/, "same-side interior": /^between the streets, on the same side of \w+$/ };
        if (!gloss[kind].test(m[6])) return `the gloss "${m[6]}" does not describe ${kind} angles`;
        return expectAnswer(p, kind === "same-side interior" ? 180 - Number(m[7]) : Number(m[7]));
      }
      if ((m = q.match(/^Two parallel lines are cut by a transversal\. Two of the angles are (.+)\. What kind of angle pair are they\?$/))) {
        const d = m[1];
        const between = /between the two parallel lines/.test(d);
        const outside = /outside the two parallel lines/.test(d);
        const opposite = /opposite sides|one on each side/.test(d);
        const sameSide = /same side|both on the (left|right)/.test(d);
        const want = /same crossing/.test(d)
          ? "vertical angles"
          : /same position/.test(d)
            ? "corresponding angles"
            : between && opposite
              ? "alternate interior angles"
              : between && sameSide
                ? "same-side interior angles"
                : outside && opposite
                  ? "alternate exterior angles"
                  : "";
        if (!want) return "unread";
        return onlyRight(p, (c) => c === want);
      }
      if ((m = q.match(/^Two angles are (.+?)\. One measures \((.+)\)° and the other measures \((.+)\)°\. Find x\.$/))) {
        const r = m[1];
        const total = /vertical|alternate interior|alternate exterior|corresponding/.test(r) ? 0 : /linear pair|same-side interior|supplementary/.test(r) ? 180 : /complementary/.test(r) ? 90 : -1;
        if (total < 0) return "unread";
        const [e1, e2] = [m[2], m[3]];
        const x = total === 0 ? solve((v) => at(e1, v), (v) => at(e2, v)) : solve((v) => at(e1, v) + at(e2, v), () => total);
        if (!(at(e1, x) > 0 && at(e2, x) > 0)) return "an angle comes out zero or negative";
        return expectAnswer(p, x);
      }
      if ((m = q.match(/^Two straight roads cross\. One of the four angles measures (\d+)°\. Going around the point, starting at that angle, which list gives all four angles\?$/))) {
        const a = Number(m[1]);
        return onlyRight(p, (c) => {
          const v = c.split(",").map(deg);
          return v.length === 4 && v[0] === a && v[2] === a && v[1] === 180 - a && v[3] === 180 - a;
        });
      }
      return "unread";
    },

    "pa-triangle-angles": (p) => {
      // Scenes and plain-word glosses out, so a sail or a banner reads as the triangle it is.
      const q = stripBrackets(p.prompt)
        .replace(/triangular (?:sail|garden bed|road sign|pennant|banner|roof end(?! is isosceles| has two equal))/g, "triangle")
        .replace(/corners?/g, (w) => (w === "corner" ? "angle" : "angles"));
      let m;
      if ((m = q.match(/^In triangle ([A-Z])([A-Z])([A-Z]), angle \1 measures (\d+)° and angle \2 measures (\d+)°\. What is the measure of angle \3\?$/))) return expectAnswer(p, 180 - Number(m[4]) - Number(m[5]));
      if ((m = q.match(/^A triangle has two angles that measure (\d+)° and (\d+)°\. What does its third angle measure\?$/))) return expectAnswer(p, 180 - Number(m[1]) - Number(m[2]));
      if ((m = q.match(/^In triangle ([A-Z])([A-Z])([A-Z]), angle \1 measures (\d+)° and angle \2 measures (\d+)°\. Side \2\3 is extended past \3, making an exterior angle at \3\. What does that exterior angle measure\?$/))) {
        // The exterior angle is the straight angle less the inside angle at the third corner.
        return expectAnswer(p, 180 - (180 - Number(m[4]) - Number(m[5])));
      }
      if ((m = q.match(/^In triangle ([A-Z])([A-Z])([A-Z]), side \2\3 is extended past \3\. The exterior angle at \3 measures (\d+)°, and angle \1 measures (\d+)°\. What is the measure of angle \2\?$/))) {
        const inside3 = 180 - Number(m[4]);
        const b = 180 - Number(m[5]) - inside3;
        if (b <= 0) return "angle comes out zero or negative";
        return expectAnswer(p, b);
      }
      if ((m = q.match(/^The angles of a triangle measure \((.+)\)°, \((.+)\)° and \(?(.+?)\)?°\. Find x\.$/))) {
        const [e1, e2, e3] = [m[1], m[2], m[3]];
        const x = solve((v) => at(e1, v) + at(e2, v) + at(e3, v), () => 180);
        if (![e1, e2, e3].every((e) => at(e, x) > 0)) return "an angle comes out zero or negative";
        return expectAnswer(p, x);
      }
      if ((m = q.match(/^In triangle ([A-Z])([A-Z])([A-Z]), the exterior angle at \3 measures \((.+)\)°\. The two inside angles far from \3, angles \1 and \2, measure \((.+)\)° and \((.+)\)°\. Find x\.$/))) {
        const [e3, e1, e2] = [m[4], m[5], m[6]];
        // Inside angles: e1, e2 and 180 − e3 must add to 180.
        const x = solve((v) => at(e1, v) + at(e2, v) + (180 - at(e3, v)), () => 180);
        if (![e1, e2].every((e) => at(e, x) > 0) || !(at(e3, x) < 180)) return "the angles do not make a triangle";
        return expectAnswer(p, x);
      }
      if ((m = q.match(/^A ladder leans on a wall, making a right triangle with the wall and the ground\. The ladder makes a (\d+)° angle with the ground\. What angle does it make with the wall\?$/))) return expectAnswer(p, 180 - 90 - Number(m[1]));
      if ((m = q.match(/^A triangular roof end has two equal sides, so the two angles at the bottom are equal\. The angle at the top measures (\d+)°\. What does each base angle measure\?$/))) return expectAnswer(p, (180 - Number(m[1])) / 2);
      if ((m = q.match(/^A triangular roof end is isosceles, so its two base angles are equal\. Each base angle measures (\d+)°\. What does the top angle measure\?$/))) return expectAnswer(p, 180 - 2 * Number(m[1]));
      if ((m = q.match(/^A triangle has one angle of (\d+)°\. Which pair could be its other two angles\?$/))) {
        const a = Number(m[1]);
        return onlyRight(p, (c) => {
          const v = c.split(" and ").map(deg);
          return v.length === 2 && v.every((b) => b > 0) && a + v[0] + v[1] === 180;
        });
      }
      if ((m = q.match(/^The three angles of a triangle are in the ratio (\d+) : (\d+) : (\d+), so they are \1 parts, \2 parts and \3 parts of the same size\. What is the measure of the (largest|smallest) angle\?$/))) {
        const parts = [Number(m[1]), Number(m[2]), Number(m[3])];
        const one = 180 / (parts[0] + parts[1] + parts[2]);
        return expectAnswer(p, (m[4] === "largest" ? Math.max(...parts) : Math.min(...parts)) * one);
      }
      return "unread";
    },
  };
}
