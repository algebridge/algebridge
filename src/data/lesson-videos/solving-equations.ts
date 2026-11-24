import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "one-step-equations": [
    { id: "one-step-equations-v1", title: "Algebra Basics: Solving Basic Equations Part 1", channel: "Math Antics", duration: "11:08", youtubeId: "l3XzepN03KQ", covers: "Solving one-step equations with addition or subtraction by doing the opposite to both sides, like x + 7 = 15." },
    { id: "one-step-equations-v2", title: "Algebra Basics: Solving Basic Equations Part 2", channel: "Math Antics", duration: "9:34", youtubeId: "Qyd_v3DGzTM", covers: "Solving one-step equations with multiplication or division, like 3x = 15, by dividing or multiplying both sides." },
    { id: "one-step-equations-v3", title: "How to write one-step equations for word problems", channel: "Khan Academy", duration: "4:20", youtubeId: "2REbsY4-S70", covers: "Writing a one-step equation from a story, such as boxes of pizza at a price each, and solving it." },
  ],
  "two-step-equations": [
    { id: "two-step-equations-v1", title: "Algebra Basics: Solving 2-Step Equations", channel: "Math Antics", duration: "10:29", youtubeId: "LDIiYKYvvdA", covers: "Solving two-step equations by undoing addition or subtraction first, then multiplication or division." },
    { id: "two-step-equations-v2", title: "Basic linear equation word problem", channel: "Khan Academy", duration: "4:45", youtubeId: "roHvNNFXr4k", covers: "A story with a fixed cost and an amount per item sold, written as an equation like 27x minus 10000 and solved." },
  ],
  "multi-step-equations": [
    { id: "multi-step-equations-v1", title: "Introduction to solving an equation with variables on both sides", channel: "Khan Academy", duration: "8:53", youtubeId: "f15zA0PhSek", covers: "Solving 2x + 3 = 5x minus 2 by collecting the variable terms on one side, then undoing the rest." },
    { id: "multi-step-equations-v2", title: "Solving equations with the distributive property", channel: "Khan Academy", duration: "6:03", youtubeId: "YZBStgZGyDY", covers: "Solving equations with parentheses by distributing first, then combining like terms and isolating x." },
    { id: "multi-step-equations-v3", title: "Consecutive Integers Word Problems", channel: "The Organic Chemistry Tutor", duration: "10:32", youtubeId: "hPnoxAf60c0", covers: "Setting up x, x + 1, x + 2 for consecutive integers from a story, writing the sum equation and solving." },
  ],
  "equations-with-fractions": [
    { id: "equations-with-fractions-v1", title: "How To Solve Linear Equations With Fractions", channel: "The Organic Chemistry Tutor", duration: "5:36", youtubeId: "GYNK6NDNEFk", covers: "Solving linear equations that have fractions, including clearing denominators with the common denominator." },
  ],
  "linear-inequalities": [
    { id: "linear-inequalities-v1", title: "Multi-step inequalities", channel: "Khan Academy", duration: "8:01", youtubeId: "xOxvyeSl0uA", covers: "Solving multi-step inequalities, simplifying both sides and flipping the sign when dividing by a negative." },
    { id: "linear-inequalities-v2", title: "Constructing and solving a multi-step inequality example", channel: "Khan Academy", duration: "6:40", youtubeId: "cCMpin3Te4s", covers: "Writing and solving an inequality from a texting plan story with a 500 message limit shared by four people." },
    { id: "linear-inequalities-v3", title: "Multiplying and dividing with inequalities example", channel: "Khan Academy", duration: "2:53", youtubeId: "D1cKk48kz-E", covers: "Why the inequality sign flips when you multiply or divide by a negative number, and graphing the answer." },
  ],
};
