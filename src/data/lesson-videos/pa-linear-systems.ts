import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-variables-both-sides": [
    { id: "pa-variables-both-sides-v1", title: "Example 1: Variables on both sides", channel: "Khan Academy", duration: "4:33", youtubeId: "CGS0vihzSlc", covers: "Solving an equation with the variable on both sides step by step." },
    { id: "pa-variables-both-sides-v2", title: "An Intro to Solving Equations with Variables on Both Sides", channel: "Math with Mr. J", duration: "8:58", youtubeId: "eZsyV0ISzV8", covers: "More examples of moving variable terms to one side, including parentheses." },
  ],
  "pa-solution-count": [
    { id: "pa-solution-count-v1", title: "Number of solutions to linear equations", channel: "Khan Academy", duration: "5:27", youtubeId: "qsL_5Y8uWPU", covers: "How to tell if an equation has one, no or infinitely many solutions." },
    { id: "pa-solution-count-v2", title: "Infinite Solutions Equations Explained!", channel: "Mashup Math", duration: "3:40", youtubeId: "o_zob5jIn6E", covers: "What an equation with infinitely many solutions looks like once simplified." },
  ],
  "pa-systems": [
    { id: "pa-systems-v1", title: "Example 3: Solving systems by substitution", channel: "Khan Academy", duration: "6:04", youtubeId: "0BgUKHTW37E", covers: "Solving a system of two equations by substitution." },
    { id: "pa-systems-v2", title: "Solving linear systems by graphing", channel: "Khan Academy", duration: "8:30", youtubeId: "5a6zpfl50go", covers: "Finding the solution of a system as the point where two lines cross." },
    { id: "pa-systems-v3", title: "Solving a word problem using substitution and elimination", channel: "Brian McLogan", duration: "5:36", youtubeId: "ziUhiiyjNrg", covers: "Turning a word problem into two equations and solving the system." },
  ],
};
