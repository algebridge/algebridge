import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-probability-basics": [
    { id: "geo-probability-basics-v1", title: "Probability of Complementary Events & Sample Space", channel: "The Organic Chemistry Tutor", duration: "5:47", youtubeId: "0T-CaQCiSf4", covers: "Listing a sample space, probability as favorable over total, and the complement rule with a marble example." },
    { id: "geo-probability-basics-v2", title: "The Fundamental Counting Principle", channel: "The Organic Chemistry Tutor", duration: "9:05", youtubeId: "3lmEqp8VhAU", start: 0, end: 91, covers: "Counting outcomes by multiplying the number of choices at each step, shown with an outfit of pants, shirts and boots." },
  ],
  "geo-conditional-probability": [
    { id: "geo-conditional-probability-v1", title: "Calculating conditional probability", channel: "Khan Academy", duration: "6:42", youtubeId: "6xPkG2pA-TU", start: 150, end: 367, covers: "Finding P(B given A) from P(A and B) divided by P(A), and P(A and B) as P(B given A) times P(A)." },
    { id: "geo-conditional-probability-v2", title: "Probability - Independent and Dependent Events", channel: "The Organic Chemistry Tutor", duration: "10:11", youtubeId: "lWAdPyvm400", start: 276, end: 361, covers: "Drawing a marble and not putting it back: the second draw has one fewer marble, so its chance changes." },
    { id: "geo-conditional-probability-v3", title: "How to find the conditional probability from a contingency table", channel: "Brian McLogan", duration: "2:31", youtubeId: "Q33JGBJewGc", covers: "Reading a two-way table: the given group becomes the total and the matching cell is the count." },
  ],
  "geo-independence-addition": [
    { id: "geo-independence-addition-v1", title: "Multiplication & Addition Rule, Mutually Exclusive & Independent Events", channel: "The Organic Chemistry Tutor", duration: "10:01", youtubeId: "94AmzeR9n2w", start: 302, end: 600, covers: "A worked example: the multiplication rule, the addition rule with overlap, and tests for independent and mutually exclusive events." },
    { id: "geo-independence-addition-v2", title: "Conditional probability and independence", channel: "Khan Academy", duration: "4:07", youtubeId: "pIfpHdGVwLU", start: 91, end: 247, covers: "Checking independence from a two way table by comparing P(A) with P(A given B)." },
  ],
};
