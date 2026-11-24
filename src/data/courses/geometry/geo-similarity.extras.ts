import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

const SIM_CHOICES = ["Yes, by AA similarity", "Yes, by SSS similarity", "Yes, by SAS similarity", "No, they are not similar"];

export const extras: CourseExtras = {
  examples: {
    "geo-dilations": [
      {
        kind: "The image of a point",
        plan: "We dilate A(-2, 5) from center C(2, 1) with scale factor 1/2. The plan: find the move from C to A, cut it in half, and make that shorter move from C.",
        card: {
          type: "multiple-choice",
          prompt: "Point A(-2, 5) is dilated from center C(2, 1) with scale factor 1/2, so every distance from C is multiplied by 1/2. What are the coordinates of the image A′ (the new point)?",
          answer: "(0, 3)",
          choices: ["(-1, 2.5)", "(0, 3)", "(-2, 2)", "(-4, 7)"],
        },
        steps: [
          { work: "from C to A: x changes by -2 − 2 = -4, y changes by 5 − 1 = 4", why: "A dilation is measured from its center, so first find the move that takes C to A, one coordinate at a time." },
          { work: "-4 × 1/2 = -2 and 4 × 1/2 = 2", why: "A scale factor of 1/2 makes every distance from the center half as long, so both changes are cut in half." },
          { work: "(2 + (-2), 1 + 2) = (0, 3)", why: "The image is found by starting at the center again and making the shorter move from there." },
        ],
        answer: "(0, 3)",
        check: "With k = 1/2, A′ should sit halfway between C and A. The midpoint of (2, 1) and (-2, 5) is (0, 3), the same point.",
      },
      {
        kind: "The scale factor from a point and its image",
        plan: "We know the center M(-1, 2), the point Q(1, 5) and its image Q′(7, 14). The plan: compare how far Q′ and Q are from M, one coordinate at a time.",
        card: { type: "numeric", prompt: "A dilation from center M(-1, 2) multiplies every distance from M by the scale factor. It takes Q(1, 5) to Q′(7, 14). What is the scale factor? If it is not a whole number, write it as a decimal.", answer: 4 },
        steps: [
          { work: "from M to Q: x changes by 2, y changes by 3", why: "Distances in a dilation are measured from the center, so we start every move at M." },
          { work: "from M to Q′: x changes by 8, y changes by 12", why: "The image lies on the same ray from M, so its move has the same direction and a different size." },
          { work: "scale factor = 8 ÷ 2 = 4", why: "The scale factor says how many times as far the image is from the center, so divide the image's change by the original's." },
          { work: "check with y: 12 ÷ 3 = 4 too", why: "Both coordinates must stretch by the same factor, or Q′ would not be on the ray from M through Q." },
        ],
        answer: "4",
        check: "Dilate Q from M with k = 4: (-1 + 4 × 2, 2 + 4 × 3) = (7, 14). That is Q′, so 4 is right.",
      },
      {
        kind: "Finding the center",
        plan: "We know R(3, -1), its image R′(5, -4) and the scale factor 2, and we want the center. The plan: use the fact that the move from R to R′ is (2 − 1) times the move from the center to R.",
        card: { type: "multiple-choice", prompt: "A dilation multiplies every distance from its center by the scale factor 2. It takes R(3, -1) to R′(5, -4). What are the coordinates of the center of the dilation?", answer: "(1, 2)", choices: ["(1, 2)", "(4, -2.5)", "(0, 0)", "(2, -3)"] },
        steps: [
          { work: "R to R′: x changes by 2, y changes by -3", why: "This move is the extra distance the dilation added, since R′ is farther from the center than R." },
          { work: "R′ is 2 times as far from the center as R, so this change is 2 − 1 = 1 times the change from the center to R", why: "Going from the center to R′ is 2 moves of the same kind; one of them reaches R, so one more move goes from R to R′." },
          { work: "center to R: x changes by 2, y changes by -3", why: "Dividing by 1 changes nothing, so the move from the center to R is the same as the move from R to R′." },
          { work: "center: (3 − 2, -1 − (-3)) = (1, 2)", why: "Step back from R by that move to land on the center." },
        ],
        answer: "(1, 2)",
        check: "Dilate R from (1, 2) with k = 2: the move to R is (2, -3), doubled is (4, -6), and (1 + 4, 2 − 6) = (5, -4), which is R′.",
      },
      {
        kind: "The length of a dilated segment",
        plan: "A 12 cm segment is dilated with scale factor 3/4. The plan: a dilation multiplies every length by the scale factor, so multiply 12 by 3/4.",
        card: { type: "numeric", prompt: "Segment JK on a drawing is 12 cm long. The drawing is dilated (stretched or shrunk from a center point) with scale factor 3/4, and the center is not on line JK. How long is the image J′K′, in cm?", answer: 9 },
        steps: [
          { work: "a dilation multiplies every length by the scale factor 3/4", why: "Every point moves to 3/4 of its distance from the center, and that shrinks every segment by the same factor." },
          { work: "J′K′ = 12 × 3/4 = 9", why: "12 ÷ 4 = 3 and 3 × 3 = 9. A scale factor under 1 makes the image shorter." },
        ],
        answer: "9",
        check: "Go back: 9 ÷ 3/4 = 9 × 4/3 = 12, the length we started with.",
      },
      {
        kind: "What happens to a segment",
        plan: "Segment ST is dilated by 5 from a center that sits on line ST. The plan: decide where the image lands from where the center is, and decide its length from the scale factor.",
        card: {
          type: "multiple-choice",
          prompt: "Segment ST is dilated (stretched or shrunk from a center point) with scale factor 5. The center lies on line ST. Which statement about the image S′T′ is true?",
          answer: "S′T′ lies on line ST and is 5 times as long as ST",
          choices: ["S′T′ lies on line ST and is 5 times as long as ST", "S′T′ is on a new line parallel to ST and is 5 times as long as ST", "S′T′ is perpendicular to ST and is 5 times as long as ST", "S′T′ is parallel to ST and is the same length as ST"],
        },
        steps: [
          { work: "a dilation keeps directions: the image of a line is parallel to it, or is the very same line when the center is on it", why: "Each point slides along its own ray from the center, so no segment ever gets turned." },
          { work: "the center is on line ST, so S′T′ stays on line ST", why: "When the center is on the line, the rays from the center to S and to T run along that line, so S′ and T′ land on it too." },
          { work: "every length is multiplied by 5, so S′T′ is 5 times as long as ST", why: "The scale factor multiplies every distance in the figure, including the segment's length." },
        ],
        answer: "S′T′ lies on line ST and is 5 times as long as ST",
        check: "Try numbers: center 0 on a number line, S at 1 and T at 3. Then S′ is 5 and T′ is 15, on the same line, and 15 − 5 = 10 is 5 times 2.",
      },
      {
        kind: "How far a point moves",
        plan: "B is 7 units from the center H, and the scale factor is 3. The plan: find how far B′ is from H, then subtract because B and B′ are on the same ray.",
        card: { type: "numeric", prompt: "Point H is the center of a dilation, which multiplies every distance from H by the scale factor 3. Point B is 7 units from H, and B′ is its image. How far is B′ from B?", answer: 14 },
        steps: [
          { work: "B′ is on ray HB, 3 times as far from H: HB′ = 7 × 3 = 21", why: "A dilation multiplies every distance from the center by the scale factor and keeps the direction." },
          { work: "B and B′ are on the same side of H, so BB′ = 21 − 7 = 14", why: "Both points are on one ray from H, so the gap between them is the difference of their distances." },
        ],
        answer: "14",
        check: "Put H at 0 on a number line: B at 7 and B′ at 21. The distance from 7 to 21 is 14.",
      },
    ],
    "geo-similar-triangles": [
      {
        kind: "A missing side",
        plan: "Triangle PQR is similar to triangle XYZ, and we know PQ, QR and XY. The plan: match sides by letters, find the scale factor from PQ to XY, and use it on QR.",
        card: { type: "numeric", prompt: "Sail PQR and model XYZ are similar (same shape, different size), with corners P, Q, R matching X, Y, Z. Lengths are in cm. PQ = 8, QR = 10 and XY = 12. Find YZ.", answer: 15 },
        steps: [
          { work: "PQ matches XY and QR matches YZ, by the order of the letters", why: "The matching tells us which corners go together, so the side between two corners goes with the side between their partners." },
          { work: "scale factor from triangle PQR to triangle XYZ: XY ÷ PQ = 12 ÷ 8 = 1.5", why: "Similar triangles use one scale factor for every pair of sides, and the pair PQ and XY gives it." },
          { work: "YZ = QR × 12 ÷ 8 = 10 × 1.5 = 15", why: "YZ matches QR, so it is QR times the same scale factor." },
        ],
        answer: "15",
        check: "The ratios should agree: 12 ÷ 8 = 1.5 and 15 ÷ 10 = 1.5. They do, so the sides are in proportion.",
      },
      {
        kind: "Two angles each",
        plan: "Each triangle shows two of its angles. The plan: find each third angle, list all three for both triangles, and compare.",
        card: { type: "multiple-choice", prompt: "A flag is cut as triangle JKL, with angle J = 55° and angle K = 80°. A second flag is triangle MNP, with angle M = 55° and angle P = 35°. Are the flags similar (same shape, different size)?", answer: "No, they are not similar", choices: SIM_CHOICES },
        steps: [
          { work: "third angle of triangle JKL: 180 − 55 − 80 = 45°", why: "The three angles of any triangle add to 180°, so the missing one is what is left." },
          { work: "third angle of triangle MNP: 180 − 55 − 35 = 90°", why: "The same rule gives the third angle of the second triangle." },
          { work: "triangle JKL has 45°, 55°, 80°; triangle MNP has 35°, 55°, 90°", why: "Sorting each list makes it easy to see whether the same three angles appear in both." },
          { work: "the angles do not all match, so the triangles are not similar", why: "Similar triangles have exactly the same angles. Only the 55° angle is shared, and AA needs two." },
        ],
        answer: "No, they are not similar",
        check: "One triangle has a 90° angle and the other has none, so they cannot be the same shape at different sizes.",
      },
      {
        kind: "Three sides each (SSS)",
        plan: "We know all three sides of both triangles. The plan: sort each list, divide matching sides, and see whether every ratio is the same.",
        card: { type: "multiple-choice", prompt: "Sail ABC has sides 6, 8 and 10 cm. Sail DEF has sides 15, 9 and 12 cm. Are the sails similar (same shape, different size)?", answer: "Yes, by SSS similarity", choices: SIM_CHOICES },
        steps: [
          { work: "list each triangle's sides from shortest to longest: 6, 8, 10 and 9, 12, 15", why: "In similar triangles the shortest side matches the shortest and the longest matches the longest." },
          { work: "divide matching sides: 9 ÷ 6 = 1.5, 12 ÷ 8 = 1.5, 15 ÷ 10 = 1.5", why: "SSS similarity asks whether one scale factor turns every side of one triangle into its partner." },
          { work: "every ratio is 1.5, so the triangles are similar by SSS", why: "All three pairs of sides are in the same ratio, which is exactly what SSS similarity needs." },
        ],
        answer: "Yes, by SSS similarity",
        check: "Scale the first triangle by 1.5: 6 × 1.5 = 9, 8 × 1.5 = 12, 10 × 1.5 = 15. That is the second triangle's list.",
      },
      {
        kind: "Two sides and the angle between (SAS)",
        plan: "Each triangle gives two sides and the angle between them. The plan: compare the two angles, then check that both pairs of sides have the same ratio.",
        card: { type: "multiple-choice", prompt: "Sail RST (lengths in cm) has RS = 4, RT = 10 and angle R = 50°. Sail UVW has UV = 6, UW = 15 and angle U = 50°. Are the sails similar (same shape, different size)?", answer: "Yes, by SAS similarity", choices: SIM_CHOICES },
        steps: [
          { work: "the angles between the given sides: angle R = 50° and angle U = 50°, equal", why: "SAS needs the angle that sits between the two given sides to be the same in both triangles." },
          { work: "ratios of the sides around them: UV ÷ RS = 6 ÷ 4 = 1.5 and UW ÷ RT = 15 ÷ 10 = 1.5", why: "The sides that form the equal angle must grow by one shared scale factor." },
          { work: "equal included angles and equal ratios, so the triangles are similar by SAS", why: "Both parts of the SAS test pass, so one triangle is a scaled copy of the other." },
        ],
        answer: "Yes, by SAS similarity",
        check: "Scale triangle RST by 1.5: RS becomes 6 and RT becomes 15, with the 50° angle kept, which is triangle UVW.",
      },
      {
        kind: "A segment parallel to one side",
        plan: "QR is parallel to MN and cuts off a small triangle LQR at the top. The plan: the small triangle is similar to triangle LMN, so compare LQ with the whole side LM.",
        card: { type: "numeric", prompt: "A roof frame is triangle LMN. A crossbeam QR joins point Q on side LM to point R on side LN, parallel to the base MN. Lengths are in feet. LQ = 4, QM = 6 and MN = 15. Find QR.", answer: 6 },
        steps: [
          { work: "QR ∥ MN, so triangle LQR is similar to triangle LMN: they share angle L, and the corresponding angles at Q and M are equal", why: "Parallel lines cut by a transversal make equal corresponding angles, and two equal angles give AA similarity." },
          { work: "LM = 4 + 6 = 10", why: "QR matches MN, and LQ matches the whole side LM, so we need all of LM, not only the piece QM." },
          { work: "QR = MN × LQ ÷ LM = 15 × 4 ÷ 10 = 6", why: "The small triangle is LQ ÷ LM = 0.4 times the big one, so QR is 0.4 times MN." },
        ],
        answer: "6",
        check: "Ratios should agree: QR ÷ MN = 6 ÷ 15 = 0.4 and LQ ÷ LM = 4 ÷ 10 = 0.4.",
      },
      {
        kind: "The altitude to the hypotenuse",
        plan: "The altitude from the right angle splits the hypotenuse into pieces 2 and 8. The plan: the two small triangles are similar, which makes the altitude squared equal to the two pieces multiplied.",
        card: { type: "numeric", prompt: "Triangle ABC has a right angle at C. A line from C meets the hypotenuse AB (the side across from C) at a right angle, at point D. AD = 2 and DB = 8. How long is the line CD (the altitude)?", answer: 4 },
        steps: [
          { work: "the altitude splits triangle ABC into two smaller triangles that are similar to each other", why: "Each small triangle has a right angle at D and shares one acute angle with the big triangle, so all three are similar." },
          { work: "so AD ÷ CD = CD ÷ DB, which means CD² = AD × DB", why: "In the two small triangles, AD and CD are matching short and long legs, as are CD and DB. Cross multiplying gives the product." },
          { work: "CD² = 2 × 8 = 16", why: "Put in the two pieces of the hypotenuse." },
          { work: "CD = √16 = 4", why: "A length is positive, so take the positive square root." },
        ],
        answer: "4",
        check: "Check the ratios: AD ÷ CD = 2 ÷ 4 = 0.5 and CD ÷ DB = 4 ÷ 8 = 0.5. They match.",
      },
      {
        kind: "Perimeters of similar triangles",
        plan: "We know one pair of matching sides and the perimeter of the first triangle. The plan: a perimeter is a length, so it grows by the same scale factor as the sides.",
        card: { type: "numeric", prompt: "Sail GHJ and model KLM are similar (same shape, different size), with corners G, H, J matching K, L, M. GH = 6 cm and KL = 9 cm. The perimeter (distance around) of sail GHJ is 20 cm. Find the model's perimeter, in cm.", answer: 30 },
        steps: [
          { work: "GH matches KL, so the scale factor from triangle GHJ to triangle KLM is 9 ÷ 6 = 1.5", why: "One pair of matching sides is enough to find the scale factor for the whole triangle." },
          { work: "a perimeter is a sum of lengths, so it is multiplied by the same scale factor", why: "Each of the three sides is multiplied by 1.5, so their total is multiplied by 1.5 too." },
          { work: "perimeter of KLM = 20 × 9 ÷ 6 = 30", why: "Multiply the first perimeter by the scale factor: 20 × 1.5 = 30." },
        ],
        answer: "30",
        check: "The perimeters compare the same way the sides do: 30 ÷ 20 = 1.5 and 9 ÷ 6 = 1.5.",
      },
      {
        kind: "Shadows",
        plan: "Rosa and a tree cast shadows at the same moment. The plan: the sun makes two similar right triangles, so height ÷ shadow is the same for both.",
        card: { type: "numeric", prompt: "Rosa is 5 feet tall and casts a shadow 4 feet long. At the same moment, a tree nearby casts a shadow 20 feet long. How tall is the tree, in feet?", answer: 25 },
        steps: [
          { work: "the sun's rays make the same angle with the flat ground for both, and both stand at right angles to it, so the two triangles are similar by AA", why: "Two equal angles, the right angle and the angle of the sun's rays, are all AA similarity needs." },
          { work: "height ÷ shadow is the same: 5 ÷ 4 = height ÷ 20", why: "Matching sides of similar triangles are in proportion, and heights match heights while shadows match shadows." },
          { work: "height = 5 × 20 ÷ 4 = 25", why: "The tree's shadow is 5 times Rosa's, so the tree is 5 times as tall as Rosa." },
        ],
        answer: "25",
        check: "Both ratios agree: 5 ÷ 4 = 1.25 and 25 ÷ 20 = 1.25.",
      },
    ],
    "geo-scale-area-volume": [
      {
        kind: "A new area",
        plan: "A floor plan of area 45 is copied with scale factor 2/3. The plan: area multiplies two lengths, so it changes by the scale factor squared.",
        card: { type: "numeric", prompt: "A floor plan covers 45 square inches. A copy is made with scale factor 2/3 (every length is multiplied by 2/3). How much area does the copy cover, in square inches?", answer: 20 },
        steps: [
          { work: "every length is multiplied by the scale factor, and area multiplies two lengths, so area is multiplied by the scale factor squared", why: "Think of the floor plan cut into tiny squares: each square's width and height both shrink by 2/3." },
          { work: "(2/3)² = 2/3 × 2/3 = 4/9", why: "Squaring a fraction squares its top and its bottom." },
          { work: "new area = 45 × 4/9 = 20", why: "45 ÷ 9 = 5 and 5 × 4 = 20. A scale factor under 1 makes the area smaller." },
        ],
        answer: "20",
        check: "Area ratio 20 ÷ 45 = 4/9, and the square root of 4/9 is 2/3, the scale factor we were given.",
      },
      {
        kind: "A new volume",
        plan: "Every length of a water tank that holds 12 is tripled. The plan: volume multiplies three lengths, so it changes by the scale factor cubed.",
        card: { type: "numeric", prompt: "A water tank holds 12 cubic cm. A copy is built with scale factor 3 (every length is multiplied by 3). How much does the copy hold, in cubic cm?", answer: 324 },
        steps: [
          { work: "volume multiplies three lengths, and each is multiplied by the scale factor, so volume is multiplied by the scale factor cubed", why: "The radius, the other width across and the height all triple, and each one multiplies the volume by 3." },
          { work: "(3)³ = 3 × 3 × 3 = 27", why: "Cubing means using the factor three times, once for each length." },
          { work: "new volume = 12 × 27 = 324", why: "Multiply the old volume by the volume factor." },
        ],
        answer: "324",
        check: "Volume ratio 324 ÷ 12 = 27, and 27 is 3 × 3 × 3, so the lengths were tripled.",
      },
      {
        kind: "The scale factor from two areas",
        plan: "Two posters of the same shape have areas 8 and 50. The plan: divide the areas to get the scale factor squared, then take the square root.",
        card: { type: "numeric", prompt: "Two posters have the same shape and cover 8 and 50 square cm. What scale factor (the number every length is multiplied by) takes the smaller to the larger? If it is not a whole number, write it as a decimal.", answer: 2.5 },
        steps: [
          { work: "area ratio: 50 ÷ 8 = 6.25", why: "From the smaller to the larger means the larger area divided by the smaller." },
          { work: "areas grow by the scale factor squared, so (scale factor)² = 6.25", why: "Area uses two lengths, so the area ratio is the length ratio used twice." },
          { work: "scale factor = √6.25 = 2.5", why: "A square root undoes squaring, and 2.5 × 2.5 = 6.25." },
        ],
        answer: "2.5",
        check: "Scale the smaller poster's area: 8 × 2.5² = 8 × 6.25 = 50, the larger area.",
      },
      {
        kind: "The scale factor from two volumes",
        plan: "Two fish tanks of the same shape hold 16 and 54. The plan: divide the volumes to get the scale factor cubed, then take the cube root.",
        card: { type: "numeric", prompt: "Two fish tanks have the same shape and hold 16 and 54 cubic inches. What scale factor (the number every length is multiplied by) takes the smaller to the larger? If it is not a whole number, write it as a decimal.", answer: 1.5 },
        steps: [
          { work: "volume ratio: 54 ÷ 16 = 3.375", why: "From the smaller to the larger means the larger volume divided by the smaller." },
          { work: "volumes grow by the scale factor cubed, so (scale factor)³ = 3.375", why: "Volume uses three lengths, so the volume ratio is the length ratio used three times." },
          { work: "scale factor = ∛3.375 = 1.5", why: "A cube root undoes cubing, and 1.5 × 1.5 × 1.5 = 3.375." },
        ],
        answer: "1.5",
        check: "Scale the smaller volume: 16 × 1.5³ = 16 × 3.375 = 54, the larger volume.",
      },
      {
        kind: "Surface area from two volumes",
        plan: "We know the volumes of two similar cones and the smaller one's surface area. The plan: get the scale factor from the volumes, then square it for the surface area.",
        card: { type: "numeric", prompt: "Two flower pots have the same shape and hold 8 and 64 cubic cm. The smaller needs 30 square cm of paint to cover its outside. How many square cm of paint does the larger need?", answer: 120 },
        steps: [
          { work: "volume ratio: 64 ÷ 8 = 8", why: "The volume ratio is the scale factor cubed, so it is where we start." },
          { work: "(scale factor)³ = 8, so the scale factor is 2", why: "2 × 2 × 2 = 8, so every length of the larger flower pot is twice as long." },
          { work: "surface area grows by (2)² = 4", why: "Surface area is an area, so it uses the scale factor twice, not three times." },
          { work: "larger surface area = 30 × 4 = 120", why: "Multiply the smaller surface area by the area factor." },
        ],
        answer: "120",
        check: "The area ratio 120 ÷ 30 = 4 has square root 2, and the volume ratio 8 has cube root 2. Both give the same scale factor.",
      },
      {
        kind: "A side length from two areas",
        plan: "Two banners of the same shape have areas 12 and 108, and the smaller has a side of 5. The plan: find the scale factor from the areas, then multiply the side by it.",
        card: { type: "numeric", prompt: "Two banners have the same shape and cover 12 and 108 square inches. One side of the smaller is 5 inches long. How long is the matching side of the larger, in inches?", answer: 15 },
        steps: [
          { work: "area ratio: 108 ÷ 12 = 9", why: "The area ratio is the scale factor squared, so it leads to the scale factor." },
          { work: "scale factor = √9 = 3", why: "A square root undoes the squaring, since 3 × 3 = 9." },
          { work: "matching side = 5 × 3 = 15", why: "A side is a length, so it grows by the scale factor itself." },
        ],
        answer: "15",
        check: "Sides 5 and 15 have ratio 3, and 3² = 9 matches the area ratio 108 ÷ 12.",
      },
      {
        kind: "How many times as large",
        plan: "Every length of a storage box is multiplied by 10, and we want the change in surface area. The plan: count how many lengths an area uses.",
        card: { type: "multiple-choice", prompt: "A storage box is rebuilt with every length multiplied by 10. The new surface area is how many times the old surface area? (Surface area is the area of the whole outside.)", answer: "100 times", choices: ["100 times", "1000 times", "10 times", "20 times"] },
        steps: [
          { work: "the surface area uses two lengths, so the scale factor 10 is used twice", why: "Every face is a flat shape, and a flat shape's area multiplies a width by a height." },
          { work: "10 × 10 = 100, so the new surface area is 100 times the old", why: "Using the factor twice means multiplying 10 by itself." },
        ],
        answer: "100 times",
        check: "A 1 by 1 square face becomes 10 by 10, which holds 100 of the old squares.",
      },
      {
        kind: "A scale model",
        plan: "A model lighthouse is 1/4 of the real size in every length, and the real one has volume 1280. The plan: volume uses three lengths, so divide by 4 three times.",
        card: { type: "numeric", prompt: "A model of a lighthouse is built so that every length is 1/4 of the real length. The real lighthouse has a volume of 1280 cubic feet. What is the model's volume, in cubic feet?", answer: 20 },
        steps: [
          { work: "volume multiplies three lengths, so it is multiplied by (1/4)³ = 1/64", why: "Each of the three lengths shrinks to 1/4, and 4 × 4 × 4 = 64." },
          { work: "model volume = 1280 ÷ 64 = 20", why: "Multiplying by 1/64 is the same as dividing by 64." },
        ],
        answer: "20",
        check: "Go back up: 20 × 64 = 1280, the real lighthouse's volume.",
      },
    ],
  },

  ideas: {
    "geo-dilations": {
      idea: "A dilation stretches or shrinks a figure from one fixed point, the center. Every point slides along its own ray from the center until it is k times as far away. Because every distance from the center changes by the same factor, the whole figure keeps its shape: each segment comes out parallel to the original and k times as long.",
      everyday: "Zooming a photo with two fingers works like this: the spot between your fingers stays put, and everything else moves away from it, keeping its shape.",
      picture: {
        kind: "figure",
        width: 30,
        height: 22,
        segments: [
          { from: [4, 4], to: [10, 12], label: "5" },
          { from: [10, 12], to: [16, 20], label: "5", dashed: true },
          { from: [4, 4], to: [16, 4], label: "6" },
          { from: [16, 4], to: [28, 4], label: "6", dashed: true },
          { from: [10, 12], to: [16, 4], label: "5" },
          { from: [16, 20], to: [28, 4], label: "10" },
        ],
        points: [
          { at: [4, 4], label: "C" },
          { at: [10, 12], label: "A" },
          { at: [16, 4], label: "B" },
          { at: [16, 20], label: "A′" },
          { at: [28, 4], label: "B′" },
        ],
      },
      caption: "With center C and scale factor 2, A′ is twice as far from C as A, and so is B′. The image A′B′ is parallel to AB and twice as long.",
      why: [
        "Each image point is on the ray from the center, k times as far out, so the center never moves.",
        "Triangles CAB and CA′B′ share the angle at C and have sides in the ratio k, so A′B′ is k times AB and parallel to it.",
      ],
    },
    "geo-similar-triangles": {
      idea: "Two triangles are similar when one is a scaled copy of the other: the same angles, with every side multiplied by one scale factor. Two equal angles are enough to know it, because the third angle is then forced. Once you know triangles are similar, matching sides are in proportion, and that lets you find lengths you cannot measure.",
      everyday: "A phone photo of a building is a smaller copy of the real thing. If the door is 1 cm tall in the photo and 2 meters tall in real life, every other length scales the same way.",
      picture: {
        kind: "figure",
        width: 28,
        height: 22,
        polygons: [{ points: [[8, 20], [2, 2], [26, 2]], vertices: ["A", "B", "C"], sides: [null, "24", null] }],
        segments: [{ from: [6, 14], to: [14, 14], label: "8" }],
        points: [
          { at: [6, 14], label: "D" },
          { at: [14, 14], label: "E" },
        ],
      },
      caption: "DE is parallel to BC, so triangle ADE is a smaller copy of triangle ABC. D and E sit one third of the way down, so DE is one third of BC: 8 and 24.",
      why: [
        "DE parallel to BC makes the angles at D and B equal, and triangle ADE shares angle A, so AA makes the two triangles similar.",
        "Similar triangles have one scale factor, so every side of ADE is the same fraction of its partner in ABC.",
      ],
    },
    "geo-scale-area-volume": {
      idea: "When every length of a figure is multiplied by k, a length changes by k, an area by k × k, and a volume by k × k × k. Area is built from two lengths and volume from three, and each of them gets the factor. Doubling the sides of a square makes room for four of the old squares inside, not two.",
      everyday: "A large pizza 2 times as wide as a small one has 4 times as much pizza on it, even though it only looks twice as big across.",
      picture: {
        kind: "figure",
        width: 21,
        height: 14,
        polygons: [
          { points: [[2, 2], [5, 2], [5, 5], [2, 5]], sides: ["3", null, null, "3"] },
          { points: [[10, 2], [19, 2], [19, 11], [10, 11]], sides: ["9", null, null, "9"] },
        ],
        segments: [
          { from: [13, 2], to: [13, 11], dashed: true },
          { from: [16, 2], to: [16, 11], dashed: true },
          { from: [10, 5], to: [19, 5], dashed: true },
          { from: [10, 8], to: [19, 8], dashed: true },
        ],
        notes: [
          { at: [3.5, 6.5], text: "area 9" },
          { at: [14.5, 12.5], text: "area 81" },
        ],
      },
      caption: "The sides grow by 3, from 3 to 9. The big square holds 3 × 3 = 9 copies of the small one, so its area is 9 times as large.",
      why: [
        "Area is width times height, and both get multiplied by k, so the area gets k twice.",
        "Volume is width times depth times height, so it gets k three times.",
      ],
    },
  },

  rules: {
    "geo-dilations": [
      { rule: "Measure from the center: image = center + k × (point − center), one coordinate at a time.", example: "Center (1, 1), point (4, 3), k = 6: (1 + 18, 1 + 12) = (19, 13)" },
      { rule: "Scale factor = distance from the center to the image ÷ distance from the center to the point.", example: "5 units out becomes 35 units out: k = 35 ÷ 5 = 7" },
      { rule: "A dilated segment is parallel to the original, or on the same line if the center is on it, and k times as long.", example: "k = 6 turns an 11 cm segment into a 66 cm segment" },
      { rule: "k bigger than 1 stretches, k between 0 and 1 shrinks, and k = 1 changes nothing.", example: "k = 0.2 makes a 40 unit segment 8 units long" },
    ],
    "geo-similar-triangles": [
      { rule: "Two pairs of equal angles are enough: the triangles are similar (AA).", example: "Both triangles have angles of 33° and 101°: similar" },
      { rule: "Match sides by letter order, find one scale factor, and use it on every side.", example: "AB = 7 matches DE = 21, so k = 3 and BC = 11 gives EF = 33" },
      { rule: "A segment parallel to one side splits the other two sides in the same ratio.", example: "AD = 7, DB = 14, AE = 5, so EC = 10" },
      { rule: "Altitude to the hypotenuse: altitude² = the two pieces of the hypotenuse multiplied.", example: "Pieces 7 and 63: altitude² = 441, altitude = 21" },
    ],
    "geo-scale-area-volume": [
      { rule: "Lengths change by k, areas by k², volumes by k³.", example: "k = 6: lengths × 6, areas × 36, volumes × 216" },
      { rule: "From an area ratio, take the square root to get the scale factor.", example: "Areas 7 and 343: ratio 49, k = 7" },
      { rule: "From a volume ratio, take the cube root to get the scale factor.", example: "Volumes 2 and 686: ratio 343, k = 7" },
      { rule: "A model at 1/k size has 1/k² the area and 1/k³ the volume.", example: "A 1/6 model: area ÷ 36, volume ÷ 216" },
    ],
  },

  standards: {
    "geo-dilations": ["HSG-SRT.A.1.a", "HSG-SRT.A.1.b"],
    "geo-similar-triangles": ["HSG-SRT.A.2", "HSG-SRT.A.3", "HSG-SRT.B.4", "HSG-SRT.B.5"],
    "geo-scale-area-volume": ["7.G.A.1"],
  },
  standardDefs: [
    ["HSG-SRT.A.1.a", "A dilation sends a line that misses the center to a parallel line, and leaves a line through the center where it is."],
    ["HSG-SRT.A.1.b", "A dilation makes every segment longer or shorter by the same scale factor."],
    ["HSG-SRT.A.2", "Use similarity transformations to decide whether two figures are similar, and read similar triangles as equal angles with proportional sides."],
    ["HSG-SRT.A.3", "Use similarity transformations to show that two pairs of equal angles make two triangles similar (AA)."],
    ["HSG-SRT.B.4", "Prove facts about triangles with similarity, such as a line parallel to one side splitting the other two sides proportionally."],
    ["HSG-SRT.B.5", "Use congruence and similarity criteria for triangles to solve problems and to prove relationships in figures."],
    ["7.G.A.1", "Solve problems with scale drawings of figures, including working out real lengths and areas from a drawing."],
  ],
  calculator: { withheld: ["geo-dilations", "geo-similar-triangles"] },
};

/** Verified November 23, 2026: oEmbed 200 with this channel, "playableInEmbed":true, length between 1:00 and 15:00, id unused elsewhere in src/data. */
export const VIDEOS: CourseVideos = {
  "geo-dilations": { id: "geo-dilations-v", title: "Dilating algebraically about a point", channel: "Khan Academy", duration: "5:14", youtubeId: "CySwZBgM_j4" },
  "geo-similar-triangles": { id: "geo-similar-triangles-v", title: "Similar Triangles", channel: "The Organic Chemistry Tutor", duration: "11:40", youtubeId: "YiFwvAFk-xs" },
  "geo-scale-area-volume": { id: "geo-scale-area-volume-v", title: "Scale Factors Finding Length, Area, Volume in Similar Figures", channel: "Mario's Math Tutoring", duration: "5:22", youtubeId: "03-G60uEeQs" },
};
