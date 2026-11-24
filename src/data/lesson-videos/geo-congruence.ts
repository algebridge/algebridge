import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-congruence-criteria": [
    { id: "geo-congruence-criteria-v1", title: "Other triangle congruence postulates", channel: "Khan Academy", duration: "13:28", youtubeId: "8Ld8Csu4sEs", covers: "Why SSS, SAS, ASA and AAS prove triangles congruent while angle-angle-angle does not, by trying to build different triangles." },
    { id: "geo-congruence-criteria-v2", title: "Triangle Congruence Theorems Explained: ASA, AAS, HL", channel: "Mashup Math", duration: "7:24", youtubeId: "vGuiy7NnJlM", covers: "Reading the marked parts of two triangles to pick ASA, AAS or HL, including the right-triangle hypotenuse and leg case." },
    { id: "geo-congruence-criteria-v3", title: "CPCTC Congruent Triangles Geometry Proof", channel: "Mario's Math Tutoring", duration: "3:53", youtubeId: "lYIr2-kb-lE", covers: "Proving two triangles congruent by ASA, then using corresponding parts of congruent triangles to conclude two angles match." },
  ],
  "geo-triangle-properties": [
    { id: "geo-triangle-properties-v1", title: "Congruent legs and base angles of isosceles triangles", channel: "Khan Academy", duration: "9:03", youtubeId: "7UISwx2Mr4c", covers: "Why the base angles of an isosceles triangle are equal, shown by splitting it into two congruent triangles." },
    { id: "geo-triangle-properties-v2", title: "Using the Isosceles triangle theorem to find the measure of x", channel: "Brian McLogan", duration: "2:35", youtubeId: "fdr6dmhSZm0", covers: "Setting the base angles of an isosceles triangle equal or adding all three angles to 180 to solve an equation in x." },
    { id: "geo-triangle-properties-v3", title: "Triangle Inequality Theorem Possible Values of x", channel: "Mario's Math Tutoring", duration: "4:28", youtubeId: "RZkOM7jWf7o", covers: "Any two sides must add to more than the third, written as three inequalities with expressions in x and solved to give the range of x." },
    { id: "geo-triangle-properties-v4", title: "Given an exterior angle determine the missing measure of x", channel: "Brian McLogan", duration: "2:06", youtubeId: "Zi4TckrdByo", covers: "An exterior angle equals the sum of the two far inside angles, written as an equation with expressions in x and solved." },
  ],
  "geo-quadrilaterals": [
    { id: "geo-quadrilaterals-v1", title: "Using the properties of parallelograms to solve for the missing diagonals", channel: "Brian McLogan", duration: "3:04", youtubeId: "DUmzqDM86SE", covers: "Opposite sides and angles of a parallelogram are equal and the diagonals bisect each other, so setting the two halves equal gives equations to solve for x and y." },
    { id: "geo-quadrilaterals-v2", title: "Rectangles Properties of Parallelograms, Special Quadrilaterals", channel: "The Organic Chemistry Tutor", duration: "12:25", youtubeId: "Ov4aTty67A8", covers: "A rectangle has four right angles and equal diagonals that bisect each other, with equations in x solved from the diagonal pieces." },
    { id: "geo-quadrilaterals-v3", title: "Quadrilaterals Trapezoids, Parallelograms, Rectangles, Squares, and Rhombuses!", channel: "The Organic Chemistry Tutor", duration: "11:02", youtubeId: "WxqNG1E_pi8", covers: "What makes a parallelogram, rectangle, rhombus and square different, and four angles adding to 360 to solve for x." },
    { id: "geo-quadrilaterals-v4", title: "Proof: Rhombus diagonals are perpendicular bisectors", channel: "Khan Academy", duration: "4:04", youtubeId: "GDcVdBAnBdU", covers: "Why the diagonals of a rhombus cross at right angles and cut each other in half, shown with congruent triangles." },
  ],
};
