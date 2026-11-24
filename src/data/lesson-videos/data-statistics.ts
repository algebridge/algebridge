import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "center-spread": [
    { id: "center-spread-v1", title: "Statistics intro: Mean, median, and mode", channel: "Khan Academy", duration: "8:53", youtubeId: "h8EYEJ32oQ8", covers: "Finding the mean by adding and dividing, and the median, including the middle of two numbers when the count is even." },
    { id: "center-spread-v2", title: "How To Find The Interquartile Range & any Outliers", channel: "The Organic Chemistry Tutor", duration: "12:33", youtubeId: "STSP8gTSdT8", covers: "Finding Q1, Q3 and the IQR, then the lower and upper fences at 1.5 times the IQR to spot an outlier." },
    { id: "center-spread-v3", title: "Mean and standard deviation versus median and IQR", channel: "Khan Academy", duration: "7:58", youtubeId: "qNKOi08NxHs", covers: "How an outlier pulls the mean but barely moves the median, and why the median and IQR hold up better." },
  ],
  "trend-lines": [
    { id: "trend-lines-v1", title: "Interpreting slope of regression line", channel: "Khan Academy", duration: "2:57", youtubeId: "PplggM0KtJ8", covers: "Using a trend line for study hours and test score to predict a score and read what the slope means." },
    { id: "trend-lines-v2", title: "Example: Correlation coefficient intuition", channel: "Khan Academy", duration: "7:20", youtubeId: "-Y-M9aD_ccQ", covers: "Matching correlation coefficients such as 0.65 and -0.02 to scatter plots by strength and direction." },
    { id: "trend-lines-v3", title: "Correlation and causality", channel: "Khan Academy", duration: "10:45", youtubeId: "ROpbdO-gRUo", covers: "Why a correlation in data, like eating breakfast and teen weight, does not prove one thing causes the other." },
  ],
  "two-way-tables": [
    { id: "two-way-tables-v1", title: "Two-way relative frequency tables", channel: "Khan Academy", duration: "4:27", youtubeId: "_ETPMszULXc", covers: "Reading a two-way table and turning counts into fractions of a row or of the whole, such as 97 out of 125." },
  ],
};
