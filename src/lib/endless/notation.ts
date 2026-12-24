/**
 * Endless practice writes all of its math once, as plain text, and everything
 * else is made from that: the TeX on the page, the words a screen reader
 * says, what Archie is told, and what the tests check with lib/mathexpr.
 *
 *   {3x}/4        a fraction; braces group and are never drawn
 *   (x + 1)       brackets that are drawn (dropped over and under a fraction bar)
 *   [[- 5]]       the part of the line that just changed, drawn in ink
 *   "or"          words inside math
 *   sqrt() cbrt() log_2() x^{-3} a_1 |x| × ÷ * π ° ± <= >= ≠ ≈
 */

const FUNCS = ["sqrt", "cbrt", "log", "sin", "cos", "tan", "ln", "det"];

const SYMBOL: Record<string, string> = {
  "×": "\\times ", "÷": "\\div ", "*": "\\cdot ", "·": "\\cdot ", "π": "\\pi ", "θ": "\\theta ", "°": "^{\\circ}",
  "±": "\\pm ", "≤": "\\le ", "≥": "\\ge ", "≠": "\\ne ", "≈": "\\approx ", "∞": "\\infty ", "∠": "\\angle ",
  "△": "\\triangle ", "≅": "\\cong ", "∼": "\\sim ", "→": "\\to ", "%": "\\%", ",": ",\\;", ";": ";\\;", "∘": "\\circ ", "−": "-",
};

interface Atom {
  tex: string;
  /** The same thing without its brackets, for a fraction, a root or an exponent. */
  inner?: string;
}

class Reader {
  i = 0;
  s: string;
  constructor(s: string) {
    this.s = s;
  }

  seq(stop: string | null): string {
    const out: Atom[] = [];
    while (this.i < this.s.length) {
      if (stop && this.s.startsWith(stop, this.i)) {
        this.i += stop.length;
        return out.map((a) => a.tex).join(" ");
      }
      const c = this.s[this.i];
      if (c === " ") {
        this.i += 1;
      } else if (c === "/") {
        this.i += 1;
        const den = this.atom();
        const num = out.pop() ?? { tex: "" };
        const tex = `\\frac{${num.inner ?? num.tex}}{${den.inner ?? den.tex}}`;
        out.push({ tex });
      } else if (c === "^" || c === "_") {
        this.i += 1;
        const to = this.atom(true);
        const base = out.pop() ?? { tex: "{}" };
        out.push({ tex: `${base.tex}${c}{${to.inner ?? to.tex}}` });
      } else {
        out.push(this.atom());
      }
    }
    return out.map((a) => a.tex).join(" ");
  }

  /** One thing: a number, a letter, a group, a function with its brackets, or a sign. */
  atom(single = false): Atom {
    while (this.s[this.i] === " ") this.i += 1;
    const rest = this.s.slice(this.i);
    if (rest.startsWith("[[")) {
      this.i += 2;
      const inner = this.seq("]]");
      // A leading sign keeps the space of a plus or minus between two terms.
      const spaced = /^(?:[-+]|\\cdot|\\times|\\div)/.test(inner) ? `{}${inner}` : inner;
      return { tex: `\\htmlClass{ep-ink}{${spaced}}` };
    }
    const c = rest[0] ?? "";
    if (c === "(" || c === "{") {
      this.i += 1;
      const inner = this.seq(c === "(" ? ")" : "}");
      if (c === "{") return { tex: `{${inner}}`, inner };
      const tall = /\\frac|\\sqrt/.test(inner);
      return { tex: tall ? `\\left(${inner}\\right)` : `(${inner})`, inner };
    }
    if (c === "|") {
      this.i += 1;
      const inner = this.seq("|");
      return { tex: `\\left|${inner}\\right|` };
    }
    if (c === '"') {
      const end = rest.indexOf('"', 1);
      const words = rest.slice(1, end);
      this.i += end + 1;
      return { tex: `\\text{ ${words} }` };
    }
    const num = /^\d+(?:\.\d+)?/.exec(rest);
    if (num) {
      this.i += num[0].length;
      return { tex: num[0] };
    }
    const word = FUNCS.find((f) => rest.startsWith(f));
    if (word) {
      this.i += word.length;
      if (word === "sqrt" || word === "cbrt") {
        const a = this.atom();
        return { tex: `\\sqrt${word === "cbrt" ? "[3]" : ""}{${a.inner ?? a.tex}}` };
      }
      let tex = `\\${word}`;
      if (this.s[this.i] === "_") {
        this.i += 1;
        const b = this.atom(true);
        tex += `_{${b.inner ?? b.tex}}`;
      }
      if (this.s[this.i] === "(") {
        const a = this.atom();
        // sin 30°, not sin(30°). A log keeps its brackets.
        tex += /^(?:sin|cos|tan)$/.test(word) && /^[\w\s^{}\\]{1,14}$/.test(a.inner!) ? ` ${a.inner}` : a.tex;
      }
      return { tex };
    }
    if (rest.startsWith("...")) {
      this.i += 3;
      return { tex: "\\ldots " };
    }
    if (rest.startsWith("<=") || rest.startsWith(">=")) {
      this.i += 2;
      return { tex: c === "<" ? "\\le " : "\\ge " };
    }
    this.i += 1;
    if (single && c === "-") return { tex: `-${this.atom(true).tex}` };
    return { tex: SYMBOL[c] ?? c };
  }
}

/** The TeX for a line of math. */
export function toTex(math: string): string {
  return new Reader(math).seq(null);
}

/** The line as lib/mathexpr reads it: braces are brackets, ink and quotes are gone. */
export function toEval(math: string): string {
  return math.replace(/\[\[|\]\]/g, "").replace(/\{/g, "(").replace(/\}/g, ")").replace(/"/g, " ").replace(/\s+/g, " ").trim();
}

/** The line as a person would type it, for screen readers and for Archie. */
export function toPlain(math: string): string {
  return toEval(math)
    .replace(/\(([\w.]+)\)\/\(([\w.]+)\)/g, "$1/$2")
    .replace(/\^\((\d+|[a-z])\)/g, "^$1")
    .replace(/(^|[^\w)])\((\d+\/\d+)\)/g, "$1($2)");
}

const REL = /<=|>=|[=<>≤≥≈≠]/g;

/**
 * A line cut at its one relation sign, so a page of working can line its
 * equals signs up. Null when there is none, more than one, or words.
 */
export function splitAtRelation(math: string): { left: string; rel: string; right: string } | null {
  if (math.includes('"')) return null;
  const hits = Array.from(math.matchAll(REL));
  if (hits.length !== 1) return null;
  const at = hits[0].index!;
  const left = math.slice(0, at).trim();
  const right = math.slice(at + hits[0][0].length).trim();
  // Ink that runs across the sign cannot be cut in two.
  if (!left || !right || (left.match(/\[\[/g)?.length ?? 0) !== (left.match(/\]\]/g)?.length ?? 0)) return null;
  return { left, rel: hits[0][0], right };
}

/** Roughly how wide a line draws, in characters: a fraction is as wide as its wider half. */
export function widthOf(math: string): number {
  const tex = toTex(math)
    .replace(/\\htmlClass\{ep-ink\}/g, "")
    .replace(/\\text\{([^}]*)\}/g, "$1");
  let s = tex;
  for (let k = 0; k < 4; k += 1) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_m, a: string, b: string) => (a.length > b.length ? a : b)).replace(/\{([^{}]*)\}/g, (m, a: string, at: number, all: string) => (all.slice(0, at).endsWith("\\frac") || /\\frac\{[^{}]*\}$/.test(all.slice(0, at)) ? m : a));
  }
  return s.replace(/\\[a-z]+/g, "o").replace(/[\s^_{}\\]/g, "").length;
}
