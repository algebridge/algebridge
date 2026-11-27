import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "unit-basics": [
    { id: "unit-basics-v1", title: "Unit conversion word problem: yards to inches", channel: "Khan Academy", duration: "5:48", youtubeId: "jFSenp9ueaI", covers: "Turning yards into inches by chaining conversion factors so the units cancel, with 1 yard = 3 feet = 36 inches.", start: 0, end: 91 },
    { id: "unit-basics-v2", title: "How To Convert Miles Per Hour To Feet Per Second", channel: "The Organic Chemistry Tutor", duration: "5:57", youtubeId: "SR8rwnzKKq0", covers: "Choosing which side of each conversion factor goes on top to turn 45 miles per hour into feet per second.", start: 0, end: 214 },
    { id: "unit-basics-v3", title: "Square Meters to Square Feet Unit Conversion", channel: "The Organic Chemistry Tutor", duration: "5:28", youtubeId: "emjvTzpWB30", covers: "Converting square units by squaring the conversion factor, for example square meters to square feet.", start: 0, end: 156 },
  ],
  "dimensional-analysis": [
    { id: "dimensional-analysis-v1", title: "Treating units algebraically and dimensional analysis", channel: "Khan Academy", duration: "6:29", youtubeId: "hIAdCTNi1S8", covers: "Treating units like numbers that cancel: a speed times a time, then fixing the units with a factor like 3600 seconds per hour.", start: 33, end: 186 },
    { id: "dimensional-analysis-v2", title: "How To Convert From Km/hr to m/s and m/s to Km/hr", channel: "The Organic Chemistry Tutor", duration: "10:43", youtubeId: "AMGRQR_ANCU", covers: "Converting km per hour to meters per second by chaining factors for distance and time and cancelling units.", start: 60, end: 246 },
  ],
  "unit-word-problems": [
    { id: "unit-word-problems-v1", title: "Unit conversion word problem: roadtrip", channel: "Khan Academy", duration: "3:47", youtubeId: "xpzt0wqMT6Y", covers: "Miles per gallon: cancelling units to find the gallons a 400 mile trip uses, with a reality check on the answer.", start: 0, end: 182 },
    { id: "unit-word-problems-v2", title: "Rate problems", channel: "Khan Academy", duration: "4:30", youtubeId: "fpjXtpg_isc", covers: "Finding a unit rate, such as cars washed per day or price per item, and scaling it to a new amount.", start: 0, end: 240 },
  ],
};
