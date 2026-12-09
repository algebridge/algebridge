import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/grade-6/p6-expressions.extras";

/** IM Grade 6 Unit 6, Expressions and Equations. Every story here is made up for practice. */
export const unit: Unit = {
  id: "p6-expressions",
  number: 6,
  title: "Expressions and Equations",
  description: "Write and solve one-step equations, rewrite expressions in equivalent forms, and use exponents and the order of operations to evaluate and write expressions.",
  icon: "",
  skills: [
    {
      id: "p6-one-step-equations",
      title: "One-Step Equations",
      description: "Write and solve equations like x + 8 = 20 and 4x = 36 from stories and tape diagrams, with whole numbers, decimals and fractions.",
      learningGoal: "Write an equation for a story, then undo the operation to find the unknown.",
      keyIdea: "An equation says two amounts are equal. To find x, undo what was done to it: subtract to undo adding, divide to undo multiplying, and do the same to both sides. Then put your answer back in to check.",
      video: videoFor(VIDEOS, "p6-one-step-equations"),
      problems: [
        {
          id: "p6-expressions-p1",
          type: "numeric",
          prompt: "Leo has some pencils. His teacher gives him another 9 pencils, and now he has 24. Solve x + 9 = 24 to find how many pencils Leo had at first.",
          hint: "The story adds 9 to x. Undo that by subtracting 9 from both sides.",
          answer: 15,
          traps: [
            { value: 33, why: "Adding 9 again makes a number bigger than the total. Undo the addition by subtracting.", step: 1 },
            { value: 9, why: "That is the number of pencils the teacher gave. It is not the number Leo had at first.", step: 1 },
            { value: 24, why: "That is the total after the 9 pencils were added. The amount at the start is smaller.", step: 0 },
          ],
          explanation: "x + 9 = 24: adding 9 to x gives 24 → undo adding 9 by subtracting 9 from both sides: x = 24 − 9 → x = 15, which is 15 pencils",
        },
        {
          id: "p6-expressions-p2",
          type: "numeric",
          prompt: "4 friends split the cost of a $36 gift equally. Solve 4x = 36 to find how many dollars each friend pays.",
          hint: "x is multiplied by 4. Undo that by dividing both sides by 4.",
          answer: 9,
          traps: [
            { value: 144, why: "Multiplying 36 by 4 makes a bigger number. To undo a multiplication, divide.", step: 1 },
            { value: 32, why: "4x = 36 is a multiplication. Subtracting 4 does not undo it. Divide instead.", step: 1 },
            { value: 36, why: "That is the cost of the whole gift. x is what one friend pays.", step: 0 },
          ],
          explanation: "4x = 36: 4 times x gives 36 → undo multiplying by 4 by dividing both sides by 4: x = 36 ÷ 4 → x = 9, which is $9",
        },
        {
          id: "p6-expressions-p3",
          type: "multiple-choice",
          prompt: "Ava had some money saved. After earning another $7.50 walking dogs, Ava has $20. Let x be how many dollars Ava had saved at first. Which equation matches the story?",
          hint: "Does the story add an amount to x, or share x into groups? The total goes on the other side of the equal sign.",
          answer: "x + 7.5 = 20",
          choices: ["x + 7.5 = 20", "x − 7.5 = 20", "7.5x = 20", "x + 20 = 7.5"],
          traps: [
            { value: "x − 7.5 = 20", why: "The story adds $7.50. Subtracting would not match, because x would be bigger than the total.", step: 1 },
            { value: "7.5x = 20", why: "Multiplying means equal groups. The story adds one amount to x, it does not repeat x.", step: 1 },
            { value: "x + 20 = 7.5", why: "The total, 20, is what x + 7.5 comes to. It is not added to x.", step: 1 },
          ],
          explanation: "the story adds $7.50 to the amount at first, and the total is 20 → amount at first + amount added = total, so x + 7.5 = 20 → check: 12.5 + 7.5 = 20",
        },
      ],
    },
    {
      id: "p6-equivalent-expressions",
      title: "Equivalent Expressions",
      description: "Use the distributive property to expand and factor, combine like terms, and decide which expressions are equal, with areas of split rectangles.",
      learningGoal: "Rewrite an expression in a different form that has the same value for every x.",
      keyIdea: "Expressions are equivalent when they have the same value for every x. 3(x + 4) is the same as 3x + 12, because 3 multiplies both parts in the brackets. Terms with x can be combined: 5x + 2x = 7x, while 5x + 2 stays as it is.",
      video: videoFor(VIDEOS, "p6-equivalent-expressions"),
      problems: [
        {
          id: "p6-expressions-p4",
          type: "multiple-choice",
          prompt: "A garden bed is 5 feet wide. Its length is split into two parts: x feet for beans and 3 feet for carrots. Which expression gives the area of the whole garden bed in square feet?",
          hint: "Area is height times width. The width is the two parts added together, so put them in brackets.",
          answer: "5(x + 3)",
          choices: ["5(x + 3)", "5x + 3", "x + 8", "15x"],
          traps: [
            { value: "5x + 3", why: "5 is the height of both parts. It multiplies 3 too, not only x.", step: 1 },
            { value: "x + 8", why: "Area uses multiplication: height times width. Adding the sides does not give an area.", step: 0 },
            { value: "15x", why: "5 × 3 is the area of the second part only. The first part needs 5 × x, and then the two areas are added.", step: 1 },
          ],
          explanation: "the garden bed is 5 feet one way, and the other way is x + 3 → area = 5 × (x + 3) → the answer is 5(x + 3)",
        },
        {
          id: "p6-expressions-p5",
          type: "numeric",
          prompt: "A poster is 6 inches tall. Its width is split into two panels, 4 inches and 5 inches wide. What is the total area of the poster in square inches?",
          hint: "Find the area of each part (6 times its width), then add. Or add the widths first and multiply once.",
          answer: 54,
          traps: [
            { value: 24, why: "That is the area of only one part. Add the area of the other part too.", step: 1 },
            { value: 15, why: "Area needs multiplying. Adding the sides does not give an area.", step: 1 },
            { value: 29, why: "Both parts are 6 tall. The second part's area is 6 × 5, not 5.", step: 1 },
          ],
          explanation: "first part: 6 × 4 = 24 → second part: 6 × 5 = 30 → total: 24 + 30 = 54 square inches",
        },
        {
          id: "p6-expressions-p6",
          type: "multiple-choice",
          prompt: "Which expression is equal to 4x + 3 + 2x + 5?",
          hint: "Add the x terms together, and add the plain numbers together.",
          answer: "6x + 8",
          choices: ["6x + 8", "14x", "8x + 6", "6x + 15"],
          traps: [
            { value: "14x", why: "Only the terms with x can be added into one x term. The plain numbers stay plain numbers.", step: 1 },
            { value: "8x + 6", why: "The x terms are 4x and 2x. The plain numbers are 3 and 5.", step: 1 },
            { value: "6x + 15", why: "The plain numbers 3 and 5 are added together, not multiplied.", step: 1 },
          ],
          explanation: "x terms: 4x and 2x, plain numbers: 3 and 5 → 4x + 2x = 6x and 3 + 5 = 8 → 4x + 3 + 2x + 5 = 6x + 8",
        },
      ],
    },
    {
      id: "p6-exponents-expressions",
      title: "Exponents and Evaluating Expressions",
      description: "Use whole-number exponents and the order of operations, evaluate expressions for a value, and write expressions and equations for situations.",
      learningGoal: "Evaluate expressions with exponents, and write an expression or equation for a relationship.",
      keyIdea: "An exponent says how many times to multiply a number by itself: 4³ = 4 × 4 × 4 = 64. Work brackets first, then exponents, then multiply and divide, then add and subtract. To use a rule like 4n + 3, put the number in place of n.",
      video: videoFor(VIDEOS, "p6-exponents-expressions"),
      problems: [
        {
          id: "p6-expressions-p7",
          type: "numeric",
          prompt: "A cube-shaped box has edges that are 3 inches long. Its volume in cubic inches is 3³. What is 3³?",
          hint: "3³ means 3 is multiplied by itself 3 times.",
          answer: 27,
          traps: [
            { value: 9, why: "3³ does not mean 3 × 3 only. The exponent 3 means three 3's are multiplied.", step: 0 },
            { value: 6, why: "An exponent is repeated multiplication, not addition.", step: 0 },
          ],
          explanation: "3³ means 3 × 3 × 3 → multiply step by step: 9, then 27 → 3³ = 27 cubic inches",
        },
        {
          id: "p6-expressions-p8",
          type: "numeric",
          prompt: "A gym charges a $10 joining fee plus $3 for each class. The cost in dollars is given by the expression 3c + 10, where c is the number of classes. What is the cost of 6 classes?",
          hint: "Put 6 in place of c. Multiply first, then add the fee.",
          answer: 28,
          traps: [
            { value: 48, why: "The fee is paid once. Multiply 3 by 6 only, then add 10.", step: 1 },
            { value: 19, why: "3c means 3 times c. It is not added.", step: 1 },
            { value: 18, why: "That leaves out the fee. Add it after multiplying.", step: 2 },
          ],
          explanation: "replace c with 6: 3 × 6 + 10 → multiply first: 3 × 6 = 18 → add the fee: 18 + 10 = 28 dollars",
        },
        {
          id: "p6-expressions-p9",
          type: "multiple-choice",
          prompt: "A taxi charges a $4 starting fee plus $2 for each mile. Let m be the number of miles and C the total cost in dollars. Which equation shows the cost?",
          hint: "Write the cost C on its own on the left. The right side is the price for each times m, plus the fee.",
          answer: "C = 2m + 4",
          choices: ["C = 2m + 4", "C = 4m + 2", "C = 6m", "m = 2C + 4"],
          traps: [
            { value: "C = 4m + 2", why: "The $2 is paid for each mile, so it multiplies m. The fee is only added once.", step: 0 },
            { value: "C = 6m", why: "The fee is paid once. It does not repeat for every mile.", step: 0 },
            { value: "m = 2C + 4", why: "C is the cost, so C should be on its own on the left, with m inside the right side.", step: 0 },
          ],
          explanation: "the price for each is $2, so m miles cost 2m → the fee is $4, paid once → C = 2m + 4",
        },
      ],
    },
  ],
};
