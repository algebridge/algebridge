import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Pre-Algebra, Exponents & Scientific Notation (IM Grade 8 Unit 7): worked
 * examples (one per kind of practice card, written in the generator's exact
 * prompt format), ideas, rules, standards and calculator policy.
 */
export const extras: CourseExtras = {
  examples: {
    "pa-exponent-rules": [
      {
        kind: "Multiplying powers of the same base",
        plan: "Both powers have base 4, and they are multiplied. The plan: keep the base and add the exponents, minding the negative one.",
        card: { type: "numeric", prompt: "4^7 × 4^-3 = 4^k. What is k?", answer: 4 },
        steps: [
          { work: "same base 4, so add the exponents: k = 7 + (-3)", why: "4^7 is seven factors of 4. Multiplying puts all the factors together, so the counts add." },
          { work: "7 + (-3) = 4", why: "Adding a negative is the same as taking away. The 4^-3 cancels three of the factors of 4." },
          { work: "4^7 × 4^-3 = 4^4", why: "The base stays 4, and its exponent is the sum we found." },
        ],
        answer: "4",
        check: "Try it with numbers: 4^7 × 4^-3 = 16,384 × 1/64 = 256, and 4^4 = 256 too.",
      },
      {
        kind: "Dividing powers of the same base",
        plan: "Both powers have base 2, and one is divided by the other. The plan: keep the base and subtract the bottom exponent from the top one.",
        card: { type: "numeric", prompt: "2^-3 ÷ 2^5 = 2^k. What is k?", answer: -8 },
        steps: [
          { work: "same base 2, so subtract the exponents: k = -3 − 5", why: "Dividing cancels factors of 2 that the top and bottom share, so the exponents subtract, top minus bottom." },
          { work: "-3 − 5 = -8", why: "Starting at −3 and going down 5 more lands on −8." },
          { work: "2^-3 ÷ 2^5 = 2^-8", why: "The base stays 2 with the new exponent." },
        ],
        answer: "-8",
        check: "Multiply back: 2^-8 × 2^5 = 2^(-8 + 5) = 2^-3, which is what we started with on top.",
      },
      {
        kind: "A power of a power",
        plan: "5^-2 is raised to the power 3. The plan: multiply the two exponents and keep the base.",
        card: { type: "multiple-choice", prompt: "Which is equal to (5^-2)^3?", answer: "5^-6", choices: ["5^-6", "5^1", "5^6", "15^-2"] },
        steps: [
          { work: "(5^-2)^3 = 5^-2 × 5^-2 × 5^-2", why: "The outside 3 means three copies of 5^-2 multiplied together." },
          { work: "multiply the exponents: -2 × 3 = -6", why: "Adding −2 three times is the same as −2 times 3." },
          { work: "(5^-2)^3 = 5^-6", why: "The base stays 5 and the exponent is −6." },
        ],
        answer: "5^-6",
        check: "Add the copies instead: (-2) + (-2) + (-2) = -6. Same exponent.",
      },
      {
        kind: "Evaluating a negative exponent",
        plan: "A negative exponent asks for one over the power. The plan: flip 2^-5 into 1/2^5, then work out 2^5.",
        card: { type: "numeric", prompt: "Evaluate 2^-5. Write the answer as a fraction.", answer: 1 / 32 },
        steps: [
          { work: "a negative exponent means one over the positive power: 2^-5 = 1/2^5", why: "Each step down in the exponent divides by 2, so going below 0 keeps dividing and makes fractions." },
          { work: "2^5 = 2 × 2 × 2 × 2 × 2 = 32", why: "The exponent 5 counts five factors of 2." },
          { work: "2^-5 = 1/32", why: "Put 32 in the bottom of the fraction. The value is small and positive." },
        ],
        answer: "1/32",
        check: "Multiply by 2^5: 1/32 × 32 = 1, and 2^-5 × 2^5 = 2^0 = 1. They match.",
      },
      {
        kind: "Combining three powers, then evaluating",
        plan: "All three powers have base 3. The plan: combine the exponents into one, then evaluate that single power.",
        card: { type: "numeric", prompt: "Evaluate 3^4 × 3^-1 ÷ 3^5. Write the answer as a whole number or a fraction.", answer: 1 / 9 },
        steps: [
          { work: "multiply: add the exponents, 4 + (-1) = 3", why: "3^4 × 3^-1 has the same base, so the exponents add." },
          { work: "divide: subtract the exponent, 3 − 5 = -2", why: "Dividing by 3^5 takes away 5 from the exponent." },
          { work: "3^-2 = 1/3^2 = 1/9", why: "A negative exponent means one over the power, and 3^2 is 9." },
        ],
        answer: "1/9",
        check: "With numbers: 81 × 1/3 = 27, and 27 ÷ 243 = 1/9.",
      },
      {
        kind: "Writing a mix of rules as one power",
        plan: "First raise 7^3 to the power 2, then multiply by 7^-4. The plan: one rule at a time, keeping base 7.",
        card: { type: "multiple-choice", prompt: "Write (7^3)^2 × 7^-4 as a single power of 7.", answer: "7^2", choices: ["7^2", "7^1", "7^-24", "7^10"] },
        steps: [
          { work: "power of a power: (7^3)^2 = 7^6", why: "Two copies of 7^3 make 3 × 2 = 6 factors of 7." },
          { work: "same base, so add exponents: 6 + (-4) = 2", why: "Multiplying by 7^-4 cancels four of the six factors." },
          { work: "= 7^2", why: "One power of 7 is left, with exponent 2." },
        ],
        answer: "7^2",
        check: "Count factors: 7^6 has six 7s, and 7^-4 divides out four of them, leaving two.",
      },
      {
        kind: "Different bases with the same exponent",
        plan: "The bases differ, while the exponents match. The plan: pair each 2 with a 5 and see what each pair makes.",
        card: { type: "multiple-choice", prompt: "Write 2^4 × 5^4 as a single power.", answer: "10^4", choices: ["10^4", "7^4", "10^8", "7^8"] },
        steps: [
          { work: "2^4 × 5^4: the exponents are the same, so pair up the factors", why: "There are four 2s and four 5s, so every 2 has a 5 to pair with." },
          { work: "each pair 2 × 5 = 10, and there are 4 pairs", why: "Multiplication can be regrouped, so (2 × 5) four times is the same product." },
          { work: "= 10^4", why: "Four factors of 10 is 10^4." },
        ],
        answer: "10^4",
        check: "With numbers: 2^4 = 16, 5^4 = 625, and 16 × 625 = 10,000 = 10^4.",
      },
      {
        kind: "The zero exponent",
        plan: "One power has exponent 0. The plan: replace it with 1, then follow the order of operations.",
        card: { type: "numeric", prompt: "Evaluate 6 × 9^0 + 3^2.", answer: 15 },
        steps: [
          { work: "any nonzero number to the power 0 is 1: 9^0 = 1", why: "9^1 ÷ 9 = 9^0, and 9 ÷ 9 = 1. Dividing by the base one more time lands on 1." },
          { work: "6 × 1 = 6", why: "Multiplication comes before addition." },
          { work: "3^2 = 9", why: "The exponent 2 means two factors of 3 multiplied together." },
          { work: "6 + 9 = 15", why: "With both parts worked out, add them to finish." },
        ],
        answer: "15",
        check: "Put the pieces back: 6 × 1 = 6 and 3 × 3 = 9, and 6 + 9 = 15. If 9^0 were 0 we would get only 9.",
      },
      {
        kind: "The rules in a counting story",
        plan: "Total marbles is bags times marbles in each bag, so two powers of the same base are multiplied. The plan: keep the base and add the exponents.",
        card: { type: "numeric", prompt: "A box holds 3^2 bags. Each bag holds 3^4 marbles. The box holds 3^k marbles in all. What is k?", answer: 6 },
        steps: [
          { work: "total marbles = bags × marbles in each bag = 3^2 × 3^4", why: "Each of the 3^2 bags holds 3^4 marbles, so we multiply to count them all." },
          { work: "same base 3, so add the exponents: k = 2 + 4", why: "3^2 is two factors of 3 and 3^4 is four factors of 3. Together that is six factors of 3." },
          { work: "k = 6", why: "The box holds 3^6 marbles, which is 729." },
        ],
        answer: "6",
        check: "3^2 = 9 bags and 3^4 = 81 marbles each, and 9 × 81 = 729 = 3^6.",
      },
    ],
    "pa-scientific-notation": [
      {
        kind: "A big number into scientific notation",
        plan: "We need a number from 1 to just under 10 in front, times a power of 10. The plan: place the decimal point after the first digit and count the moves.",
        card: { type: "multiple-choice", prompt: "A made-up app has been opened 38,000,000 times. Which is that number written in scientific notation (a number from 1 up to 10, times a power of 10)?", answer: "3.8 × 10^7", choices: ["3.8 × 10^7", "3.8 × 10^6", "3.8 × 10^-7", "3.8 × 10^8"] },
        steps: [
          { work: "the number in front must be at least 1 and less than 10: 3.8", why: "That is the rule for scientific notation, so the point goes after the 3." },
          { work: "the decimal point moves 7 places to the left to get from 38,000,000 to 3.8", why: "Each place is one factor of 10 we took out, so we must multiply by 10 that many times to get back." },
          { work: "a big number gets a positive power: 38,000,000 = 3.8 × 10^7", why: "Multiplying 3.8 by 10 seven times rebuilds 38,000,000." },
        ],
        answer: "3.8 × 10^7",
        check: "3.8 × 10^7 = 3.8 × 10,000,000 = 38,000,000.",
      },
      {
        kind: "A small number into scientific notation",
        plan: "The number is less than 1, so the power will be negative. The plan: place the point after the first nonzero digit and count the moves.",
        card: { type: "multiple-choice", prompt: "A speck of dust is 0.00061 m wide. Which is that number written in scientific notation (a number from 1 up to 10, times a power of 10)?", answer: "6.1 × 10^-4", choices: ["6.1 × 10^-4", "6.1 × 10^4", "6.1 × 10^-3", "6.1 × 10^-5"] },
        steps: [
          { work: "the number in front must be at least 1 and less than 10: 6.1", why: "The first nonzero digit is 6, so the point goes right after it." },
          { work: "the decimal point moves 4 places to the right to get from 0.00061 to 6.1", why: "Each place made the number 10 times bigger, so we must divide by 10 four times to get back." },
          { work: "a number less than 1 gets a negative power: 0.00061 = 6.1 × 10^-4", why: "Dividing by 10 four times is multiplying by 10^-4." },
        ],
        answer: "6.1 × 10^-4",
        check: "6.1 × 10^-4 = 6.1 ÷ 10,000 = 0.00061.",
      },
      {
        kind: "Scientific notation back to an ordinary number",
        plan: "The power is negative, so the answer is less than 1. The plan: move the decimal point left as many places as the power says.",
        card: { type: "multiple-choice", prompt: "A beetle is 7.3 × 10^-3 m long. Which is that number written as an ordinary number?", answer: "0.0073", choices: ["0.0073", "0.00073", "0.073", "7,300"] },
        steps: [
          { work: "the power -3 is negative, so the number is less than 1", why: "10^-3 means dividing by 10 three times, which shrinks the number." },
          { work: "starting from 7.3, move the decimal point 3 places to the left", why: "Each division by 10 moves the point one place left. Fill the empty places with zeros." },
          { work: "7.3 × 10^-3 = 0.0073", why: "Three moves left from 7.3 gives 0.0073." },
        ],
        answer: "0.0073",
        check: "Go back: 0.0073 has its first nonzero digit 3 places after the point, so it is 7.3 × 10^-3.",
      },
      {
        kind: "Comparing two numbers",
        plan: "We want the smaller number. The plan: compare the powers of 10 first, since they matter most.",
        card: { type: "multiple-choice", prompt: "Two made-up space probes flew 9.2 × 10^5 km and 1.4 × 10^6 km. Which distance is less?", answer: "9.2 × 10^5", choices: ["9.2 × 10^5", "1.4 × 10^6", "They are equal"] },
        steps: [
          { work: "compare the powers of 10: 10^5 and 10^6", why: "The power of 10 sets the size of the number. 10^6 is ten times 10^5." },
          { work: "10^6 is bigger, and a number in front under 10 cannot make up a whole power of 10", why: "9.2 × 10^5 is 920,000, still less than 1 × 10^6, which is 1,000,000." },
          { work: "the less number is 9.2 × 10^5", why: "The smaller power wins the question of which is less, even though 9.2 is bigger than 1.4." },
        ],
        answer: "9.2 × 10^5",
        check: "As ordinary numbers: 920,000 and 1,400,000. The first is less.",
      },
      {
        kind: "Finding the power of 10",
        plan: "The number in front is given. The plan: count how far the point moves to turn 0.000507 into 5.07, and use a negative power since the number is less than 1.",
        card: { type: "numeric", prompt: "A made-up germ is 0.000507 m long. Written as 5.07 × 10^k, what is k?", answer: -4 },
        steps: [
          { work: "the decimal point moves 4 places to the right to turn 0.000507 into 5.07", why: "Count the hops: past three zeros and then past the 5." },
          { work: "the number is less than 1, so the power is negative: k = -4", why: "A number less than 1 is the front number divided by 10 a few times, which is a negative power." },
        ],
        answer: "-4",
        check: "5.07 × 10^-4 = 5.07 ÷ 10,000 = 0.000507.",
      },
      {
        kind: "A power of 10",
        plan: "This number is a 1 with zeros after it. The plan: count the zeros, since each is one more factor of 10.",
        card: { type: "numeric", prompt: "A made-up video has 100,000,000 views. That number is a power of 10, written 10^k. What is k?", answer: 8 },
        steps: [
          { work: "100,000,000 is 1 followed by 8 zeros, which is 8 factors of 10", why: "10 has one zero, 100 has two, and each new factor of 10 adds one more zero." },
          { work: "so 100,000,000 = 10^8, and k = 8", why: "The exponent counts the factors of 10." },
        ],
        answer: "8",
        check: "10^8 = 10 × 10 × 10 × 10 × 10 × 10 × 10 × 10, and multiplying out gives 100,000,000.",
      },
      {
        kind: "Spotting correct scientific notation",
        plan: "Several choices may have the right value. The plan: check that the front number is from 1 to just under 10, and that the power is right.",
        card: { type: "multiple-choice", prompt: "A video has 46,000 views. Which shows that number written correctly in scientific notation (a number from 1 up to 10, times a power of 10)?", answer: "4.6 × 10^4", choices: ["4.6 × 10^4", "46 × 10^3", "0.46 × 10^5", "4.6 × 10^5"] },
        steps: [
          { work: "the number in front must be at least 1 and less than 10, so it is 4.6", why: "46 is too big and 0.46 is too small, even though 46 × 10^3 and 0.46 × 10^5 both equal 46,000." },
          { work: "the decimal point moves 4 places to get from 46,000 to 4.6, and the number is big, so the power is positive", why: "Four factors of 10 rebuild 46,000 from 4.6." },
          { work: "46,000 = 4.6 × 10^4", why: "Both parts are now right." },
        ],
        answer: "4.6 × 10^4",
        check: "4.6 × 10^4 = 4.6 × 10,000 = 46,000, and 4.6 is from 1 to just under 10.",
      },
    ],
    "pa-sci-notation-operations": [
      {
        kind: "Multiplying",
        plan: "Multiplication can be done in any order. The plan: multiply the front numbers, multiply the powers of 10, then tidy up.",
        card: { type: "multiple-choice", prompt: "Multiply and write the answer in scientific notation: (2.5 × 10^4) × (6 × 10^3)", answer: "1.5 × 10^8", choices: ["1.5 × 10^8", "1.5 × 10^7", "1.5 × 10^13", "8.5 × 10^7"] },
        steps: [
          { work: "multiply the numbers in front: 2.5 × 6 = 15", why: "Regroup so the plain numbers are together and the powers of 10 are together." },
          { work: "multiply the powers by adding the exponents: 4 + 3 = 7", why: "10^4 × 10^3 has 4 + 3 factors of 10." },
          { work: "15 × 10^7, and 15 is 10 or more, so write it as 1.5 × 10^1 and add 1 to the power", why: "The front number must be under 10. Taking a factor of 10 out of 15 puts it into the power." },
          { work: "= 1.5 × 10^8", why: "Now the front number is between 1 and 10." },
        ],
        answer: "1.5 × 10^8",
        check: "As ordinary numbers: 25,000 × 6,000 = 150,000,000, which is 1.5 × 10^8.",
      },
      {
        kind: "Dividing",
        plan: "Divide the front numbers and the powers of 10 separately, then tidy the front number.",
        card: { type: "multiple-choice", prompt: "Divide and write the answer in scientific notation: (1.8 × 10^9) ÷ (6 × 10^-2)", answer: "3 × 10^10", choices: ["3 × 10^10", "3 × 10^12", "3 × 10^6", "3 × 10^-12"] },
        steps: [
          { work: "divide the numbers in front: 1.8 ÷ 6 = 0.3", why: "18 ÷ 6 = 3, so 1.8 ÷ 6 = 0.3." },
          { work: "divide the powers by subtracting the exponents: 9 − (-2) = 11", why: "Dividing powers of 10 subtracts the exponents, and subtracting −2 adds 2." },
          { work: "0.3 × 10^11, and 0.3 is less than 1, so write it as 3 × 10^-1 and take 1 from the power", why: "The front number must be at least 1. Moving the point right one place costs one factor of 10." },
          { work: "= 3 × 10^10", why: "Take 1 from the power: 11 − 1 = 10, and the front number is now 3." },
        ],
        answer: "3 × 10^10",
        check: "Multiply back: (3 × 10^10) × (6 × 10^-2) = 18 × 10^8 = 1.8 × 10^9.",
      },
      {
        kind: "Adding with different powers",
        plan: "The powers of 10 differ, so the front numbers are not the same size of unit yet. The plan: rewrite the second number with 10^5, then add.",
        card: { type: "multiple-choice", prompt: "A made-up website had 6.4 × 10^5 visits in May and 8.1 × 10^4 visits in June. How many visits is that in all? Write the answer in scientific notation.", answer: "7.21 × 10^5", choices: ["7.21 × 10^5", "1.45 × 10^6", "7.21 × 10^6", "7.21 × 10^4"] },
        steps: [
          { work: "write both with 10^5: 8.1 × 10^4 = 0.81 × 10^5", why: "Taking one factor of 10 into the power moves the point one place left in the front number. The value stays the same." },
          { work: "add the numbers in front: 6.4 + 0.81 = 7.21", why: "Now both count hundred-thousands, so they can be added like 6.4 apples plus 0.81 apples." },
          { work: "7.21 × 10^5, and 7.21 is already between 1 and 10", why: "The front number is already between 1 and 10, so no tidying is needed." },
          { work: "= 7.21 × 10^5", why: "That is the sum in scientific notation." },
        ],
        answer: "7.21 × 10^5",
        check: "As ordinary numbers: 640,000 + 81,000 = 721,000 = 7.21 × 10^5.",
      },
      {
        kind: "Subtracting with different powers",
        plan: "Give both numbers the same power of 10 first, then subtract the front numbers.",
        card: { type: "multiple-choice", prompt: "Subtract and write the answer in scientific notation: (3.2 × 10^-3) − (4.5 × 10^-4)", answer: "2.75 × 10^-3", choices: ["2.75 × 10^-3", "1.3 × 10^-3", "2.75 × 10^-2", "2.75 × 10^-4"] },
        steps: [
          { work: "write both with 10^-3: 4.5 × 10^-4 = 0.45 × 10^-3", why: "−4 is one less than −3, so the front number gets 10 times smaller to keep the value." },
          { work: "subtract the numbers in front: 3.2 − 0.45 = 2.75", why: "Same power of 10, so the front numbers can be subtracted directly." },
          { work: "2.75 × 10^-3, and 2.75 is already between 1 and 10", why: "The front number is already between 1 and 10, so no tidying is needed." },
          { work: "= 2.75 × 10^-3", why: "That is the difference in scientific notation." },
        ],
        answer: "2.75 × 10^-3",
        check: "As decimals: 0.0032 − 0.00045 = 0.00275 = 2.75 × 10^-3.",
      },
      {
        kind: "How many times as heavy",
        plan: "\"How many times as heavy\" means divide the bigger mass by the smaller one. The plan: divide the front numbers and the powers separately.",
        card: { type: "numeric", prompt: "Two made-up lab samples: A has a mass of 2 × 10^4 g and B has a mass of 5 × 10^-3 g. How many times as heavy as B is A?", answer: 4000000 },
        steps: [
          { work: "divide: (2 × 10^4) ÷ (5 × 10^-3)", why: "The bigger number goes on top, so the answer tells how many of the smaller fit in it." },
          { work: "2 ÷ 5 = 0.4", why: "Divide the front numbers." },
          { work: "10^4 ÷ 10^-3 = 10^7", why: "Subtract the exponents: 4 − (−3) = 7." },
          { work: "0.4 × 10^7 = 4,000,000", why: "Move the point 7 places right from 0.4." },
        ],
        answer: "4,000,000",
        check: "Multiply back: (5 × 10^-3) × 4,000,000 = 5 × 4 × 10^3 = 20,000 = 2 × 10^4.",
      },
      {
        kind: "The number in front of a product",
        plan: "The power of 10 in the answer is given. The plan: multiply as usual, then write the result with that power and read off c.",
        card: { type: "numeric", prompt: "(3.6 × 10^5) × (5 × 10^-2) = c × 10^4, where c is at least 1 and less than 10. What is c?", answer: 1.8 },
        steps: [
          { work: "multiply the numbers in front: 3.6 × 5 = 18", why: "Regroup the plain numbers together." },
          { work: "add the exponents: 5 + (-2) = 3", why: "Adding the exponents multiplies the powers: 10^5 × 10^-2 = 10^3." },
          { work: "18 × 10^3 = 1.8 × 10^4", why: "18 is 10 or more, so move the point one place left and add 1 to the power, which matches the 10^4 given." },
          { work: "c = 1.8", why: "c is the number in front." },
        ],
        answer: "1.8",
        check: "1.8 × 10^4 = 18,000, and 360,000 × 0.05 = 18,000.",
      },
    ],
  },

  ideas: {
    "pa-exponent-rules": {
      idea: "An exponent counts how many times a number is used as a factor: 2^3 is 2 × 2 × 2. Every rule comes from counting factors. Put factors together and the counts add, cancel some and the counts subtract. Going below 0 keeps dividing, so negative exponents give fractions.",
      everyday: "If a video's views double every day, after 3 days it has 2^3 times as many and after 4 more days 2^4 times that, so 2^7 times in all. The days add.",
      picture: {
        kind: "table",
        headers: ["power of 2", "value"],
        rows: [
          ["2^3", "8"],
          ["2^2", "4"],
          ["2^1", "2"],
          ["2^0", "1"],
          ["2^-1", "1/2"],
          ["2^-2", "1/4"],
        ],
        note: "Each row down divides by 2, so the pattern runs through 2^0 = 1 and on into fractions.",
      },
      caption: "Going down the table the exponent drops by 1 and the value is divided by 2 each time.",
      why: ["Multiplying powers of the same base just counts all the factors together, so the exponents add.", "b^0 = 1 because b^1 ÷ b = 1, and b^-1 = 1/b because dividing by b once more gives one over b."],
    },
    "pa-scientific-notation": {
      idea: "Very big and very small numbers have lots of zeros that are easy to miscount. Scientific notation writes the important digits once, as a number from 1 to just under 10, and lets a power of 10 say how big the number is.",
      everyday: "A video game might say a score is 3.2 million instead of 3,200,000. Scientific notation does the same thing with 3.2 × 10^6.",
      picture: {
        kind: "chain",
        steps: ["5,300,000", "5.3 × 1,000,000", "5.3 × 10^6"],
      },
      caption: "Split the number into a front part from 1 to 10 and a power of 10, then count the factors of 10.",
      why: ["The front number holds the digits, and the power of 10 holds the size.", "Moving the decimal point one place is the same as multiplying or dividing by 10, so the count of moves is the exponent."],
    },
    "pa-sci-notation-operations": {
      idea: "A number in scientific notation is two numbers multiplied: a front number and a power of 10. When you multiply or divide, you can handle each part on its own. When you add or subtract, both numbers must be counted in the same size of unit first, the same power of 10.",
      everyday: "Adding 3 dollars and 50 cents, you first write both in cents, 300 + 50. Adding 3 × 10^5 and 5 × 10^4 works the same way: write both with 10^5.",
      picture: {
        kind: "table",
        headers: ["step", "front numbers", "powers of 10"],
        rows: [
          ["(2 × 10^3) × (4 × 10^5)", "2 × 4 = 8", "10^3 × 10^5 = 10^8"],
          ["answer", "8", "10^8"],
        ],
        note: "Multiplying: the front numbers multiply, and the exponents on the 10s add.",
      },
      caption: "Each part of the product is worked out in its own column, then put back together as 8 × 10^8.",
      why: ["Multiplication can be done in any order, so the front numbers and the powers of 10 can be grouped apart.", "Adding only makes sense for the same unit, so the powers of 10 must match before the front numbers are added."],
    },
  },

  rules: {
    "pa-exponent-rules": [
      { rule: "Same base, multiplying: keep the base and add the exponents.", example: "11^4 × 11^3 = 11^7" },
      { rule: "Same base, dividing: subtract the bottom exponent from the top one.", example: "11^9 ÷ 11^2 = 11^7" },
      { rule: "A power of a power: multiply the exponents.", example: "(11^2)^5 = 11^10" },
      { rule: "b^0 = 1 and b^-n = 1/b^n. A negative exponent makes a fraction, never a negative number.", example: "11^0 = 1 and 11^-2 = 1/121" },
    ],
    "pa-scientific-notation": [
      { rule: "The number in front is at least 1 and less than 10, times a power of 10.", example: "7,654,000 = 7.654 × 10^6, not 76.54 × 10^5" },
      { rule: "Big numbers get a positive power, numbers less than 1 get a negative power.", example: "0.0001234 = 1.234 × 10^-4" },
      { rule: "To compare, check the powers of 10 first. Only if they match, compare the numbers in front.", example: "1.001 × 10^12 is greater than 9.999 × 10^11" },
    ],
    "pa-sci-notation-operations": [
      { rule: "Multiply: multiply the front numbers and add the exponents. Divide: divide them and subtract the exponents.", example: "(1.1 × 10^12)(1.1 × 10^13) = 1.21 × 10^25" },
      { rule: "Add or subtract only when the powers of 10 match. Rewrite one number first.", example: "1.11 × 10^12 + 2.2 × 10^11 = 1.11 × 10^12 + 0.22 × 10^12 = 1.33 × 10^12" },
      { rule: "Tidy at the end: if the front number is 10 or more, move the point left and add 1 to the power.", example: "12.1 × 10^15 = 1.21 × 10^16" },
    ],
  },

  standards: {
    "pa-exponent-rules": ["8.EE.A.1"],
    "pa-scientific-notation": ["8.EE.A.3", "8.EE.A.4"],
    "pa-sci-notation-operations": ["8.EE.A.4", "8.EE.A.3"],
  },
  standardDefs: [
    ["8.EE.A.1", "Know and apply the properties of integer exponents."],
    ["8.EE.A.3", "Use a single digit times a power of 10 to estimate very large or very small amounts, and to say how many times as much one is as another."],
    ["8.EE.A.4", "Use, read and compute with numbers in scientific notation, alongside decimal notation."],
  ],

  // The arithmetic on the exponents and the front numbers is the skill itself.
  calculator: { withheld: ["pa-exponent-rules", "pa-scientific-notation", "pa-sci-notation-operations"] },
};

/**
 * Sourced November 23, 2026 the same way as src/data/algebra2/videos.ts: live
 * YouTube search, trusted channel only, oEmbed 200 with that author, and the
 * watch page showing "playableInEmbed":true with lengthSeconds from 60 to 900.
 * Titles are YouTube's own minus the channel name and course breadcrumb.
 */
export const VIDEOS: CourseVideos = {
  "pa-exponent-rules": {
    id: "pa-exponent-rules-v",
    title: "Exponent rules part 1",
    channel: "Khan Academy",
    duration: "9:43",
    youtubeId: "kITJ6qH7jS0",
  },
  "pa-scientific-notation": {
    id: "pa-scientific-notation-v",
    title: "Scientific notation examples",
    channel: "Khan Academy",
    duration: "11:26",
    youtubeId: "i6lfVUp5RW8",
  },
  "pa-sci-notation-operations": {
    id: "pa-sci-notation-operations-v",
    title: "Multiplying and dividing in scientific notation (example)",
    channel: "Khan Academy",
    duration: "2:53",
    youtubeId: "497oIjqRPco",
  },
};
