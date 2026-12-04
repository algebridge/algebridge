/**
 * The shape of a problem prompt, coarse enough that one story template covers
 * many problems, and exact enough that every filled story is still the same
 * problem.
 *
 * A prompt is cut into placeholders, each filled back from the problem itself:
 *
 *   {M1}, {M2}  a whole math span, copied verbatim: an equation, expression,
 *               point, geometry label or table ("4x - 6 = 30", "(1, 4)",
 *               "△ABC", "x → −∞"). Required in every template.
 *   {1}, {2}    a number in the prose ("$19", "5 seconds"), sign included.
 *               Required.
 *   {N1}        a person's name ("Rosa"). Optional: most stories are about
 *               "you".
 *   {V1}        a lone variable letter in the prose ("Solve for x:").
 *               Optional: the equation already names it.
 *
 * So "Solve for x: 4x - 6 = 30" and "Solve for y: -2y + 7 = -9" are the same
 * shape, "Solve for {V1}: {M1}", and signs, term order and variable letters no
 * longer split shapes. Plural and singular after a number are also merged in
 * the key ("{1} hour(s)"): the template writes its own nouns.
 *
 * Every number in the prompt lives in exactly one placeholder, and every math
 * span the story checks require (mathSpans) sits inside one {M}, so a filled
 * template carries the same numbers and math as its problem by construction.
 */

import { mathSpans } from "@/lib/personalize";

export interface Signature {
  /** The prompt with its math, numbers, names and variables as placeholders. */
  signature: string;
  /** Every placeholder's value, by name ("1", "M1", "N1", "V1"). */
  slots: Record<string, string>;
  /** The slot values in placeholder order: two problems with the same list are the same problem. */
  values: string[];
  /** This prompt's own wording with the same placeholders, before plural and article merging: fills back to the prompt exactly. */
  pattern: string;
}

/** Names the generators use for people. */
const NAMES = new Set([
  "Maya", "Jordan", "Kai", "Ava", "Leo", "Zoe", "Sam", "Nia", "Eli", "Rosa", "Omar", "Lena", "Ben", "Ana",
]);

/**
 * Scenery the generators swap freely: the object, place or chore a problem
 * is dressed in, never what the math is about. Each becomes an optional
 * {S} slot; the story brings its own scene, in the same role.
 */
const SCENE_WORDS = [
  // shapes of things
  "road sign", "sail", "garden bed", "roof gable", "pennant", "roof end", "coaster", "gazebo floor", "school logo", "logo", "hex nut",
  "honeycomb cell", "yield sign", "stop sign", "patio", "folding gate panel", "slanted shelf frame", "diamond floor tile", "diamond-shaped sign",
  "phone screen", "photo print", "photo", "sticker", "drawing", "poster", "floor plan", "park map", "banner", "storage box", "flower pot",
  "paper cup", "water tank", "fish tank", "shipping box", "soup can", "candle", "grain silo", "funnel", "chocolate bar box", "wedge of cheese",
  "wooden doorstop", "round cake pan", "oil drum", "wheelchair ramp", "skateboard ramp", "climbing rope", "roll of ribbon", "roll of fabric",
  // tall things and their shadows
  "mailbox", "fence post", "water tower", "radio tower", "flagpole",
  // places
  "library", "post office", "gas station", "bus stop", "auditorium", "lecture hall", "concert hall", "stadium section", "theater",
  "café", "lemonade stand", "model rocket", "club page", "hiking trail", "zip line", "ski run", "bike path",
  // chores, trips and stretches of time
  "paint a room", "rake the yard", "wash the windows", "clean the garage", "tile a floor", "mow a lawn", "band tour", "camping trip",
  "school break", "science fair project", "summer camp", "volunteer program", "drama rehearsal period", "long flight", "road trip", "movie marathon",
  // things bought and drawn
  "pair of shoes", "skateboard", "video game", "concert ticket", "T-shirt", "cap", "notebook", "pen", "pizza", "salad", "slice of pizza",
  "soda", "movie ticket", "popcorn", "juice", "sandwich", "marble", "tile", "chip", "card", "beetle", "made-up germ", "bakery", "cafe",
  // colors of marbles, tiles and spinner sections
  "red", "blue", "green", "yellow", "purple", "white", "orange", "black",
];
const SCENE = new RegExp(
  `\\b(?:${[...SCENE_WORDS].sort((a, b) => b.length - a.length).map((w) => w.replace(/[-]/g, "\\-")).join("|")})(?:s|es)?\\b(?![-\\u2032'])`,
  "gi"
);

/** Length units, which a measurement problem works the same in. Kept as words in conversions. */
const LENGTH_UNIT = /\b(?:feet|foot|ft|inch(?:es)?|yards?|meters?|centimeters?|millimeters?|kilometers?|miles?|cm|mm|km)\b/g;

/** All-caps words that are words or units, not geometry labels. */
const NOT_LABELS = new Set([
  "AND", "OR", "NOT", "GB", "MB", "KB", "TB", "IQR", "SSS", "SAS", "ASA", "AAS", "HL", "AA", "SSA", "USA", "OK", "TV", "DJ", "NBA", "NFL", "MPH", "CEO",
]);

const FUNCTIONS = /sin|cos|tan|log|ln|sqrt/g;
const MATH_CHARS = /^[0-9A-Za-zθπ²³⁴⁵⁶⁷⁸⁹⁰¹ⁿ₀₁₂₃₄₅₆₇₈₉√∛∜|()[\]^.+\-−×÷*/=<>≤≥≠,{};…→∞°′'△∠≅~∥⊥%]+$/;
const OPERATOR_OR_DIGIT = /[0-9₀₁₂₃₄₅₆₇₈₉()=<>≤≥≠+×÷*/^²³⁴⁵⁶⁷⁸⁹√∛∜→∞△∠≅∥⊥]|[\-−](?=[\dA-Za-z(])/;
const NUMBER_ONLY = /^[-−]?\d{1,3}(?:,\d{3})*(?:\.\d+)?[°%]?$|^[-−]?\d+(?:\.\d+)?[°%]?$/;

type Kind = "M" | "V" | "N" | "S" | "U";
interface Cut {
  start: number;
  end: number;
  kind: Kind;
}

function isLabel(core: string, before: string): boolean {
  const m = core.match(/^[△∠]?((?:[A-Z][′']?){1,5})$/);
  if (!m) return false;
  const letters = m[1].replace(/[′']/g, "");
  if (NOT_LABELS.has(letters)) return false;
  const sentenceStart = /(^|[.?!:]\s*)$/.test(before);
  if (letters === "A" && sentenceStart && !core.startsWith("△") && !core.startsWith("∠")) return false;
  if (letters === "I" && !/Quadrant\s*$/.test(before)) return false;
  // "Quadrant II" is a label; any other Roman numeral word is too short to matter.
  return true;
}

function isMathToken(core: string): boolean {
  if (!core || !MATH_CHARS.test(core)) return false;
  // Brackets alone do not make math: "(a slide)" is prose, "P(x)" and "(2," are not.
  if (!OPERATOR_OR_DIGIT.test(core.replace(/[()]/g, "")) && !(/[()]/.test(core) && /[A-Z]/.test(core))) return false;
  // Lowercase runs longer than one letter must be function names ("sin", "log").
  const words = core.replace(FUNCTIONS, "").match(/[a-z]{2,}/g);
  if (words) return false;
  // Capital runs are labels ("P(x)", "AB=", "m∠ABC"); a word like "Plan" is not.
  if (/[A-Z][a-z]/.test(core.replace(FUNCTIONS, ""))) return false;
  return true;
}

function balanced(s: string): boolean {
  let depth = 0;
  for (const c of s) {
    if (c === "(" || c === "[") depth += 1;
    else if (c === ")" || c === "]") depth -= 1;
  }
  return depth === 0;
}

/** Trims a run back to the part that is math: half brackets, leading "=", trailing punctuation. */
function trimRun(prompt: string, start: number, end: number): [number, number] {
  let s = start;
  let e = end;
  const text = () => prompt.slice(s, e);
  for (let guard = 0; guard < 20; guard += 1) {
    const t = text();
    const count = (c: string) => t.split(c).length - 1;
    if (/[.,;:?!]$/.test(t)) e -= 1;
    else if (t.startsWith("(") && count("(") > count(")")) s += 1;
    else if (t.endsWith(")") && count(")") > count("(")) e -= 1;
    else if (/^[=<>≤≥≠]/.test(t) && !/[A-Za-zθ△∠∞]/.test(t)) s += 1;
    else if (/^\s/.test(t)) s += 1;
    else if (/\s$/.test(t)) e -= 1;
    else break;
    if (s >= e) break;
  }
  return [s, e];
}

function singular(word: string): string {
  const lower = word.toLowerCase();
  const irregular: Record<string, string> = { feet: "foot", children: "child", people: "person", men: "man", women: "woman", teeth: "tooth", mice: "mouse" };
  if (irregular[lower]) return irregular[lower];
  if (lower.length <= 4 && lower.endsWith("s")) return word.slice(0, -1);
  if (/[^aeiou]ies$/.test(lower)) return word.slice(0, -3) + "y";
  if (/(ch|sh|x|ss|z)es$/.test(lower)) return word.slice(0, -2);
  if (/[^s]s$/.test(lower) && lower.length > 3) return word.slice(0, -1);
  return word;
}

/** A number in the prose: sign, thousands commas and decimals kept; or a number word before "times". */
const PROSE_NUMBER =
  /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?=\s+times\b)|(?:(?<![\w)\]])[-−])?(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?/gi;

/** Words after a number that are not nouns, so they keep their form. */
const KEEP_AFTER_NUMBER = new Set(["and", "or", "of", "per", "more", "less", "times", "to", "the", "a", "an", "is", "are", "was", "were", "by", "in", "on", "at", "for", "from", "with", "plus", "minus", "than", "as", "square", "cubic"]);

export function signatureOf(prompt: string): Signature {
  const cuts: Cut[] = [];

  // Tables are copied whole.
  for (const m of prompt.matchAll(/\[\[[^\[\]]+\]\]/g)) cuts.push({ start: m.index!, end: m.index! + m[0].length, kind: "M" });
  const inCut = (i: number) => cuts.some((c) => i >= c.start && i < c.end);

  // Runs of math tokens.
  const tokens = [...prompt.matchAll(/\S+/g)].filter((m) => !inCut(m.index!));
  let run: { start: number; end: number; parts: string[] } | null = null;
  const flush = () => {
    if (!run) return;
    const [s, e] = trimRun(prompt, run.start, run.end);
    run = null;
    if (s >= e) return;
    const text = prompt.slice(s, e);
    if (NUMBER_ONLY.test(text)) return;
    if (!/[0-9A-Za-zθ∞]/.test(text)) return;
    const kind: Kind = /^[b-hj-z]$/.test(text) ? "V" : "M";
    cuts.push({ start: s, end: e, kind });
  };
  for (const m of tokens) {
    const raw = m[0];
    const start = m.index!;
    const core = raw.replace(/[.,;:?!]+$/, "");
    const before = prompt.slice(0, start);
    const lone = /^[b-hj-z]$/.test(core);
    const math = lone || isMathToken(core) || isLabel(core.replace(/^\(/, "").replace(/\)$/, ""), before);
    if (!math) {
      flush();
      continue;
    }
    if (!run) run = { start, end: start + raw.length, parts: [] };
    run.end = start + raw.length;
    run.parts.push(core);
    const trailing = raw.slice(core.length);
    const soFar = prompt.slice(run.start, run.end);
    if (/[:?!;.]/.test(trailing) || (trailing.includes(",") && balanced(soFar))) flush();
  }
  flush();

  // Every span the story checks require must sit inside one placeholder.
  let from = 0;
  for (const span of mathSpans(prompt)) {
    const at = prompt.indexOf(span, from);
    if (at < 0) continue;
    from = at + span.length;
    cuts.push({ start: at, end: at + span.length, kind: "M" });
  }

  // Merge overlaps; a merge is always math.
  cuts.sort((a, b) => a.start - b.start || b.end - a.end);
  const merged: Cut[] = [];
  for (const c of cuts) {
    const last = merged[merged.length - 1];
    if (last && c.start < last.end) {
      last.end = Math.max(last.end, c.end);
      last.kind = "M";
    } else merged.push({ ...c });
  }

  // Names, scenery and length units, outside math.
  const free = (s: number, e: number) => !merged.some((c) => s < c.end && e > c.start);
  for (const m of prompt.matchAll(/\b[A-Z][a-z]+\b/g)) {
    if (!NAMES.has(m[0])) continue;
    const s = m.index!;
    if (free(s, s + m[0].length)) merged.push({ start: s, end: s + m[0].length, kind: "N" });
  }
  for (const m of prompt.matchAll(SCENE)) {
    const s = m.index!;
    if (free(s, s + m[0].length)) merged.push({ start: s, end: s + m[0].length, kind: "S" });
  }
  // A conversion is about its units, so they stay words there.
  if (!/\bconvert/i.test(prompt) && !/=\s*[\d,.]+\s*[a-z]/i.test(prompt.replace(/\[\[[^\]]*\]\]/g, ""))) {
    for (const m of prompt.matchAll(LENGTH_UNIT)) {
      const s = m.index!;
      if (free(s, s + m[0].length)) merged.push({ start: s, end: s + m[0].length, kind: "U" });
    }
  }
  merged.sort((a, b) => a.start - b.start);

  const slots: Record<string, string> = {};
  const values: string[] = [];
  const byValue = new Map<string, string>();
  const next: Record<string, number> = { M: 0, N: 0, V: 0, S: 0, U: 0, num: 0 };
  const slotFor = (kind: Kind, value: string): string => {
    const k = `${kind}:${value}`;
    const have = byValue.get(k);
    if (have) return have;
    next[kind] += 1;
    const name = `${kind}${next[kind]}`;
    byValue.set(k, name);
    slots[name] = value;
    values.push(value);
    return name;
  };
  // "Seven times a number" is a number in words; it changes like any other.
  const literal = (text: string): string =>
    text.replace(PROSE_NUMBER, (n) => {
      next.num += 1;
      const name = String(next.num);
      slots[name] = n;
      values.push(n);
      return `{${name}}`;
    });

  let out = "";
  let at = 0;
  for (const c of merged) {
    out += literal(prompt.slice(at, c.start));
    out += `{${slotFor(c.kind, prompt.slice(c.start, c.end))}}`;
    at = c.end;
  }
  out += literal(prompt.slice(at));

  // "{1} hour" and "{2} hours" are one shape.
  const signature = out.replace(/(\{\d+\}\s+)([A-Za-z]+)\b(?!\s+[a-z]+s\b)/g, (whole, lead: string, word: string) =>
    KEEP_AFTER_NUMBER.has(word.toLowerCase()) || word.length < 3 ? whole : `${lead}${singular(word)}(s)`
  );
  // "a {S1}" and "an {S1}" are one shape; the story picks its own article.
  return { signature: signature.replace(/\b([Aa])n?(\s+\{S\d+\})/g, "$1$2"), slots, values, pattern: out };
}

/** Placeholder names in a text: "1", "M1", "N2", "V1", "S1", "U1". */
export const PLACEHOLDER = /\{([MNVSU]?\d+)\}/g;

/** Placeholders a template may leave out: names, scenery and lone variable letters. */
export function optionalPlaceholder(name: string): boolean {
  return /^[NVS]/.test(name);
}
