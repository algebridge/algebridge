import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-exponents.extras";

/** IM Grade 8 Unit 7: Exponents and Scientific Notation. */
export const unit: Unit = {
  id: "pa-exponents",
  number: 7,
  title: "Exponents & Scientific Notation",
  description: "Use the exponent rules to work with powers, then write very big and very small numbers in scientific notation and compute with them.",
  icon: "",
  skills: [
    {
      id: "pa-exponent-rules",
      title: "Exponent Rules",
      description: "Multiply and divide powers of the same base, raise a power to a power, and use zero and negative exponents.",
      learningGoal: "Write products, quotients and powers of powers as a single power, and evaluate powers with zero or negative exponents.",
      keyIdea: "An exponent counts factors. Multiplying powers of the same base adds the exponents, dividing subtracts them, a power of a power multiplies them, b^0 = 1 and b^-n = 1/b^n.",
      video: videoFor(VIDEOS, "pa-exponent-rules"),
      problems: [
        {
          id: "pa-exponents-p1",
          type: "numeric",
          prompt: "6^5 × 6^-8 = 6^k. What is k?",
          hint: "When you multiply powers of the same base, keep the base and add the exponents.",
          answer: -3,
          traps: [
            { value: -40, why: "Multiplying powers with the same base adds the exponents. The exponents are not multiplied.", step: 0 },
            { value: 13, why: "Keep the sign of a negative exponent when you add.", step: 1 },
            { value: 3, why: "Check the sign of your sum.", step: 1 },
          ],
          explanation: "same base 6, so add the exponents: k = 5 + (-8) → 5 + (-8) = -3 → 6^5 × 6^-8 = 6^-3",
        },
        {
          id: "pa-exponents-p2",
          type: "numeric",
          prompt: "Evaluate 3^-4. Write the answer as a fraction.",
          hint: "A negative exponent means \"one over\" the same power with a positive exponent.",
          answer: 1 / 81,
          traps: [
            { value: -81, why: "A negative exponent does not make the number negative. It means one over the power.", step: 0 },
            { value: -12, why: "The exponent is not multiplied by the base. A negative exponent means one over the power.", step: 0 },
            { value: 1 / 12, why: "3^4 means 4 factors of 3 multiplied together, not 3 times 4.", step: 1 },
          ],
          explanation: "a negative exponent means one over the positive power: 3^-4 = 1/3^4 → 3^4 = 81 → 3^-4 = 1/81",
        },
      ],
    },
    {
      id: "pa-scientific-notation",
      title: "Scientific Notation",
      description: "Write big and small numbers in scientific notation and back, read powers of 10, and compare numbers written this way.",
      learningGoal: "Convert between ordinary numbers and scientific notation, find the power of 10, and tell which of two numbers is greater.",
      keyIdea: "Scientific notation is a number at least 1 and less than 10 times a power of 10. The power counts how many places the decimal point moves: positive for big numbers, negative for numbers less than 1.",
      video: videoFor(VIDEOS, "pa-scientific-notation"),
      problems: [
        {
          id: "pa-exponents-p3",
          type: "multiple-choice",
          prompt: "A video has 2,600,000 views. Which is that number written in scientific notation (a number from 1 up to 10, times a power of 10)?",
          hint: "Put the decimal point right after the first digit, then count how many places it moved. A big number gets a positive power of 10.",
          answer: "2.6 × 10^6",
          choices: ["2.6 × 10^6", "2.6 × 10^5", "2.6 × 10^-6", "2.6 × 10^7"],
          traps: [
            { value: "2.6 × 10^5", why: "Count every place the decimal point moves, not just the zeros.", step: 1 },
            { value: "2.6 × 10^-6", why: "A number bigger than 10 gets a positive power of 10.", step: 2 },
            { value: "2.6 × 10^7", why: "The number in front is right. Count the places the decimal point moves from 2,600,000 to 2.6.", step: 1 },
          ],
          explanation: "the number in front must be at least 1 and less than 10: 2.6 → the decimal point moves 6 places to the left to get from 2,600,000 to 2.6 → a big number gets a positive power: 2,600,000 = 2.6 × 10^6",
        },
        {
          id: "pa-exponents-p4",
          type: "multiple-choice",
          prompt: "Two made-up tiny objects are 4.1 × 10^-3 m and 8.5 × 10^-4 m wide. Which width is greater?",
          hint: "Compare the powers of 10 first. Only when the powers are the same do you compare the numbers in front.",
          answer: "4.1 × 10^-3",
          choices: ["4.1 × 10^-3", "8.5 × 10^-4", "They are equal"],
          traps: [
            { value: "8.5 × 10^-4", why: "The power of 10 decides first: each step up in the power is 10 times as much, more than any number in front can make up.", step: 0 },
            { value: "They are equal", why: "These two numbers have different values. Compare the powers of 10, then the numbers in front.", step: 0 },
          ],
          explanation: "compare the powers of 10: 10^-3 and 10^-4 → 10^-3 is bigger, and a number in front under 10 cannot make up a whole power of 10 → the greater number is 4.1 × 10^-3",
        },
      ],
    },
    {
      id: "pa-sci-notation-operations",
      title: "Computing in Scientific Notation",
      description: "Multiply, divide, add and subtract numbers in scientific notation, and find how many times as large one number is as another.",
      learningGoal: "Compute with numbers in scientific notation and give the answer in scientific notation, with the number in front from 1 to just under 10.",
      keyIdea: "To multiply or divide, work on the numbers in front and the powers of 10 separately. To add or subtract, first give both numbers the same power of 10. Then tidy the number in front back to between 1 and 10.",
      video: videoFor(VIDEOS, "pa-sci-notation-operations"),
      problems: [
        {
          id: "pa-exponents-p5",
          type: "multiple-choice",
          prompt: "Multiply and write the answer in scientific notation: (4.5 × 10^6) × (3 × 10^-2)",
          hint: "Multiply the numbers in front, add the exponents on the 10s, then make sure the number in front is at least 1 and less than 10.",
          answer: "1.35 × 10^5",
          choices: ["1.35 × 10^5", "1.35 × 10^4", "1.35 × 10^-11", "7.5 × 10^4"],
          traps: [
            { value: "1.35 × 10^4", why: "Moving the decimal point to make the front number smaller means the power of 10 goes up to make up for it.", step: 2 },
            { value: "1.35 × 10^-11", why: "Multiplying powers of 10 adds the exponents. The exponents are not multiplied.", step: 1 },
            { value: "7.5 × 10^4", why: "The numbers in front are multiplied, not added.", step: 0 },
          ],
          explanation: "multiply the numbers in front: 4.5 × 3 = 13.5 → multiply the powers by adding the exponents: 6 + (-2) = 4 → 13.5 × 10^4, and 13.5 is 10 or more, so write it as 1.35 × 10^1 and add 1 to the power → = 1.35 × 10^5",
        },
        {
          id: "pa-exponents-p6",
          type: "numeric",
          prompt: "Two made-up lab samples: A has a mass of 6 × 10^7 g and B has a mass of 4 × 10^2 g. How many times as heavy as B is A?",
          hint: "Divide the bigger number by the smaller one: divide the numbers in front, and subtract the exponents on the 10s.",
          answer: 150000,
          traps: [
            { value: 100000, why: "The numbers in front matter too: divide 6 by 4 as well.", step: 1 },
            { value: 1500000, why: "Check the exponent: subtract the smaller power from the bigger one.", step: 2 },
            { value: 15000, why: "Check the exponent: subtract the smaller power from the bigger one.", step: 2 },
          ],
          explanation: "divide: (6 × 10^7) ÷ (4 × 10^2) → 6 ÷ 4 = 1.5 → 10^7 ÷ 10^2 = 10^5 → 1.5 × 10^5 = 150,000",
        },
      ],
    },
  ],
};
