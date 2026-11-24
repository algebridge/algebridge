import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-linear-relationships.extras";

/** IM Grade 8 Unit 3: proportional relationships, rate of change and starting value, and lines written as y = mx + b. */
export const unit: Unit = {
  id: "pa-linear-relationships",
  number: 3,
  title: "Linear Relationships",
  description: "Find unit rates, read the rate of change and starting value from a story or a table, and write the equation of a line.",
  icon: "",
  skills: [
    {
      id: "pa-proportional",
      title: "Proportional Relationships",
      description: "Find the unit rate in a story or table, write y = kx, compare two rates, and tell whether a table is proportional.",
      learningGoal: "Find the constant of proportionality k from a story, table or graph, use y = kx to find missing values, and decide which of two rates is faster.",
      keyIdea: "In a proportional relationship, y ÷ x is the same every time. That number is the unit rate k, and y = kx.",
      video: videoFor(VIDEOS, "pa-proportional"),
      problems: [
        {
          id: "pa-linear-relationships-p1",
          type: "numeric",
          prompt: "A printer prints 96 pages in 4 minutes at a steady speed. How many pages does it print per minute?",
          hint: "Every minute gets the same number of pages, so share the 96 pages equally: divide by 4.",
          answer: 24,
          traps: [
            { value: 384, why: "Multiplying makes the number bigger. Sharing a total equally means dividing.", step: 1 },
            { value: 92, why: "Subtracting does not share the total out. Divide the total by the count.", step: 1 },
          ],
          explanation: "each minute gets the same number of pages, so the relationship is proportional → unit rate = 96 ÷ 4 → 96 ÷ 4 = 24 pages per minute",
        },
        {
          id: "pa-linear-relationships-p2",
          type: "multiple-choice",
          prompt: "A shop charges one price for every foot of ribbon. Each choice lists (feet, cost in $) pairs. Which one fits that rule?",
          hint: "Divide the second number by the first in every pair. The right choice gives the same answer every time.",
          answer: "(2, 10), (3, 15), (6, 30)",
          choices: ["(2, 10), (3, 15), (6, 30)", "(2, 9), (3, 10), (6, 13)", "(2, 12), (3, 17), (6, 32)", "(2, 10), (3, 15), (6, 32)"],
          traps: [
            { value: "(2, 9), (3, 10), (6, 13)", why: "Here the second number is the first plus the same amount each time. That is not a steady rate, so check second ÷ first in each pair.", step: 2 },
            { value: "(2, 12), (3, 17), (6, 32)", why: "It goes up by the same amount each step, but it does not start at 0. Check second ÷ first in each pair.", step: 2 },
            { value: "(2, 10), (3, 15), (6, 32)", why: "The first two pairs share a ratio, but the last pair does not. Every pair has to match.", step: 1 },
          ],
          explanation: "a steady rate means the second number ÷ the first is the same in every pair → (2, 10), (3, 15), (6, 30): every pair gives 5 → in each other choice the ratio changes from pair to pair",
        },
      ],
    },
    {
      id: "pa-rate-of-change",
      title: "Rate of Change and Starting Value",
      description: "Find the rate of change and the starting value from a table, a story or two points, and say what each one means.",
      learningGoal: "Compute a rate of change as change in y ÷ change in x, work back to the initial value at x = 0, and explain both in the story's words.",
      keyIdea: "The rate of change is how much y moves for each 1 that x moves. The starting value is y when x is 0, so step back to x = 0 to find it.",
      video: videoFor(VIDEOS, "pa-rate-of-change"),
      problems: [
        {
          id: "pa-linear-relationships-p3",
          type: "numeric",
          prompt: "A candle burns down steadily. It is 22 centimeters tall after 3 hours and 14 centimeters tall after 7 hours. How much does its height change each hour, in centimeters? A drop is negative. (That is the rate of change.)",
          hint: "Rate of change = (change in centimeters) ÷ (change in hours). If the amount goes down, the rate is negative.",
          answer: -2,
          traps: [
            { value: -8, why: "That is the change over 4 hours. Divide by 4 to get the change per hour.", step: 2 },
            { value: 2, why: "The amount goes down over time, so the rate of change is negative.", step: 0 },
            { value: 28, why: "That is the starting value. The rate is how much it changes each step.", step: 2 },
          ],
          explanation: "change in centimeters: 14 − 22 = -8 → change in hours: 7 − 3 = 4 → rate of change = -8 ÷ 4 = -2 centimeters per hour",
        },
        {
          id: "pa-linear-relationships-p4",
          type: "numeric",
          prompt: "A savings jar fills at a steady rate. [[Weeks: 2, 4, 6, 8 | Savings ($): 13, 19, 25, 31]] How many dollars were in the jar at week 0? (That is the initial value.)",
          hint: "Find the rate of change first. Then step back from 2 to 0, taking away the rate once for each step.",
          answer: 7,
          traps: [
            { value: 13, why: "The table starts at 2, not at 0. Step back to 0.", step: 1 },
            { value: 3, why: "That is the rate of change. The initial value is the amount at 0.", step: 2 },
            { value: 19, why: "Going back toward 0 undoes the rate, so subtract it, do not add it.", step: 2 },
          ],
          explanation: "rate of change: 6 ÷ 2 = 3 → from 2 back to 0 is 2 steps of 1 → amount at 0: 13 − 3 × 2 = 7",
        },
      ],
    },
    {
      id: "pa-linear-equations",
      title: "Writing Linear Equations",
      description: "Write y = mx + b from a story, a table or two points, find a missing value on a line, and test whether a point is on it.",
      learningGoal: "Write the equation of a line as y = mx + b from a story, a table or two points, and use it to find missing values.",
      keyIdea: "A line is a starting value plus the same change again and again: y = mx + b, where m is the rate of change and b is y when x is 0.",
      video: videoFor(VIDEOS, "pa-linear-equations"),
      problems: [
        {
          id: "pa-linear-relationships-p5",
          type: "multiple-choice",
          prompt: "A gym charges a $35 sign-up fee plus $20 for each month. Which equation gives c, the total cost in dollars, after n months?",
          hint: "The amount that changes each month goes in front of n. The one-time starting amount is added on.",
          answer: "c = 20n + 35",
          choices: ["c = 20n + 35", "c = 35n + 20", "c = 20n", "c = 55n"],
          traps: [
            { value: "c = 35n + 20", why: "The starting amount happens once, so it is added on. The change for each month multiplies n.", step: 1 },
            { value: "c = 20n", why: "This leaves out the starting amount. It has to be added on.", step: 1 },
            { value: "c = 55n", why: "The starting amount is added only once, not every time.", step: 1 },
          ],
          explanation: "rate of change: up 20 each month, so m = 20 → starting value: b = 35 → c = 20n + 35",
        },
        {
          id: "pa-linear-relationships-p6",
          type: "numeric",
          prompt: "A plant grows at a constant rate. It is 7 centimeters tall after 1 week and 13 centimeters tall after 3 weeks. How tall is the plant, in centimeters, after 7 weeks?",
          hint: "Find the rate of change from the two readings. Then move from the second reading to the new time.",
          answer: 25,
          traps: [
            { value: 19, why: "That adds one more of the same jump, but the time jumps by 4 this time, not 2.", step: 1 },
            { value: 17, why: "That treats the rate of change as 1. Multiply the jump in time by the real rate.", step: 2 },
            { value: 21, why: "That leaves out the starting amount. Build up from a reading you know.", step: 2 },
          ],
          explanation: "rate of change: (13 − 7) ÷ (3 − 1) = 3 → from 3 to 7 is 4 more → 13 + 3 × 4 = 25",
        },
      ],
    },
  ],
};
