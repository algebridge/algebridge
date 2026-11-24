import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-dilations": [
    { id: "pa-dilations-v1", title: "Dilating points example", channel: "Khan Academy", duration: "3:07", youtubeId: "N0_HfmxdbCg", covers: "Plotting the image of a point under a dilation about a center with a scale factor, including a factor below 1." },
    { id: "pa-dilations-v2", title: "Dilation scale factor examples", channel: "Khan Academy", duration: "4:59", youtubeId: "b4ORXN7a0-w", covers: "Finding the scale factor by comparing corresponding side lengths of a figure and its dilated image." },
    { id: "pa-dilations-v3", title: "Dilations: Geometry Transformations Explained!", channel: "Mashup Math", duration: "6:30", youtubeId: "BCllaARDOWI", covers: "What a dilation is, enlarging when the scale factor is above 1 and shrinking when it is below 1, and multiplying vertex coordinates by the factor." },
  ],
  "pa-similar-triangles": [
    { id: "pa-similar-triangles-v1", title: "Similar triangles", channel: "Khan Academy", duration: "9:34", youtubeId: "BI-rtfZVXy0", covers: "Matching angles make triangles similar, the sides are in one ratio, and a missing side comes from setting up that ratio, including a line parallel to one side." },
    { id: "pa-similar-triangles-v2", title: "Missing Measurements for Similar Triangles", channel: "Khan Academy", duration: "3:23", youtubeId: "JfqLblHox3o", covers: "Finding a missing side of similar triangles by writing a proportion of corresponding sides and solving it." },
  ],
  "pa-slope-intro": [
    { id: "pa-slope-intro-v1", title: "Introduction to slope", channel: "Khan Academy", duration: "6:55", youtubeId: "MeU-KzdCBps", covers: "Slope as rise over run, how steep a line is, and positive and negative slope." },
    { id: "pa-slope-intro-v2", title: "Slope from two ordered pairs example 1", channel: "Khan Academy", duration: "7:12", youtubeId: "WkspBxrzuZo", covers: "Finding the slope of the line through two points." },
    { id: "pa-slope-intro-v3", title: "How to Find Slope from Two Points", channel: "Math with Mr. J", duration: "6:01", youtubeId: "asPVL-nVwHc", covers: "Using the slope formula with two points, including negative slopes." },
  ],
};
