import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "absolute-value": [
    { id: "absolute-value-v2", title: "Absolute Value Equations, How to Solve", channel: "Mario's Math Tutoring", duration: "7:13", youtubeId: "IsvdlrVpQAo", covers: "Isolating the absolute value first, splitting into two equations, checking answers, and why an absolute value cannot equal a negative number.", start: 32, end: 304 },
  ],
  "absolute-value-inequalities": [
    { id: "absolute-value-inequalities-v2", title: "The Trick to Solving Absolute Value Inequality Word Problems", channel: "Mario's Math Tutoring", duration: "4:29", youtubeId: "DHCn3ogX7oQ", covers: "Tolerance stories: a part within 2 mm of 20 mm written as |x minus 20| at most 2, and the failing sizes as the opposite.", start: 0, end: 269 },
    { id: "absolute-value-inequalities-v1", title: "Absolute Value Inequalities, How To Solve It", channel: "The Organic Chemistry Tutor", duration: "12:39", youtubeId: "ZJvOGkykJ44", covers: "Solving an absolute value inequality when numbers sit outside the absolute value: get them away first, then split.", start: 575, end: 755 },
  ],
  "piecewise-functions": [
    { id: "piecewise-functions-v1", title: "How to evaluate a piecewise function (example)", channel: "Khan Academy", duration: "4:23", youtubeId: "hg2HR9zJFq4", covers: "Choosing which rule of a piecewise function applies to the input, including inputs at the boundary, and evaluating it." },
  ],
};
