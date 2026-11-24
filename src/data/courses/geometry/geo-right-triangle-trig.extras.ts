import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Lesson videos, sourced November 23, 2026 the way src/data/algebra2/videos.ts
 * describes: a live YouTube search, trusted channels only, oEmbed 200 with the
 * channel named here, "playableInEmbed":true, and a lengthSeconds between 1:00
 * and 15:00 (the duration written here). No id is used anywhere else.
 */
export const VIDEOS: CourseVideos = {
  "geo-special-right-triangles": {
    id: "geo-special-right-triangles-v",
    title: "Special Right Triangles 30-60-90 & 45-45-90 (3 Easy Methods Explained)",
    channel: "Mario's Math Tutoring",
    duration: "9:42",
    youtubeId: "-l1xwn7zNZ4",
  },
  "geo-trig-ratios": {
    id: "geo-trig-ratios-v",
    title: "Basic trigonometry",
    channel: "Khan Academy",
    duration: "9:17",
    youtubeId: "Jsiy4TxgIME",
  },
  "geo-solving-right-triangles": {
    id: "geo-solving-right-triangles-v",
    title: "Solve a Right Triangle by Finding Missing Sides and Angles",
    channel: "Mario's Math Tutoring",
    duration: "9:52",
    youtubeId: "Fq76aHgp_uk",
  },
};

export const extras: CourseExtras = {
  examples: {
    "geo-special-right-triangles": [
      {
        kind: "45-45-90: leg to hypotenuse",
        plan: "Two 45° angles mean an isosceles right triangle. We know a leg is 9 and want the hypotenuse, so we use the 1 : 1 : √2 pattern.",
        card: { type: "multiple-choice", prompt: "A right triangle has two 45° angles, and each leg is 9 cm long. How long is the hypotenuse (the longest side), in cm?", answer: "9√2", choices: ["9√2", "18", "9√3", "9"] },
        steps: [
          { work: "legs: 9 cm and 9 cm", why: "Two equal angles sit across from two equal sides, so both legs are 9 cm." },
          { work: "hypotenuse = leg × √2", why: "Every 45-45-90 triangle is a half square, and its sides always come in the ratio 1 : 1 : √2." },
          { work: "9 × √2 = 9√2 cm", why: "Multiply the leg by √2. The answer stays exact, so the root stays in it." },
        ],
        answer: "9√2",
        check: "Pythagoras agrees: 9² + 9² = 162, and (9√2)² = 81 × 2 = 162. The hypotenuse is also longer than each leg, as it should be.",
      },
      {
        kind: "A square's diagonal",
        plan: "A square patio has sides of 6 m. Its diagonal cuts it into two 45-45-90 triangles, so the sides are the legs and the diagonal is the hypotenuse.",
        card: { type: "multiple-choice", prompt: "A square patio has sides of 6 m. How long is its diagonal (corner to opposite corner), in m?", answer: "6√2", choices: ["6√2", "12", "6√3", "6"] },
        steps: [
          { work: "the diagonal splits the square into two 45-45-90 triangles with legs of 6 m", why: "A square has four right angles and equal sides, and a diagonal cuts one right angle into two 45° angles." },
          { work: "hypotenuse = leg × √2", why: "Every 45-45-90 triangle has sides in the ratio 1 : 1 : √2." },
          { work: "diagonal = 6 × √2 = 6√2 m", why: "Multiply the side by √2 and keep the root so the answer stays exact." },
        ],
        answer: "6√2",
        check: "Pythagoras: 6² + 6² = 72, and (6√2)² = 36 × 2 = 72. The diagonal is longer than a side, as it should be.",
      },
      {
        kind: "45-45-90: hypotenuse to leg",
        plan: "We know the hypotenuse, 6√2, and want a leg. Going from the long side to a short side means dividing by √2.",
        card: { type: "numeric", prompt: "In an isosceles right triangle (two equal legs), the hypotenuse (the longest side) is 6√2 ft long. How long is each leg, in ft?", answer: 6 },
        steps: [
          { work: "hypotenuse = leg × √2", why: "An isosceles right triangle is a 45-45-90 triangle, with sides in the ratio 1 : 1 : √2." },
          { work: "leg = 6√2 ÷ √2", why: "Undo the multiplication by √2 to get back to the leg." },
          { work: "leg = 6 ft", why: "√2 divided by √2 is 1, so only the 6 is left." },
        ],
        answer: "6",
        check: "Go forward again: 6 × √2 = 6√2, the hypotenuse we were given.",
      },
      {
        kind: "30-60-90: shorter leg to longer leg",
        plan: "The shorter leg is 7 and sits across from 30°. The longer leg sits across from 60°, so we use the 1 : √3 : 2 pattern.",
        card: { type: "multiple-choice", prompt: "In a 30-60-90 triangle, the shorter leg (across from the 30° angle) is 7 cm long. How long is the longer leg, in cm?", answer: "7√3", choices: ["7√3", "14", "7√2", "14√3"] },
        steps: [
          { work: "sides: shorter leg : longer leg : hypotenuse = 1 : √3 : 2", why: "A 30-60-90 triangle is half of an equilateral triangle, which fixes this ratio for every one of them." },
          { work: "longer leg = 7 × √3 = 7√3 cm", why: "The longer leg is √3 times the shorter leg, so multiply 7 by √3." },
        ],
        answer: "7√3",
        check: "The hypotenuse would be 14. Pythagoras: 7² + (7√3)² = 49 + 147 = 196 = 14². It fits.",
      },
      {
        kind: "30-60-90: hypotenuse to shorter leg",
        plan: "The ladder is the hypotenuse, 26 ft, and the foot of the ladder is the side across from the 30° angle at the top. In a 30-60-90 triangle that side is exactly half the hypotenuse.",
        card: { type: "numeric", prompt: "A ladder leans against a wall. Ladder, wall and ground make a 30-60-90 triangle, with the ladder meeting the ground at 60°. The ladder is 26 ft long. How far is its foot from the wall, in ft?", answer: 13 },
        steps: [
          { work: "hypotenuse = 2 × shorter leg", why: "The ratio 1 : √3 : 2 puts the hypotenuse at twice the shorter leg." },
          { work: "shorter leg = 26 ÷ 2 = 13 ft", why: "Undo the doubling by halving the hypotenuse." },
        ],
        answer: "13",
        check: "Double it back: 2 × 13 = 26, the hypotenuse. And 13 is less than 26, as a leg must be.",
      },
      {
        kind: "30-60-90: longer leg to hypotenuse",
        plan: "We know the longer leg, 5√3, and want the hypotenuse. First get the shorter leg, then double it.",
        card: { type: "numeric", prompt: "In a 30-60-90 triangle, the longer leg (across from the 60° angle) is 5√3 m long. How long is the hypotenuse (the longest side), in m?", answer: 10 },
        steps: [
          { work: "shorter leg = 5√3 ÷ √3 = 5", why: "The longer leg is the shorter leg times √3, so dividing by √3 gives the shorter leg." },
          { work: "hypotenuse = 2 × 5 = 10 m", why: "The hypotenuse is always twice the shorter leg in a 30-60-90 triangle." },
        ],
        answer: "10",
        check: "Pythagoras: 5² + (5√3)² = 25 + 75 = 100, and √100 = 10. Same hypotenuse.",
      },
      {
        kind: "30-60-90: whole longer leg to shorter leg",
        plan: "The longer leg is 12, a whole number. Dividing by √3 leaves a root on the bottom, so we clear it by multiplying top and bottom by √3.",
        card: { type: "multiple-choice", prompt: "In a 30-60-90 triangle, the longer leg (across from the 60° angle) is 12 cm long. How long is the shorter leg, in cm?", answer: "4√3", choices: ["4√3", "12√3", "4", "8√3"] },
        steps: [
          { work: "shorter leg = 12 ÷ √3 = 12/√3", why: "The longer leg is √3 times the shorter leg, so divide by √3 to go back." },
          { work: "12/√3 × √3/√3 = 12√3 / 3", why: "Multiplying by √3/√3 is multiplying by 1, and it turns the bottom into 3." },
          { work: "12√3 / 3 = 4√3 cm", why: "12 divided by 3 is 4, and the √3 on top stays." },
        ],
        answer: "4√3",
        check: "Multiply back: 4√3 × √3 = 4 × 3 = 12, the longer leg we were given.",
      },
      {
        kind: "Height of an equilateral triangle",
        plan: "Dropping the height splits the equilateral triangle into two 30-60-90 triangles. The half side is the shorter leg and the height is the longer leg.",
        card: { type: "multiple-choice", prompt: "A sign is an equilateral triangle (three equal sides), each 8 ft long. How tall is it, measured from one corner straight down to the middle of the opposite side, in ft?", answer: "4√3", choices: ["4√3", "8√3", "4", "4√2"] },
        steps: [
          { work: "each half: hypotenuse 8, shorter leg 8 ÷ 2 = 4", why: "The height meets the opposite side at its middle, so the bottom of each half is 4 ft." },
          { work: "height = 4 × √3 = 4√3 ft", why: "The height is across from the 60° angle, so it is the longer leg: shorter leg times √3." },
        ],
        answer: "4√3",
        check: "Pythagoras on one half: 4² + (4√3)² = 16 + 48 = 64 = 8². The full side is 8, so it fits.",
      },
    ],

    "geo-trig-ratios": [
      {
        kind: "A ratio from three sides",
        plan: "We stand at angle D and want its cosine. First find the hypotenuse, then the side next to D, and put them in a fraction.",
        card: { type: "multiple-choice", prompt: "Ladder DE leans on a wall, foot D, top E. F is the ground below E. DF = 12, EF = 5, DE = 13 (ft). What is cos D (side next to D ÷ hypotenuse, the longest side)?", answer: "12/13", choices: ["12/13", "5/13", "5/12", "13/12"] },
        steps: [
          { work: "hypotenuse: DE = 13", why: "The hypotenuse is the side across from the right angle F, and it is always the longest side." },
          { work: "from D: adjacent DF = 12, opposite EF = 5", why: "DF touches angle D and is a leg, so it is adjacent. EF is the side that does not touch D." },
          { work: "cos D = adjacent / hypotenuse = 12/13", why: "Cosine is adjacent over hypotenuse, the CAH in SOH CAH TOA." },
        ],
        answer: "12/13",
        check: "The sides fit a right triangle: 5² + 12² = 25 + 144 = 169 = 13². And a cosine of an acute angle is less than 1, as 12/13 is.",
      },
      {
        kind: "A ratio typed as a fraction",
        plan: "We want tan Q, which uses the two legs and no hypotenuse. Name the legs from angle Q, then write opposite over adjacent.",
        card: { type: "numeric", prompt: "Ladder PQ leans on a wall, foot P, top Q. R is the ground below Q. PR = 15, QR = 8, PQ = 17 (ft). What is tan Q (side across from Q ÷ side next to Q)? Write it as a fraction in lowest terms.", answer: 1.875 },
        steps: [
          { work: "from Q: opposite PR = 15, adjacent QR = 8", why: "PR is the leg that does not touch Q, so it is opposite. QR touches Q, so it is adjacent." },
          { work: "tan Q = opposite / adjacent = 15/8", why: "Tangent is opposite over adjacent, the TOA in SOH CAH TOA. 15 and 8 share no factor, so this is lowest terms." },
        ],
        answer: "15/8",
        check: "A tangent can be bigger than 1. Here the opposite leg is longer than the adjacent leg, so tan Q above 1 makes sense.",
      },
      {
        kind: "Two sides given",
        plan: "Only two sides are given, and sin X needs the side opposite X. Find the missing side with the Pythagorean theorem first.",
        card: { type: "multiple-choice", prompt: "Ladder XY leans on a wall, foot X, top Y. Z is the ground below Y. XZ = 9 and XY = 15 (ft). What is sin X (side across from X ÷ hypotenuse, the longest side)?", answer: "4/5", choices: ["4/5", "3/5", "4/3", "5/4"] },
        steps: [
          { work: "YZ² = 15² − 9² = 225 − 81 = 144, so YZ = 12", why: "XY is across from the right angle, so it is the hypotenuse. A leg squared is the hypotenuse squared minus the other leg squared." },
          { work: "from X: opposite YZ = 12, hypotenuse XY = 15", why: "YZ is the side that does not touch X." },
          { work: "sin X = 12/15 = 4/5", why: "Sine is opposite over hypotenuse. Dividing top and bottom by 3 puts it in lowest terms." },
        ],
        answer: "4/5",
        check: "The triangle is a 9-12-15 triangle, three times 3-4-5. In the 3-4-5 version, the side across from X is 4 and the hypotenuse is 5. Same 4/5.",
      },
      {
        kind: "Sine and cosine of the two acute angles",
        plan: "We know sin A and want cos B. The side opposite A is the side adjacent to B, and both use the same hypotenuse.",
        card: { type: "multiple-choice", prompt: "In right triangle ABC with the right angle at C, sin A = 7/25. What is cos B? (Sine is the side across from the angle divided by the hypotenuse; cosine uses the side next to the angle.)", answer: "7/25", choices: ["7/25", "24/25", "7/24", "25/7"] },
        steps: [
          { work: "sin A = BC / AB = 7/25", why: "BC is opposite A and AB is the hypotenuse, so sin A is BC over AB." },
          { work: "cos B = BC / AB", why: "From B, the side BC touches B, so it is adjacent. The hypotenuse is still AB." },
          { work: "cos B = 7/25", why: "Both ratios are the same fraction BC over AB, so cos B equals sin A." },
        ],
        answer: "7/25",
        check: "A and B add to 90°. Try a pair you know: sin 30° = 1/2 and cos 60° = 1/2. The same pattern holds here.",
      },
      {
        kind: "Complementary angles",
        plan: "cos 38° equals sin of some angle. Cosine of an angle is sine of its complement, so x is what 38 needs to reach 90.",
        card: { type: "numeric", prompt: "cos 38° = sin x°, where x is between 0 and 90 (sine and cosine are side ratios in a right triangle). What is x?", answer: 52 },
        steps: [
          { work: "the two acute angles of a right triangle add to 90°", why: "The three angles add to 180°, and the right angle uses 90° of that." },
          { work: "cos 38° = sin (90° − 38°)", why: "The side next to the 38° angle is across from the other acute angle, so the two ratios match." },
          { work: "x = 90 − 38 = 52", why: "Subtract to find the other acute angle." },
        ],
        answer: "52",
        check: "On a calculator, cos 38° ≈ 0.7880 and sin 52° ≈ 0.7880. They match.",
      },
      {
        kind: "Which ratio is it?",
        plan: "KL/JK has the hypotenuse JK on the bottom, so it is a sine or a cosine. Check from each acute angle whether KL is opposite or adjacent.",
        card: { type: "multiple-choice", prompt: "Ladder JK leans on a wall, foot J, top K. L is the ground below K. Which ratio equals KL/JK? (sin is across ÷ hypotenuse, cos is next to ÷ hypotenuse, tan is across ÷ next to.)", answer: "cos K", choices: ["cos K", "sin K", "cos J", "tan J"] },
        steps: [
          { work: "JK is the hypotenuse", why: "JK is across from the right angle at L." },
          { work: "from J, KL is opposite; from K, KL is adjacent", why: "KL does not touch J, and it does touch K." },
          { work: "KL/JK = sin J = cos K", why: "Opposite over hypotenuse is sine and adjacent over hypotenuse is cosine. Only cos K is listed." },
        ],
        answer: "cos K",
        check: "Look at the wrong ones: sin K and cos J both use JL on top, and tan J has JL on the bottom. None of them is KL/JK.",
      },
    ],

    "geo-solving-right-triangles": [
      {
        kind: "A leg from the hypotenuse, with sine",
        plan: "We know angle A and the hypotenuse AB, and want BC, the side across from A. Opposite and hypotenuse means sine.",
        card: { type: "numeric", prompt: "In right triangle ABC with the right angle at C, angle A = 42° and AB = 20. Find BC. Round to the nearest tenth.", answer: 13.4, decimalPlaces: 1 },
        steps: [
          { work: "from A: BC is opposite, AB = 20 is the hypotenuse", why: "BC does not touch angle A, and AB is across from the right angle." },
          { work: "sin 42° = BC / 20", why: "Sine pairs the opposite side with the hypotenuse." },
          { work: "BC = 20 × sin 42° ≈ 20 × 0.6691 ≈ 13.38", why: "Multiply both sides by 20 to get BC alone. The calculator must be in degree mode." },
          { work: "BC ≈ 13.4", why: "The digit after the tenths place is 8, so round the tenths up." },
        ],
        answer: "13.4",
        check: "BC is a leg, so it must be shorter than 20, and it is. The other leg is 20 × cos 42° ≈ 14.9, and 13.4² + 14.9² ≈ 400 = 20².",
      },
      {
        kind: "A leg from the hypotenuse, with cosine",
        plan: "We know angle Q and the hypotenuse PQ, and want QR, the leg that touches Q. Adjacent and hypotenuse means cosine.",
        card: { type: "numeric", prompt: "In right triangle PQR with the right angle at R, angle Q = 25° and PQ = 16. Find QR. Round to the nearest tenth.", answer: 14.5, decimalPlaces: 1 },
        steps: [
          { work: "from Q: QR is adjacent, PQ = 16 is the hypotenuse", why: "QR touches angle Q and is a leg. PQ is across from the right angle." },
          { work: "cos 25° = QR / 16", why: "Cosine pairs the adjacent side with the hypotenuse." },
          { work: "QR = 16 × cos 25° ≈ 16 × 0.9063 ≈ 14.50", why: "Multiply both sides by 16 to get QR alone." },
          { work: "QR ≈ 14.5", why: "The digit after the tenths place is 0, so the tenths digit stays." },
        ],
        answer: "14.5",
        check: "A small angle at Q means the side next to it is almost as long as the hypotenuse. 14.5 is close to 16, so that fits.",
      },
      {
        kind: "A leg from the other leg, with tangent",
        plan: "We know angle D and DF, the leg next to it, and want EF, the leg across from it. Two legs means tangent.",
        card: { type: "numeric", prompt: "In right triangle DEF with the right angle at F, angle D = 58° and DF = 10. Find EF. Round to the nearest tenth.", answer: 16, decimalPlaces: 1 },
        steps: [
          { work: "from D: EF is opposite, DF = 10 is adjacent", why: "EF does not touch D. DF touches D and is a leg." },
          { work: "tan 58° = EF / 10", why: "Tangent pairs the opposite side with the adjacent side." },
          { work: "EF = 10 × tan 58° ≈ 10 × 1.6003 ≈ 16.00", why: "Multiply both sides by 10 to get EF alone." },
          { work: "EF ≈ 16.0", why: "Rounded to the nearest tenth, 16.00 is 16.0." },
        ],
        answer: "16.0",
        check: "The angle at D is more than 45°, so the side across from it should be longer than the side next to it. 16.0 is more than 10.",
      },
      {
        kind: "The hypotenuse from a leg",
        plan: "We know angle X and YZ, the leg across from it, and want the hypotenuse XY. Sine links them, and this time the unknown is on the bottom.",
        card: { type: "numeric", prompt: "In right triangle XYZ with the right angle at Z, angle X = 35° and YZ = 9. Find XY. Round to the nearest tenth.", answer: 15.7, decimalPlaces: 1 },
        steps: [
          { work: "from X: YZ = 9 is opposite, XY is the hypotenuse", why: "YZ does not touch X, and XY is across from the right angle." },
          { work: "sin 35° = 9 / XY", why: "Sine is opposite over hypotenuse, so the unknown XY sits on the bottom." },
          { work: "XY = 9 ÷ sin 35° ≈ 9 ÷ 0.5736 ≈ 15.69", why: "Multiply both sides by XY, then divide by sin 35° to get XY alone." },
          { work: "XY ≈ 15.7", why: "The digit after the tenths place is 9, so round the tenths up." },
        ],
        answer: "15.7",
        check: "The hypotenuse is the longest side, and 15.7 is more than 9. Going forward, 15.7 × sin 35° ≈ 9.0.",
      },
      {
        kind: "An angle from two sides",
        plan: "We know KL, the side across from J, and JK, the hypotenuse. That is sine, so the inverse sine key gives the angle.",
        card: { type: "numeric", prompt: "In right triangle JKL with the right angle at L, KL = 7 and JK = 25. Find the measure of angle J. Round to the nearest degree.", answer: 16, decimalPlaces: 0 },
        steps: [
          { work: "from J: KL = 7 is opposite, JK = 25 is the hypotenuse", why: "KL does not touch J, and JK is across from the right angle." },
          { work: "sin J = 7/25", why: "Opposite over hypotenuse is sine." },
          { work: "J = sin⁻¹(7/25) ≈ 16.26°", why: "The inverse sine key turns a ratio back into the angle that has it." },
          { work: "J ≈ 16°", why: "The digit after the ones place is 2, so the 16 stays." },
        ],
        answer: "16",
        check: "Go forward: sin 16° ≈ 0.2756, and 7/25 = 0.28. Close, as a rounded angle should be.",
      },
      {
        kind: "Angle of depression",
        plan: "From the cliff top we look down 20° to the boat. The angle of elevation from the boat up to the cliff top is also 20°, and that is the triangle's corner we use.",
        card: { type: "numeric", prompt: "From the top of a cliff 50 meters above the water, the angle of depression (looking down from level) to a boat is 20°. How far is the boat from the base of the cliff? Round to the nearest tenth of a meter.", answer: 137.4, decimalPlaces: 1 },
        steps: [
          { work: "angle at the boat = 20°", why: "The level line at the top and the water are parallel, so the angle down from the top equals the angle up from the boat." },
          { work: "tan 20° = 50 / d", why: "From the boat, the cliff height is opposite and the distance d along the water is adjacent." },
          { work: "d = 50 ÷ tan 20° ≈ 50 ÷ 0.3640 ≈ 137.37", why: "d is on the bottom, so multiply by d and divide by tan 20°." },
          { work: "d ≈ 137.4 m", why: "The digit after the tenths place is 7, so round the tenths up." },
        ],
        answer: "137.4",
        check: "A shallow 20° angle means the boat is far out compared with the height. 137.4 m is almost 3 times 50 m, which fits.",
      },
      {
        kind: "A distance from a wall (cosine)",
        plan: "A ladder is a hypotenuse, and we want the distance from the wall to its foot. That side is next to the angle at the ground, so we use cosine.",
        card: { type: "numeric", prompt: "An 18-foot ladder leans against a wall and makes a 72° angle with the level ground. How far is the foot of the ladder from the wall? Round to the nearest tenth of a foot.", answer: 5.6, decimalPlaces: 1 },
        steps: [
          { work: "the ladder (18 ft) is the hypotenuse; the distance from the wall is next to the 72° angle", why: "The ladder is across from the right angle where the wall meets the ground, and the foot-to-wall distance touches the 72° corner." },
          { work: "cos 72° = distance / 18", why: "Adjacent over hypotenuse is cosine." },
          { work: "distance = 18 × cos 72° = 18 × 0.3090 ≈ 5.562", why: "Multiply both sides by 18 to get the distance alone." },
          { work: "distance ≈ 5.6 ft", why: "The digit after the tenths place is 6, so round the tenths up." },
        ],
        answer: "5.6",
        check: "A ladder this steep stands close to the wall, and 5.6 ft is much shorter than the 18 ft ladder. Pythagoras: 5.6² + height² = 18² gives a height near 17.1 ft, which fits a steep ladder.",
      },
      {
        kind: "A length on the bottom (ramp)",
        plan: "A ramp is the hypotenuse, and its rise is the side across from the angle at the ground. That is sine, with the ramp length on the bottom, so we divide.",
        card: { type: "numeric", prompt: "A wheelchair ramp rises 2 feet and makes a 8° angle with the ground. How long is the ramp? Round to the nearest tenth of a foot.", answer: 14.4, decimalPlaces: 1 },
        steps: [
          { work: "the ramp is the hypotenuse; the rise (2 ft) is opposite the 8° angle", why: "The rise does not touch the 8° corner, and the ramp is across from the right angle." },
          { work: "sin 8° = 2 / ramp", why: "Opposite over hypotenuse is sine." },
          { work: "ramp = 2 ÷ sin 8° = 2 ÷ 0.1392 ≈ 14.371", why: "The ramp is on the bottom, so swap it with sin 8° and divide." },
          { work: "ramp ≈ 14.4 ft", why: "The digit after the tenths place is 7, so round the tenths up." },
        ],
        answer: "14.4",
        check: "The ramp must be longer than the 2 ft rise, and a gentle 8° slope needs a long ramp, so 14.4 ft is sensible.",
      },
      {
        kind: "Choosing the equation",
        plan: "We know angle A and AC, the leg next to it, and want the hypotenuse AB. Adjacent and hypotenuse means cosine, with AB on the bottom.",
        card: { type: "multiple-choice", prompt: "In right triangle ABC with the right angle at C, angle A = 52° and AC = 11. Which equation gives AB?", answer: "AB = 11 / cos 52°", choices: ["AB = 11 / cos 52°", "AB = 11 cos 52°", "AB = 11 / sin 52°", "AB = 11 / tan 52°"] },
        steps: [
          { work: "from A: AC = 11 is adjacent, AB is the hypotenuse", why: "AC touches A and is a leg, and AB is across from the right angle." },
          { work: "cos 52° = 11 / AB", why: "Cosine is adjacent over hypotenuse." },
          { work: "AB = 11 / cos 52°", why: "AB is on the bottom, so multiply both sides by AB and divide by cos 52°." },
        ],
        answer: "AB = 11 / cos 52°",
        check: "11 / cos 52° ≈ 17.9, longer than the leg 11, as a hypotenuse must be. 11 cos 52° ≈ 6.8 would be shorter, so that one is out.",
      },
    ],
  },

  ideas: {
    "geo-special-right-triangles": {
      idea: "Two right triangles show up so often that their side ratios are worth knowing by heart. Half of a square is a 45-45-90 triangle with sides 1 : 1 : √2. Half of an equilateral triangle is a 30-60-90 triangle with sides 1 : √3 : 2. Know one side, and the ratio gives you the other two exactly.",
      everyday: "Cut a square sandwich corner to corner and each half is a 45-45-90 triangle. Its cut edge is always about 1.4 times a side, whatever the size of the bread.",
      picture: {
        kind: "figure",
        width: 75,
        height: 30,
        polygons: [
          { points: [[5, 5], [25, 5], [5, 25]], sides: ["x", "x√2", "x"] },
          { points: [[32, 5], [66.641, 5], [32, 25]], sides: ["x√3", "2x", "x"] },
        ],
        angles: [
          { at: [5, 5], from: [25, 5], to: [5, 25], right: true },
          { at: [25, 5], from: [5, 5], to: [5, 25], label: "45°" },
          { at: [5, 25], from: [5, 5], to: [25, 5], label: "45°" },
          { at: [32, 5], from: [66.641, 5], to: [32, 25], right: true },
          { at: [66.641, 5], from: [32, 5], to: [32, 25], label: "30°" },
          { at: [32, 25], from: [32, 5], to: [66.641, 5], label: "60°" },
        ],
      },
      caption: "Left, the 45-45-90 triangle with equal legs. Right, the 30-60-90 triangle: the side across from 30° is the shortest, and the hypotenuse is twice it.",
      why: [
        "A square's diagonal makes two equal legs x and x, so Pythagoras gives x² + x² = 2x², a hypotenuse of x√2.",
        "Halve an equilateral triangle with side 2x: the bottom becomes x, and Pythagoras gives a height of √(4x² − x²) = x√3.",
      ],
    },
    "geo-trig-ratios": {
      idea: "In a right triangle, the angle decides the shape, so it decides the ratios of the sides. Stand at one acute angle: the side across from you is opposite, the leg touching you is adjacent, and the longest side is the hypotenuse. Sine, cosine and tangent are just three of those ratios, with names.",
      everyday: "A ramp's steepness is how much it rises for every foot it runs. That rise over run is the tangent of the ramp's angle, the same for a short ramp or a long one at the same tilt.",
      picture: {
        kind: "figure",
        width: 60,
        height: 45,
        polygons: [{ points: [[45, 5], [5, 35], [5, 5]], vertices: ["A", "B", "C"], sides: ["5", "3", "4"] }],
        angles: [
          { at: [5, 5], from: [45, 5], to: [5, 35], right: true },
          { at: [45, 5], from: [5, 5], to: [5, 35], label: "A" },
        ],
        notes: [
          { at: [8, 22], text: "opposite A" },
          { at: [18, 8], text: "adjacent to A" },
          { at: [28, 24], text: "hypotenuse" },
        ],
      },
      caption: "From angle A: sin A = 3/5, cos A = 4/5 and tan A = 3/4. Standing at B instead swaps opposite and adjacent, so sin B = 4/5 = cos A.",
      why: [
        "Any two right triangles with the same acute angle are similar, so their side ratios match. That is why a ratio belongs to the angle.",
        "The side opposite one acute angle is adjacent to the other, so sin of one equals cos of the other, and the two angles add to 90°.",
      ],
    },
    "geo-solving-right-triangles": {
      idea: "Once you know one acute angle and one side, the whole right triangle is fixed. Pick the ratio that uses the side you know and the side you want, write it as an equation, and solve. With two sides and no angle, the inverse keys sin⁻¹, cos⁻¹ and tan⁻¹ give the angle back.",
      everyday: "A 12-foot ladder set at 60° to the ground reaches about 10.4 feet up the wall. Any ladder of that length at that angle reaches the same height, so you can work it out before you climb.",
      picture: {
        kind: "figure",
        width: 50,
        height: 62,
        polygons: [{ points: [[10, 5], [40, 5], [40, 56.962]], sides: ["ground", "height h", "12 ft"] }],
        angles: [
          { at: [10, 5], from: [40, 5], to: [40, 56.962], label: "60°" },
          { at: [40, 5], from: [10, 5], to: [40, 56.962], right: true },
        ],
      },
      caption: "The ladder is the hypotenuse and the height is opposite the 60° angle, so sin 60° = h / 12 and h = 12 sin 60° ≈ 10.4 ft.",
      why: [
        "Each ratio is an equation with three parts. Knowing two of them, the angle and one side, lets you solve for the third.",
        "If the unknown side is on top, multiply. If it is on the bottom, divide.",
        "Inverse keys run a ratio backward: sin⁻¹(0.5) = 30° because sin 30° = 0.5.",
      ],
    },
  },

  rules: {
    "geo-special-right-triangles": [
      { rule: "45-45-90: the two legs are equal, and the hypotenuse is a leg times √2.", example: "Leg 20 → hypotenuse 20√2." },
      { rule: "30-60-90: the hypotenuse is twice the shorter leg, and the longer leg is the shorter leg times √3.", example: "Shorter leg 17 → hypotenuse 34, longer leg 17√3." },
      { rule: "Going from a longer side to a shorter one, divide. Clear a root on the bottom by multiplying top and bottom by it.", example: "45-45-90 with hypotenuse 30: leg = 30/√2 = 15√2." },
    ],
    "geo-trig-ratios": [
      { rule: "SOH CAH TOA: sin = opposite / hypotenuse, cos = adjacent / hypotenuse, tan = opposite / adjacent.", example: "Legs 11 and 60, hypotenuse 61: the sine of the angle across from 11 is 11/61." },
      { rule: "Opposite and adjacent depend on the angle you stand at. The hypotenuse is always across from the right angle.", example: "Legs 11 and 60: across from one angle 11 is opposite, from the other it is adjacent." },
      { rule: "The two acute angles add to 90°, so the sine of one is the cosine of the other.", example: "sin 9° = cos 81°." },
    ],
    "geo-solving-right-triangles": [
      { rule: "Name the side you know and the side you want from the angle, then pick the one ratio that uses both.", example: "Angle 10°, hypotenuse 50, want the opposite leg: sine, so 50 sin 10° ≈ 8.7." },
      { rule: "Unknown on top of the ratio: multiply. Unknown on the bottom: divide.", example: "Opposite 4, angle 80°: hypotenuse = 4 ÷ sin 80° ≈ 4.1." },
      { rule: "For an angle, use sin⁻¹, cos⁻¹ or tan⁻¹, with the calculator set to degrees.", example: "tan θ = 1/50, so θ = tan⁻¹(1/50) ≈ 1°." },
      { rule: "An angle of depression looking down equals the angle of elevation looking back up.", example: "Looking down 12° from a tower means looking up 12° from the ground." },
    ],
  },

  standards: {
    "geo-special-right-triangles": ["HSG-SRT.C.6", "HSG-SRT.C.8"],
    "geo-trig-ratios": ["HSG-SRT.C.6", "HSG-SRT.C.7"],
    "geo-solving-right-triangles": ["HSG-SRT.C.8"],
  },
  standardDefs: [
    ["HSG-SRT.C.6", "See that similar right triangles share side ratios fixed by their angles, which is where sine, cosine and tangent come from."],
    ["HSG-SRT.C.7", "Explain and use the link between the sine and cosine of complementary angles."],
    ["HSG-SRT.C.8", "Use trig ratios and the Pythagorean theorem to solve right triangles in real situations."],
  ],

  calculator: {
    withheld: ["geo-special-right-triangles", "geo-trig-ratios"],
    offered: ["geo-solving-right-triangles"],
  },
};
