import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "exponent-rules": [
    { id: "exponent-rules-v1", title: "Algebra Basics: Laws Of Exponents", channel: "Math Antics", duration: "13:46", youtubeId: "LkhPRz7Hocg", covers: "Product, quotient, power and negative exponent rules worked on numbers and on variable expressions like x squared to the third." },
  ],
  "negative-fractional-exponents": [
    { id: "negative-fractional-exponents-v1", title: "Negative fractional exponent examples", channel: "Khan Academy", duration: "3:01", youtubeId: "tn53EdOr6Rw", covers: "Evaluating bases with fractional and negative fractional exponents such as 9 to the 1/2 and −27 to the −1/3." },
    { id: "negative-fractional-exponents-v2", title: "Introduction to negative exponents", channel: "Khan Academy", duration: "5:23", youtubeId: "PYd99ItlLEc", covers: "Why 3 to the −2 equals 1 over 3 squared, from keeping the add-the-exponents rule true." },
  ],
  "rational-exponents-evaluate": [
    { id: "rational-exponents-evaluate-v1", title: "Fractional exponents with numerators other than 1", channel: "Khan Academy", duration: "5:53", youtubeId: "S34NM0Po0eA", covers: "Evaluating 64 to the 2/3 by taking the cube root and then squaring, and fractional powers of fractions." },
    { id: "rational-exponents-evaluate-v2", title: "How to Convert Rational Exponents to Radical Form & Evaluate", channel: "Mario's Math Tutoring", duration: "13:26", youtubeId: "B5DTsB1dOoE", covers: "Twelve examples: the numerator is the power and the denominator is the root, rewriting as a radical and evaluating, plus negative exponents." },
  ],
  "scientific-notation": [
    { id: "scientific-notation-v1", title: "Scientific Notation", channel: "Math Antics", duration: "14:28", youtubeId: "bXkewQ7WEdI", covers: "Writing big and small numbers in scientific notation, order of magnitude, and converting back to regular form." },
    { id: "scientific-notation-v2", title: "Multiplying three numbers in scientific notation", channel: "Khan Academy", duration: "7:35", youtubeId: "67jn5Zv-myg", covers: "Multiplying numbers in scientific notation by multiplying the decimals and adding the powers of 10, then fixing the form." },
  ],
  "simplifying-radicals": [
    { id: "simplifying-radicals-v1", title: "Simplifying Radicals Easy Method", channel: "Mario's Math Tutoring", duration: "3:41", youtubeId: "u2Z1hoXSrXk", covers: "Simplifying square roots with a factor tree by pulling out pairs, plus a cube root example." },
    { id: "simplifying-radicals-v2", title: "Adding and simplifying radicals", channel: "Khan Academy", duration: "4:41", youtubeId: "egNq4tSfi1I", covers: "Simplifying radicals with variables and then adding like radicals." },
  ],
  "nth-roots": [
    { id: "nth-roots-v1", title: "Simplifying cube roots", channel: "Khan Academy", duration: "5:24", youtubeId: "c-wtvEdEoVs", covers: "Simplifying a cube root with variables by pulling out groups of three factors." },
    { id: "nth-roots-v2", title: "Cube root of a non-perfect cube", channel: "Khan Academy", duration: "4:50", youtubeId: "8y7xP4zz0UY", covers: "Factoring a number under a cube root into primes to find its cube root or simplify it." },
  ],
  "radical-equations": [
    { id: "radical-equations-v1", title: "Solving radical equations", channel: "Khan Academy", duration: "3:11", youtubeId: "pFFoAGIEyJc", covers: "Isolating the square root, squaring both sides, solving, and checking the answer in the original equation." },
    { id: "radical-equations-v2", title: "Extraneous solutions to radical equations", channel: "Khan Academy", duration: "11:09", youtubeId: "711pdW8TbbY", covers: "Why squaring can add a false solution and how checking in the original equation rules it out." },
  ],
};
