import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "unit-basics": [
    { id: "unit-basics-v1", title: "Unit conversion word problem: yards to inches", channel: "Khan Academy", duration: "5:48", youtubeId: "jFSenp9ueaI", covers: "Converting yards to inches with a conversion factor, including a mixed number like 4 and 1/2 yards." },
    { id: "unit-basics-v2", title: "How To Convert Miles Per Hour To Feet Per Second", channel: "The Organic Chemistry Tutor", duration: "5:57", youtubeId: "SR8rwnzKKq0", covers: "Choosing which side of each conversion factor goes on top to turn miles per hour into feet per second." },
    { id: "unit-basics-v3", title: "Square Meters to Square Feet Unit Conversion", channel: "The Organic Chemistry Tutor", duration: "5:28", youtubeId: "emjvTzpWB30", covers: "Converting square units by squaring the conversion factor, for example square meters to square feet." },
  ],
  "dimensional-analysis": [
    { id: "dimensional-analysis-v1", title: "Treating units algebraically and dimensional analysis", channel: "Khan Academy", duration: "6:29", youtubeId: "hIAdCTNi1S8", covers: "Treating units like numbers that cancel: a speed times a time, chained with factors like 1 km = 1000 m." },
    { id: "dimensional-analysis-v2", title: "How To Convert From Km/hr to m/s and m/s to Km/hr", channel: "The Organic Chemistry Tutor", duration: "10:43", youtubeId: "AMGRQR_ANCU", covers: "Converting km per hour to meters per second and back by chaining factors for distance and time and cancelling units." },
  ],
  "unit-word-problems": [
    { id: "unit-word-problems-v1", title: "Unit conversion word problem: roadtrip", channel: "Khan Academy", duration: "3:47", youtubeId: "xpzt0wqMT6Y", covers: "Miles per gallon and price per gallon: cancelling units to find gallons used and the cost of a 400 mile trip." },
    { id: "unit-word-problems-v2", title: "Rate problems", channel: "Khan Academy", duration: "4:30", youtubeId: "fpjXtpg_isc", covers: "Finding a unit rate, such as cars washed per day, and scaling it to a new amount of time." },
    { id: "unit-word-problems-v3", title: "Formulas and units: Comparing rates", channel: "Khan Academy", duration: "3:41", youtubeId: "IuvsQjW1qa4", covers: "Comparing two rates by converting both to the same units, such as centimeters per week and millimeters per week." },
  ],
};
