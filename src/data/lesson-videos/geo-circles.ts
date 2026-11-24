import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-circle-angles": [
    { id: "geo-circle-angles-v1", title: "Circle Theorems involving Angle Measures, Inscribed Angles, Intersecting Chords, Secants & Tangents", channel: "Mario's Math Tutoring", duration: "5:30", youtubeId: "XckhcRlr4w8", covers: "A central angle equals its arc and an inscribed angle is half its arc, worked on numeric examples." },
    { id: "geo-circle-angles-v2", title: "Inscribed quadrilaterals proof", channel: "Khan Academy", duration: "3:55", youtubeId: "LGnL17ESs3Q", covers: "Why opposite angles of a quadrilateral inscribed in a circle add to 180 degrees, using half the arc each angle sees." },
    { id: "geo-circle-angles-v3", title: "Example with tangent and radius", channel: "Khan Academy", duration: "2:33", youtubeId: "KjQ1KN5GgoE", covers: "A tangent meets the radius at a right angle, so the Pythagorean theorem finds a missing tangent length." },
    { id: "geo-circle-angles-v4", title: "Inscribed shapes: angle subtended by diameter", channel: "Khan Academy", duration: "5:48", youtubeId: "pCLGpRaJfJ8", covers: "An angle drawn from the two ends of a diameter to the circle is always 90 degrees, shown step by step." },
  ],
  "geo-arcs-sectors": [
    { id: "geo-arcs-sectors-v1", title: "Arc Length and Sector Area: The Complete Guide (6 Examples!)", channel: "Mario's Math Tutoring", duration: "10:45", youtubeId: "hhkW5nW2tJY", covers: "Arc length and sector area as a fraction of the circle, and solving for the radius or central angle from a given arc or area." },
  ],
  "geo-radians": [
    { id: "geo-radians-v1", title: "Converting From Degrees to Radians and Radians to Degrees", channel: "Mario's Math Tutoring", duration: "3:50", youtubeId: "tX6mkpnb_to", covers: "Converting degrees to radians and back by multiplying by pi over 180 or 180 over pi, with fractions reduced." },
    { id: "geo-radians-v2", title: "Example: Radian measure and arc length", channel: "Khan Academy", duration: "3:29", youtubeId: "axGgnXyuiTg", covers: "A radian angle is arc length divided by radius, so arc length is radius times the angle in radians." },
    { id: "geo-radians-v3", title: "Area of a Sector How to Find (Formula Radians)", channel: "Mario's Math Tutoring", duration: "1:40", youtubeId: "8-Co_nx7gUg", covers: "Sector area is one half r squared times the angle in radians, worked with a radius of 4 and an angle of pi over 6." },
    { id: "geo-radians-v4", title: "Radians as ratio of arc length to radius", channel: "Khan Academy", duration: "6:40", youtubeId: "9qrx0aqyhS8", covers: "A radian measure is arc length divided by radius, used to work back to the angle from an arc and a radius." },
  ],
};
