// Graph cards, solved without the app's own graph code: equations are read with
// the harness evaluator, and every point is put into them by hand. A drawn
// card's grader is then compared with that, drawing by drawing.
import { close, evaluate, expectAnswer, onlyRight } from "./harness.ts";
const { answerIsRight } = await import("../../grading.ts");
const { diagnoseMistake } = await import("../../diagnose.ts");

const S = 6;
type Pt = [number, number];

function read(rel: string) {
  const m = rel.match(/^(.*?)\s*(=|<|>|≤|≥)\s*(.*)$/);
  if (!m) throw new Error(`cannot read ${rel}`);
  const g = (x: number, y: number) => evaluate(m[1], { x, y }) - evaluate(m[3], { x, y });
  const sign = m[2];
  const on = ([x, y]: Pt) => close(g(x, y), 0);
  const inside = ([x, y]: Pt) => {
    const v = g(x, y);
    if (close(v, 0)) return sign === "≤" || sign === "≥" || sign === "=";
    return sign === "=" ? false : sign === "<" || sign === "≤" ? v < 0 : v > 0;
  };
  // y at x, found by stepping: g is linear in y for every card here.
  const y = (x: number) => -g(x, 0) / (g(x, 1) - g(x, 0));
  return { sign, on, inside, y, flat: close(g(0, 1), g(0, 0)) };
}
const lattice: Pt[] = [];
for (let x = -S; x <= S; x++) for (let y = -S; y <= S; y++) lattice.push([x, y]);
const show = ([x, y]: Pt) => `(${x}, ${y})`;
const sameRegion = (a: string, b: string) => {
  const [p, q] = [read(a), read(b)];
  if ((p.sign === "=") !== (q.sign === "=")) return false;
  return lattice.every((s) => p.inside(s) === q.inside(s) && p.on(s) === q.on(s)) && [0.5, 2.5, -3.5].every((x) => close(p.y(x), q.y(x)));
};
/** The lowest or highest point, by looking along the curve in steps of a tenth. */
function turn(rel: string): Pt {
  const c = read(rel);
  const bend = c.y(1) + c.y(-1) - 2 * c.y(0);
  let best: Pt = [NaN, bend > 0 ? Infinity : -Infinity];
  for (let i = -100; i <= 100; i++) {
    const [x, y] = [i / 10, c.y(i / 10)];
    if (bend > 0 ? y < best[1] - 1e-9 : y > best[1] + 1e-9) best = [x, y];
  }
  return [Math.round(best[0] * 1e6) / 1e6, Math.round(best[1] * 1e6) / 1e6];
}

let drawings = 0;
export const drawnCount = () => drawings;

/** A pseudo-random walk over point pairs, the same on every run. */
function pairs(seedText: string, n: number): [Pt, Pt][] {
  let s = 7;
  for (const ch of seedText) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const next = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) % lattice.length;
  return Array.from({ length: n }, () => [lattice[next()], lattice[next()]] as [Pt, Pt]).filter(([a, b]) => a[0] !== b[0] || a[1] !== b[1]);
}

/** The grader and this checker have to agree on every drawing, right ones and wrong ones. */
function agree(p: any, options: { given: string; right: boolean }[]): string | null {
  let rights = 0;
  for (const o of options) {
    drawings++;
    if (o.right) rights++;
    if (answerIsRight(p, o.given) !== o.right) return `"${o.given}" should grade ${o.right ? "right" : "wrong"}`;
    if (!o.right) {
      const d = diagnoseMistake(p, { given: o.given });
      if (!d.note) return `"${o.given}" is wrong and nothing says why`;
      if (typeof d.step === "number" && d.step >= p.explanation.split("→").length) return `"${o.given}" points at a step that is not there`;
    }
  }
  return rights ? null : "no drawing on the grid can be right";
}

function lineCheck(p: any, rel: string): string | null {
  if (p.answerForm !== "graph-line") return "the answer form is not a line";
  if (p.answer !== rel) return `key ${p.answer}, the question says ${rel}`;
  const c = read(rel);
  const good = lattice.filter(c.on);
  if (good.length < 2) return "fewer than two whole points on the grid";
  const all = [...pairs(rel, 60), ...good.flatMap((a, i) => good.slice(i + 1).map((b) => [a, b] as [Pt, Pt])), ...good.slice(0, 4).flatMap((a) => pairs(rel + show(a), 8).map(([, b]) => [b, a] as [Pt, Pt]))];
  return agree(p, all.filter(([a, b]) => show(a) !== show(b)).map(([a, b]) => ({ given: `line through ${show(a)} and ${show(b)}`, right: c.on(a) && c.on(b) })));
}

function regionCheck(p: any, rel: string): string | null {
  if (p.answerForm !== "graph-inequality") return "the answer form is not an inequality";
  if (p.answer !== rel) return `key ${p.answer}, the question says ${rel}`;
  const c = read(rel);
  const good = lattice.filter(c.on);
  if (good.length < 2) return "fewer than two whole points on the grid";
  const above = c.inside([0, c.y(0) + 1]);
  const dashed = !c.inside([0, c.y(0)]);
  const lines = [...pairs(rel, 20), [good[0], good[good.length - 1]] as [Pt, Pt], [good[1], good[0]] as [Pt, Pt]];
  return agree(
    p,
    lines.flatMap(([a, b]) =>
      [true, false].flatMap((d) => [true, false].map((up) => ({ given: `${d ? "dashed" : "solid"} line through ${show(a)} and ${show(b)}, shaded ${up ? "above" : "below"}`, right: c.on(a) && c.on(b) && d === dashed && up === above })))
    )
  );
}

function parabolaCheck(p: any, rel: string): string | null {
  if (p.answerForm !== "graph-parabola") return "the answer form is not a parabola";
  if (p.answer !== rel) return `key ${p.answer}, the question says ${rel}`;
  const c = read(rel);
  const v = turn(rel);
  if (!lattice.some((s) => show(s) === show(v))) return `the vertex ${show(v)} is off the grid`;
  const good = lattice.filter((s) => c.on(s) && s[0] !== v[0]);
  if (!good.length) return "no second point on the grid";
  const all = [...pairs(rel, 60), ...good.map((b) => [v, b] as [Pt, Pt]), ...good.map((b) => [b, v] as [Pt, Pt]), ...pairs(rel + "v", 20).map(([, b]) => [v, b] as [Pt, Pt])];
  return agree(p, all.filter(([a, b]) => a[0] !== b[0]).map(([a, b]) => ({ given: `parabola with vertex ${show(a)} through ${show(b)}`, right: show(a) === show(v) && c.on(b) })));
}

function pointCheck(p: any, want: Pt): string | null {
  if (p.answerForm !== "graph-point") return "the answer form is not a plotted point";
  if (p.answer !== show(want)) return `key ${p.answer}, should be ${show(want)}`;
  if (!lattice.some((s) => show(s) === show(want))) return "the point is off the grid";
  return agree(p, lattice.map((s) => ({ given: show(s), right: show(s) === show(want) })));
}

export function graphCheck(p: any): string | null | "unread" {
  const q: string = p.prompt;
  const lines: string[] = (p.graph?.lines ?? []).map((l: any) => l.rel);
  const points: { x: number; y: number; label: string }[] = p.graph?.points ?? [];
  let m;
  // What the card shows has to be true before anything is asked about it.
  for (const l of p.graph?.lines ?? []) for (const s of l.marks ?? []) if (!read(l.rel).on(s)) return `the dot ${show(s)} is not on ${l.rel}`;
  const [x0, x1] = p.graph?.x ?? [-S, S];
  const [y0, y1] = p.graph?.y ?? [-S, S];
  for (const l of p.graph?.lines ?? []) for (const [x, y] of l.marks ?? []) if (x < x0 || x > x1 || y < y0 || y > y1) return "a dot is off the paper";
  for (const s of points) if (Math.abs(s.x) > S || Math.abs(s.y) > S) return "a point is off the paper";
  if (new Set(points.map((s) => `${s.x},${s.y}`)).size !== points.length) return "two labeled points in one place";
  const labeled = (name: string) => points.find((s) => s.label === name)!;

  if ((m = q.match(/^Graph the line (.*)\. Place two points it goes through\.$/)) || (m = q.match(/^Graph (.*)\. Find where it crosses each axis, and place those two points\.$/))) {
    if (q.includes("each axis")) {
      const c = read(m[1]);
      const cross = lattice.filter((s) => c.on(s) && (s[0] === 0 || s[1] === 0));
      if (cross.length !== 2) return "its two intercepts are not both on the grid";
    }
    return lineCheck(p, m[1]);
  }
  if ((m = q.match(/^The graph shows (.*)\. Graph (.*) on the same grid, and see where they meet\.$/))) {
    if (lines.length !== 1 || lines[0] !== m[1]) return "the line shown is not the one named";
    const [a, b] = [read(m[1]), read(m[2])];
    if (lattice.filter((s) => a.on(s) && b.on(s)).length !== 1) return "the lines do not meet on the grid";
    return lineCheck(p, m[2]);
  }
  if ((m = q.match(/^Graph (.*)\. Place the vertex first, then one more point on the curve\.$/))) return parabolaCheck(p, m[1]);
  if ((m = q.match(/^Graph (.*)\. Place two points on its line, choose solid or dashed, and shade the side with the solutions\.$/))) return regionCheck(p, m[1]);
  if ((m = q.match(/^The graph shows (.*)\. Graph (.*) on the same grid\. Where the two shadings overlap, both are true\.$/))) {
    if (lines.length !== 1 || lines[0] !== m[1]) return "the inequality shown is not the one named";
    return regionCheck(p, m[2]);
  }
  if ((m = q.match(/^Plot the point \((-?\d+), (-?\d+)\)\.$/))) return pointCheck(p, [Number(m[1]), Number(m[2])]);
  if ((m = q.match(/^Point A is reflected across the ([xy])-axis\. Plot where it lands\.$/))) {
    const a = labeled("A");
    return pointCheck(p, m[1] === "y" ? [-a.x, a.y] : [a.x, -a.y]);
  }
  if ((m = q.match(/^Move point A (\d+) units? (right|left) and (\d+) units? (up|down)\. Plot where it lands\.$/))) {
    const a = labeled("A");
    return pointCheck(p, [a.x + Number(m[1]) * (m[2] === "right" ? 1 : -1), a.y + Number(m[3]) * (m[4] === "up" ? 1 : -1)]);
  }
  if ((m = q.match(/^The graph shows (.*) and (.*)\. Plot the point that solves both equations\.$/))) {
    if (lines[0] !== m[1] || lines[1] !== m[2]) return "the lines shown are not the ones named";
    const both = lattice.filter((s) => read(m![1]).on(s) && read(m![2]).on(s));
    return both.length === 1 ? pointCheck(p, both[0]) : `${both.length} shared points`;
  }
  if (/^What is the slope of the line in the graph\?/.test(q)) {
    const c = read(lines[0]);
    if (p.graph.lines[0].marks.length !== 2) return "two dots are needed to count from";
    return expectAnswer(p, c.y(1) - c.y(0));
  }
  if (p.graph?.axes && /^The graph shows .* (By how many|How many|What percent|What is the fee|How tall)/.test(q)) {
    const c = read(lines[0]);
    for (const [x, y] of p.graph.lines[0].marks) if (y % 10 !== 0 || !Number.isInteger(x)) return "a dot that is not on a grid crossing";
    if (/By how many/.test(q)) {
      const d = c.y(1) - c.y(0);
      if (d > 0 !== / go up each /.test(q)) return "the question says the wrong direction";
      return expectAnswer(p, Math.abs(d));
    }
    return expectAnswer(p, c.y(0));
  }
  if (q === "Which equation matches the line in the graph?" || q === "Which equation matches the parabola in the graph?") return onlyRight(p, (c) => sameRegion(c, lines[0]));
  if (q === "Which inequality does the graph show?") return onlyRight(p, (c) => sameRegion(c, lines[0]));
  if ((m = q.match(/^What is the ([xy])-intercept of the line in the graph\? Type its [xy]-value\.$/))) {
    const c = read(lines[0]);
    const v = m[1] === "y" ? c.y(0) : -c.y(0) / (c.y(1) - c.y(0));
    return Number.isInteger(Math.round(v * 1e6) / 1e6) ? expectAnswer(p, v) : "the line crosses between grid lines";
  }
  if ((m = q.match(/^What are the coordinates of point ([A-D]) in the graph\?$/))) {
    const a = labeled(m[1]);
    return p.answerForm === "point" && p.answer === show([a.x, a.y]) ? null : `key ${p.answer}`;
  }
  if ((m = q.match(/^Which point in the graph is at \((-?\d+), (-?\d+)\)\?$/))) return onlyRight(p, (c) => labeled(c)?.x === Number(m![1]) && labeled(c)?.y === Number(m![2]));
  if (/^What is the vertex of the parabola in the graph\?/.test(q)) return p.answerForm === "point" && p.answer === show(turn(lines[0])) ? null : `key ${p.answer}, should be ${show(turn(lines[0]))}`;
  if (/^The axis of symmetry of the parabola in the graph/.test(q)) return expectAnswer(p, turn(lines[0])[0]);
  if (/^The graph shows the two lines of a system\. How many solutions/.test(q)) {
    const [a, b] = lines.map(read);
    const parallel = close(a.y(1) - a.y(0), b.y(1) - b.y(0));
    if (parallel && close(a.y(0), b.y(0))) return "the same line twice cannot be told from one line";
    if (!parallel && lattice.filter((s) => a.on(s) && b.on(s)).length !== 1) return "the lines meet off the paper";
    return onlyRight(p, (c) => c === (parallel ? "None" : "One"));
  }
  if (/^The graph shows a system of two inequalities\. Which point is a solution/.test(q)) {
    if (points.some((s) => lines.some((l) => read(l).on([s.x, s.y])))) return "a labeled point sits on a line";
    return onlyRight(p, (c) => lines.every((l) => read(l).inside([labeled(c).x, labeled(c).y])));
  }
  return "unread";
}
