import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "one-step-equations": [
    { id: "one-step-equations-v1", title: "Algebra Basics: Solving Basic Equations Part 1", channel: "Math Antics", duration: "11:08", youtubeId: "l3XzepN03KQ", covers: "Solving basic equations with one step by doing the opposite operation to both sides." },
    { id: "one-step-equations-v2", title: "How to write one-step equations for word problems", channel: "Khan Academy", duration: "4:20", youtubeId: "2REbsY4-S70", covers: "Turning a short story into a one-step equation and solving it." },
  ],
  "two-step-equations": [
    { id: "two-step-equations-v1", title: "Algebra Basics: Solving 2-Step Equations", channel: "Math Antics", duration: "10:29", youtubeId: "LDIiYKYvvdA", covers: "Solving two-step equations by undoing addition or subtraction first, then multiplication or division." },
    { id: "two-step-equations-v2", title: "Linear equation word problem", channel: "Khan Academy", duration: "5:59", youtubeId: "xKH1Evwu150", covers: "A word problem set up as a linear equation and then solved." },
  ],
  "multi-step-equations": [
    { id: "multi-step-equations-v1", title: "Introduction to solving an equation with variables on both sides", channel: "Khan Academy", duration: "8:53", youtubeId: "f15zA0PhSek", covers: "Solving an equation with the variable on both sides by collecting variable terms on one side." },
  ],
  "equations-with-fractions": [
    { id: "equations-with-fractions-v1", title: "How To Solve Linear Equations With Fractions", channel: "The Organic Chemistry Tutor", duration: "5:36", youtubeId: "GYNK6NDNEFk", covers: "Solving linear equations that have fractions, including clearing denominators with the common denominator." },
  ],
  "linear-inequalities": [
    { id: "linear-inequalities-v1", title: "Algebra Basics: Inequalities In Algebra", channel: "Math Antics", duration: "14:10", youtubeId: "RyesLifeUBw", covers: "What inequality signs mean and how to solve and graph simple inequalities." },
    { id: "linear-inequalities-v2", title: "Multiplying and dividing with inequalities example", channel: "Khan Academy", duration: "2:53", youtubeId: "D1cKk48kz-E", covers: "Why the inequality sign flips when you multiply or divide by a negative number." },
  ],
};
