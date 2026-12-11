import { mathSpans } from "@/lib/personalize";
import { parseTableBody, tablesIn } from "@/lib/prompt-table";

/**
 * Translating a problem without letting the translation touch the math.
 *
 * A wrong word in a translated problem is a small thing; a wrong number is a
 * different problem, graded against the old answer. So before anything goes
 * to a model, every piece of math, every number and every variable is cut
 * out and replaced by a marker ⟦0⟧, ⟦1⟧, ... The model only ever sees words
 * and markers. Its reply is accepted only if every marker comes back exactly
 * once and no digit appears outside one; then the original math is put back,
 * character for character. Anything else is thrown away and the student
 * keeps the English.
 */

export interface Locked {
  /** The text with its math swapped for markers. */
  text: string;
  /** The original pieces, by marker number. */
  pieces: string[];
  /** Markers that must stay in this order: a table's frame around its labels. */
  ordered: number[][];
}

const TABLE = /\[\[[^\[\]]+\]\]/g;
// A number with what clings to it: "$4.50", "-3", "12%", "3/4", "1,200", "9x", "2:30", "x^2".
const NUMBERISH = /[$€£]?[−-]?\d[\d.,/:]*(?:[a-z](?![a-z])(?:\^[−-]?\d+)?)?%?(?:\^[−-]?\d+)?/g;
// A lone variable or function in prose: "solve for x", "the value of y", "f(x)".
const VARIABLE = /(?<![A-Za-z])(?:[fgh]\([^()\s]{1,8}\)|[xyn](?:\^[−-]?\d+)?)(?![A-Za-z(])/g;
const MARKER = /⟦(\d+)⟧/g;

export function lockMath(source: string): Locked {
  const pieces: string[] = [];
  const mark = (piece: string) => {
    pieces.push(piece);
    return `⟦${pieces.length - 1}⟧`;
  };
  const ordered: number[][] = [];
  // A table keeps its frame and values locked, in order, and only its row
  // labels ("Hours of video") go to the model as words.
  let text = source.replace(TABLE, (whole) => {
    const rows = parseTableBody(whole.slice(2, -2));
    if (!rows) return mark(whole);
    const group: number[] = [];
    const frame = (piece: string) => {
      group.push(pieces.length);
      return mark(piece);
    };
    let out = frame("[[") + rows[0].label;
    rows.forEach((r, i) => {
      out += frame(`: ${r.cells.join(", ")}${i < rows.length - 1 ? " | " : "]]"}`);
      if (i < rows.length - 1) out += rows[i + 1].label;
    });
    ordered.push(group);
    return out;
  });
  // Longest first, so "9x = 72" is cut whole before "72" could be.
  const spans = [...new Set(mathSpans(text))].filter((s) => !s.includes("⟦")).sort((a, b) => b.length - a.length);
  // Each occurrence gets its own marker, so "each marker once" stays checkable.
  for (const span of spans) text = text.split(span).reduce((acc, part) => acc + mark(span) + part);
  // "$4.50." keeps its full stop in the sentence, not in the number.
  text = replaceOutsideMarkers(text, NUMBERISH, (m) => {
    const tail = m.match(/[.,:/]+$/)?.[0] ?? "";
    return mark(m.slice(0, m.length - tail.length)) + tail;
  });
  text = replaceOutsideMarkers(text, VARIABLE, mark);
  return { text, pieces, ordered };
}

/** Runs a replace on the parts of `text` between markers, leaving markers whole. */
function replaceOutsideMarkers(text: string, re: RegExp, fn: (m: string) => string): string {
  return text
    .split(/(⟦\d+⟧)/)
    .map((part) => (/^⟦\d+⟧$/.test(part) ? part : part.replace(re, fn)))
    .join("");
}

/**
 * The translation with the math put back, or null when it cannot be trusted:
 * a marker missing, doubled or invented, a digit the model wrote itself, or a
 * worked solution whose steps (split by →) no longer line up.
 */
export function unlockMath(translated: string, locked: Locked, source: string): string | null {
  if (typeof translated !== "string" || !translated.trim()) return null;
  const seen = new Map<number, number>();
  for (const m of translated.matchAll(MARKER)) {
    const n = Number(m[1]);
    if (n >= locked.pieces.length) return null;
    seen.set(n, (seen.get(n) ?? 0) + 1);
  }
  if (seen.size !== locked.pieces.length) return null;
  for (const count of seen.values()) if (count !== 1) return null;
  // Any script's digits: Arabic-Indic and Devanagari count as much as 0-9.
  if (/\p{Nd}/u.test(translated.replace(MARKER, ""))) return null;
  if (count(translated, "→") !== count(source, "→")) return null;
  if (count(translated, "\n") !== count(source, "\n")) return null;
  for (const group of locked.ordered) {
    const at = group.map((n) => translated.indexOf(`⟦${n}⟧`));
    if (at.some((p, i) => i > 0 && p <= at[i - 1])) return null;
  }
  const back = translated.replace(MARKER, (_, n: string) => locked.pieces[Number(n)]);
  // A label that picked up a ":" or "|" would break its table: every value must read back the same.
  const shape = (t: string) => JSON.stringify(tablesIn(t).map((rows) => rows.map((r) => r.cells)));
  if (shape(back) !== shape(source)) return null;
  return back;
}

function count(s: string, ch: string): number {
  return s.split(ch).length - 1;
}

export const LANGUAGE_NAMES: Record<string, string> = {
  es: "Spanish (as spoken in the United States, for a middle or high school student)",
  uk: "Ukrainian",
  ru: "Russian",
  zh: "Simplified Chinese (Mandarin, as used in mainland China)",
  vi: "Vietnamese",
  ar: "Modern Standard Arabic",
  ht: "Haitian Creole (Kreyòl ayisyen)",
  pt: "Brazilian Portuguese",
  fr: "French",
  hi: "Hindi (Devanagari script)",
};

export function translateSystem(lang: string): string {
  return `You translate math practice problems for students aged 11 to 16 from English into ${LANGUAGE_NAMES[lang] ?? lang}.

Each item is one piece of text: a problem, a hint, or a worked solution. Math has been replaced by markers like ⟦0⟧, ⟦1⟧.

Rules:
- Copy every marker exactly, once each. Never translate, change, drop, repeat or add a marker. You may move a marker where the grammar of the target language needs it.
- Never write a digit. Every number is already inside a marker.
- Keep every "→" and every line break exactly where the steps are separated, same count as the English.
- Use the standard school math vocabulary of the target language (slope, equation, inequality, function, coefficient, and so on).
- Keep names of people, teams, games, brands and places as they are.
- Plain, friendly, short sentences, the way a good teacher writes for a student.
- Speak to the student informally, as one person: "tú" in Spanish, "você" in Portuguese, "tu" in French, "तुम" in Hindi, "ти" in Ukrainian, "ты" in Russian; plain friendly forms in other languages.
- Keep the digits-free rule even where the language has its own numerals: never write Arabic-Indic, Devanagari or Chinese numerals.

Reply with JSON only: {"items":["...", "..."]}, one translated string per input item, in the same order.`;
}
