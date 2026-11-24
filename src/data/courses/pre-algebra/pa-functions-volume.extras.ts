import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Lesson videos, sourced November 23, 2026 from live YouTube searches, kept
 * only from the trusted channel list, then checked live: oEmbed returned 200
 * with the channel written here, and the watch page had "playableInEmbed":true
 * with the lengthSeconds written here as the duration. Titles are YouTube's
 * own, minus the channel name and Khan Academy's course breadcrumb. None of
 * these ids is used anywhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "pa-function-basics": {
    id: "pa-function-basics-v",
    title: "What is a function?",
    channel: "Khan Academy",
    duration: "7:56",
    youtubeId: "kvGsIo1TmsM",
  },
  "pa-comparing-functions": {
    id: "pa-comparing-functions-v",
    title: "Comparing linear functions 1",
    channel: "Khan Academy",
    duration: "2:22",
    youtubeId: "fZO-JylMFqY",
  },
  "pa-volume": {
    id: "pa-volume-v",
    title: "Volume",
    channel: "The Organic Chemistry Tutor",
    duration: "12:10",
    youtubeId: "VYGrZZEPq5Y",
  },
};

export const extras: CourseExtras = {
  examples: {
    "pa-function-basics": [
      {
        kind: "Is it a function (a table)",
        plan: "A function gives every input exactly one output. The plan: read the top row as the inputs and look for an input that shows up twice with different outputs, since that is the only thing that breaks a function.",
        card: {
          type: "multiple-choice",
          prompt: "A shop's price list. [[Item number: 3, 5, 9, 12, 5 | Price ($): 6, 4, 6, 8, 11]] Is the price a function of the item number? (A function gives each input exactly one output.)",
          answer: "No, one input has two different outputs",
          choices: ["Yes, each input has exactly one output", "No, one input has two different outputs", "No, two inputs share the same output"],
        },
        steps: [
          { work: "inputs (item numbers): 3, 5, 9, 12, 5", why: "The top row is the input. We check whether any item number is listed twice." },
          { work: "the item number 5 appears twice, with prices 4 and 11", why: "One item number with two different prices means the list cannot tell you a single price for item 5." },
          { work: "the prices 6 and 6 repeat, but that is fine", why: "Two different inputs may share an output. Only one input with two outputs breaks a function." },
          { work: "so it is not a function", why: "Item 5 has two outputs, so the answer is No." },
        ],
        answer: "No, one input has two different outputs",
        check: "Ask the list a question: what is the price of item 5? It says 4 and also 11, so there is no single answer. That is why it fails.",
      },
      {
        kind: "Which input breaks the rule",
        plan: "A list that was meant to be a function has one bad input. The plan: look in the top row for an input listed twice and compare its outputs, ignoring outputs that simply repeat.",
        card: {
          type: "numeric",
          prompt: "A vending machine log. [[Button pressed: 2, 5, 7, 5, 9 | Price charged ($): 3, 1, 3, 4, 2]] One input is listed with two different outputs. Which button is listed with two different prices?",
          answer: 5,
        },
        steps: [
          { work: "prices: 3 shows up for button 2 and for button 7", why: "Two inputs sharing an output is allowed, so the price 3 appearing twice is not the problem." },
          { work: "buttons: 5 shows up with the price 1 and with the price 4", why: "The button 5 is paired with two different prices. That is exactly what a function cannot do." },
          { work: "the button 5 breaks the rule", why: "Every other button appears once, so 5 is the only one to fix." },
        ],
        answer: "5",
        check: "Take out the second column for button 5 (price 4) and each button appears once, so it is a function.",
      },
      {
        kind: "A rule in words",
        plan: "The rule says what to do to the input, in order: add 2 first, then multiply by 3. The plan: start with 4 friends and do the two steps in that order.",
        card: {
          type: "numeric",
          prompt: "A party's pizza need is a function of the friends coming (the input). The rule: add 2 extra guests, then multiply by 3 slices each. How many slices, the output, are needed for 4 friends?",
          answer: 18,
        },
        steps: [
          { work: "add 2: 4 + 2 = 6", why: "The rule says to add the extra guests first, so 4 friends become 6 people before anything else happens." },
          { work: "multiply by 3: 6 × 3 = 18", why: "The second step works on the result of the first step, not on the original 4." },
          { work: "the output is 18 slices", why: "Both steps are done, so 18 is what the rule gives back for the input 4." },
        ],
        answer: "18",
        check: "Doing the steps in the wrong order gives 4 × 3 + 2 = 14, a different number. The order matters, and the rule says add first, so 18 is right.",
      },
      {
        kind: "A rule as an equation",
        plan: "The rule is y = x² − 7 and the input is −4. The plan: put −4 in place of x, in brackets, square it, then subtract 7.",
        card: { type: "numeric", prompt: "For the function y = x² − 7, what is y when x = -4?", answer: 9 },
        steps: [
          { work: "y = (−4)² − 7", why: "Brackets keep the minus sign with the 4, so the whole number −4 gets squared." },
          { work: "(−4)² = (−4) × (−4) = 16", why: "A negative times a negative is positive, so the square is 16, not −16." },
          { work: "y = 16 − 7 = 9", why: "Now finish the rule by subtracting 7 from the square." },
        ],
        answer: "9",
        check: "Try x = 4: 4² − 7 = 16 − 7 = 9 as well. Two inputs giving the same output is allowed, and it matches what we found.",
      },
      {
        kind: "Working back to the input",
        plan: "We know the bill, $49, and want the number of items. The rule multiplied by 6 and then subtracted 5, so the plan is to undo those steps in reverse order.",
        card: {
          type: "numeric",
          prompt: "A store's total is found by multiplying the items by $6, then subtracting a $5 coupon. One bill was $49. How many items were bought?",
          answer: 9,
        },
        steps: [
          { work: "undo subtracting 5: 49 + 5 = 54", why: "Taking off the coupon was the last thing the rule did, so it is undone first. Adding 5 undoes it." },
          { work: "undo multiplying by 6: 54 ÷ 6 = 9", why: "Dividing undoes multiplying, which takes us back to the number of items." },
          { work: "9 items were bought", why: "Both steps of the rule have been undone, so 9 is the original input." },
        ],
        answer: "9",
        check: "Run the rule forward on 9 items: 9 × 6 = 54, and 54 − 5 = 49. That is the bill we were given.",
      },
      {
        kind: "Finding the rule that fits a table",
        plan: "Four rules, three columns of the table. The plan: test each rule on every column. A rule that misses even one column is out, so a rule that only fits the first column is not enough.",
        card: {
          type: "multiple-choice",
          prompt: "[[Hours babysat (x): 1, 3, 5 | Pay in dollars (y): 5, 11, 17]] Which rule gives the pay y from the hours x?",
          answer: "y = 3x + 2",
          choices: ["y = x + 4", "y = 3x + 2", "y = 5x", "y = -x + 6"],
        },
        steps: [
          { work: "y = x + 4: (1) + 4 = 5, (3) + 4 = 7", why: "It works for 1 hour, then gives 7 for 3 hours instead of 11, so it is out." },
          { work: "y = 5x: 5(1) = 5, 5(3) = 15", why: "Again the first column fits, and 3 hours gives 15 instead of 11. Out." },
          { work: "y = -x + 6: -(1) + 6 = 5, -(3) + 6 = 3", why: "The first column fits once more, and the second does not. All three wrong rules only match the first column." },
          { work: "y = 3x + 2: 3(1) + 2 = 5, 3(3) + 2 = 11, 3(5) + 2 = 17", why: "This rule gives the right pay for every number of hours, so it is the rule behind the table." },
        ],
        answer: "y = 3x + 2",
        check: "The pay goes up by 6 each time the hours go up by 2, which is 3 per hour. That matches the 3 in front of x.",
      },
    ],

    "pa-comparing-functions": [
      {
        kind: "Rate of change from a table",
        plan: "The bill grows steadily and we want the rate of change, how many dollars it goes up for each hour. The plan: take two columns and divide the change in the bill by the change in the hours.",
        card: {
          type: "numeric",
          prompt: "[[Hours worked: 2, 4, 6, 8 | Bill ($): 90, 150, 210, 270]] The bill grows steadily. What is the rate of change, in dollars per hour? (It is how much the bill changes each hour.)",
          answer: 30,
        },
        steps: [
          { work: "columns (2, 90) and (4, 150)", why: "Any two columns of a steady table give the same rate, so pick two that are easy to subtract." },
          { work: "change in bill: 150 − 90 = 60; change in hours: 4 − 2 = 2", why: "Subtract in the same order for both rows, second column minus first column, so the signs come out right." },
          { work: "rate of change = 60 ÷ 2 = 30 dollars per hour", why: "The hours jump by 2, so the bill's change of 60 is shared over 2 hours: 30 for each hour." },
        ],
        answer: "30",
        check: "From (6, 210) to (8, 270): 60 ÷ 2 = 30 again. Every pair of columns gives the same rate, as it should for a steady table.",
      },
      {
        kind: "Initial value from a table",
        plan: "The table does not show 0 minutes, and the initial value is the water left at 0 minutes. The plan: find the rate of change, then walk back from the first column to 0.",
        card: {
          type: "numeric",
          prompt: "[[Minutes: 3, 5, 7 | Water left (liters): 94, 86, 78]] The water drops steadily. What is the initial value, which is the water left at 0 minutes, in liters?",
          answer: 106,
        },
        steps: [
          { work: "rate of change: (86 − 94) ÷ (5 − 3) = −8 ÷ 2 = −4", why: "The water left goes down 8 while the minutes go up 2, so it drops 4 liters for every minute." },
          { work: "from 3 minutes back to 0 minutes is 3 steps", why: "Going back undoes the change, so each step back adds 4 liters instead of taking 4 away." },
          { work: "water left at 0 minutes: 94 + 3 × 4 = 106", why: "Three steps back add 12 to the 94 we had at 3 minutes. The tank started with 106 liters." },
        ],
        answer: "106",
        check: "The rule is y = -4x + 106. Try x = 7: -4(7) + 106 = -28 + 106 = 78, which matches the last column.",
      },
      {
        kind: "Comparing an equation with a table",
        plan: "Gym A is an equation and Gym B is a table. We compare initial values, the cost at 0 months, so the plan is to read A's from its equation and work out B's from its table.",
        card: {
          type: "multiple-choice",
          prompt: "Gym A: y = 25x + 40, where x is months and y is dollars. [[Months: 1, 2, 3 | Gym B cost ($): 60, 110, 160]] Which gym costs more to join, at 0 months? (That is the initial value.)",
          answer: "Gym A",
          choices: ["Gym A", "Gym B", "They are the same"],
        },
        steps: [
          { work: "Gym A: y = 25x + 40, initial value 40", why: "In y = mx + b the number on its own, b, is the value of y when x is 0." },
          { work: "Gym B: rate (110 − 60) ÷ (2 − 1) = 50", why: "We need B's rate to walk back from 1 month to 0 months." },
          { work: "Gym B at 0 months: 60 − 50 = 10", why: "One step back from 1 month takes away one rate of 50, so Gym B costs 10 to join." },
          { work: "40 is greater than 10, so Gym A", why: "Gym B grows faster, 50 a month against 25. The question asks about joining, and A costs more at the start." },
        ],
        answer: "Gym A",
        check: "At 0 months, A gives 25(0) + 40 = 40 and B's rule y = 50x + 10 gives 10. A costs more at the start.",
      },
      {
        kind: "Two stories, one in words and one in a table",
        plan: "One saver is described in words, the other by a table that starts at week 1. The plan: write both as start + rate × weeks, find each total after 10 weeks, and subtract.",
        card: {
          type: "numeric",
          prompt: "Lena has $30 and saves $8 each week. Omar also saves at a steady rate: [[Weeks: 1, 2, 3, 4 | Omar's savings ($): 55, 60, 65, 70]] After 10 weeks, how many more dollars does the one with more money have?",
          answer: 10,
        },
        steps: [
          { work: "Lena: 30 + 8 × 10 = 110", why: "She starts with 30 dollars and adds 8 dollars for each of the 10 weeks." },
          { work: "Omar: rate 60 − 55 = 5 a week, start 55 − 5 = 50", why: "The table starts at week 1, so step back one week to find what he had at week 0." },
          { work: "Omar after 10 weeks: 50 + 5 × 10 = 100", why: "Same rule as for Lena: start plus rate times weeks." },
          { work: "110 − 100 = 10", why: "Lena has more, and the question asks how many more dollars, so subtract the smaller total." },
        ],
        answer: "10",
        check: "Omar starts 20 dollars ahead, and Lena gains 3 dollars a week on him. After 10 weeks she gains 30, so she ends 30 − 20 = 10 ahead.",
      },
      {
        kind: "Linear or not, from a table",
        plan: "The weeks go up by 1 each time. The plan: find how much the height changes at each step. A linear function changes by the same amount every time.",
        card: {
          type: "multiple-choice",
          prompt: "A plant is measured each week. [[Weeks: 0, 1, 2, 3 | Height (cm): 2, 3, 6, 11]] How does it change from one week to the next? (If the change is the same every time, the function is linear.)",
          answer: "It changes by a bigger amount each week (not linear)",
          choices: ["It changes by the same amount each week (linear)", "It changes by a bigger amount each week (not linear)", "It changes by uneven amounts (not linear)"],
        },
        steps: [
          { work: "3 − 2 = 1, 6 − 3 = 3, 11 − 6 = 5", why: "Subtract each height from the next one to see how much the plant grew each week." },
          { work: "the changes are 1, 3, 5", why: "They are not the same, so the function is not linear. Linear needs one fixed change." },
          { work: "each change is bigger than the one before", why: "The plant grows faster every week, so the answer is a bigger amount each week, not just uneven." },
        ],
        answer: "It changes by a bigger amount each week (not linear)",
        check: "The heights fit y = x² + 2: 0 + 2 = 2, 1 + 2 = 3, 4 + 2 = 6, 9 + 2 = 11. A squared rule curves, so it is not linear.",
      },
      {
        kind: "A story with a start and a rate",
        plan: "The tank starts at 300 liters and loses 25 liters each minute. The plan: work out the total loss over 8 minutes and take it away from the start.",
        card: { type: "numeric", prompt: "A water tank holds 300 liters and drains 25 liters each minute. How many liters are left after 8 minutes?", answer: 100 },
        steps: [
          { work: "loss in 8 minutes: 25 × 8 = 200", why: "The tank loses 25 liters for each minute, so over 8 minutes the losses add up to 200." },
          { work: "300 − 200 = 100", why: "The tank started at 300 and went down, so take the loss away from the start." },
          { work: "100 liters are left", why: "That is the amount after 8 minutes of draining." },
        ],
        answer: "100",
        check: "Check backward: 100 + 200 = 300, the amount we started with.",
      },
      {
        kind: "Predicting from a table",
        plan: "We only see two columns of a steady table, and that is enough to find its rule. The plan: find the rate, find the starting height, then use the rule for 10 weeks.",
        card: {
          type: "numeric",
          prompt: "[[Weeks: 2, 6 | Height (cm): 11, 27]] The plant grows steadily. How tall will it be after 10 weeks, in cm?",
          answer: 43,
        },
        steps: [
          { work: "rate of change: (27 − 11) ÷ (6 − 2) = 16 ÷ 4 = 4", why: "The plant grew 16 cm over 4 weeks, so it grows 4 cm each week." },
          { work: "initial value: 11 − 4 × 2 = 3, so y = 4x + 3", why: "Go back 2 weeks from the first column: take away 2 weeks of growth to get the height at 0 weeks." },
          { work: "y = 4(10) + 3 = 43", why: "Now put 10 weeks into the rule." },
        ],
        answer: "43",
        check: "From 6 weeks to 10 weeks is 4 more weeks, so 27 + 4 × 4 = 43. Same answer.",
      },
    ],

    "pa-volume": [
      {
        kind: "Cylinder with 3.14",
        plan: "A cylinder is a stack of circles, so its volume is the circle's area times the height, V = πr²h. The plan: square the radius, multiply by the height and by 3.14, then round.",
        card: { type: "numeric", prompt: "A cylindrical can has a radius of 3 cm and a height of 8 cm. What is its volume in cubic centimeters? Use 3.14 and round to the nearest tenth.", answer: 226.1, decimalPlaces: 1 },
        steps: [
          { work: "V = πr²h = 3.14 × 3² × 8", why: "The base is a circle with area πr², and the cylinder stacks that circle 8 cm high." },
          { work: "3² = 9, and 9 × 8 = 72", why: "Square the radius first, then multiply by the height. The order of multiplying does not matter." },
          { work: "3.14 × 72 = 226.08", why: "The problem says to use 3.14 for π." },
          { work: "to the nearest tenth: 226.1", why: "The hundredths digit is 8, which is 5 or more, so the tenths digit rounds up from 0 to 1." },
        ],
        answer: "226.1",
        check: "A box 6 by 6 by 8 around the can holds 288 cubic cm. The cylinder fits inside it with room left in the corners, so about 226 makes sense.",
      },
      {
        kind: "Cone in terms of π",
        plan: "The cup is a cone, and the problem gives the diameter, not the radius. The plan: halve the diameter, use V = (1/3)πr²h, and keep π as a symbol.",
        card: {
          type: "multiple-choice",
          prompt: "A cone-shaped paper cup has a diameter of 8 cm and a height of 9 cm. What is its volume in cubic centimeters? Leave your answer in terms of π (write π as a symbol, like 12π).",
          answer: "48π",
          choices: ["144π", "48π", "192π", "24π"],
        },
        steps: [
          { work: "radius = 8 ÷ 2 = 4", why: "Every volume formula uses the radius, which is half the diameter." },
          { work: "V = (1/3)π × 4² × 9", why: "A cone holds one third of the cylinder with the same base and height." },
          { work: "4² × 9 = 16 × 9 = 144", why: "Work out the numbers that multiply π, leaving π itself alone." },
          { work: "144 ÷ 3 = 48, so V = 48π", why: "Taking one third gives the cone's share. The answer keeps π, as the problem asks." },
        ],
        answer: "48π",
        check: "A cylinder of the same size would hold 144π, and 3 cups of 48π fill it exactly: 3 × 48 = 144.",
      },
      {
        kind: "Sphere with 3.14",
        plan: "A sphere's volume is (4/3)πr³. The plan: cube the radius, multiply by 4 and by 3.14, divide by 3, then round to the nearest tenth.",
        card: { type: "numeric", prompt: "A spherical water balloon has a radius of 5 cm. What is its volume in cubic centimeters? Use 3.14 and round to the nearest tenth.", answer: 523.3, decimalPlaces: 1 },
        steps: [
          { work: "V = (4/3)πr³ = 4 × 3.14 × 5³ ÷ 3", why: "Multiplying by 4/3 is the same as multiplying by 4 and dividing by 3." },
          { work: "5³ = 5 × 5 × 5 = 125", why: "A volume grows in three directions, so the radius is cubed, not squared." },
          { work: "4 × 3.14 × 125 = 1570, and 1570 ÷ 3 ≈ 523.33", why: "Multiply first, then divide by 3. The division does not come out even." },
          { work: "to the nearest tenth: 523.3", why: "The hundredths digit is 3, less than 5, so the tenths digit stays 3." },
        ],
        answer: "523.3",
        check: "The balloon fits in a box 10 by 10 by 10, which holds 1000 cubic cm. A balloon fills a bit over half of its box, and 523 is just over half.",
      },
      {
        kind: "Missing height",
        plan: "We know the can's volume, 144π, and its radius, 3. The plan: put both into V = πr²h and solve for h.",
        card: { type: "numeric", prompt: "A cylindrical can has a volume of 144π cubic centimeters and a radius of 3 cm. What is its height in centimeters?", answer: 16 },
        steps: [
          { work: "144π = π × 3² × h", why: "The volume formula still holds. Now the height is the unknown." },
          { work: "cancel π: 144 = 9 × h", why: "π is on both sides, so dividing both sides by π removes it." },
          { work: "h = 144 ÷ 9 = 16", why: "Dividing by 9 undoes multiplying by 9 and leaves h alone." },
        ],
        answer: "16",
        check: "Put it back: π × 3² × 16 = π × 9 × 16 = 144π, the volume we started with.",
      },
      {
        kind: "Missing radius",
        plan: "We know the cone's volume, 100π, and its height, 12. The plan: put them into V = (1/3)πr²h, get r² alone, then take the square root.",
        card: { type: "numeric", prompt: "A cone-shaped funnel has a volume of 100π cubic centimeters and a height of 12 cm. What is its radius in centimeters?", answer: 5 },
        steps: [
          { work: "100π = (1/3)π × r² × 12", why: "The cone formula holds with the numbers we know put in. The radius is the unknown." },
          { work: "cancel π and multiply by 3: 300 = r² × 12", why: "Dividing by π and multiplying by 3 clears both the π and the one third." },
          { work: "r² = 300 ÷ 12 = 25", why: "Dividing by the height leaves the radius squared." },
          { work: "r = 5", why: "5 × 5 = 25, so the radius is 5. Stopping at 25 would give r², not r." },
        ],
        answer: "5",
        check: "Put it back: (1/3)π × 5² × 12 = (1/3)π × 300 = 100π. That is the volume we were given.",
      },
      {
        kind: "Sphere in terms of π",
        plan: "The problem gives the diameter of a sphere. The plan: halve it, cube the radius, multiply by 4/3, and keep π in the answer.",
        card: {
          type: "multiple-choice",
          prompt: "A spherical globe has a diameter of 12 in. What is its volume in cubic inches? Leave your answer in terms of π (write π as a symbol, like 12π).",
          answer: "288π",
          choices: ["216π", "144π", "288π", "2304π"],
        },
        steps: [
          { work: "radius = 12 ÷ 2 = 6", why: "The sphere formula uses the radius, and the radius is half the diameter." },
          { work: "V = (4/3)π × 6³", why: "This is the sphere formula with the radius put in." },
          { work: "6³ = 216", why: "Cube the radius: 6 × 6 × 6. Squaring would give 36, the wrong power." },
          { work: "4 × 216 ÷ 3 = 288, so V = 288π", why: "Multiply by 4 and divide by 3 for the 4/3. π stays as a symbol." },
        ],
        answer: "288π",
        check: "Using the diameter by mistake gives (4/3) × 12³ = 2304, eight times too big. 288 × 8 = 2304, so halving first matters.",
      },
      {
        kind: "Cone and cylinder together",
        plan: "The cone and the cylinder share a radius and a height. The plan: use the fact that a cone holds exactly one third of the matching cylinder.",
        card: { type: "numeric", prompt: "A cone-shaped paper cup and a cylindrical glass have the same radius and the same height. The cylindrical glass holds 240 cubic centimeters. How many cubic centimeters does the cone-shaped cup hold?", answer: 80 },
        steps: [
          { work: "cylinder: V = πr²h; cone: V = (1/3)πr²h", why: "The two formulas are the same except for the one third, so the cone is one third of the cylinder." },
          { work: "cone = 240 ÷ 3 = 80", why: "One third of the cylinder's volume is the cone's volume." },
        ],
        answer: "80",
        check: "Fill the cone 3 times and pour it into the cylinder: 3 × 80 = 240, exactly full.",
      },
    ],
  },

  ideas: {
    "pa-function-basics": {
      idea: "A function is a machine with one rule: put in an input, get out exactly one output. The same input must give the same output every time. Two different inputs are allowed to give the same output. What a function can never do is give one input two different outputs.",
      everyday: "A vending machine is a function: press B4 and you get the same snack every time. If B4 sometimes gave chips and sometimes gave gum, it would not be a function.",
      picture: {
        kind: "table",
        headers: ["input (button)", "output (snack)"],
        rows: [
          ["A1", "chips"],
          ["A2", "pretzels"],
          ["B4", "chips"],
          ["C3", "gum"],
        ],
        note: "Each button gives one snack. A1 and B4 share chips, and that is fine.",
      },
      caption: "Every input in the left column appears once with one output. Repeated outputs on the right do not break the rule.",
      why: [
        "A function has to answer the question \"what do I get for this input?\" with one answer.",
        "Two inputs landing on the same output still gives each input one answer, so it is allowed.",
      ],
    },
    "pa-comparing-functions": {
      idea: "A linear function changes by the same amount each time x goes up by 1. That amount is the rate of change, and the value at x = 0 is the initial value. Once you know those two numbers, you know the whole function, whether it came as a table, a rule or a story, so you can compare any two of them.",
      everyday: "One phone plan starts at $9 and adds $2 per GB. Another starts lower and adds $5 per GB. The second is cheaper at first and costs more once you use enough data.",
      picture: {
        kind: "graph",
        x: [0, 6],
        y: [0, 30],
        curves: [
          { f: "linear", m: 2, b: 9, label: "y = 2x + 9" },
          { f: "linear", m: 5, b: 0, label: "y = 5x" },
        ],
        points: [{ x: 3, y: 15, label: "(3, 15)" }],
      },
      caption: "y = 2x + 9 starts higher, y = 5x climbs faster. They meet at (3, 15), and after that the steeper line is on top.",
      why: [
        "Equal steps in x give equal changes in y, so a linear table changes by the same amount every row.",
        "The rate tells how fast a function grows, the initial value tells where it starts. Compare the one the question asks about.",
      ],
    },
    "pa-volume": {
      idea: "Volume is how much space a shape fills. A cylinder is a stack of circles, so its volume is the circle's area times the height: πr²h. A cone with the same base and height holds exactly one third of that cylinder. A sphere of radius r holds (4/3)πr³.",
      everyday: "Fill a cone-shaped cup with water and pour it into a glass with the same base and height. It takes three cupfuls to fill the glass.",
      picture: {
        kind: "figure",
        width: 20,
        height: 10,
        polygons: [
          { points: [[1, 1], [7, 1], [7, 7], [1, 7]] },
          { points: [[11, 1], [17, 1], [14, 7]] },
        ],
        segments: [
          { from: [4, 1], to: [7, 1], label: "3" },
          { from: [14, 1], to: [14, 7], label: "6", dashed: true },
        ],
        points: [{ at: [4, 1] }, { at: [14, 1] }],
        notes: [
          { at: [4, 8.5], text: "cylinder: 54π" },
          { at: [14, 8.5], text: "cone: 18π" },
        ],
      },
      caption: "Seen from the side, both shapes have radius 3 and height 6. The cylinder holds 9 × 6 = 54π and the cone holds one third of it, 18π.",
      why: [
        "Area of the circle times height counts every layer of the cylinder.",
        "A cone narrows to a point, and it holds exactly one third of its cylinder.",
        "Volume uses three lengths, so a sphere cubes its radius.",
      ],
    },
  },

  rules: {
    "pa-function-basics": [
      { rule: "A function gives each input exactly one output.", example: "(20, 3) and (20, 8) in one list: not a function" },
      { rule: "Outputs may repeat. Two inputs sharing an output is still a function.", example: "(21, 4) and (30, 4): fine" },
      { rule: "To evaluate, put the input in place of x, in brackets, and follow the order of operations.", example: "y = 2x² for x = -10: 2(100) = 200" },
      { rule: "To find the input from an output, undo the steps in reverse order.", example: "× 9 then + 4 gave 184: (184 − 4) ÷ 9 = 20" },
    ],
    "pa-comparing-functions": [
      { rule: "Rate of change = change in y ÷ change in x, using the same two pairs.", example: "(10, 50) to (20, 90): 40 ÷ 10 = 4" },
      { rule: "The initial value is y when x = 0. In y = mx + b it is b.", example: "y = 4x + 30 starts at 30" },
      { rule: "A table is linear when y changes by the same amount for each step of 1 in x.", example: "100, 90, 80, 70: down 10 each time, linear" },
      { rule: "A story with a start and a steady rate is y = start + rate × x.", example: "$40 plus $15 a day: y = 15x + 40" },
    ],
    "pa-volume": [
      { rule: "Cylinder: V = πr²h. Cone: V = (1/3)πr²h, one third of the matching cylinder.", example: "r = 20, h = 30: cylinder 12000π, cone 4000π" },
      { rule: "Sphere: V = (4/3)πr³. Cube the radius.", example: "r = 15: (4/3)π × 3375 = 4500π" },
      { rule: "Every formula uses the radius. Halve a diameter first.", example: "diameter 50 → radius 25" },
      { rule: "Missing radius or height: put in what you know, cancel π, then solve.", example: "1600π = π × 20² × h → h = 4" },
    ],
  },

  standards: {
    "pa-function-basics": ["8.F.A.1"],
    "pa-comparing-functions": ["8.F.A.2", "8.F.A.3", "8.F.B.4"],
    "pa-volume": ["8.G.C.9"],
  },

  standardDefs: [
    ["8.F.A.1", "Know that a function is a rule giving each input exactly one output, and read inputs and outputs from it."],
    ["8.F.A.2", "Compare two functions shown in different ways, such as a rule, a table or words, by their rates and starting values."],
    ["8.F.A.3", "Interpret y = mx + b as a linear function whose graph is a straight line, and give examples of functions that are not linear."],
    ["8.F.B.4", "Find the rate of change and initial value of a linear function from a description, a table or two (x, y) points."],
    ["8.G.C.9", "Know and use the volume formulas for cones, cylinders and spheres to solve real problems."],
  ],

  calculator: {
    withheld: ["pa-function-basics", "pa-comparing-functions"],
    offered: ["pa-volume"],
  },
};
