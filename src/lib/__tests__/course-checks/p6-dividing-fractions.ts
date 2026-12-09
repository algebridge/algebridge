import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/* Independent solvers for Dividing Fractions. Each reads the numbers from
   the prompt text (a whole number, a fraction "3/4" or a mixed number
   "2 1/2") and works the answer out in decimals, by what the words say. */

const TOK = "(\\d+ \\d+/\\d+|\\d+/\\d+|\\d+)";
const norm = (t: string) => t.replace(/[−–]/g, "-");

function tv(s: string): number {
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^(\d+) (\d+)\/(\d+)$/))) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  if ((m = s.match(/^(\d+)\/(\d+)$/))) return Number(m[1]) / Number(m[2]);
  return Number(s);
}

interface Tk {
  v: number;
  at: number;
}

/** Every number in the text, in order, with where it starts. */
function toks(t: string): Tk[] {
  return [...t.matchAll(new RegExp(TOK, "g"))].map((m) => ({ v: tv(m[0]), at: m.index ?? 0 }));
}

const near = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

/** A two-number story: the total, and either the size of one group or the number of shares. */
function splitStory(t: string): { total: number; unit: number; share: boolean } | null {
  const all = toks(t);
  if (all.length !== 2) return null;
  const share = /equal/.test(t);
  const marker = share ? /(?:among|on|into|across) $/ : /(?:uses|holds|takes|needs|puts|each) $/;
  const hit = all.filter((k) => marker.test(t.slice(Math.max(0, k.at - 12), k.at)));
  if (hit.length !== 1) return null;
  const other = all.find((k) => k !== hit[0])!;
  return { total: other.v, unit: hit[0].v, share };
}

const OP = "(÷|×|-|\\+)";
function apply(a: number, op: string, b: number): number {
  return op === "÷" ? a / b : op === "×" ? a * b : op === "-" ? a - b : a + b;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  return {
    "p6-division-meanings": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(new RegExp(`^Which story matches ${TOK} ÷ ${TOK}\\?$`)))) {
        const want = tv(m[1]) / tv(m[2]);
        return onlyRight(p, (c) => {
          const k = toks(c);
          if (k.length !== 2) return false;
          let v: number;
          if (/fit in|can be filled from/.test(c)) v = k[1].v / k[0].v;
          else if (/split equally|is cut into/.test(c)) v = k[0].v / k[1].v;
          else if (/each hold|are each|each carry/.test(c)) v = k[0].v * k[1].v;
          else if (/left/.test(c)) v = k[0].v - k[1].v;
          else return false;
          return near(v, want);
        });
      }
      if (/Which expression matches the story\?$/.test(t)) {
        const s = splitStory(t.replace(/ Which expression matches the story\?$/, ""));
        if (!s) return "unread";
        return onlyRight(p, (c) => {
          const e = norm(c).match(new RegExp(`^${TOK} ${OP} ${TOK}$`));
          return !!e && e[2] === "÷" && near(tv(e[1]), s.total) && near(tv(e[3]), s.unit);
        });
      }
      if ((m = t.match(/^(.*) Without dividing: how many .+ will there be\?$/))) {
        const k = toks(m[1]);
        if (k.length !== 2) return "unread";
        const [W, f] = [k[0].v, k[1].v];
        const ratio = W / f;
        return onlyRight(p, (c) => {
          const e = c.match(/^(More than|Fewer than|Exactly) (\d+)$/);
          if (!e || Number(e[2]) !== W) return false;
          if (near(ratio, W)) return e[1] === "Exactly";
          return e[1] === (ratio > W ? "More than" : "Fewer than");
        });
      }
      if ((m = t.match(new RegExp(`\\? × ${TOK} = ${TOK}\\. What number does the \\? stand for\\?$`)))) {
        return expectAnswer(p, tv(m[2]) / tv(m[1]));
      }
      if ((m = t.match(new RegExp(`^.+ says ${TOK} ÷ ${TOK} = ${TOK}\\. Which multiplication sentence checks the work\\?$`)))) {
        const [a, b, q] = [tv(m[1]), tv(m[2]), tv(m[3])];
        if (!near(a / b, q)) return "the division in the card is not true";
        return onlyRight(p, (c) => {
          const e = norm(c).match(new RegExp(`^${TOK} ${OP} ${TOK} = ${TOK}$`));
          return !!e && near(apply(tv(e[1]), e[2], tv(e[3])), tv(e[4]));
        });
      }
      const s = splitStory(t.replace(/ Write it as a fraction\.$/, ""));
      if (s && p.type === "numeric") return expectAnswer(p, s.total / s.unit);
      return "unread";
    },

    "p6-dividing-fractions": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      if ((m = t.match(new RegExp(`^Work out ${TOK} ÷ ${TOK}\\.`)))) return expectAnswer(p, tv(m[1]) / tv(m[2]));
      if ((m = t.match(new RegExp(`^The reciprocal of a number is what you multiply it by to get 1\\. What is the reciprocal of ${TOK}\\?`)))) return expectAnswer(p, 1 / tv(m[1]));
      if ((m = t.match(new RegExp(`needs to work out ${TOK} ÷ ${TOK}\\. Which multiplication gives the same answer\\?$`)))) {
        const want = tv(m[1]) / tv(m[2]);
        return onlyRight(p, (c) => {
          const e = c.match(new RegExp(`^${TOK} × ${TOK}$`));
          return !!e && near(tv(e[1]) * tv(e[2]), want);
        });
      }
      if ((m = t.match(new RegExp(`worked out ${TOK} ÷ ${TOK} and got ${TOK}\\. What did .+ do\\?$`)))) {
        const [A, B, got] = [tv(m[1]), tv(m[2]), tv(m[3])];
        return onlyRight(p, (c) => {
          if (c.startsWith("Nothing")) return near(got, A / B);
          if (c.startsWith("Multiplied")) return near(got, A * B);
          if (c.startsWith("Flipped the first")) return near(got, B / A);
          if (c.startsWith("Flipped both")) return near(got, 1 / (A * B));
          return false;
        });
      }
      const s = splitStory(t.replace(/ Count part of a [\w ]+ too\./, "").replace(/ Write it as a fraction or a mixed number in lowest terms\.$/, ""));
      if (s && p.type === "numeric") return expectAnswer(p, s.total / s.unit);
      return "unread";
    },

    "p6-fraction-measurement": (p) => {
      const t = norm(p.prompt);
      const k = toks(t);
      if (/How many (cubes|blocks) fit with no gaps\?/.test(t)) {
        if (k.length !== 4) return "unread";
        return expectAnswer(p, (k[0].v * k[1].v * k[2].v) / k[3].v ** 3);
      }
      if (/How many \w+ wide is (it|the rug)\?/.test(t)) {
        if (k.length !== 2) return "unread";
        return expectAnswer(p, k[0].v / k[1].v);
      }
      if (/How many \w+ tall is it\?/.test(t)) {
        if (k.length !== 3) return "unread";
        return expectAnswer(p, k[0].v / (k[1].v * k[2].v));
      }
      if (/What is its volume in cubic \w+\?/.test(t)) {
        if (k.length !== 3) return "unread";
        return expectAnswer(p, k[0].v * k[1].v * k[2].v);
      }
      if (/Which expression gives its (length|height)\?$/.test(t)) {
        if (k.length !== 2) return "unread";
        return onlyRight(p, (c) => {
          const e = norm(c).match(new RegExp(`^${TOK} ${OP} ${TOK}$`));
          return !!e && e[2] === "÷" && near(tv(e[1]), k[0].v) && near(tv(e[3]), k[1].v);
        });
      }
      if (/Which expression gives its volume in cubic feet\?$/.test(t)) {
        if (k.length !== 3) return "unread";
        const want = k[0].v * k[1].v * k[2].v;
        return onlyRight(p, (c) => {
          // Sums of products, each number read as a decimal.
          const total = c.split(" + ").reduce((s, part) => s + part.split(" × ").reduce((q, x) => q * tv(x), 1), 0);
          return near(total, want);
        });
      }
      if (k.length === 2 && p.type === "numeric") return expectAnswer(p, k[0].v / k[1].v);
      return "unread";
    },
  };
}
