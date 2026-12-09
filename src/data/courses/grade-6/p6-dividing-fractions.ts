import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/grade-6/p6-dividing-fractions.extras";

/** IM Grade 6 Unit 4, Dividing Fractions. Every number here belongs to a situation with units. */
export const unit: Unit = {
  id: "p6-dividing-fractions",
  number: 4,
  title: "Dividing Fractions",
  description: "Make sense of what division means, divide fractions and mixed numbers, and use division to find missing sides and counts in rectangles and boxes with fraction edges.",
  icon: "",
  skills: [
    {
      id: "p6-division-meanings",
      title: "What Division Means",
      description: "Tell the two kinds of division apart, how many groups and how much in each group, pick the division that matches a story, and use multiplication to check a division.",
      learningGoal: "Match a story to the division that fits it, work out how many groups fit and how much each share gets, and check a division with multiplication.",
      keyIdea: "Division answers two questions. How many groups of this size fit in the total? Or: if the total is shared equally, how much is in each share? The total always comes first, and every division can be checked with multiplication: answer × divisor = total.",
      video: videoFor(VIDEOS, "p6-division-meanings"),
      problems: [
        {
          id: "p6-df-s1",
          type: "numeric",
          prompt: "Maya has 3 cups of flour. Each batch of muffins uses 1/2 cup. How many batches can Maya make?",
          hint: "Ask how many groups of 1/2 fit in 1 whole cup. Then think about 3 whole cups.",
          answer: 6,
          traps: [
            { value: 1.5, why: "That divides by 2. But each whole cup holds 2 groups, so there are more groups than cups, not fewer.", step: 1 },
            { value: 2, why: "That is the groups in just 1 cup. There are 3 cups.", step: 1 },
          ],
          explanation: "1 cup has 2 groups of 1/2 cup → 3 cups have 3 × 2 groups → 3 × 2 = 6, so 6 batches",
        },
        {
          id: "p6-df-s2",
          type: "numeric",
          prompt: "Jordan has 3 pounds of cheese to put equally on 4 sandwiches. How many pounds of cheese go on each sandwich? Write it as a fraction.",
          hint: "Equal sharing is division. The amount being shared goes first: 3 ÷ 4. A division can be written as a fraction.",
          answer: 0.75,
          traps: [
            { value: 4 / 3, why: "That puts the number of shares on top. The amount being shared goes on top of the fraction.", step: 1 },
            { value: 12, why: "Sharing makes each share smaller, so multiplying cannot be right.", step: 1 },
          ],
          explanation: "sharing 3 pounds equally among 4 means 3 ÷ 4 → a division can be written as a fraction: 3 ÷ 4 = 3/4 → 3/4, so each gets 3/4 pound",
        },
        {
          id: "p6-df-s3",
          type: "multiple-choice",
          prompt: "A jug has 4 liters of juice. Each glass holds 1/2 liter. How many glasses can Kai fill from the jug? Which expression matches the story?",
          hint: "The question asks how many groups fit. Which number is the total, and which is the size of one group?",
          answer: "4 ÷ 1/2",
          choices: ["4 ÷ 1/2", "1/2 ÷ 4", "4 × 1/2", "4 − 1/2"],
          traps: [
            { value: "1/2 ÷ 4", why: "That has the numbers in the wrong order. The total you are splitting into groups goes first.", step: 1 },
            { value: "4 × 1/2", why: "Multiplying finds a total from equal groups. Here the total is known and you want the number of groups.", step: 1 },
            { value: "4 − 1/2", why: "Subtracting takes one group away once. The story asks how many groups fit in the total.", step: 1 },
          ],
          explanation: "4 is the total and 1/2 is the size of each group → how many groups fit means total ÷ size of one group → 4 ÷ 1/2",
        },
      ],
    },
    {
      id: "p6-dividing-fractions",
      title: "Dividing Fractions",
      description: "Divide a whole number, a fraction or a mixed number by a fraction by multiplying by its reciprocal, and write the answer as a fraction in lowest terms or a mixed number.",
      learningGoal: "Divide fractions and mixed numbers by multiplying by the reciprocal of the number you divide by, and write the result in lowest terms.",
      keyIdea: "To divide by a fraction, flip it and multiply. Only the number after the ÷ sign gets flipped. A mixed number is written as one fraction first, and the answer is simplified at the end.",
      video: videoFor(VIDEOS, "p6-dividing-fractions"),
      problems: [
        {
          id: "p6-df-s4",
          type: "numeric",
          prompt: "A ribbon is 3 feet long. Leo cuts it into pieces that are each 3/4 foot long. How many pieces does Leo get?",
          hint: "Dividing by 3/4 is the same as multiplying by its flip, 4/3. Then simplify.",
          answer: 4,
          traps: [
            { value: 2.25, why: "That multiplies the two numbers. Dividing by a fraction means multiplying by its flip.", step: 1 },
            { value: 0.25, why: "That flips the total, not the group size. Flip the number you divide by.", step: 1 },
          ],
          explanation: "how many 3/4 fit in 3: 3 ÷ 3/4 → 3 ÷ 3/4 = 3 × 4/3 = 12/3 → 12/3 = 4, so 4 pieces",
        },
        {
          id: "p6-df-s5",
          type: "numeric",
          prompt: "Work out 2/3 ÷ 4/5. Write it as a fraction or a mixed number.",
          hint: "Flip 4/5, the number after the ÷ sign, and multiply.",
          answer: 5 / 6,
          traps: [
            { value: 8 / 15, why: "That multiplies the two numbers. Dividing means multiplying by the flip of the second number.", step: 1 },
            { value: 6 / 5, why: "That flips the first number. Flip the number you divide by, the one after the ÷ sign.", step: 1 },
          ],
          explanation: "dividing by 4/5 is multiplying by its reciprocal 5/4 → 2/3 × 5/4 = 10/12 → 10/12 = 5/6",
        },
        {
          id: "p6-df-s6",
          type: "multiple-choice",
          prompt: "Sam needs to work out 3/4 ÷ 2/5. Which multiplication gives the same answer?",
          hint: "Dividing by a number is the same as multiplying by its reciprocal (its flip). Which number do you divide by?",
          answer: "3/4 × 5/2",
          choices: ["3/4 × 5/2", "3/4 × 2/5", "4/3 × 2/5", "4/3 × 5/2"],
          traps: [
            { value: "3/4 × 2/5", why: "That multiplies without flipping anything. Dividing by a number means multiplying by its flip.", step: 1 },
            { value: "4/3 × 2/5", why: "That flips the wrong number. The number after the ÷ sign is the one that gets flipped.", step: 1 },
            { value: "4/3 × 5/2", why: "That flips both numbers. Only the one you divide by gets flipped.", step: 1 },
          ],
          explanation: "3/4 ÷ 2/5: the number after the ÷ sign is 2/5 → its flip is 5/2 → 3/4 ÷ 2/5 = 3/4 × 5/2",
        },
      ],
    },
    {
      id: "p6-fraction-measurement",
      title: "Fractional Lengths, Areas and Volumes",
      description: "Use division to find a missing side of a rectangle or box with fraction measurements, count how many pieces or scoops fit, and find volumes with fraction edges.",
      learningGoal: "Find missing sides and counts with division, and find the volume of a box with fraction edges by multiplying the three edges.",
      keyIdea: "Area = length × width, and volume = length × width × height, even when the sides are fractions. To find a missing side, divide the area or volume by the sides you know. To count how many small pieces fit in a length, divide the length by the size of one piece.",
      video: videoFor(VIDEOS, "p6-fraction-measurement"),
      problems: [
        {
          id: "p6-df-s7",
          type: "numeric",
          prompt: "A rectangular poster has an area of 1 1/2 square feet and is 3/4 foot long. How many feet wide is it?",
          hint: "Area is length times width, so the missing side is the area divided by the side you know.",
          answer: 2,
          traps: [
            { value: 1.125, why: "That multiplies the area by the length. Area = length × width, so the missing width is the area divided by the length.", step: 1 },
            { value: 0.5, why: "That divides the length by the area, the wrong way round. The area is the total, so it goes first.", step: 1 },
          ],
          explanation: "area = length × width, so width = area ÷ length → 3/2 ÷ 3/4 (mixed numbers written as fractions) = 3/2 × 4/3 = 12/6 → 12/6 = 2, so 2 feet",
        },
        {
          id: "p6-df-s8",
          type: "numeric",
          prompt: "A planter box is a rectangular prism. It is 2 feet long, 1/2 foot wide and 1 1/2 feet tall. What is its volume in cubic feet? Write it as a fraction or a mixed number.",
          hint: "Volume = length × width × height. Multiply the three numbers: multiply the tops, and multiply the bottoms.",
          answer: 1.5,
          traps: [
            { value: 4, why: "That adds the three sides. Volume multiplies them.", step: 1 },
            { value: 1, why: "That is only the area of the base. Multiply by the height too.", step: 1 },
          ],
          explanation: "volume = length × width × height → 2 × 1/2 × 3/2 = 6/4 → 6/4 = 1 1/2, so 1 1/2 cubic feet",
        },
        {
          id: "p6-df-s9",
          type: "numeric",
          prompt: "A gift box measures 1 inch by 1 1/2 inches by 2 inches. Ava fills it with small cubes whose edges are each 1/2 inch long. How many cubes fit with no gaps?",
          hint: "Find how many cubes fit along each edge: divide each side by 1/2. Then multiply the three counts.",
          answer: 24,
          traps: [
            { value: 3, why: "That is the volume of the box in cubic inches. Count the small cubes: each one takes up only 1/8 of a cubic inch.", step: 1 },
            { value: 9, why: "That adds the three counts. The cubes fill layers, so multiply.", step: 2 },
          ],
          explanation: "along the edges the cubes fit 1 ÷ 1/2 = 2, 3/2 ÷ 1/2 = 3, 2 ÷ 1/2 = 4 → the box holds 2 × 3 × 4 cubes → 2 × 3 × 4 = 24, so 24 cubes",
        },
      ],
    },
  ],
};
