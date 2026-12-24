/**
 * How Archie's words are laid out: a few bold words, short labels, lists, and
 * an equation on a line of its own, so a student can find the important part
 * of a reply before reading all of it.
 *
 * A reply travels as text with a little markup, the kind every model already
 * writes:
 *
 *   **words**      the words that matter most
 *   **A label**    alone on a line: a small heading over what follows
 *   - item         a bulleted line
 *   1. item        a numbered step
 *   3x = 12        an equation alone on a line, set large ($3x = 12$ in TeX)
 *
 * Every rule about what a reply may say (the answer filter, the crisis
 * signal, the arithmetic check) has to read plainRich(text), never the marked
 * text: "x = **7**" says 7 as surely as "x = 7" does.
 *
 * Pure text in, data out. The drawing is components/RichText.tsx.
 */

export interface Inline {
  text: string;
  bold: boolean;
}

export interface ListItem {
  /** The number in front, for a numbered step. */
  n: string | null;
  text: string;
}

export type Block =
  | { kind: "label"; text: string }
  | { kind: "para"; lines: string[] }
  | { kind: "list"; items: ListItem[] }
  | { kind: "math"; text: string };

const BOLD = /\*\*(?=\S)((?:(?!\*\*)[^\n])*?\S)\*\*/g;

/** A line of text cut into bold and plain stretches. A star with no partner is dropped, not shown. */
export function inlines(text: string): Inline[] {
  const out: Inline[] = [];
  const add = (t: string, bold: boolean) => {
    const clean = t.replace(/\*\*/g, "");
    if (clean) out.push({ text: clean, bold });
  };
  let cursor = 0;
  for (const m of text.matchAll(BOLD)) {
    add(text.slice(cursor, m.index), false);
    add(m[1], true);
    cursor = m.index + m[0].length;
  }
  add(text.slice(cursor), false);
  return out;
}

/** The same words with no markup, for a screen reader, a filter, or anywhere that only shows text. */
export const plainRich = (text: string): string => text.replace(BOLD, "$1").replace(/\*\*/g, "");

const LIST_ITEM = /^\s*(?:(\d{1,2})[.)]|-)\s+(.*)$/;

/** Is this whole line an equation? Letters may only be variables, sqrt, or the "or" between two answers. */
export function isMathLine(line: string): boolean {
  const t = plainRich(line).trim();
  if (/^\$[^$]+\$[.,]?$/.test(t)) return true;
  if (t.length > 44 || !/[=<>≤≥≠]/.test(t) || !/[\dA-Za-z]/.test(t) || /[?!:;"]/.test(t)) return false;
  // Letters side by side are a word, apart from the products formulas are full of: mx, 4ac, lw.
  return !/[A-Za-z]{2,}/.test(t.replace(/sqrt|\b(?:or|and)\b/g, " ").replace(/(?<![A-Za-z])(?:mx|ab|ac|bc|xy|lw|bh|pi)(?![A-Za-z])/g, " "));
}

/** A line that is only bold words and short enough to be a heading rather than a sentence. */
function labelOf(line: string): string | null {
  const m = /^\*\*((?:(?!\*\*).)+)\*\*:?$/.exec(line.trim());
  if (!m) return null;
  const words = m[1].trim();
  return /[.!]$/.test(words) || words.split(/\s+/).length > 8 ? null : words.replace(/:$/, "");
}

/** A reply as the blocks it is drawn in. */
export function parseRich(text: string): Block[] {
  const out: Block[] = [];
  // The paragraph or list the next line may still belong to.
  let para: string[] | null = null;
  let list: ListItem[] | null = null;
  const push = (b: Block) => {
    out.push(b);
    para = b.kind === "para" ? b.lines : null;
    list = b.kind === "list" ? b.items : null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      // A blank line ends a paragraph. A list may have air between its items.
      para = null;
      continue;
    }
    const item = LIST_ITEM.exec(line);
    if (item) {
      const entry = { n: item[1] ?? null, text: item[2] };
      if (list) (list as ListItem[]).push(entry);
      else push({ kind: "list", items: [entry] });
      continue;
    }
    if (isMathLine(line)) {
      push({ kind: "math", text: plainRich(line).replace(/[.,]$/, "") });
      continue;
    }
    const label = labelOf(line);
    if (label) {
      push({ kind: "label", text: label });
      continue;
    }
    if (para) (para as string[]).push(line);
    else push({ kind: "para", lines: [line] });
  }
  // A label with nothing under it was only an emphatic line.
  const last = out.at(-1);
  if (last?.kind === "label") out[out.length - 1] = { kind: "para", lines: [`**${last.text}**`] };
  return out;
}

/**
 * A paragraph too long to take in at a glance, cut into short ones at its
 * sentence ends. Asked for short paragraphs a model mostly writes them; this
 * is for the times it does not. Only for a model's words: a fixed reply, the
 * crisis one above all, is shown exactly as it was written.
 */
export const airOut = (text: string): string => text.split("\n").map(airLine).join("\n");

function airLine(line: string): string {
  if (LIST_ITEM.test(line) || wordCount(line) <= 38) return line;
  const out: string[] = [];
  for (const sentence of line.split(/(?<=[.!?]["'’”)]*(?:\*\*)?)\s+(?=\S)/)) {
    const last = out.at(-1);
    // Bold that runs over a sentence end stays in one piece.
    const open = last !== undefined && last.split("**").length % 2 === 0;
    if (last !== undefined && (open || wordCount(last) + wordCount(sentence) <= 26)) out[out.length - 1] = `${last} ${sentence}`;
    else out.push(sentence);
  }
  return out.join("\n\n");
}

/**
 * "x**2" is a power written the programmer's way, not the start of bold
 * words. Bold never opens right after a letter or a number, so a pair of
 * stars that does is a caret.
 */
function starsToCarets(line: string): string {
  let bold = false;
  return line.replace(/\*\*/g, (stars, at: number) => {
    if (!bold && /[\dA-Za-z)]/.test(line[at - 1] ?? "") && /[\d(a-z-]/.test(line[at + 2] ?? "")) return "^";
    bold = !bold;
    return stars;
  });
}

/**
 * A model's reply in the markup above and nothing else: its headings become
 * labels, its bullets one kind of bullet, and everything we do not draw
 * (single stars, backticks, rules, underscores) goes.
 */
export function tidyRich(text: string): string {
  return text
    .replace(/\r/g, "")
    // Thin and unbreakable spaces and hyphens, which models like and our fonts set too tight.
    .replace(/[\u00a0\u2009\u202f]/g, " ")
    .replace(/\u2011/g, "-")
    .replace(/__(?=\S)([^_\n]+?)__/g, "**$1**")
    .replace(/`+/g, "")
    .split("\n")
    .map((line) => {
      let l = line.trimEnd();
      if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(l)) return "";
      l = starsToCarets(l.replace(/^\s*>\s+(?=[A-Za-z*])/, ""));
      const head = /^\s*#{1,6}\s+(.*?)\s*#*$/.exec(l);
      if (head) return `\n**${plainRich(head[1])}**`;
      l = l.replace(/^\s*[*•]\s+/, "- ");
      // "**1.** Subtract" and "**1. Subtract** 6" are both step 1.
      l = l.replace(/^\s*\*\*(\d{1,2}[.)])\*\*\s*/, "$1 ").replace(/^\s*\*\*(\d{1,2}[.)])\s+/, "$1 **");
      // Italics are not drawn: *word* and _word_ are just the word.
      return l.replace(/(^|[\s(])([*_])(?=[^\s*_])([^*_\n]+?)\2(?=[\s).,!?;:]|$)/g, "$1$3");
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * TeX a model wrote for a panel that draws plain math: "\\(y = mx + b\\)" is
 * y = mx + b, and "\\[ ... \\]" gets a line of its own. Only text that holds a
 * backslash is touched, so a price like $7 never is. Subscripts are set
 * either way: x_1 is x₁.
 */
export function plainMath(text: string): string {
  const subs = (t: string) => t.replace(/(?<![A-Za-z])([A-Za-z])_(\d)(?!\d)/g, (_m, v: string, d: string) => v + "₀₁₂₃₄₅₆₇₈₉"[Number(d)]);
  if (!text.includes("\\")) return subs(text);
  let s = text
    .replace(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$/g, (_m, a?: string, b?: string) => `\n\n${(a ?? b ?? "").trim()}\n\n`)
    .replace(/\\\(\s*([\s\S]*?)\s*\\\)/g, "$1")
    .replace(/\$([^$\n]*\\[^$\n]*)\$/g, "$1")
    .replace(/\\(?:text|mathbf|mathrm|boldsymbol|textbf|boxed)\{([^{}]*)\}/g, "$1");
  const part = (t: string) => (/^[\w.]+$/.test(t.trim()) ? t.trim() : `(${t.trim()})`);
  for (let k = 0; k < 3; k += 1)
    s = s
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_m, a: string, b: string) => `${part(a)}/${part(b)}`)
      .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
      .replace(/\^\{([^{}]*)\}/g, (_m, e: string) => `^${part(e)}`)
      .replace(/_\{([^{}]*)\}/g, "$1");
  const SIGNS: Record<string, string> = { times: "×", cdot: "·", div: "÷", pm: "±", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", pi: "π", approx: "≈", to: "→", rightarrow: "→", Delta: "Δ" };
  return subs(s)
    // A name with no sign here is at least shown without its backslash.
    .replace(/\\([A-Za-z]+)/g, (_m, w: string) => SIGNS[w] ?? (/^(?:left|right|quad|qquad|displaystyle)$/.test(w) ? "" : w))
    .replace(/\\[,;:! ]/g, " ")
    .replace(/\n{3,}/g, "\n\n");
}

const wordCount = (t: string): number => t.split(/\s+/).filter(Boolean).length;

/**
 * A long reply kept to a sidebar's worth without cutting through its layout:
 * whole blocks while they fit, then its closing question if it has one.
 * `cut` shortens a reply that is one long block. A label is never left
 * hanging, and neither is a line that ends by promising what comes next.
 */
export function trimRich(text: string, cut: (t: string) => string, max = 130, keep = 110): string {
  if (wordCount(text) <= max) return text;
  const blocks = text.split(/\n\s*\n/).filter((b) => b.trim());
  if (blocks.length < 2) return cut(text);
  const kept: string[] = [];
  let count = 0;
  for (const b of blocks) {
    if (kept.length && count + wordCount(b) > keep) break;
    kept.push(b);
    count += wordCount(b);
  }
  if (kept.length === blocks.length) return text;
  while (kept.length > 1 && (labelOf(kept.at(-1)!) || /[:,]\**$/.test(kept.at(-1)!.trim()))) kept.pop();
  if (kept.length === 1) kept[0] = cut(kept[0]);
  const last = blocks.at(-1)!;
  if (/\?\**$/.test(last.trim()) && wordCount(last) <= 30) kept.push(last);
  return kept.join("\n\n");
}
