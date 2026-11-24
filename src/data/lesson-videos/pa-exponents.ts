import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-exponent-rules": [
    { id: "pa-exponent-rules-v1", title: "Exponent rules part 1", channel: "Khan Academy", duration: "9:43", youtubeId: "kITJ6qH7jS0", covers: "The product, quotient and power rules for exponents." },
    { id: "pa-exponent-rules-v2", title: "Negative exponents", channel: "Khan Academy", duration: "7:14", youtubeId: "JnpqlXN9Whw", covers: "What a negative exponent means and how to evaluate one." },
  ],
  "pa-scientific-notation": [
    { id: "pa-scientific-notation-v1", title: "Scientific notation examples", channel: "Khan Academy", duration: "11:26", youtubeId: "i6lfVUp5RW8", covers: "Writing large and small numbers in scientific notation and back to ordinary numbers." },
  ],
  "pa-sci-notation-operations": [
    { id: "pa-sci-notation-operations-v1", title: "Multiplying and dividing in scientific notation (example)", channel: "Khan Academy", duration: "2:52", youtubeId: "497oIjqRPco", covers: "Multiplying and dividing numbers in scientific notation and fixing the answer's form." },
    { id: "pa-sci-notation-operations-v2", title: "Scientific Notation Addition and Subtraction", channel: "The Organic Chemistry Tutor", duration: "7:06", youtubeId: "XHds0Uf1zHA", covers: "Adding and subtracting numbers in scientific notation." },
  ],
};
