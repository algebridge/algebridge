import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "exponential-functions": [
    { id: "exponential-functions-v1", title: "Initial value & common ratio of exponential functions", channel: "Khan Academy", duration: "5:26", youtubeId: "G2WybA4Hf7Y", covers: "Reading the initial value and common ratio from a function like h(n) = 1/4 · 2^n and building a function from them." },
  ],
  "exponential-growth": [
    { id: "exponential-growth-v1", title: "Exponential Growth and Decay Word Problems & Functions", channel: "The Organic Chemistry Tutor", duration: "12:49", youtubeId: "e5nwJKUc3bA", covers: "Growth word problems such as 8% a year and bacteria that double or triple every set time, using y = a·b^t." },
    { id: "exponential-growth-v2", title: "Expression for compound or exponential growth", channel: "Khan Academy", duration: "4:56", youtubeId: "L70UJVjc-bc", covers: "A $3,800 deposit earning 1.8% a year: building the expression 3800 times 1.018 to the 15th power for the balance." },
  ],
  "exponential-decay": [
    { id: "exponential-decay-v1", title: "Introduction to exponential decay", channel: "Khan Academy", duration: "8:11", youtubeId: "v4IdaXvyE7U", covers: "How decay compares to growth, the shape of the graph, and writing a decay equation with a ratio below 1." },
    { id: "exponential-decay-v2", title: "Exponential growth and decay word problems", channel: "Khan Academy", duration: "7:21", youtubeId: "m5Tf6vgoJtQ", covers: "A substance decaying 3.5% an hour, found by multiplying by 0.965 each hour, and a growth example with 1.08." },
  ],
};
