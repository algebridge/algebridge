import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "graphing-inequalities": [
    { id: "graphing-inequalities-v1", title: "Introduction to graphing inequalities", channel: "Khan Academy", duration: "8:03", youtubeId: "unSBFwK881s", covers: "Graphing y ≤ 4x + 3 and y > -1/2 x - 6: draw the boundary line from slope and intercept, then shade the side that holds the solutions." },
    { id: "graphing-inequalities-v2", title: "Checking solutions of two-variable linear inequalities", channel: "Khan Academy", duration: "6:05", youtubeId: "2oGsLdAWxlk", covers: "Testing ordered pairs in 5x − 3y ≥ 25, then rewriting it for y with a sign flip when dividing by a negative and shading the graph." },
    { id: "graphing-inequalities-v3", title: "Setting up linear inequality word problem", channel: "Brian McLogan", duration: "2:50", youtubeId: "1h5hil-TtRI", covers: "Turning a surf shop money story into a two variable inequality, with revenue greater than weekly expenses, without solving it." },
  ],
  "compound-inequalities": [
    { id: "compound-inequalities-v1", title: "Compound inequalities", channel: "Khan Academy", duration: "4:31", youtubeId: "0YErxSShF0A", covers: "Solving an OR compound inequality, flipping the sign when dividing by a negative, and graphing the two pieces on a number line." },
    { id: "compound-inequalities-v2", title: "Compound inequalities 3", channel: "Khan Academy", duration: "4:28", youtubeId: "cvB8b4AACyE", covers: "Solving a three-part inequality like −16 ≤ 3x + 5 ≤ 20 all at once, doing each step to all three parts." },
    { id: "compound-inequalities-v3", title: "Compound inequalities 2", channel: "Khan Academy", duration: "5:13", youtubeId: "d2cnQ5ahHgE", covers: "Solving an AND compound inequality by solving each part and keeping only the values that satisfy both." },
  ],
  "systems-inequalities": [
    { id: "systems-inequalities-v1", title: "Introduction to graphing systems of linear inequalities", channel: "Khan Academy", duration: "5:36", youtubeId: "CA4S7S-3Lg4", covers: "Graphing two inequalities, using dashed or solid boundaries, and finding the region where the shading overlaps." },
    { id: "systems-inequalities-v2", title: "Checking solutions of systems of inequalities", channel: "Khan Academy", duration: "1:15", youtubeId: "XzYNh2wpO0A", covers: "Testing a point in both inequalities of a system and showing it must make both true." },
    { id: "systems-inequalities-v3", title: "Systems of linear inequalities word problems", channel: "Khan Academy", duration: "9:45", youtubeId: "BUmLw5m6F9s", covers: "Setting up a system of inequalities from a gift card story with songs and games, then reading the answer from the graph." },
  ],
};
