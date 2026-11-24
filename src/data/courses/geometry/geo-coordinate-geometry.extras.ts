import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * IM Geometry Unit 6 (coordinate geometry): worked examples, ideas, rules,
 * standards and videos. Every worked example's card is written exactly the
 * way the generator writes that kind of problem, so the course checker
 * solves it.
 *
 * Videos checked Nov 23 2026: oEmbed author matches the channel, the watch
 * page says playableInEmbed true, and the length is 60 to 900 seconds.
 */
export const VIDEOS: CourseVideos = {
  "geo-distance-midpoint": {
    id: "geo-distance-midpoint-v",
    title: "Distance formula | Analytic geometry | Geometry",
    channel: "Khan Academy",
    duration: "9:39",
    youtubeId: "nyZuite17Pc",
  },
  "geo-parallel-perpendicular": {
    id: "geo-parallel-perpendicular-v",
    title: "Parallel and Perpendicular Lines: Writing Equations Through a Point (Algebra 1 / Geometry)",
    channel: "Mario's Math Tutoring",
    duration: "12:37",
    youtubeId: "xw22VahNnEs",
  },
  "geo-circle-equations": {
    id: "geo-circle-equations-v",
    title: "How To Find The Center and Radius of a Circle",
    channel: "The Organic Chemistry Tutor",
    duration: "6:37",
    youtubeId: "vSw9VAM8hfY",
  },
};

export const extras: CourseExtras = {
  examples: {
    "geo-distance-midpoint": [
      {
        kind: "Distance between two points",
        plan: "We need the straight-line distance from A to B. The plan: find the change in x and the change in y, then treat them as the legs of a right triangle.",
        card: { type: "numeric", prompt: "Find the distance between A(-3, 2) and B(5, 17).", answer: 17 },
        steps: [
          { work: "horizontal change: 5 − (-3) = 8", why: "Subtracting the x-coordinates tells how far apart the points are left to right. That is one leg of a right triangle." },
          { work: "vertical change: 17 − 2 = 15", why: "Subtracting the y-coordinates tells how far apart they are up and down. That is the other leg." },
          { work: "d² = 8² + 15² = 64 + 225 = 289", why: "The segment AB is the hypotenuse, so the Pythagorean theorem says its square is the sum of the squares of the legs." },
          { work: "d = √289 = 17", why: "Take the square root to undo the square. 17 × 17 = 289, so the distance is a whole number." },
        ],
        answer: "17",
        check: "Go the other way, from B to A: the changes are -8 and -15, and (-8)² + (-15)² is still 289. Direction never changes a distance, so 17 stands.",
      },
      {
        kind: "A distance that rounds",
        plan: "The changes here do not make a perfect square, so the distance is a decimal. The plan is the same as always, then round to the tenth at the very end.",
        card: { type: "numeric", prompt: "A drone flies in a straight line from its launch pad at (1, -4) to a landing pad at (6, 3) on a map where each unit is 1 meter. How many meters does it fly? Round to the nearest tenth.", answer: 8.6, decimalPlaces: 1 },
        steps: [
          { work: "horizontal change: 6 − 1 = 5", why: "Subtract the x-coordinates to get the left-right leg of the right triangle under the flight path." },
          { work: "vertical change: 3 − (-4) = 7", why: "Subtract the y-coordinates. Taking away a negative adds, so the up-down leg is 7." },
          { work: "d² = 5² + 7² = 25 + 49 = 74", why: "The Pythagorean theorem gives the square of the slanted side." },
          { work: "d = √74 ≈ 8.602, which rounds to 8.6", why: "74 is not a perfect square, so the root is a decimal. The hundredths digit is 0, so the tenths digit stays 6." },
        ],
        answer: "8.6",
        check: "8² = 64 and 9² = 81, and 74 sits between them, so the length must be between 8 and 9. 8.6 fits, and 8.6² = 73.96 is very close to 74.",
      },
      {
        kind: "Midpoint of a segment",
        plan: "The midpoint is halfway along the segment in both directions. The plan: average the two x-coordinates, then average the two y-coordinates.",
        card: { type: "multiple-choice", prompt: "Two friends stand at (-7, 3) and (5, -9) on a map of the park. They agree to meet at the point exactly halfway between them. Where do they meet?", answer: "(-1, -3)", choices: ["(-1, -3)", "(6, -6)", "(-2, -6)", "(-3, -1)"] },
        steps: [
          { work: "add the x-coordinates: -7 + 5 = -2", why: "An average starts with a sum. Halfway between two numbers is their sum split in two." },
          { work: "halve: -2 ÷ 2 = -1", why: "Dividing the sum by 2 gives the number exactly halfway between -7 and 5." },
          { work: "y-coordinates: (3 + (-9)) ÷ 2 = -6 ÷ 2 = -3", why: "Do the same for the y-values: add them, then halve." },
          { work: "midpoint (-1, -3)", why: "Write the average x first and the average y second." },
        ],
        answer: "(-1, -3)",
        check: "From A to the midpoint x goes up 6 and y goes down 6. From the midpoint to B, x goes up 6 and y goes down 6 again. Equal steps, so it is halfway.",
      },
      {
        kind: "Finding the other endpoint",
        plan: "We know one end, A, and the middle, M. The other end B is as far past M as M is past A. The plan: find the step from A to M and take it again.",
        card: { type: "multiple-choice", prompt: "A delivery drone starts at A(-4, 3) on a map. Halfway along its straight route it passes M(2, -1). What are the coordinates of its destination, B?", answer: "(8, -5)", choices: ["(8, -5)", "(-1, 1)", "(6, -4)", "(-10, 7)"] },
        steps: [
          { work: "from A to M: x changes by 2 − (-4) = 6, y changes by -1 − 3 = -4", why: "This is the step that takes us from one end to the middle." },
          { work: "B is the same step past M: x = 2 + 6 = 8", why: "M is halfway, so the second half of the segment is the same step as the first half." },
          { work: "y = -1 + (-4) = -5", why: "Add the same y-step to M's y-coordinate." },
          { work: "B(8, -5)", why: "Put the two coordinates together as a point." },
        ],
        answer: "(8, -5)",
        check: "Average A and B: (-4 + 8) ÷ 2 = 2 and (3 + (-5)) ÷ 2 = -1. That is M, so B is right.",
      },
      {
        kind: "Splitting a segment in a ratio",
        plan: "P cuts AB so that AP : PB = 2 : 3. The plan: turn the ratio into a fraction of the whole segment, then move that fraction of the way from A.",
        card: { type: "multiple-choice", prompt: "A trail runs straight from a trailhead at A(-2, 5) to a lookout at B(13, -5). A water station P is on the trail so that AP : PB = 2 : 3 (AP is 2 parts and PB is 3 parts). Where is P?", answer: "(4, 1)", choices: ["(4, 1)", "(7, -1)", "(6, -4)", "(5.5, 0)"] },
        steps: [
          { work: "AP : PB = 2 : 3 cuts AB into 2 + 3 = 5 equal parts, and P is 2 of them from A, so P is 2/5 of the way", why: "A ratio of the pieces becomes a fraction of the whole by adding the parts. AP takes 2 of the 5." },
          { work: "change from A to B: x changes by 15, y changes by -10", why: "This is the whole trip from A to B, across and up." },
          { work: "2/5 of each change: 2/5 × 15 = 6 and 2/5 × (-10) = -4", why: "P is only 2/5 of the way along, so it gets 2/5 of each change." },
          { work: "start at A and add: (-2 + 6, 5 + (-4)) = (4, 1)", why: "The changes say how far P is from A, so add them to A's coordinates." },
        ],
        answer: "(4, 1)",
        check: "From P to B the changes are 9 and -6. Compare with A to P, 6 and -4: each is 2 : 3, matching the ratio AP : PB.",
      },
      {
        kind: "Perimeter from coordinates",
        plan: "Perimeter is the distance all the way around. The plan: find each of the four side lengths, using a simple difference for level sides and the distance formula for slanted ones.",
        card: { type: "numeric", prompt: "A field shaped like a parallelogram has corners at A(-1, -2), B(6, -2), C(9, 2) and D(2, 2) on a map where each unit is 1 meter. How many meters is the walk around its edge?", answer: 24 },
        steps: [
          { work: "AB is level: the x-values -1 and 6 are 7 apart, and DC is level and 7 long too", why: "A and B share a y-coordinate, so AB is flat and its length is just the gap in x. The same is true for D and C." },
          { work: "BC: x changes by 3, y by 4, so BC = √(3² + 4²) = √25 = 5", why: "BC is slanted, so it is the hypotenuse of a right triangle with legs 3 and 4." },
          { work: "DA has the same changes, so DA = 5", why: "From A to D, x also changes by 3 and y by 4, so DA is the same length." },
          { work: "perimeter = 7 + 5 + 7 + 5 = 24", why: "Add the four sides to go once all the way around the shape." },
        ],
        answer: "24",
        check: "Opposite sides came out equal, 7 and 7, 5 and 5, which fits a parallelogram. 2 × 7 + 2 × 5 = 24 again.",
      },
    ],

    "geo-parallel-perpendicular": [
      {
        kind: "Slope of a perpendicular line",
        plan: "We need the slope of a line perpendicular to the one through two points. The plan: find that line's slope, then flip it and change its sign.",
        card: { type: "multiple-choice", prompt: "What is the slope of a line perpendicular to the line through (-1, 4) and (5, 8)?", answer: "-3/2", choices: ["-3/2", "2/3", "3/2", "-2/3"] },
        steps: [
          { work: "slope = (8 − 4) ÷ (5 − (-1)) = 4 ÷ 6 = 2/3", why: "Slope is rise over run: the change in y divided by the change in x. 4/6 simplifies to 2/3." },
          { work: "a perpendicular slope is the opposite reciprocal: flip 2/3 and change its sign", why: "Turning a line a quarter turn swaps its rise and run and flips one direction, which is the flip and the sign change." },
          { work: "the slope is -3/2", why: "Flipping 2/3 gives 3/2, and changing the sign gives -3/2." },
        ],
        answer: "-3/2",
        check: "Multiply the two slopes: 2/3 × (-3/2) = -6/6 = -1. Perpendicular slopes always multiply to -1.",
      },
      {
        kind: "Perpendicular slope as a number",
        plan: "The old road is given by two points. The plan: find its slope as rise over run, then take its opposite reciprocal and type it in.",
        card: { type: "numeric", prompt: "A straight road on a town map passes through (3, -1) and (7, 1). A new road must cross it at a right angle. What slope should the new road have? Write a fraction if it is not a whole number.", answer: -2 },
        steps: [
          { work: "slope of k = (1 − (-1)) ÷ (7 − 3) = 2 ÷ 4 = 1/2", why: "Rise over run between the two points. The rise is 2 and the run is 4." },
          { work: "flip 1/2 and change its sign: -2", why: "The opposite reciprocal of 1/2 is -2/1, which is the whole number -2." },
          { work: "check: (1/2) × (-2) = -1", why: "Perpendicular slopes multiply to -1, so this product confirms the answer." },
        ],
        answer: "-2",
        check: "Picture it: k climbs 1 for every 2 across. A line going down 2 for every 1 across meets it at a right angle, and that is slope -2.",
      },
      {
        kind: "Parallel line through a point",
        plan: "We want a line through (-2, 5) that never meets 3x + y = 8. The plan: copy the slope, then use the point to find the new b.",
        card: { type: "multiple-choice", prompt: "A road on a map is the line 3x + y = 8. A bike path never meets it (it is parallel) and passes through the park at (-2, 5). Which line is the bike path?", answer: "y = -3x − 1", choices: ["y = -3x − 1", "y = -3x + 8", "y = -3x + 11", "y = 3x + 11"] },
        steps: [
          { work: "3x + y = 8 is y = -3x + 8, slope -3, so the new line has slope -3", why: "Subtract 3x from both sides to see the slope. Parallel lines have the same slope." },
          { work: "put in the point: 5 = -3 × (-2) + b", why: "The new line passes through (-2, 5), so x = -2 and y = 5 must make y = -3x + b true." },
          { work: "5 = 6 + b, so b = 5 − 6 = -1", why: "Subtract 6 from both sides to get b alone." },
          { work: "y = -3x − 1", why: "Put the slope and the new b into y = mx + b." },
        ],
        answer: "y = -3x − 1",
        check: "Put x = -2 in: -3 × (-2) − 1 = 6 − 1 = 5. The line passes through (-2, 5), and its slope -3 matches the given line.",
      },
      {
        kind: "Perpendicular line through a point",
        plan: "We want a line through (4, -3) that crosses x − 2y = 6 at a right angle. The plan: find the given slope, take its opposite reciprocal, then find b from the point.",
        card: { type: "multiple-choice", prompt: "A road on a map is the line x − 2y = 6. A new street crosses it at a right angle (it is perpendicular) and passes through the school at (4, -3). Which line is the street?", answer: "y = -2x + 5", choices: ["y = -2x + 5", "y = 2x − 11", "y = -2x − 11", "y = -2x − 3"] },
        steps: [
          { work: "x − 2y = 6 has slope −A ÷ B = −1 ÷ (-2) = 1/2", why: "For Ax + By = C, solving for y gives slope −A/B. Here A = 1 and B = -2." },
          { work: "a perpendicular slope is the opposite reciprocal of 1/2: -2", why: "Flip 1/2 to get 2, then change the sign to get -2." },
          { work: "put in the point: -3 = -2 × 4 + b, so b = -3 − (-8) = 5", why: "The point must satisfy the new equation. -2 × 4 is -8, and taking away -8 adds 8." },
          { work: "y = -2x + 5", why: "Write the line with slope -2 and y-intercept 5." },
        ],
        answer: "y = -2x + 5",
        check: "At x = 4: -2 × 4 + 5 = -3, so the point is on it. And (1/2) × (-2) = -1, so the lines are perpendicular.",
      },
      {
        kind: "Parallel, perpendicular, or neither",
        plan: "We compare two lines written in different forms. The plan: get each slope, then test equal slopes and a product of -1.",
        card: { type: "multiple-choice", prompt: "Two roads on a map are the lines y = -4x + 1 and x − 4y = 8. Do they never meet (parallel), cross at a right angle (perpendicular), or neither?", answer: "Perpendicular", choices: ["Parallel", "Perpendicular", "Neither"] },
        steps: [
          { work: "y = -4x + 1 has slope -4", why: "In slope-intercept form the number in front of x is the slope." },
          { work: "x − 4y = 8 has slope −A ÷ B = −1 ÷ (-4) = 1/4", why: "In Ax + By = C form the slope is −A/B. Here A = 1 and B = -4." },
          { work: "(-4) × (1/4) = -1, so they are perpendicular", why: "The slopes are not equal, so the lines are not parallel. Their product is -1, which is the test for perpendicular." },
        ],
        answer: "Perpendicular",
        check: "-4 is -4/1. Flip it to 1/4 and change the sign to 1/4: that is the second slope exactly, the opposite reciprocal.",
      },
      {
        kind: "Naming a quadrilateral by its slopes",
        plan: "We test ABCD with slopes. The plan: compare opposite sides for a parallelogram, then check one corner for a right angle.",
        card: { type: "multiple-choice", prompt: "A plot of land has corners A(-4, -1), B(2, 2), C(1, 4) and D(-5, 1) on a map. Use the slopes of its sides to decide what shape the plot is.", answer: "A rectangle", choices: ["A rectangle", "A parallelogram that is not a rectangle", "Not a parallelogram"] },
        steps: [
          { work: "slope of AB = 3/6 = 1/2, slope of DC = 3/6 = 1/2", why: "Opposite sides AB and DC rise 3 for every 6 across, so they are parallel." },
          { work: "slope of BC = 2/(-1) = -2, slope of AD = 2/(-1) = -2", why: "The other pair of opposite sides also has equal slopes, so they are parallel too." },
          { work: "both pairs of opposite sides are parallel, so ABCD is a parallelogram", why: "That is the definition of a parallelogram." },
          { work: "(1/2) × (-2) = -1, so AB ⊥ BC and the corner at B is a right angle: a rectangle", why: "A parallelogram with one right angle has four, because its angles come in matching pairs that add to 180°." },
        ],
        answer: "A rectangle",
        check: "Check another corner: at A, sides AB and AD have slopes 1/2 and -2, which multiply to -1. Another right angle, as a rectangle needs.",
      },
    ],

    "geo-circle-equations": [
      {
        kind: "Reading the center",
        plan: "The equation is in center-radius form. The plan: match each bracket to (x − h) and (y − k) and read h and k, minding the signs.",
        card: { type: "multiple-choice", prompt: "What is the center of the circle (x − 7)² + (y + 5)² = 36?", answer: "(7, -5)", choices: ["(7, -5)", "(-7, 5)", "(-7, -5)", "(7, 5)"] },
        steps: [
          { work: "match the form (x − h)² + (y − k)² = r²; the center is (h, k)", why: "Every circle with center (h, k) can be written this way, so the brackets hold the center." },
          { work: "(x − 7)² matches (x − h)² with h = 7", why: "The bracket already subtracts 7, so h is 7." },
          { work: "(y + 5)² is (y − (-5))², so k = -5", why: "Adding 5 is the same as subtracting -5, so k is negative." },
          { work: "center (7, -5)", why: "Put h first and k second." },
        ],
        answer: "(7, -5)",
        check: "Put x = 7 and y = -5 into the left side: 0² + 0² = 0. Only the center makes both brackets zero, so (7, -5) is right.",
      },
      {
        kind: "Reading the radius",
        plan: "The number on the right side is the radius squared. The plan: take its square root.",
        card: { type: "numeric", prompt: "What is the radius of the circle (x + 2)² + (y − 6)² = 121?", answer: 11 },
        steps: [
          { work: "the right side is r², so r² = 121", why: "In (x − h)² + (y − k)² = r², the right side is the radius times itself." },
          { work: "r = √121 = 11", why: "A square root undoes squaring, and 11 × 11 = 121." },
        ],
        answer: "11",
        check: "The point (9, 6) is 11 to the right of the center (-2, 6). Put it in: 11² + 0² = 121. It lands on the circle.",
      },
      {
        kind: "Equation from center and radius",
        plan: "We know the center (-3, 8) and radius 6. The plan: put them into (x − h)² + (y − k)² = r², then tidy the signs.",
        card: { type: "multiple-choice", prompt: "A sprinkler at (-3, 8) on a lawn map waters everything within 6 feet (each unit is 1 foot). Which equation gives the edge of the watered circle?", answer: "(x + 3)² + (y − 8)² = 36", choices: ["(x + 3)² + (y − 8)² = 36", "(x − 3)² + (y + 8)² = 36", "(x + 3)² + (y − 8)² = 6", "(x + 3)² + (y − 8)² = 12"] },
        steps: [
          { work: "put h = -3 and k = 8 into (x − h)² + (y − k)²: (x − (-3))² + (y − 8)², which is (x + 3)² + (y − 8)²", why: "The form subtracts the center coordinates. Subtracting -3 is adding 3." },
          { work: "the right side is r² = 6² = 36", why: "The equation compares squared distances, so the radius goes in squared." },
          { work: "(x + 3)² + (y − 8)² = 36", why: "Put the two sides together." },
        ],
        answer: "(x + 3)² + (y − 8)² = 36",
        check: "The point (3, 8) is 6 to the right of the center. Put it in: 6² + 0² = 36. It is on the circle, as it should be.",
      },
      {
        kind: "Equation from center and a point",
        plan: "We know the center and one point on the circle. The plan: the squared distance between them is r², so find it with the changes in x and y.",
        card: { type: "multiple-choice", prompt: "A phone tower stands at (2, -1) on a map. Its signal reaches exactly as far as a house at (5, 3). Which equation gives the edge of the tower's range?", answer: "(x − 2)² + (y + 1)² = 25", choices: ["(x − 2)² + (y + 1)² = 25", "(x − 2)² + (y + 1)² = 7", "(x + 2)² + (y − 1)² = 25", "(x − 5)² + (y − 3)² = 25"] },
        steps: [
          { work: "the radius runs from the center to the point: x goes from 2 to 5, a change of 3, and y goes from -1 to 3, a change of 4", why: "Every point on a circle is one radius from the center, so the radius is this segment." },
          { work: "r² = 3² + 4² = 9 + 16 = 25", why: "The Pythagorean theorem gives the squared length. The equation needs r², so no square root is needed." },
          { work: "center (2, -1) gives (x − 2)² + (y + 1)²", why: "Subtract each center coordinate. Subtracting -1 is adding 1." },
          { work: "(x − 2)² + (y + 1)² = 25", why: "Set the left side equal to r²." },
        ],
        answer: "(x − 2)² + (y + 1)² = 25",
        check: "Put the point (5, 3) into the answer: (5 − 2)² + (3 + 1)² = 9 + 16 = 25. It works, so the point is on this circle.",
      },
      {
        kind: "Completing the square for center and radius",
        plan: "The equation is multiplied out, so the center is hidden. The plan: complete the square for x and for y to get back to (x − h)² + (y − k)² = r².",
        card: { type: "multiple-choice", prompt: "A radar's range on a map is the circle x² + 10x + y² − 4y − 7 = 0. Complete the square to find where the radar is (the center) and how far it reaches (the radius).", answer: "center (-5, 2), radius 6", choices: ["center (-5, 2), radius 6", "center (5, -2), radius 6", "center (-5, 2), radius 36", "center (5, -2), radius 36"] },
        steps: [
          { work: "group the x terms and the y terms, constant on the right: (x² + 10x) + (y² − 4y) = 7", why: "Add 7 to both sides so the plain number is out of the way, and pair each square with its own letter." },
          { work: "half of 10 is 5, squared is 25; half of -4 is -2, squared is 4", why: "x² + 10x + 25 is (x + 5)², a perfect square. The same trick turns y² − 4y + 4 into (y − 2)²." },
          { work: "add both to each side: (x + 5)² + (y − 2)² = 7 + 25 + 4 = 36", why: "Adding the same amounts to both sides keeps the equation balanced." },
          { work: "center (-5, 2), radius √36 = 6", why: "(x + 5) is (x − (-5)), so h = -5, and k = 2. The right side 36 is r², so r = 6." },
        ],
        answer: "center (-5, 2), radius 6",
        check: "Multiply (x + 5)² + (y − 2)² = 36 back out: x² + 10x + 25 + y² − 4y + 4 = 36, which becomes x² + 10x + y² − 4y − 7 = 0. A match.",
      },
      {
        kind: "Radius by completing the square",
        plan: "Only the radius is asked, so the key number is the right side after completing the square. The plan: add both completing amounts to the right side.",
        card: { type: "numeric", prompt: "What is the radius of the circle x² − 8x + y² + 2y = 47?", answer: 8 },
        steps: [
          { work: "group the x terms and the y terms, constant on the right: (x² − 8x) + (y² + 2y) = 47", why: "The constant is already on the right, so just pair up the x terms and the y terms." },
          { work: "half of -8 is -4, squared is 16; half of 2 is 1, squared is 1", why: "These are the numbers that turn each group into a perfect square." },
          { work: "add both to each side: (x − 4)² + (y + 1)² = 47 + 16 + 1 = 64", why: "Whatever goes into the left side must go into the right side as well." },
          { work: "center (4, -1), radius √64 = 8", why: "The right side is r², and 8 × 8 = 64." },
        ],
        answer: "8",
        check: "The point (12, -1) is 8 to the right of the center (4, -1). Put it in the original: 144 − 96 + 1 − 2 = 47. It is on the circle.",
      },
      {
        kind: "Inside, on, or outside",
        plan: "The left side of the equation is the squared distance from the center. The plan: put the point in and compare the result with r².",
        card: { type: "multiple-choice", prompt: "A phone tower's range on a map is the circle (x − 1)² + (y − 2)² = 20. A house is at (4, -2). Is the house inside the circle (it gets signal), on the circle, or outside the circle?", answer: "Outside", choices: ["Inside", "On the circle", "Outside"] },
        steps: [
          { work: "put the point into the left side: (4 − 1)² + (-2 − 2)²", why: "The left side measures how far the point is from the center (1, 2), squared." },
          { work: "= 3² + (-4)² = 25", why: "Square each change and add them." },
          { work: "compare with r² = 20: 25 > 20, so the point is outside", why: "A squared distance bigger than r² means the point is farther away than the radius." },
        ],
        answer: "Outside",
        check: "The point is 5 from the center, since √25 = 5. The radius is √20, about 4.47. 5 is more than 4.47, so the point is outside.",
      },
    ],
  },

  ideas: {
    "geo-distance-midpoint": {
      idea: "On a grid, any two points are the corners of a hidden right triangle: one leg goes across, one goes up. The segment joining them is the slanted side, so the Pythagorean theorem gives its length. The midpoint sits halfway across and halfway up, so you average the coordinates. A point a third of the way along takes a third of each change.",
      everyday: "A map app saying a cafe is 3 blocks east and 4 blocks north has a straight-line distance of 5 blocks, the length a drone would fly.",
      picture: {
        kind: "figure",
        width: 10,
        height: 10,
        polygons: [{ points: [[1, 1], [7, 1], [7, 9]], vertices: ["A", "C", "B"], sides: ["6", "8", "10"] }],
        angles: [{ at: [7, 1], from: [1, 1], to: [7, 9], right: true }],
        points: [{ at: [4, 5], label: "M" }],
      },
      caption: "AB is the slanted side of a right triangle with legs 6 across and 8 up, so AB = √(36 + 64) = 10. M sits halfway along it.",
      why: [
        "The changes in x and y are the legs, so d = √((change in x)² + (change in y)²).",
        "Halfway means half of each change, which lands on the average of the coordinates.",
      ],
    },
    "geo-parallel-perpendicular": {
      idea: "Slope tells how steep a line is: how much it rises for each step across. Lines that never meet climb at exactly the same rate, so parallel lines share a slope. Turn a line a quarter turn and its rise and run swap places, and one of them changes direction. That is why a perpendicular slope is flipped with its sign changed, and why the two slopes multiply to -1.",
      everyday: "Rows of seats in a stadium are parallel, all with the same slant. The aisle that cuts straight across them meets every row at a right angle.",
      picture: {
        kind: "figure",
        width: 10,
        height: 10,
        segments: [
          { from: [0, 1], to: [8, 5] },
          { from: [0, 5], to: [8, 9] },
          { from: [2, 7], to: [5, 1] },
        ],
        angles: [{ at: [4, 3], from: [8, 5], to: [2, 7], right: true }],
        notes: [
          { at: [8.2, 4], text: "slope 1/2" },
          { at: [8.2, 8], text: "slope 1/2" },
          { at: [5.2, 1.2], text: "slope -2" },
        ],
      },
      caption: "The two lines with slope 1/2 never meet. The line with slope -2 crosses both at right angles, and 1/2 × (-2) = -1.",
      why: [
        "Equal slopes rise at the same rate, so the gap between the lines never closes.",
        "A quarter turn sends a step of (run, rise) to (-rise, run), so the new slope is -run/rise: the opposite reciprocal.",
      ],
    },
    "geo-circle-equations": {
      idea: "A circle is every point that sits exactly r away from its center. Use the Pythagorean theorem on the trip from the center (h, k) to any point (x, y): the legs are x − h and y − k, and the slanted side is r. So every point on the circle obeys (x − h)² + (y − k)² = r². When the brackets are multiplied out, completing the square puts them back.",
      everyday: "A phone tower reaches every spot within 5 miles. The edge of its coverage is a circle, the same 5 miles from the tower in every direction.",
      picture: {
        kind: "figure",
        width: 12,
        height: 12,
        circles: [{ center: [6, 6], r: 5 }],
        polygons: [{ points: [[6, 6], [10, 6], [10, 9]], sides: ["4", "3", "5"], dashed: true }],
        angles: [{ at: [10, 6], from: [6, 6], to: [10, 9], right: true }],
        points: [
          { at: [6, 6], label: "(h, k)" },
          { at: [10, 9], label: "(x, y)" },
        ],
      },
      caption: "From the center, the point (x, y) is 4 across and 3 up, and 4² + 3² = 5². Every point on this circle makes the same sum, the radius squared.",
      why: [
        "The distance from (h, k) to (x, y) is r, and squaring the distance formula gives (x − h)² + (y − k)² = r².",
        "Completing the square rebuilds each bracket: x² − 2hx needs h² added to become (x − h)².",
      ],
    },
  },

  rules: {
    "geo-distance-midpoint": [
      { rule: "Distance: square the change in x and the change in y, add them, then take the square root.", example: "(0, 0) to (30, 40): √(900 + 1600) = √2500 = 50" },
      { rule: "Midpoint: average the x-coordinates and average the y-coordinates.", example: "(10, 20) and (30, 60) → (20, 40)" },
      { rule: "To split AB so AP : PB = a : b, move a/(a + b) of each change from A.", example: "A(0, 0), B(30, 60), 1 : 2 → 1/3 of the way: (10, 20)" },
      { rule: "Perimeter: find every side length and add them all.", example: "(0, 0), (40, 0), (40, 30): 40 + 30 + 50 = 120" },
    ],
    "geo-parallel-perpendicular": [
      { rule: "Parallel lines have equal slopes.", example: "y = 7x + 1 and y = 7x − 20 are parallel" },
      { rule: "Perpendicular slopes are opposite reciprocals: flip and change the sign. They multiply to -1.", example: "slope 7 → slope -1/7" },
      { rule: "For a line through a point, use the slope, put in the point, and solve for b.", example: "slope 6 through (10, 70): 70 = 60 + b, so b = 10" },
      { rule: "Rectangle by slopes: both pairs of opposite sides parallel, and one corner's slopes multiply to -1.", example: "AB slope 6/7 and BC slope -7/6 meet at a right angle" },
    ],
    "geo-circle-equations": [
      { rule: "(x − h)² + (y − k)² = r² has center (h, k). The signs in the brackets are the opposite of the center's.", example: "(x + 20)² + (y − 30)² = 400 → center (-20, 30)" },
      { rule: "The right side is r², so the radius is its square root.", example: "= 400 → r = 20" },
      { rule: "Complete the square: add (half the coefficient)² for x and for y to both sides.", example: "x² + 40x → add 400 → (x + 20)²" },
      { rule: "Put a point into the left side: less than r² is inside, equal is on, more is outside.", example: "(20, 0) in x² + y² = 300: 400 > 300, outside" },
    ],
  },

  standards: {
    "geo-distance-midpoint": ["8.G.B.8", "HSG-GPE.B.6", "HSG-GPE.B.7"],
    "geo-parallel-perpendicular": ["HSG-GPE.B.5", "HSG-GPE.B.4"],
    "geo-circle-equations": ["HSG-GPE.A.1", "HSG-GPE.B.4"],
  },

  standardDefs: [
    ["8.G.B.8", "Use the Pythagorean theorem to find the distance between two points in a coordinate system."],
    ["HSG-GPE.B.6", "Find the point on a directed line segment between two given points that splits the segment in a given ratio."],
    ["HSG-GPE.B.7", "Use coordinates to compute perimeters of polygons and areas of triangles and rectangles."],
    ["HSG-GPE.B.5", "Prove the slope rules for parallel and perpendicular lines and use them, for example to write the equation of a parallel or perpendicular line."],
    ["HSG-GPE.B.4", "Use coordinates to prove simple geometric facts algebraically, such as that four points make a rectangle or that a point lies on a circle."],
    ["HSG-GPE.A.1", "Derive the equation of a circle from its center and radius with the Pythagorean theorem, and complete the square to find the center and radius."],
  ],

  calculator: {
    offered: ["geo-distance-midpoint"],
    withheld: ["geo-parallel-perpendicular", "geo-circle-equations"],
  },
};
