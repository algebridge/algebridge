import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "graphing-systems": [
    { id: "graphing-systems-v1", title: "Solving Systems of Equations By Graphing", channel: "The Organic Chemistry Tutor", duration: "5:14", youtubeId: "Pd4hwS8qHms", covers: "Solving a system by graphing both lines and reading where they cross." },
    { id: "graphing-systems-v2", title: "Number of solutions to a system of equations algebraically", channel: "Khan Academy", duration: "6:00", youtubeId: "ogEddosP1G8", covers: "Telling one, no or infinitely many solutions by simplifying until you reach a false or always true statement." },
  ],
  "substitution": [
    { id: "substitution-v1", title: "The substitution method", channel: "Khan Academy", duration: "4:38", youtubeId: "uzyd_mIJaoc", covers: "Solving a system by substituting one equation into the other." },
    { id: "substitution-v2", title: "Ex 1 age word problem", channel: "Khan Academy", duration: "5:21", youtubeId: "W-5liMGKgHA", covers: "An age story: Arman is 18 and Diya is 2, writing one equation for when Arman is three times as old, then solving and checking." },
  ],
  "elimination": [
    { id: "elimination-v1", title: "Addition elimination method 1", channel: "Khan Academy", duration: "3:38", youtubeId: "0P0SCQf-hWQ", covers: "Solving a system by adding the equations so one variable cancels." },
    { id: "elimination-v2", title: "Systems of equations with elimination (and manipulation)", channel: "Khan Academy", duration: "12:00", youtubeId: "wYrxKGt_bLg", covers: "Elimination when you first multiply an equation so a variable will cancel." },
  ],
  "systems-word-problems": [
    { id: "systems-word-problems-v1", title: "Systems of Linear Equations (Word Problems)", channel: "Mario's Math Tutoring", duration: "7:03", youtubeId: "zS6iXOZFkG4", covers: "Defining two variables for items and prices, writing two equations from a story and solving them." },
    { id: "systems-word-problems-v2", title: "Systems of equations word problems example 1", channel: "Khan Academy", duration: "5:51", youtubeId: "z1hz8-Kri1E", covers: "Writing two weight equations for televisions and DVD players and solving by elimination." },
    { id: "systems-word-problems-v3", title: "Upstream & Downstream Word Problems", channel: "The Organic Chemistry Tutor", duration: "10:55", youtubeId: "nW9WDlcicxE", covers: "Boat speed with and against a current using d = rt and rates b plus c and b minus c." },
    { id: "systems-word-problems-v4", title: "Algebra Mixture Word Problem", channel: "Mario's Math Tutoring", duration: "3:26", youtubeId: "18yxATe1VFI", covers: "A mixture story: 10% and 60% acid solutions mixed to make 100 mL of 25%, with one equation for amounts and one for pure acid." },
  ],
};
