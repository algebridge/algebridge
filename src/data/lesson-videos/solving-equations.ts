import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "one-step-equations": [
    { id: "one-step-equations-v1", title: "Algebra Basics: Solving Basic Equations Part 1", channel: "Math Antics", duration: "11:08", youtubeId: "l3XzepN03KQ", covers: "Solving x + 7 = 15 by subtracting 7 from both sides, and why both sides must change to stay balanced.", start: 242, end: 336 },
    { id: "one-step-equations-v2", title: "Algebra Basics: Solving Basic Equations Part 2", channel: "Math Antics", duration: "9:34", youtubeId: "Qyd_v3DGzTM", covers: "Solving one-step equations with multiplication, like 3x = 15 and 12x = 96, by dividing both sides, including a fraction answer.", start: 183, end: 426 },
    { id: "one-step-equations-v3", title: "How to write one-step equations for word problems", channel: "Khan Academy", duration: "4:20", youtubeId: "2REbsY4-S70", covers: "Writing a one-step equation from a story, such as pizza boxes at a price each, and picking the equation that fits.", start: 0, end: 124 },
  ],
  "two-step-equations": [
    { id: "two-step-equations-v1", title: "Algebra Basics: Solving 2-Step Equations", channel: "Math Antics", duration: "10:29", youtubeId: "LDIiYKYvvdA", covers: "Solving two-step equations by undoing addition or subtraction first, then multiplication or division.", start: 180, end: 337 },
    { id: "two-step-equations-v2", title: "Basic linear equation word problem", channel: "Khan Academy", duration: "4:45", youtubeId: "roHvNNFXr4k", covers: "A story with a fixed cost and an amount per item, written as an equation like 27x minus 10000 and solved by dividing.", start: 0, end: 155 },
  ],
  "multi-step-equations": [
    { id: "multi-step-equations-v1", title: "Introduction to solving an equation with variables on both sides", channel: "Khan Academy", duration: "8:53", youtubeId: "f15zA0PhSek", covers: "Solving 2x + 3 = 5x minus 2 by moving the variable terms to one side, then undoing the rest.", start: 124, end: 331 },
    { id: "multi-step-equations-v2", title: "Solving equations with the distributive property", channel: "Khan Academy", duration: "6:03", youtubeId: "YZBStgZGyDY", covers: "Solving equations with parentheses by distributing a negative first, then combining like terms.", start: 1, end: 154 },
    { id: "multi-step-equations-v3", title: "Consecutive Integers Word Problems", channel: "The Organic Chemistry Tutor", duration: "10:32", youtubeId: "hPnoxAf60c0", covers: "Setting up x, x + 2, x + 4 for consecutive numbers, writing the sum equation and solving.", start: 128, end: 218 },
  ],
  "equations-with-fractions": [
    { id: "equations-with-fractions-v1", title: "How To Solve Linear Equations With Fractions", channel: "The Organic Chemistry Tutor", duration: "5:36", youtubeId: "GYNK6NDNEFk", covers: "Solving linear equations that have fractions, including clearing denominators with the common denominator." },
  ],
  "linear-inequalities": [
    { id: "linear-inequalities-v1", title: "Multiplying and dividing with inequalities example", channel: "Khan Academy", duration: "2:53", youtubeId: "D1cKk48kz-E", covers: "Why the inequality sign flips when you multiply or divide by a negative number.", start: 0, end: 120 },
    { id: "linear-inequalities-v2", title: "Constructing and solving a multi-step inequality example", channel: "Khan Academy", duration: "6:40", youtubeId: "cCMpin3Te4s", covers: "Writing an inequality from a texting plan story, a total that has to stay at or under 500 messages.", start: 0, end: 125 },
  ],
  "multi-step-inequalities": [
    { id: "multi-step-inequalities-v1", title: "Multi-step inequalities", channel: "Khan Academy", duration: "8:01", youtubeId: "xOxvyeSl0uA", covers: "Solving a multi-step inequality with parentheses, simplifying both sides and flipping the sign when dividing by a negative.", start: 245, end: 430 },
  ],
};
