import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Pythagorean Theorem and Irrational Numbers (IM Grade 8 Unit 8): worked
 * examples, ideas, rules, standards and videos. Every example card is written
 * in its generator's exact prompt format, so the unit's checker solves it.
 */

export const VIDEOS: CourseVideos = {
  // Verified Nov 23 2026: oEmbed 200 with the channel named, playableInEmbed true, length in range.
  "pa-roots-irrationals": { id: "pa-roots-irrationals-v", title: "Introduction to rational and irrational numbers", channel: "Khan Academy", duration: "5:54", youtubeId: "cLP7INqs3JM" },
  "pa-pythagorean-theorem": { id: "pa-pythagorean-theorem-v", title: "The Pythagorean Theorem", channel: "Math Antics", duration: "12:55", youtubeId: "WqhlG3Vakw8" },
  // Verified Nov 27 2026: oEmbed 200, Khan Academy; the same first video the skill's lesson list plays.
  "pa-pythagorean-applications": { id: "pa-pythagorean-applications-v", title: "Example finding distance with Pythagorean theorem", channel: "Khan Academy", duration: "3:40", youtubeId: "apkT6rVE8qo" },
};

export const extras: CourseExtras = {
  examples: {
    "pa-roots-irrationals": [
      {
        kind: "Side of a square from its area",
        plan: "We know the area of a square and want its side. The area is side times side, so the plan is to find the number that times itself makes 169.",
        card: { type: "numeric", prompt: "A square has an area of 169 square inches. How long is each side, in inches?", answer: 13 },
        steps: [
          { work: "side × side = area, so s² = 169", why: "A square has four equal sides, and its area is one side times another, which is the side squared." },
          { work: "13 × 13 = 169", why: "Try numbers near the answer: 12 × 12 = 144 is too small and 13 × 13 = 169 fits exactly." },
          { work: "s = √169 = 13", why: "The number whose square is 169 is its square root. A length is positive, so we use the positive root." },
        ],
        answer: "13",
        check: "A square with 13-inch sides has area 13 × 13 = 169 square inches, the area we were given.",
      },
      {
        kind: "Edge of a cube from its volume",
        plan: "We know the volume of a cube and want its edge. The volume is edge times edge times edge, so we look for the number that cubed makes 125.",
        card: { type: "numeric", prompt: "A cube has a volume of 125 cubic centimeters. How long is each edge, in centimeters?", answer: 5 },
        steps: [
          { work: "edge × edge × edge = volume, so e³ = 125", why: "A cube's length, width and height are all the same edge, so its volume is that edge used three times." },
          { work: "5 × 5 × 5 = 125", why: "4 × 4 × 4 = 64 is too small, and 5 × 5 × 5 = 25 × 5 = 125 fits exactly." },
          { work: "e = ∛125 = 5", why: "The number whose cube is 125 is called its cube root, written ∛125." },
        ],
        answer: "5",
        check: "A cube with 5 cm edges holds 5 × 5 × 5 = 125 cubic centimeters, which matches.",
      },
      {
        kind: "Solving x² = p",
        plan: "We need every number whose square is 30. A number and its opposite have the same square, and 30 is not a perfect square, so the answers stay as roots.",
        card: { type: "multiple-choice", prompt: "Solve x² = 30.", answer: "x = √30 or x = -√30", choices: ["x = √30 or x = -√30", "x = √30", "x = 15 or x = -15", "x = 5 or x = -5"] },
        steps: [
          { work: "x² = 30 asks for every number whose square is 30", why: "Squaring a positive number and squaring its opposite give the same result, so we expect two answers." },
          { work: "(√30)² = 30 and (-√30)² = 30", why: "√30 is defined as the positive number whose square is 30, and its opposite squares to 30 too." },
          { work: "x = √30 or x = -√30", why: "30 sits between the perfect squares 25 and 36, so no whole number works and the exact answers keep the √." },
        ],
        answer: "x = √30 or x = -√30",
        check: "√30 is about 5.48, and 5.48 × 5.48 is about 30.0. The negative one squares to the same thing.",
      },
      {
        kind: "Solving x³ = p",
        plan: "We need the number whose cube is -216. A cube of a negative number is negative, so the answer is negative, and there is only one.",
        card: { type: "numeric", prompt: "Solve x³ = -216.", answer: -6 },
        steps: [
          { work: "x³ = -216 asks for the number whose cube is -216", why: "Cubing means using the number as a factor three times, so we look for a number that does that to make -216." },
          { work: "(-6) × (-6) × (-6) = 36 × (-6) = -216", why: "Two negatives make a positive 36, and the third negative makes the product negative again." },
          { work: "a cube root has only one value, so x = -6", why: "Positive 6 cubed is +216, so it does not work. Unlike squares, cubes keep the sign, so there is one answer." },
        ],
        answer: "-6",
        check: "Put it back: (-6)³ = -216, which is the right side of the equation.",
      },
      {
        kind: "A root between two whole numbers",
        plan: "75 is not a perfect square, so √75 is not a whole number. The plan is to find the perfect squares just below and just above 75.",
        card: { type: "multiple-choice", prompt: "√75 is between which two whole numbers?", answer: "8 and 9", choices: ["7 and 8", "8 and 9", "37 and 38", "9 and 10"] },
        steps: [
          { work: "perfect squares near 75: 8² = 64 and 9² = 81", why: "Listing squares 7² = 49, 8² = 64, 9² = 81 shows that 75 falls between 64 and 81." },
          { work: "64 < 75 < 81", why: "A bigger number has a bigger square root, so the order of the squares tells us the order of the roots." },
          { work: "so 8 < √75 < 9", why: "√64 is 8 and √81 is 9, and √75 must sit between them." },
        ],
        answer: "8 and 9",
        check: "75 is much closer to 81 than to 64, so √75 should be near 9. Indeed 8.7 × 8.7 = 75.69.",
      },
      {
        kind: "Rational or irrational",
        plan: "We sort each number in the list. A number is rational if it can be written as a fraction of integers, and irrational if its decimal never stops or repeats.",
        card: {
          type: "multiple-choice",
          prompt: "Which of these numbers is irrational (it cannot be written as a fraction of two whole numbers): -4, 0.3636..., 5/8, √12? (A decimal ending in ... repeats its pattern forever.)",
          answer: "√12",
          choices: ["-4", "0.3636...", "5/8", "√12"],
        },
        steps: [
          { work: "-4 = -4/1 and 5/8 is already a fraction", why: "Every integer is a fraction over 1, and a fraction of integers is rational by definition." },
          { work: "0.3636... repeats 36 forever", why: "Any decimal that repeats a block forever can be turned into a fraction, so it is rational." },
          { work: "12 is not a perfect square, so √12 is irrational", why: "3² = 9 and 4² = 16, so √12 is between 3 and 4, and its decimal never stops or repeats." },
        ],
        answer: "√12",
        check: "Each of the other three can be written as a fraction: -4/1, 4/11 for 0.3636..., and 5/8. √12 cannot.",
      },
      {
        kind: "A repeating decimal as a fraction",
        plan: "The decimal 0.454545... repeats a block of two digits. We call it x, shift it by 100 so the repeats line up, and subtract so the endless tail cancels.",
        card: { type: "multiple-choice", prompt: "The decimal 0.454545... repeats 45 forever. Write it as a fraction in lowest terms.", answer: "5/11", choices: ["5/11", "9/20", "5/111", "1/45"] },
        steps: [
          { work: "let x = 0.454545...", why: "Giving the decimal a name lets us write equations about it." },
          { work: "100x = 45.454545...", why: "The block 45 has two digits, so multiplying by 100 moves the point past exactly one block." },
          { work: "100x − x = 45, so 99x = 45", why: "Both numbers have the same endless tail .454545..., so subtracting removes it completely." },
          { work: "x = 45/99 = 5/11", why: "Divide both sides by 99, then divide the top and bottom by their common factor 9." },
        ],
        answer: "5/11",
        check: "Divide 5 by 11: 11 goes into 50 four times with 6 left, then into 60 five times with 5 left, so 0.4545... repeats.",
      },
    ],
    "pa-pythagorean-theorem": [
      {
        kind: "Finding the hypotenuse",
        plan: "We know both legs of a right triangle and want the hypotenuse, the side across from the right angle. We square the legs, add, and take the square root.",
        card: { type: "numeric", prompt: "A right triangle has legs (the two sides that meet at the right angle) of 9 cm and 12 cm. How long is the hypotenuse (the longest side)?", answer: 15 },
        steps: [
          { work: "a² + b² = c², with c the hypotenuse", why: "The Pythagorean Theorem says the squares on the two legs add up to the square on the hypotenuse." },
          { work: "9² + 12² = 81 + 144 = 225", why: "Square each leg first, then add the two squares." },
          { work: "c² = 225, so c = √225 = 15", why: "225 is the hypotenuse squared, so the hypotenuse itself is its square root, and 15 × 15 = 225." },
        ],
        answer: "15",
        check: "15 is longer than both legs, as a hypotenuse must be, and 9² + 12² = 15² holds.",
      },
      {
        kind: "Finding a leg, rounded",
        plan: "We know the hypotenuse and one leg and want the other leg. The hypotenuse's square is the biggest, so we subtract, then take the root and round.",
        card: { type: "numeric", prompt: "A right triangle has a hypotenuse (the longest side) of 10 m and one leg (a side next to the right angle) of 4 m. How long is the other leg? Round to the nearest tenth.", answer: 9.2, decimalPlaces: 1 },
        steps: [
          { work: "a² + b² = c², and the hypotenuse c = 10", why: "The 10 m side is the hypotenuse, so its square goes alone on one side of the equation." },
          { work: "4² + b² = 10², so b² = 100 − 16 = 84", why: "Subtract 4² = 16 from both sides to get the missing leg's square by itself." },
          { work: "b = √84 ≈ 9.2", why: "84 is not a perfect square, so the root is a long decimal, 9.165..., which rounds to 9.2." },
        ],
        answer: "9.2",
        check: "4² + 9.2² = 16 + 84.64 = 100.64, very close to 10² = 100. The small gap comes from rounding.",
      },
      {
        kind: "A ladder against a wall",
        plan: "The wall, the ground and the ladder form a right triangle, with the right angle where the wall meets the ground. The ladder is the hypotenuse and we want a leg.",
        card: { type: "numeric", prompt: "A 25-foot ladder leans against a wall with its base 7 feet from the wall. How high up the wall does the ladder reach?", answer: 24 },
        steps: [
          { work: "the ladder (25 ft) is the hypotenuse; the ground distance (7 ft) and the height h are the legs", why: "The ladder is across from the right angle at the bottom of the wall, so it is the hypotenuse." },
          { work: "7² + h² = 25²", why: "Put the known lengths into a² + b² = c², with the ladder as c." },
          { work: "h² = 625 − 49 = 576", why: "Subtract 7² = 49 from 25² = 625 to get the height squared by itself." },
          { work: "h = √576 = 24 feet", why: "24 × 24 = 576, so the ladder reaches 24 feet up the wall." },
        ],
        answer: "24",
        check: "7² + 24² = 49 + 576 = 625 = 25², so the three lengths really make a right triangle.",
      },
      {
        kind: "The diagonal of a screen",
        plan: "A screen's width and height meet at a right angle, so the diagonal is a hypotenuse. We add the squares of the width and height and take the root.",
        card: { type: "numeric", prompt: "A TV screen is 40 inches wide and 23 inches tall. How long is the diagonal of the screen? Round to the nearest tenth.", answer: 46.1, decimalPlaces: 1 },
        steps: [
          { work: "the width and height are the legs, and the diagonal d is the hypotenuse", why: "The corner of the screen is a right angle, and the diagonal goes across from it." },
          { work: "40² + 23² = d²", why: "This is the Pythagorean Theorem with the two sides of the screen as the legs." },
          { work: "1600 + 529 = 2129, so d² = 2129", why: "Square each side, then add the squares." },
          { work: "d = √2129 ≈ 46.1 inches", why: "2129 is not a perfect square. Its root is 46.14..., which rounds to 46.1." },
        ],
        answer: "46.1",
        check: "46² = 2116 and 47² = 2209, so √2129 is between 46 and 47 and close to 46, as we found.",
      },
      {
        kind: "The length of a ramp",
        plan: "A ramp, the ground under it and its height make a right triangle. The rise and the ground distance are the legs, and the sloped ramp is the hypotenuse.",
        card: { type: "numeric", prompt: "A ramp rises 2 feet over a distance of 15 feet along the ground. How long is the sloped surface of the ramp? Round to the nearest tenth.", answer: 15.1, decimalPlaces: 1 },
        steps: [
          { work: "the rise and the ground distance are the legs, and the ramp r is the hypotenuse", why: "The rise goes straight up and the ground goes straight across, so they meet at a right angle." },
          { work: "2² + 15² = r²", why: "Use a² + b² = c² with the sloped ramp as c." },
          { work: "4 + 225 = 229", why: "Square each leg and add: 2² = 4 and 15² = 225." },
          { work: "r = √229 ≈ 15.1 feet", why: "15² = 225 is just under 229, so the root is a little more than 15: about 15.13, which rounds to 15.1." },
        ],
        answer: "15.1",
        check: "The ramp is only a bit longer than the 15 feet of ground it covers, which makes sense for a gentle slope.",
      },
      {
        kind: "An exact length as a square root",
        plan: "We want the exact hypotenuse, so we do not round. We add the squares of the legs, and if the sum is not a perfect square the answer stays a root.",
        card: { type: "multiple-choice", prompt: "A right triangle has legs of length 2 and 7. What is the exact length of the hypotenuse (the longest side)? Leave it as a square root.", answer: "√53", choices: ["√53", "9", "√45", "53"] },
        steps: [
          { work: "a² + b² = c²", why: "The squares of the legs add up to the square of the hypotenuse." },
          { work: "2² + 7² = 4 + 49 = 53", why: "Square each leg, then add the two squares." },
          { work: "c = √53, which stays a root because 53 is not a perfect square", why: "7² = 49 and 8² = 64, so no whole number squares to 53. The exact answer is √53." },
        ],
        answer: "√53",
        check: "√53 is a bit more than 7, longer than both legs, as the hypotenuse must be. Squaring √53 gives back 53.",
      },
    ],
    "pa-pythagorean-applications": [
      {
        kind: "Distance between two points",
        plan: "The straight line between two points is the hypotenuse of a right triangle whose legs go straight across and straight up. We find the legs, then use the theorem.",
        card: { type: "numeric", prompt: "On a map grid where 1 unit is 1 km, a school is at (-2, 3) and a pool is at (4, 11). How far apart are they in a straight line, in km?", answer: 10 },
        steps: [
          { work: "draw a right triangle with a horizontal leg and a vertical leg", why: "Going across and then up meets at a right angle, so the straight path is a hypotenuse." },
          { work: "horizontal leg: from x = -2 to x = 4 is 6 units; vertical leg: from y = 3 to y = 11 is 8 units", why: "Count the gap between the x-coordinates and the gap between the y-coordinates." },
          { work: "6² + 8² = 36 + 64 = 100", why: "Square each leg and add, as the Pythagorean Theorem says." },
          { work: "distance = √100 = 10", why: "100 is the distance squared, so the distance is its square root." },
        ],
        answer: "10",
        check: "The legs 6 and 8 are double the 3, 4, 5 triangle, so the distance is double 5, which is 10.",
      },
      {
        kind: "A distance rounded to a tenth",
        plan: "Same plan as any distance: find the across gap and the up gap, then use the theorem. This time the sum is not a perfect square, so we round.",
        card: { type: "numeric", prompt: "What is the distance between (0, -1) and (5, 3)? Round to the nearest tenth.", answer: 6.4, decimalPlaces: 1 },
        steps: [
          { work: "draw a right triangle with a horizontal leg and a vertical leg", why: "The two points are corners of a right triangle whose hypotenuse is the distance we want." },
          { work: "horizontal leg: from x = 0 to x = 5 is 5 units; vertical leg: from y = -1 to y = 3 is 4 units", why: "From -1 up to 3 is 1 step to reach 0 and 3 more steps, so 4 units." },
          { work: "5² + 4² = 25 + 16 = 41", why: "Square each leg and add them." },
          { work: "distance = √41 ≈ 6.4", why: "41 is between 36 and 49, so the root is between 6 and 7. It is 6.40..., which rounds to 6.4." },
        ],
        answer: "6.4",
        check: "6.4² = 40.96, very close to 41, so 6.4 is the right tenth.",
      },
      {
        kind: "An exact distance",
        plan: "We want the exact distance, so the answer can stay a square root. We find the gaps in x and y, square, add, and keep the root.",
        card: { type: "multiple-choice", prompt: "On a map grid where 1 unit is 1 km, a cafe is at (1, 1) and a bus stop is at (3, 6). How far apart are they in a straight line? Give the exact distance in km, as a square root.", answer: "√29", choices: ["√29", "7", "29", "√21"] },
        steps: [
          { work: "draw a right triangle with a horizontal leg and a vertical leg", why: "The distance is the slanted side, the hypotenuse of that triangle." },
          { work: "horizontal leg: from x = 1 to x = 3 is 2 units; vertical leg: from y = 1 to y = 6 is 5 units", why: "Subtract the coordinates to get how far apart the points are each way." },
          { work: "2² + 5² = 4 + 25 = 29", why: "The squares of the legs add up to the square of the distance." },
          { work: "distance = √29, exact because 29 is not a perfect square", why: "No whole number squares to 29, so the exact distance is written √29." },
        ],
        answer: "√29",
        check: "√29 is a bit more than 5, longer than both legs and shorter than walking 2 + 5 = 7 along the grid.",
      },
      {
        kind: "Is it a right triangle?",
        plan: "The converse of the Pythagorean Theorem says a triangle is right exactly when the two shorter sides' squares add up to the longest side's square. We test that.",
        card: {
          type: "multiple-choice",
          prompt: "A builder checks a corner of a frame. The two sides at the corner are 20 and 21 inches long, and the straight line between their far ends is 29 inches. Is the corner a right angle?",
          answer: "Yes, because 20² + 21² = 29²",
          choices: ["Yes, because 20² + 21² = 29²", "No, because 20² + 21² ≠ 29²", "Yes, because 20 + 21 > 29"],
        },
        steps: [
          { work: "the longest side, 29, is the only side that could be the hypotenuse", why: "The side across from the corner is the longest, so it is the hypotenuse." },
          { work: "20² + 21² = 400 + 441 = 841", why: "Square the two shorter sides and add them." },
          { work: "29² = 841", why: "Square the longest side to compare: 29 × 29 = 841." },
          { work: "841 = 841, so by the converse of the Pythagorean Theorem it is a right triangle", why: "The sums match, and only a right triangle makes them match." },
        ],
        answer: "Yes, because 20² + 21² = 29²",
        check: "Change one side to 30 and the test fails: 400 + 441 = 841 is not 900. Only the exact match means a right angle.",
      },
      {
        kind: "The diagonal of a box",
        plan: "The long diagonal of a box needs the theorem twice. First the diagonal across the bottom, then a second right triangle made of that diagonal and the height.",
        card: { type: "numeric", prompt: "A box is 2 feet long, 3 feet wide and 6 feet tall. How long is the diagonal from one bottom corner to the opposite top corner?", answer: 7 },
        steps: [
          { work: "across the bottom: 2² + 3² = 4 + 9 = 13, so the bottom diagonal squared is 13", why: "The length and width meet at a right angle on the floor of the box, so the bottom diagonal is a hypotenuse." },
          { work: "the bottom diagonal and the height 6 are the legs of a right triangle whose hypotenuse is the box diagonal", why: "The height stands straight up from the floor, so it meets the bottom diagonal at a right angle." },
          { work: "13 + 6² = 13 + 36 = 49", why: "We already have the bottom diagonal squared, 13, so we just add the height squared." },
          { work: "diagonal = √49 = 7 feet", why: "49 is the box diagonal squared, and 7 × 7 = 49." },
        ],
        answer: "7",
        check: "2² + 3² + 6² = 4 + 9 + 36 = 49 = 7², so the three edges and the diagonal fit together.",
      },
      {
        kind: "A straight-line trip",
        plan: "Walking east and then north turns a corner at a right angle, so the two parts of the walk are legs. The straight line back to the start is the hypotenuse.",
        card: { type: "numeric", prompt: "Rosa walks 9 blocks east and then 12 blocks north. How far is Rosa from the starting point in a straight line, in blocks?", answer: 15 },
        steps: [
          { work: "the two parts of the trip meet at a right angle: 9 blocks and 12 blocks are the legs", why: "East and north are perpendicular directions, so the turn is a right angle." },
          { work: "9² + 12² = 81 + 144 = 225", why: "Square each leg and add, using the Pythagorean Theorem." },
          { work: "distance = √225 = 15 blocks", why: "225 is the distance squared, and 15 × 15 = 225." },
        ],
        answer: "15",
        check: "The straight line, 15 blocks, is shorter than the 21 blocks Rosa walked, as a shortcut should be.",
      },
    ],
  },

  ideas: {
    "pa-roots-irrationals": {
      idea: "A square root undoes squaring: √49 = 7 because 7 × 7 = 49, and a cube root undoes cubing. Most whole numbers are not perfect squares, and their roots are irrational: the decimal goes on forever with no repeating pattern, so no fraction equals it. You can still place it: √10 is between 3 and 4 because 9 < 10 < 16.",
      everyday: "Floor tiles are often squares. If a square tile covers 10 square inches, its side is √10 inches, about 3.16. A ruler can get close, and no fraction is ever exactly right.",
      picture: {
        kind: "figure",
        width: 4,
        height: 4,
        polygons: [
          { points: [[0, 0], [4, 0], [4, 4], [0, 4]], sides: ["4", null, null, null], dashed: true },
          { points: [[1, 0], [4, 1], [3, 4], [0, 3]], sides: ["√10", null, null, null], fill: true },
        ],
        notes: [{ at: [2, 2], text: "area 10" }],
      },
      caption: "The tilted square is the 4 by 4 square minus four corner triangles of area 1.5 each: 16 − 6 = 10. So its side is √10.",
      why: [
        "The side of a square is the square root of its area, so a square of area 10 has a side of exactly √10.",
        "10 is between the perfect squares 9 and 16, so √10 is between 3 and 4.",
        "A decimal that stops or repeats can be written as a fraction, so it is rational. √10 never stops or repeats.",
      ],
    },
    "pa-pythagorean-theorem": {
      idea: "Build a square on each side of a right triangle. The two squares on the short sides, the legs, always have the same total area as the big square on the longest side, the hypotenuse. That is the Pythagorean Theorem: a² + b² = c². Know two sides and you can find the third.",
      everyday: "TV sizes are measured along the diagonal. A screen 40 inches wide and 30 inches tall is sold as a 50-inch TV, because 40² + 30² = 1600 + 900 = 2500 = 50².",
      picture: {
        kind: "figure",
        width: 11,
        height: 11,
        polygons: [
          { points: [[4, 4], [8, 4], [4, 7]], sides: ["4", "5", "3"] },
          { points: [[4, 4], [8, 4], [8, 0], [4, 0]], fill: true },
          { points: [[4, 7], [4, 4], [1, 4], [1, 7]], fill: true },
          { points: [[8, 4], [4, 7], [7, 11], [11, 8]], fill: true },
        ],
        angles: [{ at: [4, 4], from: [8, 4], to: [4, 7], right: true }],
        notes: [
          { at: [6, 2], text: "16" },
          { at: [2.5, 5.5], text: "9" },
          { at: [7.5, 7.5], text: "25" },
        ],
      },
      caption: "The squares on the legs 3 and 4 have areas 9 and 16. Together they make 25, the area of the square on the hypotenuse 5.",
      why: [
        "The theorem only works for right triangles, and the hypotenuse is always the side across from the right angle.",
        "To find the hypotenuse, add the squares of the legs. To find a leg, subtract its partner's square from the hypotenuse's square.",
        "The theorem gives the side squared, so the last step is always a square root.",
      ],
    },
    "pa-pythagorean-applications": {
      idea: "Any slanted distance can be turned into a right triangle. On a grid, go straight across and then straight up: those two moves are the legs, and the slanted line is the hypotenuse. The theorem also works backwards. If three sides fit a² + b² = c², the triangle has a right angle.",
      everyday: "A map app shows you are 6 blocks east and 8 blocks north of a friend. Walking the streets is 14 blocks, and the straight-line distance a drone would fly is √(36 + 64) = 10 blocks.",
      picture: {
        kind: "figure",
        width: 10,
        height: 10,
        polygons: [{ points: [[1, 1], [7, 1], [7, 9]], sides: ["6", "8", "10"] }],
        angles: [{ at: [7, 1], from: [1, 1], to: [7, 9], right: true }],
        points: [
          { at: [1, 1], label: "A (1, 1)" },
          { at: [7, 9], label: "B (7, 9)" },
        ],
      },
      caption: "From A to B is 6 across and 8 up. Those are the legs, so the straight distance AB is √(36 + 64) = √100 = 10.",
      why: [
        "Moving across and moving up are perpendicular, so they always make a right angle.",
        "The gap in x and the gap in y are the legs, and the distance is the hypotenuse.",
        "If a² + b² = c² for the longest side c, the triangle must be right. If not, it has no right angle.",
      ],
    },
  },

  rules: {
    "pa-roots-irrationals": [
      { rule: "√n is the positive number whose square is n. ∛n is the number whose cube is n, and it keeps the sign.", example: "√900 = 30, ∛8000 = 20, ∛(-8000) = -20" },
      { rule: "x² = p has two solutions, √p and -√p. x³ = p has just one.", example: "x² = 900 → x = 30 or x = -30; x³ = 8000 → x = 20" },
      { rule: "To place a root, find the perfect squares on either side of the number.", example: "√200: 14² = 196 and 15² = 225, so √200 is between 14 and 15" },
      { rule: "Fractions, integers and decimals that stop or repeat are rational. √ of a non-perfect square and π are irrational.", example: "0.0505... = 5/99 is rational; √101 is irrational" },
    ],
    "pa-pythagorean-theorem": [
      { rule: "In a right triangle, leg² + leg² = hypotenuse². The hypotenuse is across from the right angle and is the longest side.", example: "legs 11 and 60: 121 + 3600 = 3721 = 61², so the hypotenuse is 61" },
      { rule: "Finding a leg? Subtract: leg² = hypotenuse² − other leg².", example: "hypotenuse 61, leg 11: 3721 − 121 = 3600, so the leg is 60" },
      { rule: "When the sum is not a perfect square, leave the √ for an exact answer, or round only at the very end.", example: "legs 1 and 1: hypotenuse = √2 ≈ 1.4" },
    ],
    "pa-pythagorean-applications": [
      { rule: "Distance between two points: the x gap and the y gap are the legs, and the distance is the hypotenuse.", example: "(0, 0) to (20, 21): 400 + 441 = 841, so the distance is 29" },
      { rule: "Converse: if a² + b² = c² with c the longest side, the triangle is right. If not, it is not.", example: "11, 60, 61: 121 + 3600 = 3721 = 61², so it is a right triangle" },
      { rule: "Box diagonal: use the theorem twice, so diagonal² = length² + width² + height².", example: "a 1 by 1 by 1 cube: diagonal = √3 ≈ 1.7" },
    ],
  },

  standards: {
    "pa-roots-irrationals": ["8.NS.A.1", "8.NS.A.2", "8.EE.A.2"],
    "pa-pythagorean-theorem": ["8.G.B.7"],
    "pa-pythagorean-applications": ["8.G.B.7", "8.G.B.8"],
  },
  standardDefs: [
    ["8.NS.A.1", "Know that numbers that are not rational are irrational; every number has a decimal, and a repeating decimal can be written as a fraction."],
    ["8.NS.A.2", "Use rational approximations of irrational numbers to compare them, place them on a number line and estimate their values."],
    ["8.EE.A.2", "Use square root and cube root symbols; evaluate square roots of small perfect squares and cube roots of small perfect cubes."],
    ["8.G.B.7", "Use the Pythagorean Theorem to find unknown side lengths of right triangles in real-world and math problems, in two and three dimensions."],
    ["8.G.B.8", "Use the Pythagorean Theorem to find the distance between two points in a coordinate system."],
  ],
  calculator: {
    withheld: ["pa-roots-irrationals"],
    offered: ["pa-pythagorean-theorem", "pa-pythagorean-applications"],
  },
};
