import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Lesson videos for Geometry Unit 7, sourced November 23, 2026 the same way
 * as src/data/algebra2/videos.ts: found by a live YouTube search, channel on
 * the trusted list, oEmbed returned 200 with that author, and the watch page
 * carried "playableInEmbed":true with lengthSeconds between 60 and 900.
 * Titles are YouTube's own minus the channel name and Khan Academy's
 * breadcrumb. No id is used anywhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "geo-circle-angles": {
    id: "geo-circle-angles-v",
    title: "Circle Theorems involving Angle Measures, Inscribed Angles, Intersecting Chords, Secants & Tangents",
    channel: "Mario's Math Tutoring",
    duration: "5:30",
    youtubeId: "XckhcRlr4w8",
  },
  "geo-arcs-sectors": {
    id: "geo-arcs-sectors-v",
    title: "Arc Length and Area of a Sector Given Central Angle (Using Proportions)",
    channel: "Mario's Math Tutoring",
    duration: "6:46",
    youtubeId: "4nG0LCZsci0",
  },
  "geo-radians": {
    id: "geo-radians-v",
    title: "Radians as ratio of arc length to radius",
    channel: "Khan Academy",
    duration: "6:40",
    youtubeId: "9qrx0aqyhS8",
  },
};

/* Points on a circle of radius 40 centered at (50, 50), for the pictures. */
const A230: [number, number] = [24.29, 19.36]; // 230°
const B310: [number, number] = [75.71, 19.36]; // 310°
const ONE_RADIAN: [number, number] = [71.61, 83.66]; // 57.3°, one radian from the x-axis

export const extras: CourseExtras = {
  examples: {
    "geo-circle-angles": [
      {
        kind: "Inscribed angle from its arc",
        plan: "The corner of angle ABC sits on the circle, so it is an inscribed angle. We know the arc it opens onto, so the plan is to take half of that arc.",
        card: { type: "numeric", prompt: "You stand at B on the edge of a round pond. Posts A and C are on the edge too, and the arc from A to C that skips you measures 136°. How wide is your viewing angle ABC (an inscribed angle), in degrees?", answer: 68 },
        steps: [
          { work: "angle ABC opens onto arc AC = 136°", why: "The two sides of angle ABC cut the circle at A and C, and the part of the circle between them, away from B, is the arc it opens onto." },
          { work: "inscribed angle = arc ÷ 2", why: "An angle with its corner on the circle sees its arc from farther away than the center does, and it always comes out half as big as the arc." },
          { work: "136° ÷ 2 = 68°", why: "Half of 136 is 68, so the inscribed angle is 68°." },
        ],
        answer: "68°",
        check: "Double back: 2 × 68° = 136°, the arc. A central angle on the same arc would be 136°, twice the inscribed angle, as it should be.",
      },
      {
        kind: "Central angle from an inscribed angle",
        plan: "Angle PQR has its corner on the circle and angle POR has its corner at the center, and both open onto arc PR. The plan: find the arc from the inscribed angle, then the central angle equals the arc.",
        card: { type: "multiple-choice", prompt: "A round stage has center O. Spotlights at P and R and a camera at Q are on its edge. The camera's angle PQR measures 41°. What does the angle POR at the center measure?", answer: "82°", choices: ["82°", "41°", "139°", "278°"] },
        steps: [
          { work: "arc PR = 2 × 41° = 82°", why: "An inscribed angle is half of its arc, so the arc is twice the inscribed angle." },
          { work: "angle POR = arc PR", why: "A central angle has its corner at the center, and its measure is the same as the arc it cuts off." },
          { work: "angle POR = 82°", why: "So the central angle is twice the inscribed angle on the same arc." },
        ],
        answer: "82°",
        check: "Halve the central angle: 82° ÷ 2 = 41°, the inscribed angle we were given. The angle at the center is the bigger one, which fits.",
      },
      {
        kind: "Angle inscribed on a diameter",
        plan: "DE is a diameter and F is on the circle, so triangle DEF has a right angle at F. The plan: use that 90° and the 33° angle with the triangle's angle sum.",
        card: { type: "numeric", prompt: "DE is a straight road through the center of a round park (a diameter). A fountain F is on the park's edge. Angle FDE measures 33°. What does angle DEF measure, in degrees?", answer: 57 },
        steps: [
          { work: "angle DFE opens onto a half circle, an arc of 180°", why: "A diameter cuts the circle into two halves, so the angle at F opens onto an arc of 180°." },
          { work: "angle DFE = 180° ÷ 2 = 90°", why: "An inscribed angle is half its arc, so any angle inscribed on a diameter is a right angle." },
          { work: "angle DEF = 180° − 90° − 33° = 57°", why: "The three angles of a triangle add to 180°, so take away the two we know." },
        ],
        answer: "57°",
        check: "Add the three angles: 33° + 90° + 57° = 180°, so the triangle is complete. The two acute angles add to 90°, as in any right triangle.",
      },
      {
        kind: "Tangent and radius: a missing length",
        plan: "A tangent line touches the circle at P, and the radius OP meets it at a right angle. The plan: O, P and Q form a right triangle, so use the Pythagorean theorem to find OQ.",
        card: { type: "numeric", prompt: "A straight path (line t) just touches a round fountain at P, which makes the path a tangent. The fountain's radius is 5 meters. A bench Q on the path is 12 meters from P. How far is Q from the center O?", answer: 13 },
        steps: [
          { work: "angle OPQ = 90°", why: "A tangent is perpendicular to the radius drawn to the point where it touches, so the angle at P is a right angle." },
          { work: "OQ² = 5² + 12² = 25 + 144 = 169", why: "OP and PQ are the legs of the right triangle, and OQ, across from the right angle, is the hypotenuse." },
          { work: "OQ = √169 = 13 meters", why: "Take the square root to undo the square. 13 × 13 = 169." },
        ],
        answer: "13 meters",
        check: "OQ = 13 is longer than both legs, 5 and 12, as the hypotenuse must be, and 5² + 12² = 13² holds exactly.",
      },
      {
        kind: "Opposite angles of an inscribed quadrilateral",
        plan: "WXYZ is inscribed in a circle, so its opposite angles add to 180°. Going around W, X, Y, Z, the angle across from Z is X. The plan: subtract angle X from 180°.",
        card: { type: "multiple-choice", prompt: "A garden bed WXYZ has its four corners on the edge of a round pond (an inscribed quadrilateral). Angle W is 64° and angle X is 101°. What is angle Z?", answer: "79°", choices: ["79°", "101°", "116°", "195°"] },
        steps: [
          { work: "Z is opposite X", why: "Walking around the quadrilateral W, X, Y, Z, each corner's opposite is two steps away, so Z faces X." },
          { work: "angle Z + angle X = 180°", why: "Opposite angles of a quadrilateral inscribed in a circle open onto arcs that make the whole circle, 360°, so the angles add to half of that." },
          { work: "angle Z = 180° − 101° = 79°", why: "Subtract the known angle from 180° to get its partner." },
        ],
        answer: "79°",
        check: "Angle Y is 180° − 64° = 116°. All four angles: 64° + 101° + 116° + 79° = 360°, the angle sum of any quadrilateral.",
      },
      {
        kind: "Tangent and radius: a missing angle",
        plan: "The radius OP meets the tangent line at a right angle, so triangle OPQ has a 90° angle at P. The plan: subtract the two known angles from 180°.",
        card: { type: "numeric", prompt: "A straight path (line t) just touches a round fountain at P, which makes the path a tangent. O is the fountain's center and Q is on the path. Angle POQ is 58°. What is angle PQO, in degrees?", answer: 32 },
        steps: [
          { work: "angle OPQ = 90°", why: "A tangent meets the radius at the point of tangency at a right angle." },
          { work: "angle PQO = 180° − 90° − 58°", why: "The angles of triangle OPQ add to 180°, and two of them are known." },
          { work: "angle PQO = 32°", why: "180 − 90 − 58 = 32, so the angle at Q is 32°." },
        ],
        answer: "32°",
        check: "The two acute angles of a right triangle add to 90°: 58° + 32° = 90°.",
      },
    ],

    "geo-arcs-sectors": [
      {
        kind: "Arc length with 3.14",
        plan: "A 120° angle takes 120/360 of the circle, so the arc is that fraction of the circumference. The plan: find 2πr with 3.14, take the fraction, then round.",
        card: { type: "numeric", prompt: "A circle has a radius of 9 cm. How long is the arc (a piece of its edge) cut off by a central angle (corner at the center) of 120°? Use 3.14 for π and round to the nearest tenth.", answer: 18.8, decimalPlaces: 1 },
        steps: [
          { work: "120/360 = 1/3", why: "A full turn is 360°, so a 120° angle cuts off one third of the circle." },
          { work: "C = 2 × 3.14 × 9 = 56.52", why: "The distance all the way around is the circumference, 2πr, with 3.14 for π as the problem says." },
          { work: "arc = 1/3 × 56.52 = 18.84", why: "The arc is the same fraction of the circumference as the angle is of 360°." },
          { work: "18.84 ≈ 18.8 cm", why: "The hundredths digit is 4, less than 5, so the tenths digit stays 8." },
        ],
        answer: "18.8 cm",
        check: "Three of these arcs would go all the way around: 3 × 18.84 = 56.52, the full circumference.",
      },
      {
        kind: "Arc length in terms of π",
        plan: "We need the arc for a 45° angle and should keep π as a symbol. The plan: find the circumference 2πr, then take 45/360 of it.",
        card: { type: "multiple-choice", prompt: "A circle has a radius of 10 meters. How long is the arc (a piece of its edge) cut off by a central angle (corner at the center) of 45°? Leave your answer in terms of π.", answer: "5π/2", choices: ["5π/2", "25π/2", "5π/4", "20π"] },
        steps: [
          { work: "45/360 = 1/8", why: "45° is one eighth of a full 360° turn." },
          { work: "C = 2π × 10 = 20π", why: "The circumference is 2πr. Keeping π as a symbol means no rounding at all." },
          { work: "arc = 1/8 × 20π = 20π/8 = 5π/2", why: "Take one eighth of the circumference and reduce 20/8 to 5/2." },
        ],
        answer: "5π/2 meters",
        check: "5π/2 is about 7.85 meters, and 8 of those make 62.8, which is 20π. The arc is a small piece, as a 45° angle should give.",
      },
      {
        kind: "Sector area with 3.14",
        plan: "A slice of pizza is a sector. A 45° angle takes 45/360 of the whole pizza. The plan: find the whole area πr² with 3.14, take that fraction, then round.",
        card: { type: "numeric", prompt: "A round pizza has a radius of 8 inches. Maya cuts a slice with a 45° angle at the center. What is the area of the slice, in square inches? Use 3.14 for π and round to the nearest tenth.", answer: 25.1, decimalPlaces: 1 },
        steps: [
          { work: "45/360 = 1/8", why: "The slice's angle is 45° out of a full 360°, so it is one eighth of the pizza." },
          { work: "A = 3.14 × 8² = 3.14 × 64 = 200.96", why: "The area of the whole circle is πr². Square the radius first, then multiply." },
          { work: "slice = 1/8 × 200.96 = 25.12", why: "The slice gets the same fraction of the area as its angle is of 360°." },
          { work: "25.12 ≈ 25.1 square inches", why: "The hundredths digit is 2, so the tenths digit stays 1." },
        ],
        answer: "25.1 square inches",
        check: "Eight equal slices make the whole pizza: 8 × 25.12 = 200.96, the full area.",
      },
      {
        kind: "Sector area in terms of π",
        plan: "We need the area of a 150° sector and should keep π. The plan: find the whole area πr², then take 150/360 of it.",
        card: { type: "multiple-choice", prompt: "A round garden has a radius of 6 feet. A path splits it so one bed has a 150° angle at the center. What is that bed's area, in square feet? Leave your answer in terms of π.", answer: "15π", choices: ["15π", "5π", "36π", "30π"] },
        steps: [
          { work: "150/360 = 5/12", why: "Reduce the fraction of the full turn by dividing top and bottom by 30." },
          { work: "A = π × 6² = 36π", why: "The whole circle's area is πr², and 6² is 36." },
          { work: "sector = 5/12 × 36π = 15π", why: "36 ÷ 12 = 3 and 3 × 5 = 15, so the sector is 15π square feet." },
        ],
        answer: "15π square feet",
        check: "150° is a bit less than half a turn, and 15π is a bit less than half of 36π, which is 18π.",
      },
      {
        kind: "The angle from an arc length",
        plan: "We know the arc and the radius and want the angle. The plan: find what fraction of the whole circumference the arc is, then take that fraction of 360°.",
        card: { type: "numeric", prompt: "An arc (a piece of a circle's edge) of a circle with a radius of 12 cm is 4π cm long. What central angle (corner at the center) cuts it off, in degrees?", answer: 60 },
        steps: [
          { work: "C = 2π × 12 = 24π", why: "The whole circumference is 2πr. The arc is some fraction of this." },
          { work: "4π ÷ 24π = 1/6", why: "Dividing the arc by the whole circumference gives the fraction of the circle. The π cancels." },
          { work: "1/6 × 360° = 60°", why: "The angle is the same fraction of 360° as the arc is of the circumference." },
        ],
        answer: "60°",
        check: "Go forward again: 60/360 × 24π = 1/6 × 24π = 4π, the arc we started with.",
      },
      {
        kind: "The radius from an arc length",
        plan: "A 90° angle cuts off a quarter of the circle, and that quarter is 7π inches. The plan: find the whole circumference, then solve 2πr for r.",
        card: { type: "numeric", prompt: "A sector (a slice of a circle) has a central angle of 90° and an arc length of 7π inches. What is the radius of the circle, in inches?", answer: 14 },
        steps: [
          { work: "90/360 = 1/4", why: "A 90° angle is a quarter of a full turn, so the arc is a quarter of the circumference." },
          { work: "C = 4 × 7π = 28π", why: "If a quarter of the circumference is 7π, the whole is four times as long." },
          { work: "2πr = 28π, so r = 14", why: "Divide both sides by 2π to leave r on its own." },
        ],
        answer: "14 inches",
        check: "With r = 14 the circumference is 28π, and a quarter of it is 7π, the arc length given.",
      },
      {
        kind: "A clock's minute hand",
        plan: "The tip of the minute hand moves along a circle whose radius is the hand's length, and it goes all the way around every 60 minutes. The plan: take 20/60 of the circumference.",
        card: { type: "numeric", prompt: "The minute hand of a clock is 10 cm long. How far does its tip travel in 20 minutes? Use 3.14 for π and round to the nearest tenth.", answer: 20.9, decimalPlaces: 1 },
        steps: [
          { work: "20/60 = 1/3", why: "One full turn takes 60 minutes, so 20 minutes is one third of a turn." },
          { work: "C = 2 × 3.14 × 10 = 62.8 cm", why: "The tip travels around a circle with radius 10 cm, whose circumference is 2πr." },
          { work: "1/3 × 62.8 = 20.933...", why: "The tip covers one third of the full circle." },
          { work: "20.933... ≈ 20.9 cm", why: "The hundredths digit is 3, so the tenths digit stays 9." },
        ],
        answer: "20.9 cm",
        check: "In 60 minutes the tip would go 3 × 20.933 = 62.8 cm, exactly one circumference.",
      },
    ],

    "geo-radians": [
      {
        kind: "Degrees to radians, exactly",
        plan: "We change 225° into radians and keep π. Since 180° is π radians, the plan is to multiply by π/180 and reduce the fraction.",
        card: { type: "multiple-choice", prompt: "Convert 225° to radians, another unit for angles. A half turn is 180°, which is π radians. Leave your answer in terms of π.", answer: "5π/4", choices: ["5π/4", "5π/8", "4π/5", "5π/2"] },
        steps: [
          { work: "180° = π radians", why: "A half turn is π radians, because a half circle's arc is π radii long." },
          { work: "225 × π/180 = 225π/180", why: "Multiplying by π/180 swaps degrees for radians, since π/180 is one degree in radians." },
          { work: "225π/180 = 5π/4", why: "Divide the top and bottom by 45, their greatest common factor." },
        ],
        answer: "5π/4",
        check: "5π/4 is a bit more than π, and 225° is a bit more than 180°, so they match. Going back: 5 × 180° ÷ 4 = 225°.",
      },
      {
        kind: "Radians to degrees, exactly",
        plan: "We change 5π/6 radians into degrees. Since π radians is 180°, the plan is to put 180° in place of π and work out the fraction.",
        card: { type: "numeric", prompt: "Convert 5π/6 radians to degrees. A half turn is π radians, which is 180°.", answer: 150 },
        steps: [
          { work: "π radians = 180°", why: "A half turn measures π radians or 180°, so each π stands for 180°." },
          { work: "5π/6 = 5 × 180° ÷ 6", why: "Put 180° where π was, keeping the 5 on top and the 6 below." },
          { work: "900° ÷ 6 = 150°", why: "5 × 180 = 900, and 900 ÷ 6 = 150." },
        ],
        answer: "150°",
        check: "5π/6 is a little less than π, and 150° is a little less than 180°, so the size makes sense.",
      },
      {
        kind: "Radian measure as arc over radius",
        plan: "A radian measure counts how many radii fit along the arc. The arc is 10 inches and the radius is 4 inches, so the plan is to divide the arc by the radius.",
        card: { type: "numeric", prompt: "A pizza has a radius of 4 inches. A slice's crust edge (its arc) is 10 inches long. What is the slice's angle at the center, in radians (how many radius lengths the arc is)? Write it as a decimal.", answer: 2.5 },
        steps: [
          { work: "θ = arc length ÷ radius", why: "That is what a radian means: the angle whose arc is as long as one radius is 1 radian." },
          { work: "θ = 10 ÷ 4", why: "Put in the arc length on top and the radius below." },
          { work: "θ = 2.5 radians", why: "10 ÷ 4 = 2.5, so the arc is two and a half radii long." },
        ],
        answer: "2.5",
        check: "Lay the radius along the arc: 4 + 4 + 2 = 10, so it fits two and a half times.",
      },
      {
        kind: "Arc length with the angle in radians",
        plan: "The angle is already in radians, so arc length is just the radius times the angle. The plan: multiply 30 by 2.5.",
        card: { type: "numeric", prompt: "A runner goes around a circular track with a radius of 30 meters, turning 2.5 radians around the center. How far does she run, in meters?", answer: 75 },
        steps: [
          { work: "s = rθ", why: "Each radian of angle gives one radius of arc, so the arc is the radius times the number of radians." },
          { work: "s = 30 × 2.5", why: "Put in r = 30 and θ = 2.5. No π is needed, because the angle is already in radians." },
          { work: "s = 75 meters", why: "30 × 2.5 = 75, so she runs 75 meters." },
        ],
        answer: "75 meters",
        check: "Divide back: 75 ÷ 30 = 2.5, the radian measure we started with.",
      },
      {
        kind: "Arc length with a multiple of π",
        plan: "The angle 2π/3 is in radians, so the arc length is radius times angle. The plan: multiply 30 by 2π/3 and simplify.",
        card: { type: "multiple-choice", prompt: "A Ferris wheel has a radius of 30 feet. A rider turns through 2π/3 radians around the center. How far does the rider travel, in feet? Leave your answer in terms of π.", answer: "20π", choices: ["20π", "π/45", "45π", "40π"] },
        steps: [
          { work: "s = rθ", why: "With the angle in radians, the arc is the radius times the angle." },
          { work: "s = 30 × 2π/3", why: "Put in r = 30 and θ = 2π/3." },
          { work: "s = 60π/3 = 20π feet", why: "30 × 2 = 60 and 60 ÷ 3 = 20, so the rider travels 20π." },
        ],
        answer: "20π feet",
        check: "2π/3 radians is 120°, a third of the circle. The circumference is 60π, and a third of that is 20π.",
      },
      {
        kind: "Sector area with the angle in radians",
        plan: "With the angle in radians, a sector's area is (1/2)r²θ. The plan: square the radius, halve it, then multiply by 0.8.",
        card: { type: "numeric", prompt: "A lawn sprinkler sprays water 10 feet out and sweeps through 0.8 radians. How much lawn does it water, in square feet?", answer: 40 },
        steps: [
          { work: "A = (1/2)r²θ", why: "A full circle is 2π radians with area πr², so each radian holds (1/2)r² of area." },
          { work: "(1/2) × 10² = 50", why: "Square the radius first, 100, then take half." },
          { work: "A = 50 × 0.8 = 40 square feet", why: "Multiply by the number of radians in the angle." },
        ],
        answer: "40 square feet",
        check: "The whole circle is about 314 square feet and 0.8 radians is about 0.13 of a full 6.28 radian turn: 0.13 × 314 ≈ 40.",
      },
      {
        kind: "Degrees to radians as a decimal",
        plan: "We change 50° into radians as a decimal. The plan: multiply by π/180 with 3.14 for π, then round to the nearest hundredth.",
        card: { type: "numeric", prompt: "Convert 50° to radians. A half turn is 180°, which is π radians. Use 3.14 for π and round to the nearest hundredth.", answer: 0.87, decimalPlaces: 2 },
        steps: [
          { work: "50 × π/180", why: "Degrees to radians always multiplies by π/180, because 180° is π radians." },
          { work: "50 × 3.14 ÷ 180 = 0.8722...", why: "Use 3.14 for π as the problem says: 157 ÷ 180 = 0.8722..." },
          { work: "0.8722... ≈ 0.87 radians", why: "The thousandths digit is 2, so the hundredths digit stays 7." },
        ],
        answer: "0.87",
        check: "One radian is about 57°, so 50° should be a little under 1 radian. 0.87 fits.",
      },
    ],
  },

  ideas: {
    "geo-circle-angles": {
      idea: "Two kinds of angles look at the same arc. A central angle has its corner at the center, and it measures the same as its arc. An inscribed angle has its corner on the circle, farther back, and it is always half of its arc. From that one rule come the rest: an angle on a diameter is 90°, and opposite angles of a quadrilateral drawn in a circle add to 180°.",
      everyday: "Two lamps stand on the rim of a round fountain. From the center they fill some angle of your view. Walk to any spot on the far side of the rim and they fill exactly half that angle, wherever you stop.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        circles: [{ center: [50, 50], r: 40 }],
        segments: [
          { from: [50, 50], to: A230 },
          { from: [50, 50], to: B310 },
          { from: [50, 90], to: A230 },
          { from: [50, 90], to: B310 },
        ],
        angles: [
          { at: [50, 50], from: A230, to: B310, label: "80°" },
          { at: [50, 90], from: A230, to: B310, label: "40°" },
        ],
        points: [
          { at: A230, label: "A" },
          { at: B310, label: "B" },
          { at: [50, 90], label: "C" },
          { at: [50, 50], label: "O" },
        ],
      },
      caption: "Both angles open onto the same arc AB. The central angle at O is 80°, and the inscribed angle at C is half of it, 40°.",
      why: [
        "Draw the diameter through C and the angle splits into isosceles triangles, whose outside angles are twice their base angles.",
        "A diameter cuts off a 180° arc, so an angle inscribed on it is half of 180°, a right angle.",
        "A tangent is the line that touches at one point, and that only happens when it is perpendicular to the radius there.",
      ],
    },
    "geo-arcs-sectors": {
      idea: "An arc is a piece of the circle's edge, and a sector is a slice of its inside, like a pizza slice. The central angle tells you what fraction of the circle you have: n° is n/360 of it. So the arc is n/360 of the circumference 2πr, and the sector is n/360 of the area πr². Working backwards, the fraction you have times 360° gives the angle.",
      everyday: "Cut a round pizza into 8 equal slices and each one has a 45° angle at the center. Each slice gets 1/8 of the crust and 1/8 of the cheese, because 45 is 1/8 of 360.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        circles: [{ center: [50, 50], r: 40 }],
        segments: [
          { from: [50, 50], to: [90, 50], label: "6 cm" },
          { from: [50, 50], to: [50, 90] },
        ],
        angles: [{ at: [50, 50], from: [90, 50], to: [50, 90], label: "90°" }],
        notes: [
          { at: [80, 82], text: "arc = 3π cm" },
          { at: [66, 64], text: "sector = 9π" },
        ],
      },
      caption: "A 90° angle takes 1/4 of the circle. With radius 6 cm the full circumference is 12π and the area is 36π, so the arc is 3π and the sector is 9π.",
      why: [
        "Equal central angles cut equal arcs and equal slices, so the share you get grows in step with the angle.",
        "Arc length uses the circumference, 2πr, because it is a length. Sector area uses πr², because it is an area.",
      ],
    },
    "geo-radians": {
      idea: "A radian measures an angle by its arc, counted in radii. Lay the radius along the edge of the circle: the angle that cuts off exactly one radius of arc is 1 radian, about 57°. So any angle is arc length ÷ radius. A half circle's arc is π radii long, which makes 180° equal to π radians, and with the angle in radians the arc is just rθ.",
      everyday: "A bike wheel with a 30 cm radius rolls forward 30 cm each time it turns 1 radian. The distance rolled is the radius times the angle turned, with no 360 in sight.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        circles: [{ center: [50, 50], r: 40 }],
        segments: [
          { from: [50, 50], to: [90, 50], label: "r" },
          { from: [50, 50], to: ONE_RADIAN, label: "r" },
        ],
        angles: [{ at: [50, 50], from: [90, 50], to: ONE_RADIAN, label: "1 radian" }],
        notes: [{ at: [88, 76], text: "arc = r" }],
      },
      caption: "When the arc is exactly as long as the radius, the angle at the center is 1 radian, a little more than 57°.",
      why: [
        "Arcs grow in step with the radius, so arc ÷ radius depends only on the angle, not on the size of the circle.",
        "The whole circumference is 2πr, so a full turn is 2π radians and a half turn is π radians, or 180°.",
        "Sector area is (1/2)r²θ because a full turn, 2π radians, holds πr², which is (1/2)r² for each radian.",
      ],
    },
  },

  rules: {
    "geo-circle-angles": [
      { rule: "A central angle equals its arc. An inscribed angle, with its corner on the circle, is half its arc.", example: "Arc 290°: central angle 290°, inscribed angle 145°" },
      { rule: "An angle inscribed on a diameter is always 90°.", example: "Diameter GH, point K on the circle: angle GKH = 90°" },
      { rule: "A tangent meets the radius at 90°, so radius, tangent and the line to the center make a right triangle.", example: "Radius 11, tangent piece 60: √(121 + 3600) = 61" },
      { rule: "Opposite angles of a quadrilateral inscribed in a circle add to 180°.", example: "Angle A = 130°, so angle C = 50°" },
    ],
    "geo-arcs-sectors": [
      { rule: "Arc length = (angle/360) × 2πr.", example: "r = 25, 18°: 18/360 × 50π = 5π/2" },
      { rule: "Sector area = (angle/360) × πr².", example: "r = 21, 20°: 20/360 × 441π = 49π/2" },
      { rule: "Working back: arc ÷ circumference (or sector ÷ area) is the fraction of 360°.", example: "Arc 5π, r = 30: 5π ÷ 60π = 1/12, so 30°" },
    ],
    "geo-radians": [
      { rule: "180° = π radians. Degrees to radians: × π/180. Radians to degrees: × 180/π.", example: "165° × π/180 = 11π/12" },
      { rule: "A radian measure is arc length ÷ radius: θ = s/r.", example: "Arc 35, radius 14: θ = 2.5 radians" },
      { rule: "With θ in radians: arc length s = rθ and sector area = (1/2)r²θ.", example: "r = 30, θ = 0.7: s = 21, area = 315" },
    ],
  },

  standards: {
    "geo-circle-angles": ["HSG-C.A.2", "HSG-C.A.3"],
    "geo-arcs-sectors": ["HSG-C.B.5"],
    "geo-radians": ["HSG-C.B.5", "HSF-TF.A.1"],
  },

  standardDefs: [
    ["HSG-C.A.2", "Find and use the links between central angles, inscribed angles and arcs, the right angle on a diameter, and a tangent meeting the radius at 90°."],
    ["HSG-C.A.3", "Use the angles of a quadrilateral inscribed in a circle: opposite angles add to 180°."],
    ["HSG-C.B.5", "Arc length grows with the radius, radian measure is that ratio, and sector area is the angle's fraction of the circle."],
    ["HSF-TF.A.1", "Radian measure of an angle is the length of the arc it cuts off, counted in radii."],
  ],

  calculator: {
    withheld: ["geo-circle-angles"],
    offered: ["geo-arcs-sectors", "geo-radians"],
  },
};
