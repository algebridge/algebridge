import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-parallelogram-triangle-area": [
    { id: "p6-parallelogram-triangle-area-v1", title: "Grade 6 Math: Area of a Parallelogram and a Triangle", channel: "Virtual Elementary School", duration: "2:15", youtubeId: "l9ZagUlu8T4", covers: "The area of a parallelogram is base times height, and a triangle is half of a parallelogram, so its area is base times height divided by 2." },
  ],
  "p6-polygon-area": [
    { id: "p6-polygon-area-v1", title: "Finding area by breaking up the shape", channel: "Khan Academy", duration: "5:15", youtubeId: "loAA3TCNAvU", covers: "Finding the area of an odd shape by splitting it into triangles and a rectangle, working out the missing lengths, then adding the areas." },
  ],
  "p6-surface-area": [
    { id: "p6-surface-area-v1", title: "Finding surface area using net", channel: "Khan Academy", duration: "3:33", youtubeId: "mtMNvnm71Z0", covers: "Unfolding a triangular prism into a net, finding the area of each face, and adding them to get the surface area." },
  ],
};
