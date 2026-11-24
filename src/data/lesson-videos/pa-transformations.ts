import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-transform-points": [
    { id: "pa-transform-points-v1", title: "Intro to Transformations", channel: "Math with Mr. J", duration: "7:18", youtubeId: "vAn73og2cwI", covers: "What a slide, a flip and a turn are, with the original (pre-image) and the moved copy (image)." },
    { id: "pa-transform-points-v2", title: "Reflecting points across horizontal and vertical lines", channel: "Khan Academy", duration: "3:45", youtubeId: "F77xiSlCehI", covers: "Flipping points over the x-axis and y-axis, and which coordinate changes sign." },
    { id: "pa-transform-points-v3", title: "Rotation Rules in Geometry 90, 180, 270", channel: "Mario's Math Tutoring", duration: "8:57", youtubeId: "ZFNSuEl13Xs", covers: "Turning points about the origin by 90, 180 and 270 degrees with the coordinate rules." },
  ],
  "pa-angle-relationships": [
    { id: "pa-angle-relationships-v1", title: "Parallel Lines Cut by a Transversal & Angle Relationships!", channel: "Mashup Math", duration: "9:22", youtubeId: "5PcMbN46NMA", covers: "Alternate interior, alternate exterior, corresponding and vertical angles when a line crosses parallel lines." },
    { id: "pa-angle-relationships-v2", title: "Complementary Angles & Supplementary Angles", channel: "Math with Mr. J", duration: "4:48", youtubeId: "Qpq_XEeBBZw", covers: "Complementary angles make 90 degrees and supplementary angles make 180 degrees, with find-the-missing-angle examples." },
    { id: "pa-angle-relationships-v3", title: "Solve with Supplementary, Complementary and Vertical Angles", channel: "Brian McLogan", duration: "9:03", youtubeId: "ZLuNO8l5Ga8", covers: "Setting up and solving an equation for x when angles are supplementary, complementary or vertical." },
  ],
  "pa-triangle-angles": [
    { id: "pa-triangle-angles-v1", title: "Triangle angle example 1", channel: "Khan Academy", duration: "6:03", youtubeId: "hmj3_zbz2eg", covers: "Using the three angles of a triangle adding to 180 degrees to find a missing angle." },
    { id: "pa-triangle-angles-v2", title: "Exterior Angle Theorem For Triangles, Practice Problems", channel: "The Organic Chemistry Tutor", duration: "12:40", youtubeId: "ndqxxAUDF5Y", covers: "The exterior angle equals the two far inside angles added, with equation practice." },
    { id: "pa-triangle-angles-v3", title: "Given a ratio of angles for a triangle find the actual measurement", channel: "Brian McLogan", duration: "4:09", youtubeId: "evL9lI0QDbw", covers: "Writing triangle angles in a ratio as multiples of x, adding to 180 and solving for the actual angles." },
  ],
};
