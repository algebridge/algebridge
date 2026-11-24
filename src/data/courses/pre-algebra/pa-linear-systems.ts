import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-linear-systems.extras";

/** IM Grade 8 Unit 4: linear equations and linear systems. Problems and wording are our own. */
export const unit: Unit = {
  id: "pa-linear-systems",
  number: 4,
  title: "Linear Equations & Systems",
  description: "Solve equations with x on both sides, tell when an equation has one, no or infinitely many solutions, and solve two equations at once.",
  icon: "",
  skills: [
    {
      id: "pa-variables-both-sides",
      title: "Variables on Both Sides",
      description: "Solve linear equations with x on both sides, using the distributive property, like terms, fractions and negative numbers.",
      learningGoal: "Solve an equation like 3(x − 2) + x = 2x + 10 by doing the same thing to both sides until x is alone.",
      keyIdea: "Tidy each side first (distribute, combine like terms, clear fractions). Then move the x-terms to one side and the numbers to the other, and divide.",
      video: videoFor(VIDEOS, "pa-variables-both-sides"),
      problems: [
        {
          id: "pa-linear-systems-p1",
          type: "numeric",
          prompt: "Solve for x: 7x − 4 = 3x + 12.",
          hint: "Subtract 3x from both sides so x is only on the left. Then add 4 and divide.",
          answer: 4,
          traps: [
            { value: 16, why: "That is the value of the whole x-term. Divide by the number in front of x to get x alone.", step: 2 },
            { value: 2, why: "To clear the number from the x side, do the opposite of it to both sides: add 4, do not subtract it.", step: 1 },
            { value: 1.6, why: "To move 3x off the right side, subtract it from both sides. Its sign changes as it crosses over.", step: 0 },
          ],
          explanation: "subtract 3x from both sides: 4x − 4 = 12 → add 4 to both sides: 4x = 16 → divide both sides by 4: x = 4",
        },
        {
          id: "pa-linear-systems-p2",
          type: "multiple-choice",
          prompt: "Which value of x makes 2(x + 5) = 4(x − 1) true?",
          hint: "Distribute on both sides, then get x alone. You can also test each choice in both sides.",
          answer: "7",
          choices: ["7", "-7", "3", "14"],
          traps: [
            { value: "-7", why: "Check the signs as you move terms across: each move does the opposite operation.", step: 3 },
            { value: "3", why: "The number outside each bracket multiplies both terms inside, the number as well as x.", step: 0 },
            { value: "14", why: "That is the value of the whole x-term. Divide by the number in front of x.", step: 3 },
          ],
          explanation: "distribute on both sides: 2x + 10 = 4x − 4 → subtract 4x from both sides: -2x + 10 = -4 → subtract 10 from both sides: -2x = -14 → divide both sides by -2: x = 7",
        },
      ],
    },
    {
      id: "pa-solution-count",
      title: "One, None or Infinitely Many",
      description: "Tell whether a linear equation has exactly one solution, no solution, or infinitely many, and find the number that makes it so.",
      learningGoal: "Simplify both sides of a linear equation and decide from what is left whether one, no, or every value of x works.",
      keyIdea: "Different x-coefficients: one solution. Same x-coefficients: the x-terms cancel, and a false leftover like 4 = 9 means no solution while a true one like 4 = 4 means infinitely many.",
      video: videoFor(VIDEOS, "pa-solution-count"),
      problems: [
        {
          id: "pa-linear-systems-p3",
          type: "multiple-choice",
          prompt: "How many solutions does 3(x + 4) = 3x + 10 have? (A solution is a value of x that makes the equation true.)",
          hint: "Distribute the 3. If the x-terms cancel, read the statement that is left.",
          answer: "No solution",
          choices: ["One solution", "No solution", "Infinitely many solutions"],
          traps: [
            { value: "Infinitely many solutions", why: "The x-terms cancel, but the numbers left are not equal. A false statement means no number works.", step: 3 },
            { value: "One solution", why: "After the x-terms cancel there is no x left to solve for. Look at the statement that is left.", step: 2 },
          ],
          explanation: "distribute on the left: 3(x + 4) becomes 3x + 12 → the right side is already simple: 3x + 10 → subtract 3x from both sides: the x-terms cancel, leaving 12 = 10 → 12 = 10 is never true, so no number works: no solution",
        },
        {
          id: "pa-linear-systems-p4",
          type: "numeric",
          prompt: "What value of k makes 2(4x + k) = 8x − 6 have infinitely many solutions? (A solution is a value of x that makes the equation true.)",
          hint: "Distribute the 2. For every x to work, both sides must be the same expression, so the numbers must match.",
          answer: -3,
          traps: [
            { value: -6, why: "The 2 multiplies k too. Divide the number on the right by 2 to find k.", step: 2 },
            { value: 3, why: "Both sides must be exactly the same expression, so the numbers must be equal, sign and all.", step: 1 },
          ],
          explanation: "distribute the 2: 8x + 2k = 8x − 6 → the x-terms already match, so the numbers must match too: 2k = -6 → divide both sides by 2: k = -3",
        },
      ],
    },
    {
      id: "pa-systems",
      title: "Systems of Equations",
      description: "Solve two linear equations at once by substitution, check a point, count solutions from slopes, and solve word problems about two plans or two movers.",
      learningGoal: "Find the one point that makes two linear equations true, or tell from their slopes and intercepts that there is none or infinitely many.",
      keyIdea: "A solution of a system fits both equations, so it is where the lines cross. When both say y = ..., set the right sides equal, solve for x, then find y.",
      video: videoFor(VIDEOS, "pa-systems"),
      problems: [
        {
          id: "pa-linear-systems-p5",
          type: "multiple-choice",
          prompt: "Solve the system: y = 2x + 1 and y = -x + 10. (The solution is the x and y that make both equations true.)",
          hint: "Both equations say what y equals, so set the two right sides equal and solve for x. Then put x back into either equation to find y.",
          answer: "(3, 7)",
          choices: ["(3, 7)", "(7, 3)", "(3, 1)", "(-3, -5)"],
          traps: [
            { value: "(7, 3)", why: "A point is written (x, y): the x-value comes first.", step: 4 },
            { value: "(3, 1)", why: "That y-value is where the first line crosses the y-axis. Put x into the equation to find y.", step: 4 },
            { value: "(-3, -5)", why: "Check the sign of x: moving a term across the equals sign means doing the opposite to both sides.", step: 2 },
          ],
          explanation: "both equations equal y, so set them equal: 2x + 1 = -x + 10 → add x to both sides: 3x + 1 = 10 → subtract 1 from both sides: 3x = 9 → divide both sides by 3: x = 3 → put x = 3 into the first equation: y = 2 · 3 + 1 = 7 → the solution is (3, 7)",
        },
        {
          id: "pa-linear-systems-p6",
          type: "numeric",
          prompt: "Gym A charges a $20 sign-up fee plus $8 per visit. Gym B charges a $50 sign-up fee plus $5 per visit. After how many visits do the two gyms cost the same?",
          hint: "Write each total as start plus rate times x. Set the two totals equal and solve for x.",
          answer: 10,
          traps: [
            { value: 30, why: "That is the difference in the starting amounts. Divide by the difference in the rates.", step: 4 },
            { value: 100, why: "That is the total when they match. The question asks for the number of visits.", step: 4 },
          ],
          explanation: "after x visits: gym A comes to 8x + 20 and gym B comes to 5x + 50 → set them equal: 8x + 20 = 5x + 50 → subtract 5x from both sides: 3x + 20 = 50 → subtract 20 from both sides: 3x = 30 → divide both sides by 3: x = 10",
        },
      ],
    },
  ],
};
