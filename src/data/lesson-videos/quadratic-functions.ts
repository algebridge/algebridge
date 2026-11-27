import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "graphing-parabolas": [
    { id: "graphing-parabolas-v2", title: "Quadratic Functions, Maximum Height of a Ball", channel: "The Organic Chemistry Tutor", duration: "4:04", youtubeId: "3c0UidfHyxo", covers: "Finding the vertex with x = -b/2a, telling that a negative x^2 term opens down, and reading off the maximum height of a ball." },
    { id: "graphing-parabolas-v3", title: "Graphing a parabola using roots and vertex", channel: "Khan Academy", duration: "4:41", youtubeId: "MQtsRYPx3v0", covers: "Factoring to find where a parabola crosses the x-axis, then putting the vertex halfway between those points.", start: 67, end: 242 },
  ],
  "solving-by-factoring": [
    { id: "solving-by-factoring-v1", title: "How To Solve Quadratic Equations By Factoring", channel: "The Organic Chemistry Tutor", duration: "12:29", youtubeId: "qeByhTF8WEw", covers: "Solving x^2 - 49 = 0 and a trinomial by factoring and setting each factor to zero.", start: 0, end: 242 },
    { id: "solving-by-factoring-v2", title: "Vertical Motion Math Problem", channel: "Mario's Math Tutoring", duration: "4:00", youtubeId: "Lq0-pnjSIQ0", covers: "Setting the height of a thrown ball to zero, factoring by grouping, and keeping the positive time it hits the ground.", start: 62, end: 214 },
    { id: "solving-by-factoring-v3", title: "How to apply factoring to a word problem of a rectangle", channel: "Brian McLogan", duration: "1:08", youtubeId: "8Swa5WkUmAo", covers: "Turning a rectangle area word problem into a trinomial, factoring it into length and width, and finding the sides." },
  ],
  "completing-square": [
    { id: "completing-square-v2", title: "Solving Quadratic Equations By Completing The Square", channel: "The Organic Chemistry Tutor", duration: "7:57", youtubeId: "2MKigAgPZMQ", covers: "Solving x^2 + 4x = 5 by adding half the middle number squared to both sides and taking square roots.", start: 0, end: 127 },
    { id: "completing-square-v1", title: "Completing the square for vertex form", channel: "Khan Academy", duration: "6:14", youtubeId: "02h9yhc7ruc", covers: "Rewriting -3x^2 + 24x - 27 in vertex form by completing the square, then reading the vertex.", start: 0, end: 274 },
  ],
  "quadratic-formula": [
    { id: "quadratic-formula-v1", title: "How To Solve Quadratic Equations Using The Quadratic Formula", channel: "The Organic Chemistry Tutor", duration: "5:55", youtubeId: "IlNAJl36-10", covers: "Solving a quadratic with the quadratic formula, simplifying inside the square root and giving both answers.", start: 0, end: 182 },
    { id: "quadratic-formula-v2", title: "Discriminant for types of solutions for a quadratic", channel: "Khan Academy", duration: "4:36", youtubeId: "1213qW5k55I", covers: "Computing the discriminant b^2 - 4ac for -3x^2 + 5x - 4 = 0 and what its sign says about the number of solutions.", start: 33, end: 276 },
  ],
};
