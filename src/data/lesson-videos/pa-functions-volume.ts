import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-function-basics": [
    { id: "pa-function-basics-v1", title: "Recognize functions from tables", channel: "Khan Academy", duration: "4:40", youtubeId: "5cK86VKoBPw", covers: "Checking a table to see whether each input has exactly one output, and why one input with two outputs is not a function." },
    { id: "pa-function-basics-v2", title: "Evaluating Functions", channel: "Khan Academy", duration: "5:07", youtubeId: "E9YEUQR9NAU", covers: "Putting a number into a function rule such as g(x) = 8x + 2 to find the output." },
    { id: "pa-function-basics-v3", title: "Input Output Tables Writing Rules", channel: "Mario's Math Tutoring", duration: "4:07", youtubeId: "FY7I_VYvLSk", covers: "Finding the rule that turns the inputs of a table into its outputs by looking at the change from row to row." },
  ],
  "pa-comparing-functions": [
    { id: "pa-comparing-functions-v1", title: "Comparing linear functions 1", channel: "Khan Academy", duration: "2:22", youtubeId: "fZO-JylMFqY", covers: "Comparing the rate of change and starting value of two linear functions." },
    { id: "pa-comparing-functions-v2", title: "Comparing linear functions 2", channel: "Khan Academy", duration: "2:35", youtubeId: "wl2iQAuQl7Y", covers: "Comparing two linear functions when one is given as an equation and one in another form." },
    { id: "pa-comparing-functions-v3", title: "Comparing linear functions word problems 1", channel: "Khan Academy", duration: "4:44", youtubeId: "MKErxh58RME", covers: "Word problems that compare two steady rates and starting amounts." },
  ],
  "pa-volume": [
    { id: "pa-volume-v1", title: "Cylinder volume and surface area", channel: "Khan Academy", duration: "8:07", youtubeId: "gL3HxBQyeg0", covers: "Volume of a cylinder from its radius and height." },
    { id: "pa-volume-v2", title: "Volume of a cone", channel: "Khan Academy", duration: "5:44", youtubeId: "hC6zx9WAiC4", covers: "Volume of a cone as one third of the matching cylinder." },
    { id: "pa-volume-v3", title: "Volume of a sphere", channel: "Khan Academy", duration: "2:35", youtubeId: "IelS2vg7JO8", covers: "Volume of a sphere from its diameter, halving to the radius, cubing it and multiplying by four thirds pi." },
    { id: "pa-volume-v4", title: "How To Calculate The Radius of a Sphere Given The Volume", channel: "The Organic Chemistry Tutor", duration: "5:30", youtubeId: "-moMJhsnkU0", covers: "Solving the sphere volume formula for the radius from a given volume, ending with a cube root and a unit change." },
  ],
};
