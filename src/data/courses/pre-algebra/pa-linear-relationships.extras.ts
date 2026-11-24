import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Linear Relationships (IM Grade 8 Unit 3): worked examples, ideas, rules,
 * standards and videos. Every worked example's card is written exactly the
 * way the unit's generator writes that kind of card, so the same checker
 * that reads practice problems checks it.
 */
export const extras: CourseExtras = {
  examples: {
    "pa-proportional": [
      {
        kind: "Unit rate from a story",
        plan: "52 liters come out in 4 minutes, the same amount each minute. Sharing the total equally over the minutes gives the amount for one minute.",
        card: { type: "numeric", prompt: "A faucet fills 52 liters in 4 minutes at a constant rate. How many liters does it fill per minute?", answer: 13 },
        steps: [
          { work: "unit rate = 52 ÷ 4", why: "Every minute gets the same share of the 52 liters, so divide the total by the number of minutes." },
          { work: "52 ÷ 4 = 13 liters per minute", why: "4 × 13 = 52, so each minute fills 13 liters." },
        ],
        answer: "13",
        check: "Build it back up: 13 liters a minute for 4 minutes is 13 × 4 = 52 liters, the amount in the story.",
      },
      {
        kind: "Constant of proportionality from a table",
        plan: "In a proportional table y ÷ x never changes. Divide in one row, then check another row gives the same number.",
        card: { type: "numeric", prompt: "The table shows a proportional relationship. x: 4, 6, 10. y: 10, 15, 25. What is the constant of proportionality k in y = kx? Write it as a decimal.", answer: 2.5 },
        steps: [
          { work: "k = 10 ÷ 4 = 2.5", why: "In y = kx, k is y divided by x. The first row gives 10 ÷ 4." },
          { work: "25 ÷ 10 = 2.5", why: "Another row gives the same number, so 2.5 really is the constant." },
          { work: "y = 2.5x", why: "k goes in front of x in the equation." },
        ],
        answer: "2.5",
        check: "Middle row: 2.5 × 6 = 15, which is the y in the table.",
      },
      {
        kind: "Which table is proportional",
        plan: "Divide y by x in every pair of each table. Only a proportional table gives the same answer every time.",
        card: {
          type: "multiple-choice",
          prompt: "Each choice lists the (x, y) pairs from a table. Which table shows a proportional relationship?",
          answer: "(2, 6), (4, 12), (5, 15)",
          choices: ["(2, 6), (4, 12), (5, 15)", "(2, 7), (4, 9), (5, 10)", "(2, 8), (4, 14), (5, 17)", "(2, 6), (4, 12), (5, 16)"],
        },
        steps: [
          { work: "(2, 6), (4, 12), (5, 15): 3, 3, 3", why: "6 ÷ 2, 12 ÷ 4 and 15 ÷ 5 all give 3, so y is always 3 times x." },
          { work: "(2, 7), (4, 9), (5, 10): 3.5, 2.25, 2", why: "Here y is x + 5. Adding a fixed amount changes the ratio from pair to pair." },
          { work: "(2, 8), (4, 14), (5, 17): 4, 3.5, 3.4", why: "This one grows by 3 for each 1 of x and starts at 2 at x = 0, so the ratio drifts from pair to pair." },
          { work: "(2, 6), (4, 12), (5, 16): 3, 3, 3.2", why: "The last pair breaks the pattern. Every pair has to match." },
        ],
        answer: "(2, 6), (4, 12), (5, 15)",
        check: "The winning table fits y = 3x: 3 × 2 = 6, 3 × 4 = 12 and 3 × 5 = 15. Its graph is a line through (0, 0).",
      },
      {
        kind: "Writing y = kx from a story",
        plan: "Find how many liters come out in one minute. That unit rate is the number in front of t.",
        card: { type: "multiple-choice", prompt: "A hose sprays 36 liters of water in 3 minutes at a constant rate. Which equation gives w, the liters of water, after t minutes?", answer: "w = 12t", choices: ["w = 12t", "w = 36t", "t = 12w", "w = t + 12"] },
        steps: [
          { work: "unit rate: 36 ÷ 3 = 12 liters per minute", why: "The hose sprays the same amount every minute, so divide the liters by the minutes." },
          { work: "w = 12 × t", why: "Each minute adds 12 liters, so after t minutes there are 12 times t liters." },
          { work: "w = 12t", why: "w depends on t, so w goes on the left." },
        ],
        answer: "w = 12t",
        check: "After 3 minutes: 12 × 3 = 36 liters, matching the story.",
      },
      {
        kind: "Which rate is faster",
        plan: "The cars drive for different times, so compare miles per hour, not total miles.",
        card: { type: "numeric", prompt: "Car A travels 165 miles in 3 hours. Car B travels 240 miles in 4 hours. Both work at a steady rate. How many more miles per hour does the faster car travel?", answer: 5 },
        steps: [
          { work: "Car A: 165 ÷ 3 = 55 miles per hour", why: "Divide each car's miles by its hours to get its unit rate." },
          { work: "Car B: 240 ÷ 4 = 60 miles per hour", why: "Same for Car B, so both rates are per one hour." },
          { work: "60 − 55 = 5", why: "Car B is faster. The difference of the rates is how many more miles it covers each hour." },
        ],
        answer: "5",
        check: "In 1 hour Car B goes 60 miles and Car A goes 55 miles, a gap of 5 miles.",
      },
      {
        kind: "A missing value",
        plan: "Find the price of one poster, then multiply by 10.",
        card: { type: "numeric", prompt: "Rosa buys 4 posters for $28. Every one costs the same. How many dollars do 10 posters cost?", answer: 70 },
        steps: [
          { work: "price of one: 28 ÷ 4 = 7 dollars", why: "Every poster costs the same, so share the $28 over 4 posters." },
          { work: "10 posters: 10 × 7 = 70 dollars", why: "Each of the 10 posters costs $7." },
        ],
        answer: "70",
        check: "10 is 2.5 times 4, and 28 × 2.5 = 70. Same answer.",
      },
      {
        kind: "Using y = kx backward",
        plan: "We know y and want x. Put 126 in for y and undo the multiplying.",
        card: { type: "numeric", prompt: "A pump fills a pool following y = 14x, where y is the liters pumped after x minutes. How many minutes does it take to pump 126 liters?", answer: 9 },
        steps: [
          { work: "126 = 14x", why: "y is the liters, so replace y with 126." },
          { work: "x = 126 ÷ 14", why: "x is multiplied by 14, so divide both sides by 14 to get x alone." },
          { work: "x = 9 minutes", why: "126 ÷ 14 is 9, since 14 × 9 = 126." },
        ],
        answer: "9",
        check: "14 liters a minute for 9 minutes is 14 × 9 = 126 liters.",
      },
      {
        kind: "Unit rate from a graph",
        plan: "The line goes through (0, 0), so y ÷ x is the same at every point. That ratio is y when x is 1.",
        card: { type: "numeric", prompt: "The graph of a proportional relationship is a straight line through (0, 0) and (6, 21). What is the unit rate, the value of y when x is 1? Write it as a decimal.", answer: 3.5 },
        steps: [
          { work: "unit rate = 21 ÷ 6", why: "On a line through the origin, y ÷ x is the same at every point." },
          { work: "21 ÷ 6 = 3.5, so the line goes through (1, 3.5)", why: "At x = 1, y equals the unit rate." },
        ],
        answer: "3.5",
        check: "3.5 × 6 = 21, so (6, 21) is on y = 3.5x.",
      },
    ],

    "pa-rate-of-change": [
      {
        kind: "Rate of change from a table",
        plan: "Pick two rows. Divide how much y changed by how much x changed.",
        card: { type: "numeric", prompt: "The table shows a linear relationship. x: 1, 3, 5, 7. y: 4, 10, 16, 22. What is the rate of change?", answer: 3 },
        steps: [
          { work: "change in y: 10 − 4 = 6", why: "From the first row to the second, y goes from 4 to 10." },
          { work: "change in x: 3 − 1 = 2", why: "Over the same two rows, x goes from 1 to 3." },
          { work: "rate of change = 6 ÷ 2 = 3", why: "The rate is the change in y for each 1 that x goes up." },
        ],
        answer: "3",
        check: "Last two rows: (22 − 16) ÷ (7 − 5) = 6 ÷ 2 = 3. Same rate.",
      },
      {
        kind: "Initial value from a table",
        plan: "The table starts at x = 3, not 0. Find the rate, then step back three times to x = 0.",
        card: { type: "numeric", prompt: "The table shows a linear relationship. x: 3, 4, 5, 6. y: 2, -2, -6, -10. What is the initial value, the value of y when x is 0?", answer: 14 },
        steps: [
          { work: "rate of change: -4 ÷ 1 = -4", why: "Each time x goes up 1, y goes down 4." },
          { work: "from x = 3 back to x = 0 is 3 steps", why: "Going back one step in x undoes one change of -4." },
          { work: "y at x = 0: 2 − (-4) × 3 = 2 + 12 = 14", why: "Undo the rate three times. Taking away -4 means adding 4." },
        ],
        answer: "14",
        check: "Forward from 14: 14 − 4 − 4 − 4 = 2, the y in the table at x = 3.",
      },
      {
        kind: "Rate of change from a story",
        plan: "Two readings of the tank are given. Change in liters ÷ change in minutes. The water goes down, so expect a negative rate.",
        card: { type: "numeric", prompt: "A tank drains at a constant rate. It holds 180 liters after 2 minutes and 120 liters after 6 minutes. What is the rate of change, in liters per minute?", answer: -15 },
        steps: [
          { work: "change in liters: 120 − 180 = -60", why: "Subtract in time order: later reading minus earlier reading." },
          { work: "change in minutes: 6 − 2 = 4", why: "Subtract the times in the same order: later minus earlier." },
          { work: "rate of change = -60 ÷ 4 = -15 liters per minute", why: "The tank loses 15 liters each minute, so the rate is negative." },
        ],
        answer: "-15",
        check: "From 180 liters, 4 minutes of losing 15 a minute: 180 − 60 = 120. Matches.",
      },
      {
        kind: "Starting value from a story",
        plan: "Find how much the fare grows per mile, then work back from 4 miles to 0 miles.",
        card: { type: "numeric", prompt: "A taxi fare grows at a steady rate as the ride goes on. It is $13 after 4 miles and $19 after 7 miles. What was the fare, in dollars, at the start of the ride?", answer: 5 },
        steps: [
          { work: "rate of change: (19 − 13) ÷ (7 − 4) = 6 ÷ 3 = 2 dollars per mile", why: "The fare grows $6 over 3 miles." },
          { work: "back from 4 miles to 0 is 4 steps", why: "Each step back takes one $2 off." },
          { work: "start: 13 − 2 × 4 = 5", why: "Going back 4 miles takes off 4 lots of $2, which is $8." },
        ],
        answer: "5",
        check: "$5 plus 7 miles at $2 is 5 + 14 = $19, the second reading.",
      },
      {
        kind: "What the numbers mean",
        plan: "In h = 3d + 8, the number times d changes the height every day. The number added on is where the height starts.",
        card: {
          type: "multiple-choice",
          prompt: "A plant's height is h = 3d + 8, where h is the height in centimeters d days after it is planted. What does the 3 tell you?",
          answer: "The plant's height goes up by 3 centimeters each day.",
          choices: [
            "The plant's height goes up by 3 centimeters each day.",
            "The plant's height is 3 centimeters at the start, on the day it is planted.",
            "The plant's height goes down by 3 centimeters each day.",
            "The plant's height goes up by 8 centimeters each day.",
          ],
        },
        steps: [
          { work: "h = 3d + 8: rate 3, start 8", why: "In y = mx + b, m multiplies the input and b is added once." },
          { work: "3 is positive, so the height goes up by 3 each day", why: "Each extra day adds another 3 centimeters." },
        ],
        answer: "The plant's height goes up by 3 centimeters each day.",
        check: "Day 0: 3 × 0 + 8 = 8. Day 1: 11. Day 2: 14. It grows by 3 each day.",
      },
      {
        kind: "Rate of change from two points",
        plan: "Change in y ÷ change in x, subtracting in the same order on top and bottom.",
        card: { type: "numeric", prompt: "A linear relationship has y = 11 when x = -2, and y = -1 when x = 2. What is the rate of change?", answer: -3 },
        steps: [
          { work: "change in y: -1 − 11 = -12", why: "Subtract the first y from the second y." },
          { work: "change in x: 2 − (-2) = 4", why: "Second x minus first x, the same order." },
          { work: "rate of change = -12 ÷ 4 = -3", why: "y drops 3 for each 1 that x goes up." },
        ],
        answer: "-3",
        check: "From x = -2 to x = 2 is 4 steps of -3: 11 − 12 = -1. Matches.",
      },
      {
        kind: "Rate and starting value together",
        plan: "Find the rate from the two readings, then work back from 2 hours to 0 hours.",
        card: {
          type: "multiple-choice",
          prompt: "A candle burns down at a constant rate. It is 27 centimeters tall after 2 hours and 18 centimeters tall after 5 hours. Which gives the rate of change, in centimeters per hour, and the initial value?",
          answer: "rate of change -3, initial value 33",
          choices: ["rate of change -3, initial value 33", "rate of change 3, initial value 33", "rate of change -3, initial value 27", "rate of change -9, initial value 33"],
        },
        steps: [
          { work: "rate: (18 − 27) ÷ (5 − 2) = -9 ÷ 3 = -3", why: "The candle loses 9 centimeters in 3 hours." },
          { work: "start: 27 − (-3) × 2 = 27 + 6 = 33", why: "Two hours earlier it was 6 centimeters taller." },
        ],
        answer: "rate of change -3, initial value 33",
        check: "33 − 3 × 5 = 18, the reading after 5 hours.",
      },
    ],

    "pa-linear-equations": [
      {
        kind: "Equation from a story",
        plan: "The tank starts with 200 liters and loses 8 every minute. Losing means a negative rate.",
        card: { type: "multiple-choice", prompt: "A tank holds 200 liters of water and drains 8 liters every minute. Which equation gives w, the liters left, after t minutes?", answer: "w = -8t + 200", choices: ["w = -8t + 200", "w = 8t + 200", "w = 200t − 8", "w = -8t"] },
        steps: [
          { work: "rate of change: down 8 each minute, so m = -8", why: "The water goes down, so the rate is negative." },
          { work: "starting value: b = 200", why: "At t = 0 the tank holds 200 liters." },
          { work: "w = -8t + 200", why: "Rate times t, plus the start." },
        ],
        answer: "w = -8t + 200",
        check: "After 5 minutes: -8 × 5 + 200 = 160 liters, which is 200 minus 5 lots of 8.",
      },
      {
        kind: "Equation from a table",
        plan: "Find the rate from two rows. The table already shows x = 0, so the start is right there.",
        card: { type: "multiple-choice", prompt: "Which equation matches this table? x: 0, 2, 4, 6. y: 5, 6, 7, 8.", answer: "y = (1/2)x + 5", choices: ["y = (1/2)x + 5", "y = 2x + 5", "y = x + 5", "y = (1/2)x − 5"] },
        steps: [
          { work: "rate of change: (6 − 5) ÷ 2 = 1/2", why: "y goes up 1 while x goes up 2." },
          { work: "when x is 0, y is 5, so b = 5", why: "The starting value is y at x = 0." },
          { work: "y = (1/2)x + 5", why: "Rate times x, plus the start." },
        ],
        answer: "y = (1/2)x + 5",
        check: "x = 6: (1/2) × 6 + 5 = 8, the last row.",
      },
      {
        kind: "Equation from two points",
        plan: "Find the rate from the two points, then work back from x = 2 to x = 0 for b.",
        card: { type: "multiple-choice", prompt: "A line passes through (2, 1) and (5, 10). Which equation describes the line?", answer: "y = 3x − 5", choices: ["y = 3x − 5", "y = 3x + 1", "y = 3x + 5", "y = (1/3)x − 5"] },
        steps: [
          { work: "rate of change: (10 − 1) ÷ (5 − 2) = 9 ÷ 3 = 3", why: "y goes up 9 while x goes up 3." },
          { work: "b = 1 − 3 × 2 = -5", why: "Two steps back from x = 2 takes away 3 twice." },
          { work: "y = 3x − 5", why: "Rate times x, plus the start, which is negative here." },
        ],
        answer: "y = 3x − 5",
        check: "x = 5: 3 × 5 − 5 = 10. The line goes through (5, 10).",
      },
      {
        kind: "A missing value on a line",
        plan: "Find the rate from the first two points, then go from x = 4 to x = 10.",
        card: { type: "numeric", prompt: "The points (2, 3), (4, 8) and (10, y) all lie on one line. What is y?", answer: 23 },
        steps: [
          { work: "rate of change: (8 − 3) ÷ (4 − 2) = 5/2", why: "y goes up 5 while x goes up 2." },
          { work: "from x = 4 to x = 10 is 6 more", why: "That is 6 steps of 1 in x." },
          { work: "y = 8 + 5/2 × 6 = 8 + 15 = 23", why: "Each step adds 5/2, so 6 steps add 15." },
        ],
        answer: "23",
        check: "From (2, 3) to (10, 23): change 20 over 8, which is 5/2 again.",
      },
      {
        kind: "Is the point on the line",
        plan: "Put each point's x into y = -3x + 7 and see which point's y comes out.",
        card: { type: "multiple-choice", prompt: "Which point lies on the line y = -3x + 7?", answer: "(2, 1)", choices: ["(2, 1)", "(2, 13)", "(1, 2)", "(2, 10)"] },
        steps: [
          { work: "x = 2: y = -3 × 2 + 7 = 1", why: "Multiply first, then add 7." },
          { work: "(2, 1) matches; (1, 2) gives -3 + 7 = 4, not 2", why: "Only a point whose y comes out of the equation is on the line." },
        ],
        answer: "(2, 1)",
        check: "Test the others: x = 2 always gives y = 1, so (2, 13) and (2, 10) miss, and x = 1 gives 4, so (1, 2) misses.",
      },
      {
        kind: "Value from a story",
        plan: "The plant starts at 6 centimeters and adds 3 each week. Write h = 3w + 6, then put in w = 8.",
        card: { type: "numeric", prompt: "A plant is 6 centimeters tall and grows 3 centimeters every week. What is its height, in centimeters, after 8 weeks?", answer: 30 },
        steps: [
          { work: "h = 3w + 6", why: "It starts at 6 and adds 3 each week." },
          { work: "h = 3 × 8 + 6", why: "The question asks about week 8, so w = 8." },
          { work: "h = 24 + 6 = 30", why: "Multiply, then add the start." },
        ],
        answer: "30",
        check: "Count up from 6 by 3 eight times: 9, 12, 15, 18, 21, 24, 27, 30.",
      },
      {
        kind: "Working backward in a story",
        plan: "Write c = 3d + 5, set it equal to 29, and solve for d.",
        card: { type: "numeric", prompt: "A taxi ride costs $5 to start, plus $3 for each mile. A ride costs $29. How many miles long is it?", answer: 8 },
        steps: [
          { work: "29 = 3d + 5", why: "The ride costs $29, so the equation equals 29." },
          { work: "29 − 5 = 24, so 3d = 24", why: "Take away the $5 start fee first." },
          { work: "d = 24 ÷ 3 = 8 miles", why: "Each mile costs $3, so divide the $24 by 3." },
        ],
        answer: "8",
        check: "An 8-mile ride costs 3 × 8 + 5 = 24 + 5 = $29, the cost in the story.",
      },
      {
        kind: "Finding b from a point",
        plan: "The point (5, 4) is on the line. Put it into y = -2x + b and solve for b.",
        card: { type: "numeric", prompt: "A line has a rate of change of -2 and passes through the point (5, 4). In the equation y = -2x + b, what is b?", answer: 14 },
        steps: [
          { work: "4 = (-2) × 5 + b", why: "The point (5, 4) makes the equation true." },
          { work: "4 = -10 + b", why: "Work out (-2) × 5 = -10 first." },
          { work: "b = 4 + 10 = 14", why: "Add 10 to both sides to get b alone." },
        ],
        answer: "14",
        check: "y = -2x + 14 at x = 5: -10 + 14 = 4.",
      },
    ],
  },

  ideas: {
    "pa-proportional": {
      idea: "Two amounts are proportional when one is always the same number times the other. That number is the unit rate k: how much y you get for 1 of x. Double x and y doubles; zero x gives zero y. So y = kx, and its graph is a straight line through (0, 0).",
      everyday: "If songs cost $1.29 each, 10 songs cost $12.90 and 0 songs cost $0. The price per song is the unit rate.",
      picture: {
        kind: "graph",
        x: [0, 6],
        y: [0, 24],
        curves: [{ f: "linear", m: 4, b: 0, label: "y = 4x" }],
        points: [
          { x: 1, y: 4, label: "(1, 4)" },
          { x: 5, y: 20, label: "(5, 20)" },
        ],
      },
      caption: "Every point on the line has y ÷ x = 4, and at x = 1 the line is at the unit rate, 4.",
      why: ["Each 1 of x adds the same k to y, so y = kx.", "With no starting amount, x = 0 gives y = 0, so the line starts at the origin."],
    },
    "pa-rate-of-change": {
      idea: "Many things change by the same amount each step and start somewhere other than zero. The rate of change is how much y moves for each 1 that x moves, and it is negative when the amount goes down. The starting value, or initial value, is y when x is 0.",
      everyday: "A phone at 100 percent that loses 8 percent an hour has rate -8 and starting value 100.",
      picture: {
        kind: "table",
        headers: ["hours", "battery (%)"],
        rows: [
          ["0", "100"],
          ["1", "92"],
          ["2", "84"],
          ["3", "76"],
        ],
        note: "Each hour the battery drops 8, so the rate is -8. At 0 hours it is 100, the starting value.",
      },
      caption: "Read down the table: the same drop every row is the rate, and the row for 0 hours is the start.",
      why: ["Rate of change = (change in y) ÷ (change in x), between any two rows.", "To find the start, step back to x = 0, undoing the rate once for each step."],
    },
    "pa-linear-equations": {
      idea: "A line is a starting value plus the same change again and again. Write that as y = mx + b: m is the rate of change and b is y when x is 0. Once you know m and b you can find any point, or check whether a point fits.",
      everyday: "A streaming plan with a $10 setup fee and $4 a month costs c = 4n + 10 dollars after n months.",
      picture: {
        kind: "graph",
        x: [0, 6],
        y: [0, 36],
        curves: [{ f: "linear", m: 4, b: 10, label: "c = 4n + 10" }],
        points: [
          { x: 0, y: 10, label: "start (0, 10)" },
          { x: 5, y: 30, label: "(5, 30)" },
        ],
      },
      caption: "The line crosses the y-axis at the $10 start, then rises $4 for each month.",
      why: ["b is the value at x = 0, so it is where the line crosses the y-axis.", "m is added once for each step of x, so it multiplies x."],
    },
  },

  rules: {
    "pa-proportional": [
      { rule: "Unit rate = total ÷ count. It is k in y = kx.", example: "$7.50 for 3 cans → 7.50 ÷ 3 = $2.50 a can" },
      { rule: "A table is proportional when y ÷ x is the same in every row.", example: "(1.5, 6), (2.5, 10): 6 ÷ 1.5 = 4 and 10 ÷ 2.5 = 4" },
      { rule: "To compare two rates, find each one per 1 unit first.", example: "100 m in 20 s is 5 m/s; 75 m in 12.5 s is 6 m/s" },
    ],
    "pa-rate-of-change": [
      { rule: "Rate of change = (change in y) ÷ (change in x). Subtract in the same order on top and bottom.", example: "(1.5, 7) to (3.5, 2): -5 ÷ 2 = -2.5" },
      { rule: "Going down means a negative rate of change.", example: "Ice melts from 40 g to 31 g in 3 min → rate -3 g per min" },
      { rule: "Starting value = y at x = 0. Step back from a known point, undoing the rate.", example: "Rate 1.5, y = 9.5 at x = 3 → 9.5 − 4.5 = 5" },
    ],
    "pa-linear-equations": [
      { rule: "y = mx + b: m is the rate of change, b is the starting value.", example: "$2.50 a ride plus a $12 card → c = 2.5r + 12" },
      { rule: "Find m from two points, then put one point in to find b.", example: "(10, 25) and (20, 45): m = 2, 25 = 20 + b → b = 5" },
      { rule: "A point is on the line when its x gives its y in the equation.", example: "y = 1.5x + 2 at (4, 8): 6 + 2 = 8, so yes" },
    ],
  },

  standards: {
    "pa-proportional": ["8.EE.B.5", "7.RP.A.2.a", "7.RP.A.2.b", "7.RP.A.2.c"],
    "pa-rate-of-change": ["8.F.B.4"],
    "pa-linear-equations": ["8.F.B.4", "8.EE.B.6"],
  },

  standardDefs: [
    ["8.EE.B.5", "Graph proportional relationships, read the unit rate as the slope, and compare two proportional relationships shown in different ways."],
    ["8.EE.B.6", "Explain why a line has the same slope everywhere, and derive y = mx for a line through the origin and y = mx + b for one that is not."],
    ["8.F.B.4", "Find the rate of change and initial value of a linear function from a description or from two (x, y) points."],
    ["7.RP.A.2.a", "Decide whether two amounts are proportional, for example by checking for equal ratios in a table."],
    ["7.RP.A.2.b", "Find the constant of proportionality (unit rate) in tables, graphs, equations, diagrams and descriptions."],
    ["7.RP.A.2.c", "Write proportional relationships as equations, like y = kx."],
  ],

  calculator: { withheld: ["pa-proportional", "pa-rate-of-change", "pa-linear-equations"] },
};

/** Verified November 23, 2026: oEmbed 200 with the channel below, "playableInEmbed":true, length from the watch page. */
export const VIDEOS: CourseVideos = {
  "pa-proportional": {
    id: "pa-proportional-v",
    title: "Constant of proportionality from tables",
    channel: "Khan Academy",
    duration: "2:34",
    youtubeId: "rzDQ_ZIpi84",
  },
  "pa-rate-of-change": {
    id: "pa-rate-of-change-v",
    title: "Modeling with linear equations example 1",
    channel: "Khan Academy",
    duration: "4:58",
    youtubeId: "qPx7i1jwXX4",
  },
  "pa-linear-equations": {
    id: "pa-linear-equations-v",
    title: "Writing and graphing linear equations",
    channel: "Khan Academy",
    duration: "4:32",
    youtubeId: "LH5xq2SPAeU",
  },
};
