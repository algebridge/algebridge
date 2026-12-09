import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Rational Numbers (IM Grade 6 Unit 7). Each one
   reads the numbers from the prompt text and works the answer out its own
   way: by counting along a number line, by brute force search, or by
   testing every choice. */

const norm = (t: string) => t.replace(/[−–]/g, "-");

type P = { x: number; y: number };

/** Every "(x, y)" written in the text. */
function pointsIn(text: string): P[] {
  return [...norm(text).matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
}

/** The numbers in a "a, b, c" list. */
const listNums = (s: string) => norm(s).split(",").map((v) => Number(v.trim()));

/** Greatest common factor by trying every number from the top down. */
function gcfBrute(a: number, b: number): number {
  for (let f = Math.min(a, b); f >= 1; f--) if (a % f === 0 && b % f === 0) return f;
  return 1;
}

/** Least common multiple by walking the multiples of the larger number. */
function lcmBrute(a: number, b: number): number {
  const big = Math.max(a, b);
  const small = Math.min(a, b);
  for (let m = big; m <= a * b; m += big) if (m % small === 0) return m;
  return a * b;
}

type Op = ">" | "≥" | "<" | "≤";
const PHRASE = /(no more than|at most|no taller than|no older than|at least|more than|taller than|older than|above|fewer than|less than|shorter than|younger than)\s+\$?(\d+)/;
const PHRASE_OP: Record<string, Op> = {
  "no more than": "≤", "at most": "≤", "no taller than": "≤", "no older than": "≤",
  "at least": "≥",
  "more than": ">", "taller than": ">", "older than": ">", "above": ">",
  "fewer than": "<", "less than": "<", "shorter than": "<", "younger than": "<",
};
function readRule(text: string): { op: Op; n: number } | null {
  const m = text.match(PHRASE);
  return m ? { op: PHRASE_OP[m[1]], n: Number(m[2]) } : null;
}
const holds = (op: Op, n: number, x: number) => (op === ">" ? x > n : op === "≥" ? x >= n : op === "<" ? x < n : x <= n);

const quadWords = (x: number, y: number) => `${x > 0 ? "right" : "left"} and ${y > 0 ? "up" : "down"}`;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  return {
    /* ── Negative numbers and absolute value ───────────────────────────── */
    "p6-negatives-absolute-value": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;

      // A number from a situation.
      if (/Write the (temperature|diver's elevation|kite's height|change in yards) as a number|Write his balance as a number|Write her balance as a number/.test(t)) {
        const n = Number(t.match(/(\d+)/)![1]);
        const negative = /below|owes|lost/.test(t.split(". Write")[0]);
        const positive = /above|has \$|gained/.test(t.split(". Write")[0]);
        if (negative === positive) return "could not tell the sign from the words";
        return expectAnswer(p, negative ? -n : n);
      }

      // Opposites.
      if ((m = t.match(/^Kai deposits \$(\d+) /))) return expectAnswer(p, -Number(m[1]));
      if ((m = t.match(/^A balloon rises (\d+) feet/))) return expectAnswer(p, -Number(m[1]));
      if ((m = t.match(/^A diver sinks (\d+) feet/))) return expectAnswer(p, Number(m[1]));
      if ((m = t.match(/^The temperature drops (\d+) degrees overnight/))) return expectAnswer(p, Number(m[1]));
      if ((m = t.match(/What is the opposite of (-?\d+)\?$/))) return expectAnswer(p, -Number(m[1]));

      // Absolute value as a distance.
      if ((m = t.match(/^The temperature is (-?\d+) °F\. How many degrees is that from 0 °F\?$/))) return expectAnswer(p, Math.abs(Number(m[1])));
      if ((m = t.match(/elevation is (-?\d+) feet, where 0 feet is sea level\. How many feet is that from sea level\?$/))) return expectAnswer(p, Math.abs(Number(m[1])));
      if ((m = t.match(/account balance is (-?)\$(\d+)\. How many dollars is that from a balance of \$0\?$/))) return expectAnswer(p, Number(m[2]));
      if ((m = t.match(/^What is the absolute value of (-?\d+)\?/))) return expectAnswer(p, Math.abs(Number(m[1])));
      if ((m = t.match(/^On a number line, a point is at (-?\d+)\. How many units is the point from 0\?$/))) return expectAnswer(p, Math.abs(Number(m[1])));

      // How far a quantity rose or fell.
      if ((m = t.match(/^The temperature was (-?\d+) °F at dawn and (-?\d+) °F at noon\. How many degrees did it (rise|fall)\?$/))) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        if ((m[3] === "rise") !== b > a) return "the words rise or fall do not match the numbers";
        return expectAnswer(p, Math.abs(b - a));
      }
      if ((m = t.match(/elevation of (-?\d+) feet to an elevation of (-?\d+) feet\. How many feet did the diver go (up|down)\?$/))) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        if ((m[3] === "up") !== b > a) return "the words up or down do not match the numbers";
        return expectAnswer(p, Math.abs(b - a));
      }

      // Start somewhere and move.
      if ((m = t.match(/^The temperature at dawn is (-?\d+) °F\. By noon it goes (up|down) (\d+) degrees\./))) {
        return expectAnswer(p, Number(m[1]) + (m[2] === "up" ? 1 : -1) * Number(m[3]));
      }
      if ((m = t.match(/at an elevation of (-?\d+) feet\. She goes (up|down) (\d+) feet\./))) {
        return expectAnswer(p, Number(m[1]) + (m[2] === "up" ? 1 : -1) * Number(m[3]));
      }

      // Cards built on a table of four values.
      const tab = tablesIn(t)[0];
      if (tab && tab.length === 2 && tab[0].cells.length === 4) {
        const names = tab[0].cells;
        const vals = tab[1].cells.map(Number);
        if (vals.some((v) => !Number.isFinite(v))) return "a table value is not a number";
        const q = t.slice(t.lastIndexOf("]] ") + 3);
        const pickBy = (score: (v: number) => number, best: "min" | "max") => {
          const s = vals.map(score);
          const target = best === "min" ? Math.min(...s) : Math.max(...s);
          if (s.filter((v) => v === target).length !== 1) return null;
          return names[s.indexOf(target)];
        };
        let label: string | null = null;
        if (/(coldest|lowest height|owes the most)/.test(q)) label = pickBy((v) => v, "min");
        else if (/(warmest|highest height|has the most)/.test(q)) label = pickBy((v) => v, "max");
        else if (/farthest from/.test(q)) label = pickBy(Math.abs, "max");
        else if (/closest to/.test(q)) label = pickBy(Math.abs, "min");
        else if ((m = q.match(/^Which list puts the .+ in order from (least to greatest|greatest to least)\?$/))) {
          const asc = m[1] === "least to greatest";
          const want = [...vals].sort((a, b) => (asc ? a - b : b - a));
          return onlyRight(p, (c) => {
            const got = listNums(c);
            return got.length === want.length && got.every((v, i) => v === want[i]);
          });
        } else return "unread";
        if (!label) return "no single answer in the table";
        return onlyRight(p, (c) => c === label);
      }

      // Which comparison is true.
      if (/Which comparison is true\?$/.test(t)) {
        return onlyRight(p, (c) => {
          const s = norm(c).match(/^(-?\d+(?:\.\d+)?) ([<>]) (-?\d+(?:\.\d+)?)$/);
          if (!s) return false;
          return s[2] === ">" ? Number(s[1]) > Number(s[3]) : Number(s[1]) < Number(s[3]);
        });
      }
      return "unread";
    },

    /* ── Inequalities ──────────────────────────────────────────────────── */
    "p6-inequalities": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;

      // Read a symbol sentence and pick the matching words.
      if ((m = t.match(/(?:shows|says) ([a-z]) ([≥≤<>]) (\d+)\. Let .+ Which sentence says the same thing\?$/))) {
        const want = { op: m[2] as Op, n: Number(m[3]) };
        return onlyRight(p, (c) => {
          const r = readRule(c);
          return !!r && r.op === want.op && r.n === want.n;
        });
      }

      const rule = readRule(t);
      if (!rule) return "unread";

      if (/Which inequality shows the allowed values\?$/.test(t)) {
        const v = t.match(/Let ([a-z]) be/)![1];
        return onlyRight(p, (c) => c === `${v} ${rule.op} ${rule.n}`);
      }
      if ((m = t.match(/Which .+ is (NOT )?allowed\?$/))) {
        const wantAllowed = !m[1];
        return onlyRight(p, (c) => holds(rule.op, rule.n, Number(c)) === wantAllowed);
      }
      if ((m = t.match(/How many different numbers of .+ could be on the .+\? Count 0 as one of them\.$/))) {
        // Count the whole numbers that fit, starting at 0.
        let count = 0;
        for (let x = 0; x <= rule.n + 5; x++) if (holds(rule.op, rule.n, x)) count++;
        return expectAnswer(p, count);
      }
      if ((m = t.match(/Use whole numbers only\. What is the (smallest|greatest) .+ that is allowed\?$/))) {
        const ok: number[] = [];
        for (let x = 0; x <= rule.n + 10; x++) if (holds(rule.op, rule.n, x)) ok.push(x);
        if (m[1] === "smallest") return expectAnswer(p, Math.min(...ok));
        // A rule that stops at the top has a greatest value.
        if (rule.op === ">" || rule.op === "≥") return "a lower limit has no greatest value";
        return expectAnswer(p, Math.max(...ok));
      }
      return "unread";
    },

    /* ── The coordinate plane ──────────────────────────────────────────── */
    "p6-coordinate-plane": (p) => {
      const t = norm(p.prompt);
      const pts = pointsIn(t);
      let m: RegExpMatchArray | null;

      if (/Which quadrant is it in\?$/.test(t)) {
        const at = pts[pts.length - 1];
        if (!at || at.x === 0 || at.y === 0) return "the point is on an axis";
        return onlyRight(p, (c) => {
          const q = c.match(/^Quadrant (I|II|III|IV) \((left|right) and (up|down)\)$/);
          if (!q) return false;
          const words = quadWords(at.x, at.y);
          const numeralOk = { I: at.x > 0 && at.y > 0, II: at.x < 0 && at.y > 0, III: at.x < 0 && at.y < 0, IV: at.x > 0 && at.y < 0 }[q[1] as "I"];
          return numeralOk && `${q[2]} and ${q[3]}` === words;
        });
      }

      if ((m = t.match(/starts at \(0, 0\) and goes (\d+) blocks (left|right) and (\d+) blocks (up|down)\. Where is it now\?$/))) {
        const x = (m[2] === "right" ? 1 : -1) * Number(m[1]);
        const y = (m[4] === "up" ? 1 : -1) * Number(m[3]);
        return onlyRight(p, (c) => {
          const q = pointsIn(c);
          return q.length === 1 && q[0].x === x && q[0].y === y;
        });
      }

      if (/How many blocks apart are they\?$/.test(t)) {
        if (pts.length !== 2) return "could not read two points";
        const [a, b] = pts;
        if (a.y === b.y) return expectAnswer(p, Math.abs(a.x - b.x));
        if (a.x === b.x) return expectAnswer(p, Math.abs(a.y - b.y));
        return "the points share no coordinate";
      }

      if ((m = t.match(/mirror along the (x-axis|y-axis), .+ Where is the mirror image\?$/))) {
        const at = pts[pts.length - 1];
        const want = m[1] === "x-axis" ? { x: at.x, y: -at.y } : { x: -at.x, y: at.y };
        return onlyRight(p, (c) => {
          const q = pointsIn(c);
          return q.length === 1 && q[0].x === want.x && q[0].y === want.y;
        });
      }

      if ((m = t.match(/How many blocks is the .+ from the (y-axis|x-axis)\?$/))) {
        const at = pts[pts.length - 1];
        return expectAnswer(p, m[1] === "y-axis" ? Math.abs(at.x) : Math.abs(at.y));
      }

      if (/What is the fourth corner\?$/.test(t)) {
        if (pts.length !== 3) return "could not read three corners";
        const once = (vals: number[]) => vals.filter((v) => vals.filter((w) => w === v).length === 1);
        const xs = once(pts.map((q) => q.x));
        const ys = once(pts.map((q) => q.y));
        if (xs.length !== 1 || ys.length !== 1) return "the three corners do not make a rectangle";
        return onlyRight(p, (c) => {
          const q = pointsIn(c);
          return q.length === 1 && q[0].x === xs[0] && q[0].y === ys[0];
        });
      }

      if ((m = t.match(/Each unit is 1 (foot|meter|yard)\. What is the garden's perimeter, in (feet|meters|yards)\?$/))) {
        if (pts.length !== 4) return "could not read four corners";
        const xs = [...new Set(pts.map((q) => q.x))];
        const ys = [...new Set(pts.map((q) => q.y))];
        if (xs.length !== 2 || ys.length !== 2) return "the corners do not make a rectangle";
        // Walk the four sides in the order the corners are given and add their lengths.
        let walk = 0;
        for (let i = 0; i < 4; i++) {
          const a = pts[i];
          const b = pts[(i + 1) % 4];
          if (a.x !== b.x && a.y !== b.y) return "the corners are not listed around the rectangle";
          walk += Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
        }
        const plural = { foot: "feet", meter: "meters", yard: "yards" }[m[1] as "foot"];
        if (plural !== m[2]) return "the unit words do not match";
        return expectAnswer(p, walk);
      }

      if ((m = t.match(/Which point is (right|left) of the y-axis and (above|below) the x-axis\?$/))) {
        return onlyRight(p, (c) => {
          const q = pointsIn(c);
          return q.length === 1 && (m![1] === "right" ? q[0].x > 0 : q[0].x < 0) && (m![2] === "above" ? q[0].y > 0 : q[0].y < 0);
        });
      }

      if ((m = t.match(/Which place is on the (y-axis|x-axis)\?$/))) {
        return onlyRight(p, (c) => {
          const q = pointsIn(c);
          if (q.length !== 1) return false;
          return m![1] === "y-axis" ? q[0].x === 0 && q[0].y !== 0 : q[0].y === 0 && q[0].x !== 0;
        });
      }
      return "unread";
    },

    /* ── Common factors and multiples ──────────────────────────────────── */
    "p6-factors-multiples": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;

      // Equal groups, nothing left over.
      if ((m = t.match(/has (\d+) (.+?) and (\d+) (.+?)\. Every .+ gets the same number of .+ and of .+, with none left over\. (.+)$/))) {
        const a = Number(m[1]);
        const b = Number(m[3]);
        const g = gcfBrute(a, b);
        const q = m[5];
        if (/^What is the greatest number of .+ that can be made\?$/.test(q)) return expectAnswer(p, g);
        const each = q.match(/^Make as many .+ as possible\. How many (.+) are in each .+\?$/);
        if (each) {
          if (each[1] === m[2]) return expectAnswer(p, a / g);
          if (each[1] === m[4]) return expectAnswer(p, b / g);
          return "the item asked about is not in the prompt";
        }
        return "unread";
      }

      // Two repeating schedules.
      if (/^(Bus A leaves|The art club meets|Two lighthouse lights|A front sprinkler|One runner finishes)/.test(t)) {
        const every = [...t.matchAll(/every (\d+)/g)].map((v) => Number(v[1]));
        if (every.length !== 2) return "could not read the two times";
        return expectAnswer(p, lcmBrute(every[0], every[1]));
      }

      // Pack sizes.
      if ((m = t.match(/come in packs of (\d+) and .+ come in packs of (\d+)\. A school wants exactly the same number of each\./))) {
        return expectAnswer(p, lcmBrute(Number(m[1]), Number(m[2])));
      }

      if ((m = t.match(/^Which number is a common factor of (\d+) and (\d+)\?/))) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        return onlyRight(p, (c) => a % Number(c) === 0 && b % Number(c) === 0 && Number(c) > 1);
      }
      if ((m = t.match(/^Which number is a common multiple of (\d+) and (\d+)\?/))) {
        const a = Number(m[1]);
        const b = Number(m[2]);
        return onlyRight(p, (c) => Number(c) % a === 0 && Number(c) % b === 0);
      }

      // The distributive property with the greatest common factor.
      if ((m = t.match(/splits (\d+) (.+?) and (\d+) (.+?) into the most .+, with the same numbers of each in every one\. (.+)$/))) {
        const a = Number(m[1]);
        const b = Number(m[3]);
        const g = gcfBrute(a, b);
        const q = m[5];
        if (/^Which expression shows all the .+ as \(number of .+\) × \(.+ in one\)\?$/.test(q)) {
          return onlyRight(p, (c) => {
            const e = c.match(/^(\d+)\((\d+) \+ (\d+)\)$/);
            if (!e) return false;
            const [k, x, y] = [Number(e[1]), Number(e[2]), Number(e[3])];
            // It must equal the total, use the greatest factor, and split each number by it.
            return k * (x + y) === a + b && k === g && x === a / g && y === b / g;
          });
        }
        if (/^How many .+ are in each (team|group|cabin)\?$/.test(q)) {
          // Count the players in one team by dealing them out one at a time.
          let teams = 0;
          for (let n = 1; n <= Math.min(a, b); n++) if (a % n === 0 && b % n === 0) teams = n;
          return expectAnswer(p, (a + b) / teams);
        }
        return "unread";
      }
      return "unread";
    },
  };
}
