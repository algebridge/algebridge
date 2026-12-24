import type { Figure, FigureLabel } from "./types";

/**
 * The drawings for geometry, worked out from real coordinates so a picture
 * is always to scale. Points are given with y up, the way math has it.
 */
type P = [number, number];

const f1 = (n: number) => Number(n.toFixed(1));
const at = (p: P) => `${f1(p[0])} ${f1(p[1])}`;
const line = (...ps: P[]) => `M${ps.map(at).join("L")}`;
const unit = (a: P, b: P): P => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const go = (p: P, d: P, k: number): P => [p[0] + d[0] * k, p[1] + d[1] * k];

/** Fits points into a box and turns y over. */
function fit(pts: P[], w: number, h: number, px = 44, py = 34): P[] {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((w - 2 * px) / (x1 - x0 || 1), (h - 2 * py) / (y1 - y0 || 1));
  const [ox, oy] = [(w - k * (x1 - x0)) / 2, (h - k * (y1 - y0)) / 2];
  return pts.map(([x, y]) => [ox + (x - x0) * k, h - oy - (y - y0) * k]);
}

/** Half the width a label draws at, in the units of the drawing. */
export const labelHalf = (t: string) => {
  const plain = t.replace(/[{}]/g, "").replace(/sqrt\(([^)]*)\)/g, "v$1");
  return (plain.replace(/[°\s]/g, "").length * 7.6 + (plain.includes("°") ? 5 : 0) + (plain.match(/ [-+] /g)?.length ?? 0) * 7) / 2;
};

/** The arc of an angle at v between two arms, and where its label sits. */
function angle(v: P, a: P, b: P, t: string | null, r = 24): { arc: string; label: FigureLabel | null } {
  const [ua, ub] = [unit(v, a), unit(v, b)];
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  const theta = Math.acos(Math.max(-1, Math.min(1, ua[0] * ub[0] + ua[1] * ub[1])));
  const arc = `M${at(go(v, ua, r))}A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${at(go(v, ub, r))}`;
  if (!t) return { arc, label: null };
  let m: P = [ua[0] + ub[0], ua[1] + ub[1]];
  if (Math.hypot(...m) < 0.05) m = [ua[1], -ua[0]];
  const u = unit([0, 0], m);
  // Far enough out that the label's whole box clears both arms, and the arc.
  const [hw, hh] = [labelHalf(t), 9];
  const clear = (n: P) => hw * Math.abs(n[0]) + hh * Math.abs(n[1]) + 3;
  const away = Math.max(clear([-ua[1], ua[0]]), clear([-ub[1], ub[0]])) / Math.max(0.2, Math.sin(theta / 2));
  const d = Math.min(120, Math.max(r + clear(u), theta < Math.PI - 0.05 ? away : 0));
  const p = go(v, u, d);
  return { arc, label: { x: f1(p[0]), y: f1(p[1]), t } };
}

function square(v: P, a: P, b: P, s = 11): string {
  const [ua, ub] = [unit(v, a), unit(v, b)];
  return line(go(v, ua, s), go(go(v, ua, s), ub, s), go(v, ub, s));
}

function tick(a: P, b: P): string {
  const m = mid(a, b);
  const u = unit(a, b);
  return line(go(m, [-u[1], u[0]], 5), go(m, [-u[1], u[0]], -5));
}

/** The label of side ab, pushed away from the inside point. */
function beside(a: P, b: P, inside: P, t: string, gap = 13): FigureLabel {
  const m = mid(a, b);
  const u = unit(a, b);
  let n: P = [-u[1], u[0]];
  if ((inside[0] - m[0]) * n[0] + (inside[1] - m[1]) * n[1] > 0) n = [-n[0], -n[1]];
  const wide = t.replace(/sqrt|[{}()]/g, "").length * 4;
  const p = go(m, n, gap + Math.abs(n[0]) * wide);
  return { x: f1(p[0]), y: f1(p[1]), t };
}

export interface TriangleSpec {
  pts: [P, P, P];
  /** Labels for AB, BC and CA. */
  sides?: (string | null)[];
  /** Labels at A, B and C. */
  angles?: (string | null)[];
  right?: number;
  ticks?: number[];
  names?: string[];
  w?: number;
  h?: number;
  alt: string;
}

export function triangle(s: TriangleSpec): Figure {
  const [w, h] = [s.w ?? 340, s.h ?? 210];
  const p = fit(s.pts, w, h, 56, s.names ? 36 : 30) as [P, P, P];
  const c: P = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
  const labels: FigureLabel[] = [];
  const thin: string[] = [];
  const pairs = [[0, 1], [1, 2], [2, 0]] as const;
  pairs.forEach(([i, j], k) => {
    if (s.sides?.[k]) labels.push(beside(p[i], p[j], c, s.sides[k]!));
    if (s.ticks?.includes(k)) thin.push(tick(p[i], p[j]));
  });
  p.forEach((v, k) => {
    const [a, b] = [p[(k + 1) % 3], p[(k + 2) % 3]];
    if (s.right === k) thin.push(square(v, a, b));
    else if (s.angles?.[k]) {
      const g = angle(v, a, b, s.angles[k]);
      thin.push(g.arc);
      if (g.label) labels.push(g.label);
    }
    if (s.names?.[k]) {
      const q = go(v, unit(c, v), 14);
      labels.push({ x: f1(q[0]), y: f1(q[1]), t: s.names[k] });
    }
  });
  return { w, h, paths: [`${line(...p)}Z`], fill: [`${line(...p)}Z`], thin, labels, alt: s.alt };
}

/** A triangle from its three angles in degrees, longest reach along the bottom. */
export function fromAngles(a: number, b: number): [P, P, P] {
  const [A, B] = [(a * Math.PI) / 180, (b * Math.PI) / 180];
  const C = Math.PI - A - B;
  const ac = Math.sin(B) / Math.sin(C);
  return [[0, 0], [1, 0], [ac * Math.cos(A), ac * Math.sin(A)]];
}

/** Two lines crossing. The labels sit in the angle between the arms named by `spots` (0 right, 1 top, 2 left, 3 bottom). */
export function crossing(deg: number, spots: [number, string][], alt: string): Figure {
  const [w, h] = [340, 190];
  const o: P = [w / 2, h / 2];
  const t = (deg * Math.PI) / 180;
  const R = 150;
  const k = Math.min(R, 82 / Math.max(0.2, Math.sin(t)));
  const arms: P[] = [[o[0] + R, o[1]], [o[0] + k * Math.cos(t), o[1] - k * Math.sin(t)], [o[0] - R, o[1]], [o[0] - k * Math.cos(t), o[1] + k * Math.sin(t)]];
  const marks = spots.map(([s, text]) => angle(o, arms[s], arms[(s + 1) % 4], text, 20 + (s % 2) * 5));
  return { w, h, paths: [line(arms[0], arms[2]), line(arms[1], arms[3])], thin: marks.map((m) => m.arc), labels: marks.flatMap((m) => (m.label ? [m.label] : [])), alt };
}

/** A straight line with one ray leaving it. */
export function linearPair(deg: number, right: string, left: string, alt: string): Figure {
  const [w, h] = [340, 150];
  const o: P = [w / 2, h - 28];
  const t = (deg * Math.PI) / 180;
  const k = Math.min(150, 96 / Math.sin(t));
  const [a, b, c]: P[] = [[o[0] + 150, o[1]], [o[0] + k * Math.cos(t), o[1] - k * Math.sin(t)], [o[0] - 150, o[1]]];
  const [m, n] = [angle(o, a, b, right, 22), angle(o, b, c, left, 27)];
  return { w, h, paths: [line(a, c), line(o, b)], thin: [m.arc, n.arc], labels: [m.label!, n.label!], dots: [[o[0], o[1]]], alt };
}

/**
 * Parallel lines cut by a slanted line. Each mark names a crossing (top or
 * bottom) and a corner of it, counted from the right going up.
 */
export function parallels(deg: number, marks: { line: "top" | "bottom"; corner: number; t: string }[], alt: string): Figure {
  const [w, h] = [340, 240];
  const t = (deg * Math.PI) / 180;
  const [yt, yb] = [70, 172];
  const run = (yb - yt) / Math.tan(t);
  const [top, bottom]: P[] = [[w / 2 + run / 2, yt], [w / 2 - run / 2, yb]];
  const u: P = [Math.cos(t), -Math.sin(t)];
  const over = 56 / Math.sin(t);
  const arms = (o: P): P[] => [[o[0] + 100, o[1]], go(o, u, 50), [o[0] - 100, o[1]], go(o, u, -50)];
  const done = marks.map((m) => {
    const o = m.line === "top" ? top : bottom;
    const a = arms(o);
    return angle(o, a[m.corner], a[(m.corner + 1) % 4], m.t, 18);
  });
  const arrow = (y: number) => `M${w - 62} ${y - 5}L${w - 54} ${y}L${w - 62} ${y + 5}`;
  return {
    w, h,
    paths: [line([24, yt], [w - 24, yt]), line([24, yb], [w - 24, yb]), line(go(top, u, over), go(bottom, u, -over))],
    thin: [...done.map((d) => d.arc), arrow(yt), arrow(yb)],
    labels: done.flatMap((d) => (d.label ? [d.label] : [])),
    alt,
  };
}

/** A triangle whose base runs on past B, with the outside angle marked. */
export function exterior(a: number, c: number, labels: { a: string; c: string; out: string }, alt: string): Figure {
  const [w, h] = [340, 200];
  const b = 180 - a - c;
  const tri = fromAngles(a, b);
  const p = fit([...tri, [1.45, 0]], w, h, 34, 32) as P[];
  const marks = [angle(p[0], p[1], p[2], labels.a), angle(p[2], p[0], p[1], labels.c), angle(p[1], p[3], p[2], labels.out, 20)];
  return {
    w, h,
    paths: [`${line(p[0], p[1], p[2])}Z`, line(p[1], p[3])],
    fill: [`${line(p[0], p[1], p[2])}Z`],
    thin: marks.map((m) => m.arc),
    labels: marks.map((m) => m.label!),
    alt,
  };
}

/** Two triangles of the same shape, side by side. */
export function similar(small: (string | null)[], big: (string | null)[], ratio: number, shape: [P, P, P], alt: string): Figure {
  const [w, h] = [360, 190];
  const span = Math.max(...shape.map((p) => p[0]));
  const tall = Math.max(...shape.map((p) => p[1]));
  const k = Math.min(150 / (span * ratio), 128 / (tall * ratio));
  const labels: FigureLabel[] = [];
  const draw = (scale: number, ox: number, sides: (string | null)[]) => {
    const p = shape.map(([x, y]) => [ox + x * k * scale, h - 34 - y * k * scale] as P);
    const c: P = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    ([[0, 1], [1, 2], [2, 0]] as const).forEach(([i, j], n) => sides[n] && labels.push(beside(p[i], p[j], c, sides[n]!)));
    return `${line(...p)}Z`;
  };
  const paths = [draw(1, 34, small), draw(ratio, w - 34 - span * k * ratio, big)];
  return { w, h, paths, fill: paths, labels, alt };
}

export function trapezoid(top: string, bottom: string, height: string, a: number, b: number, tall: number, alt: string): Figure {
  const [w, h] = [340, 190];
  const off = (b - a) * 0.35;
  const p = fit([[0, 0], [b, 0], [off + a, tall], [off, tall]], w, h, 48, 32) as P[];
  const foot: P = [p[3][0], p[0][1]];
  return {
    w, h,
    paths: [`${line(...p)}Z`],
    fill: [`${line(...p)}Z`],
    dashed: [line(p[3], foot)],
    thin: [square(foot, p[1], p[3], 9)],
    labels: [
      { x: f1((p[2][0] + p[3][0]) / 2), y: f1(p[3][1] - 14), t: top },
      { x: f1((p[0][0] + p[1][0]) / 2), y: f1(p[0][1] + 15), t: bottom },
      { x: f1(foot[0] + 14), y: f1((p[3][1] + foot[1]) / 2), t: height },
    ],
    alt,
  };
}

/** A triangle with its height dropped to the base. */
export function heightTriangle(base: string, height: string, b: number, tall: number, alt: string): Figure {
  const [w, h] = [340, 190];
  const p = fit([[0, 0], [b, 0], [b * 0.36, tall]], w, h, 48, 30) as P[];
  const foot: P = [p[2][0], p[0][1]];
  return {
    w, h,
    paths: [`${line(...p)}Z`],
    fill: [`${line(...p)}Z`],
    dashed: [line(p[2], foot)],
    thin: [square(foot, p[1], p[2], 9)],
    labels: [
      { x: f1((p[0][0] + p[1][0]) / 2), y: f1(p[0][1] + 15), t: base },
      { x: f1(foot[0] + 15), y: f1((p[2][1] + foot[1]) / 2 + 6), t: height },
    ],
    alt,
  };
}

export function circle(o: { radius?: string; diameter?: string; sector?: { deg: number; t: string }; alt: string }): Figure {
  const [w, h, R] = [260, 200, 78];
  const c: P = [w / 2, h / 2];
  const fig: Figure = { w, h, paths: [`M${c[0] - R} ${c[1]}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`], dots: [c], labels: [], thin: [], alt: o.alt };
  if (o.sector) {
    const t = (o.sector.deg * Math.PI) / 180;
    const [a, b]: P[] = [[c[0] + R, c[1]], [c[0] + R * Math.cos(t), c[1] - R * Math.sin(t)]];
    fig.fill = [`M${at(c)}L${at(a)}A${R} ${R} 0 ${o.sector.deg > 180 ? 1 : 0} 0 ${at(b)}Z`];
    fig.paths.push(line(c, a), line(c, b));
    const m = angle(c, a, b, null, 16);
    if (o.sector.deg < 180) fig.thin!.push(m.arc);
    const half = t / 2;
    const d = o.sector.deg < 60 ? 46 : 36;
    fig.labels.push({ x: f1(c[0] + d * Math.cos(half)), y: f1(c[1] - d * Math.sin(half)), t: o.sector.t });
    if (o.radius) fig.labels.push({ x: f1(c[0] + R / 2), y: c[1] + 13, t: o.radius });
  } else if (o.diameter) {
    fig.paths.push(line([c[0] - R, c[1]], [c[0] + R, c[1]]));
    fig.labels.push({ x: c[0] + 26, y: c[1] - 13, t: o.diameter });
  } else if (o.radius) {
    fig.paths.push(line(c, [c[0] + R, c[1]]));
    fig.labels.push({ x: c[0] + R / 2, y: c[1] - 13, t: o.radius });
  }
  return fig;
}

/** A circle with an angle at its edge and the arc that angle opens onto. */
export function inscribed(arcDeg: number, inside: string, arc: string, alt: string): Figure {
  const [w, h, R] = [280, 212, 80];
  const c: P = [w / 2, h / 2];
  const on = (deg: number, k = R): P => [c[0] + k * Math.cos((deg * Math.PI) / 180), c[1] - k * Math.sin((deg * Math.PI) / 180)];
  const [v, a, b] = [on(168), on(-arcDeg / 2), on(arcDeg / 2)];
  const m = angle(v, a, b, inside, 26);
  const out = on(0, R + 12 + arc.length * 4);
  return {
    w, h,
    paths: [`M${c[0] - R} ${c[1]}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`, line(a, v, b)],
    thin: [m.arc],
    dots: [v, a, b],
    labels: [m.label!, { x: f1(out[0]), y: f1(out[1]), t: arc }],
    alt,
  };
}

export function solid(kind: "cylinder" | "cone" | "sphere" | "prism", l: { r?: string; h?: string; w?: string; d?: string }, alt: string): Figure {
  const [w, h] = [280, 200];
  const cx = w / 2;
  if (kind === "sphere") {
    const R = 76;
    return { w, h, paths: [`M${cx - R} 100a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`, `M${cx - R} 100a${R} 20 0 0 0 ${2 * R} 0`, line([cx, 100], [cx + R, 100])], dashed: [`M${cx - R} 100a${R} 20 0 0 1 ${2 * R} 0`], dots: [[cx, 100]], labels: [{ x: cx + R / 2, y: 86, t: l.r!, gap: true }], alt };
  }
  if (kind === "prism") {
    const [x, y, a, b, s] = [62, 74, 120, 84, 38];
    return {
      w, h,
      paths: [`M${x} ${y}h${a}v${b}h${-a}Z`, `M${x} ${y}l${s} ${-s * 0.8}h${a}l${-s} ${s * 0.8}`, `M${x + a + s} ${y - s * 0.8}v${b}l${-s} ${s * 0.8}`],
      labels: [{ x: x + a / 2, y: y + b + 15, t: l.w! }, { x: x + a + s + 14, y: y + b / 2 - 16, t: l.h! }, { x: x + a + s / 2 + 14, y: y + b - 6, t: l.d! }],
      alt,
    };
  }
  const [R, top, bot] = [62, 38, 160];
  if (kind === "cylinder")
    return {
      w, h,
      paths: [`M${cx - R} ${top}a${R} 16 0 1 0 ${2 * R} 0a${R} 16 0 1 0 ${-2 * R} 0`, `M${cx - R} ${top}V${bot}a${R} 16 0 0 0 ${2 * R} 0V${top}`, line([cx, top], [cx + R, top])],
      dashed: [`M${cx - R} ${bot}a${R} 16 0 0 1 ${2 * R} 0`],
      dots: [[cx, top]],
      labels: [{ x: cx + R / 2, y: top - 27, t: l.r! }, { x: cx + R + 17, y: (top + bot) / 2, t: l.h! }],
      alt,
    };
  return {
    w, h,
    paths: [`M${cx} 20L${cx - R} ${bot}a${R} 16 0 0 0 ${2 * R} 0Z`],
    dashed: [`M${cx - R} ${bot}a${R} 16 0 0 1 ${2 * R} 0`, line([cx, 20], [cx, bot]), line([cx, bot], [cx + R, bot])],
    thin: [`M${cx} ${bot - 9}h9v9`],
    labels: [{ x: cx + 34, y: bot - 14, t: l.r!, gap: true }, { x: cx - 14, y: 112, t: l.h! }],
    alt,
  };
}

/** Points along one straight line, with a label over each piece. */
export function segment(names: string[], pieces: string[], sizes: number[], whole: string | null, alt: string): Figure {
  const [w, h, x0, x1, y] = [340, 120, 30, 310, 62];
  const total = sizes.reduce((a, b) => a + b, 0);
  const xs = [x0];
  for (const s of sizes) xs.push(xs[xs.length - 1] + (s / total) * (x1 - x0));
  return {
    w, h,
    paths: [line([x0, y], [x1, y])],
    dots: xs.map((x) => [f1(x), y] as [number, number]),
    thin: whole ? [`M${x0} ${y + 24}v7H${x1}v-7`] : [],
    labels: [
      ...names.map((t, i) => ({ x: f1(xs[i]), y: y + 16, t })),
      ...pieces.map((t, i) => ({ x: f1((xs[i] + xs[i + 1]) / 2), y: y - 16, t })),
      ...(whole ? [{ x: (x0 + x1) / 2, y: y + 45, t: whole }] : []),
    ],
    alt,
  };
}

export function polygon(n: number, alt: string): Figure {
  const [w, h, R] = [220, 190, 76];
  const p = Array.from({ length: n }, (_, k) => {
    const t = Math.PI / 2 + (2 * Math.PI * k) / n + (n % 2 ? 0 : Math.PI / n);
    return [w / 2 + R * Math.cos(t), h / 2 - R * Math.sin(t)] as P;
  });
  return { w, h, paths: [`${line(...p)}Z`], fill: [`${line(...p)}Z`], labels: [], alt };
}
