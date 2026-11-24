import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-rigid-motions": [
    { id: "geo-rigid-motions-v1", title: "Rotation & Reflection Rules", channel: "Mario's Math Tutoring", duration: "4:55", youtubeId: "zyHyhf78T4Y", covers: "Reflecting a point over the x-axis, the y-axis and y = x, and the rotation rules for 90, 180 and 270 degrees about the origin." },
    { id: "geo-rigid-motions-v2", title: "Example translating points", channel: "Khan Academy", duration: "3:50", youtubeId: "SxxzfojT1Pw", covers: "Translating a point by adding to x and y, written as (x plus a, y plus b), and plotting where it lands." },
    { id: "geo-rigid-motions-v3", title: "Reflecting over y=-x", channel: "Khan Academy", duration: "4:04", youtubeId: "EydeoSJ3248", covers: "Reflecting the points of a figure over the line y = -x and describing the rule in coordinate notation." },
    { id: "geo-rigid-motions-v4", title: "Composition of Reflections over 2 Parallel Lines", channel: "Mario's Math Tutoring", duration: "1:54", youtubeId: "y1hz3okGvxM", covers: "Reflecting a figure over two parallel lines in a row gives a translation, the single move that does the same job." },
  ],
  "geo-symmetry": [
    { id: "geo-symmetry-v1", title: "How to Identify and Calculate Rotational Symmetry", channel: "Mario's Math Tutoring", duration: "2:43", youtubeId: "ygB9QbbaM-I", covers: "Finding the smallest turn that matches a hexagon, a square and a triangle to themselves, and why a full 360 degrees does not count." },
    { id: "geo-symmetry-v2", title: "Intro to Symmetry (Part 1)", channel: "Math with Mr. J", duration: "3:37", youtubeId: "dAqDwuHOi4g", covers: "Testing fold lines on a triangle, a rectangle and an oval, and counting lines of symmetry where the halves match exactly." },
    { id: "geo-symmetry-v3", title: "Symmetry", channel: "Math Antics", duration: "11:44", youtubeId: "QHq3CSoal0I", covers: "Lines of symmetry of regular polygons such as the triangle and square, the circle with endless lines, and the angle of rotation." },
  ],
  "geo-angle-proofs": [
    { id: "geo-angle-proofs-v1", title: "Solve for x and y using vertical angles and linear pair", channel: "Brian McLogan", duration: "2:07", youtubeId: "UIxjq5OGwz0", covers: "Setting vertical angles equal and linear pairs equal to 180 degrees to solve for x and y." },
    { id: "geo-angle-proofs-v2", title: "Solving for x Using Two Parallel Lines and a Transversal", channel: "Brian McLogan", duration: "3:52", youtubeId: "bwMFYBlPcFM", covers: "Using corresponding and alternate interior angles of parallel lines to write and solve an equation for x." },
    { id: "geo-angle-proofs-v3", title: "How To Calculate The Interior Angles and Exterior Angles of a Regular Polygon", channel: "The Organic Chemistry Tutor", duration: "13:13", youtubeId: "OEzEo4XqzJQ", covers: "The interior angle sum 180(n - 2), each angle of a regular polygon, and each exterior angle as 360 divided by n." },
    { id: "geo-angle-proofs-v4", title: "Find the number of sides of a regular polygon, given the measure of one interior angle", channel: "Brian McLogan", duration: "2:37", youtubeId: "nlpH0QgK_gg", covers: "Setting the interior angle formula for a regular polygon equal to the given angle and solving for the number of sides n." },
  ],
};
