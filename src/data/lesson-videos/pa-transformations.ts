import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-transform-points": [
    { id: "pa-transform-points-v1", title: "Intro to Transformations", channel: "Math with Mr. J", duration: "7:18", youtubeId: "vAn73og2cwI", start: 37, end: 124, covers: "What a slide is, moving a figure without turning it, with the original (pre-image) and the moved copy (image)." },
    { id: "pa-transform-points-v2", title: "Reflecting points across horizontal and vertical lines", channel: "Khan Academy", duration: "3:45", youtubeId: "F77xiSlCehI", start: 64, end: 224, covers: "Flipping points over the x-axis and y-axis, and which coordinate changes sign." },
    { id: "pa-transform-points-v3", title: "Rotation Rules in Geometry 90, 180, 270", channel: "Mario's Math Tutoring", duration: "8:57", youtubeId: "ZFNSuEl13Xs", start: 37, end: 210, covers: "Turning points about the origin by 90, 180 and 270 degrees with the coordinate rules, and clockwise turns." },
  ],
  "pa-angle-relationships": [
    { id: "pa-angle-relationships-v1", title: "Parallel Lines Cut by a Transversal & Angle Relationships!", channel: "Mashup Math", duration: "9:22", youtubeId: "5PcMbN46NMA", start: 123, end: 240, covers: "When a line crosses parallel lines, corresponding angles are equal and so are vertical angles, which gives every angle at the crossings." },
    { id: "pa-angle-relationships-v3", title: "Solve with Supplementary, Complementary and Vertical Angles", channel: "Brian McLogan", duration: "9:03", youtubeId: "ZLuNO8l5Ga8", end: 332, covers: "Setting up and solving an equation for x when angles are supplementary (a straight line), complementary (a right angle) or vertical (equal)." },
  ],
  "pa-triangle-angles": [
    { id: "pa-triangle-angles-v1", title: "Triangle angle example 1", channel: "Khan Academy", duration: "6:03", youtubeId: "hmj3_zbz2eg", start: 61, end: 128, covers: "Using the three angles of a triangle adding to 180 degrees to find a missing angle." },
    { id: "pa-triangle-angles-v2", title: "Exterior Angle Theorem For Triangles, Practice Problems", channel: "The Organic Chemistry Tutor", duration: "12:40", youtubeId: "ndqxxAUDF5Y", start: 153, end: 337, covers: "The exterior angle equals the two far inside angles added, with an equation example that solves for x." },
    { id: "pa-triangle-angles-v3", title: "Given a ratio of angles for a triangle find the actual measurement", channel: "Brian McLogan", duration: "4:09", youtubeId: "evL9lI0QDbw", start: 123, end: 243, covers: "Writing triangle angles in a ratio as multiples of x, adding to 180 and solving for the actual angles." },
  ],
};
