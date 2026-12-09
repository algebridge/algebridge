import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/grade-6/p6-rates-percents.extras";

/** IM Grade 6 Unit 3, Unit Rates and Percentages. */
export const unit: Unit = {
  id: "p6-rates-percents",
  number: 3,
  title: "Unit Rates and Percentages",
  description: "Change units with ratio reasoning, find unit rates like price per item and miles per hour, and work with percents as rates per 100.",
  icon: "",
  skills: [
    {
      id: "p6-unit-conversion",
      title: "Converting Units",
      description: "Change a measurement from one unit to another (yards and feet, quarts and cups, kilograms and grams, meters and centimeters) and decide if the number should get bigger or smaller.",
      learningGoal: "Use a ratio such as 1 yard = 3 feet to convert measurements, and tell whether the number will go up or down.",
      keyIdea: "A conversion fact such as 1 yard = 3 feet is a ratio. Changing to a smaller unit takes more of them, so multiply. Changing to a bigger unit takes fewer of them, so divide.",
      video: videoFor(VIDEOS, "p6-unit-conversion"),
      problems: [
        {
          id: "p6-rates-percents-p1",
          type: "numeric",
          prompt: "A jump rope is 4 yards long. Use 1 yard = 3 feet. How many feet is that?",
          hint: "Feet are smaller units, so it takes more of them. Multiply the number of yards by 3.",
          answer: 12,
          traps: [
            { value: 1.3333, why: "Dividing makes the number smaller. Feet are smaller than yards, so the answer should be bigger than 4.", step: 0 },
            { value: 7, why: "Changing units multiplies or divides. Each yard is 3 feet, so 4 of them is 4 groups of 3.", step: 1 },
            { value: 3, why: "That is how many feet are in just 1 yard. There is more than 1 yard here.", step: 1 },
          ],
          explanation: "Feet are smaller than yards, so the number will be bigger than 4 → 4 × 3 = 12 → so 4 yards is 12 feet",
        },
        {
          id: "p6-rates-percents-p2",
          type: "numeric",
          prompt: "A bag of flour weighs 3500 grams. Use 1 kilogram = 1000 grams. How many kilograms is that?",
          hint: "Kilograms are bigger units, so it takes fewer of them. Divide the number of grams by 1000.",
          answer: 3.5,
          traps: [
            { value: 3500000, why: "Multiplying makes the number bigger. Kilograms are bigger than grams, so the answer should be smaller than 3500.", step: 0 },
            { value: 4500, why: "Changing units multiplies or divides. Every 1000 grams make 1 kilogram, so split the grams into groups of 1000.", step: 1 },
            { value: 35, why: "Check where the decimal point goes. 1000 grams make 1 kilogram.", step: 1 },
          ],
          explanation: "Kilograms are bigger than grams, so the number will be smaller than 3500 → 3500 ÷ 1000 = 3.5 → so 3500 grams is 3.5 kilograms",
        },
        {
          id: "p6-rates-percents-p3",
          type: "multiple-choice",
          prompt: "Maya's jump rope is 3 yards long. Leo's jump rope is 8 feet long. Use 1 yard = 3 feet. Whose jump rope is longer?",
          hint: "Write both amounts in the same unit first, then compare. The numbers alone do not tell you which is more.",
          answer: "Maya",
          choices: ["Maya", "Leo", "They are the same."],
          traps: [
            { value: "Leo", why: "That number is bigger, but it counts feet, which are small units. A bigger number of small units can still be less. Change both to feet first.", step: 0 },
            { value: "They are the same.", why: "Change both to feet and look at the two numbers. They are not equal.", step: 1 },
          ],
          explanation: "Maya has 3 yards, which is 3 × 3 = 9 feet → Leo has 8 feet, so compare 9 and 8 → 9 is more than 8, so Maya has more",
        },
      ],
    },
    {
      id: "p6-unit-rates",
      title: "Unit Rates",
      description: "Find the price per item, the speed, and both unit rates of a ratio (miles per hour and hours per mile), then use them to compare deals and find other amounts.",
      learningGoal: "Find a unit rate by dividing, say what it means with its units, and use it to compare and to find new amounts.",
      keyIdea: "A unit rate tells how much for 1 of something. Divide the amount by the number of units, as in miles divided by hours. Flip the division to get the other unit rate, hours per mile.",
      video: videoFor(VIDEOS, "p6-unit-rates"),
      problems: [
        {
          id: "p6-rates-percents-p4",
          type: "numeric",
          prompt: "Nia buys 6 notebooks for $9. What is the price of 1 notebook, in dollars?",
          hint: "Split the total cost evenly among 6. Divide the dollars by the number you bought.",
          answer: 1.5,
          traps: [
            { value: 54, why: "Multiplying makes the price bigger than the whole total. One item costs less than the total, so divide.", step: 1 },
            { value: 6, why: "That is how many were bought. The price for 1 is the total cost shared among them.", step: 1 },
            { value: 0.67, why: "You divided the wrong way around. Divide the total dollars by the number of items.", step: 1 },
          ],
          explanation: "the total is $9 for 6, so share it evenly → 9 ÷ 6 = 1.5 → so 1 notebook costs $1.50",
        },
        {
          id: "p6-rates-percents-p5",
          type: "multiple-choice",
          prompt: "Zoe types 120 words in 4 minutes. Which statement is true?",
          hint: "A unit rate tells how much for 1 of something. Divide, and keep the units in the right order.",
          answer: "The unit rate is 30 words per minute.",
          choices: ["The unit rate is 30 words per minute.", "The unit rate is 30 minutes per word.", "The unit rate is 120 words per minute.", "The unit rate is 124 words per minute."],
          traps: [
            { value: "The unit rate is 30 minutes per word.", why: "The number is right but the units are flipped. The words are what is counted, and \"per minute\" says for 1 minute.", step: 1 },
            { value: "The unit rate is 120 words per minute.", why: "That is the total number of words, not the number for 1 minute. Divide by the minutes.", step: 1 },
            { value: "The unit rate is 124 words per minute.", why: "Adding the two numbers does not give a rate. A rate for 1 minute comes from dividing.", step: 1 },
          ],
          explanation: "for 1 minute, share the words equally among the minutes → 120 ÷ 4 = 30 → so the unit rate is 30 words per minute",
        },
        {
          id: "p6-rates-percents-p6",
          type: "multiple-choice",
          prompt: "At Store A, 4 juice boxes cost $3. At Store B, 10 juice boxes cost $6. Which store has the better deal, the lower price for 1 juice box?",
          hint: "The totals are for different amounts. Find the price for 1 juice box at each store, then compare.",
          answer: "Store B",
          choices: ["Store A", "Store B", "They are the same deal."],
          traps: [
            { value: "Store A", why: "That store has the lower total, but it sells a different amount. Compare the price for 1 juice box instead.", step: 1 },
            { value: "They are the same deal.", why: "Divide each total by the number bought. The two prices for 1 juice box are not equal.", step: 1 },
          ],
          explanation: "Store A: 3 ÷ 4 = 0.75 dollars for 1 juice box → Store B: 6 ÷ 10 = 0.6 dollars for 1 juice box → 0.6 is less than 0.75, so Store B is the better deal",
        },
      ],
    },
    {
      id: "p6-percentages",
      title: "Percentages",
      description: "Find a percent of a number, find the whole from a part and its percent, and find what percent one number is of another, using 10%, 25% and 50% as benchmarks.",
      learningGoal: "Treat a percent as a rate per 100 to find a part, a whole, or a percent.",
      keyIdea: "A percent means out of 100. 50% is 1 out of every 2, 25% is 1 out of every 4, and 10% is 1 out of every 10. Use these benchmarks, or find 1% by dividing by 100 and build up.",
      video: videoFor(VIDEOS, "p6-percentages"),
      problems: [
        {
          id: "p6-rates-percents-p7",
          type: "numeric",
          prompt: "A bag has 60 marbles. 25% of the marbles are blue. How many marbles are blue?",
          hint: "25% means 25 out of every 100. It is the same as 1 out of every 4, so divide 60 by 4.",
          answer: 15,
          traps: [
            { value: 1500, why: "Percent means out of 100. Multiplying by 25 is 100 times too big. Divide by 100 too.", step: 0 },
            { value: 2.4, why: "Divide by 100 and multiply by 25. Dividing by 25 is a different question.", step: 0 },
            { value: 45, why: "That is the part that is left over, not the 25% part.", step: 2 },
          ],
          explanation: "25% is 1 out of every 4, so divide 60 by 4 → 60 ÷ 4 = 15 → so the answer is 15",
        },
        {
          id: "p6-rates-percents-p8",
          type: "numeric",
          prompt: "Leo has saved $18. That is 30% of the price of a skateboard. What is the price of the skateboard, in dollars?",
          hint: "Find 1% first: divide the part by 30. Then 100% is 100 of those.",
          answer: 60,
          traps: [
            { value: 5.4, why: "That takes 30% of the part. But the part is already 30% of the whole, so the whole is bigger.", step: 1 },
            { value: 540, why: "Multiplying by 30 is too big. The part is 30 out of 100, so work backward to 100.", step: 1 },
            { value: 48, why: "Adding does not work with percents. The part is 30% of the whole, so scale up to 100%.", step: 1 },
          ],
          explanation: "18 is 30% of the whole, so 1% is 18 ÷ 30 = 0.6 → 100% is 100 × 0.6 = 60 → so the answer is 60",
        },
        {
          id: "p6-rates-percents-p9",
          type: "numeric",
          prompt: "Ava made 12 of 20 free throws. What percent of the free throws did Ava make?",
          hint: "Write the part over the whole, 12 out of 20. Then find how many that is out of 100.",
          answer: 60,
          traps: [
            { value: 12, why: "12 out of 20 is not 12 out of 100. Percent always means out of 100.", step: 1 },
            { value: 40, why: "That is the percent for the other group, the ones left out.", step: 2 },
            { value: 1.67, why: "You divided the whole by the part. Divide the part by the whole instead.", step: 0 },
          ],
          explanation: "the part is 12 out of 20, so divide: 12 ÷ 20 = 0.6 → percent means out of 100: 0.6 × 100 = 60 → so 12 out of 20 is 60%",
        },
      ],
    },
  ],
};
