import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-dilations": [
    { id: "geo-dilations-v1", title: "Dilating algebraically about a point", channel: "Khan Academy", duration: "5:14", youtubeId: "CySwZBgM_j4", covers: "Dilating a triangle by scale factor 2/3 about a center that is not the origin, by shifting, scaling and shifting back." },
    { id: "geo-dilations-v2", title: "Example identifying the center of dilation", channel: "Khan Academy", duration: "2:42", youtubeId: "rDj0WNzp-f8", covers: "Finding the center of dilation from a figure and its image by seeing how far matching points sit from the center." },
  ],
  "geo-similar-triangles": [
    { id: "geo-similar-triangles-v1", title: "Similar Triangles", channel: "The Organic Chemistry Tutor", duration: "11:40", youtubeId: "YiFwvAFk-xs", start: 32, end: 153, covers: "Matching corresponding sides of similar triangles by equal angles, setting up a proportion and solving for the missing side." },
    { id: "geo-similar-triangles-v2", title: "Using the geometric mean to determine the missing parts of a triangle", channel: "Brian McLogan", duration: "6:41", youtubeId: "4TVeYKgLmN8", start: 33, end: 181, covers: "Drawing the altitude to the hypotenuse of a right triangle, spotting the similar triangles it makes and using the geometric mean to find a missing part." },
    { id: "geo-similar-triangles-v3", title: "How do you determine two triangles are similar using angle angle aa", channel: "Brian McLogan", duration: "2:27", youtubeId: "5loJ4gjCEOc", covers: "Showing two triangles are similar when two pairs of angles are congruent." },
    { id: "geo-similar-triangles-v4", title: "How to apply the triangle proportionality theorem to determine the missing side", channel: "Brian McLogan", duration: "1:49", youtubeId: "9vtW_CoBEog", covers: "A line parallel to one side splits the other two sides in proportion, used to find a missing length." },
  ],
  "geo-scale-area-volume": [
    { id: "geo-scale-area-volume-v1", title: "Scale Factors Finding Length, Area, Volume in Similar Figures", channel: "Mario's Math Tutoring", duration: "5:22", youtubeId: "03-G60uEeQs", start: 0, end: 154, covers: "Lengths scale by k, areas by k squared and volumes by k cubed, shown by comparing two similar cubes." },
    { id: "geo-scale-area-volume-v2", title: "Similar Solids Find Volume Given Surface Area", channel: "Mario's Math Tutoring", duration: "4:55", youtubeId: "XInrsVZzgx4", covers: "Turning an area ratio or volume ratio into the scale factor, and cubing the scale factor to find a volume." },
  ],
};
