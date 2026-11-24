import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/* Independent solvers for Linear Relationships (IM Grade 8 Unit 3). Each
   reads the numbers back out of the prompt text and works the answer out
   from scratch: unit rates as total ÷ count, rates of change as change in y
   ÷ change in x, starting values by stepping back to x = 0, and equation
   choices by testing them against the story, table or points. */

const norm = (t: string) => t.replace(/[−–]/g, "-");

/** "3, 5, 8" → [3, 5, 8]. */
const nums = (t: string) => t.split(",").map((s) => Number(norm(s).trim()));

/** Every number in a text, in order: "$18 for 3" → [18, 3]. */
const allNums = (t: string) => (norm(t).match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

/** "c = 2d + 4", "y = (1/2)x − 3", "y = -x + 5", "f = b + 3" → its parts; anything else → null. */
function parseLine(text: string): { y: string; x: string; m: number; b: number } | null {
  const s = norm(text).replace(/\s+/g, "");
  const t = s.match(/^([a-zA-Z])=(-?)(?:\((-?\d+)\/(\d+)\)|(\d+(?:\.\d+)?))?([a-z])(?:([+-])(\d+(?:\.\d+)?))?$/);
  if (!t) return null;
  let m = t[3] !== undefined ? Number(t[3]) / Number(t[4]) : t[5] !== undefined ? Number(t[5]) : 1;
  if (t[2] === "-") m = -m;
  const b = t[7] ? (t[7] === "-" ? -1 : 1) * Number(t[8]) : 0;
  return { y: t[1], x: t[6], m, b };
}

/** "(1, 4), (2, 8)" → [{x, y}, ...]. */
function parsePairs(text: string): { x: number; y: number }[] {
  return [...norm(text).matchAll(/\((-?[\d.]+), (-?[\d.]+)\)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
}

const LIST = String.raw`(-?[\d.]+(?:, -?[\d.]+)*)`;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;

  /** The line through a table's rows, or a message when the rows are not on one line. */
  const lineOf = (x: number[], y: number[]): { m: number; b: number } | string => {
    if (x.length !== y.length || x.length < 2) return "the table rows do not pair up";
    const m = (y[1] - y[0]) / (x[1] - x[0]);
    const b = y[0] - m * x[0];
    for (let i = 0; i < x.length; i++) if (!close(y[i], m * x[i] + b)) return "the table is not linear";
    return { m, b };
  };

  return {
    "pa-proportional": (p) => {
      let m;
      if ((m = p.prompt.match(new RegExp(`^The table shows a proportional relationship\\. x: ${LIST}\\. y: ${LIST}\\. What is the constant of proportionality k in y = kx\\?`)))) {
        const x = nums(m[1]);
        const y = nums(m[2]);
        const k = y[0] / x[0];
        if (x.some((v, i) => !close(y[i], k * v))) return "the table is not proportional";
        return expectAnswer(p, k);
      }
      if (p.prompt === "Each choice lists the (x, y) pairs from a table. Which table shows a proportional relationship?") {
        return onlyRight(p, (c) => {
          const ps = parsePairs(c);
          if (ps.length < 2) return false;
          const k = ps[0].y / ps[0].x;
          return ps.every((q) => close(q.y, k * q.x));
        });
      }
      if ((m = p.prompt.match(/^(\w+) A \w+ (\d+) \w+ in (\d+) \w+\. \1 B \w+ (\d+) \w+ in (\d+) \w+\. Both work at a steady rate\. How many more \w+ per \w+ does the faster/))) {
        return expectAnswer(p, Math.abs(Number(m[2]) / Number(m[3]) - Number(m[4]) / Number(m[5])));
      }
      if ((m = p.prompt.match(/^(\w+) A \w+ at a rate shown by y = (\d+)x, where [^.]*\. \1 B \w+ (\d+) \w+ in (\d+) \w+\. How many more \w+ per \w+ does the faster/))) {
        return expectAnswer(p, Math.abs(Number(m[2]) - Number(m[3]) / Number(m[4])));
      }
      if ((m = p.prompt.match(/^y is proportional to x\. When x is (\d+), y is (\d+)\. What is y when x is (\d+)\?$/))) {
        return expectAnswer(p, (Number(m[2]) / Number(m[1])) * Number(m[3]));
      }
      if ((m = p.prompt.match(/ buys (\d+) (\w+) for \$(\d+)\. Every one costs the same\. How many dollars do (\d+) (\w+) cost\?$/))) {
        if (m[2] !== m[5]) return "the items differ";
        return expectAnswer(p, (Number(m[3]) / Number(m[1])) * Number(m[4]));
      }
      if ((m = p.prompt.match(/^The graph of a proportional relationship is a straight line through \(0, 0\) and \((\d+), ([\d.]+)\)\. What is the unit rate, the value of y when x is 1\?/))) {
        return expectAnswer(p, Number(m[2]) / Number(m[1]));
      }
      if ((m = p.prompt.match(/y = (\d+)x, where y is [^.]*\. [^.]*\?$/))) {
        const all = allNums(p.prompt);
        const target = all[all.length - 1];
        return expectAnswer(p, target / Number(m[1]));
      }
      if (p.prompt.includes(" Which equation gives ")) {
        const [story, q] = p.prompt.split(" Which equation gives ");
        const s = story.match(/\$?(\d+)\D*? (?:in|for) (\d+) /);
        const v = q.match(/^([a-z]), .* (?:after|for) ([a-z]) \w+\?$/);
        if (!s || !v) return "unread";
        const k = Number(s[1]) / Number(s[2]);
        return onlyRight(p, (c) => {
          const e = parseLine(c);
          return !!e && e.y === v[1] && e.x === v[2] && close(e.m, k) && e.b === 0;
        });
      }
      if ((m = p.prompt.match(/\$?(\d+)\D*? (?:in|for) (\d+) [^?]*How many \w+ does (?:[^?]* )?(?:per \w+|one \w+ cost)\?$/))) {
        return expectAnswer(p, Number(m[1]) / Number(m[2]));
      }
      return "unread";
    },

    "pa-rate-of-change": (p) => {
      let m;
      if ((m = p.prompt.match(new RegExp(`^The table shows a linear relationship\\. x: ${LIST}\\. y: ${LIST}\\. What is the (rate of change|initial value)`)))) {
        const line = lineOf(nums(m[1]), nums(m[2]));
        if (typeof line === "string") return line;
        return expectAnswer(p, m[3] === "rate of change" ? line.m : line.b);
      }
      if ((m = p.prompt.match(/^A linear relationship has y = (-?\d+) when x = (-?\d+), and y = (-?\d+) when x = (-?\d+)\. What is the rate of change\?$/))) {
        return expectAnswer(p, (Number(m[3]) - Number(m[1])) / (Number(m[4]) - Number(m[2])));
      }
      if ((m = p.prompt.match(/\$?(\d+)\D*? after (\d+) \w+ and \$?(\d+)\D*? after (\d+) \w+\. (.*)$/))) {
        const [y1, x1, y2, x2] = [m[1], m[2], m[3], m[4]].map(Number);
        const rate = (y2 - y1) / (x2 - x1);
        const start = y1 - rate * x1;
        const q = m[5];
        if (/^Which gives the rate of change, in \w+ per \w+, and the initial value\?$/.test(q)) {
          return onlyRight(p, (c) => {
            const t = norm(c).match(/^rate of change (-?[\d.]+), initial value (-?[\d.]+)$/);
            return !!t && close(Number(t[1]), rate) && close(Number(t[2]), start);
          });
        }
        if (/^What is the rate of change, in \w+ per \w+\?$/.test(q)) return expectAnswer(p, rate);
        if (/(at the start|when it was lit)/.test(q)) return expectAnswer(p, start);
        return "unread";
      }
      if ((m = p.prompt.match(/ ([A-Za-z]) = (-?\d*)([a-z])(?: ([+−-]) (\d+))?, where [^.]*\. What does the (-?\d+) tell you\?$/))) {
        const slope = m[2] === "" ? 1 : m[2] === "-" ? -1 : Number(m[2]);
        const b = m[4] ? (norm(m[4]) === "-" ? -1 : 1) * Number(m[5]) : 0;
        const asked = Number(m[6]);
        if (asked === b && asked === slope) return "the asked number is both the rate and the start";
        return onlyRight(p, (c) => {
          const n = allNums(c);
          if (n.length !== 1) return false;
          if (asked === slope) {
            const dir = c.match(/goes (up|down) by .* each /);
            return !!dir && (dir[1] === "up") === slope > 0 && n[0] === Math.abs(slope);
          }
          if (asked === b) return /at the start/.test(c) && !/goes (up|down)/.test(c) && n[0] === b;
          return false;
        });
      }
      return "unread";
    },

    "pa-linear-equations": (p) => {
      let m;
      if ((m = p.prompt.match(new RegExp(`^Which equation matches this table\\? x: ${LIST}\\. y: ${LIST}\\.$`)))) {
        const x = nums(m[1]);
        const y = nums(m[2]);
        return onlyRight(p, (c) => {
          const e = parseLine(c);
          return !!e && e.y === "y" && e.x === "x" && x.every((v, i) => close(y[i], e.m * v + e.b));
        });
      }
      if ((m = p.prompt.match(/^A line passes through \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\. Which equation describes the line\?$/))) {
        const [x1, y1, x2, y2] = [m[1], m[2], m[3], m[4]].map(Number);
        return onlyRight(p, (c) => {
          const e = parseLine(c);
          return !!e && e.y === "y" && e.x === "x" && close(y1, e.m * x1 + e.b) && close(y2, e.m * x2 + e.b);
        });
      }
      if ((m = p.prompt.match(/^The points \((-?\d+), (-?\d+)\), \((-?\d+), (-?\d+)\) and \((-?\d+), y\) all lie on one line\. What is y\?$/))) {
        const [x1, y1, x2, y2, x3] = [m[1], m[2], m[3], m[4], m[5]].map(Number);
        return expectAnswer(p, y1 + ((y2 - y1) / (x2 - x1)) * (x3 - x1));
      }
      if ((m = p.prompt.match(/^Which point lies on the line (y = .*)\?$/))) {
        const e = parseLine(m[1]);
        if (!e) return "could not read the line";
        return onlyRight(p, (c) => {
          const q = parsePairs(c);
          return q.length === 1 && close(q[0].y, e.m * q[0].x + e.b);
        });
      }
      if ((m = p.prompt.match(/^A line has a rate of change of (-?\d+) and passes through the point \((-?\d+), (-?\d+)\)\. In the equation y = [^,]* \+ b, what is b\?$/))) {
        return expectAnswer(p, Number(m[3]) - Number(m[1]) * Number(m[2]));
      }
      // Start-and-rate stories: the first number is the start, the second the change each step.
      if (/(to start, plus|sign-up fee plus|saved and adds|burns down|drains|grows)/.test(p.prompt)) {
        const sign = /(burns down|drains)/.test(p.prompt) ? -1 : 1;
        if (p.prompt.includes(" Which equation gives ")) {
          const [story, q] = p.prompt.split(" Which equation gives ");
          const n = allNums(story);
          const v = q.match(/^([a-z]), .* (?:after|ride of) ([a-z]) \w+\?$/);
          if (n.length !== 2 || !v) return "unread";
          const [b, rate] = [n[0], sign * n[1]];
          return onlyRight(p, (c) => {
            const e = parseLine(c);
            return !!e && e.y === v[1] && e.x === v[2] && close(e.m, rate) && close(e.b, b);
          });
        }
        const n = allNums(p.prompt);
        if (n.length !== 3) return "unread";
        const [b, rate, target] = [n[0], sign * n[1], n[2]];
        const last = p.prompt.slice(p.prompt.lastIndexOf(". ") + 2);
        if (/How many/.test(last)) return expectAnswer(p, (target - b) / rate);
        if (/^What is/.test(last)) return expectAnswer(p, rate * target + b);
        return "unread";
      }
      return "unread";
    },
  };
}
