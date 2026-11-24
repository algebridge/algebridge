import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "literal-equations": [
    { id: "literal-equations-v1", title: "Literal Equations (Solving for a Variable)", channel: "Mario's Math Tutoring", duration: "4:55", youtubeId: "GgCk-1C-EQI", covers: "Solving formulas such as the triangle area formula for one variable by undoing operations in reverse order." },
  ],
  "function-transformations": [
    { id: "function-transformations-v1", title: "Shifting functions introduction", channel: "Khan Academy", duration: "5:37", youtubeId: "RttvubuBhAE", covers: "Shifting y = x^2 right, left, up and down with h and k, and where the vertex moves." },
    { id: "function-transformations-v2", title: "Reflecting functions introduction", channel: "Khan Academy", duration: "7:10", youtubeId: "mR2y_kohZIw", covers: "Flipping a function over the x-axis by negating it and over the y-axis by replacing x with -x." },
    { id: "function-transformations-v3", title: "Graphing Absolute Value Functions with Transformations", channel: "Mario's Math Tutoring", duration: "6:55", youtubeId: "8CMBpKNJNoQ", covers: "Graphing y = a|x - h| + k, with the vertex at (h, k), the a value as slope, and a negative a opening down." },
    { id: "function-transformations-v4", title: "Graphing a quadratic with reflection and vertical stretch", channel: "Brian McLogan", duration: "5:47", youtubeId: "CbxC55hUPX0", covers: "Graphing a parabola in vertex form with a vertical stretch of 2 and a shift, finding points on one side and reflecting them." },
  ],
  "linear-vs-exponential": [
    { id: "linear-vs-exponential-v1", title: "Linear vs. exponential growth: from data", channel: "Khan Academy", duration: "5:56", youtubeId: "721RrH6auoU", covers: "Telling linear from exponential in two tables by checking equal differences or equal ratios, then predicting the next value." },
    { id: "linear-vs-exponential-v2", title: "Comparing exponential and linear function", channel: "Khan Academy", duration: "5:05", youtubeId: "cwnke_pjX90", covers: "Comparing a plan that adds a fixed amount with one that doubles each month to see which pays more over time." },
  ],
};
