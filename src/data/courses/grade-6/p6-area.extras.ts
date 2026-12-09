import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Area and Surface Area (IM Grade 6 Unit 1). Videos come in a later pass:
   an empty record means every lesson shows its key idea instead. */

export const extras: CourseExtras = {
  examples: {
    "p6-parallelogram-triangle-area": [
      {
        kind: "Area of a parallelogram",
        plan: "We know the base and the height. The plan: multiply them, because a parallelogram has the same area as a rectangle with that base and height.",
        card: { type: "numeric", prompt: "A quilt piece is a parallelogram with a base of 9 inches and a height of 6 inches. What is its area in square inches?", answer: 54 },
        steps: [
          { work: "base = 9 inches, height = 6 inches", why: "The height is the straight-across distance from the base to the opposite side. It is given, so we can use it right away." },
          { work: "area = base × height = 9 × 6", why: "Cut a triangle off one slanted end and slide it to the other end. The parallelogram becomes a rectangle, and a rectangle's area is length × width." },
          { work: "9 × 6 = 54 square inches", why: "Area counts square units, so the answer is in square inches." },
        ],
        answer: "54",
        check: "Cut the slanted end off and move it to the other side: you get a 9 by 6 rectangle, and 9 × 6 = 54.",
      },
      {
        kind: "Area of a triangle",
        plan: "A triangle is half of a parallelogram with the same base and height. The plan: multiply base times height, then take half.",
        card: { type: "numeric", prompt: "A pennant flag is a triangle with a base of 16 inches and a height of 9 inches. What is its area in square inches?", answer: 72 },
        steps: [
          { work: "16 × 9 = 144", why: "Base times height is the area of a parallelogram with the same base and height. That parallelogram is made of two copies of the triangle." },
          { work: "144 ÷ 2 = 72", why: "Two matching triangles fill the parallelogram, so one triangle is half of it." },
          { work: "72 square inches", why: "The flag's area is in square units, so we write square inches." },
        ],
        answer: "72",
        check: "Two of these flags make a parallelogram with area 16 × 9 = 144, and 72 + 72 = 144.",
      },
      {
        kind: "A slanted side that is not the height",
        plan: "The card gives a slanted side as well as a height. The plan: use the height, which is the straight-across distance, and leave the slanted side out.",
        card: { type: "numeric", prompt: "A lawn is a parallelogram with a base of 12 meters, a slanted side of 8 meters and a height of 6 meters. What is its area in square meters?", answer: 72 },
        steps: [
          { work: "the height is 6 meters, not the slanted 8 meters", why: "The height meets the base at a square corner. A slanted side leans over, so it is longer than the true height and gives too much area." },
          { work: "area = base × height = 12 × 6", why: "The parallelogram formula uses only the base and its height." },
          { work: "12 × 6 = 72 square meters", why: "The slanted side was extra information that we did not need." },
        ],
        answer: "72",
        check: "A rectangle 12 meters by 6 meters has area 72, and the lawn can be cut and moved into that rectangle.",
      },
      {
        kind: "A right triangle from its short sides",
        plan: "Two sides meet at a square corner, so one is the base and the other is the height. The plan: use those two and take half. The long side is not needed.",
        card: { type: "numeric", prompt: "A corner of a garden is a triangle. Two sides meet at a square corner and measure 5 and 12 feet. The long side is 13 feet. What is its area in square feet?", answer: 30 },
        steps: [
          { work: "the sides at the square corner are 5 and 12", why: "Sides that meet at a square corner are at right angles, so one can be the base and the other the height." },
          { work: "area = 5 × 12 ÷ 2 = 60 ÷ 2", why: "A triangle is half of base times height." },
          { work: "60 ÷ 2 = 30 square feet", why: "The long side of 13 feet is slanted, so it is not a height and we do not use it." },
        ],
        answer: "30",
        check: "Two of these triangles make a 5 by 12 rectangle with area 60, and half of 60 is 30.",
      },
      {
        kind: "A missing height of a triangle",
        plan: "We know the area and the base. The plan: undo the formula. Double the area to get base × height, then divide by the base.",
        card: { type: "numeric", prompt: "A triangular toy sail has an area of 48 square inches and a base of 12 inches. What is its height in inches?", answer: 8 },
        steps: [
          { work: "area = base × height ÷ 2, so base × height = 48 × 2 = 96", why: "A triangle's area is half of base times height, so doubling the area gives base × height." },
          { work: "96 ÷ 12 = 8", why: "Dividing by the base we know leaves the missing height." },
          { work: "the height is 8 inches", why: "A length is measured in inches, not square inches." },
        ],
        answer: "8",
        check: "Put it back: 12 × 8 ÷ 2 = 96 ÷ 2 = 48 square inches, the area we started with.",
      },
      {
        kind: "A missing base of a parallelogram",
        plan: "We know the area and the height. The plan: area = base × height, so divide the area by the height.",
        card: { type: "numeric", prompt: "A parallelogram-shaped flower bed has an area of 56 square meters and a height of 7 meters. What is its base in meters?", answer: 8 },
        steps: [
          { work: "area = base × height, so base = area ÷ height", why: "Division undoes multiplication, so dividing the area by one factor gives the other." },
          { work: "56 ÷ 7 = 8", why: "A parallelogram is not halved, so there is no doubling step." },
          { work: "the base is 8 meters", why: "The base is a length, so it is in meters." },
        ],
        answer: "8",
        check: "Multiply back: 8 × 7 = 56 square meters, the area we started with.",
      },
      {
        kind: "Comparing two areas",
        plan: "Each person cuts a different shape. The plan: find both areas, using the half for the triangle, then subtract to see who has more.",
        card: {
          type: "multiple-choice",
          prompt: "Mia cuts a parallelogram from felt with a base of 6 inches and a height of 5 inches. Leo cuts a triangle with a base of 12 inches and a height of 6 inches. Whose piece has more area, and by how much?",
          answer: "Leo's piece, by 6 square inches",
          choices: ["Leo's piece, by 6 square inches", "Mia's piece, by 6 square inches", "Leo's piece, by 42 square inches", "Their pieces have the same area."],
        },
        steps: [
          { work: "Mia: 6 × 5 = 30 square inches", why: "A parallelogram's area is base times height, with no halving." },
          { work: "Leo: 12 × 6 ÷ 2 = 72 ÷ 2 = 36 square inches", why: "A triangle's area is half of base times height." },
          { work: "36 − 30 = 6, so Leo's piece is bigger by 6", why: "To find how much more, subtract the smaller area from the bigger one." },
        ],
        answer: "Leo's piece, by 6 square inches",
        check: "30 + 6 = 36, so Leo's piece is 6 square inches larger than Mia's.",
      },
    ],

    "p6-polygon-area": [
      {
        kind: "A rectangle with a piece taken out",
        plan: "The carpet covers the whole floor except the closet. The plan: find the whole rectangle, then take away the closet.",
        card: { type: "numeric", prompt: "A bedroom floor is 12 feet by 10 feet. A closet in one corner, 4 feet by 3 feet, gets no carpet. How many square feet of carpet are needed?", answer: 108 },
        steps: [
          { work: "whole floor: 12 × 10 = 120", why: "Pretend the closet is not there. The whole floor is a plain rectangle." },
          { work: "closet: 4 × 3 = 12", why: "This is the part that gets no carpet." },
          { work: "120 − 12 = 108 square feet", why: "Subtracting the closet leaves only the floor that is carpeted." },
        ],
        answer: "108",
        check: "The carpeted part and the closet should fill the whole floor: 108 + 12 = 120.",
      },
      {
        kind: "An L-shape cut into rectangles",
        plan: "An L is two rectangles that share a corner. The plan: cut it into a bottom bar and an upright bar, and find the upright bar's height carefully.",
        card: { type: "numeric", prompt: "An L-shaped patio is 12 feet across the bottom and 10 feet tall. The bottom bar of the L is 3 feet wide. The upright bar is 4 feet wide. What is its area in square feet?", answer: 64 },
        steps: [
          { work: "bottom bar: 12 × 3 = 36", why: "The bottom bar runs all the way across, 12 feet, and is 3 feet wide." },
          { work: "upright bar: 10 − 3 = 7 feet tall, so 4 × 7 = 28", why: "The upright bar stands on the bottom bar, so it only adds the height that is left over. Using all 10 feet would count the corner twice." },
          { work: "36 + 28 = 64 square feet", why: "Add the two pieces to get the whole L." },
        ],
        answer: "64",
        check: "Put a box around the L: 12 × 10 = 120. The empty corner is 8 by 7 = 56. Then 120 − 56 = 64.",
      },
      {
        kind: "A trapezoid split into a rectangle and triangles",
        plan: "A trapezoid has no formula we know yet. The plan: cut off a rectangle as wide as the short side, then find the triangles that are left.",
        card: { type: "numeric", prompt: "A garden plot is a trapezoid. Its two parallel sides (they never meet) are 12 feet and 8 feet long and 5 feet apart. Split it into a rectangle and triangles. What is its area in square feet?", answer: 50 },
        steps: [
          { work: "rectangle: 8 × 5 = 40", why: "The short parallel side is 8 feet, so a rectangle 8 feet wide fits in, 5 feet tall." },
          { work: "what is left: 12 − 8 = 4 feet wide, 5 feet tall, a triangle piece of 4 × 5 ÷ 2 = 10", why: "The extra 4 feet at the bottom is split between two ends. Together they make triangles that total one triangle with base 4 and height 5." },
          { work: "40 + 10 = 50 square feet", why: "Add the rectangle and the triangles." },
        ],
        answer: "50",
        check: "The average of the two sides is (12 + 8) ÷ 2 = 10, and 10 × 5 = 50, the same area.",
      },
      {
        kind: "A rectangle with a triangle on top",
        plan: "The front wall is a rectangle with a triangle roof on top. The plan: find each area on its own and add them. The triangle gets the half.",
        card: { type: "numeric", prompt: "The front of a shed is a rectangle 8 feet wide and 6 feet tall, with a triangle on top. The triangle has a base of 8 feet and a height of 3 feet. What is the area in square feet?", answer: 60 },
        steps: [
          { work: "rectangle: 8 × 6 = 48", why: "The wall under the roof is a plain rectangle." },
          { work: "triangle: 8 × 3 ÷ 2 = 12", why: "A triangle is half of base times height." },
          { work: "48 + 12 = 60 square feet", why: "The roof triangle sits on top of the wall, so its area is added." },
        ],
        answer: "60",
        check: "The roof triangle should be a small part of the wall: 12 is a quarter of 48, which fits a roof that is 3 feet tall on a 6 foot wall.",
      },
      {
        kind: "A missing length from a total area",
        plan: "The whole area is given, and so is the first rectangle. The plan: take the first rectangle away from the whole, then use what is left to find the second rectangle's length.",
        card: { type: "numeric", prompt: "A patio is made of two rectangles. The first is 8 feet by 5 feet. The second is 6 feet wide. The whole area is 70 square feet. How many feet long is the second rectangle?", answer: 5 },
        steps: [
          { work: "first rectangle: 8 × 5 = 40", why: "We know both sides of the first rectangle, so we can find its area." },
          { work: "second rectangle's area: 70 − 40 = 30", why: "The two areas add up to the whole, so subtracting one gives the other." },
          { work: "length = area ÷ width = 30 ÷ 6 = 5 feet", why: "Area = length × width, so dividing by the width we know leaves the length." },
        ],
        answer: "5",
        check: "The second rectangle is 6 × 5 = 30, and 40 + 30 = 70, the whole area.",
      },
      {
        kind: "Choosing an expression for a cut-out",
        plan: "We need the expression that matches the picture in words: a whole rectangle with a corner taken away. The plan: write the whole area, then subtract the corner's area.",
        card: {
          type: "multiple-choice",
          prompt: "A floor plan is a rectangle 10 feet by 8 feet with a corner 4 feet by 3 feet removed. Which expression gives its area in square feet?",
          answer: "10 × 8 − 4 × 3",
          choices: ["10 × 8 + 4 × 3", "(10 − 4) × (8 − 3)", "10 × 8 − 4 − 3", "10 × 8 − 4 × 3"],
        },
        steps: [
          { work: "whole rectangle: 10 × 8", why: "Start with the big rectangle as if nothing was removed." },
          { work: "removed corner: 4 × 3", why: "The corner is a rectangle too, so its area is its length times its width, not its sides added." },
          { work: "10 × 8 − 4 × 3 = 80 − 12 = 68", why: "In an expression, × is done before −, so each area is found first and then the corner is taken away." },
        ],
        answer: "10 × 8 − 4 × 3",
        check: "Evaluate the choice: 80 − 12 = 68. Adding the corner would give 92, which is more than the whole rectangle.",
      },
      {
        kind: "Choosing an expression for a triangle on top",
        plan: "The area is a rectangle plus a triangle. The plan: write each area, with the half on the triangle only, and add.",
        card: {
          type: "multiple-choice",
          prompt: "The front of a barn is a rectangle 10 feet wide and 6 feet tall, with a triangle on top. The triangle has a base of 10 feet and a height of 4 feet. Which expression gives the area in square feet?",
          answer: "10 × 6 + 10 × 4 ÷ 2",
          choices: ["10 × 6 + 10 × 4", "(10 × 6 + 10 × 4) ÷ 2", "10 × 6 − 10 × 4 ÷ 2", "10 × 6 + 10 × 4 ÷ 2"],
        },
        steps: [
          { work: "rectangle: 10 × 6", why: "The wall under the roof is a rectangle, so base times height with no half." },
          { work: "triangle: 10 × 4 ÷ 2", why: "The triangle is half of base times height, and only the triangle is halved." },
          { work: "10 × 6 + 10 × 4 ÷ 2 = 60 + 20 = 80", why: "× and ÷ come before +, so each area is worked out first and then they are added." },
        ],
        answer: "10 × 6 + 10 × 4 ÷ 2",
        check: "Evaluate it: 60 + 20 = 80. Without the half the triangle would add 40, which is too much.",
      },
    ],

    "p6-surface-area": [
      {
        kind: "Surface area of a box",
        plan: "The paper must cover all 6 faces. The plan: find one face of each matching pair, add the three areas, then double.",
        card: { type: "numeric", prompt: "A gift box is 10 inches long, 6 inches wide and 4 inches tall. How many square inches of wrapping paper cover all of it, with no overlap?", answer: 248 },
        steps: [
          { work: "top and bottom: 10 × 6 = 60 each", why: "The top and the bottom are the same rectangle, length by width." },
          { work: "front and back: 10 × 4 = 40 each; left and right: 6 × 4 = 24 each", why: "The other four faces come in two matching pairs." },
          { work: "2 × (60 + 40 + 24) = 2 × 124 = 248 square inches", why: "Add one of each pair, then double because every face has a twin." },
        ],
        answer: "248",
        check: "Count the faces: 2 × 60 + 2 × 40 + 2 × 24 = 120 + 80 + 48 = 248, with 6 faces in all.",
      },
      {
        kind: "Surface area of a cube",
        plan: "All 6 faces of a cube are the same square. The plan: find one face and multiply by 6.",
        card: { type: "numeric", prompt: "A cube-shaped footstool has edges that are 3 feet long. How many square feet of fabric cover all 6 of its faces?", answer: 54 },
        steps: [
          { work: "one face: 3 × 3 = 9", why: "Every face of a cube is a square as long as its edge." },
          { work: "6 faces: 6 × 9 = 54", why: "A cube has 6 faces, and they are all the same size." },
          { work: "54 square feet", why: "Fabric covers a surface, so the unit is square feet." },
        ],
        answer: "54",
        check: "Six faces of 9 square feet each: 9 + 9 + 9 + 9 + 9 + 9 = 54.",
      },
      {
        kind: "Reading faces off a net",
        plan: "A net lays all the faces flat. The plan: for each kind of face, multiply its area by how many there are, then add the rows.",
        card: {
          type: "numeric",
          prompt: "A net (a flat pattern) folds into a box. [[Face: end, side | Size (cm): 3 by 3, 3 by 8 | Number of faces: 2, 4]] What is its surface area (all faces added) in square centimeters?",
          answer: 114,
        },
        steps: [
          { work: "end faces: 3 × 3 = 9 each, and there are 2, so 2 × 9 = 18", why: "Find the area of one face of this kind, then count how many faces have it." },
          { work: "side faces: 3 × 8 = 24 each, and there are 4, so 4 × 24 = 96", why: "The long faces are bigger, so they need their own row." },
          { work: "18 + 96 = 114 square centimeters", why: "Surface area is all the faces added together." },
        ],
        answer: "114",
        check: "The net has 2 + 4 = 6 faces, which is what a box has, and 18 + 96 = 114.",
      },
      {
        kind: "A pyramid with a base",
        plan: "A square pyramid has a square base and 4 triangle faces. The plan: find the base, find one triangle, multiply it by 4, and add.",
        card: {
          type: "numeric",
          prompt: "A gift box is a square pyramid. Its square base is 6 feet on each side. Each of its 4 triangle faces has a base of 6 feet and a height of 5 feet. How many square feet of paper cover all of it?",
          answer: 96,
        },
        steps: [
          { work: "square base: 6 × 6 = 36", why: "The bottom is a face too, so it counts toward the paper." },
          { work: "one triangle: 6 × 5 ÷ 2 = 15, so 4 triangles: 4 × 15 = 60", why: "A triangle is half of base times height, and all 4 triangle faces are the same." },
          { work: "36 + 60 = 96 square feet", why: "Add the base and the four triangles." },
        ],
        answer: "96",
        check: "That is 5 faces in all: 1 square and 4 triangles, and 36 + 15 + 15 + 15 + 15 = 96.",
      },
      {
        kind: "A pyramid with no bottom",
        plan: "The roof has only the 4 triangle faces, since there is no bottom. The plan: find one triangle and multiply by 4.",
        card: {
          type: "numeric",
          prompt: "The roof of a gazebo is a square pyramid with no bottom. Each of its 4 triangle faces has a base of 8 feet and a height of 6 feet. How many square feet of shingles cover the roof?",
          answer: 96,
        },
        steps: [
          { work: "one triangle: 8 × 6 ÷ 2 = 24", why: "A triangle is half of base times height." },
          { work: "4 triangles: 4 × 24 = 96", why: "The 4 faces of the roof are all the same size." },
          { work: "96 square feet", why: "The roof has no bottom, so there is no square base to add." },
        ],
        answer: "96",
        check: "Four faces of 24 square feet each: 24 + 24 + 24 + 24 = 96.",
      },
      {
        kind: "Square units or cubic units",
        plan: "Covering the outside and filling the inside are different measurements. The plan: decide which one the question wants, then find it with the right unit.",
        card: {
          type: "multiple-choice",
          prompt: "A box is 6 inches by 4 inches by 3 inches. Which measurement tells how much paint covers the whole outside of the box?",
          answer: "108 square inches",
          choices: ["108 square inches", "72 cubic inches", "108 cubic inches", "72 square inches"],
        },
        steps: [
          { work: "paint on the outside is surface area", why: "Paint covers a surface. It does not fill the space inside, so this is area, not volume." },
          { work: "2 × (6 × 4 + 6 × 3 + 4 × 3) = 2 × (24 + 18 + 12) = 108", why: "Add the three pairs of faces and double." },
          { work: "faces are flat, so the unit is square inches", why: "Cubic units count little cubes that fill space. A flat surface is counted in squares." },
        ],
        answer: "108 square inches",
        check: "The volume is 6 × 4 × 3 = 72 cubic inches. That number goes with filling the box, not painting it.",
      },
      {
        kind: "A cube's edge from its surface area",
        plan: "We know the total area of the 6 faces. The plan: divide by 6 to get one face, then find the side of that square.",
        card: { type: "numeric", prompt: "A cube-shaped box needs 96 square inches of paper to cover all its faces. How long is each edge, in inches?", answer: 4 },
        steps: [
          { work: "96 ÷ 6 = 16", why: "A cube has 6 matching faces, so one face is a sixth of the total." },
          { work: "a square with area 16 has side 4, because 4 × 4 = 16", why: "The area of a square is edge × edge, so the edge is the number that multiplies by itself to give 16." },
          { work: "each edge is 4 inches", why: "An edge is a length, so the unit is inches." },
        ],
        answer: "4",
        check: "Put it back: 6 × (4 × 4) = 6 × 16 = 96 square inches, the area we started with.",
      },
      {
        kind: "Surface area of a tent",
        plan: "A tent is a prism with triangle ends. The plan: count all 5 faces, which are the floor, the 2 triangle ends and the 2 sloped sides, and add them.",
        card: {
          type: "numeric",
          prompt: "A tent is a triangular prism. Its floor is 6 feet by 9 feet. Its 2 triangle ends are 6 feet wide and 4 feet tall. Its 2 sloped sides are 5 feet by 9 feet. How many square feet of fabric cover all 5 faces?",
          answer: 168,
        },
        steps: [
          { work: "floor: 6 × 9 = 54", why: "The floor is a rectangle, and the question says to cover all 5 faces." },
          { work: "2 triangle ends: 2 × (6 × 4 ÷ 2) = 2 × 12 = 24", why: "Each triangle is half of base times height, and there is one at each end." },
          { work: "2 sloped sides: 2 × (5 × 9) = 90, and 54 + 24 + 90 = 168 square feet", why: "The sloped sides are rectangles. Add all five faces." },
        ],
        answer: "168",
        check: "Another way: the floor and slopes together are (6 + 5 + 5) × 9 = 144, and the two ends add 24. 144 + 24 = 168.",
      },
    ],
  },

  ideas: {
    "p6-parallelogram-triangle-area": {
      idea: "Area counts how many unit squares cover a shape. A parallelogram can be cut and slid into a rectangle, so its area is base × height. The height is the straight-across distance at a square corner to the base, not the slanted side. A triangle is half of a parallelogram, so its area is base × height ÷ 2.",
      everyday: "A slanted quilt piece and a plain rectangular one with the same base and height need the same amount of cloth. A pennant flag needs half as much as the parallelogram around it.",
      picture: {
        kind: "figure",
        width: 100,
        height: 60,
        polygons: [
          { points: [[10, 5], [50, 5], [60, 35], [20, 35]], sides: ["8 m", null, null, null] },
          { points: [[65, 5], [95, 5], [80, 35]], sides: ["6 m", null, null] },
        ],
        segments: [
          { from: [20, 35], to: [20, 5], dashed: true, label: "6 m" },
          { from: [80, 35], to: [80, 5], dashed: true, label: "6 m" },
        ],
        angles: [
          { at: [20, 5], from: [50, 5], to: [20, 35], right: true },
          { at: [80, 5], from: [95, 5], to: [80, 35], right: true },
        ],
        notes: [
          { at: [10, 50], text: "parallelogram: A = bh" },
          { at: [60, 50], text: "triangle: A = bh ÷ 2" },
        ],
      },
      caption: "Both shapes have a 6 m height, drawn as a dashed line at a square corner to the base. The parallelogram is 8 × 6 = 48 square meters. The triangle takes half of its base times height.",
      why: [
        "Cutting a triangle off one slanted end and sliding it to the other end turns a parallelogram into a rectangle with the same base and height.",
        "Two copies of a triangle fit together into a parallelogram, so one triangle is half of base × height.",
      ],
    },
    "p6-polygon-area": {
      idea: "You do not need a new formula for every shape. Cut a polygon into rectangles and triangles you know, find each area and add. Or put a rectangle around the shape and take away the parts that are empty. Either way the answer is the same.",
      everyday: "To buy flooring for an L-shaped room, you split the room into two rectangles, find each one's area and add them.",
      picture: {
        kind: "figure",
        width: 100,
        height: 60,
        polygons: [{ points: [[10, 5], [60, 5], [60, 20], [30, 20], [30, 55], [10, 55]], sides: ["10 m", "3 m", "6 m", "7 m", "4 m", "10 m"] }],
        segments: [{ from: [30, 20], to: [10, 20], dashed: true }],
        notes: [
          { at: [65, 40], text: "10 × 3 = 30" },
          { at: [65, 30], text: "4 × 7 = 28" },
        ],
      },
      caption: "The dashed cut splits the L into a 10 by 3 rectangle and a 4 by 7 rectangle. The upright part is 7 tall, because 10 − 3 = 7. The area is 30 + 28 = 58 square meters.",
      why: [
        "Area adds: if you cut a shape into pieces that do not overlap, the pieces' areas add to the whole.",
        "A rectangle around the shape, minus the empty corner, gives the same area as adding the pieces.",
      ],
    },
    "p6-surface-area": {
      idea: "Surface area is the area of all the faces of a solid added together. A net lays the faces flat, so you can see each one and count it. Add one face of each size times how many there are. It is measured in square units because it covers a surface. Volume is a different measurement: it fills the inside, in cubic units.",
      everyday: "To wrap a gift, you need enough paper to cover every face of the box. That is surface area. How many cubes of candy fit inside is volume.",
      picture: {
        kind: "table",
        headers: ["Face", "Size (cm)", "How many", "Area of them"],
        rows: [
          ["top and bottom", "5 by 3", "2", "30"],
          ["front and back", "5 by 2", "2", "20"],
          ["left and right", "3 by 2", "2", "12"],
          ["all faces", "", "6", "62"],
        ],
        note: "A 5 by 3 by 2 box has a surface area of 62 square centimeters.",
      },
      caption: "Each pair of matching faces has its own row. Adding the Area column gives 30 + 20 + 12 = 62 square centimeters for all 6 faces.",
      why: [
        "A box has 6 faces in 3 matching pairs, so the surface area is 2 × (lw + lh + wh).",
        "Covering a flat face counts squares, and filling a space counts cubes, so surface area is in square units and volume is in cubic units.",
      ],
    },
  },

  rules: {
    "p6-parallelogram-triangle-area": [
      { rule: "Parallelogram: A = base × height. Triangle: A = base × height ÷ 2. The height meets the base at a square corner.", example: "base 6, height 4: parallelogram 24, triangle 12" },
      { rule: "The height is not the slanted side. Use the straight-across distance and leave the slanted side out.", example: "base 10, slant 6, height 5: area 10 × 5 = 50" },
      { rule: "Missing side: undo the formula. Divide by the side you know. For a triangle, double the area first.", example: "triangle area 30, base 10: 60 ÷ 10 = 6" },
    ],
    "p6-polygon-area": [
      { rule: "Cut the shape into rectangles and triangles, find each area, then add the pieces.", example: "8 × 6 = 48, plus 8 × 3 ÷ 2 = 12, makes 60" },
      { rule: "Or put a rectangle around the shape and subtract the empty parts.", example: "12 × 10 − 4 × 3 = 120 − 12 = 108" },
      { rule: "A triangle piece is only half of base × height. Take the half before you add it on.", example: "base 8, height 3: 8 × 3 ÷ 2 = 12" },
    ],
    "p6-surface-area": [
      { rule: "Surface area is all the faces added. A box has 3 matching pairs. A cube is 6 faces of edge × edge.", example: "3 by 4 by 5 box: 2 × (12 + 15 + 20) = 94" },
      { rule: "On a net, multiply each face size by how many faces have it, then add the rows.", example: "2 faces of 9 and 4 faces of 24: 18 + 96 = 114" },
      { rule: "Covering is square units. Filling is cubic units. The same box has both measurements.", example: "paint the box: square inches. Fill it with sand: cubic inches." },
      { rule: "A pyramid is its base plus its triangle faces. Each triangle is base × height ÷ 2.", example: "square base 6, four triangles 6 and 5: 36 + 60 = 96" },
    ],
  },

  standards: {
    "p6-parallelogram-triangle-area": ["6.G.A.1"],
    "p6-polygon-area": ["6.G.A.1"],
    "p6-surface-area": ["6.G.A.4", "6.EE.A.2.c"],
  },

  standardDefs: [
    ["6.G.A.1", "Find the area of triangles, quadrilaterals and other polygons by cutting them into rectangles and triangles, or by putting them inside a rectangle."],
    ["6.G.A.4", "Show 3D shapes with nets made of rectangles and triangles, and use the nets to find the surface area."],
    ["6.EE.A.2.c", "Evaluate expressions at given values of their variables, including formulas such as V = s³ and A = 6s²."],
  ],

  calculator: { offered: ["p6-surface-area"], withheld: ["p6-parallelogram-triangle-area"] },
};

export const VIDEOS: CourseVideos = {};
