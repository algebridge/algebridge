import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** "3π/2", "π/4", "6π", "π" → the number in front of π (1.5, 0.25, 6, 1); anything else → null. */
function piCoef(text: string): number | null {
  const m = text.replace(/\s+/g, "").match(/^(\d*)π(?:\/(\d+))?$/);
  if (!m) return null;
  return (m[1] === "" ? 1 : Number(m[1])) / (m[2] ? Number(m[2]) : 1);
}

/** "76°" → 76; anything else → null. */
function degrees(text: string): number | null {
  const m = text.trim().match(/^(\d+(?:\.\d+)?)°$/);
  return m ? Number(m[1]) : null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;
  /** A rounded answer: the prompt's rounding must be the key's. */
  const rounded = (p: any, dp: number, want: number) => (p.decimalPlaces === dp ? expectAnswer(p, want) : `the prompt rounds to ${dp} places, the key has ${p.decimalPlaces}`);
  /** A non-whole answer must come with "Write it as a decimal." */
  const exact = (p: any, note: string | undefined, want: number) => {
    if (!Number.isInteger(Math.round(want * 1e9) / 1e9) && !note) return "a non-whole answer with no word on how to write it";
    return expectAnswer(p, want);
  };
  const piChoice = (p: any, want: number) => onlyRight(p, (c) => {
    const v = piCoef(c);
    return v !== null && close(v, want);
  });
  const degChoice = (p: any, want: number) => onlyRight(p, (c) => {
    const v = degrees(c);
    return v !== null && close(v, want);
  });

  return {
    "geo-circle-angles": (p) => {
      const t = p.prompt as string;
      let m;
      // Inscribed angle from its arc.
      if ((m = t.match(/^Points ([A-Z]), ([A-Z]) and ([A-Z]) lie on a circle\. Arc ([A-Z])([A-Z]), the arc that does not contain ([A-Z]), measures (\d+)°\. What is the measure of inscribed angle ([A-Z])([A-Z])([A-Z]), in degrees\?$/))) {
        const ends = [m[4], m[5]].sort().join("");
        if (m[9] !== m[6] || [m[8], m[10]].sort().join("") !== ends) return "the angle does not open onto the named arc";
        return expectAnswer(p, Number(m[7]) / 2);
      }
      // Arc from its inscribed angle.
      if ((m = t.match(/^Points ([A-Z]), ([A-Z]) and ([A-Z]) lie on a circle\. Inscribed angle ([A-Z])([A-Z])([A-Z]) measures (\d+)°\. What is the measure of arc ([A-Z])([A-Z]), the arc that does not contain ([A-Z]), in degrees\?$/))) {
        if (m[5] !== m[10] || [m[4], m[6]].sort().join("") !== [m[8], m[9]].sort().join("")) return "the arc is not the one the angle opens onto";
        return expectAnswer(p, 2 * Number(m[7]));
      }
      // Central and inscribed angles on one arc.
      if ((m = t.match(/^Points ([A-Z]), ([A-Z]) and ([A-Z]) lie on a circle with center O\. (Inscribed|Central) angle ([A-Z])([A-Z])([A-Z]) measures (\d+)°, and (central|inscribed) angle ([A-Z])([A-Z])([A-Z]) opens onto the same arc ([A-Z])([A-Z])\. What is the measure of angle ([A-Z])([A-Z])([A-Z])\?$/))) {
        const x = Number(m[8]);
        const givenInscribed = m[4] === "Inscribed";
        if (givenInscribed !== (m[9] === "central")) return "the two angles are of the same kind";
        const askedCentral = m[16] === "O";
        if (askedCentral !== givenInscribed) return "the question asks for the given angle";
        // The central angle is twice the inscribed angle on the same arc.
        return degChoice(p, givenInscribed ? 2 * x : x / 2);
      }
      // An angle inscribed on a diameter.
      if ((m = t.match(/^Segment ([A-Z])([A-Z]) is a diameter of a circle, and ([A-Z]) is another point on the circle\. Angle ([A-Z])([A-Z])([A-Z]) measures (\d+)°\. What is the measure of angle ([A-Z])([A-Z])([A-Z]), in degrees\?$/))) {
        const [A, B, C] = [m[1], m[2], m[3]];
        const givenAt = m[5];
        const x = Number(m[7]);
        const askedAt = m[9];
        if (![A, B].includes(givenAt)) return "the given angle is not at an end of the diameter";
        const angleAt: Record<string, number> = { [C]: 90, [givenAt]: x, [givenAt === A ? B : A]: 90 - x };
        if (!(askedAt in angleAt)) return "the asked angle is not in the triangle";
        return expectAnswer(p, angleAt[askedAt]);
      }
      // Tangent and radius: the distance to the center, or the tangent segment.
      if ((m = t.match(/^Line t is tangent to a circle with center O at point P\. Point Q is on line t, (\d+) (\w+) from P\. The radius of the circle is (\d+) \2\. How far is Q from the center O, in \2\?$/))) {
        return expectAnswer(p, Math.hypot(Number(m[1]), Number(m[3])));
      }
      if ((m = t.match(/^Line t is tangent to a circle with center O at point P\. Point Q is on line t, and Q is (\d+) (\w+) from the center O\. The radius of the circle is (\d+) \2\. How long is segment PQ, in \2\?$/))) {
        const [hyp, r] = [Number(m[1]), Number(m[3])];
        if (hyp <= r) return "Q would be inside the circle";
        return expectAnswer(p, Math.sqrt(hyp * hyp - r * r));
      }
      if ((m = t.match(/^Line t is tangent to a circle with center O at point P, and Q is a point on line t\. Angle POQ measures (\d+)°\. What is the measure of angle PQO, in degrees\?$/))) {
        return expectAnswer(p, 90 - Number(m[1]));
      }
      // Opposite angles of an inscribed quadrilateral.
      if ((m = t.match(/^Quadrilateral ([A-Z]{4}) is inscribed in a circle\. Angle ([A-Z]) measures (\d+)° and angle ([A-Z]) measures (\d+)°\. What is the measure of angle ([A-Z])\?$/))) {
        const L = m[1].split("");
        const known: Record<string, number> = { [m[2]]: Number(m[3]), [m[4]]: Number(m[5]) };
        const idx = L.indexOf(m[6]);
        if (idx < 0) return "the asked angle is not a corner";
        const opposite = L[(idx + 2) % 4];
        if (!(opposite in known)) return "the opposite angle is not given";
        return degChoice(p, 180 - known[opposite]);
      }
      return "unread";
    },

    "geo-arcs-sectors": (p) => {
      const t = p.prompt as string;
      let m;
      if ((m = t.match(/^A circle has a radius of (\d+) (\w+)\. Find the length of the arc cut off by a central angle of (\d+)°\. Use 3\.14 for π and round to the nearest tenth\.$/))) {
        return rounded(p, 1, (Number(m[3]) / 360) * 2 * 3.14 * Number(m[1]));
      }
      if ((m = t.match(/^A circle has a radius of (\d+) (\w+)\. Find the area of a sector with a central angle of (\d+)°\. Use 3\.14 for π and round to the nearest tenth\.$/))) {
        return rounded(p, 1, (Number(m[3]) / 360) * 3.14 * Number(m[1]) ** 2);
      }
      if ((m = t.match(/^A lawn sprinkler sprays water (\d+) ft out and turns through an angle of (\d+)°\. What area of lawn does it water, in square feet\? Use 3\.14 for π and round to the nearest tenth\.$/))) {
        return rounded(p, 1, (Number(m[2]) / 360) * 3.14 * Number(m[1]) ** 2);
      }
      if ((m = t.match(/^A round pizza has a radius of (\d+) inches\. [A-Z][a-z]+ cuts a slice with a (\d+)° angle at the center\. What is the area of the slice, in square inches\? Use 3\.14 for π and round to the nearest tenth\.$/))) {
        return rounded(p, 1, (Number(m[2]) / 360) * 3.14 * Number(m[1]) ** 2);
      }
      if ((m = t.match(/^The minute hand of a clock is (\d+) cm long\. How far does its tip travel in (\d+) minutes\? Use 3\.14 for π and round to the nearest tenth\.$/))) {
        // 60 minutes is one full turn.
        return rounded(p, 1, (Number(m[2]) / 60) * 2 * 3.14 * Number(m[1]));
      }
      if ((m = t.match(/^A circle has a radius of (\d+) (\w+)\. What is the length of the arc cut off by a central angle of (\d+)°\? Leave your answer in terms of π\.$/))) {
        return piChoice(p, (Number(m[3]) / 360) * 2 * Number(m[1]));
      }
      if ((m = t.match(/^A circle has a radius of (\d+) (\w+)\. What is the area of a sector with a central angle of (\d+)°\? Leave your answer in terms of π\.$/))) {
        return piChoice(p, (Number(m[3]) / 360) * Number(m[1]) ** 2);
      }
      if ((m = t.match(/^An arc of a circle with a radius of (\d+) (\w+) has a length of (\S+) \2\. What is the measure of its central angle, in degrees\?$/))) {
        const k = piCoef(m[3]);
        if (k === null) return "could not read the arc length";
        return expectAnswer(p, (k / (2 * Number(m[1]))) * 360);
      }
      if ((m = t.match(/^A sector of a circle with a radius of (\d+) (\w+) has an area of (\S+) square \w+\. What is the measure of its central angle, in degrees\?$/))) {
        const k = piCoef(m[3]);
        if (k === null) return "could not read the area";
        return expectAnswer(p, (k / Number(m[1]) ** 2) * 360);
      }
      if ((m = t.match(/^A sector with a central angle of (\d+)° has an arc length of (\S+) (\w+)\. What is the radius of the circle, in \3\?$/))) {
        const k = piCoef(m[2]);
        if (k === null) return "could not read the arc length";
        // arc = (angle/360) · 2πr.
        return expectAnswer(p, (k * 360) / (2 * Number(m[1])));
      }
      return "unread";
    },

    "geo-radians": (p) => {
      const t = p.prompt as string;
      let m;
      if ((m = t.match(/^Convert (\d+)° to radians\. Leave your answer in terms of π\.$/))) return piChoice(p, Number(m[1]) / 180);
      if ((m = t.match(/^Convert (\d+)° to radians\. Use 3\.14 for π and round to the nearest hundredth\.$/))) return rounded(p, 2, (Number(m[1]) * 3.14) / 180);
      if ((m = t.match(/^Convert (\d+(?:\.\d+)?) radians to degrees\. Use 3\.14 for π and round to the nearest tenth\.$/))) return rounded(p, 1, (Number(m[1]) * 180) / 3.14);
      if ((m = t.match(/^Convert (\S+) radians to degrees\.$/))) {
        const k = piCoef(m[1]);
        if (k === null) return "could not read the angle";
        return expectAnswer(p, k * 180);
      }
      if ((m = t.match(/^An arc of a circle with a radius of (\d+) (\w+) has a length of (\d+) \2\. What is the radian measure of its central angle\?( Write it as a decimal\.)?$/))) {
        return exact(p, m[4], Number(m[3]) / Number(m[1]));
      }
      if ((m = t.match(/^A central angle of (\d+(?:\.\d+)?) radians sits in a circle with a radius of (\d+) (\w+)\. How long is the arc it cuts off, in \3\?( Write it as a decimal\.)?$/))) {
        return exact(p, m[4], Number(m[1]) * Number(m[2]));
      }
      if ((m = t.match(/^A central angle of (\d+(?:\.\d+)?) radians cuts off an arc (\d+(?:\.\d+)?) (\w+) long\. What is the radius of the circle, in \3\?$/))) {
        return exact(p, undefined, Number(m[2]) / Number(m[1]));
      }
      if ((m = t.match(/^A circle has a radius of (\d+) (\w+)\. How long is the arc cut off by a central angle of (\S+) radians\? Leave your answer in terms of π\.$/))) {
        const k = piCoef(m[3]);
        if (k === null) return "could not read the angle";
        return piChoice(p, Number(m[1]) * k);
      }
      if ((m = t.match(/^A sector of a circle with a radius of (\d+) (\w+) has a central angle of (\d+(?:\.\d+)?) radians\. What is its area, in square \w+\?( Write it as a decimal\.)?$/))) {
        return exact(p, m[4], 0.5 * Number(m[1]) ** 2 * Number(m[3]));
      }
      return "unread";
    },
  };
}
