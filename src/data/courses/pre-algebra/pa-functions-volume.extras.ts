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
        kind: "Which list is a function",
        plan: "Four lists of pairs, and only one is a function. The plan: scan each list for an input that shows up twice with different outputs, since that is the only thing that breaks a function.",
        card: {
          type: "multiple-choice",
          prompt: "Which list of (input, output) pairs is a function? A: (1, 5), (2, 7), (1, 9), (3, 4). B: (0, 3), (4, 6), (5, 2), (4, 8). C: (2, 6), (3, 6), (7, 1), (8, 0). D: (6, 2), (9, 5), (6, 3), (1, 1).",
          answer: "C",
          choices: ["A", "B", "C", "D"],
        },
        steps: [
          { work: "A: the input 1 gives 5 and also 9", why: "One input with two different outputs means the rule cannot tell you a single answer for 1, so A is out." },
          { work: "B: the input 4 gives 6 and also 8", why: "The same problem as A: the input 4 has two outputs, so B is not a function." },
          { work: "D: the input 6 gives 2 and also 3", why: "Again one input, two outputs. D is out as well." },
          { work: "C: inputs 2, 3, 7, 8 each appear once", why: "In C the outputs 6 and 6 repeat. That is fine: two inputs may share an output. Each input still has just one output." },
        ],
        answer: "C",
        check: "Ask C a question: what does 3 give? Only 6. What does 7 give? Only 1. Every input has one answer, so C is a function.",
      },
      {
        kind: "Which input breaks the rule",
        plan: "A list that was meant to be a function has one bad input. The plan: look for an input listed twice and compare its outputs, ignoring outputs that simply repeat.",
        card: { type: "numeric", prompt: "These (input, output) pairs were meant to make a function: (5, 12), (8, 3), (10, 12), (8, 7), (11, 6). One input breaks the rule. Which input is it?", answer: 8 },
        steps: [
          { work: "outputs: 12 shows up for 5 and for 10", why: "Two inputs sharing an output is allowed, so 12 appearing twice is not the problem." },
          { work: "inputs: 8 shows up in (8, 3) and in (8, 7)", why: "The input 8 is paired with two different outputs, 3 and 7. That is exactly what a function cannot do." },
          { work: "the input 8 breaks the rule", why: "Every other input, 5, 10 and 11, appears once, so 8 is the only one to fix." },
        ],
        answer: "8",
        check: "Take out (8, 7) and the list is (5, 12), (8, 3), (10, 12), (11, 6). Now each input appears once, so it is a function.",
      },
      {
        kind: "A rule in words",
        plan: "The rule says what to do to the input, in order: add 6 first, then multiply by 3. The plan: start with 4 and do the two steps in that order.",
        card: { type: "numeric", prompt: "A function takes its input, adds 6, then multiplies it by 3. What is the output when the input is 4?", answer: 30 },
        steps: [
          { work: "add 6: 4 + 6 = 10", why: "The rule says to add 6 first, so the input 4 becomes 10 before anything else happens." },
          { work: "multiply by 3: 10 × 3 = 30", why: "The second step works on the result of the first step, not on the original input." },
          { work: "the output is 30", why: "Both steps are done, so 30 is what the function gives back for the input 4." },
        ],
        answer: "30",
        check: "Doing the steps in the wrong order gives 4 × 3 + 6 = 18, a different number. The order matters, and the rule says add first, so 30 is right.",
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
        plan: "We know the output, 49, and want the input. The rule multiplied by 6 and then subtracted 5, so the plan is to undo those steps in reverse order.",
        card: { type: "numeric", prompt: "A function multiplies its input by 6, then subtracts 5. The output is 49. What was the input?", answer: 9 },
        steps: [
          { work: "undo subtracting 5: 49 + 5 = 54", why: "Subtracting 5 was the last thing the rule did, so it comes off first. Adding 5 undoes it." },
          { work: "undo multiplying by 6: 54 ÷ 6 = 9", why: "Dividing undoes multiplying, which takes us back to the number the rule started with." },
          { work: "the input was 9", why: "Both steps of the rule have been undone, so 9 is the original input." },
        ],
        answer: "9",
        check: "Run the rule forward on 9: 9 × 6 = 54, and 54 − 5 = 49. That is the output we were given.",
      },
      {
        kind: "Finding the rule that fits",
        plan: "Four rules, three pairs. The plan: test each rule on every pair. A rule that misses even one pair is out, so a rule that only fits the first pair is not enough.",
        card: {
          type: "multiple-choice",
          prompt: "Which rule gives all of these (input, output) pairs: (1, 2), (3, 8), (5, 14)?",
          answer: "y = 3x − 1",
          choices: ["y = x + 1", "y = 3x − 1", "y = 2x", "y = -x + 3"],
        },
        steps: [
          { work: "y = x + 1: (1) + 1 = 2, (3) + 1 = 4", why: "It works for the input 1, then gives 4 for the input 3 instead of 8, so it is out." },
          { work: "y = 2x: 2(1) = 2, 2(3) = 6", why: "Again the first pair fits, and the input 3 gives 6 instead of 8. Out." },
          { work: "y = -x + 3: -(1) + 3 = 2, -(3) + 3 = 0", why: "The first pair fits once more, and the second does not. All three wrong rules only match (1, 2)." },
          { work: "y = 3x − 1: 3(1) − 1 = 2, 3(3) − 1 = 8, 3(5) − 1 = 14", why: "This rule gives the right output for every input, so it is the function behind the pairs." },
        ],
        answer: "y = 3x − 1",
        check: "The outputs go up by 6 each time the input goes up by 2, which is 3 per step of 1. That matches the 3 in front of x.",
      },
    ],

    "pa-comparing-functions": [
      {
        kind: "Rate of change from a table",
        plan: "The table is linear and we want its rate of change, how much y changes for each 1 that x goes up. The plan: take two pairs and divide the change in y by the change in x.",
        card: { type: "numeric", prompt: "A linear function has these (x, y) pairs: (0, 4), (2, 10), (4, 16), (6, 22). What is its rate of change?", answer: 3 },
        steps: [
          { work: "pairs (0, 4) and (2, 10)", why: "Any two pairs of a linear function give the same rate, so pick two that are easy to subtract." },
          { work: "change in y: 10 − 4 = 6; change in x: 2 − 0 = 2", why: "Subtract in the same order for both, second pair minus first pair, so the signs come out right." },
          { work: "rate of change = 6 ÷ 2 = 3", why: "The x-values jump by 2, so y's change of 6 is shared over 2 steps: 3 for each step of 1." },
        ],
        answer: "3",
        check: "From (4, 16) to (6, 22): 6 ÷ 2 = 3 again. Every pair gives the same rate, as it should for a linear function.",
      },
      {
        kind: "Initial value from a table",
        plan: "The table does not show x = 0, and the initial value is y at x = 0. The plan: find the rate of change, then walk back from the first pair to x = 0.",
        card: { type: "numeric", prompt: "A linear function has these (x, y) pairs: (3, 5), (5, 1), (7, -3). What is its initial value, the value of y when x = 0?", answer: 11 },
        steps: [
          { work: "rate of change: (1 − 5) ÷ (5 − 3) = −4 ÷ 2 = −2", why: "y goes down 4 while x goes up 2, so y drops 2 for every step of 1 in x." },
          { work: "from x = 3 back to x = 0 is 3 steps", why: "Going back undoes the change, so each step back adds 2 instead of taking 2 away." },
          { work: "y at x = 0: 5 + 3 × 2 = 11", why: "Three steps back add 6 to the 5 we had at x = 3, which gives the initial value." },
        ],
        answer: "11",
        check: "The rule is y = -2x + 11. Try x = 7: -2(7) + 11 = -14 + 11 = -3, which matches the last pair.",
      },
      {
        kind: "Comparing an equation with a table",
        plan: "Function A is an equation and Function B is a table. We compare initial values, so the plan is to read A's from its equation and work out B's from its table.",
        card: {
          type: "multiple-choice",
          prompt: "Function A is y = -2x + 15. Function B has the (x, y) pairs (1, 4), (3, 10), (5, 16). Which function has the greater initial value?",
          answer: "Function A",
          choices: ["Function A", "Function B", "They are the same"],
        },
        steps: [
          { work: "Function A: y = -2x + 15, initial value 15", why: "In y = mx + b the number on its own, b, is the value of y when x is 0." },
          { work: "Function B: rate (10 − 4) ÷ (3 − 1) = 3", why: "We need B's rate to walk back from x = 1 to x = 0." },
          { work: "B at x = 0: 4 − 3 = 1", why: "One step back from x = 1 takes away one rate of 3, so B starts at 1." },
          { work: "15 is greater than 1, so Function A", why: "B grows faster, with rate 3 against −2. The question asks about starting values, and A starts higher." },
        ],
        answer: "Function A",
        check: "At x = 0, A gives -2(0) + 15 = 15 and B's rule y = 3x + 1 gives 1. A is higher at the start.",
      },
      {
        kind: "Two stories, one in words and one in a table",
        plan: "One saver is described in words, the other by a table that starts at week 1. The plan: write both as start + rate × weeks, find each total after 10 weeks, and subtract.",
        card: { type: "numeric", prompt: "Lena has $30 and saves $8 each week. Omar's savings follow these (week, dollars) pairs: (1, 55), (2, 60), (3, 65), (4, 70). Both save at a steady rate. After 10 weeks, how many more dollars does the one with more money have?", answer: 10 },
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
        kind: "Linear or not, from tables",
        plan: "In every table x goes up by 1 each time. The plan: find how much y changes at each step. A linear table changes by the same amount every time.",
        card: {
          type: "multiple-choice",
          prompt: "Which table shows a nonlinear function? A: (0, 1), (1, 4), (2, 7), (3, 10). B: (0, 9), (1, 7), (2, 5), (3, 3). C: (0, 2), (1, 3), (2, 6), (3, 11). D: (0, -4), (1, 1), (2, 6), (3, 11).",
          answer: "C",
          choices: ["A", "B", "C", "D"],
        },
        steps: [
          { work: "A: +3, +3, +3; B: −2, −2, −2; D: +5, +5, +5", why: "Each of these changes by one fixed amount per step, so A, B and D are all linear." },
          { work: "C: +1, +3, +5", why: "The changes grow each time. A changing rate is what makes a function nonlinear." },
          { work: "so the nonlinear one is C", why: "C is the only table whose change from one row to the next is not constant." },
        ],
        answer: "C",
        check: "C fits y = x² + 2: 0 + 2 = 2, 1 + 2 = 3, 4 + 2 = 6, 9 + 2 = 11. A squared rule curves, so it is not linear.",
      },
      {
        kind: "A story with a start and a rate",
        plan: "The tank starts at 300 liters and loses 25 liters each minute. The plan: work out the total loss over 8 minutes and take it away from the start.",
        card: { type: "numeric", prompt: "A water tank holds 300 liters and drains 25 liters each minute. The amount left is a linear function of time. How many liters are left after 8 minutes?", answer: 100 },
        steps: [
          { work: "start: 300; rate: down 25 each minute", why: "The initial value is what the tank holds at time 0, and draining means the rate takes water away." },
          { work: "change over 8 minutes: 25 × 8 = 200", why: "The same 25 liters drain every minute, so 8 minutes drain 8 times as much." },
          { work: "300 − 200 = 100", why: "Take the water that drained away from what the tank held at the start." },
        ],
        answer: "100",
        check: "The tank would be empty after 300 ÷ 25 = 12 minutes. After 8 minutes, 4 minutes of water are left: 4 × 25 = 100.",
      },
      {
        kind: "Predicting from two points",
        plan: "We know two points of a line and want y at x = 10. The plan: find the rate of change, then the initial value, then use y = mx + b.",
        card: { type: "numeric", prompt: "A linear function goes through (2, 1) and (6, 13). What is y when x = 10?", answer: 25 },
        steps: [
          { work: "rate of change: (13 − 1) ÷ (6 − 2) = 12 ÷ 4 = 3", why: "Change in y over change in x tells how much y grows for each step of 1 in x." },
          { work: "initial value: 1 − 3 × 2 = -5, so y = 3x − 5", why: "From x = 2 back to x = 0 is two steps back, which takes away 3 twice." },
          { work: "y = 3(10) − 5 = 25", why: "Put the new x into the rule to predict its y." },
        ],
        answer: "25",
        check: "From (6, 13) to x = 10 is 4 more steps of 3, which adds 12: 13 + 12 = 25. Same answer by counting.",
      },
    ],

    "pa-volume": [
      {
        kind: "Cylinder with 3.14",
        plan: "A cylinder is a stack of circles, so its volume is the circle's area times the height, V = πr²h. The plan: square the radius, multiply by the height and by 3.14, then round.",
        card: { type: "numeric", prompt: "A cylinder has a radius of 3 cm and a height of 8 cm. What is its volume in cubic centimeters? Use 3.14 and round to the nearest tenth.", answer: 226.1, decimalPlaces: 1 },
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
          prompt: "A cone-shaped paper cup has a diameter of 8 cm and a height of 9 cm. What is its volume in cubic centimeters? Leave your answer in terms of π.",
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
        card: { type: "numeric", prompt: "A spherical ball has a radius of 5 in. What is its volume in cubic inches? Use 3.14 and round to the nearest tenth.", answer: 523.3, decimalPlaces: 1 },
        steps: [
          { work: "V = (4/3)πr³ = 4 × 3.14 × 5³ ÷ 3", why: "Multiplying by 4/3 is the same as multiplying by 4 and dividing by 3." },
          { work: "5³ = 5 × 5 × 5 = 125", why: "A volume grows in three directions, so the radius is cubed, not squared." },
          { work: "4 × 3.14 × 125 = 1570, and 1570 ÷ 3 ≈ 523.33", why: "Multiply first, then divide by 3. The division does not come out even." },
          { work: "to the nearest tenth: 523.3", why: "The hundredths digit is 3, less than 5, so the tenths digit stays 3." },
        ],
        answer: "523.3",
        check: "The ball fits in a box 10 by 10 by 10, which holds 1000 cubic inches. A ball fills a bit over half of its box, and 523 is just over half.",
      },
      {
        kind: "Missing height",
        plan: "We know the can's volume, 180π, and its radius, 3. The plan: put both into V = πr²h and solve for h.",
        card: { type: "numeric", prompt: "A cylindrical can has a volume of 180π cubic centimeters and a radius of 3 cm. What is its height in centimeters?", answer: 20 },
        steps: [
          { work: "180π = π × 3² × h", why: "The volume formula still holds. Now the height is the unknown." },
          { work: "cancel π: 180 = 9 × h", why: "π is on both sides, so dividing both sides by π removes it." },
          { work: "h = 180 ÷ 9 = 20", why: "Dividing by 9 undoes multiplying by 9 and leaves h alone." },
        ],
        answer: "20",
        check: "Put it back: π × 3² × 20 = π × 9 × 20 = 180π, the volume we started with.",
      },
      {
        kind: "Missing radius",
        plan: "We know the cone's volume, 100π, and its height, 12. The plan: put them into V = (1/3)πr²h, get r² alone, then take the square root.",
        card: { type: "numeric", prompt: "A cone has a volume of 100π cubic inches and a height of 12 in. What is its radius in inches?", answer: 5 },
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
          prompt: "A sphere has a diameter of 12 ft. What is its volume in cubic feet? Leave your answer in terms of π.",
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
        card: { type: "numeric", prompt: "A cone and a cylinder have the same radius and the same height. The cylinder holds 240 cubic inches. How many cubic inches does the cone hold?", answer: 80 },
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
