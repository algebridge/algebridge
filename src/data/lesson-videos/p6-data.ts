import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-statistical-questions": [
    { id: "p6-statistical-questions-v1", title: "Statistical questions", channel: "Khan Academy", duration: "9:33", youtubeId: "OjzfQDFf7Uk", covers: "What variability means, and how to tell a statistical question, one that expects different answers, from one with a single answer." },
  ],
  "p6-mean-mad": [
    { id: "p6-mean-mad-v1", title: "Mean absolute deviation", channel: "Khan Academy", duration: "9:09", youtubeId: "GdIkEngwGNU", covers: "Two data sets with the same mean but different spread, and finding the MAD by averaging each value's distance from the mean." },
  ],
  "p6-median-iqr": [
    { id: "p6-median-iqr-v1", title: "How to calculate interquartile range IQR", channel: "Khan Academy", duration: "6:11", youtubeId: "qLYYHWYr8xI", covers: "Sorting the data, finding the median, the middle of the lower and upper halves, and subtracting them to get the IQR, from a list and a dot plot." },
  ],
};
