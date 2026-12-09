import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/grade-6/p6-area.extras";

/** IM Grade 6 Unit 1, Area and Surface Area. */
export const unit: Unit = {
  id: "p6-area",
  number: 1,
  title: "Area and Surface Area",
  description: "Find the area of parallelograms, triangles and shapes built from them, then cover a box with a net to find its surface area.",
  icon: "",
  skills: [
    {
      id: "p6-parallelogram-triangle-area",
      title: "Area of Parallelograms and Triangles",
      description: "Use A = bh for a parallelogram and A = bh ÷ 2 for a triangle, pick the base and the height that go together, and find a missing base or height from the area.",
      learningGoal: "Find the area of a parallelogram or a triangle from its base and height, and work backward to a missing base or height.",
      keyIdea: "The height is the straight-across distance from the base to the opposite side or corner, at a square corner to the base. A parallelogram has area base × height. A triangle is half of a parallelogram, so its area is base × height ÷ 2.",
      video: videoFor(VIDEOS, "p6-parallelogram-triangle-area"),
      problems: [
        {
          id: "p6-area-p1",
          type: "numeric",
          prompt: "A flower bed is shaped like a parallelogram with a base of 9 meters and a height of 4 meters. What is its area in square meters?",
          hint: "Multiply the base by the height. The height is the straight-across distance from the base to the opposite side.",
          answer: 36,
          traps: [
            { value: 18, why: "Halving is for triangles. A parallelogram has the same area as a rectangle with its base and height: no halving.", step: 1 },
            { value: 13, why: "Area comes from multiplying, not adding. Multiply the base by the height.", step: 0 },
          ],
          explanation: "area of a parallelogram = base × height → 9 × 4 = 36 → 36 square meters",
        },
        {
          id: "p6-area-p2",
          type: "numeric",
          prompt: "A pennant flag is a triangle with a base of 12 inches and a height of 10 inches. What is its area in square inches?",
          hint: "A triangle is half of a parallelogram with the same base and height. Multiply base times height, then take half.",
          answer: 60,
          traps: [
            { value: 120, why: "That is the area of a parallelogram with the same base and height. A triangle is half of it.", step: 1 },
            { value: 22, why: "Area comes from multiplying, not adding.", step: 0 },
          ],
          explanation: "area of a triangle = base × height ÷ 2 → 12 × 10 = 120 → 120 ÷ 2 = 60 → 60 square inches",
        },
        {
          id: "p6-area-p3",
          type: "numeric",
          prompt: "A triangular road sign has an area of 600 square centimeters and a base of 40 centimeters. What is its height in centimeters?",
          hint: "Area = base × height ÷ 2, so base × height is double the area. Divide that by the base you know.",
          answer: 30,
          traps: [
            { value: 15, why: "A triangle's area is half of base times height. Double the area first, then divide.", step: 0 },
            { value: 24000, why: "To undo multiplying, divide. Double the area first, then divide by the side you know.", step: 1 },
          ],
          explanation: "a triangle's area is base × height ÷ 2, so base × height = 600 × 2 = 1200 → 1200 ÷ 40 = 30 → the height is 30 centimeters",
        },
      ],
    },
    {
      id: "p6-polygon-area",
      title: "Area of Polygons",
      description: "Find the area of a shape by cutting it into rectangles and triangles, or by surrounding it with a rectangle and taking away what is not part of it.",
      learningGoal: "Find the area of an L-shape, a trapezoid or a floor plan by splitting it into rectangles and triangles, or by taking a piece out of a rectangle.",
      keyIdea: "A shape you have no formula for can be cut into pieces you do know: rectangles and triangles. Find each piece, then add. Or put a rectangle around it and take away the empty parts.",
      video: videoFor(VIDEOS, "p6-polygon-area"),
      problems: [
        {
          id: "p6-area-p4",
          type: "numeric",
          prompt: "A bedroom floor is 14 feet by 11 feet. A closet in one corner, 4 feet by 5 feet, gets no carpet. How many square feet of carpet are needed?",
          hint: "Find the area of the whole rectangle, then take away the area of the part that is not counted.",
          answer: 134,
          traps: [
            { value: 154, why: "That is the whole rectangle. Take away the part that does not count.", step: 1 },
            { value: 174, why: "The small rectangle is taken out, not added on. Subtract its area.", step: 1 },
            { value: 90, why: "Do not subtract the small sides from the big sides. Subtract the small rectangle's area from the big one's.", step: 1 },
          ],
          explanation: "whole rectangle: 14 × 11 = 154 → the part left out: 4 × 5 = 20 → 154 − 20 = 134 → 134 square feet",
        },
        {
          id: "p6-area-p5",
          type: "numeric",
          prompt: "The front of a shed is a rectangle 8 feet wide and 7 feet tall, with a triangle on top. The triangle has a base of 8 feet and a height of 3 feet. What is the area in square feet?",
          hint: "Find the rectangle and the triangle separately, then add them.",
          answer: 68,
          traps: [
            { value: 80, why: "The triangle is half of base × height. Take half before you add.", step: 1 },
            { value: 56, why: "That is only the rectangle. Add the triangle on top.", step: 2 },
            { value: 12, why: "That is only the triangle. Add the rectangle below it.", step: 2 },
          ],
          explanation: "rectangle: 8 × 7 = 56 → triangle: 8 × 3 ÷ 2 = 12 → 56 + 12 = 68 → 68 square feet",
        },
        {
          id: "p6-area-p6",
          type: "multiple-choice",
          prompt: "A floor plan is a rectangle 12 feet by 9 feet with a corner 4 feet by 3 feet removed. Which expression gives its area in square feet?",
          hint: "Area of the whole rectangle minus the area of the corner that was removed. Each area is a length times a width.",
          answer: "12 × 9 − 4 × 3",
          choices: ["12 × 9 + 4 × 3", "(12 − 4) × (9 − 3)", "12 × 9 − 4 − 3", "12 × 9 − 4 × 3"],
          traps: [
            { value: "12 × 9 + 4 × 3", why: "The corner is removed, so its area is subtracted, not added.", step: 1 },
            { value: "(12 − 4) × (9 − 3)", why: "That shrinks both sides of the rectangle. The shape is the big rectangle with one corner missing.", step: 1 },
            { value: "12 × 9 − 4 − 3", why: "Subtract the corner's area, which is its length times its width, not each side by itself.", step: 1 },
          ],
          explanation: "whole rectangle: 12 × 9 → removed corner: 4 × 3 → area = 12 × 9 − 4 × 3 = 108 − 12 = 96",
        },
      ],
    },
    {
      id: "p6-surface-area",
      title: "Nets and Surface Area",
      description: "Add up the faces of a box, a cube or a pyramid, read the faces off a net, and tell square units (covering) from cubic units (filling).",
      learningGoal: "Find the surface area of a rectangular prism, a cube or a pyramid from its dimensions or its net, and choose square or cubic units.",
      keyIdea: "Surface area is the area of all the faces added together. A net lays the faces flat so you can see each one. It is measured in square units because it covers a surface. Volume fills the inside and uses cubic units.",
      video: videoFor(VIDEOS, "p6-surface-area"),
      problems: [
        {
          id: "p6-area-p7",
          type: "numeric",
          prompt: "A gift box is 8 inches long, 5 inches wide and 3 inches tall. How many square inches of wrapping paper cover all of it, with no overlap?",
          hint: "A box has 6 faces in 3 matching pairs: top and bottom, front and back, left and right. Find one of each, add, then double.",
          answer: 158,
          traps: [
            { value: 120, why: "That is the volume, how much fits inside. Covering the outside needs the area of the faces.", step: 0 },
            { value: 79, why: "That counts only 3 faces. A box has 3 pairs of matching faces, so double it.", step: 2 },
            { value: 80, why: "That is only the top and bottom. Add the other four faces.", step: 2 },
          ],
          explanation: "top and bottom: 8 × 5 = 40 each → front and back: 8 × 3 = 24 each → left and right: 5 × 3 = 15 each → 2 × (40 + 24 + 15) = 158 → 158 square inches",
        },
        {
          id: "p6-area-p8",
          type: "numeric",
          prompt: "A cube-shaped toy block has edges that are 5 centimeters long. How many square centimeters of paint cover all 6 of its faces?",
          hint: "All 6 faces of a cube are the same square. Find the area of one face, then multiply by 6.",
          answer: 150,
          traps: [
            { value: 125, why: "That is the volume. Surface area is the area of the faces.", step: 0 },
            { value: 100, why: "A cube has 6 faces, not 4. Count the top and the bottom too.", step: 1 },
            { value: 30, why: "That adds the edges. Each face is a square, so its area is edge × edge.", step: 0 },
            { value: 25, why: "That is one face. A cube has 6.", step: 1 },
          ],
          explanation: "one face is a square: 5 × 5 = 25 → a cube has 6 faces: 6 × 25 = 150 → 150 square centimeters",
        },
        {
          id: "p6-area-p9",
          type: "multiple-choice",
          prompt: "A box is 7 inches by 5 inches by 4 inches. Which measurement tells how much the box holds when it is full?",
          hint: "How much fits inside is volume: length × width × height, in cubic units.",
          answer: "140 cubic inches",
          choices: ["166 square inches", "140 square inches", "166 cubic inches", "140 cubic inches"],
          traps: [
            { value: "166 square inches", why: "That is the surface area, the outside. How much a box holds is the volume.", step: 0 },
            { value: "140 square inches", why: "How much fits inside is measured in cubic units, not square units.", step: 2 },
            { value: "166 cubic inches", why: "That number adds up faces, which are flat. The space inside is length × width × height.", step: 0 },
          ],
          explanation: "holding something is volume → 7 × 5 × 4 = 140 → the space inside is counted in cubes, so the unit is cubic: 140 cubic inches",
        },
      ],
    },
  ],
};
