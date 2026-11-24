import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/**
 * Independent solvers for the Pythagorean Theorem and Irrational Numbers unit
 * (IM Grade 8 Unit 8). Each reads the prompt as a student would and works
 * the answer out on its own.
 */

const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const ROUND = "( Round to the nearest tenth\\.)?";

/** "7", "-7", "√20", "-√20" → its value; anything else → null. */
function rootValue(text: string): number | null {
  const m = text.replace(/[−–]/g, "-").trim().match(/^(-?)(√?)(\d+)$/);
  if (!m) return null;
  const v = m[2] ? Math.sqrt(Number(m[3])) : Number(m[3]);
  return m[1] ? -v : v;
}

/** Is this number (as written on a card) rational? null when it cannot be read. */
function isRational(text: string): boolean | null {
  const t = text.replace(/[−–]/g, "-").trim();
  if (t === "π") return false;
  let m;
  if ((m = t.match(/^√(\d+)$/))) return isSquare(Number(m[1]));
  if (/^-?\d+\/\d+$/.test(t)) return true;
  if (/^-?\d+(\.\d+)?$/.test(t)) return true;
  // A repeating decimal: the digits after the point are one block written over and over.
  if ((m = t.match(/^0\.(\d+)\.\.\.$/))) {
    const d = m[1];
    for (const len of [1, 2]) if (d.length >= 2 * len && d === d.slice(0, len).repeat(d.length / len)) return true;
    return null;
  }
  return null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;

  /** A length card: whole when the prompt asks for no rounding, to a tenth when it does. */
  const length = (p: any, want: number, round: string | undefined): string | null => {
    if (!round && !Number.isInteger(Math.round(want * 1e9) / 1e9)) return `the answer ${want} is not whole and the prompt does not say how to round`;
    if (round && p.decimalPlaces !== 1) return "the prompt asks for tenths and the card does not round to tenths";
    return expectAnswer(p, round ? want : Math.round(want * 1e9) / 1e9);
  };

  /** The one choice equal to √target. */
  const exactRoot = (p: any, target: number) =>
    onlyRight(p, (c) => {
      const v = rootValue(c);
      return v !== null && close(v, Math.sqrt(target));
    });

  return {
    "pa-roots-irrationals": (p) => {
      let m;
      if ((m = p.prompt.match(/^A square has an area of (\d+) square (\w+)\. How long is each side, in \2\?$/)) || (m = p.prompt.match(/^What is √(\d+)\?$/))) {
        const s = Math.sqrt(Number(m[1]));
        return Number.isInteger(s) ? expectAnswer(p, s) : "the area is not a perfect square";
      }
      if ((m = p.prompt.match(/^A cube has a volume of (\d+) cubic (\w+)\. How long is each edge, in \2\?$/)) || (m = p.prompt.match(/^What is ∛(\d+)\?$/)) || (m = p.prompt.match(/^What is ∛\((-\d+)\)\?$/)) || (m = p.prompt.match(/^Solve x³ = (-?\d+)\.$/))) {
        const v = Number(m[1]);
        const e = Math.round(Math.cbrt(v));
        return e ** 3 === v ? expectAnswer(p, e) : "the number is not a perfect cube";
      }
      if ((m = p.prompt.match(/^Solve x² = (\d+)\.$/))) {
        const r = Math.sqrt(Number(m[1]));
        return onlyRight(p, (c) => {
          const parts = c.split(/\s+or\s+/).map((s) => s.match(/^x = (.+)$/)?.[1]);
          if (parts.some((s) => s === undefined)) return false;
          const vals = parts.map((s) => rootValue(s!));
          if (vals.some((v) => v === null) || vals.length !== 2) return false;
          const sorted = (vals as number[]).sort((a, b) => a - b);
          return close(sorted[0], -r) && close(sorted[1], r);
        });
      }
      if ((m = p.prompt.match(/^√(\d+) is between which two whole numbers\?$/))) {
        const n = Number(m[1]);
        return onlyRight(p, (c) => {
          const t = c.match(/^(\d+) and (\d+)$/);
          if (!t) return false;
          const [a, b] = [Number(t[1]), Number(t[2])];
          return b === a + 1 && a * a < n && n < b * b;
        });
      }
      if ((m = p.prompt.match(/^Which of these numbers is (irrational|rational) \(it (?:cannot|can) be written as a fraction of two whole numbers\): (.+)\? \(A decimal ending in \.\.\. repeats its pattern forever\.\)$/))) {
        const list = m[2].split(", ");
        const want = m[1] === "rational";
        if (list.some((x: string) => isRational(x) === null)) return "a number in the list cannot be read";
        if (JSON.stringify([...list].sort()) !== JSON.stringify([...p.choices].map((c: string) => c.trim()).sort())) return "the choices are not the numbers in the prompt";
        return onlyRight(p, (c) => isRational(c) === want);
      }
      if ((m = p.prompt.match(/^The decimal 0\.(\d+)\.\.\. repeats (\d+) forever\. Write it as a fraction in lowest terms\.$/))) {
        const [digits, rep] = [m[1], m[2]];
        if (digits.length < 2 * rep.length || digits !== rep.repeat(digits.length / rep.length)) return "the decimal does not repeat the block the prompt names";
        const top = Number(rep);
        const bottom = 10 ** rep.length - 1;
        return onlyRight(p, (c) => {
          const t = c.match(/^(\d+)\/(\d+)$/);
          if (!t) return false;
          const [n, d] = [Number(t[1]), Number(t[2])];
          return n * bottom === top * d && gcd(n, d) === 1;
        });
      }
      return "unread";
    },

    "pa-pythagorean-theorem": (p) => {
      let m;
      // Two legs given, the hypotenuse (or a path, wire or brace across) asked.
      const acrossPatterns = [
        `^A right triangle has legs \\(the two sides that meet at the right angle\\) of (\\d+) (\\S+) and (\\d+) \\2\\. How long is the hypotenuse \\(the longest side\\)\\?${ROUND}$`,
        `^A rectangular garden is (\\d+) (\\S+) long and (\\d+) \\2 wide\\. How long is the path straight across it, corner to corner\\?${ROUND}$`,
        `^A flagpole is (\\d+) (\\S+) tall\\. A wire runs from the top to a spot (\\d+) \\2 from the base\\. How long is the wire\\?${ROUND}$`,
        `^A rectangular gate is (\\d+) (feet) wide and (\\d+) \\2 tall\\. A brace goes from one corner to the opposite corner\\. How long is the brace\\?${ROUND}$`,
      ];
      for (const src of acrossPatterns) {
        if ((m = p.prompt.match(new RegExp(src)))) return length(p, Math.hypot(Number(m[1]), Number(m[3])), m[4]);
      }
      // The hypotenuse and one leg given, the other leg asked: [hypotenuse group, leg group].
      const legPatterns: [string, number, number][] = [
        [`^A right triangle has a hypotenuse \\(the longest side\\) of (\\d+) (\\S+) and one leg \\(a side next to the right angle\\) of (\\d+) \\2\\. How long is the other leg\\?${ROUND}$`, 1, 3],
        [`^A wire (\\d+) (\\S+) long runs from the top of a pole to the ground\\. The pole is (\\d+) \\2 tall\\. How far from the base of the pole does the wire reach the ground\\?${ROUND}$`, 1, 3],
        [`^A picture frame is (\\d+) (\\S+) wide\\. Its diagonal, from corner to corner, is (\\d+) \\2\\. How tall is the frame\\?${ROUND}$`, 3, 1],
        [`^A rectangular garden is (\\d+) (\\S+) wide\\. The path from corner to corner is (\\d+) \\2 long\\. How long is the garden\\?${ROUND}$`, 3, 1],
      ];
      for (const [src, ci, li] of legPatterns) {
        if ((m = p.prompt.match(new RegExp(src)))) {
          const [c, a] = [Number(m[ci]), Number(m[li])];
          if (a >= c) return "the leg is not shorter than the hypotenuse";
          return length(p, Math.sqrt(c * c - a * a), m[4]);
        }
      }
      if ((m = p.prompt.match(new RegExp(`^A (\\d+)-foot ladder leans against a wall with its base (\\d+) feet from the wall\\. How high up the wall does the ladder reach\\?${ROUND}$`)))) {
        const [L, d] = [Number(m[1]), Number(m[2])];
        return length(p, Math.sqrt(L * L - d * d), m[3]);
      }
      if ((m = p.prompt.match(new RegExp(`^A TV screen is (\\d+) inches wide and (\\d+) inches tall\\. How long is the diagonal of the screen\\?${ROUND}$`)))) {
        return length(p, Math.hypot(Number(m[1]), Number(m[2])), m[3]);
      }
      if ((m = p.prompt.match(new RegExp(`^A ramp rises (\\d+) (?:foot|feet) over a distance of (\\d+) feet along the ground\\. How long is the sloped surface of the ramp\\?${ROUND}$`)))) {
        return length(p, Math.hypot(Number(m[1]), Number(m[2])), m[3]);
      }
      if ((m = p.prompt.match(/^A right triangle has legs of length (\d+) and (\d+)\. What is the exact length of the hypotenuse \(the longest side\)\? Leave it as a square root\.$/))) {
        return exactRoot(p, Number(m[1]) ** 2 + Number(m[2]) ** 2);
      }
      if ((m = p.prompt.match(/^A right triangle has a hypotenuse \(the longest side\) of length (\d+) and one leg \(a side next to the right angle\) of length (\d+)\. What is the exact length of the other leg\? Leave it as a square root\.$/))) {
        return exactRoot(p, Number(m[1]) ** 2 - Number(m[2]) ** 2);
      }
      return "unread";
    },

    "pa-pythagorean-applications": (p) => {
      let m;
      if ((m = p.prompt.match(new RegExp(`^What is the distance between \\((-?\\d+), (-?\\d+)\\) and \\((-?\\d+), (-?\\d+)\\)\\?${ROUND}$`)))) {
        const [x1, y1, x2, y2] = [1, 2, 3, 4].map((k) => Number(m[k]));
        return length(p, Math.hypot(x2 - x1, y2 - y1), m[5]);
      }
      if ((m = p.prompt.match(new RegExp(`^On a map grid where 1 unit is 1 km, (?:a library|a school|a cafe|a bakery) is at \\((-?\\d+), (-?\\d+)\\) and (?:a park|a pool|a bus stop|a library) is at \\((-?\\d+), (-?\\d+)\\)\\. How far apart are they in a straight line, in km\\?${ROUND}$`)))) {
        const [x1, y1, x2, y2] = [1, 2, 3, 4].map((k) => Number(m[k]));
        return length(p, Math.hypot(x2 - x1, y2 - y1), m[5]);
      }
      if ((m = p.prompt.match(/^On a map grid where 1 unit is 1 km, (?:a library|a school|a cafe|a bakery) is at \((-?\d+), (-?\d+)\) and (?:a park|a pool|a bus stop|a library) is at \((-?\d+), (-?\d+)\)\. How far apart are they in a straight line\? Give the exact distance in km, as a square root\.$/))) {
        const [x1, y1, x2, y2] = [1, 2, 3, 4].map((k) => Number(m[k]));
        return exactRoot(p, (x2 - x1) ** 2 + (y2 - y1) ** 2);
      }
      if ((m = p.prompt.match(/^A builder checks a corner of a frame\. The two sides at the corner are (\d+) and (\d+) inches long, and the straight line between their far ends is (\d+) inches\. Is the corner a right angle\?$/))) {
        const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])].sort((x, y) => x - y);
        const right = a * a + b * b === c * c;
        return onlyRight(p, (choice) => {
          const t = choice.match(/^(Yes|No), because (\d+)² \+ (\d+)² (=|≠) (\d+)²$/);
          if (!t) return false;
          const [x, y, z] = [Number(t[2]), Number(t[3]), Number(t[5])];
          if (x * x + y * y !== z * z !== (t[4] === "≠")) return false;
          if ([x, y].sort((u, v) => u - v).join() !== [a, b].join() || z !== c) return false;
          return (t[1] === "Yes") === right;
        });
      }
      if ((m = p.prompt.match(/^What is the exact distance between \((-?\d+), (-?\d+)\) and \((-?\d+), (-?\d+)\)\?$/))) {
        const [x1, y1, x2, y2] = [1, 2, 3, 4].map((k) => Number(m[k]));
        return exactRoot(p, (x2 - x1) ** 2 + (y2 - y1) ** 2);
      }
      if ((m = p.prompt.match(/^A triangle has sides of (\d+), (\d+) and (\d+) units\. Is it a right triangle\?$/))) {
        const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[3])].sort((x, y) => x - y);
        const right = a * a + b * b === c * c;
        return onlyRight(p, (choice) => {
          const t = choice.match(/^(Yes|No), because (\d+)² \+ (\d+)² (=|≠) (\d+)²$/);
          if (!t) return false; // "Yes, because a + b > c" says nothing about a right angle.
          const [x, y, z] = [Number(t[2]), Number(t[3]), Number(t[5])];
          if (x * x + y * y !== z * z !== (t[4] === "≠")) return false; // the equation it states is false
          if ([x, y].sort((u, v) => u - v).join() !== [a, b].join() || z !== c) return false;
          return (t[1] === "Yes") === right;
        });
      }
      if ((m = p.prompt.match(new RegExp(`^A box is (\\d+) (\\S+) long, (\\d+) \\2 wide and (\\d+) \\2 tall\\. How long is the diagonal from one bottom corner to the opposite top corner\\?${ROUND}$`)))) {
        const [l, w, hh] = [Number(m[1]), Number(m[3]), Number(m[4])];
        return length(p, Math.sqrt(l * l + w * w + hh * hh), m[5]);
      }
      if (
        (m = p.prompt.match(new RegExp(`^(\\w+) walks (\\d+) blocks east and then (\\d+) blocks north\\. How far is \\1 from the starting point in a straight line, in blocks\\?${ROUND}$`))) ||
        (m = p.prompt.match(new RegExp(`^(A boat) sails (\\d+) km west and then (\\d+) km south\\. How far is the boat from where it started, in km\\?${ROUND}$`))) ||
        (m = p.prompt.match(new RegExp(`^(\\w+) bikes (\\d+) miles north and then (\\d+) miles east\\. How far is \\1 from the starting point in a straight line, in miles\\?${ROUND}$`)))
      ) {
        return length(p, Math.hypot(Number(m[2]), Number(m[3])), m[4]);
      }
      return "unread";
    },
  };
}
