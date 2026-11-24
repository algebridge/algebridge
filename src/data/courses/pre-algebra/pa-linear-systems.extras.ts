import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Pre-Algebra unit 4 (IM Grade 8 Unit 4, our own wording): worked examples,
 * ideas, rules, standards, calculator and videos for its three skills.
 */
export const extras: CourseExtras = {
  examples: {
    "pa-variables-both-sides": [
      {
        kind: "x on both sides",
        plan: "x shows up on both sides. The plan: move the x-terms to the left, move the plain numbers to the right, then divide.",
        card: { type: "numeric", prompt: "Solve for x: 6x + 5 = 2x − 7.", answer: -3 },
        steps: [
          { work: "subtract 2x from both sides: 4x + 5 = -7", why: "Doing the same thing to both sides keeps them equal. Taking 2x from each side leaves x only on the left." },
          { work: "subtract 5 from both sides: 4x = -12", why: "Now the 5 is in the way of the x-term, so take it from both sides too." },
          { work: "divide both sides by 4: x = -3", why: "4x means 4 times x, so dividing by 4 leaves x alone." },
        ],
        answer: "-3",
        check: "Put -3 back in: 6(-3) + 5 = -13 and 2(-3) − 7 = -13. Both sides match.",
      },
      {
        kind: "Distributing first",
        plan: "There are brackets on the left. The plan: distribute the -4 to both terms inside, then solve as usual.",
        card: { type: "numeric", prompt: "Solve for x: -4(x − 3) = 2x − 6.", answer: 3 },
        steps: [
          { work: "distribute -4: -4x + 12 = 2x − 6", why: "The -4 multiplies both terms in the brackets. A negative times a negative is positive, so -4 times -3 is +12." },
          { work: "subtract 2x from both sides: -6x + 12 = -6", why: "Gather the x-terms on the left by taking 2x from both sides." },
          { work: "subtract 12 from both sides: -6x = -18", why: "Move the plain number to the right by taking 12 from both sides." },
          { work: "divide both sides by -6: x = 3", why: "A negative divided by a negative is positive." },
        ],
        answer: "3",
        check: "Left: -4(3 − 3) = 0. Right: 2(3) − 6 = 0. They match.",
      },
      {
        kind: "Distributing a minus and combining",
        plan: "A minus sits in front of the brackets, and the left side has two x-terms. The plan: distribute the −2, combine like terms, then solve.",
        card: { type: "numeric", prompt: "Solve for x: 3x − 2(x + 4) = 5x + 4.", answer: -3 },
        steps: [
          { work: "distribute: 3x − 2x − 8 = 5x + 4", why: "The −2 multiplies both terms inside, so the +4 becomes −8." },
          { work: "combine like terms on the left: x − 8 = 5x + 4", why: "3x and −2x are like terms. Together they make x." },
          { work: "subtract 5x from both sides: -4x − 8 = 4", why: "Gather the x-terms on the left." },
          { work: "add 8 to both sides: -4x = 12", why: "Adding 8 undoes the −8 on the left." },
          { work: "divide both sides by -4: x = -3", why: "A positive divided by a negative is negative." },
        ],
        answer: "-3",
        check: "Left: 3(-3) − 2(-3 + 4) = -9 − 2 = -11. Right: 5(-3) + 4 = -11. They match.",
      },
      {
        kind: "A fraction in front of brackets",
        plan: "One half multiplies the brackets. The plan: halve each term inside, then solve.",
        card: { type: "numeric", prompt: "Solve for x: (1/2)(8x − 6) = x + 6.", answer: 3 },
        steps: [
          { work: "multiply each term inside by 1/2: 4x − 3 = x + 6", why: "Multiplying by 1/2 is the same as dividing by 2: 8x becomes 4x and −6 becomes −3." },
          { work: "subtract x from both sides: 3x − 3 = 6", why: "Gather the x-terms on the left." },
          { work: "add 3 to both sides: 3x = 9", why: "Adding 3 to both sides undoes the −3 and keeps the sides equal." },
          { work: "divide both sides by 3: x = 3", why: "3x means 3 times x, so divide by 3." },
        ],
        answer: "3",
        check: "Left: (1/2)(24 − 6) = 9. Right: 3 + 6 = 9. They match.",
      },
      {
        kind: "A fraction coefficient on x",
        plan: "x has a fraction in front of it. The plan: multiply every term by 3 to clear the fraction, then solve.",
        card: { type: "numeric", prompt: "Solve for x: (2/3)x + 1 = x − 3.", answer: 12 },
        steps: [
          { work: "multiply every term on both sides by 3: 2x + 3 = 3x − 9", why: "Three times (2/3)x is 2x. Every term must be multiplied, or the sides stop being equal." },
          { work: "subtract 3x from both sides: -x + 3 = -9", why: "Gather the x-terms on the left." },
          { work: "subtract 3 from both sides: -x = -12", why: "Move the plain number to the right." },
          { work: "divide both sides by -1: x = 12", why: "-x means -1 times x, so divide by -1." },
        ],
        answer: "12",
        check: "Left: (2/3)(12) + 1 = 9. Right: 12 − 3 = 9. They match.",
      },
      {
        kind: "An answer that is a fraction",
        plan: "Solve as usual. If the last division does not come out even, the answer stays a fraction.",
        card: { type: "numeric", prompt: "Solve for x: 5x + 2 = 2x + 9. Write your answer as a fraction.", answer: 7 / 3 },
        steps: [
          { work: "subtract 2x from both sides: 3x + 2 = 9", why: "Gather the x-terms on the left." },
          { work: "subtract 2 from both sides: 3x = 7", why: "Move the plain number to the right." },
          { work: "divide both sides by 3: x = 7/3", why: "7 does not divide evenly by 3, so x is the fraction 7/3, already in lowest terms." },
        ],
        answer: "7/3",
        check: "Left: 5(7/3) + 2 = 35/3 + 6/3 = 41/3. Right: 2(7/3) + 9 = 14/3 + 27/3 = 41/3. They match.",
      },
      {
        kind: "Picking the solution",
        plan: "Brackets on both sides. The plan: distribute on both sides, solve, then pick that choice.",
        card: { type: "multiple-choice", prompt: "Which value of x makes 3(x − 2) = -2(x + 8) true?", answer: "-2", choices: ["-2", "2", "-10", "4"] },
        steps: [
          { work: "distribute on both sides: 3x − 6 = -2x − 16", why: "Each number outside a bracket multiplies both terms inside it." },
          { work: "add 2x to both sides: 5x − 6 = -16", why: "Adding 2x clears the x-term from the right side." },
          { work: "add 6 to both sides: 5x = -10", why: "Adding 6 to both sides undoes the −6 and keeps the sides equal." },
          { work: "divide both sides by 5: x = -2", why: "A negative divided by a positive is negative." },
        ],
        answer: "-2",
        check: "Left: 3(-2 − 2) = -12. Right: -2(-2 + 8) = -12. They match, so -2 is the choice.",
      },
      {
        kind: "Two plans cost the same",
        plan: "The equation is given. Put the x-terms on one side and the numbers on the other, then divide.",
        card: { type: "numeric", prompt: "Plan A costs $25 to start, plus $6 each month. Plan B costs $40 to start, plus $3 each month. They cost the same after x months, when 6x + 25 = 3x + 40. What is x?", answer: 5 },
        steps: [
          { work: "subtract 3x from both sides: 3x + 25 = 40", why: "This gets the x-terms on one side." },
          { work: "subtract 25 from both sides: 3x = 15", why: "This gets the numbers on the other side." },
          { work: "divide both sides by 3: x = 5", why: "x is the number of months." },
        ],
        answer: "5",
        check: "After 5 months: 6 · 5 + 25 = 55 and 3 · 5 + 40 = 55.",
      },
      {
        kind: "A number puzzle",
        plan: "Call the unknown number x and turn each half of the sentence into an expression.",
        card: { type: "numeric", prompt: "Four times a number, minus 6, is the same as the number, plus 9. What is the number?", answer: 5 },
        steps: [
          { work: "call the number x: 4x − 6 = x + 9", why: "Four times the number minus 6 is 4x − 6, and the number plus 9 is x + 9. \"Is the same as\" is the equals sign." },
          { work: "subtract x from both sides: 3x − 6 = 9", why: "Gather the x-terms on the left." },
          { work: "add 6 to both sides: 3x = 15", why: "Adding 6 to both sides undoes the −6 and keeps the sides equal." },
          { work: "divide both sides by 3: x = 5", why: "3x means 3 times x, so dividing both sides by 3 leaves x alone." },
        ],
        answer: "5",
        check: "4 times 5 minus 6 is 14, and 5 plus 9 is 14. Same number.",
      },
    ],

    "pa-solution-count": [
      {
        kind: "Counting solutions",
        plan: "Simplify the left side and compare it with the right side.",
        card: { type: "multiple-choice", prompt: "How many solutions does 2(3x − 1) + 5 = 6x + 3 have? (A solution is a value of x that makes the equation true.)", answer: "Infinitely many solutions", choices: ["One solution", "No solution", "Infinitely many solutions"] },
        steps: [
          { work: "distribute on the left: 2(3x − 1) + 5 becomes 6x − 2 + 5 = 6x + 3", why: "The 2 multiplies both terms in the brackets, then −2 and +5 combine to +3." },
          { work: "the right side is already simple: 6x + 3", why: "Nothing to distribute or combine there." },
          { work: "subtract 6x from both sides: the x-terms cancel, leaving 3 = 3", why: "Both sides have 6x, so taking it away removes x completely." },
          { work: "3 = 3 is always true, so every number works", why: "Whatever x is, the two sides are the same expression." },
        ],
        answer: "Infinitely many solutions",
        check: "Try x = 0: left 2(−1) + 5 = 3, right 3. Try x = 10: left 2(29) + 5 = 63, right 63. Both work, as expected.",
      },
      {
        kind: "Finding k for no solution",
        plan: "No solution needs the x-terms to cancel and the leftover numbers to differ. So make the x-coefficients equal.",
        card: { type: "numeric", prompt: "What value of k makes kx − 4 = 3(2x + 1) have no solution? (A solution is a value of x that makes the equation true.)", answer: 6 },
        steps: [
          { work: "simplify the other side: 3(2x + 1) becomes 6x + 3", why: "Distribute the 3 to see the x-coefficient on the right." },
          { work: "no solution needs the x-terms to cancel, so k must equal 6", why: "Only equal x-coefficients cancel." },
          { work: "with k = 6 the x-terms cancel and leave −4 = 3, which is false", why: "The numbers differ, so no value of x can make the sides equal." },
        ],
        answer: "6",
        check: "6x − 4 and 6x + 3 always differ by 7, so they are never equal.",
      },
      {
        kind: "Which equation",
        plan: "Simplify each equation and sort it: different x-coefficients, or same x-coefficients with equal or unequal numbers.",
        card: { type: "multiple-choice", prompt: "Which equation has no solution? (A solution is a value of x that makes the equation true.)", answer: "4(x + 2) = 4x + 5", choices: ["4(x + 2) = 4x + 8", "4(x + 2) = 4x + 5", "4(x + 2) = 2x + 8", "3x + 1 = 1 + 3x"] },
        steps: [
          { work: "4(x + 2) = 4x + 8 for every x", why: "Distributing gives 4x + 8, so this left side matches the first right side: infinitely many solutions." },
          { work: "4x + 8 = 4x + 5 leaves 8 = 5", why: "Same x-coefficient, different numbers: a false statement, so no solution." },
          { work: "4x + 8 = 2x + 8 has different x-coefficients", why: "4 and 2 differ, so the x-terms do not cancel: one solution." },
          { work: "3x + 1 = 1 + 3x is the same expression twice", why: "Order does not matter in addition, so every number works." },
        ],
        answer: "4(x + 2) = 4x + 5",
        check: "Try x = 0 in 4(x + 2) = 4x + 5: the left is 8 and the right is 5. Try x = 1: 12 and 9. The gap of 3 never closes.",
      },
      {
        kind: "Filling the blank",
        plan: "Simplify the left side. Infinitely many solutions needs the right side to be the very same expression.",
        card: { type: "multiple-choice", prompt: "Which expression can go in the blank so that 5(x − 1) = ___ has infinitely many solutions? (A solution is a value of x that makes the equation true.)", answer: "5x − 5", choices: ["5x − 1", "5x − 5", "x − 5", "5x + 5"] },
        steps: [
          { work: "simplify the left side: 5(x − 1) becomes 5x − 5", why: "The 5 multiplies both terms in the brackets." },
          { work: "the right side must be 5x − 5 too", why: "Only when both sides are the same expression does every x work." },
          { work: "5x − 1 and 5x + 5 give no solution; x − 5 gives one", why: "Same x-coefficient with a different number is a false statement; a different x-coefficient gives exactly one answer." },
        ],
        answer: "5x − 5",
        check: "Try x = 2: 5(2 − 1) = 5 and 5(2) − 5 = 5. Try x = 7: 30 and 30. Every x gives matching sides.",
      },
      {
        kind: "Reading the last line",
        plan: "Decide whether the last line is true for every x, for no x, or for just one x.",
        card: { type: "multiple-choice", prompt: "Omar simplified an equation and ended with 3x = 7x. How many solutions does the original equation have? (A solution is a value of x that makes the equation true.)", answer: "One solution", choices: ["One solution", "No solution", "Infinitely many solutions"] },
        steps: [
          { work: "3x = 7x still has x in it, with different amounts on the two sides", why: "The x-terms do not cancel, so this is not a plain true or false statement yet." },
          { work: "subtract 3x from both sides: 0 = 4x, so x = 0", why: "Only x = 0 makes 3x and 7x equal, so there is exactly one solution." },
        ],
        answer: "One solution",
        check: "x = 0 gives 0 = 0. Any other x, like 1, gives 3 = 7, which is false.",
      },
      {
        kind: "Two gyms and one equation",
        plan: "Both gyms cost the same when the two costs are equal. Move the x-terms together and read what is left.",
        card: { type: "multiple-choice", prompt: "Gym A costs $20 to join, plus $5 a visit. Gym B costs $35, plus $5 a visit. They cost the same when 5x + 20 = 5x + 35 (x is visits). How many solutions does that have? (A solution is an x that makes it true.)", answer: "No solution", choices: ["One solution", "No solution", "Infinitely many solutions"] },
        steps: [
          { work: "the left side is already simple: 5x + 20", why: "Nothing to combine or distribute." },
          { work: "the right side is already simple: 5x + 35", why: "The right side needs no work either." },
          { work: "subtract 5x from both sides: the x-terms cancel, leaving 20 = 35", why: "The price per visit is the same, so x drops out." },
          { work: "20 = 35 is never true, so no number works: no solution", why: "Gym B is always $15 more, so the gyms never cost the same." },
        ],
        answer: "No solution",
        check: "After any number of visits, Gym B costs exactly $15 more than Gym A.",
      },
      {
        kind: "Finding k for infinitely many",
        plan: "Simplify the left side. For every x to work, the right side must match it exactly.",
        card: { type: "numeric", prompt: "What value of k makes 4(x − 2) + 3 = 4x + k have infinitely many solutions? (A solution is a value of x that makes the equation true.)", answer: -5 },
        steps: [
          { work: "simplify the left side: 4(x − 2) + 3 becomes 4x − 8 + 3 = 4x − 5", why: "Distribute the 4, then combine −8 and +3." },
          { work: "the x-terms already match, so the numbers must match too: k = -5", why: "4x − 5 = 4x + k is the same expression on both sides only when k is −5." },
        ],
        answer: "-5",
        check: "With k = -5 both sides are 4x − 5. At x = 1: left 4(−1) + 3 = −1, right 4 − 5 = −1.",
      },
    ],

    "pa-systems": [
      {
        kind: "Solving a system",
        plan: "Both equations say what y equals. The plan: set them equal to find x, then use x to find y.",
        card: { type: "multiple-choice", prompt: "Solve the system: y = 3x − 5 and y = x + 3. (The solution is the x and y that make both equations true.)", answer: "(4, 7)", choices: ["(4, 7)", "(7, 4)", "(4, -5)", "(-4, -17)"] },
        steps: [
          { work: "both equations equal y, so set them equal: 3x − 5 = x + 3", why: "At the solution both equations give the same y, so their right sides are equal." },
          { work: "subtract x from both sides: 2x − 5 = 3", why: "Gather the x-terms on the left." },
          { work: "add 5 to both sides: 2x = 8", why: "Adding 5 to both sides undoes the −5 and keeps the sides equal." },
          { work: "divide both sides by 2: x = 4", why: "2x means 2 times x, so dividing both sides by 2 leaves x alone." },
          { work: "put x = 4 into the first equation: y = 3 · 4 − 5 = 7", why: "Either equation gives y once x is known." },
        ],
        answer: "(4, 7)",
        check: "Second equation: 4 + 3 = 7. The point fits both lines.",
      },
      {
        kind: "One value from a system",
        plan: "Set the two right sides equal to find x, then find the y that goes with it.",
        card: { type: "numeric", prompt: "Solve the system y = -2x + 9 and y = x − 3. What is the value of y? (The solution is the x and y that make both equations true.)", answer: 1 },
        steps: [
          { work: "both equations equal y, so set them equal: -2x + 9 = x − 3", why: "At the solution both give the same y." },
          { work: "subtract x from both sides: -3x + 9 = -3", why: "Gather the x-terms on the left." },
          { work: "subtract 9 from both sides: -3x = -12", why: "Move the plain number to the right." },
          { work: "divide both sides by -3: x = 4", why: "A negative over a negative is positive." },
          { work: "put x = 4 into the first equation: y = -2 · 4 + 9 = 1", why: "The question asks for y, so finish by finding it." },
        ],
        answer: "1",
        check: "Second equation: 4 − 3 = 1. Same y.",
      },
      {
        kind: "Substitution",
        plan: "The first equation says what y is. The plan: put that expression in place of y in the second equation.",
        card: { type: "numeric", prompt: "Solve the system y = 2x − 1 and 3x + 2y = 12. What is the value of x? (The solution is the x and y that make both equations true.)", answer: 2 },
        steps: [
          { work: "substitute 2x − 1 for y in the second equation: 3x + 2(2x − 1) = 12", why: "y and 2x − 1 are equal, so one can replace the other." },
          { work: "distribute: 3x + 4x − 2 = 12", why: "The 2 multiplies both terms in the brackets." },
          { work: "combine like terms: 7x − 2 = 12", why: "3x and 4x are like terms, and together they make 7x." },
          { work: "add 2 to both sides: 7x = 14", why: "Adding 2 to both sides undoes the −2 and keeps the sides equal." },
          { work: "divide both sides by 7: x = 2", why: "7x means 7 times x, so dividing both sides by 7 leaves x alone." },
        ],
        answer: "2",
        check: "Then y = 2(2) − 1 = 3, and 3(2) + 2(3) = 12. Both equations hold.",
      },
      {
        kind: "Checking a claimed match",
        plan: "Work out what each gym costs after 5 visits and compare both with the claimed $60.",
        card: { type: "multiple-choice", prompt: "Gym A costs $20 to join, plus $8 per visit. Gym B costs $50 to join, plus $5 per visit. Kai says they cost the same, $60, after 5 visits. Is Kai right?", answer: "No, only Gym A costs $60 after 5 visits", choices: ["Yes, both gyms cost $60 after 5 visits", "No, only Gym A costs $60 after 5 visits", "No, only Gym B costs $60 after 5 visits", "No, neither costs $60 after 5 visits"] },
        steps: [
          { work: "Gym A after 5 visits: 8 · 5 + 20 = 60, which equals 60", why: "Gym A costs $60 after 5 visits." },
          { work: "Gym B after 5 visits: 5 · 5 + 50 = 75, which does not equal 60", why: "Gym B already costs more than $60." },
          { work: "the claim needs both to cost that amount, so it is not right", why: "A solution of the system must fit both gyms at once." },
        ],
        answer: "No, only Gym A costs $60 after 5 visits",
        check: "The gyms really match after 10 visits, where both cost $100.",
      },
      {
        kind: "Will two plans ever cost the same",
        plan: "Write each plan as start plus price times months, then see whether the costs can be equal.",
        card: { type: "multiple-choice", prompt: "Plan A costs $25 to start, plus $6 each month. Plan B costs $40 to start, plus $3 each month. Will the two plans ever cost the same?", answer: "The plans cost the same after exactly one number of months", choices: ["The plans never cost the same", "The plans cost the same after exactly one number of months", "The plans always cost the same"] },
        steps: [
          { work: "after x months: Plan A costs 6x + 25 and Plan B costs 3x + 40", why: "Each plan is its start plus its price times the months." },
          { work: "set them equal: 6x + 25 = 3x + 40", why: "They cost the same when the two costs are equal." },
          { work: "3x = 15, so x = 5", why: "Plan A catches up because it grows faster." },
          { work: "they cost the same after exactly 5 months", why: "Different prices per month mean one meeting point." },
        ],
        answer: "The plans cost the same after exactly one number of months",
        check: "After 5 months: 6 · 5 + 25 = 55 and 3 · 5 + 40 = 55.",
      },
      {
        kind: "Counting solutions of a system",
        plan: "Write both equations as y = mx + b and compare slopes and y-intercepts.",
        card: { type: "multiple-choice", prompt: "How many solutions does the system y = 2x + 3 and 2y = 4x + 6 have? (The solution is the x and y that make both equations true.)", answer: "Infinitely many solutions", choices: ["One solution", "No solution", "Infinitely many solutions"] },
        steps: [
          { work: "divide the second equation by 2: y = 2x + 3", why: "Halving every term keeps it the same line and puts it in y = mx + b form." },
          { work: "compare: the slopes are 2 and 2, the y-intercepts are 3 and 3", why: "Slope and y-intercept together fix a line." },
          { work: "same slope and same y-intercept, so it is the same line twice", why: "Every point on that line fits both equations." },
        ],
        answer: "Infinitely many solutions",
        check: "Pick any x, say x = 1: the first gives y = 5, and the second gives 2y = 10, so y = 5 too.",
      },
      {
        kind: "Two plans",
        plan: "Write each plan's cost after x gigabytes, set the two costs equal, and solve.",
        card: { type: "numeric", prompt: "Phone plan A costs $15 a month plus $6 for each gigabyte of data. Plan B costs $35 a month plus $2 for each gigabyte. For how many gigabytes do the two plans cost the same?", answer: 5 },
        steps: [
          { work: "after x gigabytes: plan A comes to 6x + 15 and plan B comes to 2x + 35", why: "Each cost is the monthly price plus the rate times the gigabytes." },
          { work: "set them equal: 6x + 15 = 2x + 35", why: "We want the x where the costs match." },
          { work: "subtract 2x from both sides: 4x + 15 = 35", why: "Gather the x-terms on the left." },
          { work: "subtract 15 from both sides: 4x = 20", why: "Move the plain number to the right." },
          { work: "divide both sides by 4: x = 5", why: "4x means 4 times x, so dividing both sides by 4 leaves x alone." },
        ],
        answer: "5",
        check: "At 5 gigabytes plan A is 15 + 30 = 45 dollars and plan B is 35 + 10 = 45 dollars.",
      },
      {
        kind: "Catching up",
        plan: "Measure both runners from the same starting line and find when their positions match.",
        card: { type: "numeric", prompt: "Kai starts 30 meters ahead of Nia and runs 4 meters per second. Nia runs 6 meters per second. After how many seconds does Nia catch up to Kai?", answer: 15 },
        steps: [
          { work: "after t seconds, measured from Nia's start: Nia is at 6t meters and Kai is at 4t + 30 meters", why: "Distance is speed times time, and Kai began 30 meters further on." },
          { work: "set them equal: 6t = 4t + 30", why: "Catching up means being at the same spot." },
          { work: "subtract 4t from both sides: 2t = 30", why: "Nia gains 2 meters every second." },
          { work: "divide both sides by 2: t = 15", why: "30 meters at 2 meters a second takes 15 seconds." },
        ],
        answer: "15",
        check: "After 15 seconds Nia has run 90 meters and Kai is at 30 + 60 = 90 meters.",
      },
    ],
  },

  ideas: {
    "pa-variables-both-sides": {
      idea: "An equation is a balance: both sides weigh the same. When x shows up on both sides, you can take the same amount of x off each side and it still balances. Keep doing the same thing to both sides until x is alone.",
      everyday: "Two friends each have some packs of cards and some loose cards, the same total each. Take one pack from each friend and the totals still match, which makes the packs easier to figure out.",
      picture: { kind: "balance", left: { x: 3, ones: 2 }, right: { x: 1, ones: 8 }, solution: 3 },
      caption: "Take one box off each pan and it still balances: 2 boxes and 2 ones weigh as much as 8 ones, so each box is 3.",
      why: [
        "Doing the same thing to both sides keeps them equal, so the answer does not change.",
        "Moving all the x-terms to one side turns the problem into a two-step equation you already know.",
      ],
    },
    "pa-solution-count": {
      idea: "Most linear equations have exactly one answer. Sometimes, though, the x-terms cancel. Then what is left is a plain statement like 3 = 7 or 5 = 5. A false one means no x works; a true one means every x works.",
      everyday: "Two streaming services both cost $9 a month, and one adds a $5 start fee. Asking when they cost the same has no answer: the gap of $5 never closes.",
      picture: {
        kind: "graph",
        x: [-4, 4],
        y: [-6, 10],
        curves: [
          { f: "linear", m: 2, b: 3, label: "y = 2x + 3" },
          { f: "linear", m: 2, b: -1, label: "y = 2x − 1" },
        ],
      },
      caption: "Graph each side of 2x + 3 = 2x − 1 as a line. They are parallel and never meet, so no x makes the sides equal.",
      why: [
        "Different x-coefficients mean the two sides grow at different rates, so they are equal at exactly one x.",
        "Equal x-coefficients mean the gap between the sides never changes: zero gap is every x, any other gap is no x.",
      ],
    },
    "pa-systems": {
      idea: "A system is two equations that must both be true. Each one draws a line, and the solution is the point where the lines cross, because only that point sits on both. If the lines are parallel there is no solution; if they are the same line, every point on it works.",
      everyday: "Two phone plans have different start prices and different prices per gigabyte. The point where their cost lines cross is the amount of data where neither plan is cheaper.",
      picture: {
        kind: "graph",
        x: [-2, 6],
        y: [-2, 10],
        curves: [
          { f: "linear", m: 2, b: 1, label: "y = 2x + 1" },
          { f: "linear", m: -1, b: 7, label: "y = -x + 7" },
        ],
        points: [{ x: 2, y: 5, label: "(2, 5)" }],
      },
      caption: "The lines cross at (2, 5): 2 · 2 + 1 = 5 and -2 + 7 = 5, so that point fits both equations.",
      why: [
        "Where both equations say y = ..., the right sides must be equal at the crossing point, which gives one equation in x.",
        "Same slope means the lines are parallel or identical, so compare the y-intercepts to tell which.",
      ],
    },
  },

  rules: {
    "pa-variables-both-sides": [
      { rule: "Do the same thing to both sides: move the x-terms to one side, the numbers to the other, then divide.", example: "11x + 1 = 3x + 25 → 8x = 24 → x = 3" },
      { rule: "Distribute first: the number outside the brackets multiplies every term inside, signs included.", example: "−7(x − 3) = −7x + 21" },
      { rule: "Clear a fraction by multiplying every term on both sides by its denominator.", example: "(1/7)x + 2 = x − 4 → x + 14 = 7x − 28 → x = 7" },
      { rule: "Check by putting your answer into both sides: they must come out equal.", example: "x = 3 in 11x + 1 and 3x + 25: 34 and 34" },
    ],
    "pa-solution-count": [
      { rule: "Simplify both sides. Different x-coefficients mean exactly one solution.", example: "10x + 1 = 13x − 2 → x = 1" },
      { rule: "Same x-coefficients and a false leftover, like 3 = 8, means no solution.", example: "12x + 3 = 12x + 8 → 3 = 8" },
      { rule: "Same x-coefficients and a true leftover, like 22 = 22, means infinitely many solutions.", example: "11(x + 2) = 11x + 22 → 22 = 22" },
    ],
    "pa-systems": [
      { rule: "A solution of a system makes both equations true. It is the point where the two lines cross.", example: "(1, 13) fits y = 11x + 2 and y = −x + 14" },
      { rule: "When both equations say y = ..., set the right sides equal, solve for x, then put x back to find y.", example: "12x − 1 = 10x + 5 → x = 3, y = 35" },
      { rule: "Same slope, different y-intercepts: no solution. Same slope and same y-intercept: infinitely many.", example: "y = 11x + 1 and y = 11x − 4: no solution" },
      { rule: "In a word problem, write one equation for each option and set them equal.", example: "100 + 11h = 1 + 20h → h = 11" },
    ],
  },

  standards: {
    "pa-variables-both-sides": ["8.EE.C.7.b"],
    "pa-solution-count": ["8.EE.C.7.a"],
    "pa-systems": ["8.EE.C.8.a", "8.EE.C.8.b", "8.EE.C.8.c"],
  },
  standardDefs: [
    ["8.EE.C.7.a", "Show that a linear equation in one variable has one solution, no solution or infinitely many, by simplifying it to x = a, a = a or a = b."],
    ["8.EE.C.7.b", "Solve linear equations with rational coefficients, including ones that need the distributive property and combining like terms."],
    ["8.EE.C.8.a", "Understand that the solution of a system of two linear equations is where their graphs intersect."],
    ["8.EE.C.8.b", "Solve systems of two linear equations algebraically, and estimate solutions by graphing."],
    ["8.EE.C.8.c", "Solve real-world problems that lead to two linear equations in two variables."],
  ],
  calculator: { withheld: ["pa-variables-both-sides", "pa-solution-count", "pa-systems"] },
};

/** Sourced November 23, 2026: oEmbed 200 with the channel below, "playableInEmbed":true, length 1:00 to 15:00, id unused elsewhere. */
export const VIDEOS: CourseVideos = {
  "pa-variables-both-sides": {
    id: "pa-variables-both-sides-v",
    title: "Example 1: Variables on both sides",
    channel: "Khan Academy",
    duration: "4:33",
    youtubeId: "CGS0vihzSlc",
  },
  "pa-solution-count": {
    id: "pa-solution-count-v",
    title: "Number of solutions to linear equations",
    channel: "Khan Academy",
    duration: "5:27",
    youtubeId: "qsL_5Y8uWPU",
  },
  "pa-systems": {
    id: "pa-systems-v",
    title: "Example 3: Solving systems by substitution",
    channel: "Khan Academy",
    duration: "6:04",
    youtubeId: "0BgUKHTW37E",
  },
};
