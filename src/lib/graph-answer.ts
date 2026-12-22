/**
 * Graph problems: what a student draws on the grid, and what a graph on a
 * card shows.
 *
 * The key of a graph problem is the equation itself ("y = 2x + 1"), and a
 * drawing is kept as a sentence a teacher can read in a report ("line through
 * (0, 1) and (2, 5)"). Grading asks whether the drawn points make the equation
 * true, so any two right points are right, and "2x + 3y = 6" is graded by the
 * same rule as "y = 2x + 1".
 *
 * Pure: nothing here touches the page.
 */

import type { ProblemGraph } from "@/types";
import { evalSafe, holds, parseRelation, type Relation } from "@/lib/mathexpr";

export type GraphForm = "graph-point" | "graph-line" | "graph-parabola" | "graph-inequality";

/** The practice grid runs this far each way from 0, one unit a square. */
export const GRAPH_SPAN = 6;

export function isGraphForm(form: string | undefined): form is GraphForm {
  return !!form && form.startsWith("graph-");
}

/** Whether a problem needs a graph on screen: one to read, or a grid to draw on. */
export function isGraphCard(p: { answerForm?: string; graph?: unknown }): boolean {
  return isGraphForm(p.answerForm) || !!p.graph;
}

// ---- A drawing, as text ------------------------------------------------------

export interface Drawing {
  points: [number, number][];
  edge: "solid" | "dashed" | null;
  side: "above" | "below" | null;
}

export function readDrawing(text: string): Drawing {
  const t = String(text ?? "").replace(/[−–]/g, "-");
  const points = [...t.matchAll(/\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/g)].map((m) => [Number(m[1]), Number(m[2])] as [number, number]);
  return {
    points,
    edge: /\bdashed\b/.test(t) ? "dashed" : /\bsolid\b/.test(t) ? "solid" : null,
    side: /\bshaded above\b/.test(t) ? "above" : /\bshaded below\b/.test(t) ? "below" : null,
  };
}

const pt = ([x, y]: [number, number]) => `(${x}, ${y})`;

/** The drawing as a sentence. Empty when nothing has been drawn. */
export function writeDrawing(form: GraphForm, d: Drawing): string {
  const [a, b] = d.points;
  if (form === "graph-point") return a ? pt(a) : "";
  if (form === "graph-parabola") return a ? `parabola with vertex ${pt(a)}${b ? ` through ${pt(b)}` : ""}` : "";
  const through = a ? ` through ${pt(a)}${b ? ` and ${pt(b)}` : ""}` : "";
  if (form === "graph-line") return a ? `line${through}` : "";
  if (!a && !d.edge && !d.side) return "";
  return `${d.edge ? `${d.edge} ` : ""}line${through}${d.side ? `, shaded ${d.side}` : ""}`;
}

/** The form a drawn answer was in, from its text alone: a saved report keeps the words, not the card. */
export function formOfDrawing(text: string): GraphForm | null {
  const t = String(text ?? "").trim();
  if (/^parabola with vertex \(/.test(t)) return "graph-parabola";
  if (/^(solid|dashed) line through \(/.test(t)) return "graph-inequality";
  if (/^line through \(/.test(t)) return "graph-line";
  return null;
}

/** A given answer inside a sentence: "You put a line through (0, 1) and (2, 5)". Anything typed is left as it is. */
export function saidAs(given: string): string {
  return formOfDrawing(given) ? `a ${given}` : given;
}

/** How many points this form asks for. */
export const pointsNeeded = (form: GraphForm) => (form === "graph-point" ? 1 : 2);

/** What is still missing before a drawing can be checked, or null when it is ready. */
export function drawingNeeds(form: GraphForm, text: string): string | null {
  const d = readDrawing(text);
  const [a, b] = d.points;
  if (form === "graph-point") return a ? null : "Place your point on the grid first.";
  if (form === "graph-parabola") {
    if (!a) return "Place the vertex first.";
    if (!b) return "Now place one more point on the curve.";
    return a[0] === b[0] ? "The second point sits straight above or below the vertex. Pick one to its left or right." : null;
  }
  if (!a) return "Place two points the line goes through.";
  if (!b) return "Place one more point the line goes through.";
  if (form === "graph-line") return null;
  if (!d.edge) return "Choose a solid or a dashed line.";
  return d.side ? null : "Choose which side to shade.";
}

// ---- An equation, as something to draw ---------------------------------------

export interface GraphCurve {
  rel: Relation;
  /** y at x, or NaN for a vertical line. */
  y: (x: number) => number;
  /** Where a vertical line stands. */
  vertical: number | null;
  /** Dashed when the line itself is left out (< and >). */
  dashed: boolean;
  shade: "above" | "below" | null;
}

/** "y = 2x + 1", "2x + 3y = 6", "x = -3", "y < x − 2" or "y = (x − 2)² − 3", ready to draw. Null when it does not read. */
export function curveOf(text: string): GraphCurve | null {
  const rel = parseRelation(text);
  if (!rel) return null;
  const g = (x: number, y: number) => evalSafe(rel.lhs, { x, y }) - evalSafe(rel.rhs, { x, y });
  // Linear in y, so two values of y give the one that makes both sides equal.
  const perY = (x: number) => g(x, 1) - g(x, 0);
  const flat = Math.abs(perY(0)) < 1e-9;
  const vertical = flat ? -g(0, 0) / (g(1, 0) - g(0, 0)) : null;
  if (flat && !Number.isFinite(vertical as number)) return null;
  const y = (x: number) => (flat ? NaN : -g(x, 0) / perY(x));
  const strict = rel.op === "<" || rel.op === ">";
  const above = !flat && rel.op !== "=" ? relationAt(rel, 0, y(0) + 1) : false;
  return { rel, y, vertical, dashed: strict, shade: flat || rel.op === "=" ? null : above ? "above" : "below" };
}

function relationAt(rel: Relation, x: number, y: number): boolean {
  return holds(rel.op, evalSafe(rel.lhs, { x, y }), evalSafe(rel.rhs, { x, y })) === true;
}

/** Whether a point is on the line or curve itself, whatever the sign between its sides. */
export function onCurve(c: GraphCurve, [x, y]: [number, number]): boolean {
  return Math.abs(evalSafe(c.rel.lhs, { x, y }) - evalSafe(c.rel.rhs, { x, y })) < 1e-6;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** A parabola's vertex, found from three of its points, or null for a straight line. */
export function vertexOf(c: GraphCurve): { h: number; k: number; a: number } | null {
  if (c.vertical !== null) return null;
  const [y0, y1, y2] = [c.y(0), c.y(1), c.y(2)];
  const a = (y2 - 2 * y1 + y0) / 2;
  if (Math.abs(a) < 1e-9) return null;
  const b = y1 - y0 - a;
  const h = -b / (2 * a);
  return { h: Math.round(h * 1e6) / 1e6, k: Math.round(c.y(h) * 1e6) / 1e6, a };
}

/** The whole-number points of a line or curve that fit on the grid, left to right. */
export function gridPoints(c: GraphCurve, span = GRAPH_SPAN): [number, number][] {
  const out: [number, number][] = [];
  if (c.vertical !== null) {
    if (Number.isInteger(c.vertical) && Math.abs(c.vertical) <= span) for (let y = -span; y <= span; y += 1) out.push([c.vertical, y]);
    return out;
  }
  for (let x = -span; x <= span; x += 1) {
    const y = Math.round(c.y(x) * 1e6) / 1e6;
    if (Number.isInteger(y) && Math.abs(y) <= span) out.push([x, y === 0 ? 0 : y]);
  }
  return out;
}

// ---- Grading -----------------------------------------------------------------

/** A finished drawing against the key's equation. "unreadable" when something is still missing, so no try is spent. */
export function gradeDrawing(form: GraphForm, key: string, given: string): "right" | "wrong" | "unreadable" {
  if (drawingNeeds(form, given)) return "unreadable";
  const d = readDrawing(given);
  const c = curveOf(key);
  if (!c) return "wrong";
  const [a, b] = d.points;
  if (near(a[0], b[0]) && near(a[1], b[1])) return "unreadable";
  if (!onCurve(c, a) || !onCurve(c, b)) return "wrong";
  if (form === "graph-parabola") {
    const v = vertexOf(c);
    return v && near(v.h, a[0]) && near(v.k, a[1]) ? "right" : "wrong";
  }
  if (form === "graph-inequality") return d.side === c.shade && (d.edge === "dashed") === c.dashed ? "right" : "wrong";
  return "right";
}

// ---- What a wrong drawing shows ----------------------------------------------

export interface DrawingSlip {
  /** What went wrong, in words that carry no numbers, so a class's slips group together. */
  note: string;
  fix?: string;
  /** The step of the worked answer it breaks: 0 is finding the start, 1 is the next point. */
  step?: number;
}

const slopeOf = ([a, b]: [number, number][]) => (b[1] - a[1]) / (b[0] - a[0]);

/** How a line through these two points misses the key, or null when it is the key's line. */
function lineSlip(c: GraphCurve, key: string, points: [number, number][]): DrawingSlip | null {
  const [a, b] = points;
  const [onA, onB] = [onCurve(c, a), onCurve(c, b)];
  if (onA && onB) return null;
  const upright = near(a[0], b[0]);
  if (c.vertical !== null) {
    return { note: "This equation is a vertical line.", fix: "It says what x is and never mentions y, so x is that number at every height." };
  }
  const [m, k] = [c.y(1) - c.y(0), c.y(0)];
  if (near(m, 0)) {
    return { note: "This equation is a horizontal line.", fix: "It says what y is and never mentions x, so y is that number all the way across." };
  }
  if (upright) return { note: "Your two points make a vertical line.", fix: "Move one of them left or right. The equation gives a different y for each x." };
  const [gm, gk] = [slopeOf(points), a[1] - slopeOf(points) * a[0]];
  const slopeForm = /^\s*y\s*[=<>≤≥]/.test(key);
  const at = (s: number) => (slopeForm ? { step: s } : {});
  if (near(gk, k)) {
    if (near(gm, -m)) {
      return { note: "Your start on the y-axis is right. The line tilts the wrong way.", fix: m > 0 ? "This slope is positive, so the line climbs from left to right." : "This slope is negative, so the line falls from left to right.", ...at(1) };
    }
    if (near(gm, 1 / m) || near(gm, -1 / m)) {
      return { note: "Your start on the y-axis is right. Rise and run are swapped.", fix: "Slope is rise over run: the top number goes up or down, the bottom number goes right.", ...at(1) };
    }
    return { note: "Your line crosses the y-axis in the right place. Its slope is off.", fix: "From that crossing, count the slope: right by the bottom number, then up or down by the top one.", ...at(1) };
  }
  if (slopeForm && near(gm, k) && near(gk, m)) {
    return { note: "The slope and the y-intercept traded places.", fix: "The number multiplying x is the slope. The number on its own is where the line crosses the y-axis.", ...at(0) };
  }
  if (near(gm, m)) {
    return {
      note: "Your line has the right slope. It crosses the y-axis in the wrong place.",
      fix: near(gk, -k) ? "Check the sign of the number on its own: that is where the line crosses the y-axis." : slopeForm ? "Start at the number on its own: that is where the line crosses the y-axis." : "Put x = 0 into the equation to find where it crosses the y-axis.",
      ...at(0),
    };
  }
  if (onA || onB) {
    const off = onA ? b : a;
    return { note: "One of your points is on the line. The other is not.", fix: `Check (${off[0]}, ${off[1]}): put x = ${off[0]} into the equation and see which y comes out.` };
  }
  return { note: "Neither point is on the line.", fix: `Test one: put x = ${a[0]} into the equation. The y that comes out is how high the line is there.` };
}

function parabolaSlip(c: GraphCurve, points: [number, number][]): DrawingSlip | null {
  const v = vertexOf(c);
  const [a, b] = points;
  if (!v) return null;
  if (near(a[0], v.h) && near(a[1], v.k)) {
    if (onCurve(c, b)) return null;
    if ((b[1] - a[1]) * v.a < 0) {
      return { note: "The vertex is right. The curve opens the wrong way.", fix: v.a > 0 ? "The number in front of the square is positive, so it opens up." : "The number in front of the square is negative, so it opens down.", step: 1 };
    }
    return { note: "The vertex is right. The second point is not on the curve.", fix: `Put x = ${b[0]} into the equation: the y that comes out is where the curve is.`, step: 1 };
  }
  if (near(a[0], -v.h) && near(a[1], v.k) && !near(v.h, 0)) {
    return { note: "The vertex is on the wrong side of the y-axis.", fix: "Watch the sign: (x − 2)² is centered at 2, and (x + 2)² at -2.", step: 0 };
  }
  if (near(a[0], v.k) && near(a[1], v.h)) return { note: "The vertex's two numbers are in the wrong order.", fix: "The first is how far left or right, the second is how far up or down.", step: 0 };
  if (near(a[0], v.h)) return { note: "The vertex is on the right vertical line, at the wrong height.", fix: `Put x = ${a[0]} into the equation to find its height.`, step: 0 };
  if (onCurve(c, a)) return { note: "Your first point is on the curve, and it is not the vertex.", fix: "The vertex is the turning point: the lowest or highest spot.", step: 0 };
  return { note: "The vertex is off.", fix: "Find the turning point first. The rest of the curve is measured from it.", step: 0 };
}

/** What a wrong drawing shows about the slip behind it. */
export function drawingSlip(form: GraphForm, key: string, given: string): DrawingSlip | null {
  const c = curveOf(key);
  const d = readDrawing(given);
  if (!c || d.points.length < 2 || drawingNeeds(form, given)) return null;
  if (form === "graph-parabola") return parabolaSlip(c, d.points);
  const line = lineSlip(c, key, d.points);
  if (line || form !== "graph-inequality") return line;
  if (d.side !== c.shade) {
    return { note: "The line is right. The shading is on the wrong side.", fix: "Test (0, 0), or any point off the line: shade the side where the inequality comes out true." };
  }
  return { note: "The line and the shading are right. The line's style is off.", fix: "Solid means points on the line count, as with ≤ and ≥. Dashed leaves them out, as with < and >." };
}

/** What a wrong plotted point shows. */
export function pointSlip(key: [number, number], given: string): DrawingSlip | null {
  const [p] = readDrawing(given).points;
  if (!p) return null;
  const [x, y] = key;
  if (near(p[0], x) && near(p[1], y)) return null;
  if (!near(x, y) && near(p[0], y) && near(p[1], x)) return { note: "The two numbers are swapped on the grid.", fix: "The first number goes left or right. The second goes up or down." };
  if (near(p[0], x)) return { note: "Left and right is correct. Up and down is off.", fix: "Count the second number from the x-axis: up when it is positive, down when it is negative." };
  if (near(p[1], y)) return { note: "Up and down is correct. Left and right is off.", fix: "Count the first number from the y-axis: right when it is positive, left when it is negative." };
  if (near(p[0], -x) && near(p[1], -y)) return { note: "Both directions are reversed.", fix: "Positive goes right and up. Negative goes left and down." };
  return { note: "That point is in the wrong spot.", fix: "Start where the axes cross. Go left or right first, then up or down." };
}

// ---- A graph on a card, in words ---------------------------------------------

/**
 * What a card's graph shows, by its points and never by its equation: this is
 * read to a screen reader, told to Archie, and kept in a teacher's report, and
 * the equation is often the answer.
 */
export function describeGraph(g: ProblemGraph): string {
  const parts: string[] = [];
  for (const line of g.lines ?? []) {
    const c = curveOf(line.rel);
    if (!c) continue;
    const marked = (line.marks ?? []).slice(0, 2) as [number, number][];
    const v = vertexOf(c);
    if (v) {
      const beside = marked.find(([x]) => !near(x, v.h)) ?? gridPoints(c).find(([x]) => !near(x, v.h));
      parts.push(`a ${writeDrawing("graph-parabola", { points: [[v.h, v.k], ...(beside ? [beside] : [])], edge: null, side: null })}`);
      continue;
    }
    const spots = marked.length === 2 ? marked : gridPoints(c);
    const two = spots.length >= 2 ? ([spots[0], spots[spots.length - 1]] as [number, number][]) : [];
    const shaded = c.shade !== null;
    parts.push(`a ${writeDrawing(shaded ? "graph-inequality" : "graph-line", { points: two, edge: shaded ? (c.dashed ? "dashed" : "solid") : null, side: c.shade })}`);
  }
  const points = (g.points ?? []).map((p) => (p.label ? `${p.label} at (${p.x}, ${p.y})` : `(${p.x}, ${p.y})`));
  if (points.length) parts.push(`${points.length === 1 ? "point" : "points"} ${points.join(", ")}`);
  const axes = g.axes ? `, with ${g.axes[0]} across and ${g.axes[1]} up` : "";
  return `${parts.join("; ")}${axes}`;
}

/** A card's question with its graph in words, for anywhere the graph itself cannot go. */
export function cardText(p: { prompt: string; graph?: ProblemGraph }): string {
  return p.graph ? `${p.prompt} [Graph: ${describeGraph(p.graph)}]` : p.prompt;
}
