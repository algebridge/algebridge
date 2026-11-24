import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "multiplying-binomials": [
    { id: "multiplying-binomials-v1", title: "Example 1: Multiplying a binomial by a binomial", channel: "Khan Academy", duration: "5:47", youtubeId: "ZMLFfTX615w", covers: "Multiplying two binomials such as (3x + 2)(5x - 7) with FOIL and the distributive property, then combining like terms." },
    { id: "multiplying-binomials-v2", title: "Example 2: Multiplying a binomial by a polynomial", channel: "Khan Academy", duration: "2:34", youtubeId: "D6mivA_8L8U", covers: "Multiplying a binomial by a trinomial by distributing each term and combining like terms." },
    { id: "multiplying-binomials-v3", title: "Learn How To Multiply Two Binomials to Represent the Area of a Rectangle", channel: "Brian McLogan", duration: "4:10", youtubeId: "r0cfSeNem2w", covers: "Using an area box to multiply two binomials, as when a rectangle has length and width given by binomials." },
  ],
  "special-products": [
    { id: "special-products-v1", title: "Introduction to special products of binomials", channel: "Khan Academy", duration: "10:36", youtubeId: "bFtjG45-Udk", covers: "Squaring a binomial such as (3x - 7)^2 and multiplying a sum by a difference, with the patterns a^2 + 2ab + b^2 and a^2 - b^2." },
  ],
  "factoring-trinomials": [
    { id: "factoring-trinomials-v1", title: "Factoring Trinomials The Easy Fast Way", channel: "The Organic Chemistry Tutor", duration: "12:16", youtubeId: "-4jANGlJRSY", covers: "Factoring x^2 + bx + c with positive and negative numbers, then trinomials with a leading coefficient other than 1 by splitting the middle term." },
    { id: "factoring-trinomials-v2", title: "Factoring quadratics with a common factor", channel: "Khan Academy", duration: "3:04", youtubeId: "m6uOqU91ypI", covers: "Pulling out the greatest common factor first, as in 6x^2 - 18x + 12, then factoring what is left." },
    { id: "factoring-trinomials-v3", title: "Factoring Word Problems: Area, Projectiles, and Volume Examples", channel: "Mario's Math Tutoring", duration: "11:31", youtubeId: "KWeL4UFfSKI", covers: "Area stories like adding the same amount to a 6 by 4 garden to double its area, solved by factoring, plus projectile and volume examples." },
  ],
  "factoring-special": [
    { id: "factoring-special-v1", title: "Factoring Binomials and Trinomials, Special Cases", channel: "The Organic Chemistry Tutor", duration: "11:19", youtubeId: "6QQJoDshUt8", covers: "Factoring a difference of squares such as x^2 - 16 and 64x^2 - 121y^2, perfect square trinomials, and pulling out a common factor first." },
    { id: "factoring-special-v2", title: "Factoring using difference of two squares to a power of 4", channel: "Brian McLogan", duration: "1:48", youtubeId: "9PTYqnbDLHg", covers: "Factoring a difference of squares with a fourth power, such as x^4 - 16, by factoring twice." },
  ],
};
