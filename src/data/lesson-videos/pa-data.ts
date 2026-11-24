import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-scatter-association": [
    { id: "pa-scatter-association-v1", title: "Bivariate relationship linearity, strength and direction", channel: "Khan Academy", duration: "8:12", youtubeId: "30LcZqRfPRY", covers: "Reading a scatter plot for direction, strength and whether the pattern is a line." },
    { id: "pa-scatter-association-v2", title: "Studying, shoe size, and test scores scatter plots", channel: "Khan Academy", duration: "2:26", youtubeId: "Jpbm5YgciqI", covers: "Everyday scatter plots and what each pattern says about the two things measured." },
  ],
  "pa-line-of-fit": [
    { id: "pa-line-of-fit-v1", title: "Fitting a line to data", channel: "Khan Academy", duration: "7:47", youtubeId: "OhUkMQtBGmE", covers: "Drawing a line through a scatter plot and using it to predict." },
    { id: "pa-line-of-fit-v2", title: "Interpreting slope and y-intercept", channel: "Khan Academy", duration: "2:26", youtubeId: "PrjV4zv8Xck", covers: "What the slope and y-intercept of a line of fit mean in the situation." },
  ],
  "pa-two-way-tables": [
    { id: "pa-two-way-tables-v1", title: "Interpreting two-way tables", channel: "Khan Academy", duration: "1:43", youtubeId: "MarqSlyz-lU", covers: "Reading counts and totals from a two-way table." },
    { id: "pa-two-way-tables-v2", title: "Two-way frequency tables and Venn diagrams", channel: "Khan Academy", duration: "6:22", youtubeId: "l5MrtV7ZN88", covers: "Filling in and using a two-way frequency table to answer questions about groups." },
  ],
};
