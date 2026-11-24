import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus. */
const norm = (t: string) => t.replace(/[−–]/g, "-").trim();

/** "3", "-2/3", "1.5" → its value; anything else → NaN. */
function val(text: string): number {
  const m = norm(text).replace(/\s+/g, "").match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/);
  if (!m) return NaN;
  return m[2] !== undefined ? Number(m[1]) / Number(m[2]) : Number(m[1]);
}

/** "(3, -6)" → {x, y}; anything else → null. */
function point(text: string): { x: number; y: number } | null {
  const m = norm(text).match(/^\((-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)\)$/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
}

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** A fraction choice must be in lowest terms with a denominator over 1; a whole number or decimal passes. */
function lowestTerms(text: string): boolean {
  const m = norm(text).match(/^-?(\d+)\/(\d+)$/);
  if (!m) return true;
  return Number(m[2]) > 1 && gcd(Number(m[1]), Number(m[2])) === 1;
}

const MATCH = /^Triangle ([A-Z]{3}) is similar to triangle ([A-Z]{3}), with ([A-Z]) matching ([A-Z]), ([A-Z]) matching ([A-Z]) and ([A-Z]) matching ([A-Z])\. (.*)$/;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;
  /** A non-whole numeric key needs the prompt to say how to write it. */
  const decimalAnswer = (p: any, want: number, note: string | undefined) => {
    if (!Number.isInteger(Math.round(want * 1e9) / 1e9) && !note) return "a non-whole answer with no instruction on how to write it";
    return expectAnswer(p, want);
  };
  const wholeAnswer = (p: any, want: number) => (Number.isInteger(Math.round(want * 1e9) / 1e9) ? expectAnswer(p, want) : `the answer ${want} is not whole and the prompt gives no rounding`);

  return {
    "pa-dilations": (raw) => {
      // Plain-word glosses in brackets and "(0, 0)" after the origin come out before the strict patterns read it.
      const p = { ...raw, prompt: norm(raw.prompt).replace(/ \(0, 0\)/g, "").replace(/ \([^()]*[a-z]{3}[^()]*\)(?=[ .,:?])/g, "") };
      let m;
      if ((m = p.prompt.match(/^Point ([A-Z])(\(.*?\)) is dilated using the origin as the center and a scale factor of (\S+)\. What are the coordinates of its image ([A-Z])′\?$/))) {
        const a = point(m[2]);
        const k = val(m[3]);
        if (!a || !Number.isFinite(k) || m[1] !== m[4]) return "could not read the point or scale factor";
        return onlyRight(p, (c) => {
          const b = point(c);
          return !!b && close(b.x, a.x * k) && close(b.y, a.y * k);
        });
      }
      if ((m = p.prompt.match(/^A ([a-z ]+) is (\d+(?:\.\d+)?) ([a-z]+) (wide|tall|long)\. It is resized, and the new copy is (\d+(?:\.\d+)?) ([a-z]+) \4\. What is the scale factor, the number every length is multiplied by\?( Write it as a decimal\.)?$/))) {
        if (m[3] !== m[6]) return "the two lengths use different units";
        return decimalAnswer(p, Number(m[5]) / Number(m[2]), m[7]);
      }
      if ((m = p.prompt.match(/^A ([a-z ]+) is (\d+) ([a-z]+) (wide|tall|long)\. It is resized with a scale factor of (\S+)\. How \4 is the new copy, in ([a-z]+)\?$/))) {
        if (m[3] !== m[6]) return "the unit changes in the prompt";
        return wholeAnswer(p, Number(m[2]) * val(m[5]));
      }
      if ((m = p.prompt.match(/^A ([a-z ]+) is resized with a scale factor of (\S+)\. How does the new copy compare with the original\?$/))) {
        const k = val(m[2]);
        if (!Number.isFinite(k)) return "could not read the scale factor";
        const want = k > 1 ? "larger" : k < 1 ? "smaller" : "same";
        return onlyRight(p, (c) => {
          const kind = /larger/.test(c) ? "larger" : /smaller/.test(c) ? "smaller" : /same size/.test(c) ? "same" : "";
          return kind === want;
        });
      }
      if ((m = p.prompt.match(/^A dilation with its center at the origin takes point ([A-Z])(\(.*?\)) to ([A-Z])′(\(.*?\))\. What is the scale factor\?( Write it as a decimal\.)?$/))) {
        const a = point(m[2]);
        const b = point(m[4]);
        if (!a || !b || m[1] !== m[3] || !a.x || !a.y) return "could not read the points";
        const kx = b.x / a.x;
        if (!close(kx, b.y / a.y)) return "the image is not a dilation from the origin";
        return decimalAnswer(p, kx, m[5]);
      }
      if ((m = p.prompt.match(/^A dilation with its center at the origin and a scale factor of (\S+) takes point ([A-Z]) to ([A-Z])′(\(.*?\))\. What are the coordinates of ([A-Z])\?$/))) {
        const k = val(m[1]);
        const b = point(m[4]);
        if (!b || !k || m[2] !== m[3] || m[2] !== m[5]) return "could not read the prompt";
        return onlyRight(p, (c) => {
          const a = point(c);
          return !!a && close(a.x * k, b.x) && close(a.y * k, b.y);
        });
      }
      return "unread";
    },

    "pa-similar-triangles": (raw) => {
      // Glosses in brackets and the story lead come out, so a model sail reads as the triangle it is.
      const p = {
        ...raw,
        prompt: norm(raw.prompt)
          .replace(/ \([^()]*[a-z]{3}[^()]*\)(?=[ .,:?])/g, "")
          .replace(/^A (?:model sail|small flag|toy roof) ([A-Z]{3}) and (?:real sail|big flag|real roof) ([A-Z]{3}) are similar\. ([A-Z]) matches ([A-Z]), ([A-Z]) matches ([A-Z]), ([A-Z]) matches ([A-Z])\./, "Triangle $1 is similar to triangle $2, with $3 matching $4, $5 matching $6 and $7 matching $8.")
          .replace(/scale factor from ([A-Z]{3}) to ([A-Z]{3})/, "scale factor from triangle $1 to triangle $2"),
      };
      let m;
      if ((m = p.prompt.match(/^Triangle ([A-Z]{3}) has angles of (\d+)° and (\d+)°\. Triangle ([A-Z]{3}) has angles of (\d+)° and (\d+)°\. Are the two triangles similar\?$/))) {
        const one = [Number(m[2]), Number(m[3])];
        const two = [Number(m[5]), Number(m[6])];
        one.push(180 - one[0] - one[1]);
        two.push(180 - two[0] - two[1]);
        if (one[2] <= 0 || two[2] <= 0) return "a triangle's angles add to 180° or more";
        const similar = one.sort((a, b) => a - b).join() === two.sort((a, b) => a - b).join();
        return onlyRight(p, (c) => (similar ? /^Yes\b/.test(c) : /^No\b/.test(c)));
      }
      if ((m = p.prompt.match(MATCH))) {
        const [, T1, T2] = m;
        // Letter of T2 → its matching letter of T1.
        const toOne: Record<string, string> = {};
        for (const [a, b] of [[m[3], m[4]], [m[5], m[6]], [m[7], m[8]]]) toOne[b] = a;
        if (Object.keys(toOne).length !== 3 || [...T2].some((c) => !toOne[c]) || [...T1].some((c) => !Object.values(toOne).includes(c))) return "could not read the matching";
        const rest = m[9];
        const pairKey = (s: string, inTwo: boolean) => [...s].map((c) => (inTwo ? toOne[c] : c)).sort().join("");
        let r;
        if ((r = rest.match(/^Angle ([A-Z]) is (\d+)° and angle ([A-Z]) is (\d+)°\. What is the measure of angle ([A-Z]), in degrees\?$/))) {
          if (!T1.includes(r[1]) || !T1.includes(r[3]) || !T2.includes(r[5])) return "could not read the angles";
          const angle: Record<string, number> = { [r[1]]: Number(r[2]), [r[3]]: Number(r[4])};
          const third = [...T1].find((c) => angle[c] === undefined)!;
          angle[third] = 180 - Number(r[2]) - Number(r[4]);
          return expectAnswer(p, angle[toOne[r[5]]]);
        }
        if ((r = rest.match(/^([A-Z]{2}) = (\d+(?:\.\d+)?), ([A-Z]{2}) = (\d+(?:\.\d+)?) and ([A-Z]{2}) = (\d+(?:\.\d+)?)\. What is ([A-Z]{2})\?$/))) {
          const known: { key: string; inTwo: boolean; len: number }[] = [];
          for (const [s, v] of [[r[1], r[2]], [r[3], r[4]], [r[5], r[6]]]) {
            const inTwo = [...s].every((c) => T2.includes(c));
            if (!inTwo && ![...s].every((c) => T1.includes(c))) return "a side is in neither triangle";
            known.push({ key: pairKey(s, inTwo), inTwo, len: Number(v) });
          }
          const pairOne = known.find((k) => !k.inTwo && known.some((j) => j.inTwo && j.key === k.key));
          const pairTwo = pairOne && known.find((j) => j.inTwo && j.key === pairOne.key);
          if (!pairOne || !pairTwo) return "no pair of matching sides is given";
          const scale = pairTwo.len / pairOne.len;
          const targetInTwo = [...r[7]].every((c) => T2.includes(c));
          const targetKey = pairKey(r[7], targetInTwo);
          const base = known.find((k) => k.key === targetKey && k.inTwo !== targetInTwo);
          if (!base) return "the asked side's match is not given";
          return wholeAnswer(p, targetInTwo ? base.len * scale : base.len / scale);
        }
        if ((r = rest.match(/^([A-Z]{2}) = (\d+(?:\.\d+)?) and ([A-Z]{2}) = (\d+(?:\.\d+)?)\. What is the scale factor from triangle ([A-Z]{3}) to triangle ([A-Z]{3})\?( Write it as a decimal\.)?$/))) {
          if (r[5] !== T1 || r[6] !== T2) return "the scale factor runs the other way";
          if (![...r[1]].every((c) => T1.includes(c)) || ![...r[3]].every((c) => T2.includes(c))) return "could not read the sides";
          if (pairKey(r[1], false) !== pairKey(r[3], true)) return "the two sides do not match";
          return decimalAnswer(p, Number(r[4]) / Number(r[2]), r[7]);
        }
        return "unread";
      }
      if ((m = p.prompt.match(/^At the same time of day, a (\d+)-foot-tall ([a-z ]+) casts a shadow (\d+) feet long, and a ([a-z ]+) casts a shadow (\d+) feet long\. How tall is the ([a-z ]+), in feet\?$/))) {
        if (m[4] !== m[6]) return "the object changes in the prompt";
        return wholeAnswer(p, (Number(m[5]) * Number(m[1])) / Number(m[3]));
      }
      if ((m = p.prompt.match(/^At the same time of day, a (\d+)-foot-tall ([a-z ]+) casts a shadow (\d+) feet long\. A ([a-z ]+) nearby is (\d+) feet tall\. How long is the ([a-z ]+)'s shadow, in feet\?$/))) {
        if (m[4] !== m[6]) return "the object changes in the prompt";
        return wholeAnswer(p, (Number(m[5]) * Number(m[3])) / Number(m[1]));
      }
      if ((m = p.prompt.match(/^In triangle ([A-Z])([A-Z])([A-Z]), point ([A-Z]) is on side ([A-Z]{2}) and point ([A-Z]) is on side ([A-Z]{2}), so that ([A-Z]{2}) is parallel to ([A-Z]{2})\. ([A-Z]{2}) = (\d+), ([A-Z]{2}) = (\d+) and ([A-Z]{2}) = (\d+)\. What is ([A-Z]{2})\?$/))) {
        const [, A, B, C, D, sAB, E, sAC, sDE, sBC, sAD, ad, sAB2, ab, given, g, asked] = m;
        if (sAB !== A + B || sAC !== A + C || sDE !== D + E || sBC !== B + C || sAD !== A + D || sAB2 !== A + B) return "could not read the triangle";
        const k = Number(ab) / Number(ad);
        if (!(k > 1)) return "D is not between A and B";
        if (given === D + E && asked === B + C) return wholeAnswer(p, Number(g) * k);
        if (given === B + C && asked === D + E) return wholeAnswer(p, Number(g) / k);
        return "could not read which side is asked";
      }
      return "unread";
    },

    "pa-slope-intro": (raw) => {
      // Brackets and the trail or ramp story come out, so each card reads as the two-point or rise and run question it is.
      const things = "hiking trail|zip line|ski run|bike path|wheelchair ramp|roof";
      const p = {
        ...raw,
        prompt: norm(raw.prompt)
          .replace(/ \([^()]*[a-z]{3}[^()]*\)(?=[ .,:?])/g, "")
          .replace(new RegExp(`^A (?:${things}), drawn on a grid in meters, passes through (\\(.*?\\)) and (\\(.*?\\))\\. What is its slope\\?`), "What is the slope of the line through $1 and $2?")
          .replace(new RegExp(`^A (?:${things}), drawn on a grid, passes through (\\(.*?\\)) and (\\(.*?\\))\\. Going from left to right, what does it do\\?$`), "A line passes through $1 and $2. Reading from left to right, what does the line do?")
          .replace(new RegExp(`^A (?:${things}) goes (\\d+) meters? across and (rises|drops) (\\d+) meters?\\. What is its slope\\?`), (_w, r, v, h) => `Moving from one point on a line to another, you go ${r} units right and ${h} units ${v === "rises" ? "up" : "down"}. What is the slope of the line?`),
      };
      let m;
      if ((m = p.prompt.match(/^What is the slope of the line through (\(.*?\)) and (\(.*?\))\?( Write it as a decimal\.| Choose the fraction in lowest terms\.)?$/))) {
        const a = point(m[1]);
        const b = point(m[2]);
        if (!a || !b || a.x === b.x) return "could not read two points with different x";
        const slope = (b.y - a.y) / (b.x - a.x);
        if (p.type === "multiple-choice") {
          if (m[3] !== " Choose the fraction in lowest terms.") return "a choice card that does not say how to write the slope";
          return onlyRight(p, (c) => lowestTerms(c) && close(val(c), slope));
        }
        if (m[3] === " Choose the fraction in lowest terms.") return "a typed card that asks to choose";
        return decimalAnswer(p, slope, m[3]);
      }
      if ((m = p.prompt.match(/^Two slope triangles sit on one rising line\. The first has a vertical side of (\d+) and a horizontal side of (\d+)\. The second has a (horizontal|vertical) side of (\d+)\. How long is its (vertical|horizontal) side\?$/))) {
        if (m[3] === m[5]) return "asks for the side it gives";
        const slope = Number(m[1]) / Number(m[2]);
        return wholeAnswer(p, m[3] === "horizontal" ? Number(m[4]) * slope : Number(m[4]) / slope);
      }
      if ((m = p.prompt.match(/^A line has a slope of (\S+) and passes through (\(.*?\))\. The point \((-?\d+), y\) is also on the line\. What is y\?$/))) {
        const slope = val(m[1]);
        const a = point(m[2]);
        if (!a || !Number.isFinite(slope)) return "could not read the slope or point";
        return wholeAnswer(p, a.y + slope * (Number(m[3]) - a.x));
      }
      if ((m = p.prompt.match(/^A line passes through (\(.*?\)) and (\(.*?\))\. Reading from left to right, what does the line do\?$/))) {
        const a = point(m[1]);
        const b = point(m[2]);
        if (!a || !b || a.x === b.x) return "could not read two points with different x";
        const s = Math.sign((b.y - a.y) / (b.x - a.x));
        return onlyRight(p, (c) => (s > 0 ? /goes up/.test(c) : s < 0 ? /goes down/.test(c) : /level/.test(c)));
      }
      if ((m = p.prompt.match(/^Moving from one point on a line to another, you go (\d+) units? right and (\d+) units? (up|down)\. What is the slope of the line\?( Write it as a decimal\.)?$/))) {
        const rise = Number(m[2]) * (m[3] === "up" ? 1 : -1);
        return decimalAnswer(p, rise / Number(m[1]), m[4]);
      }
      return "unread";
    },
  };
}
