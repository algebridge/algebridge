import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-rigid-motions": [
    { id: "geo-rigid-motions-v1", title: "Rotation & Reflection Rules", channel: "Mario's Math Tutoring", duration: "6:22", youtubeId: "zyHyhf78T4Y", start: 32, end: 301, covers: "Reflecting a point over the x-axis, the y-axis and the lines y = x and y = -x, then the rotation rules for 90, 180 and 270 degrees about the origin." },
    { id: "geo-rigid-motions-v2", title: "Example translating points", channel: "Khan Academy", duration: "3:50", youtubeId: "SxxzfojT1Pw", start: 60, end: 121, covers: "Translating a point by adding to x and y, written as (x plus a, y plus b), and testing the rule on a point." },
    { id: "geo-rigid-motions-v4", title: "Composition of Reflections over 2 Parallel Lines", channel: "Mario's Math Tutoring", duration: "1:54", youtubeId: "y1hz3okGvxM", covers: "Reflecting a figure over two parallel lines in a row gives a translation, the single move that does the same job." },
  ],
  "geo-symmetry": [
    { id: "geo-symmetry-v1", title: "How to Identify and Calculate Rotational Symmetry", channel: "Mario's Math Tutoring", duration: "2:43", youtubeId: "ygB9QbbaM-I", start: 0, end: 151, covers: "Finding the smallest turn that matches a hexagon, a square and a triangle to themselves, and why a full 360 degrees does not count." },
    { id: "geo-symmetry-v3", title: "Symmetry", channel: "Math Antics", duration: "11:44", youtubeId: "QHq3CSoal0I", start: 300, end: 513, covers: "Lines of symmetry of regular polygons like the triangle and square, and the order and angle of rotation, which is 360 divided by the number of sides." },
  ],
  "geo-angle-proofs": [
    { id: "geo-angle-proofs-v1", title: "Solve for x and y using vertical angles and linear pair", channel: "Brian McLogan", duration: "2:07", youtubeId: "UIxjq5OGwz0", covers: "Setting vertical angles equal and linear pairs equal to 180 degrees to solve for x and y." },
    { id: "geo-angle-proofs-v2", title: "Solving for x Using Two Parallel Lines and a Transversal", channel: "Brian McLogan", duration: "3:52", youtubeId: "bwMFYBlPcFM", start: 91, end: 218, covers: "Using corresponding angles of parallel lines, with vertical angles to move between them, to write and solve an equation for x." },
    { id: "geo-angle-proofs-v3", title: "How To Calculate The Interior Angles and Exterior Angles of a Regular Polygon", channel: "The Organic Chemistry Tutor", duration: "13:13", youtubeId: "OEzEo4XqzJQ", start: 61, end: 245, covers: "The interior angle sum 180(n - 2), each angle of a regular polygon, and each exterior angle as 360 divided by n." },
  ],
};
