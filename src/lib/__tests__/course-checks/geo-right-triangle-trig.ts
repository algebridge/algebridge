import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** One kind of minus, single spaces. */
const norm = (t: string) => t.replace(/[−–]/g, "-").replace(/\s+/g, " ").trim();

const RAD = Math.PI / 180;

/** "7√2" → 7√2, "√3" → √3, "12" → 12, "3/5" → 0.6; anything else → NaN. */
function val(t: string): number {
  const s = norm(t).replace(/\s/g, "");
  let m;
  if ((m = s.match(/^(\d+)\/(\d+)$/))) return Number(m[1]) / Number(m[2]);
  if ((m = s.match(/^(\d*)√(\d+)$/))) return (m[1] === "" ? 1 : Number(m[1])) * Math.sqrt(Number(m[2]));
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
  return NaN;
}

/** A radical written in simplest form: nothing but 1 left as a square factor under the root. */
function simplest(t: string): boolean {
  const m = norm(t).replace(/\s/g, "").match(/√(\d+)$/);
  if (!m) return true;
  const n = Number(m[1]);
  for (let d = 2; d * d <= n; d++) if (n % (d * d) === 0) return false;
  return n > 1;
}

/** A fraction in lowest terms (or not a fraction at all). */
function lowest(t: string): boolean {
  const m = norm(t).match(/^(\d+)\/(\d+)$/);
  if (!m) return true;
  let [a, b] = [Number(m[1]), Number(m[2])];
  while (b) [a, b] = [b, a % b];
  return a === 1;
}

const key2 = (s: string) => [...s].sort().join("");

/**
 * A right triangle with acute corners P, Q and the right angle at R, solved
 * from what is known: one acute angle plus one side, or two sides.
 */
function solve(P: string, Q: string, R: string, angles: Record<string, number>, sides: Record<string, number>) {
  const a0 = sides[key2(Q + R)]; // opposite P
  const b0 = sides[key2(P + R)]; // opposite Q
  const c0 = sides[key2(P + Q)];
  let angP: number | undefined = angles[P] ?? (angles[Q] !== undefined ? 90 - angles[Q] : undefined);
  let a: number, b: number, c: number;
  if (angP !== undefined) {
    const s = Math.sin(angP * RAD);
    const co = Math.cos(angP * RAD);
    c = c0 ?? (a0 !== undefined ? a0 / s : b0 / co);
    a = c * s;
    b = c * co;
  } else {
    if (c0 === undefined) c = Math.hypot(a0, b0);
    else c = c0;
    a = a0 ?? Math.sqrt(c * c - b0 * b0);
    b = b0 ?? Math.sqrt(c * c - a0 * a0);
    angP = Math.atan2(a, b) / RAD;
  }
  if (![a, b, c, angP].every(Number.isFinite)) return null;
  const side: Record<string, number> = { [key2(Q + R)]: a, [key2(P + R)]: b, [key2(P + Q)]: c };
  const angle: Record<string, number> = { [P]: angP, [Q]: 90 - angP };
  return { side, angle };
}

/** Opposite, adjacent and hypotenuse names for acute angle V in triangle with corners vs, right angle at R. */
function namesFor(V: string, vs: string[], R: string) {
  const W = vs.find((x) => x !== V && x !== R)!;
  return { opp: key2(W + R), adj: key2(V + R), hyp: key2(V + W) };
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;

  /** A numeric card or a choice card, whichever it is, against the exact length. */
  const length = (p: any, want: number) =>
    p.type === "multiple-choice" ? onlyRight(p, (c) => close(val(c), want) && simplest(c)) : expectAnswer(p, want);

  return {
    "geo-special-right-triangles": (p) => {
      const s = norm(p.prompt).replace(/ \((?:the longest side|corner to opposite corner|two equal legs|three equal sides)\)/g, "");
      let m;
      const LAD = /^A ladder leans against a wall\. Ladder, wall and ground make a 30-60-90 triangle, with the ladder meeting the ground at 60°\. (.*)$/;
      if ((m = s.match(LAD))) {
        const q = m[1];
        let r;
        // The ladder is the hypotenuse; the foot is at 60° to the ground, so foot = ladder cos 60° and height = ladder sin 60°.
        if ((r = q.match(/^Its foot is (\d+) (\w+) from the wall\. How long is the ladder, in \2\?$/))) return length(p, Number(r[1]) / Math.cos(60 * RAD));
        if ((r = q.match(/^Its foot is (\d+) (\w+) from the wall\. How high up the wall does it reach, in \2\?$/))) return length(p, (Number(r[1]) / Math.cos(60 * RAD)) * Math.sin(60 * RAD));
        if ((r = q.match(/^The ladder is (\d+) (\w+) long\. How far is its foot from the wall, in \2\?$/))) return length(p, Number(r[1]) * Math.cos(60 * RAD));
        if ((r = q.match(/^The ladder is (\d+) (\w+) long\. How high up the wall does it reach, in \2\?$/))) return length(p, Number(r[1]) * Math.sin(60 * RAD));
        if ((r = q.match(/^Its top reaches (\d+(?:√3)?) (\w+) up the wall\. How (long is the ladder|far is its foot from the wall), in \2\?$/))) {
          const ladderLen = val(r[1]) / Math.sin(60 * RAD);
          return length(p, r[3] === "long is the ladder" ? ladderLen : ladderLen * Math.cos(60 * RAD));
        }
        return "unread";
      }
      if ((m = s.match(/^A right triangle has two 45° angles, and each leg is (\d+) (\w+) long\. How long is the hypotenuse, in \2\?$/))) return length(p, Number(m[1]) / Math.cos(45 * RAD));
      if ((m = s.match(/^A square patio has sides of (\d+) (\w+)\. How long is its diagonal, in \2\?$/))) return length(p, Math.hypot(Number(m[1]), Number(m[1])));
      if ((m = s.match(/^In an isosceles right triangle, the hypotenuse is (\d+(?:√2)?) (\w+) long\. How long is each leg, in \2\?$/))) return length(p, val(m[1]) * Math.sin(45 * RAD));
      if ((m = s.match(/^A square window has a diagonal of (\d+(?:√2)?) (\w+)\. How long is each side, in \2\?$/))) return length(p, val(m[1]) * Math.sin(45 * RAD));
      if ((m = s.match(/^In a 30-60-90 triangle, the shorter leg \(across from the 30° angle\) is (\d+) (\w+) long\. How long is the (hypotenuse|longer leg), in \2\?$/))) {
        const sh = Number(m[1]);
        return length(p, m[3] === "hypotenuse" ? sh / Math.sin(30 * RAD) : sh / Math.tan(30 * RAD));
      }
      if ((m = s.match(/^In a 30-60-90 triangle, the hypotenuse is (\d+) (\w+) long\. How long is the (shorter|longer) leg \(across from the (30|60)° angle\), in \2\?$/))) {
        if ((m[3] === "shorter") !== (m[4] === "30")) return "the leg and its angle disagree";
        return length(p, Number(m[1]) * Math.sin(Number(m[4]) * RAD));
      }
      if ((m = s.match(/^In a 30-60-90 triangle, the longer leg \(across from the 60° angle\) is (\d+(?:√3)?) (\w+) long\. How long is the (hypotenuse|shorter leg), in \2\?$/))) {
        const L = val(m[1]);
        return length(p, m[3] === "hypotenuse" ? L / Math.sin(60 * RAD) : L * Math.tan(30 * RAD));
      }
      if ((m = s.match(/^A sign is an equilateral triangle, each (\d+) (\w+) long\. How tall is it, measured from one corner straight down to the middle of the opposite side, in \2\?$/))) {
        const side = Number(m[1]);
        // Height from the side and half the base, by Pythagoras.
        return length(p, Math.sqrt(side * side - (side / 2) ** 2));
      }
      return "unread";
    },

    "geo-trig-ratios": (p) => {
      let s = norm(p.prompt);
      let m;
      // A real setting (ladder or kite string) says the same thing as "In right triangle XYZ with the right angle at Z".
      if ((m = s.match(/^(?:Ladder ([A-Z])([A-Z]) leans on a wall, foot \1, top \2\. ([A-Z]) is the ground below \2\.|Kite string ([A-Z])([A-Z]) runs from \4 on the ground to kite \5\. ([A-Z]) is the ground below \5\.) /))) {
        const [a, b, c] = m[1] ? [m[1], m[2], m[3]] : [m[4], m[5], m[6]];
        s = `In right triangle ${a}${b}${c} with the right angle at ${c}, ` + s.slice(m[0].length);
        s = s.replace(/^(.*), Which ratio/, "$1, which ratio").replace(/ \((?:ft|m)\)(?=\. )/, "");
      }
      // Plain-word reminders of what the ratios mean: check each one says the right thing, then drop it.
      const HYP = "hypotenuse, the longest side";
      const glossOf = (fn: string, X: string) => (fn === "sin" ? `side across from ${X} ÷ ${HYP}` : fn === "cos" ? `side next to ${X} ÷ ${HYP}` : `side across from ${X} ÷ side next to ${X}`);
      if ((m = s.match(/What is (sin|cos|tan) ([A-Z]) \((.*?)\)\?/))) {
        if (m[3] !== glossOf(m[1], m[2])) return "the reminder does not say what " + m[1] + " means";
        s = s.replace(m[0], `What is ${m[1]} ${m[2]}?`);
      }
      s = s.replace(" (Sine is the side across from the angle divided by the hypotenuse; cosine uses the side next to the angle.)", "");
      s = s.replace(" (sine and cosine are side ratios in a right triangle)", "");
      s = s.replace(" (sin is across ÷ hypotenuse, cos is next to ÷ hypotenuse, tan is across ÷ next to.)", "");
      if ((m = s.match(/^(sin|cos) (\d+)° = (sin|cos) x°, where x is between 0 and 90\. What is x\?$/))) {
        const f = (fn: string, d: number) => (fn === "sin" ? Math.sin(d * RAD) : Math.cos(d * RAD));
        const target = f(m[1], Number(m[2]));
        const xs: number[] = [];
        for (let x = 1; x < 90; x++) if (Math.abs(f(m[3], x) - target) < 1e-9) xs.push(x);
        if (xs.length !== 1) return `${xs.length} values of x fit`;
        return expectAnswer(p, xs[0]);
      }
      if ((m = s.match(/^In right triangle ([A-Z])([A-Z])([A-Z]) with the right angle at \3, which ratio equals ([A-Z]{2})\/([A-Z]{2})\?$/))) {
        const vs = [m[1], m[2], m[3]];
        const R = m[3];
        const top = key2(m[4]);
        const bottom = key2(m[5]);
        return onlyRight(p, (c) => {
          const t = c.match(/^(sin|cos|tan) ([A-Z])$/);
          if (!t || t[2] === R || !vs.includes(t[2])) return false;
          const n = namesFor(t[2], vs, R);
          const [u, d] = t[1] === "sin" ? [n.opp, n.hyp] : t[1] === "cos" ? [n.adj, n.hyp] : [n.opp, n.adj];
          return u === top && d === bottom;
        });
      }
      if ((m = s.match(/^In right triangle ([A-Z])([A-Z])([A-Z]) with the right angle at \3, (.+)\. What is (sin|cos|tan) ([A-Z])\?( Write it as a fraction in lowest terms\.)?$/))) {
        const [P, Q, R] = [m[1], m[2], m[3]];
        const vs = [P, Q, R];
        const sides: Record<string, number> = {};
        const given = m[4].match(/^(sin|cos) ([A-Z]) = (\d+)\/(\d+)$/);
        if (given) {
          const n = namesFor(given[2], vs, R);
          const [top, hyp] = [Number(given[3]), Number(given[4])];
          sides[n.hyp] = hyp;
          sides[given[1] === "sin" ? n.opp : n.adj] = top;
        } else {
          for (const part of m[4].split(/, | and /)) {
            const t = part.match(/^([A-Z]{2}) = (\d+)$/);
            if (!t) return "unread";
            sides[key2(t[1])] = Number(t[2]);
          }
          const all = [key2(Q + R), key2(P + R), key2(P + Q)];
          if (all.every((k) => sides[k] !== undefined) && sides[all[0]] ** 2 + sides[all[1]] ** 2 !== sides[all[2]] ** 2) return "the three sides are not a right triangle";
        }
        const tri = solve(P, Q, R, {}, sides);
        if (!tri) return "could not solve the triangle";
        if (m[6] === R) return "asks about the right angle";
        const n = namesFor(m[6], vs, R);
        const [u, d] = m[5] === "sin" ? [n.opp, n.hyp] : m[5] === "cos" ? [n.adj, n.hyp] : [n.opp, n.adj];
        const want = tri.side[u] / tri.side[d];
        if (p.type === "multiple-choice") return onlyRight(p, (c) => close(val(c), want) && lowest(c));
        return expectAnswer(p, want);
      }
      return "unread";
    },

    "geo-solving-right-triangles": (p) => {
      const s = norm(p.prompt);
      let m;
      if ((m = s.match(/^In right triangle ([A-Z])([A-Z])([A-Z]) with the right angle at \3, (.+)\. (?:Find (.+)\. Round to the nearest (tenth|degree)\.|Which equation gives ([A-Z]{2})\?)$/))) {
        const [P, Q, R] = [m[1], m[2], m[3]];
        const angles: Record<string, number> = {};
        const sides: Record<string, number> = {};
        for (const part of m[4].split(" and ")) {
          let t;
          if ((t = part.match(/^angle ([A-Z]) = (\d+)°$/))) angles[t[1]] = Number(t[2]);
          else if ((t = part.match(/^([A-Z]{2}) = (\d+)$/))) sides[key2(t[1])] = Number(t[2]);
          else return "unread";
        }
        const tri = solve(P, Q, R, angles, sides);
        if (!tri) return "could not solve the triangle";
        if (m[7]) {
          const want = tri.side[key2(m[7])];
          return onlyRight(p, (c) => {
            const t = c.match(/^([A-Z]{2}) = (\d+)( \/ | )(sin|cos|tan) (\d+)°$/);
            if (!t || key2(t[1]) !== key2(m[7])) return false;
            const fv = t[4] === "sin" ? Math.sin(Number(t[5]) * RAD) : t[4] === "cos" ? Math.cos(Number(t[5]) * RAD) : Math.tan(Number(t[5]) * RAD);
            const got = t[3] === " / " ? Number(t[2]) / fv : Number(t[2]) * fv;
            return close(got, want);
          });
        }
        const target = m[5];
        let t;
        if ((t = target.match(/^the measure of angle ([A-Z])$/))) {
          if (m[6] !== "degree" || p.decimalPlaces !== 0) return "an angle should be rounded to the nearest degree";
          return expectAnswer(p, tri.angle[t[1]]);
        }
        if ((t = target.match(/^([A-Z]{2})$/))) {
          if (m[6] !== "tenth" || p.decimalPlaces !== 1) return "a side should be rounded to the nearest tenth";
          return expectAnswer(p, tri.side[key2(t[1])]);
        }
        return "unread";
      }
      // Stories: each one is a right triangle with the ground as one leg.
      if ((m = s.match(/^An? (\d+)-foot ladder leans against a wall\. It makes a (\d+)° angle with the level ground\. How high up the wall does the top of the ladder reach\? Round to the nearest tenth of a foot\.$/)))
        return expectAnswer(p, Number(m[1]) * Math.sin(Number(m[2]) * RAD));
      if ((m = s.match(/^The angle of elevation of the sun \(the angle between its rays and the ground\) is (\d+)°, and a flagpole casts a shadow (\d+) meters long on flat ground\. How tall is the flagpole\? Round to the nearest tenth of a meter\.$/)))
        return expectAnswer(p, Number(m[2]) * Math.tan(Number(m[1]) * RAD));
      if ((m = s.match(/^From the top of a cliff (\d+) meters above the water, the angle of depression \(looking down from level\) to a boat is (\d+)°\. How far is the boat from the base of the cliff\? Round to the nearest tenth of a meter\.$/)))
        // The angle at the cliff top between the cliff face and the line of sight is 90° minus the depression.
        return expectAnswer(p, Number(m[1]) * Math.tan((90 - Number(m[2])) * RAD));
      if ((m = s.match(/^A drone hovers (\d+) meters above flat ground\. Its angle of depression \(looking down from level\) to a car is (\d+)°\. How far is the car from the spot on the ground below the drone\? Round to the nearest tenth of a meter\.$/)))
        return expectAnswer(p, Number(m[1]) * Math.tan((90 - Number(m[2])) * RAD));
      if ((m = s.match(/^A ramp rises (\d+) feet over a level distance of (\d+) feet\. What angle does the ramp make with the ground\? Round to the nearest degree\.$/)))
        return expectAnswer(p, Math.atan2(Number(m[1]), Number(m[2])) / RAD);
      if ((m = s.match(/^(\w+) flies a kite on a string (\d+) meters long, pulled tight\. The string makes a (\d+)° angle with the level ground\. How high is the kite above \1's hand\? Round to the nearest tenth of a meter\.$/)))
        return expectAnswer(p, Number(m[2]) * Math.sin(Number(m[3]) * RAD));
      if ((m = s.match(/^(\w+) stands on level ground (\d+) meters from the base of a building that is (\d+) meters tall\. What is the angle of elevation \(looking up from level\) from \1 to the top of the building\? Round to the nearest degree\.$/)))
        return expectAnswer(p, Math.atan2(Number(m[3]), Number(m[2])) / RAD);
      if ((m = s.match(/^A wheelchair ramp rises (\d+) feet and makes a (\d+)° angle with the ground\. How long is the ramp\? Round to the nearest tenth of a foot\.$/)))
        return expectAnswer(p, Number(m[1]) / Math.sin(Number(m[2]) * RAD));
      if ((m = s.match(/^An? (\d+)-foot ladder leans against a wall and makes a (\d+)° angle with the level ground\. How far is the foot of the ladder from the wall\? Round to the nearest tenth of a foot\.$/)))
        return expectAnswer(p, Number(m[1]) * Math.cos(Number(m[2]) * RAD));
      if ((m = s.match(/^A guy wire is tied to the top of an? (\d+)-meter pole and pulled tight to the ground\. It makes a (\d+)° angle with the ground\. How long is the wire\? Round to the nearest tenth of a meter\.$/)))
        return expectAnswer(p, Number(m[1]) / Math.sin(Number(m[2]) * RAD));
      if ((m = s.match(/^The foot of an? (\d+)-foot ladder is (\d+) feet from a wall\. What angle does the ladder make with the level ground\? Round to the nearest degree\.$/)))
        return expectAnswer(p, Math.acos(Number(m[2]) / Number(m[1])) / RAD);
      return "unread";
    },
  };
}
