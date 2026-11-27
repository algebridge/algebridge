import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-proportional": [
    { id: "pa-proportional-v1", title: "Constant of proportionality from tables", channel: "Khan Academy", duration: "2:34", youtubeId: "rzDQ_ZIpi84", covers: "Finding the constant by dividing y by x in a table and checking which table has a given constant." },
    { id: "pa-proportional-v2", title: "Comparing constants of proportionality", channel: "Khan Academy", duration: "4:32", youtubeId: "oZxbLuJ1U5w", start: 94, end: 270, covers: "Reading the constant from an equation, a table and a graph, and comparing which rate is greater." },
    { id: "pa-proportional-v3", title: "Solving Unit Rate Word Problems", channel: "Math with Mr. J", duration: "5:59", youtubeId: "dcSYoFFSXQk", start: 33, end: 124, covers: "Finding a unit rate such as dollars per gallon by dividing the total by the amount, putting the asked-for quantity on top." },
  ],
  "pa-rate-of-change": [
    { id: "pa-rate-of-change-v1", title: "Modeling with linear equations example 1", channel: "Khan Academy", duration: "4:58", youtubeId: "qPx7i1jwXX4", end: 126, covers: "A steady drop from a starting amount, written as an equation, with the rate and starting value read from the story." },
    { id: "pa-rate-of-change-v2", title: "How to find the average rate of change from a table", channel: "Khan Academy", duration: "2:19", youtubeId: "U1lQbh21y1k", covers: "Finding the rate of change from a table as the change in y divided by the change in x." },
  ],
  "pa-linear-equations": [
    { id: "pa-linear-equations-v1", title: "Writing and graphing linear equations", channel: "Khan Academy", duration: "4:32", youtubeId: "LH5xq2SPAeU", end: 94, covers: "Reading a situation, working out what each part costs, and writing an equation that adds the parts to a total." },
    { id: "pa-linear-equations-v3", title: "Write a Linear Function Given a Table", channel: "Mario's Math Tutoring", duration: "4:28", youtubeId: "_JhI1MooXeU", end: 126, covers: "Finding the rate and starting value from a table and writing the equation y = mx + b." },
  ],
};
