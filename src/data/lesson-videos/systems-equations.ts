import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "graphing-systems": [
    { id: "graphing-systems-v1", title: "Solving Systems of Equations By Graphing", channel: "The Organic Chemistry Tutor", duration: "5:14", youtubeId: "Pd4hwS8qHms", covers: "Solving a system by graphing both lines and reading where they cross.", start: 0, end: 183 },
    { id: "graphing-systems-v2", title: "Number of solutions to a system of equations algebraically", channel: "Khan Academy", duration: "6:00", youtubeId: "ogEddosP1G8", covers: "Telling no solution from infinitely many by simplifying until you reach a false or always true statement.", start: 0, end: 241 },
  ],
  "substitution": [
    { id: "substitution-v1", title: "The substitution method", channel: "Khan Academy", duration: "4:38", youtubeId: "uzyd_mIJaoc", covers: "Solving a system by substituting one equation into the other, then finding the second variable.", start: 0, end: 157 },
    { id: "substitution-v2", title: "Ex 1 age word problem", channel: "Khan Academy", duration: "5:21", youtubeId: "W-5liMGKgHA", covers: "An age story: Arman is 18 and Diya is 2, writing one equation for when Arman is three times as old and solving it.", start: 0, end: 274 },
  ],
  "elimination": [
    { id: "elimination-v1", title: "Addition elimination method 1", channel: "Khan Academy", duration: "3:38", youtubeId: "0P0SCQf-hWQ", covers: "Solving a system by adding the equations so one variable cancels." },
    { id: "elimination-v2", title: "Systems of equations with elimination (and manipulation)", channel: "Khan Academy", duration: "12:00", youtubeId: "wYrxKGt_bLg", covers: "Elimination when you first multiply both equations so a variable will cancel, then adding them.", start: 300, end: 546 },
  ],
  "systems-word-problems": [
    { id: "systems-word-problems-v1", title: "Systems of Linear Equations (Word Problems)", channel: "Mario's Math Tutoring", duration: "7:03", youtubeId: "zS6iXOZFkG4", covers: "Defining variables for items and prices, writing two equations from a story and solving them by elimination.", start: 0, end: 180 },
    { id: "systems-word-problems-v3", title: "Upstream & Downstream Word Problems", channel: "The Organic Chemistry Tutor", duration: "10:55", youtubeId: "nW9WDlcicxE", covers: "Boat speed with and against a current using d = rt and rates b plus c and b minus c." },
    { id: "systems-word-problems-v4", title: "Algebra Mixture Word Problem", channel: "Mario's Math Tutoring", duration: "3:26", youtubeId: "18yxATe1VFI", covers: "A mixture story: 10% and 60% acid solutions mixed to make 100 mL of 25%, with one equation for amounts and one for pure acid.", start: 0, end: 186 },
  ],
};
