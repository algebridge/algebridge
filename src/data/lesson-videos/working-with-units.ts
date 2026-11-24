import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "unit-basics": [
    { id: "unit-basics-v1", title: "Unit conversion word problem: yards to inches", channel: "Khan Academy", duration: "5:48", youtubeId: "jFSenp9ueaI", covers: "Converting one length unit to another with a conversion factor, such as yards to inches." },
    { id: "unit-basics-v2", title: "How To Convert Miles Per Hour To Feet Per Second", channel: "The Organic Chemistry Tutor", duration: "5:57", youtubeId: "SR8rwnzKKq0", covers: "Converting a speed such as miles per hour to feet per second by chaining conversion factors." },
  ],
  "dimensional-analysis": [
    { id: "dimensional-analysis-v1", title: "Treating units algebraically and dimensional analysis", channel: "Khan Academy", duration: "6:29", youtubeId: "hIAdCTNi1S8", covers: "Treating units like numbers that cancel, so you can chain conversion factors in a row." },
    { id: "dimensional-analysis-v2", title: "How To Convert From Km/hr to m/s and m/s to Km/hr", channel: "The Organic Chemistry Tutor", duration: "10:43", youtubeId: "AMGRQR_ANCU", covers: "Converting rates like km per hour to meters per second by cancelling units step by step." },
  ],
  "unit-word-problems": [
    { id: "unit-word-problems-v1", title: "Unit conversion word problem: roadtrip", channel: "Khan Academy", duration: "3:47", youtubeId: "xpzt0wqMT6Y", covers: "A road trip word problem that uses unit rates and unit conversion together." },
  ],
};
