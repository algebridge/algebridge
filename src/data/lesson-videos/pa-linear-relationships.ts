import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-proportional": [
    { id: "pa-proportional-v1", title: "Constant of proportionality from tables", channel: "Khan Academy", duration: "2:34", youtubeId: "rzDQ_ZIpi84", covers: "Finding the constant by dividing y by x in a table of a proportional relationship." },
    { id: "pa-proportional-v2", title: "Identifying the constant of proportionality from equation", channel: "Khan Academy", duration: "3:51", youtubeId: "rj7DweP8e58", covers: "Reading the constant k from an equation y = kx." },
    { id: "pa-proportional-v3", title: "Comparing constants of proportionality", channel: "Khan Academy", duration: "4:32", youtubeId: "oZxbLuJ1U5w", covers: "Comparing two rates by finding each constant of proportionality." },
  ],
  "pa-rate-of-change": [
    { id: "pa-rate-of-change-v1", title: "Modeling with linear equations example 1", channel: "Khan Academy", duration: "4:58", youtubeId: "qPx7i1jwXX4", covers: "Reading a steady rate of change and a starting value from a real situation." },
  ],
  "pa-linear-equations": [
    { id: "pa-linear-equations-v1", title: "Writing and graphing linear equations", channel: "Khan Academy", duration: "4:32", youtubeId: "LH5xq2SPAeU", covers: "Writing a linear equation from a situation and graphing it." },
    { id: "pa-linear-equations-v2", title: "Slope Intercept Form Word Problem", channel: "Mario's Math Tutoring", duration: "2:50", youtubeId: "dpHKNI9m9sY", covers: "Writing y = mx + b from a word problem with a rate and a starting amount." },
    { id: "pa-linear-equations-v3", title: "Write a Linear Function Given a Table", channel: "Mario's Math Tutoring", duration: "4:28", youtubeId: "_JhI1MooXeU", covers: "Finding the rate and starting value from a table and writing the equation." },
  ],
};
