import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-cross-sections": [
    { id: "geo-cross-sections-v1", title: "Rotating 2D shapes in 3D", channel: "Khan Academy", duration: "4:11", youtubeId: "vdpyWeiHXmU", covers: "Spinning a flat shape around a line to see the solid it makes, worked for a right triangle that turns into a cone." },
    { id: "geo-cross-sections-v2", title: "Slice a rectangular pyramid", channel: "Khan Academy", duration: "3:30", youtubeId: "hoa1RBk4dTo", covers: "Picturing the flat face left by a vertical cut through a rectangular pyramid." },
    { id: "geo-cross-sections-v3", title: "Ways to cut a cube", channel: "Khan Academy", duration: "7:22", youtubeId: "aSokFEpoJFM", covers: "Which flat shapes a cube can show when sliced: square, rectangle, triangle, pentagon and hexagon, by how many faces the cut crosses." },
  ],
  "geo-volume": [
    { id: "geo-volume-v1", title: "Volume of a Cone and Pyramid, How to Find (Formula)", channel: "Mario's Math Tutoring", duration: "2:59", youtubeId: "TDXSE4s9b84", covers: "Volume of a pyramid and a cone as one third of base area times the perpendicular height, ignoring the slant height, with a cone worked out." },
    { id: "geo-volume-v2", title: "How To Calculate The Height of a Cylinder Given The Volume, Radius, & Diameter", channel: "The Organic Chemistry Tutor", duration: "5:06", youtubeId: "4ToK1gWJLqY", covers: "Cylinder volume as pi r squared times h, then solving for a missing height from the volume, with a radius or a diameter given." },
    { id: "geo-volume-v3", title: "How volume changes from changing dimensions", channel: "Khan Academy", duration: "4:16", youtubeId: "IShaLZ8CMXY", covers: "What happens to a prism's volume when one, two or all three dimensions are doubled or halved." },
    { id: "geo-volume-v4", title: "Cavalieri's principle in 3D", channel: "Khan Academy", duration: "4:56", youtubeId: "2TDFtCKMoKk", covers: "Solids with equal heights and equal cross section areas at every level have equal volumes." },
  ],
  "geo-spheres-density": [
    { id: "geo-spheres-density-v1", title: "Volume and Surface Area of a Sphere Formula, Examples, Word Problems, Geometry", channel: "The Organic Chemistry Tutor", duration: "11:08", youtubeId: "EbiwNnyDUoM", covers: "Sphere volume 4/3 pi r cubed from a radius, and working backward from a volume to the radius with a cube root." },
    { id: "geo-spheres-density-v2", title: "Volume of a Composite Shape", channel: "Khan Academy", duration: "7:13", youtubeId: "Q9vYvyvDzI8", covers: "Adding the volumes of the parts of a combined solid, a rectangular prism with a pyramid on top, using the pyramid's true height." },
    { id: "geo-spheres-density-v3", title: "Density equation", channel: "Khan Academy", duration: "6:28", youtubeId: "rW_33U7-8u8", covers: "Density as mass divided by volume, worked from a measured mass and a volume found by water displacement." },
    { id: "geo-spheres-density-v4", title: "Volume density", channel: "Khan Academy", duration: "4:03", youtubeId: "QoKiCWCsSCo", covers: "Density of a stone sphere from its mass, finding the volume from the diameter first and dividing mass by volume." },
  ],
};
