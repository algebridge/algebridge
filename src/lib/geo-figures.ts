/**
 * Figures for geometry practice cards, read from the prompt the student sees.
 *
 * A Geometry question about "right triangle ABC with the right angle at C" or
 * "a crossbeam DE parallel to the base" is hard to picture from words alone, so
 * the card draws it: to scale, with the givens labelled and the asked-for part
 * marked "?". Every figure goes through the same checks as the lesson pictures
 * (lib data/skill-ideas/check.ts): numbered lengths share one scale and every
 * angle labelled in degrees is drawn at that angle, so a figure never lies.
 *
 * A prompt this file cannot read gets no figure (null), never a wrong one.
 */

import type { Figure } from "@/data/skill-ideas/types";

type Pt = [number, number];

const NUM = String.raw`(\d+(?:\.\d+)?)`;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

const UNIT: Record<string, string> = {
  foot: "ft", feet: "ft", meter: "m", meters: "m", yard: "yd", yards: "yd", yd: "yd", ft: "ft", m: "m",
  centimeter: "cm", centimeters: "cm", cm: "cm", inch: "in", inches: "in", in: "in", kilometer: "km", kilometers: "km", km: "km",
};
const unitOf = (word: string | undefined) => (word ? UNIT[word.toLowerCase()] ?? "" : "");
const withUnit = (n: string | number, unit: string) => (unit ? `${n} ${unit}` : String(n));

/** "6√2" as a number, for drawing. */
function value(s: string): number {
  const m = s.match(/^(\d+(?:\.\d+)?)?\s*√(\d+)$/);
  if (m) return (m[1] ? Number(m[1]) : 1) * Math.sqrt(Number(m[2]));
  return Number(s);
}

/** Moves and scales a figure drawn in any coordinates into a box about 90 units on its long side. */
function fit(f: Omit<Figure, "kind" | "width" | "height">): Figure {
  const all: Pt[] = [];
  f.polygons?.forEach((g) => all.push(...g.points));
  f.segments?.forEach((s) => all.push(s.from, s.to));
  f.circles?.forEach((c) => all.push([c.center[0] - c.r, c.center[1] - c.r], [c.center[0] + c.r, c.center[1] + c.r]));
  f.angles?.forEach((a) => all.push(a.at));
  f.points?.forEach((p) => all.push(p.at));
  f.notes?.forEach((n) => all.push(n.at));
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const span = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) || 1;
  const s = 88 / span;
  const pad = 2;
  const T = (p: Pt): Pt => [(p[0] - x0) * s + pad, (p[1] - y0) * s + pad];
  return {
    kind: "figure",
    width: (Math.max(...xs) - x0) * s + 2 * pad,
    height: Math.max((Math.max(...ys) - y0) * s + 2 * pad, 6),
    polygons: f.polygons?.map((g) => ({ ...g, points: g.points.map(T) })),
    circles: f.circles?.map((c) => ({ ...c, center: T(c.center), r: c.r * s })),
    segments: f.segments?.map((g) => ({ ...g, from: T(g.from), to: T(g.to) })),
    angles: f.angles?.map((a) => ({ ...a, at: T(a.at), from: T(a.from), to: T(a.to) })),
    points: f.points?.map((p) => ({ ...p, at: T(p.at) })),
    notes: f.notes?.map((n) => ({ ...n, at: T(n.at) })),
  };
}

/* ── Right triangles ───────────────────────────────────────────── */

interface RightTri {
  /** Names of the corner with the known acute angle (bottom left), the right angle (bottom right) and the top. */
  names?: [string, string, string];
  /** The acute angle at the bottom left corner, in degrees: sets the shape. */
  angle: number;
  adj?: string;
  opp?: string;
  hyp?: string;
  /** Label for the bottom left angle ("30°" or "?"). */
  groundLabel?: string;
  topLabel?: string;
  /** An angle of depression from the top, drawn against a level line. */
  depression?: string;
}

function rightTriangle(t: RightTri): Figure | null {
  if (!(t.angle > 2 && t.angle < 88)) return null;
  const c = Math.cos(rad(t.angle));
  const s = Math.sin(rad(t.angle));
  const G: Pt = [0, 0];
  const R: Pt = [c, 0];
  const Tp: Pt = [c, s];
  const angles: NonNullable<Figure["angles"]> = [{ at: R, from: G, to: Tp, right: true }];
  if (t.groundLabel) angles.push({ at: G, from: R, to: Tp, label: t.groundLabel });
  if (t.topLabel) angles.push({ at: Tp, from: G, to: R, label: t.topLabel });
  const segments: NonNullable<Figure["segments"]> = [];
  if (t.depression) {
    const level: Pt = [0, s];
    segments.push({ from: Tp, to: level, dashed: true });
    angles.push({ at: Tp, from: level, to: G, label: t.depression });
  }
  return fit({
    polygons: [{ points: [G, R, Tp], vertices: t.names, sides: [t.adj ?? null, t.opp ?? null, t.hyp ?? null] }],
    segments: segments.length ? segments : undefined,
    angles,
  });
}

/** The acute angle at the bottom left from any two sides. */
function angleFrom(adj?: number, opp?: number, hyp?: number): number | null {
  if (adj && opp) return deg(Math.atan(opp / adj));
  if (hyp && adj && adj < hyp) return deg(Math.acos(adj / hyp));
  if (hyp && opp && opp < hyp) return deg(Math.asin(opp / hyp));
  return null;
}

/** Which side of a lettered right triangle two letters name. */
function roleOf(side: string, ground: string, right: string): "adj" | "opp" | "hyp" {
  const has = (ch: string) => side.includes(ch);
  if (has(ground) && has(right)) return "adj";
  if (has(right)) return "opp";
  return "hyp";
}

function solvingRightTriangles(p: string): Figure | null {
  let m = p.match(new RegExp(String.raw`right triangle ([A-Z])([A-Z])([A-Z]) with the right angle at ([A-Z]), angle ([A-Z]) = ${NUM}° and ([A-Z]{2}) = ${NUM}\. (?:Find|Which equation gives) ([A-Z]{2})`));
  if (m) {
    const [, a, b, c, right, ground, d, given, n, asked] = m;
    const top = [a, b, c].find((x) => x !== right && x !== ground);
    if (!top || ground === right) return null;
    const labels: Partial<RightTri> = { [roleOf(given, ground, right)]: n, [roleOf(asked, ground, right)]: "?" };
    return rightTriangle({ names: [ground, right, top], angle: Number(d), groundLabel: `${d}°`, ...labels });
  }
  m = p.match(new RegExp(String.raw`ramp rises ${NUM} (feet|foot|meters?) over a level distance of ${NUM} (feet|meters?)`));
  if (m) {
    const u = unitOf(m[2]);
    return rightTriangle({ angle: deg(Math.atan(Number(m[1]) / Number(m[3]))), opp: withUnit(m[1], u), adj: withUnit(m[3], u), groundLabel: "?" });
  }
  m = p.match(new RegExp(String.raw`ramp rises ${NUM} (feet|foot|meters?) and makes an? ${NUM}° angle`));
  if (m) return rightTriangle({ angle: Number(m[3]), opp: withUnit(m[1], unitOf(m[2])), hyp: "?", groundLabel: `${m[3]}°` });
  m = p.match(new RegExp(String.raw`top of an? ${NUM}-(meter|foot) pole.*?makes an? ${NUM}° angle with the ground`));
  if (m) return rightTriangle({ angle: Number(m[3]), opp: withUnit(m[1], unitOf(m[2])), hyp: "?", groundLabel: `${m[3]}°` });
  m = p.match(new RegExp(String.raw`level ground ${NUM} (meters|feet) from the base of an? \w+ that is ${NUM} (meters|feet) tall`));
  if (m) {
    const u = unitOf(m[2]);
    return rightTriangle({ angle: deg(Math.atan(Number(m[3]) / Number(m[1]))), adj: withUnit(m[1], u), opp: withUnit(m[3], u), groundLabel: "?" });
  }
  m = p.match(new RegExp(String.raw`top of an? \w+ ${NUM} (meters|feet) above .*?angle of depression .*? is ${NUM}°`));
  if (m) return rightTriangle({ angle: Number(m[3]), opp: withUnit(m[1], unitOf(m[2])), adj: "?", depression: `${m[3]}°` });
  m = p.match(new RegExp(String.raw`hovers ${NUM} (meters|feet) above flat ground\. Its angle of depression .*? is ${NUM}°`));
  if (m) return rightTriangle({ angle: Number(m[3]), opp: withUnit(m[1], unitOf(m[2])), adj: "?", depression: `${m[3]}°` });
  m = p.match(new RegExp(String.raw`angle of elevation of the sun .*? is ${NUM}°, and an? [\w ]+? casts a shadow ${NUM} (meters|feet) long`));
  if (m) return rightTriangle({ angle: Number(m[1]), adj: withUnit(m[2], unitOf(m[3])), opp: "?", groundLabel: `${m[1]}°` });
  m = p.match(new RegExp(String.raw`foot of an? ${NUM}-(foot|meter) ladder is ${NUM} (feet|meters) from a wall`));
  if (m) {
    const a = deg(Math.acos(Number(m[3]) / Number(m[1])));
    const u = unitOf(m[2]);
    return rightTriangle({ angle: a, hyp: withUnit(m[1], u), adj: withUnit(m[3], u), groundLabel: "?" });
  }
  m = p.match(new RegExp(String.raw`${NUM}-(foot|meter) ladder leans against a wall.*?makes an? ${NUM}° angle with the level ground\. How (high|far)`));
  if (m) {
    const asked = m[4] === "high" ? { opp: "?" } : { adj: "?" };
    return rightTriangle({ angle: Number(m[3]), hyp: withUnit(m[1], unitOf(m[2])), groundLabel: `${m[3]}°`, ...asked });
  }
  m = p.match(new RegExp(String.raw`string ${NUM} (meters|feet) long.*?makes an? ${NUM}° angle with the level ground\. How high`));
  if (m) return rightTriangle({ angle: Number(m[3]), hyp: withUnit(m[1], unitOf(m[2])), opp: "?", groundLabel: `${m[3]}°` });
  return null;
}

function trigRatios(p: string): Figure | null {
  let m = p.match(/(Ladder|Kite string) ([A-Z])([A-Z]) (?:leans on a wall, foot [A-Z], top [A-Z]|runs from [A-Z] on the ground to kite [A-Z])\. ([A-Z]) is the ground below [A-Z]\. (.*)$/);
  if (m) {
    const [, what, ground, top, right, rest] = m;
    const unit = rest.match(/\((ft|m)\)/)?.[1] ?? "";
    const sides: Partial<Record<"adj" | "opp" | "hyp", number>> = {};
    const labels: Partial<RightTri> = {};
    for (const [, side, n] of rest.matchAll(/\b([A-Z]{2}) = (\d+)\b/g)) {
      const role = roleOf(side, ground, right);
      sides[role] = Number(n);
      labels[role] = withUnit(n, unit);
    }
    const known = Object.keys(sides).length;
    const angle = known >= 2 ? angleFrom(sides.adj, sides.opp, sides.hyp) : known === 0 ? (what === "Ladder" ? 65 : 35) : null;
    if (angle === null) return null;
    return rightTriangle({ names: [ground, right, top], angle, ...labels });
  }
  m = p.match(/right triangle ([A-Z])([A-Z])([A-Z]) with the right angle at ([A-Z]), (sin|cos|tan) ([A-Z]) = (\d+)\/(\d+)/);
  if (m) {
    const [, a, b, c, right, fn, at, n, d] = m;
    const top = [a, b, c].find((x) => x !== right && x !== at);
    if (!top || at === right) return null;
    const r = Number(n) / Number(d);
    const angle = fn === "sin" ? deg(Math.asin(r)) : fn === "cos" ? deg(Math.acos(r)) : deg(Math.atan(r));
    if (!Number.isFinite(angle)) return null;
    return rightTriangle({ names: [at, right, top], angle });
  }
  return null;
}

/* ── Special right triangles ──────────────────────────────────── */

const LEN = String.raw`(\d*√?\d+)`;

function specialRightTriangles(p: string): Figure | null {
  let m = p.match(new RegExp(String.raw`two 45° angles, and each leg is ${NUM} (\w+) long`));
  if (m) {
    const l = withUnit(m[1], unitOf(m[2]));
    return rightTriangle({ angle: 45, adj: l, opp: l, hyp: "?", groundLabel: "45°", topLabel: "45°" });
  }
  m = p.match(new RegExp(String.raw`isosceles right triangle .*?hypotenuse .*?is ${LEN} (\w+) long\. How long is each leg`));
  if (m) return rightTriangle({ angle: 45, hyp: withUnit(m[1], unitOf(m[2])), adj: "?", opp: "?" });
  m = p.match(new RegExp(String.raw`In a 30-60-90 triangle, the (hypotenuse|shorter leg|longer leg) .*?is ${LEN} (\w+) long\. How long is the (hypotenuse|shorter leg|longer leg)`));
  if (m) {
    const role = { hypotenuse: "hyp", "shorter leg": "opp", "longer leg": "adj" } as const;
    const given = role[m[1] as keyof typeof role];
    const asked = role[m[4] as keyof typeof role];
    if (given === asked) return null;
    return rightTriangle({ angle: 30, groundLabel: "30°", topLabel: "60°", [given]: withUnit(m[2], unitOf(m[3])), [asked]: "?" });
  }
  m = p.match(new RegExp(String.raw`ladder meeting the ground at (30|60)°\. (Its foot is|The ladder is|Its top reaches) ${LEN} (\w+) (?:from the wall|long|up the wall)\. How (long is the ladder|high|far)`));
  if (m) {
    const given = m[2] === "Its foot is" ? "adj" : m[2] === "The ladder is" ? "hyp" : "opp";
    const asked = m[5] === "high" ? "opp" : m[5] === "far" ? "adj" : "hyp";
    if (given === asked) return null;
    return rightTriangle({ angle: Number(m[1]), groundLabel: `${m[1]}°`, [given]: withUnit(m[3], unitOf(m[4])), [asked]: "?" });
  }
  m = p.match(new RegExp(String.raw`square [\w ]*?has sides of ${NUM} (\w+)\. How long is its diagonal`));
  if (m) {
    const l = withUnit(m[1], unitOf(m[2]));
    return fit({ polygons: [{ points: [[0, 0], [1, 0], [1, 1], [0, 1]], sides: [l, l, null, null] }], segments: [{ from: [0, 0], to: [1, 1], label: "?", dashed: true }] });
  }
  m = p.match(new RegExp(String.raw`square [\w ]*?has a diagonal .*?of ${LEN} (\w+)\. How long is each side`));
  if (m) return fit({ polygons: [{ points: [[0, 0], [1, 0], [1, 1], [0, 1]], sides: ["?", null, null, null] }], segments: [{ from: [0, 0], to: [1, 1], label: withUnit(m[1], unitOf(m[2])), dashed: true }] });
  m = p.match(new RegExp(String.raw`equilateral triangle .*?each ${NUM} (\w+) long\. How tall`));
  if (m) {
    const l = withUnit(m[1], unitOf(m[2]));
    const h = Math.sqrt(3) / 2;
    return fit({
      polygons: [{ points: [[0, 0], [1, 0], [0.5, h]], sides: [l, l, l] }],
      segments: [{ from: [0.5, h], to: [0.5, 0], label: "?", dashed: true }],
      angles: [{ at: [0.5, 0], from: [1, 0], to: [0.5, h], right: true }],
    });
  }
  return null;
}

/* ── Circles ───────────────────────────────────────────────────── */

const on = (a: number): Pt => [Math.cos(rad(a)), Math.sin(rad(a))];
const CIRCLE = { center: [0, 0] as Pt, r: 1 };

function circleAngles(p: string): Figure | null {
  // An inscribed angle and the arc it sees.
  let m = p.match(/stand at ([A-Z]) on the edge.*?Posts ([A-Z]) and ([A-Z]) are on the edge too, and (?:the arc from [A-Z] to [A-Z] that skips you measures (\d+)°|your viewing angle [A-Z]{3} \(an inscribed angle\) is (\d+)°)/);
  if (m) {
    const [, b, a, c, arcGiven, angleGiven] = m;
    const arc = arcGiven ? Number(arcGiven) : 2 * Number(angleGiven);
    if (!(arc > 10 && arc < 350)) return null;
    const A = on(-90 - arc / 2);
    const C = on(-90 + arc / 2);
    const B = on(90);
    return fit({
      circles: [CIRCLE],
      segments: [{ from: B, to: A }, { from: B, to: C }],
      angles: [{ at: B, from: A, to: C, label: angleGiven ? `${angleGiven}°` : "?" }],
      points: [{ at: A, label: a }, { at: B, label: b }, { at: C, label: c }],
      notes: [{ at: [0, -1.12], text: `arc ${a}${c}: ${arcGiven ? `${arcGiven}°` : "?"}` }],
    });
  }
  // A central angle and an inscribed angle on the same arc.
  m = p.match(/center O\. \w+ at ([A-Z]) and ([A-Z]) and an? \w+ at ([A-Z]) are on its edge\. The angle [A-Z]O[A-Z] at the center measures (\d+)°/);
  if (m) {
    const [, a, c, n, central] = m;
    const k = Number(central);
    if (!(k > 10 && k < 180)) return null;
    const A = on(-90 - k / 2);
    const C = on(-90 + k / 2);
    const N = on(90);
    return fit({
      circles: [CIRCLE],
      segments: [{ from: [0, 0], to: A }, { from: [0, 0], to: C }, { from: N, to: A }, { from: N, to: C }],
      angles: [{ at: [0, 0], from: A, to: C, label: `${k}°` }, { at: N, from: A, to: C, label: "?" }],
      points: [{ at: A, label: a }, { at: C, label: c }, { at: N, label: n }, { at: [0, 0], label: "O" }],
    });
  }
  m = p.match(/center O\. \w+ at ([A-Z]) and ([A-Z]) and an? \w+ at ([A-Z]) are on its edge\. The \w+'s angle [A-Z]{3} measures (\d+)°\. What does the angle [A-Z]O[A-Z] at the center/);
  if (m) {
    const [, a, c, n, inscribed] = m;
    const k = 2 * Number(inscribed);
    if (!(k > 10 && k < 180)) return null;
    const A = on(-90 - k / 2);
    const C = on(-90 + k / 2);
    const N = on(90);
    return fit({
      circles: [CIRCLE],
      segments: [{ from: [0, 0], to: A }, { from: [0, 0], to: C }, { from: N, to: A }, { from: N, to: C }],
      angles: [{ at: [0, 0], from: A, to: C, label: "?" }, { at: N, from: A, to: C, label: `${inscribed}°` }],
      points: [{ at: A, label: a }, { at: C, label: c }, { at: N, label: n }, { at: [0, 0], label: "O" }],
    });
  }
  // A triangle on a diameter.
  m = p.match(/([A-Z])([A-Z]) is a straight road through the center .*?A \w+ ([A-Z]) is on the park's edge\. Angle ([A-Z]{3}) measures (\d+)°/);
  if (m) {
    const [, a, b, t, given, d] = m;
    const g = Number(d);
    if (!(g > 2 && g < 88)) return null;
    const at = given[1];
    const A: Pt = [-1, 0];
    const B: Pt = [1, 0];
    // An angle at A sees the arc from B to the third point, so that point sits at 2g;
    // an angle at B sees the arc from A, so it sits at 180 - 2g.
    const atA = at === a;
    const pointT = atA ? on(2 * g) : on(180 - 2 * g);
    return fit({
      circles: [CIRCLE],
      polygons: [{ points: [A, B, pointT] }],
      angles: [
        { at: atA ? A : B, from: atA ? B : A, to: pointT, label: `${g}°` },
        { at: atA ? B : A, from: atA ? A : B, to: pointT, label: "?" },
        { at: pointT, from: A, to: B, right: true },
      ],
      points: [{ at: A, label: a }, { at: B, label: b }, { at: pointT, label: t }],
    });
  }
  // A tangent meets the radius at a right angle.
  m = p.match(/tangent\. The \w+'s radius is (\d+) (\w+)\. A \w+ ([A-Z]) on the path is (\d+) \w+ from ([A-Z])\. How far is [A-Z] from the center ([A-Z])/);
  if (m) {
    const [, r, unit, q, d, tp, o] = m;
    const R = Number(r);
    const D = Number(d);
    const u = unitOf(unit);
    const O: Pt = [0, R];
    const P: Pt = [0, 0];
    const Q: Pt = [D, 0];
    return fit({
      circles: [{ center: O, r: R }],
      segments: [
        { from: P, to: O, label: withUnit(r, u) },
        { from: Q, to: P, label: withUnit(d, u) },
        { from: O, to: Q, label: "?", dashed: true },
        { from: [-R * 0.6, 0], to: P },
      ],
      angles: [{ at: P, from: O, to: Q, right: true }],
      points: [{ at: O, label: o }, { at: P, label: tp }, { at: Q, label: q }],
    });
  }
  m = p.match(/tangent\. The \w+'s radius is (\d+) (\w+)\. A \w+ ([A-Z]) on the path is (\d+) \w+ from the center ([A-Z])\. How far is [A-Z] from ([A-Z])/);
  if (m) {
    const [, r, unit, q, d, o, tp] = m;
    const R = Number(r);
    const D = Number(d);
    if (!(D > R)) return null;
    return tangentFigure(R, Math.sqrt(D * D - R * R), { radius: withUnit(r, unitOf(unit)), center: withUnit(d, unitOf(unit)), along: "?" }, o, tp, q);
  }
  m = p.match(/tangent\. ([A-Z]) is the \w+'s center and ([A-Z]) is on the path\. Angle ([A-Z]{3}) is (\d+)°\. What is angle ([A-Z]{3})/);
  if (m) {
    const [, o, q, given, d, asked] = m;
    const g = Number(d);
    const tp = [...given].find((x) => x !== o && x !== q);
    if (!tp || !(g > 5 && g < 85)) return null;
    // The given angle at O or at Q sets how far Q is along the tangent.
    const atO = given[1] === o;
    const along = atO ? Math.tan(rad(g)) : 1 / Math.tan(rad(g));
    return tangentFigure(1, along, {}, o, tp, q, { at: atO ? "O" : "Q", label: `${g}°`, other: asked[1] === o ? "O" : asked[1] === q ? "Q" : null });
  }
  // An inscribed quadrilateral: opposite angles add to 180°.
  m = p.match(/garden bed ([A-Z])([A-Z])([A-Z])([A-Z]) has its four corners on the edge.*?Angle ([A-Z]) is (\d+)° and angle ([A-Z]) is (\d+)°\. What is angle ([A-Z])/);
  if (m) {
    const names = [m[1], m[2], m[3], m[4]];
    const angle: Record<string, number> = { [m[5]]: Number(m[6]), [m[7]]: Number(m[8]) };
    // Fill in the opposite angles so all four are known, then find arcs that give them.
    for (let i = 0; i < 4; i++) {
      const opp = names[(i + 2) % 4];
      if (angle[names[i]] !== undefined && angle[opp] === undefined) angle[opp] = 180 - angle[names[i]];
    }
    if (names.some((n) => !(angle[n] > 0 && angle[n] < 180))) return null;
    // Angle at corner i = half the arc between corners i+1 and i+3, going through i+2.
    // With arcs x0..x3 (x_i from corner i to i+1): angle_i = (x_{i+1} + x_{i+2}) / 2.
    const [a0, a1] = [angle[names[0]], angle[names[1]]];
    let best: number[] | null = null;
    for (let x2 = 20; x2 < 340; x2 += 1) {
      const x1 = 2 * a0 - x2;
      const x3 = 2 * a1 - x2;
      const x0 = 360 - x1 - x2 - x3;
      const arcs = [x0, x1, x2, x3];
      const worst = Math.min(...arcs);
      if (worst >= 30 && (!best || worst > Math.min(...best))) best = arcs;
    }
    if (!best) return null;
    let at = 135;
    const pts: Pt[] = [];
    for (let i = 0; i < 4; i++) {
      pts.push(on(at));
      at -= best[i];
    }
    const asked = m[9];
    return fit({
      circles: [CIRCLE],
      polygons: [{ points: pts, vertices: names }],
      angles: names
        .map((n, i) => ({ n, i }))
        .filter(({ n }) => n === m![5] || n === m![7] || n === asked)
        .map(({ n, i }) => ({ at: pts[i], from: pts[(i + 3) % 4], to: pts[(i + 1) % 4], label: n === asked ? "?" : `${angle[n]}°` })),
    });
  }
  return null;
}

/** A circle, a tangent at P, and the right triangle O, P, Q. */
function tangentFigure(
  R: number,
  along: number,
  labels: { radius?: string; along?: string; center?: string },
  o: string,
  tp: string,
  q: string,
  angle?: { at: "O" | "Q"; label: string; other: "O" | "Q" | null }
): Figure | null {
  if (!(along > 0 && along / R < 12)) return null;
  const O: Pt = [0, R];
  const P: Pt = [0, 0];
  const Q: Pt = [along, 0];
  const angles: NonNullable<Figure["angles"]> = [{ at: P, from: O, to: Q, right: true }];
  if (angle) {
    const mark = (at: "O" | "Q", label: string) => (at === "O" ? { at: O, from: P, to: Q, label } : { at: Q, from: P, to: O, label });
    angles.push(mark(angle.at, angle.label));
    if (angle.other && angle.other !== angle.at) angles.push(mark(angle.other, "?"));
  }
  return fit({
    circles: [{ center: O, r: R }],
    segments: [
      // Directions chosen so each label sits outside the triangle O, P, Q.
      { from: O, to: P, label: labels.radius },
      { from: P, to: Q, label: labels.along },
      { from: Q, to: O, label: labels.center, dashed: true },
      { from: [-R * 0.6, 0], to: P },
    ],
    angles,
    points: [{ at: O, label: o }, { at: P, label: tp }, { at: Q, label: q }],
  });
}

/* ── Similar triangles ─────────────────────────────────────────── */

/** A triangle with sides a (first to second corner), b (second to third) and c (third to first), corner 1 at x0 on the ground. */
function triangleAt(x0: number, a: number, b: number, c: number): [Pt, Pt, Pt] | null {
  if (a + b <= c || a + c <= b || b + c <= a) return null;
  // Corner 1 at (x0, 0), corner 2 along the ground at distance a, corner 3 from c and b.
  const x = (c * c - b * b + a * a) / (2 * a);
  const y = Math.sqrt(Math.max(c * c - x * x, 0));
  return [[x0, 0], [x0 + a, 0], [x0 + x, y]];
}

/** Two similar triangles side by side, drawn at their real sizes. */
function similarPair(p: string): Figure | null {
  const m = p.match(/([A-Z])([A-Z])([A-Z]) and model ([A-Z])([A-Z])([A-Z]) are similar .*?Lengths are in (\w+)\. (.*?)\. Find ([A-Z]{2})\./);
  if (!m) return null;
  const one = [m[1], m[2], m[3]];
  const two = [m[4], m[5], m[6]];
  const u = unitOf(m[7]);
  // Side i joins corner i and corner i + 1.
  const sideIndex = (tri: string[], s: string) => [0, 1, 2].find((i) => [tri[i], tri[(i + 1) % 3]].sort().join("") === [...s].sort().join(""));
  const len: [(number | null)[], (number | null)[]] = [[null, null, null], [null, null, null]];
  const lab: [(string | null)[], (string | null)[]] = [[null, null, null], [null, null, null]];
  for (const [, side, n] of m[8].matchAll(/([A-Z]{2}) = (\d+(?:\.\d+)?)/g)) {
    const t = sideIndex(one, side) !== undefined ? 0 : 1;
    const i = sideIndex(t ? two : one, side);
    if (i === undefined) return null;
    len[t][i] = Number(n);
    lab[t][i] = withUnit(n, u);
  }
  const at = sideIndex(one, m[9]) !== undefined ? 0 : 1;
  const ai = sideIndex(at ? two : one, m[9]);
  if (ai === undefined) return null;
  lab[at][ai] = "?";
  const pair = [0, 1, 2].find((i) => len[0][i] && len[1][i]);
  if (pair === undefined) return null;
  const k = len[1][pair]! / len[0][pair]!;
  for (let i = 0; i < 3; i++) {
    if (len[0][i] === null && len[1][i] !== null) len[0][i] = len[1][i]! / k;
  }
  // The first triangle's missing sides: an angle of 70° between the two known.
  const known = [0, 1, 2].filter((i) => len[0][i] !== null);
  if (known.length === 2) {
    const [i, j] = known;
    const missing = 3 - i - j;
    const a = len[0][i]!, b = len[0][j]!;
    len[0][missing] = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(70)));
  } else if (known.length !== 3) return null;
  const t1 = triangleAt(0, len[0][0]!, len[0][1]!, len[0][2]!);
  const gap = Math.max(...(len[0] as number[])) * 0.35;
  const t2 = t1 && triangleAt(Math.max(...t1.map((q) => q[0])) + gap, len[0][0]! * k, len[0][1]! * k, len[0][2]! * k);
  if (!t1 || !t2) return null;
  return fit({
    polygons: [
      { points: t1, vertices: one, sides: lab[0] },
      { points: t2, vertices: two, sides: lab[1] },
    ],
  });
}

/** A person and an object in the sun: two right triangles with the same angle. */
function shadows(p: string): Figure | null {
  const m = p.match(/^(\w+) is (\d+) feet tall and casts a shadow (\d+) feet long\. At the same moment, an? ([\w ]+?) nearby (?:that is (\d+) feet tall casts a shadow|casts a shadow (\d+) feet long)/);
  if (!m) return null;
  const [, name, h, s, thing, H, S] = m;
  const ratio = Number(h) / Number(s);
  const tall = H ? Number(H) : Number(S) * ratio;
  const shadow = S ? Number(S) : Number(H) / ratio;
  const first = [[0, 0], [Number(s), 0], [0, Number(h)]] as Pt[];
  const x0 = Number(s) + Math.max(shadow, tall) * 0.25 + 2;
  const second = [[x0, 0], [x0 + shadow, 0], [x0, tall]] as Pt[];
  return fit({
    polygons: [
      { points: first, sides: [`${s} ft`, null, `${h} ft`] },
      { points: second, sides: [S ? `${S} ft` : "?", null, H ? `${H} ft` : "?"] },
    ],
    angles: [{ at: first[0], from: first[1], to: first[2], right: true }, { at: second[0], from: second[1], to: second[2], right: true }],
    notes: [{ at: [Number(s) / 2, -Math.max(tall, Number(h)) * 0.12], text: name }, { at: [x0 + shadow / 2, -Math.max(tall, Number(h)) * 0.12], text: thing }],
  });
}

function similarTriangles(p: string): Figure | null {
  // A segment parallel to one side cuts the other two in the same ratio.
  let m = p.match(/triangle ([A-Z])([A-Z])([A-Z])\. A \w+ ([A-Z])([A-Z]) joins point [A-Z] on side [A-Z]{2} to point [A-Z] on side [A-Z]{2}, parallel to the base [A-Z]{2}\. Lengths are in (\w+)\. (.*?)\. Find ([A-Z]{2})\./);
  if (m) {
    const [, A, B, C, D, E, unitWord, givens, asked] = m;
    const u = unitOf(unitWord);
    const key = (s: string) => [...s].sort().join("");
    const names: Record<string, "x" | "y" | "u" | "v" | "d" | "b"> = { [key(A + D)]: "x", [key(D + B)]: "y", [key(A + E)]: "u", [key(E + C)]: "v", [key(D + E)]: "d", [key(B + C)]: "b" };
    const v: Partial<Record<"x" | "y" | "u" | "v" | "d" | "b", number>> = {};
    const shown: Partial<Record<string, string>> = {};
    for (const [, side, n] of givens.matchAll(/([A-Z]{2}) = (\d+(?:\.\d+)?)/g)) {
      const k = names[key(side)];
      if (!k) return null;
      v[k] = Number(n);
      shown[k] = withUnit(n, u);
    }
    const ak = names[key(asked)];
    if (!ak) return null;
    shown[ak] = "?";
    const k = v.x !== undefined && v.y !== undefined ? v.x / (v.x + v.y) : v.u !== undefined && v.v !== undefined ? v.u / (v.u + v.v) : v.d !== undefined && v.b !== undefined ? v.d / v.b : null;
    if (!k || !(k > 0 && k < 1)) return null;
    const AB = v.x !== undefined ? v.x / k : v.y !== undefined ? v.y / (1 - k) : null;
    const AC = v.u !== undefined ? v.u / k : v.v !== undefined ? v.v / (1 - k) : null;
    const BC = v.b !== undefined ? v.b : v.d !== undefined ? v.d / k : null;
    // Two sides known with the angle between them unknown: draw the apex at 50°.
    let ab = AB, ac = AC, bc = BC;
    if (ab && ac && !bc) bc = Math.sqrt(ab * ab + ac * ac - 2 * ab * ac * Math.cos(rad(50)));
    else if (ab && bc && !ac) ac = Math.max(Math.abs(bc - ab) * 1.15, (ab + bc) * 0.6);
    else if (ac && bc && !ab) ab = Math.max(Math.abs(bc - ac) * 1.15, (ac + bc) * 0.6);
    if (!ab || !ac || !bc || ab + ac <= bc || ab + bc <= ac || ac + bc <= ab) return null;
    // B at the origin, C along the ground, A from the two other sides.
    const ax = (ab * ab - ac * ac + bc * bc) / (2 * bc);
    const ay = Math.sqrt(Math.max(ab * ab - ax * ax, 0));
    const pA: Pt = [ax, ay];
    const pB: Pt = [0, 0];
    const pC: Pt = [bc, 0];
    const pD: Pt = [ax + (0 - ax) * k, ay + (0 - ay) * k];
    const pE: Pt = [ax + (bc - ax) * k, ay + (0 - ay) * k];
    return fit({
      polygons: [{ points: [pB, pC, pA], vertices: [B, C, A] }],
      segments: [
        { from: pA, to: pD, label: shown.x },
        { from: pD, to: pB, label: shown.y },
        { from: pE, to: pA, label: shown.u },
        { from: pC, to: pE, label: shown.v },
        { from: pD, to: pE, label: shown.d },
        { from: pB, to: pC, label: shown.b },
      ].filter((s) => s.label || (s.from === pD && s.to === pE)),
      points: [{ at: pD, label: D }, { at: pE, label: E }],
    });
  }
  // The altitude to the hypotenuse.
  m = p.match(/Triangle ([A-Z])([A-Z])([A-Z]) has a right angle at ([A-Z])\. A line from [A-Z] meets the hypotenuse ([A-Z])([A-Z]) .*? at point ([A-Z])\. ([A-Z]{2}) = (\d+) and ([A-Z]{2}) = (\d+)\. How long is (?:leg |the line )([A-Z]{2})/);
  if (m) {
    const [, , , , right, h1, h2, foot, s1, n1, s2, n2, asked] = m;
    const len: Record<string, number> = { [s1]: Number(n1), [s2]: Number(n2) };
    const a = len[h1 + foot] ?? len[foot + h1];
    const b = len[foot + h2] ?? len[h2 + foot];
    if (!a || !b) return null;
    const P1: Pt = [0, 0];
    const P2: Pt = [a + b, 0];
    const F: Pt = [a, 0];
    const T: Pt = [a, Math.sqrt(a * b)];
    const has = (x: string, y: string) => asked.includes(x) && asked.includes(y);
    return fit({
      polygons: [{ points: [P1, P2, T], vertices: [h1, h2, right], sides: [null, has(h2, right) ? "?" : null, has(h1, right) ? "?" : null] }],
      segments: [
        { from: T, to: F, dashed: true, label: has(right, foot) ? "?" : undefined },
        { from: P1, to: F, label: String(a) },
        { from: F, to: P2, label: String(b) },
      ],
      angles: [{ at: T, from: P1, to: P2, right: true }, { at: F, from: P2, to: T, right: true }],
      points: [{ at: F, label: foot }],
    });
  }
  return similarPair(p) ?? shadows(p);
}

const BUILDERS: Record<string, (prompt: string) => Figure | null> = {
  "geo-solving-right-triangles": solvingRightTriangles,
  "geo-trig-ratios": trigRatios,
  "geo-special-right-triangles": specialRightTriangles,
  "geo-circle-angles": circleAngles,
  "geo-similar-triangles": similarTriangles,
};

/** The skills whose cards can carry a figure. */
export const FIGURE_SKILLS = Object.keys(BUILDERS);

/** A to-scale figure for a geometry card, or null when the prompt needs none or cannot be read. */
export function figureFor(skillId: string, prompt: string): Figure | null {
  const build = BUILDERS[skillId];
  if (!build) return null;
  try {
    return build(prompt.replace(/\s+/g, " "));
  } catch {
    return null;
  }
}
