import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-congruence-criteria": [
    { id: "geo-congruence-criteria-v2", title: "Triangle Congruence Theorems Explained: ASA, AAS, HL", channel: "Mashup Math", duration: "7:24", youtubeId: "vGuiy7NnJlM", start: 96, end: 443, covers: "Why SSS, SAS, ASA, AAS and HL prove triangles congruent, reading the marked parts of two triangles, and why angle-side-side does not work." },
    { id: "geo-congruence-criteria-v3", title: "CPCTC Congruent Triangles Geometry Proof", channel: "Mario's Math Tutoring", duration: "3:53", youtubeId: "lYIr2-kb-lE", start: 124, end: 212, covers: "Proving two triangles congruent by ASA, matching the corresponding parts in order, then concluding two angles are equal by CPCTC." },
  ],
  "geo-triangle-properties": [
    { id: "geo-triangle-properties-v2", title: "Using the Isosceles triangle theorem to find the measure of x", channel: "Brian McLogan", duration: "2:35", youtubeId: "fdr6dmhSZm0", covers: "Setting the base angles of an isosceles triangle equal or adding all three angles to 180 to solve an equation in x." },
    { id: "geo-triangle-properties-v3", title: "Triangle Inequality Theorem Possible Values of x", channel: "Mario's Math Tutoring", duration: "4:28", youtubeId: "RZkOM7jWf7o", start: 0, end: 151, covers: "Any two sides must add to more than the third, checked with numbers and then written as inequalities in x and solved." },
    { id: "geo-triangle-properties-v4", title: "Given an exterior angle determine the missing measure of x", channel: "Brian McLogan", duration: "2:06", youtubeId: "Zi4TckrdByo", covers: "An exterior angle equals the sum of the two far inside angles, written as an equation with expressions in x and solved." },
  ],
  "geo-quadrilaterals": [
    { id: "geo-quadrilaterals-v1", title: "Using the properties of parallelograms to solve for the missing diagonals", channel: "Brian McLogan", duration: "3:04", youtubeId: "DUmzqDM86SE", covers: "Opposite sides and angles of a parallelogram are equal and the diagonals bisect each other, so setting the two halves equal gives equations to solve for x and y." },
    { id: "geo-quadrilaterals-v2", title: "Rectangles Properties of Parallelograms, Special Quadrilaterals", channel: "The Organic Chemistry Tutor", duration: "12:25", youtubeId: "Ov4aTty67A8", start: 94, end: 153, covers: "A rectangle has congruent diagonals that bisect each other, so setting the two diagonal expressions equal solves for x." },
    { id: "geo-quadrilaterals-v3", title: "Quadrilaterals Trapezoids, Parallelograms, Rectangles, Squares, and Rhombuses!", channel: "The Organic Chemistry Tutor", duration: "11:02", youtubeId: "WxqNG1E_pi8", start: 152, end: 244, covers: "What makes a rhombus and a square different from a parallelogram and a rectangle, so a shape can be given its most specific name." },
    { id: "geo-quadrilaterals-v4", title: "Proof: Rhombus diagonals are perpendicular bisectors", channel: "Khan Academy", duration: "4:04", youtubeId: "GDcVdBAnBdU", start: 159, end: 244, covers: "Why the diagonals of a rhombus cross at right angles and cut each other in half, shown with congruent triangles." },
  ],
};
