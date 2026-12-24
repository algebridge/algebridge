import { close, constValue } from "@/lib/mathexpr";
import { isMathLine, plainRich } from "@/lib/rich-text";

/**
 * Arithmetic a model got wrong, caught before a student sees it.
 */

/** Simple TeX as something lib/mathexpr can work out, or null when it is more than numbers. */
function numeric(tex: string): string | null {
  let s = tex.replace(/\\(?:left|right|,|;|!|quad)/g, "").replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)").replace(/\\(?:times|cdot)/g, "*").replace(/\\div/g, "/").replace(/\^\{([^{}]*)\}/g, "^($1)");
  s = s.replace(/[{}]/g, "").trim();
  return s && /^[\d\s+\-*/^().]+$/.test(s.replace(/sqrt/g, "")) ? s : null;
}

/**
 * The first arithmetic in a reply that is false, like $6 \times 7 = 48$, or
 * null. Only plain numbers are judged: 3x = 12 is a statement about x.
 */
export function falseMath(reply: string): string | null {
  for (const [, tex] of reply.matchAll(/\$([^$]+)\$/g)) {
    const sides = tex.split("=");
    if (sides.length < 2) continue;
    const values = sides.map((s) => {
      const n = numeric(s);
      return n === null ? null : constValue(n);
    });
    for (let i = 1; i < values.length; i += 1) {
      const [a, b] = [values[i - 1], values[i]];
      if (a !== null && b !== null && !close(a, b, 1e-6)) return tex;
    }
  }
  return null;
}

/** Said on purpose: 0 = 5 is how "no solution" looks. */
const MEANT_FALSE = /\b(?:never|no solutions?|not true|not equal|isn['’]?t true|aren['’]?t equal|false|impossible|wrong|mistake)\b/i;

/**
 * The same for the sidebar, where math is plain text: the first equation on a
 * line of its own whose numbers do not match, like "8 - 3 = 12 - 3". A
 * rounded decimal passes, and so does a bare "0 = 5" or a reply about why
 * something is false.
 */
export function falseLine(reply: string): string | null {
  const text = plainRich(reply);
  if (MEANT_FALSE.test(text)) return null;
  for (const line of text.split("\n").filter(isMathLine)) {
    for (const eq of line.split(/→|=>|,|;/)) {
      const sides = eq.trim().replace(/\.$/, "").replace(/−/g, "-").replace(/(?<=[\d)])\s*[x×·]\s*(?=[\d(-])/g, " * ").replace(/÷/g, "/").replace(/√/g, "sqrt").split("=");
      if (sides.length < 2 || !sides.some((s) => /[\d)]\s*[-+*/^]/.test(s))) continue;
      const values = sides.map((s) => (/^[\d\s+\-*/^().]+$/.test(s.replace(/sqrt/g, "")) && s.trim() ? constValue(s) : null));
      for (let i = 1; i < values.length; i += 1) {
        const [a, b] = [values[i - 1], values[i]];
        if (a !== null && b !== null && Math.abs(a - b) > 0.006 * Math.max(1, Math.abs(a))) return eq.trim();
      }
    }
  }
  return null;
}
