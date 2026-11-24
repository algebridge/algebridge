import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Geometry Unit 2 (Congruence): worked examples, ideas, rules, standards and
 * videos. Each worked example's card is written exactly the way the unit's
 * generator writes that kind of card, so the unit's checker solves it.
 */

const A_TOP = 5 + 20 * Math.tan((70 * Math.PI) / 180);

export const extras: CourseExtras = {
  examples: {
    "geo-congruence-criteria": [
      {
        kind: "Naming the criterion",
        plan: "Three pairs of matching parts are given: two angles and one side. The plan is to find where the side sits compared with the two angles.",
        card: {
          type: "multiple-choice",
          prompt: "Two roof braces are △PQR and △STU. Measured parts: ∠P = ∠S, PQ = ST, and ∠Q = ∠T. Which criterion, if any, proves the braces congruent (same size and shape)?",
          answer: "ASA",
          choices: ["ASA", "AAS", "SAS", "Not enough information"],
        },
        steps: [
          { work: "matching parts: ∠P = ∠S, PQ = ST, ∠Q = ∠T", why: "List what matches so we can count it: two pairs of angles and one pair of sides." },
          { work: "PQ runs from P to Q", why: "The side PQ joins the two corners where the given angles sit, so the side is between the two angles." },
          { work: "angle, side between, angle: ASA", why: "Two angles and the side that joins them is the ASA pattern, which always fixes one triangle." },
        ],
        answer: "ASA",
        check: "AAS would need a side away from the angles, like QR. SAS would need two sides. Only ASA fits PQ sitting between ∠P and ∠Q.",
      },
      {
        kind: "Matching sides from a congruence statement",
        plan: "The statement △ABC ≅ △FDE lists matching corners in order. The plan is to pair the letters by position, then read off the side.",
        card: { type: "multiple-choice", prompt: "△ABC ≅ △FDE means the triangles are congruent, and the letters match up in order. Which side of △FDE corresponds to BC?", answer: "DE", choices: ["DE", "FD", "FE"] },
        steps: [
          { work: "A ↔ F, B ↔ D, C ↔ E", why: "The first letters match, then the second, then the third. Alphabetical order does not matter here." },
          { work: "B ↔ D and C ↔ E", why: "BC is made of the corners B and C, so look up the partner of each one." },
          { work: "BC corresponds to DE", why: "The partners D and E make the matching side in △FDE." },
        ],
        answer: "DE",
        check: "Go back the other way: D is letter 2 of △FDE and E is letter 3, and letters 2 and 3 of △ABC are B and C. So DE matches BC.",
      },
      {
        kind: "Solving for x with matching parts",
        plan: "XZ and VU sit in the same places in the statement, so they are equal. The plan is to set the two expressions equal and solve.",
        card: { type: "numeric", prompt: "△XYZ ≅ △VWU means the triangles are congruent, and the letters match up in order. XZ = 4x − 3 and VU = 2x + 9. Find x.", answer: 6 },
        steps: [
          { work: "X ↔ V, Y ↔ W, Z ↔ U, so XZ matches VU", why: "X pairs with V and Z pairs with U, so the sides XZ and VU are matching parts." },
          { work: "4x − 3 = 2x + 9", why: "Matching parts of congruent triangles are equal, so their expressions are equal." },
          { work: "2x = 12", why: "Subtract 2x from both sides and add 3 to both sides, so the x terms sit on one side." },
          { work: "x = 6", why: "Divide both sides by 2 to get x alone." },
        ],
        answer: "6",
        check: "Put 6 back in: 4(6) − 3 = 21 and 2(6) + 9 = 21. Both sides are 21, so they match.",
      },
      {
        kind: "Finding a matching angle",
        plan: "Two angles are named, one in each triangle. The plan is to pair the letters, find the corner the question asks about, and use the 180° sum.",
        card: { type: "numeric", prompt: "△DEF ≅ △RTS means the triangles are congruent, and the letters match up in order. ∠D = 64° and ∠T = 49°. What is the measure of ∠S, in degrees?", answer: 67 },
        steps: [
          { work: "D ↔ R, E ↔ T, F ↔ S", why: "Pair the letters by position in the statement to see which angles match." },
          { work: "∠D = ∠R = 64° and ∠T = 49°", why: "∠D matches ∠R, so △RTS has angles of 64° at R and 49° at T." },
          { work: "∠S = 180° − 64° − 49° = 67°", why: "The three angles of a triangle add to 180°, so the angle left over at S is what remains." },
        ],
        answer: "67",
        check: "Add the three angles of △RTS: 64° + 49° + 67° = 180°. The sum is right, so ∠S = 67°.",
      },
      {
        kind: "Choosing the missing fact",
        plan: "We already know a side and an angle. The plan is to write what SAS needs and find which part is missing.",
        card: {
          type: "multiple-choice",
          prompt: "Two roof braces are △JKL and △MNP. Measured parts: JK = MN and ∠K = ∠N. Which additional fact would prove the braces congruent by SAS (two sides and the angle between them match)?",
          answer: "KL = NP",
          choices: ["KL = NP", "JL = MP", "∠J = ∠M", "∠L = ∠P"],
        },
        steps: [
          { work: "SAS: side, angle between, side", why: "SAS needs two pairs of sides with the matching angle sitting between them." },
          { work: "∠K sits between JK and KL", why: "The sides that make the angle at K are JK and KL, so the second side must be KL." },
          { work: "add KL = NP", why: "KL matches NP because K pairs with N and L pairs with P." },
        ],
        answer: "KL = NP",
        check: "With JL = MP the angle ∠K is outside the two sides, which proves nothing. With KL = NP the angle is between them, so SAS fits.",
      },
      {
        kind: "Reading a figure described in words",
        plan: "Two segments cross at their midpoints. The plan is to list the matching parts the words give, plus any the figure gives for free.",
        card: {
          type: "multiple-choice",
          prompt: "Segments AC and BD cross at E, and E is the midpoint of both segments. Which criterion, if any, proves △AEB ≅ △CED (congruent: same size and shape)?",
          answer: "SAS",
          choices: ["SAS", "SSS", "ASA", "Not enough information"],
        },
        steps: [
          { work: "AE = CE and BE = DE", why: "A midpoint cuts a segment into two equal halves, and E is the midpoint of both segments." },
          { work: "∠AEB = ∠CED", why: "These are vertical angles, made by the same two crossing lines, so they are always equal." },
          { work: "side, angle between, side: SAS", why: "The angle at E sits between the two pairs of halves, so the pattern is SAS." },
        ],
        answer: "SAS",
        check: "SSS would need AB = CD, which is never given. ASA would need a second pair of angles. SAS uses exactly what we have.",
      },
    ],
    "geo-triangle-properties": [
      {
        kind: "Base angles from the top angle",
        plan: "PQ = PR, so the triangle is isosceles with its top angle at P. The plan is to take ∠P from 180° and split the rest between the equal angles.",
        card: { type: "numeric", prompt: "A garden bed is shaped like isosceles △PQR (two equal sides). PQ = PR and ∠P = 48°. What is the measure of ∠Q, in degrees?", answer: 66 },
        steps: [
          { work: "PQ = PR, so ∠R = ∠Q", why: "Angles across from equal sides are equal. PQ is across from ∠R and PR is across from ∠Q." },
          { work: "∠Q + ∠R = 180° − 48° = 132°", why: "The three angles add to 180°, so the two base angles share what is left after ∠P." },
          { work: "∠Q = 132° ÷ 2 = 66°", why: "The two base angles are equal, so each one gets half of 132°." },
        ],
        answer: "66",
        check: "Add all three angles: 48° + 66° + 66° = 180°. The total is right.",
      },
      {
        kind: "Isosceles angles with x",
        plan: "XY = XZ, so the angles at Y and Z are equal. The plan is to set their expressions equal and solve for x.",
        card: { type: "numeric", prompt: "A road sign is shaped like isosceles △XYZ (two equal sides). XY = XZ, ∠Z = (4x + 2)°, and ∠Y = (6x − 18)°. Find x.", answer: 10 },
        steps: [
          { work: "XY = XZ, so ∠Z = ∠Y", why: "The angles across from the equal sides are equal, and those are the angles at Z and Y." },
          { work: "4x + 2 = 6x − 18", why: "Two equal angles have equal expressions, so we get an equation in x." },
          { work: "20 = 2x", why: "Subtract 4x from both sides and add 18 to both sides." },
          { work: "x = 10", why: "Divide both sides by 2 to get x alone, since 2x means 2 times x." },
        ],
        answer: "10",
        check: "Put 10 back in: 4(10) + 2 = 42 and 6(10) − 18 = 42. Both base angles are 42°, as they should be.",
      },
      {
        kind: "Which third side works",
        plan: "Two sides are 6 and 13. The plan is to find the shortest and longest the third side can be, then pick the choice in between.",
        card: { type: "multiple-choice", prompt: "Two sides of a triangle are 6 and 13 units long. Which could be the length of the third side?", answer: "10", choices: ["10", "7", "19", "22"] },
        steps: [
          { work: "13 − 6 = 7, so the third side is more than 7", why: "With 7 or less, the two shorter sides cannot reach around the long one and close up." },
          { work: "13 + 6 = 19, so the third side is less than 19", why: "With 19 or more, the other two sides laid end to end are too short to span it." },
          { work: "7 < third side < 19, so 10 works", why: "Only 10 sits strictly between 7 and 19. The ends 7 and 19 would make a flat triangle." },
        ],
        answer: "10",
        check: "Test all three pairs for 6, 13, 10: 6 + 13 > 10, 6 + 10 > 13, and 13 + 10 > 6. All true, so it closes up.",
      },
      {
        kind: "Counting possible third sides",
        plan: "The third side is a whole number. The plan is to find the range it must lie in, then count the whole numbers inside.",
        card: {
          type: "numeric",
          prompt: "Two sides of a triangle measure 9 inches and 14 inches. The third side is a whole number of inches. How many different lengths are possible for the third side?",
          answer: 17,
        },
        steps: [
          { work: "14 − 9 = 5, so it is more than 5", why: "The third side has to be longer than the difference, or the triangle cannot close." },
          { work: "14 + 9 = 23, so it is less than 23", why: "The third side has to be shorter than the sum, or the other two sides cannot reach across it." },
          { work: "6, 7, ..., 22: 22 − 6 + 1 = 17 lengths", why: "Count the whole numbers from 6 to 22. Subtract the ends and add 1 to include both." },
        ],
        answer: "17",
        check: "Check the edges: 6 works because 9 + 6 > 14, and 22 works because 9 + 14 > 22. Then 5 and 23 both fail.",
      },
      {
        kind: "Exterior angle from two inside angles",
        plan: "Extending BC past C makes an angle outside the triangle at C. The plan is to add the two inside angles that are far from it.",
        card: { type: "numeric", prompt: "A roof gable is shaped like △ABC. Side BC is extended past C to point D (this makes an exterior angle). ∠A = 57° and ∠B = 68°. What is the measure of ∠ACD, in degrees?", answer: 125 },
        steps: [
          { work: "∠ACD is outside the triangle at C", why: "The two inside angles that do not touch it are ∠A and ∠B." },
          { work: "∠ACD = ∠A + ∠B = 57° + 68° = 125°", why: "An exterior angle equals the sum of the two far inside angles, since both it and those two angles complete ∠ACB to 180°." },
        ],
        answer: "125",
        check: "The inside angle at C is 180° − 57° − 68° = 55°, and 55° + 125° = 180°, a straight line. It fits.",
      },
      {
        kind: "Isosceles triangle with an exterior angle",
        plan: "DE = DF, and EF is extended past F. The plan is to find the inside angle at F from the straight line, then use the equal base angles.",
        card: { type: "numeric", prompt: "A sail is shaped like isosceles △DEF (two equal sides). DE = DF. Side EF is extended past F to point W (this makes an exterior angle), and ∠DFW = 128°. What is the measure of ∠D, in degrees?", answer: 76 },
        steps: [
          { work: "∠DFE = 180° − 128° = 52°", why: "∠DFW and ∠DFE sit side by side on the straight line EW, so together they make 180°." },
          { work: "∠E = ∠F = 52°", why: "DE = DF, so the angles across from those sides, ∠F and ∠E, are equal." },
          { work: "∠D = 180° − 52° − 52° = 76°", why: "The three angles of the triangle add to 180°." },
        ],
        answer: "76",
        check: "The exterior angle should equal the two far angles: ∠D + ∠E = 76° + 52° = 128°. That matches ∠DFW.",
      },
    ],
    "geo-quadrilaterals": [
      {
        kind: "Angles of a parallelogram with x",
        plan: "∠B and ∠D are across from each other in parallelogram ABCD. The plan is to set them equal, since opposite angles match, and solve.",
        card: { type: "numeric", prompt: "A folding gate panel is shaped like parallelogram ABCD (opposite sides parallel). ∠B = (3x + 12)° and ∠D = (5x − 20)°. Find x.", answer: 16 },
        steps: [
          { work: "∠B and ∠D are opposite angles", why: "In ABCD the corners go around in order, so B and D are across from each other." },
          { work: "3x + 12 = 5x − 20", why: "Opposite angles of a parallelogram are equal." },
          { work: "32 = 2x, so x = 16", why: "Subtract 3x and add 20 on both sides, then divide by 2." },
        ],
        answer: "16",
        check: "Put 16 back in: 3(16) + 12 = 60 and 5(16) − 20 = 60. Both angles are 60°, so they match.",
      },
      {
        kind: "Diagonals that bisect each other",
        plan: "The diagonals of PQRS meet at T. QT and ST are the two halves of diagonal QS. The plan is to set them equal and solve.",
        card: { type: "numeric", prompt: "A folding gate panel is shaped like parallelogram PQRS (opposite sides parallel). Its diagonals (lines joining opposite corners) meet at T. QT = 3x − 4 and ST = x + 10. Find x.", answer: 7 },
        steps: [
          { work: "QT = ST", why: "The diagonals of a parallelogram bisect each other, so T cuts QS into two equal halves." },
          { work: "3x − 4 = x + 10", why: "Equal lengths have equal expressions." },
          { work: "2x = 14, so x = 7", why: "Subtract x and add 4 on both sides, then divide by 2." },
        ],
        answer: "7",
        check: "Put 7 back in: QT = 3(7) − 4 = 17 and ST = 7 + 10 = 17. The halves match, so QS = 34.",
      },
      {
        kind: "Side of a rhombus from its diagonals",
        plan: "The diagonals of a rhombus cross at right angles and cut each other in half. The plan is to use the half diagonals as legs of a right triangle.",
        card: { type: "numeric", prompt: "A diamond floor tile is shaped like rhombus WXYZ (four equal sides). Its diagonals (lines joining opposite corners) are 18 and 24 units long. What is the length of one side?", answer: 15 },
        steps: [
          { work: "half diagonals: 9 and 12", why: "The diagonals bisect each other, so each one is split into two equal halves." },
          { work: "side² = 9² + 12² = 81 + 144 = 225", why: "The diagonals are perpendicular, so each side is the hypotenuse of a right triangle with legs 9 and 12." },
          { work: "side = √225 = 15", why: "Take the square root to undo the square." },
        ],
        answer: "15",
        check: "9, 12, 15 is 3, 4, 5 scaled by 3, a well-known right triangle. All four sides of the rhombus are 15.",
      },
      {
        kind: "Which property can fail",
        plan: "We need a statement that some parallelogram breaks. The plan is to test each one against the basic list and against a slanted parallelogram.",
        card: {
          type: "multiple-choice",
          prompt: "Which statement is NOT always true for every parallelogram?",
          answer: "The diagonals are equal in length.",
          choices: ["The diagonals are equal in length.", "Both pairs of opposite sides are equal in length.", "The diagonals bisect each other.", "Any two consecutive angles add to 180°."],
        },
        steps: [
          { work: "every parallelogram: opposite sides equal, consecutive angles add to 180°, diagonals bisect each other", why: "These come from the two pairs of parallel sides, so they hold for every parallelogram." },
          { work: "equal diagonals need right angles", why: "A slanted parallelogram has one long diagonal and one short one. Only rectangles have equal diagonals." },
          { work: "the one that can fail: the diagonals are equal in length", why: "It is the only statement a parallelogram can break." },
        ],
        answer: "The diagonals are equal in length.",
        check: "Picture a parallelogram leaning far over: one diagonal stretches long and the other gets short. So equal diagonals can fail.",
      },
      {
        kind: "Naming the shape",
        plan: "A parallelogram has four equal sides and a right angle. The plan is to see which special shape each fact makes, then combine them.",
        card: {
          type: "multiple-choice",
          prompt: "A parallelogram has four sides of 6 cm and an angle of 90°. What is the most specific name it must have?",
          answer: "Square",
          choices: ["Square", "Rhombus", "Rectangle", "Parallelogram"],
        },
        steps: [
          { work: "four equal sides: a rhombus", why: "A parallelogram with all four sides equal is a rhombus." },
          { work: "one right angle: all four are right", why: "Consecutive angles add to 180°, so a 90° corner forces every corner to be 90°, which makes a rectangle." },
          { work: "rhombus and rectangle: a square", why: "A shape that is both a rhombus and a rectangle is a square, the most specific name." },
        ],
        answer: "Square",
        check: "Rhombus and rectangle are both true, and each one leaves out a fact. Square is the one name that uses both.",
      },
      {
        kind: "Angles from the diagonals of a rectangle",
        plan: "In rectangle JKLM the diagonals meet at N. The plan is to show △JNK is isosceles, then use its angle sum.",
        card: { type: "numeric", prompt: "A phone screen is shaped like rectangle JKLM (four right angles). Its diagonals (lines joining opposite corners) meet at N, and ∠JKM = 28°. What is the measure of ∠JNK, in degrees?", answer: 124 },
        steps: [
          { work: "JN = KN", why: "The diagonals of a rectangle are equal and bisect each other, so all four halves are the same length." },
          { work: "∠KJN = ∠JKN = 28°", why: "△JNK is isosceles with JN = KN, so its base angles are equal, and ∠JKN is the same angle as ∠JKM." },
          { work: "∠JNK = 180° − 28° − 28° = 124°", why: "The angles of △JNK add to 180°." },
        ],
        answer: "124",
        check: "The other angle at N is 180° − 124° = 56°, and that triangle's base angles are 62° each, which with 28° make the 90° corner at K. It fits.",
      },
      {
        kind: "Opposite sides with x",
        plan: "EF and GH are opposite sides of parallelogram EFGH. The plan is to set them equal, solve for x, then put x back into EF.",
        card: { type: "numeric", prompt: "A folding gate panel is shaped like parallelogram EFGH (opposite sides parallel). EF = 3x + 5 and GH = 5x − 9. What is the length of EF?", answer: 26 },
        steps: [
          { work: "3x + 5 = 5x − 9", why: "Opposite sides of a parallelogram are equal, and EF and GH are across from each other." },
          { work: "14 = 2x, so x = 7", why: "Subtract 3x and add 9 on both sides, then divide by 2." },
          { work: "EF = 3(7) + 5 = 26", why: "The question asks for the length of EF, so put x back into its expression." },
        ],
        answer: "26",
        check: "GH = 5(7) − 9 = 26 too. Opposite sides match, so EF = 26 is right.",
      },
    ],
  },

  ideas: {
    "geo-congruence-criteria": {
      idea: "Two triangles are congruent when one fits exactly on top of the other. You do not have to check all six parts. Three well-chosen matching parts already lock the triangle in place: SSS (three sides), SAS (two sides and the angle between them), ASA (two angles and the side between them), AAS (two angles and a side not between them), or HL (the longest side, the hypotenuse, and one other side of a right triangle). Where the angle sits matters, and three angles alone only fix the shape, not the size.",
      everyday: "Three sticks of fixed lengths can only be joined into one triangle, which is why roof trusses and bike frames use triangles to stay rigid.",
      picture: {
        kind: "figure",
        width: 85,
        height: 25,
        polygons: [
          { points: [[4, 4], [28, 4], [16, 20]], vertices: ["A", "B", "C"], sides: ["6", null, "5"] },
          { points: [[54, 4], [78, 4], [66, 20]], vertices: ["D", "E", "F"], sides: ["6", null, "5"] },
        ],
        angles: [
          { at: [4, 4], from: [28, 4], to: [16, 20], label: "53°" },
          { at: [54, 4], from: [78, 4], to: [66, 20], label: "53°" },
        ],
      },
      caption: "Two sides and the angle between them match, so the triangles are congruent by SAS and every other part matches too.",
      why: [
        "Once two sides and the angle between them are set, the third side has only one place to go.",
        "A rigid motion that matches the given parts carries the whole triangle onto the other one.",
        "With SSA the third side can swing to two places, so it proves nothing.",
      ],
    },
    "geo-triangle-properties": {
      idea: "Triangles follow a few rules you can count on. Equal sides sit across from equal angles, so an isosceles triangle (two equal sides) has two equal base angles, the angles at the ends of the unequal side. A side must be shorter than the other two added together, or they cannot reach around it. And an exterior angle (made by extending one side past a corner) equals the two far inside angles added.",
      everyday: "If you walk 3 blocks and then 4 blocks, you end up less than 7 blocks from where you started, unless you walked in a straight line.",
      picture: {
        kind: "figure",
        width: 80,
        height: 65,
        polygons: [{ points: [[30, A_TOP], [10, 5], [50, 5]], vertices: ["A", "B", "C"] }],
        segments: [{ from: [50, 5], to: [75, 5], dashed: true }],
        points: [{ at: [75, 5], label: "D" }],
        angles: [
          { at: [10, 5], from: [50, 5], to: [30, A_TOP], label: "70°" },
          { at: [50, 5], from: [10, 5], to: [30, A_TOP], label: "70°" },
          { at: [30, A_TOP], from: [10, 5], to: [50, 5], label: "40°" },
          { at: [50, 5], from: [30, A_TOP], to: [75, 5], label: "110°" },
        ],
      },
      caption: "AB = AC, so the base angles match at 70°. The exterior angle at C is 110°, which is 70° + 40°, the two far angles.",
      why: [
        "Folding an isosceles triangle along its line of symmetry lays one base angle on the other.",
        "The exterior angle and the inside angle at C make a straight line, and so do the far two angles with that same inside angle.",
      ],
    },
    "geo-quadrilaterals": {
      idea: "A parallelogram has two pairs of parallel sides, and that one fact gives the rest: opposite sides are equal, opposite angles are equal, neighboring angles add to 180°, and the diagonals (lines joining opposite corners) cut each other in half. Special parallelograms add more. A rectangle has equal diagonals, a rhombus has diagonals that meet at right angles, and a square has both.",
      everyday: "A folding gate or a scissor lift makes parallelograms that lean as it moves. The sides stay the same length while the angles change.",
      picture: {
        kind: "figure",
        width: 85,
        height: 45,
        polygons: [{ points: [[5, 5], [55, 5], [79, 37], [29, 37]], vertices: ["A", "B", "C", "D"], sides: ["10", "8", "10", "8"] }],
        segments: [
          { from: [5, 5], to: [79, 37], dashed: true },
          { from: [55, 5], to: [29, 37], dashed: true },
        ],
        points: [{ at: [42, 21], label: "E" }],
        angles: [
          { at: [5, 5], from: [55, 5], to: [29, 37], label: "53°" },
          { at: [55, 5], from: [5, 5], to: [79, 37], label: "127°" },
        ],
      },
      caption: "Opposite sides match, 53° and 127° add to 180°, and the diagonals cross at E, the midpoint of both.",
      why: [
        "A diagonal splits a parallelogram into two congruent triangles (ASA with alternate interior angles), so opposite parts match.",
        "Parallel sides make consecutive angles same-side interior angles, which add to 180°.",
      ],
    },
  },

  rules: {
    "geo-congruence-criteria": [
      { rule: "SSS, SAS, ASA, AAS and HL prove two triangles congruent. SSA and AAA do not.", example: "Angles of 35°, 55° and 90° fit a tiny triangle and a huge one, so AAA fails." },
      { rule: "In SAS the angle sits between the two sides. In ASA the side sits between the two angles.", example: "GH, ∠H, HJ is SAS. ∠G, GH, ∠H is ASA." },
      { rule: "Read a congruence statement letter by letter: the same position means a matching part.", example: "△GHJ ≅ △TUV: H ↔ U and J ↔ V, so HJ matches UV." },
      { rule: "HL is for right triangles only: matching hypotenuses (the longest side) and one matching leg (a side next to the right angle).", example: "Both right triangles have hypotenuse 29 and a leg of 21, so they are congruent by HL." },
    ],
    "geo-triangle-properties": [
      { rule: "Equal sides sit across from equal angles, and equal angles sit across from equal sides.", example: "GH = GK, so ∠K = ∠H." },
      { rule: "Each base angle of an isosceles triangle (the two angles at the ends of the unequal side) is (180° − top angle) ÷ 2.", example: "Top angle 58°: (180 − 58) ÷ 2 = 61° each." },
      { rule: "A third side must be longer than the difference and shorter than the sum of the other two.", example: "Sides 7.5 and 11: the third side is between 3.5 and 18.5." },
      { rule: "An exterior angle (outside the triangle, made by extending a side) equals the two far inside angles added together.", example: "Far angles 33.5° and 81°: the exterior angle is 114.5°." },
    ],
    "geo-quadrilaterals": [
      { rule: "In every parallelogram, opposite sides and opposite angles are equal, and neighboring angles add to 180°.", example: "∠A = 77.5°, so ∠C = 77.5° and ∠B = 102.5°." },
      { rule: "The diagonals of every parallelogram cut each other in half.", example: "AE = 6.5, so CE = 6.5 and AC = 13." },
      { rule: "Rectangle: diagonals are equal. Rhombus: diagonals cross at right angles. Square: both.", example: "One rectangle diagonal is 23.5, so the other diagonal is 23.5." },
    ],
  },

  standards: {
    "geo-congruence-criteria": ["HSG-CO.B.7", "HSG-CO.B.8", "HSG-SRT.B.5"],
    "geo-triangle-properties": ["HSG-CO.C.10", "7.G.A.2", "8.G.A.5"],
    "geo-quadrilaterals": ["HSG-CO.C.11", "HSG-SRT.B.5"],
  },
  standardDefs: [
    ["HSG-CO.B.7", "Use rigid motions to show two triangles are congruent exactly when their matching sides and angles are equal."],
    ["HSG-CO.B.8", "Explain how ASA, SAS and SSS follow from the definition of congruence by rigid motions."],
    ["HSG-SRT.B.5", "Use congruence and similarity criteria for triangles to solve problems and prove relationships in figures."],
    ["HSG-CO.C.10", "Prove theorems about triangles, such as the angle sum, the isosceles base angles, and the midsegment."],
    ["HSG-CO.C.11", "Prove theorems about parallelograms: opposite sides and angles are equal, diagonals bisect each other, rectangles have equal diagonals."],
    ["7.G.A.2", "Draw shapes with given conditions, and notice when three measures make one triangle, more than one, or none."],
    ["8.G.A.5", "Use informal arguments about the angle sum and exterior angles of triangles and about angles made by parallel lines."],
  ],
  calculator: { withheld: ["geo-congruence-criteria", "geo-triangle-properties", "geo-quadrilaterals"] },
};

/**
 * Sourced November 23, 2026 the same way as src/data/algebra2/videos.ts: a
 * live YouTube search, trusted channels only, oEmbed 200 with this author, and
 * the watch page showing "playableInEmbed":true with lengthSeconds between
 * 60 and 900. Titles are YouTube's own, minus the channel name and Khan
 * Academy's breadcrumb, with no dashes.
 */
export const VIDEOS: CourseVideos = {
  "geo-congruence-criteria": {
    id: "geo-congruence-criteria-v",
    title: "Other triangle congruence postulates",
    channel: "Khan Academy",
    duration: "13:28",
    youtubeId: "8Ld8Csu4sEs",
  },
  "geo-triangle-properties": {
    id: "geo-triangle-properties-v",
    title: "ISOSCELES TRIANGLE THEOREMS EXPLAINED!",
    channel: "Mashup Math",
    duration: "7:54",
    youtubeId: "AzJs36FqkGU",
  },
  "geo-quadrilaterals": {
    id: "geo-quadrilaterals-v",
    title: "Quadrilaterals: Trapezoids, Parallelograms, Rectangles, Squares, and Rhombuses!",
    channel: "The Organic Chemistry Tutor",
    duration: "11:02",
    youtubeId: "WxqNG1E_pi8",
  },
};
