import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-functions-volume.extras";

/** Scope and order of Illustrative Mathematics Grade 8, Unit 5 (Functions and Volume), in our own words. */
export const unit: Unit = {
  id: "pa-functions-volume",
  number: 5,
  title: "Functions & Volume",
  description: "Learn what makes a rule a function, compare linear functions from tables, rules and stories, and find the volume of cylinders, cones and spheres.",
  icon: "",
  skills: [
    {
      id: "pa-function-basics",
      title: "What Makes a Function",
      description: "Decide whether a set of pairs or a rule is a function, and find the output a rule gives for an input.",
      learningGoal: "Tell whether each input has exactly one output, and evaluate a rule given in words or as an equation.",
      keyIdea: "A function is a rule that gives every input exactly one output. Outputs may repeat; one input with two outputs breaks it.",
      video: videoFor(VIDEOS, "pa-function-basics"),
      problems: [
        {
          id: "pa-functions-volume-p1",
          type: "numeric",
          prompt: "A shop's price list. [[Item number: 2, 4, 6, 4, 8 | Price ($): 7, 9, 7, 1, 3]] One input is listed with two different outputs. Which item number is listed with two different prices?",
          hint: "In a function each input has only one output. Find the input that shows up twice with two different outputs.",
          answer: 4,
          traps: [
            { value: 7, why: "Two inputs share that output, and that is allowed in a function. Look for one input with two different outputs.", step: 1 },
            { value: 9, why: "That number is an output, a price. The question asks for the input, the item number, that has two prices.", step: 2 },
          ],
          explanation: "a function gives each input exactly one output → outputs may repeat: items 2 and 6 both cost 7, which is fine → the item number 4 appears twice, with prices 9 and 1 → so the input 4 breaks the rule",
        },
        {
          id: "pa-functions-volume-p2",
          type: "numeric",
          prompt: "A store's total is a function of the items bought (the input). The rule: multiply the items by $5, then subtract a $4 coupon. What is the total, the output, for 7 items, in dollars?",
          hint: "Start with the input and do the steps in the order the rule says them.",
          answer: 31,
          traps: [
            { value: 15, why: "Do the steps in the order the rule says them. The first step happens to the input first.", step: 0 },
            { value: 35, why: "That is after the first step. The rule has a second step to do.", step: 1 },
            { value: 39, why: "The rule subtracts, so take the number away.", step: 1 },
          ],
          explanation: "multiply by 5: 7 × 5 = 35 → subtract 4: 35 − 4 = 31 → the output is 31",
        },
      ],
    },
    {
      id: "pa-comparing-functions",
      title: "Linear Functions and Their Rules",
      description: "Find the rate of change and initial value of a linear function from a table, a rule or a story, compare two functions, and spot tables that are not linear.",
      learningGoal: "Read a linear function's rate of change and initial value from any form, use them to compare and predict, and tell linear tables from nonlinear ones.",
      keyIdea: "A linear function changes by the same amount for each step of 1 in x: that amount is the rate of change, and the value at x = 0 is the initial value.",
      video: videoFor(VIDEOS, "pa-comparing-functions"),
      problems: [
        {
          id: "pa-functions-volume-p3",
          type: "numeric",
          prompt: "[[Hours worked: 1, 3, 5, 7 | Bill ($): 40, 100, 160, 220]] The bill grows steadily. What is the rate of change, in dollars per hour? (It is how much the bill changes each hour.)",
          hint: "Rate of change = change in the bill ÷ change in the hours. Take two columns and subtract in the same order.",
          answer: 30,
          traps: [
            { value: 60, why: "That is the change in the bill. Divide it by the change in the hours, which is 2.", step: 2 },
            { value: -30, why: "Subtract in the same order for both rows, then check the sign: does the bill go up or down as the hours go up?", step: 1 },
            { value: 10, why: "That is the starting value, the bill for 0 hours. The rate is how much the bill changes for each 1 hour.", step: 0 },
          ],
          explanation: "take two columns: (1, 40) and (3, 100) → change in bill: 100 − 40 = 60; change in hours: 3 − 1 = 2 → rate of change = 60 ÷ 2 = 30 dollars per hour",
        },
        {
          id: "pa-functions-volume-p4",
          type: "multiple-choice",
          prompt: "Plant A: y = 2x + 9, where x is weeks and y is height in cm. [[Weeks: 1, 2, 3 | Plant B height (cm): 6, 11, 16]] Which plant grows more each week? (That is the rate of change.)",
          hint: "In y = mx + b the rate of change is m. For the table, divide the change in the bottom row by the change in the top row.",
          answer: "Plant B",
          choices: ["Plant A", "Plant B", "They are the same"],
          traps: [
            { value: "Plant A", why: "That plant is taller at the start. The question asks which grows more each week, the rate of change.", step: 2 },
            { value: "They are the same", why: "Work out Plant B's rate of change from the table and compare it with Plant A's. They differ.", step: 1 },
          ],
          explanation: "Plant A: y = 2x + 9 has rate of change 2 and initial value 9 → Plant B: rate (11 − 6) ÷ (2 − 1) = 5, initial value 6 − 5 = 1 → compare the rates of change, 2 and 5: Plant B has the greater rate of change",
        },
      ],
    },
    {
      id: "pa-volume",
      title: "Volume of Cylinders, Cones & Spheres",
      description: "Find the volume of a cylinder, cone or sphere, with 3.14 or in terms of π, and work back from a volume to a missing radius or height.",
      learningGoal: "Use V = πr²h, V = (1/3)πr²h and V = (4/3)πr³ to find a volume or a missing radius or height.",
      keyIdea: "A cylinder is a stack of circles, so V = πr²h. A cone with the same base and height holds one third of that, and a sphere holds (4/3)πr³.",
      video: videoFor(VIDEOS, "pa-volume"),
      problems: [
        {
          id: "pa-functions-volume-p5",
          type: "numeric",
          prompt: "A cylinder has a radius of 4 cm and a height of 10 cm. What is its volume in cubic centimeters? Use 3.14 and round to the nearest tenth.",
          hint: "V = πr²h. Square the radius, multiply by the height, then by 3.14.",
          answer: 502.4,
          decimalPlaces: 1,
          traps: [
            { value: 251.2, why: "r² means r × r, not r × 2.", step: 1 },
            { value: 167.5, why: "That is the cone formula. A cylinder's volume is πr²h, with no ÷ 3.", step: 0 },
            { value: 160, why: "Multiply by π, which the problem says to use as 3.14.", step: 2 },
          ],
          explanation: "V = πr²h = 3.14 × 4² × 10 → 4² = 16, and 16 × 10 = 160 → 3.14 × 160 = 502.4 → to the nearest tenth: 502.4",
        },
        {
          id: "pa-functions-volume-p6",
          type: "multiple-choice",
          prompt: "A cone has a radius of 5 in and a height of 6 in. What is its volume in cubic inches? Leave your answer in terms of π.",
          hint: "V = (1/3)πr²h. Work out r² × h, divide by 3, and keep π as π.",
          answer: "50π",
          choices: ["50π", "150π", "20π", "10π"],
          traps: [
            { value: "150π", why: "A cone holds one third of the cylinder with the same base and height. Divide by 3.", step: 2 },
            { value: "20π", why: "r² means r × r, not r × 2.", step: 1 },
            { value: "10π", why: "Square the radius before multiplying by the height.", step: 1 },
          ],
          explanation: "V = (1/3)πr²h = (1/3)π × 5² × 6 → 5² = 25, and 25 × 6 = 150 → 150 ÷ 3 = 50, so V = 50π",
        },
      ],
    },
  ],
};
