import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-cross-sections": [
    { id: "geo-cross-sections-v1", title: "Rotating 2D shapes in 3D", channel: "Khan Academy", duration: "4:11", youtubeId: "vdpyWeiHXmU", start: 36, end: 216, covers: "Spinning a flat right triangle around a line through one of its legs to see that it sweeps out a cone." },
    { id: "geo-cross-sections-v2", title: "Slice a rectangular pyramid", channel: "Khan Academy", duration: "3:30", youtubeId: "hoa1RBk4dTo", start: 122, end: 210, covers: "A vertical cut through a rectangular pyramid, picturing where the blade enters and leaves to see the flat face is a trapezoid." },
    { id: "geo-cross-sections-v3", title: "Ways to cut a cube", channel: "Khan Academy", duration: "7:22", youtubeId: "aSokFEpoJFM", start: 184, end: 390, covers: "Slicing a cube with a flat plane to get a triangle, a pentagon and a hexagon, by how many faces the cut crosses." },
  ],
  "geo-volume": [
    { id: "geo-volume-v1", title: "Volume of a Cone and Pyramid, How to Find (Formula)", channel: "Mario's Math Tutoring", duration: "2:59", youtubeId: "TDXSE4s9b84", covers: "Volume of a pyramid and a cone as one third of base area times the perpendicular height, ignoring the slant height, with a cone worked out." },
    { id: "geo-volume-v2", title: "How To Calculate The Height of a Cylinder Given The Volume, Radius, & Diameter", channel: "The Organic Chemistry Tutor", duration: "5:06", youtubeId: "4ToK1gWJLqY", start: 37, end: 154, covers: "Cylinder volume as pi r squared times h, then solving for the missing height by dividing the volume by the base area." },
    { id: "geo-volume-v3", title: "How volume changes from changing dimensions", channel: "Khan Academy", duration: "4:16", youtubeId: "IShaLZ8CMXY", start: 153, end: 256, covers: "What happens to a prism's volume when two dimensions are doubled, and when every dimension is doubled or halved." },
    { id: "geo-volume-v4", title: "Cavalieri's principle in 3D", channel: "Khan Academy", duration: "4:56", youtubeId: "2TDFtCKMoKk", start: 94, end: 150, covers: "Solids with equal heights and equal cross section areas at every level have equal volumes, even when one leans." },
  ],
  "geo-spheres-density": [
    { id: "geo-spheres-density-v1", title: "Volume and Surface Area of a Sphere Formula, Examples, Word Problems, Geometry", channel: "The Organic Chemistry Tutor", duration: "11:08", youtubeId: "EbiwNnyDUoM", start: 214, end: 330, covers: "Working backward from a sphere's volume to its radius: multiply out the fraction, then take a cube root." },
    { id: "geo-spheres-density-v2", title: "Volume of a Composite Shape", channel: "Khan Academy", duration: "7:13", youtubeId: "Q9vYvyvDzI8", start: 250, end: 433, covers: "Adding the volume of a pyramid on top to the volume of a prism below, using the pyramid's true height." },
    { id: "geo-spheres-density-v4", title: "Volume density", channel: "Khan Academy", duration: "4:03", youtubeId: "QoKiCWCsSCo", start: 67, end: 240, covers: "Sphere volume 4/3 pi r cubed from a diameter, then density as mass divided by that volume." },
  ],
};
