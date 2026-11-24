import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Pre-Algebra unit 1 (scope of IM Grade 8 Unit 1, written in our own words).
 * Videos checked November 23, 2026 the way src/data/algebra2/videos.ts
 * describes: trusted channel, oEmbed 200 with that author, the watch page
 * "playableInEmbed":true and a length between 1:00 and 15:00, and an id used
 * nowhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "pa-transform-points": {
    id: "pa-transform-points-v",
    title: "Rotation Rules in Geometry 90, 180, 270",
    channel: "Mario's Math Tutoring",
    duration: "8:57",
    youtubeId: "ZFNSuEl13Xs",
  },
  "pa-angle-relationships": {
    id: "pa-angle-relationships-v",
    title: "Parallel Lines Cut by a Transversal & Angle Relationships!",
    channel: "Mashup Math",
    duration: "9:35",
    youtubeId: "5PcMbN46NMA",
  },
  "pa-triangle-angles": {
    id: "pa-triangle-angles-v",
    title: "Triangle angle example 1",
    channel: "Khan Academy",
    duration: "6:03",
    youtubeId: "hmj3_zbz2eg",
  },
};

/** The two crossings of the transversal in the parallel-lines picture (a 60° crossing). */
const T_LOW: [number, number] = [40, 30];
const T_HIGH: [number, number] = [63.094, 70];
const T_TOP: [number, number] = [74.641, 90];
const T_BOTTOM: [number, number] = [28.453, 10];

/** A 50°, 60°, 70° triangle on a base from (10, 15) to (90, 15). */
const TA: [number, number] = [10, 15];
const TB: [number, number] = [90, 15];
const TC: [number, number] = [57.392, 71.479];

export const extras: CourseExtras = {
  examples: {
    "pa-transform-points": [
      {
        kind: "A translation",
        plan: "The point slides 7 units right and 2 units down. Right and left change x, up and down change y, so we change each coordinate on its own.",
        card: { type: "multiple-choice", prompt: "Point P at (-4, 6) is translated (slid) 7 units right and 2 units down. Where is its image P′ (the point after the move)?", answer: "(3, 4)", choices: ["(3, 4)", "(-11, 4)", "(3, 8)", "(-6, 13)"] },
        steps: [
          { work: "7 units right changes x: -4 + 7 = 3", why: "Moving right makes x bigger, so we add 7 to the x-coordinate." },
          { work: "2 units down changes y: 6 − 2 = 4", why: "Moving down makes y smaller, so we subtract 2 from the y-coordinate." },
          { work: "P′ is (3, 4)", why: "Put the new x and the new y together to name the image point." },
        ],
        answer: "(3, 4)",
        check: "Undo the move: from (3, 4), go 7 left to x = -4 and 2 up to y = 6. That is the starting point (-4, 6).",
      },
      {
        kind: "A slide in a story",
        plan: "The food truck slides 3 blocks left and 5 blocks up. Right and left change x, up and down change y, so we change each coordinate on its own.",
        card: { type: "multiple-choice", prompt: "A food truck is at (4, -2) on a map grid. It moves 3 blocks left and 5 blocks up. Where is it now?", answer: "(1, 3)", choices: ["(1, 3)", "(7, 3)", "(1, -7)", "(-1, 3)"] },
        steps: [
          { work: "3 blocks left changes x: 4 − 3 = 1", why: "Moving left makes x smaller, so we subtract 3 from the x-coordinate." },
          { work: "5 blocks up changes y: -2 + 5 = 3", why: "Moving up makes y bigger, so we add 5 to the y-coordinate." },
          { work: "the food truck ends at (1, 3)", why: "Put the new x and the new y together to name where it stops." },
        ],
        answer: "(1, 3)",
        check: "Undo the move: from (1, 3), go 3 right to x = 4 and 5 down to y = -2. That is where the truck started.",
      },
      {
        kind: "A reflection over an axis",
        plan: "The point flips over the x-axis. A flip over the x-axis moves a point straight up or down, so x stays and y changes sign.",
        card: { type: "multiple-choice", prompt: "Point M at (-6, 2) is reflected (flipped) over the x-axis. Where is its image M′ (the point after the move)?", answer: "(-6, -2)", choices: ["(-6, -2)", "(6, 2)", "(6, -2)", "(2, -6)"] },
        steps: [
          { work: "a reflection over the x-axis keeps x and changes the sign of y", why: "The x-axis is the mirror. The image sits the same distance on the other side of it, straight below or above." },
          { work: "x stays -6 and y = 2 becomes -2", why: "M is 2 units above the x-axis, so its image is 2 units below it, at the same x." },
          { work: "M′ is (-6, -2)", why: "Put the unchanged x and the new y together." },
        ],
        answer: "(-6, -2)",
        check: "M and M′ are both 2 units from the x-axis and share x = -6, so the x-axis sits exactly halfway between them, as a mirror should.",
      },
      {
        kind: "A quarter turn about the origin",
        plan: "The point turns 90° clockwise around the origin. The rule for that turn is (x, y) goes to (y, -x), so we swap and then change one sign.",
        card: { type: "multiple-choice", prompt: "Point R at (3, -7) is rotated (turned) 90° clockwise about the origin (0, 0). Where is its image R′ (the point after the move)?", answer: "(-7, -3)", choices: ["(-7, -3)", "(7, 3)", "(-7, 3)", "(-3, 7)"] },
        steps: [
          { work: "90° clockwise: (x, y) goes to (y, -x)", why: "A quarter turn swaps the roles of x and y. Turning clockwise, the old x ends up as the new y with its sign changed." },
          { work: "swap to get (-7, 3)", why: "The old y, -7, becomes the new x, and the old x, 3, moves into the second spot." },
          { work: "change the second sign: R′ is (-7, -3)", why: "The clockwise rule changes the sign of the new second coordinate, so 3 becomes -3." },
        ],
        answer: "(-7, -3)",
        check: "R is in the bottom right corner of the plane. A clockwise quarter turn carries the bottom right to the bottom left, and (-7, -3) has both coordinates negative, so it is there.",
      },
      {
        kind: "One coordinate after a turn",
        plan: "The point turns 180° about the origin, and we only need the y-coordinate of the image. A half turn changes the sign of both coordinates.",
        card: { type: "numeric", prompt: "Point S at (-8, 3) is rotated (turned) 180° about the origin (0, 0). What is the y-coordinate of its image S′ (the point after the move)?", answer: -3 },
        steps: [
          { work: "180°: (x, y) goes to (-x, -y)", why: "A half turn sends a point straight through the origin to the opposite side, so both coordinates flip sign." },
          { work: "(-8, 3) goes to (8, -3)", why: "-8 becomes 8 and 3 becomes -3. Nothing swaps in a half turn." },
          { work: "the y-coordinate of S′ is -3", why: "The question asks only for the second number of the image point." },
        ],
        answer: "-3",
        check: "The origin should sit exactly halfway between S and S′. The midpoint of (-8, 3) and (8, -3) is (0, 0), so it does.",
      },
      {
        kind: "Naming the move",
        plan: "We know where the point starts and where it ends. Comparing the two points tells us whether the coordinates swapped and which signs changed.",
        card: { type: "multiple-choice", prompt: "Which single move (a slide, flip or turn) takes the point (6, -2) to (2, 6)?", answer: "a 90° counterclockwise rotation about the origin", choices: ["a 90° counterclockwise rotation about the origin", "a 90° clockwise rotation about the origin", "a reflection over the y-axis", "a 180° rotation about the origin"] },
        steps: [
          { work: "compare (6, -2) with (2, 6): the coordinates swapped places", why: "6 moved from the first spot to the second, and 2 is in the first spot. Only a quarter turn swaps coordinates." },
          { work: "the new first coordinate changed sign: -2 became 2", why: "The rule (x, y) to (-y, x) changes the sign of the new first coordinate. That is the counterclockwise rule." },
          { work: "the move is a 90° counterclockwise rotation about the origin", why: "The swap and the sign change match the counterclockwise rule exactly." },
        ],
        answer: "a 90° counterclockwise rotation about the origin",
        check: "Apply the rule to check: (-y, x) with x = 6 and y = -2 gives (2, 6), the point we wanted.",
      },
      {
        kind: "Rigid moves keep lengths",
        plan: "The segment is turned, and we want the length of its image. A turn is a rigid move, so the image is exactly as long as the original.",
        card: { type: "numeric", prompt: "Segment AB runs from A(-5, -6) to B(-5, 3). It is rotated (turned) 90° counterclockwise about the origin (0, 0). How long is the image segment A′B′ (the segment after the move)?", answer: 9 },
        steps: [
          { work: "a rotation is a rigid move, so A′B′ is as long as AB", why: "Translations, reflections and rotations move a shape without stretching or shrinking it." },
          { work: "AB is vertical: 3 − (-6) = 9", why: "Both ends have x = -5, so the length is the distance between the y-values." },
          { work: "A′B′ is 9 units long", why: "The image keeps the length of the original segment." },
        ],
        answer: "9",
        check: "Turn the ends: A goes to (6, -5) and B to (-3, -5). The image is horizontal, and 6 − (-3) = 9, the same length.",
      },
      {
        kind: "Rigid moves keep angles",
        plan: "An angle is flipped over the y-axis and we want the size of its image. A reflection is a rigid move, so the angle measure stays the same.",
        card: { type: "numeric", prompt: "Angle DEF measures 128°. It is reflected (flipped) over the y-axis. What is the measure of its image, angle D′E′F′ (the angle after the move)?", answer: 128 },
        steps: [
          { work: "a reflection is a rigid move, so it keeps every angle measure", why: "A mirror image faces the other way, and its sides still open exactly as wide as before." },
          { work: "angle D′E′F′ measures 128°", why: "The image angle has the same measure as angle DEF." },
        ],
        answer: "128",
        check: "Reflect again over the y-axis and the image lands back on angle DEF, so the two angles must have the same size.",
      },
      {
        kind: "Two moves in a row",
        plan: "The point is flipped over the y-axis and then turned 90° clockwise. We do the first move, write down the new point, then do the second move to it.",
        card: { type: "multiple-choice", prompt: "Point K at (5, 2) is reflected (flipped) over the y-axis, then rotated (turned) 90° clockwise about the origin (0, 0). Where is its image K′ (the point after the moves)?", answer: "(2, 5)", choices: ["(2, 5)", "(-5, 2)", "(-2, -5)", "(2, -5)"] },
        steps: [
          { work: "reflect over the y-axis: (5, 2) goes to (-5, 2)", why: "Over the y-axis, y stays the same and x changes sign." },
          { work: "turn 90° clockwise: (x, y) goes to (y, -x)", why: "The second move acts on the new point (-5, 2), not on the starting point." },
          { work: "(-5, 2) goes to (2, 5)", why: "Swap to get (2, -5), then change the second sign: -5 becomes 5." },
          { work: "K′ is (2, 5)", why: "That is where the point ends after both moves, in the order given." },
        ],
        answer: "(2, 5)",
        check: "Undo the moves in reverse order: turn (2, 5) 90° counterclockwise to (-5, 2), then reflect over the y-axis to (5, 2), the starting point.",
      },
      {
        kind: "Reusing a translation",
        plan: "We see one point and its image under a translation. The change in x and the change in y describe the whole slide, so we apply the same changes to the new point.",
        card: { type: "multiple-choice", prompt: "A translation (a slide) moves the point (1, -4) to (6, -1). Where does the same translation move the point (-7, 2)?", answer: "(-2, 5)", choices: ["(-2, 5)", "(-12, -1)", "(-4, 7)", "(-1, 1)"] },
        steps: [
          { work: "x changes by 6 − 1 = 5", why: "The change is the image minus the start. A positive change means the slide goes right." },
          { work: "y changes by -1 − (-4) = 3", why: "Subtracting a negative adds, so y goes up by 3." },
          { work: "(-7 + 5, 2 + 3) = (-2, 5)", why: "A translation moves every point by the same amounts, so the new point gets the same changes." },
        ],
        answer: "(-2, 5)",
        check: "Both points moved 5 right and 3 up: (1, -4) to (6, -1) and (-7, 2) to (-2, 5). The changes match.",
      },
    ],
    "pa-angle-relationships": [
      {
        kind: "Vertical angles",
        plan: "Two lines cross and we know one angle. The angle directly across from it is its vertical angle, and vertical angles are equal.",
        card: { type: "numeric", prompt: "Two straight roads cross, making four angles. One angle measures 141°. What is the measure of the vertical angle, the angle directly across the crossing from it?", answer: 141 },
        steps: [
          { work: "the vertical angle sits directly across the point", why: "Where two lines cross, the angles opposite each other are called vertical angles." },
          { work: "vertical angles are equal: 141°", why: "Each vertical angle and the angle between them make a straight line, 180°. Both take the same amount away from 180°, so they match." },
        ],
        answer: "141",
        check: "The neighbor of the 141° angle is 180 − 141 = 39°. The angle across is also next to that 39° angle, so it is 180 − 39 = 141°.",
      },
      {
        kind: "Angles on a straight line",
        plan: "Two lines cross and we want an angle next to the 47° one. Neighbors share a side and together make a straight line.",
        card: { type: "numeric", prompt: "Two straight roads cross, making four angles. One angle measures 47°. What is the measure of an angle right next to it, sharing one side?", answer: 133 },
        steps: [
          { work: "the two angles sit side by side on a straight line", why: "Neighbors at a crossing share one side, and their outside sides form one of the straight lines." },
          { work: "they add to 180°", why: "A straight line is a straight angle, 180°, and these two angles fill it exactly." },
          { work: "180 − 47 = 133", why: "Take the known angle away from 180° to get the other one." },
        ],
        answer: "133",
        check: "Add them back: 47 + 133 = 180, a straight line.",
      },
      {
        kind: "Complementary or supplementary",
        plan: "Two angles are complementary, so they add to 90°. We know one of them and need the other.",
        card: { type: "numeric", prompt: "Angles C and D are complementary (together they make a right angle). Angle C measures 28°. What is the measure of angle D?", answer: 62 },
        steps: [
          { work: "complementary angles add to 90°", why: "That is what complementary means. Supplementary angles are the ones that add to 180°." },
          { work: "angle D = 90 − 28 = 62", why: "Take the known angle away from the total to find the other one." },
        ],
        answer: "62",
        check: "28 + 62 = 90, so the two angles together make a right angle.",
      },
      {
        kind: "Three angles on a line",
        plan: "Three angles fill a straight line together. We know two of them, so the third is whatever is left of 180°.",
        card: { type: "numeric", prompt: "Three angles sit side by side along a straight line, with no gaps or overlaps. Two of them measure 35° and 88°. What does the third angle measure?", answer: 57 },
        steps: [
          { work: "the three angles add to 180°", why: "Together they fill a straight line with no gaps or overlaps, and a straight line is 180°." },
          { work: "35 + 88 = 123", why: "Add the two known angles first." },
          { work: "180 − 123 = 57", why: "The third angle is the part of 180° that is still left." },
        ],
        answer: "57",
        check: "35 + 88 + 57 = 180, so the three angles make a straight line.",
      },
      {
        kind: "Parallel lines and a transversal",
        plan: "The two angles are same-side interior angles made by a transversal across parallel lines. Those pairs add to 180°.",
        card: { type: "numeric", prompt: "Oak and Pine Streets are parallel. Elm Road crosses both (a transversal). Angles 4 and 6 are same-side interior angles: between the streets, on the same side of Elm. Angle 4 is 77°. What is angle 6?", answer: 103 },
        steps: [
          { work: "same-side interior angles sit between the lines on one side of the transversal", why: "Naming the pair tells us which rule to use." },
          { work: "with parallel lines, same-side interior angles add to 180°", why: "Angle 6 matches the angle next to angle 4, and two angles next to each other on a straight line add to 180°." },
          { work: "angle 6 = 180 − 77 = 103°", why: "Take the known angle away from 180°." },
        ],
        answer: "103",
        check: "77 + 103 = 180. If the lines were tilted toward each other the two angles would not add to exactly 180°, so parallel lines are what make this work.",
      },
      {
        kind: "Naming the angle pair",
        plan: "We are told where the two angles sit. Two questions name the pair: inside or outside the parallel lines, and same side or opposite sides of the transversal.",
        card: { type: "multiple-choice", prompt: "Two parallel lines are cut by a transversal (a line crossing both). Two of the angles are on opposite sides of the transversal, both outside the two parallel lines. What kind of angle pair are they?", answer: "alternate exterior angles", choices: ["alternate exterior angles", "alternate interior angles", "corresponding angles", "same-side interior angles"] },
        steps: [
          { work: "both angles are outside the parallel lines", why: "Angles outside the two lines are called exterior. Angles between the lines are interior." },
          { work: "they are on opposite sides of the transversal", why: "Angles on opposite sides of the transversal are called alternate." },
          { work: "so they are alternate exterior angles", why: "Put the two words together: alternate, and exterior." },
        ],
        answer: "alternate exterior angles",
        check: "With parallel lines, alternate exterior angles come out equal, like a Z shape stretched past the lines. That fits a pair on opposite sides, both outside.",
      },
      {
        kind: "Solving for x",
        plan: "Vertical angles are equal, so the two expressions give the same number of degrees. Setting them equal gives an equation to solve for x.",
        card: { type: "numeric", prompt: "Two angles are vertical angles (directly across from each other where two lines cross). One measures (5x − 12)° and the other measures (3x + 20)°. Find x.", answer: 16 },
        steps: [
          { work: "5x − 12 = 3x + 20", why: "Vertical angles are equal, so their expressions are equal." },
          { work: "2x − 12 = 20", why: "Subtract 3x from both sides so x appears on one side only." },
          { work: "2x = 32", why: "Add 12 to both sides to get the x term alone." },
          { work: "x = 16", why: "Divide both sides by 2, the number multiplying x, to get x alone." },
        ],
        answer: "16",
        check: "Put x = 16 back in: 5(16) − 12 = 68 and 3(16) + 20 = 68. Both angles are 68°, so they are equal.",
      },
      {
        kind: "All four angles at a crossing",
        plan: "Two lines cross and we know one angle. Its neighbors make straight lines with it, and the angle across is equal to it, so two sizes take turns around the point.",
        card: { type: "multiple-choice", prompt: "Two straight roads cross. One of the four angles measures 112°. Going around the point, starting at that angle, which list gives all four angles?", answer: "112°, 68°, 112°, 68°", choices: ["112°, 68°, 112°, 68°", "112°, 112°, 68°, 68°", "112°, 248°, 112°, 248°", "112°, 68°, 68°, 112°"] },
        steps: [
          { work: "each neighbor: 180 − 112 = 68", why: "An angle and the angle next to it make a straight line, so they add to 180°." },
          { work: "the angle across from 112° is 112°", why: "Angles directly across from each other are vertical angles, and those are equal." },
          { work: "going around: 112°, 68°, 112°, 68°", why: "Walking around the point, each angle is next to the one before, so the two sizes take turns." },
        ],
        answer: "112°, 68°, 112°, 68°",
        check: "112 + 68 + 112 + 68 = 360, a full turn around the point.",
      },
    ],
    "pa-triangle-angles": [
      {
        kind: "The third angle",
        plan: "We know two angles of the triangle. All three add to 180°, so the third one is what is left.",
        card: { type: "numeric", prompt: "In triangle XYZ, angle X measures 72° and angle Y measures 39°. What is the measure of angle Z?", answer: 69 },
        steps: [
          { work: "the three angles add to 180°", why: "Tear the three corners off any triangle and lay them side by side: they always fill a straight line." },
          { work: "72 + 39 = 111", why: "Add the two angles we know." },
          { work: "180 − 111 = 69", why: "The third angle is the part of 180° still left." },
        ],
        answer: "69",
        check: "72 + 39 + 69 = 180, so the three angles fit in one triangle.",
      },
      {
        kind: "The third corner of a real shape",
        plan: "A triangular sail has three corners that add to 180°. We know two of them, so the third is what is left.",
        card: { type: "numeric", prompt: "A triangular sail has two corners that measure 48° and 67°. What does its third corner measure?", answer: 65 },
        steps: [
          { work: "the three corners add to 180°", why: "Any triangle, big or small, has angles that add to 180°." },
          { work: "48 + 67 = 115", why: "Add the two corners we know." },
          { work: "180 − 115 = 65", why: "The third corner is the part of 180° still left." },
        ],
        answer: "65",
        check: "48 + 67 + 65 = 180, so the three corners fit a triangle.",
      },
      {
        kind: "An exterior angle",
        plan: "Side BC is extended past C, so the exterior angle sits at C, outside the triangle. It equals the two inside angles far from it, A and B, added together.",
        card: { type: "numeric", prompt: "In triangle ABC, angle A measures 58° and angle B measures 44°. Side BC is extended past C, making an exterior angle at C (the angle outside the triangle). What does that exterior angle measure?", answer: 102 },
        steps: [
          { work: "exterior angle at C = angle A + angle B", why: "The exterior angle and angle C make a straight line, 180°. Angles A and B also make 180° with angle C, so they add to the exterior angle." },
          { work: "58 + 44 = 102", why: "Add the two far inside angles." },
        ],
        answer: "102",
        check: "Inside angle C is 180 − 58 − 44 = 78°. The exterior angle and C make a straight line: 102 + 78 = 180.",
      },
      {
        kind: "A far angle from the exterior angle",
        plan: "We know the exterior angle at L and one of the two far inside angles. The exterior angle is their sum, so we subtract to find the other.",
        card: { type: "numeric", prompt: "In triangle JKL, side KL is extended past L. The exterior angle at L (outside the triangle) measures 140°, and angle J measures 65°. What is the measure of angle K?", answer: 75 },
        steps: [
          { work: "140 = angle J + angle K", why: "An exterior angle equals the two inside angles far from it, added together." },
          { work: "angle K = 140 − 65 = 75", why: "Take the known far angle away from the exterior angle." },
        ],
        answer: "75",
        check: "Inside angle L is 180 − 140 = 40°. Then 65 + 75 + 40 = 180, as the angles of a triangle should.",
      },
      {
        kind: "Angles written with x",
        plan: "The three angles are written with x. They add to 180°, so adding the expressions and setting the sum equal to 180 gives one equation.",
        card: { type: "numeric", prompt: "The corners of a triangular sail measure (2x + 5)°, (x + 25)° and 60°. Find x.", answer: 30 },
        steps: [
          { work: "(2x + 5) + (x + 25) + 60 = 180", why: "The three angles of a triangle add to 180°." },
          { work: "3x + 90 = 180", why: "Combine like terms: 2x + x = 3x and 5 + 25 + 60 = 90." },
          { work: "3x = 90", why: "Subtract 90 from both sides." },
          { work: "x = 30", why: "Divide both sides by 3, the number multiplying x, to get x alone." },
        ],
        answer: "30",
        check: "The angles are 2(30) + 5 = 65°, 30 + 25 = 55° and 60°. 65 + 55 + 60 = 180.",
      },
      {
        kind: "A right triangle",
        plan: "One angle of a right triangle is 90°. That leaves 90° for the other two angles together.",
        card: { type: "numeric", prompt: "A ladder leans on a wall, making a right triangle with the wall and the ground. The ladder makes a 27° angle with the ground. What angle does it make with the wall?", answer: 63 },
        steps: [
          { work: "180 − 90 = 90", why: "The right angle uses 90° of the triangle's 180°, so the other two angles share the other 90°." },
          { work: "90 − 27 = 63", why: "Take the known angle away from 90°." },
        ],
        answer: "63",
        check: "27 + 63 + 90 = 180, so the three angles make a triangle.",
      },
      {
        kind: "An isosceles triangle",
        plan: "An isosceles triangle has two equal base angles. We know the top angle, so the base angles share the rest of 180° equally.",
        card: { type: "numeric", prompt: "A triangular roof end has two equal sides, so the two angles at the bottom (the base angles) are equal. The angle at the top measures 36°. What does each base angle measure?", answer: 72 },
        steps: [
          { work: "180 − 36 = 144", why: "The two base angles together get whatever the top angle leaves of 180°." },
          { work: "144 ÷ 2 = 72", why: "The base angles are equal, so each one gets half." },
        ],
        answer: "72",
        check: "72 + 72 + 36 = 180, and the two base angles match.",
      },
      {
        kind: "Which angles fit",
        plan: "The triangle has a 95° angle, so the other two must add to exactly 85°. We add each pair and keep the one that hits 85.",
        card: { type: "multiple-choice", prompt: "A triangular pennant has one corner of 95°. Which pair could be its other two corners?", answer: "40° and 45°", choices: ["40° and 45°", "95° and 85°", "40° and 55°", "30° and 45°"] },
        steps: [
          { work: "180 − 95 = 85", why: "All three angles add to 180°, so the other two share the 85° that is left." },
          { work: "40 + 45 = 85, 95 + 85 = 180, 40 + 55 = 95, 30 + 45 = 75", why: "Add each pair to see which one comes to 85." },
          { work: "the pair is 40° and 45°", why: "Only that pair adds to exactly 85°." },
        ],
        answer: "40° and 45°",
        check: "95 + 40 + 45 = 180, so the three angles fit in one triangle.",
      },
      {
        kind: "An exterior angle with x",
        plan: "The exterior angle equals the two far inside angles added together. Writing that with the expressions gives an equation in x.",
        card: { type: "numeric", prompt: "In triangle PQR, the exterior angle at R measures (4x + 6)°. The two inside angles far from R, angles P and Q, measure (x + 30)° and (2x + 1)°. Find x.", answer: 25 },
        steps: [
          { work: "4x + 6 = (x + 30) + (2x + 1)", why: "An exterior angle equals the two inside angles far from it, added together." },
          { work: "4x + 6 = 3x + 31", why: "Combine like terms on the right: x + 2x = 3x and 30 + 1 = 31." },
          { work: "x = 25", why: "Subtract 3x and 6 from both sides." },
        ],
        answer: "25",
        check: "With x = 25 the angles are 55° and 51°, and the exterior angle is 4(25) + 6 = 106°. 55 + 51 = 106.",
      },
      {
        kind: "Angles in a ratio",
        plan: "The angles are 2, 3 and 7 equal parts. All the parts together make 180°, so we find the size of one part first.",
        card: { type: "numeric", prompt: "The three angles of a triangular banner are in the ratio 2 : 3 : 7, so they are 2 parts, 3 parts and 7 parts of the same size. What is the measure of the largest angle?", answer: 105 },
        steps: [
          { work: "2 + 3 + 7 = 12 parts", why: "Adding the ratio numbers counts how many equal parts the 180° is cut into." },
          { work: "one part = 180 ÷ 12 = 15°", why: "The 12 parts share the triangle's 180° equally." },
          { work: "largest = 7 × 15 = 105°", why: "The largest angle is 7 of those parts." },
        ],
        answer: "105",
        check: "The angles are 30°, 45° and 105°. They add to 180 and keep the ratio 2 : 3 : 7.",
      },
    ],
  },

  ideas: {
    "pa-transform-points": {
      idea: "A rigid move picks a shape up and puts it down somewhere else without stretching it. A translation slides it, a reflection flips it over a line like a mirror, and a rotation turns it around a point. On a grid, each move has a simple rule for what happens to a point's coordinates.",
      everyday: "Sliding a piece across a game board, flipping a photo in an editing app, or spinning your phone sideways to watch a video all move the picture without changing its size.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        segments: [
          { from: [5, 50], to: [95, 50], arrow: true },
          { from: [50, 5], to: [50, 95], arrow: true },
        ],
        polygons: [
          { points: [[60, 55], [80, 55], [60, 70]], vertices: ["A", "B", "C"], sides: ["4", null, "3"], fill: true },
          { points: [[40, 55], [20, 55], [40, 70]], vertices: ["A′", "B′", "C′"], sides: ["4", null, "3"], dashed: true },
        ],
        angles: [
          { at: [60, 55], from: [80, 55], to: [60, 70], right: true },
          { at: [40, 55], from: [20, 55], to: [40, 70], right: true },
        ],
        notes: [
          { at: [92, 45], text: "x" },
          { at: [53, 93], text: "y" },
        ],
      },
      caption: "Triangle ABC flipped over the y-axis lands on A′B′C′. Each x-coordinate changes sign, each y stays, and the sides and the right angle are the same size.",
      why: [
        "A reflection over the y-axis keeps every point the same height and puts it the same distance on the other side, so x changes sign and y stays.",
        "A rotation or translation moves every point the same way, so distances between points never change.",
      ],
    },
    "pa-angle-relationships": {
      idea: "When two lines cross, the angles across from each other are equal and the angles side by side add to 180°. When a third line, a transversal, crosses two parallel lines, it makes the same crossing twice. So angles in matching spots are equal, and angles that are not equal add to 180°.",
      everyday: "Look at a ladder leaning on a wall: the side rails cross every rung at the same tilt, because the rungs are parallel. A carpenter cuts each rung end at the same angle for the same reason.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        segments: [
          { from: [5, 30], to: [95, 30], arrow: true },
          { from: [5, 70], to: [95, 70], arrow: true },
          { from: T_BOTTOM, to: T_TOP },
        ],
        angles: [
          { at: T_LOW, from: [95, 30], to: T_HIGH, label: "60°" },
          { at: T_LOW, from: [5, 30], to: T_HIGH, label: "120°" },
          { at: T_HIGH, from: [95, 70], to: T_TOP, label: "60°" },
          { at: T_HIGH, from: [5, 70], to: T_LOW, label: "60°" },
        ],
        notes: [
          { at: [8, 74], text: "parallel" },
          { at: [8, 34], text: "parallel" },
        ],
      },
      caption: "The transversal crosses both parallel lines at the same tilt. Corresponding angles and alternate interior angles are both 60°, and the angle beside a 60° angle is 120°.",
      why: [
        "Parallel lines point the same way, so the transversal meets each one at the same angle.",
        "Any two angles side by side on a straight line add to 180°, so every angle in the picture is either 60° or 120°.",
      ],
    },
    "pa-triangle-angles": {
      idea: "The three angles inside any triangle add to 180°, the same as a straight line. Stretch one side past a corner and you get an exterior angle. It makes a straight line with the inside angle next to it, so it equals the other two inside angles added together.",
      everyday: "Cut a paper triangle, tear off its three corners, and line them up point to point. They always make a straight edge, whether the triangle is long and thin or almost equal on every side.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        polygons: [{ points: [TA, TB, TC], vertices: ["A", "B", "C"], fill: true }],
        segments: [{ from: TB, to: [98, 15], dashed: true }],
        angles: [
          { at: TA, from: TB, to: TC, label: "50°" },
          { at: TB, from: TA, to: TC, label: "60°" },
          { at: TC, from: TA, to: TB, label: "70°" },
          { at: TB, from: [98, 15], to: TC, label: "120°" },
        ],
      },
      caption: "The inside angles are 50°, 60° and 70°, which add to 180°. The exterior angle at B is 120°, the same as 50° + 70°, the two angles far from B.",
      why: [
        "A line through one corner parallel to the opposite side makes alternate angles equal to the other two corners, and the three angles along that line make 180°.",
        "The exterior angle and the inside angle beside it make 180°, so the exterior angle equals what the other two inside angles add to.",
      ],
    },
  },

  rules: {
    "pa-transform-points": [
      { rule: "A translation moves every point the same way: right and up add, left and down subtract.", example: "(10, -12) moved 3 left and 5 up lands at (7, -7)." },
      { rule: "Over the x-axis, (x, y) goes to (x, -y). Over the y-axis, (x, y) goes to (-x, y).", example: "(11, 14) reflected over the x-axis is (11, -14)." },
      { rule: "About the origin: 180° gives (-x, -y), 90° counterclockwise gives (-y, x), 90° clockwise gives (y, -x).", example: "(12, 10) turned 90° counterclockwise is (-10, 12)." },
      { rule: "Translations, reflections and rotations are rigid: lengths and angle measures never change.", example: "A 25-unit segment is still 25 units long after any of them." },
    ],
    "pa-angle-relationships": [
      { rule: "Vertical angles are equal. Angles side by side on a straight line add to 180°.", example: "Lines cross at 20°: the angle across is 20° and each neighbor is 160°." },
      { rule: "Complementary angles add to 90°. Supplementary angles add to 180°.", example: "The complement of 5° is 85°, and its supplement is 175°." },
      { rule: "With parallel lines, corresponding and alternate angles are equal, and same-side interior angles add to 180°.", example: "Corresponding to 170° is 170°. Same-side interior with 170° is 10°." },
      { rule: "Angles with x: an equal pair gives one expression = the other; a pair adding to 180° gives their sum = 180.", example: "Vertical (x + 100)° and (2x + 40)°: x + 100 = 2x + 40, so x = 60." },
    ],
    "pa-triangle-angles": [
      { rule: "The three angles inside any triangle add to 180°.", example: "Angles of 100° and 70° leave 10° for the third." },
      { rule: "An exterior angle equals the two inside angles far from it, added together.", example: "Far angles of 15° and 150° make an exterior angle of 165°." },
      { rule: "A right triangle has one 90° angle, so its other two angles add to 90°.", example: "A right triangle with a 5° angle has 85° as its last angle." },
      { rule: "An isosceles triangle has two equal sides, and the two angles at the ends of the third side (the base angles) are equal.", example: "Base angles of 70° each leave 180° − 140° = 40° at the top." },
      { rule: "Angles in a ratio: add the parts, divide 180° by that total, then multiply by each part.", example: "1 : 1 : 4 is 6 parts of 30°, so the angles are 30°, 30° and 120°." },
    ],
  },

  standards: {
    "pa-transform-points": ["8.G.A.1", "8.G.A.3"],
    "pa-angle-relationships": ["7.G.B.5", "8.G.A.5"],
    "pa-triangle-angles": ["8.G.A.5"],
  },
  standardDefs: [
    ["8.G.A.1", "Check by experiment that rotations, reflections and translations keep lines as lines, lengths the same, angle measures the same, and parallel lines parallel."],
    ["8.G.A.3", "Describe what translations, rotations, reflections and dilations do to shapes on the coordinate plane, using coordinates."],
    ["7.G.B.5", "Use supplementary, complementary, vertical and adjacent angles to write and solve simple equations for an unknown angle."],
    ["8.G.A.5", "Give informal arguments for the angle sum and exterior angle of triangles, and for the angles made when a transversal cuts parallel lines."],
  ],
  calculator: { withheld: ["pa-transform-points", "pa-angle-relationships", "pa-triangle-angles"] },
};
