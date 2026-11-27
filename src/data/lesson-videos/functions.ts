import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "function-notation": [
    { id: "function-notation-v1", title: "Evaluating Functions (Intro to Function Notation)", channel: "Mario's Math Tutoring", duration: "4:02", youtubeId: "_e0EdFGpcvc", covers: "Replacing x with a number or an expression in f(x) to evaluate f(2), including squared terms and negatives." },
    { id: "function-notation-v2", title: "Function notation in context example", channel: "Khan Academy", duration: "2:13", youtubeId: "IXRMVcoqRRQ", covers: "A story where volume is a function of radius: putting 3 inches into V(r) and reading the units of the answer." },
  ],
  "domain-range": [
    { id: "domain-range-v1", title: "What is the domain of a function?", channel: "Khan Academy", duration: "6:44", youtubeId: "-DTMakGDZAw", covers: "Finding the domain of 2/x and of a square root function by asking which inputs are not allowed.", start: 37, end: 330 },
    { id: "domain-range-v2", title: "Domain and range of a relation", channel: "Khan Academy", duration: "2:43", youtubeId: "g3LrOw1JMi8", covers: "Reading the domain (inputs) and range (outputs) from a table of pairs, listing each value as a set." },
  ],
  "function-graphs": [
    { id: "function-graphs-v1", title: "Introduction to average rate of change", channel: "Khan Academy", duration: "5:31", youtubeId: "oT6LclcJ-I8", covers: "Average rate of change as the change in output divided by the change in input between two points." },
    { id: "function-graphs-v2", title: "How to find the average rate of change from a formula", channel: "Khan Academy", duration: "5:04", youtubeId: "6n0yxfWNFR4", covers: "Plugging two x values into a formula such as y = 1/8 x³ − x² and dividing the change in y by the change in x." },
  ],
};
