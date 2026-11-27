import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-special-right-triangles": [
    { id: "geo-special-right-triangles-v1", title: "Special Right Triangles 30-60-90 & 45-45-90 (3 Easy Methods Explained)", channel: "Mario's Math Tutoring", duration: "9:41", youtubeId: "-l1xwn7zNZ4", start: 0, end: 455, covers: "Finding any side of a 30 60 90 triangle and of a 45 45 90 triangle by proportion, by equation and by the shortcut of multiplying or dividing by root 2 or root 3." },
  ],
  "geo-trig-ratios": [
    { id: "geo-trig-ratios-v1", title: "Basic trigonometry", channel: "Khan Academy", duration: "9:17", youtubeId: "Jsiy4TxgIME", start: 124, end: 303, covers: "Naming opposite, adjacent and hypotenuse and writing sin, cos and tan with SOH CAH TOA from a right triangle with sides 3, 4, 5." },
    { id: "geo-trig-ratios-v2", title: "Sine and cosine of complements example", channel: "Khan Academy", duration: "4:05", youtubeId: "yiH6GoscimY", start: 63, end: 213, covers: "Why the sine of an angle equals the cosine of its complement, used to rewrite sin of one angle as cos of 90 minus that angle." },
    { id: "geo-trig-ratios-v3", title: "Evaluate trig functions using a right triangle and given the sin", channel: "Brian McLogan", duration: "5:07", youtubeId: "_cCM4VMNKo8", start: 35, end: 181, covers: "Given sine as a ratio, drawing the right triangle, finding the missing side with the Pythagorean theorem and writing cosine and tangent." },
  ],
  "geo-solving-right-triangles": [
    { id: "geo-solving-right-triangles-v1", title: "Solve a Right Triangle by Finding Missing Sides and Angles", channel: "Mario's Math Tutoring", duration: "9:52", youtubeId: "Fq76aHgp_uk", start: 31, end: 332, covers: "Picking sin, cos or tan to find a missing leg or hypotenuse from an angle and one side, and using inverse tan to find a missing angle." },
    { id: "geo-solving-right-triangles-v2", title: "Angle of Elevation and Depression Word Problems Trigonometry, Finding Sides, Angles, Right Triangles", channel: "The Organic Chemistry Tutor", duration: "10:33", youtubeId: "uyKvSe6Ltgs", start: 35, end: 218, covers: "Angle of elevation and depression: draw the horizontal and the right triangle, then use tan to find a height." },
  ],
};
