import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-function-basics": [
    { id: "pa-function-basics-v1", title: "What is a function?", channel: "Khan Academy", duration: "7:56", youtubeId: "kvGsIo1TmsM", covers: "What a function is: every input has exactly one output, with inputs and outputs explained." },
    { id: "pa-function-basics-v2", title: "Recognize functions from tables", channel: "Khan Academy", duration: "4:40", youtubeId: "5cK86VKoBPw", covers: "Checking a table of inputs and outputs to see whether it is a function." },
    { id: "pa-function-basics-v3", title: "Evaluating Functions", channel: "Khan Academy", duration: "5:07", youtubeId: "E9YEUQR9NAU", covers: "Putting a number into a function rule to find the output." },
  ],
  "pa-comparing-functions": [
    { id: "pa-comparing-functions-v1", title: "Comparing linear functions 1", channel: "Khan Academy", duration: "2:22", youtubeId: "fZO-JylMFqY", covers: "Comparing the rate of change and starting value of two linear functions." },
    { id: "pa-comparing-functions-v2", title: "Comparing linear functions 2", channel: "Khan Academy", duration: "2:35", youtubeId: "wl2iQAuQl7Y", covers: "Comparing two linear functions when one is given as an equation and one in another form." },
    { id: "pa-comparing-functions-v3", title: "Comparing linear functions word problems 1", channel: "Khan Academy", duration: "4:44", youtubeId: "MKErxh58RME", covers: "Word problems that compare two steady rates and starting amounts." },
  ],
  "pa-volume": [
    { id: "pa-volume-v1", title: "Cylinder volume and surface area", channel: "Khan Academy", duration: "8:07", youtubeId: "gL3HxBQyeg0", covers: "Volume of a cylinder from its radius and height." },
    { id: "pa-volume-v2", title: "Volume of a cone", channel: "Khan Academy", duration: "5:44", youtubeId: "hC6zx9WAiC4", covers: "Volume of a cone as one third of the matching cylinder." },
    { id: "pa-volume-v3", title: "How to use the volume of a sphere formula", channel: "Mashup Math", duration: "3:59", youtubeId: "HK573EZxKtY", covers: "Volume of a sphere from its radius." },
  ],
};
