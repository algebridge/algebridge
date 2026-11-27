import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-variables-both-sides": [
    { id: "pa-variables-both-sides-v1", title: "Example 1: Variables on both sides", channel: "Khan Academy", duration: "4:33", youtubeId: "CGS0vihzSlc", end: 126, covers: "Solving an equation with the variable on both sides step by step." },
    { id: "pa-variables-both-sides-v2", title: "An Intro to Solving Equations with Variables on Both Sides", channel: "Math with Mr. J", duration: "8:58", youtubeId: "eZsyV0ISzV8", start: 272, end: 485, covers: "A second example of moving the variable terms to one side, solving, and checking the answer." },
  ],
  "pa-solution-count": [
    { id: "pa-solution-count-v1", title: "Number of solutions to linear equations", channel: "Khan Academy", duration: "5:27", youtubeId: "qsL_5Y8uWPU", covers: "How to tell if an equation has one, no or infinitely many solutions." },
  ],
  "pa-systems": [
    { id: "pa-systems-v1", title: "Example 3: Solving systems by substitution", channel: "Khan Academy", duration: "6:04", youtubeId: "0BgUKHTW37E", end: 200, covers: "Solving a system of two equations by substitution." },
    { id: "pa-systems-v2", title: "Slope Intercept Form Word Problem", channel: "Mario's Math Tutoring", duration: "2:50", youtubeId: "dpHKNI9m9sY", start: 31, end: 157, covers: "Two rental companies with a starting fee and a rate per mile: write each cost, set them equal and solve for when they match." },
    { id: "pa-systems-v3", title: "Solving linear systems by graphing", channel: "Khan Academy", duration: "8:30", youtubeId: "5a6zpfl50go", start: 96, end: 241, covers: "Graphing two lines, where the solution of the system is the point that lies on both lines." },
  ],
};
