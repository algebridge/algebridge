import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Geometry Unit 1, Constructions & Rigid Transformations: worked examples,
 * ideas, rules, standards and videos for its three skills.
 *
 * Videos sourced November 23, 2026 the way src/data/algebra2/videos.ts
 * describes: a live YouTube search, a trusted channel, oEmbed answering 200
 * with that channel as author, and a watch page with "playableInEmbed":true
 * and a length between 1:00 and 15:00. No id is used anywhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "geo-rigid-motions": {
    id: "geo-rigid-motions-v",
    title: "Rotation & Reflection Rules",
    channel: "Mario's Math Tutoring",
    duration: "6:22",
    youtubeId: "zyHyhf78T4Y",
  },
  "geo-symmetry": {
    id: "geo-symmetry-v",
    title: "How to Identify and Calculate Rotational Symmetry",
    channel: "Mario's Math Tutoring",
    duration: "2:55",
    youtubeId: "ygB9QbbaM-I",
  },
  "geo-angle-proofs": {
    id: "geo-angle-proofs-v",
    title: "Parallel Lines Cut by a Transversal, Solve for Angles",
    channel: "Mario's Math Tutoring",
    duration: "8:23",
    youtubeId: "RaQAhtdV7Pk",
  },
};

export const extras: CourseExtras = {
  examples: {
    "geo-rigid-motions": [
      {
        kind: "Translating a point by a vector",
        plan: "M starts at (-4, 7), and the vector says how far every point slides. The plan: add the vector's first number to x and its second number to y.",
        card: {
          type: "multiple-choice",
          prompt: "Point M(-4, 7) is translated by the vector ⟨6, -9⟩ (x changes by 6, y changes by -9). Where does it land? Give the coordinates of that spot, M′ (its image).",
          answer: "(2, -2)",
          choices: ["(2, -2)", "(-10, 16)", "(-13, 13)", "(2, 16)"],
        },
        steps: [
          { work: "x: -4 + 6 = 2", why: "The first number of the vector, 6, moves every point 6 units right, so add 6 to the x-coordinate." },
          { work: "y: 7 + (-9) = -2", why: "The second number, -9, moves every point 9 units down, so add -9 to the y-coordinate." },
          { work: "M′ = (2, -2)", why: "Write the new x-coordinate first and the new y-coordinate second." },
        ],
        answer: "(2, -2)",
        check: "Slide back by the opposite vector ⟨-6, 9⟩: (2 − 6, -2 + 9) = (-4, 7). That is M again, so the image is right.",
      },
      {
        kind: "Reflecting over a line",
        plan: "Q is (-6, 2) and the mirror line is y = −x. The plan: use the rule for that line, which swaps the coordinates and changes both signs.",
        card: {
          type: "multiple-choice",
          prompt: "Point Q(-6, 2) is reflected over the line y = −x. Where does it land? That spot is Q′ (its image).",
          answer: "(-2, 6)",
          choices: ["(-2, 6)", "(2, -6)", "(-6, -2)", "(6, -2)"],
        },
        steps: [
          { work: "a reflection over the line y = −x sends (x, y) to (-y, -x)", why: "Over y = −x the two coordinates trade places and both change sign. Testing (1, 0) shows it: it lands on (0, -1), which is on the other side of the line." },
          { work: "first coordinate: the opposite of y = the opposite of 2 = -2", why: "The new x-coordinate is the old y-coordinate with its sign changed." },
          { work: "second coordinate: the opposite of x = the opposite of -6 = 6", why: "The new y-coordinate is the old x-coordinate with its sign changed, and the opposite of -6 is 6." },
          { work: "Q′ = (-2, 6)", why: "Put the two new coordinates together, x first." },
        ],
        answer: "(-2, 6)",
        check: "The midpoint of Q and Q′ is (-4, 4), which sits on y = −x because 4 = −(-4). A point and its mirror image are always balanced on the line like that.",
      },
      {
        kind: "Rotating about the origin",
        plan: "R is (5, -8) and it turns 90° clockwise about the origin. The plan: use the rule for that turn, (x, y) to (y, -x), and put in the numbers.",
        card: {
          type: "multiple-choice",
          prompt: "Point R(5, -8) is rotated 90° clockwise about the origin (0, 0). Where does it land? That spot is R′ (its image).",
          answer: "(-8, -5)",
          choices: ["(-8, -5)", "(8, 5)", "(-5, 8)", "(-8, 5)"],
        },
        steps: [
          { work: "a rotation of 90° clockwise about the origin sends (x, y) to (y, -x)", why: "A quarter turn clockwise moves a point on the positive y-axis, such as (0, 1), onto the positive x-axis at (1, 0). The rule (y, -x) does exactly that." },
          { work: "first coordinate: y = -8", why: "The new x-coordinate is the old y-coordinate, unchanged." },
          { work: "second coordinate: the opposite of x = -5", why: "The new y-coordinate is the old x-coordinate with its sign changed." },
          { work: "R′ = (-8, -5)", why: "Write the image with x first and y second." },
        ],
        answer: "(-8, -5)",
        check: "A turn about the origin keeps the distance to the origin: 5² + 8² = 89 and 8² + 5² = 89. R started below the x-axis on the right and is now on the left, a quarter turn clockwise.",
      },
      {
        kind: "Two moves in a row",
        plan: "K is (3, -1). It is reflected first, and then the image slides. The plan: do the reflection, then apply the translation to that new point.",
        card: {
          type: "multiple-choice",
          prompt: "Point K(3, -1) is reflected over the x-axis, and then the new point (its image) is translated by ⟨-5, 2⟩ (x changes by -5, y changes by 2). Where does K end up?",
          answer: "(-2, 3)",
          choices: ["(-2, 3)", "(-2, -1)", "(3, 1)", "(-2, 1)"],
        },
        steps: [
          { work: "reflected over the x-axis: (3, -1) becomes (3, 1)", why: "A reflection over the x-axis keeps x and changes the sign of y." },
          { work: "translated by ⟨-5, 2⟩: (3, 1) becomes (3 − 5, 1 + 2) = (-2, 3)", why: "The slide acts on the image from the first move, so start from (3, 1) and add the vector." },
          { work: "K ends up at (-2, 3)", why: "Two moves were asked for, and both have now been done in order." },
        ],
        answer: "(-2, 3)",
        check: "Undo the moves in reverse order: slide (-2, 3) by ⟨5, -2⟩ to get (3, 1), then reflect over the x-axis to get (3, -1). That is K.",
      },
      {
        kind: "One move that does the job of two",
        plan: "Two reflections happen one after the other. The plan: follow a test point through both, then find the single move that sends it to the same place.",
        card: {
          type: "multiple-choice",
          prompt: "A point is reflected over the y-axis, and then the new point (its image) is reflected over the x-axis. Which single move does the same job for every point?",
          answer: "a rotation of 180° about the origin",
          choices: ["a rotation of 180° about the origin", "a reflection over the line y = x", "a rotation of 90° clockwise about the origin", "a reflection over the line y = -x"],
        },
        steps: [
          { work: "test the point (2, 5): reflected over the y-axis, it goes to (-2, 5)", why: "A reflection over the y-axis changes the sign of x and keeps y." },
          { work: "then reflected over the x-axis, it goes to (-2, -5)", why: "The second reflection acts on (-2, 5) and changes the sign of y." },
          { work: "a rotation of 180° about the origin also sends (2, 5) to (-2, -5), and its rule (-x, -y) matches the two moves for every point", why: "Each reflection flipped one sign, so in the end both signs flipped. That is exactly the rule for a half turn." },
        ],
        answer: "a rotation of 180° about the origin",
        check: "Try another point, (4, -1): the reflections give (-4, -1) and then (-4, 1). A half turn sends (4, -1) to (-4, 1) too.",
      },
      {
        kind: "Naming the move from a point and its image",
        plan: "We know a point, (4, -7), and where it landed, (7, 4). The plan: compare the coordinates to find the rule, then name the move with that rule.",
        card: {
          type: "multiple-choice",
          prompt: "Point (4, -7) is reflected over a line through the origin or rotated about the origin, and its image is (7, 4). Which move was it?",
          answer: "a rotation of 90° counterclockwise about the origin",
          choices: ["a rotation of 90° counterclockwise about the origin", "a rotation of 90° clockwise about the origin", "a reflection over the line y = x", "a reflection over the line y = -x"],
        },
        steps: [
          { work: "the image's first coordinate, 7, is the opposite of y = -7", why: "The coordinates traded places, and the old y-coordinate changed sign on its way to the front." },
          { work: "the image's second coordinate, 4, is x", why: "The old x-coordinate moved to the second place and kept its sign." },
          { work: "(x, y) to (-y, x) is a rotation of 90° counterclockwise about the origin", why: "That rule belongs to a quarter turn counterclockwise, so that is the move." },
        ],
        answer: "a rotation of 90° counterclockwise about the origin",
        check: "Rule out the others: 90° clockwise gives (-7, -4), over y = x gives (-7, 4), over y = −x gives (7, -4). Only the counterclockwise turn gives (7, 4).",
      },
      {
        kind: "What a rigid motion keeps",
        plan: "The segment is turned 180°, and we want the new length. The plan: a rigid motion never changes a length, so find the length of PQ itself.",
        card: {
          type: "numeric",
          prompt: "Segment PQ has endpoints P(-2, 3) and Q(10, 8). It is rotated 180° about the origin (0, 0). How long is the image segment P′Q′?",
          answer: 13,
        },
        steps: [
          { work: "P′Q′ = PQ", why: "A rotation is a rigid motion: it moves a segment without stretching or shrinking it." },
          { work: "from P to Q, x changes by 12 and y changes by 5", why: "10 − (-2) = 12 and 8 − 3 = 5. These are the legs of a right triangle with PQ as its long side." },
          { work: "PQ = √(12² + 5²) = √169 = 13", why: "The Pythagorean theorem gives the length of the long side from the two legs." },
        ],
        answer: "13",
        check: "Turn both ends: P′ = (2, -3) and Q′ = (-10, -8). Then x changes by 12 and y by 5 again, so P′Q′ = 13 too.",
      },
    ],
    "geo-symmetry": [
      {
        kind: "The smallest turn of a regular polygon",
        plan: "A regular octagon has 8 equal sides and angles. The plan: share a full turn of 360° equally among its 8 vertices.",
        card: {
          type: "numeric",
          prompt: "A stop sign (a regular octagon) is turned about its center. What is the smallest turn, more than 0°, that makes it look exactly as it did before? Give the angle in degrees.",
          answer: 45,
        },
        steps: [
          { work: "the octagon lands on itself when each vertex moves to the next one", why: "All sides and angles are equal, so after a one-step turn the shape looks exactly the same." },
          { work: "360° ÷ 8 = 45°", why: "Eight one-step turns make a full circle, so each step is one eighth of 360°." },
        ],
        answer: "45°",
        check: "Eight turns of 45° add up to 360°, a full turn, and a turn smaller than 45° leaves every vertex between two vertex spots.",
      },
      {
        kind: "Lines of symmetry of a regular polygon",
        plan: "A regular polygon with 7 sides has an odd number of sides. The plan: see where each fold line runs and count one per vertex.",
        card: { type: "numeric", prompt: "A line of symmetry is a fold line where the two halves match exactly. How many lines of symmetry does a gazebo floor (a regular polygon with 7 sides) have?", answer: 7 },
        steps: [
          { work: "each fold line runs from a vertex to the midpoint of the opposite side", why: "With an odd number of sides, every vertex sits across from a side, not from another vertex." },
          { work: "7 vertices give 7 lines", why: "Each vertex has its own fold line, and no two vertices share one." },
        ],
        answer: "7",
        check: "The rule for any regular polygon is as many lines as sides, and 7 sides give 7 lines.",
      },
      {
        kind: "Which turn carries a polygon onto itself",
        plan: "A regular hexagon fits itself every 360° ÷ 6 = 60°. The plan: find which choice is a whole number of 60° steps.",
        card: {
          type: "multiple-choice",
          prompt: "A hex nut (a regular hexagon) is turned about its center. Which of these turns leaves it looking exactly as it did before?",
          answer: "240°",
          choices: ["240°", "150°", "90°", "210°"],
        },
        steps: [
          { work: "the smallest turn is 360° ÷ 6 = 60°", why: "The six vertices share the full turn equally." },
          { work: "turns that work: 60°, 120°, 180°, 240°, 300°, 360°", why: "Any whole number of 60° steps puts every vertex on a vertex spot." },
          { work: "240° = 4 × 60°", why: "240 is on the list, while 150, 90 and 210 are not whole numbers of 60° steps." },
        ],
        answer: "240°",
        check: "150° ÷ 60° = 2.5, 90° ÷ 60° = 1.5 and 210° ÷ 60° = 3.5, so those leave the vertices halfway between spots. Only 240° ÷ 60° = 4 is whole.",
      },
      {
        kind: "Where a vertex lands",
        plan: "The hexagon turns 120° clockwise. The plan: find how many one-vertex steps that is, then count that many places clockwise from B.",
        card: {
          type: "multiple-choice",
          prompt: "Regular hexagon ABCDEF has its corners (vertices) labeled in counterclockwise order. It is turned 120° clockwise about its center. After the turn, vertex B sits where which vertex was before?",
          answer: "F",
          choices: ["F", "D", "E", "A"],
        },
        steps: [
          { work: "each step is 360° ÷ 6 = 60°, so 120° is 2 steps", why: "One step moves every vertex to the spot of its neighbor." },
          { work: "clockwise from B: A, then F", why: "The labels go counterclockwise, so a clockwise turn moves backward through the letters, wrapping from A to F." },
          { work: "B lands where F was", why: "Two places clockwise from B is F." },
        ],
        answer: "F",
        check: "Turning 120° counterclockwise instead would send B forward to D. Going the other way gives F, the answer here.",
      },
      {
        kind: "A shape with a given number of fold lines",
        plan: "We need the shape with no line of symmetry at all. The plan: for each choice, picture the folds that match the halves and count them.",
        card: {
          type: "multiple-choice",
          prompt: "Which of these shapes has exactly 0 lines of symmetry (fold lines where the two halves match exactly)?",
          answer: "a parallelogram with no right angles and two different side lengths",
          choices: ["a parallelogram with no right angles and two different side lengths", "a rectangle that is not a square", "an isosceles trapezoid", "a kite that is not a rhombus"],
        },
        steps: [
          { work: "rectangle: 2 lines; isosceles trapezoid: 1 line; kite: 1 line", why: "Each of these has at least one fold where the halves match corner on corner." },
          { work: "parallelogram: folding along a diagonal or across the middle never matches the halves", why: "Its slanted sides and unequal side lengths mean every fold leaves corners that do not meet." },
          { work: "the parallelogram has 0 lines of symmetry", why: "It still lands on itself after a half turn, and that is rotation symmetry, which does not count here." },
        ],
        answer: "a parallelogram with no right angles and two different side lengths",
        check: "Cut out a slanted parallelogram from paper and try folding it every way: no fold lines up the corners, even though turning it upside down matches it.",
      },
      {
        kind: "Counting the rotations",
        plan: "A square fits itself every 90°. The plan: count the turns that work from 90° up to and including the full 360° turn.",
        card: { type: "numeric", prompt: "Counting the full 360° turn, how many different turns about its center leave a square floor tile (a square) looking exactly as it did before?", answer: 4 },
        steps: [
          { work: "the smallest turn is 360° ÷ 4 = 90°", why: "The four vertices share a full turn equally." },
          { work: "the turns are 90°, 180°, 270° and 360°", why: "Keep adding 90° until you reach the full turn, which the question counts." },
          { work: "4 rotations", why: "There is one rotation for each vertex of the square." },
        ],
        answer: "4",
        check: "360 ÷ 90 = 4, matching the list of turns, and the square has 4 vertices.",
      },
    ],
    "geo-angle-proofs": [
      {
        kind: "Vertical angles with expressions",
        plan: "Vertical angles are always equal. The plan: set the two expressions equal to each other and solve for x.",
        card: {
          type: "numeric",
          prompt: "Two streets cross at a corner. Two angles directly across from each other (vertical angles) measure (5x − 22)° and (2x + 41)°. What is x?",
          answer: 21,
        },
        steps: [
          { work: "5x − 22 = 2x + 41", why: "Vertical angles sit across from each other at the crossing, and they always have the same measure." },
          { work: "3x = 63", why: "Subtract 2x from both sides and add 22 to both sides, so the x-terms are on the left and the numbers on the right." },
          { work: "x = 21", why: "Divide both sides by 3 to get x alone." },
        ],
        answer: "21",
        check: "5(21) − 22 = 83 and 2(21) + 41 = 83. Both angles are 83°, so they are equal as vertical angles must be.",
      },
      {
        kind: "Same-side angles with parallel lines",
        plan: "Same-side interior angles add up to 180° when the lines are parallel. The plan: add the expressions, set the sum to 180, solve for x, then find both angles.",
        card: {
          type: "numeric",
          prompt: "Two parallel rails are cut by a line (a transversal). Two angles between the rails on the same side of the line (same-side interior angles) measure (3x + 15)° and (5x − 3)°. How big is the larger angle, in degrees?",
          answer: 102,
        },
        steps: [
          { work: "(3x + 15) + (5x − 3) = 180", why: "Same-side interior angles add up to 180° when the lines are parallel." },
          { work: "8x + 12 = 180, so 8x = 168", why: "Combine the x-terms and the numbers, then subtract 12 from both sides." },
          { work: "x = 21", why: "Divide both sides by 8 to get x alone." },
          { work: "3(21) + 15 = 78° and 5(21) − 3 = 102°", why: "Put x back into each expression to get the two angles, then pick the larger one." },
        ],
        answer: "102°",
        check: "78° + 102° = 180°, so the pair really does add up to a straight angle.",
      },
      {
        kind: "Interior angle sum of a polygon",
        plan: "We need the total of all the inside angles of a 9-sided polygon. The plan: cut it into triangles from one vertex and add 180° for each triangle.",
        card: { type: "numeric", prompt: "A garden bed is shaped like a polygon with 9 sides. What do the angles inside it (its interior angles) add up to, in degrees?", answer: 1260 },
        steps: [
          { work: "diagonals from one vertex make 9 − 2 = 7 triangles", why: "The two sides that touch the chosen vertex do not start a new triangle, so there are 2 fewer triangles than sides." },
          { work: "7 × 180° = 1260°", why: "The angles of the triangles fill the polygon's angles exactly, and each triangle adds 180°." },
        ],
        answer: "1260°",
        check: "Use the rule the other way: 1260 ÷ 180 = 7 triangles, and 7 + 2 = 9 sides.",
      },
      {
        kind: "Sides of a regular polygon from one angle",
        plan: "Each inside angle is 156°. The plan: find the outside angle that makes a straight line with it, then see how many of those fit into 360°.",
        card: { type: "numeric", prompt: "Each angle inside a regular polygon (each interior angle) measures 156°. How many sides does the polygon have?", answer: 15 },
        steps: [
          { work: "each exterior angle is 180° − 156° = 24°", why: "An interior angle and the exterior angle beside it make a straight line." },
          { work: "360° ÷ 24° = 15", why: "The exterior angles, one at each vertex, add up to 360°, and in a regular polygon they are all equal." },
        ],
        answer: "15",
        check: "A polygon with 15 sides has interior angles adding up to 13 × 180° = 2340°, and 2340° ÷ 15 = 156°.",
      },
      {
        kind: "Exterior angle of a triangle",
        plan: "The outside angle at C equals the two inside angles at A and B added together. The plan: write that as an equation and solve for x.",
        card: {
          type: "numeric",
          prompt: "A triangular sail is shaped like triangle ABC. Angle A measures (2x + 10)° and angle B measures (3x − 5)°. The exterior angle at C (made by extending side BC past C) measures (7x − 25)°. What is x?",
          answer: 15,
        },
        steps: [
          { work: "7x − 25 = (2x + 10) + (3x − 5)", why: "The exterior angle and angle C make 180°, and so do A, B and C, so the exterior angle equals A + B." },
          { work: "7x − 25 = 5x + 5", why: "Combine like terms on the right side." },
          { work: "2x = 30, so x = 15", why: "Subtract 5x and add 25 on both sides, then divide by 2." },
        ],
        answer: "15",
        check: "A = 40°, B = 40° and the exterior angle is 7(15) − 25 = 80°. Indeed 40° + 40° = 80°.",
      },
      {
        kind: "The last exterior angle",
        plan: "Five of the six exterior angles are known. The plan: they all add up to 360°, so subtract the known ones from 360°.",
        card: {
          type: "numeric",
          prompt: "Walking around a convex polygon with 6 sides, you turn at each corner. Those turns (exterior angles) are 48°, 75°, 52°, 66° and 70° at 5 of the corners. How many degrees is the turn at the last corner?",
          answer: 49,
        },
        steps: [
          { work: "the six exterior angles add up to 360°", why: "Walking around a convex polygon, you turn by each exterior angle and end up facing the way you started, a full turn." },
          { work: "48 + 75 + 52 + 66 + 70 = 311", why: "Add the five angles you know." },
          { work: "360° − 311° = 49°", why: "What is left of the full turn belongs to the last vertex." },
        ],
        answer: "49°",
        check: "311° + 49° = 360°, a full turn, as it must be.",
      },
      {
        kind: "A point on a perpendicular bisector",
        plan: "P is on the perpendicular bisector of AB, so it is the same distance from A and from B. The plan: set PA equal to PB and solve for x.",
        card: {
          type: "numeric",
          prompt: "Point P lies on the perpendicular bisector of segment AB (the line that crosses AB at its midpoint at a right angle). PA = 4x + 3 and PB = 7x − 18. What is x?",
          answer: 7,
        },
        steps: [
          { work: "PA = PB, so 4x + 3 = 7x − 18", why: "Reflecting over the perpendicular bisector swaps A and B and leaves P where it is, so PA and PB are the same length." },
          { work: "21 = 3x", why: "Subtract 4x from both sides and add 18 to both sides." },
          { work: "x = 7", why: "Divide both sides by 3 to get x alone." },
        ],
        answer: "7",
        check: "PA = 4(7) + 3 = 31 and PB = 7(7) − 18 = 31. The distances match.",
      },
      {
        kind: "What is always true about an angle pair",
        plan: "The two lines are parallel and we look at alternate interior angles. The plan: picture where the pair sits and decide whether they match or fill a straight line.",
        card: {
          type: "multiple-choice",
          prompt: "Two parallel rails are cut by a line (a transversal). What is always true about a pair of alternate interior angles (between the rails, opposite sides of the line)?",
          answer: "They are equal.",
          choices: ["They are equal.", "They add up to 180°.", "They add up to 90°.", "They add up to 360°."],
        },
        steps: [
          { work: "the pair sits between the parallel lines, on opposite sides of the transversal", why: "That is what alternate interior means: inside the parallel lines, on alternate sides." },
          { work: "a half turn about the point halfway between the two crossings swaps the angles", why: "That turn carries each parallel line onto the other and the transversal onto itself, so one angle lands exactly on the other." },
          { work: "they are equal", why: "A rotation is a rigid motion, so the angle it moves keeps its size." },
        ],
        answer: "They are equal.",
        check: "Try numbers: if one alternate interior angle is 70°, the angle beside it on the same line is 110°, and its partner across the transversal is 70° as well.",
      },
    ],
  },

  ideas: {
    "geo-rigid-motions": {
      idea: "A rigid motion picks a shape up and puts it down somewhere else without bending or stretching it. There are three kinds: a slide (translation), a flip over a line (reflection) and a turn about a point (rotation). On a grid each one has a rule for the coordinates, and every length and angle stays the same.",
      everyday: "Dragging an app icon across your phone screen is a slide, a selfie camera shows you a flipped image, and turning your phone sideways turns the picture by 90°.",
      picture: {
        kind: "figure",
        width: 100,
        height: 60,
        polygons: [
          { points: [[60, 10], [85, 10], [70, 40]], vertices: ["A", "B", "C"], sides: ["5", null, null] },
          { points: [[40, 10], [15, 10], [30, 40]], vertices: ["A′", "B′", "C′"], sides: ["5", null, null], dashed: true },
        ],
        segments: [{ from: [50, 2], to: [50, 58], dashed: true }],
        notes: [
          { at: [80, 50], text: "original" },
          { at: [20, 50], text: "image" },
          { at: [52, 55], text: "mirror line" },
        ],
      },
      caption: "Triangle ABC flipped over the mirror line lands on A′B′C′. Each point is as far from the line as its image, and side AB is still 5 long.",
      why: [
        "A reflection over the y-axis keeps each point's height and swaps its side, so (x, y) goes to (-x, y).",
        "Because nothing is stretched, a moved shape always matches the original exactly: same side lengths, same angles.",
      ],
    },
    "geo-symmetry": {
      idea: "A shape has symmetry when some move carries it exactly onto itself. If a fold line makes the halves match, that is a line of symmetry. If a turn less than a full circle makes it match, that is rotation symmetry. A regular polygon with n sides fits itself every 360° ÷ n, and it has n lines of symmetry.",
      everyday: "A ceiling fan with 5 blades looks the same every 72° of its spin, and a stop sign, a regular octagon, looks the same after every 45° turn.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        polygons: [{ points: [[90, 50], [70, 84.641], [30, 84.641], [10, 50], [30, 15.359], [70, 15.359]] }],
        segments: [
          { from: [50, 50], to: [90, 50] },
          { from: [50, 50], to: [70, 84.641] },
          { from: [50, 15.359], to: [50, 84.641], dashed: true },
        ],
        angles: [{ at: [50, 50], from: [90, 50], to: [70, 84.641], label: "60°" }],
        points: [{ at: [50, 50], label: "center" }],
      },
      caption: "Turning the regular hexagon 60° about its center moves each vertex to the next one, so it lands on itself. The dashed line is one of its 6 fold lines.",
      why: [
        "All sides and angles of a regular polygon are equal, so a one-vertex turn leaves it looking exactly the same.",
        "n equal turns make one full circle, so each turn is 360° ÷ n.",
      ],
    },
    "geo-angle-proofs": {
      idea: "Many angles come in pairs with a fixed rule. Vertical angles (directly across from each other where two lines cross) are equal, and a linear pair (side by side, making a straight line) adds up to 180°. When a line (a transversal) crosses two parallel lines, corresponding angles (same spot at each crossing) and alternate angles (opposite sides of the line) are equal, and same-side angles add up to 180°. Turn the rule into an equation and solve it.",
      everyday: "Parking spaces painted at a slant along a straight curb all make the same angle with the curb, because the painted lines are parallel.",
      picture: {
        kind: "figure",
        width: 100,
        height: 90,
        segments: [
          { from: [5, 25], to: [95, 25] },
          { from: [5, 65], to: [95, 65] },
          { from: [28.453, 5], to: [74.641, 85] },
        ],
        angles: [
          { at: [40, 25], from: [95, 25], to: [63.094, 65], label: "60°" },
          { at: [40, 25], from: [5, 25], to: [63.094, 65], label: "120°" },
          { at: [63.094, 65], from: [95, 65], to: [74.641, 85], label: "60°" },
          { at: [63.094, 65], from: [5, 65], to: [40, 25], label: "60°" },
        ],
        notes: [
          { at: [8, 28], text: "q" },
          { at: [8, 68], text: "p" },
        ],
      },
      caption: "The transversal crosses parallel lines p and q. The 60° angles match each other, and the 120° angle makes a straight line with a 60° angle.",
      why: [
        "Sliding line q along the transversal until it lies on p carries each angle onto its corresponding angle, so they are equal.",
        "Angles on one side of a straight line fill 180°, which is why a linear pair, and a same-side pair, adds up to 180°.",
      ],
    },
  },

  rules: {
    "geo-rigid-motions": [
      { rule: "A translation by ⟨a, b⟩ adds a to x and b to y.", example: "(12, -7) translated by ⟨3, 10⟩ lands at (15, 3)" },
      { rule: "Reflect over the x-axis: (x, y) → (x, -y). Over y = x: (x, y) → (y, x).", example: "(12, 11) over the line y = x lands at (11, 12)" },
      { rule: "Turn 90° counterclockwise: (x, y) → (-y, x). Turn 180°: (x, y) → (-x, -y).", example: "(12, 11) turned 90° counterclockwise lands at (-11, 12)" },
      { rule: "Rigid motions (slides, flips and turns) keep every length and every angle the same.", example: "A 41 cm side is still 41 cm after any slide, flip or turn" },
    ],
    "geo-symmetry": [
      { rule: "A regular polygon with n sides fits itself every 360° ÷ n.", example: "A regular polygon with 50 sides fits itself every 7.2°" },
      { rule: "Counting the full turn, a regular polygon with n sides has n rotations and n lines of symmetry.", example: "A regular polygon with 40 sides: 40 rotations and 40 lines" },
      { rule: "A turn works only if it is a whole number of the smallest turn.", example: "A square: 270° = 3 × 90° works, 135° does not" },
    ],
    "geo-angle-proofs": [
      { rule: "Vertical angles are equal. A linear pair adds up to 180°.", example: "If one angle is 131°, its vertical angle is 131° and its neighbor is 49°" },
      { rule: "Parallel lines: corresponding and alternate angles are equal; same-side angles add up to 180°.", example: "Alternate interior angles of 104° mean same-side interior angles of 76°" },
      { rule: "The angles inside a polygon with n sides (its interior angles) add up to (n − 2) × 180°.", example: "22 sides: 20 × 180° = 3600°" },
      { rule: "The turns you make at the corners when you walk around a polygon (exterior angles) always add up to 360°.", example: "A regular polygon with 40 sides: 9° at each corner" },
    ],
  },

  standards: {
    "geo-rigid-motions": ["HSG-CO.A.2", "HSG-CO.A.5"],
    "geo-symmetry": ["HSG-CO.A.3"],
    "geo-angle-proofs": ["HSG-CO.C.9", "HSG-CO.C.10"],
  },
  standardDefs: [
    ["HSG-CO.A.2", "Describe transformations of the plane, for example with coordinates, and tell rigid motions, which keep distances and angles, from moves that do not."],
    ["HSG-CO.A.3", "For a rectangle, parallelogram, trapezoid or regular polygon, describe the rotations and reflections that carry it onto itself."],
    ["HSG-CO.A.5", "Find the image of a figure under a rotation, reflection or translation, and give a sequence of moves that carries one figure onto another."],
    ["HSG-CO.C.9", "Prove facts about lines and angles: vertical angles are equal, angle pairs formed by parallel lines and a transversal, and points on a perpendicular bisector."],
    ["HSG-CO.C.10", "Prove facts about triangles, such as that the three interior angles of a triangle add up to 180°."],
  ],
  calculator: { withheld: ["geo-rigid-motions", "geo-symmetry"] },
};
