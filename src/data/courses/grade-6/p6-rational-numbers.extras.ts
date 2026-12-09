import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Rational Numbers (IM Grade 6 Unit 7). Every situation in these examples is
   made up for practice. */

export const extras: CourseExtras = {
  examples: {
    "p6-negatives-absolute-value": [
      {
        kind: "A number from a situation",
        plan: "The words below sea level tell us the sign. The plan: decide whether the number is above or below 0, then write its size with the right sign.",
        card: { type: "numeric", prompt: "A diver is 14 feet below sea level. Sea level is zero. Write the diver's elevation as a number.", answer: -14 },
        steps: [
          { work: "below sea level means less than 0", why: "Sea level is zero. Anything below it is to the left of 0 on the number line, so it is negative." },
          { work: "the size is 14", why: "The 14 tells how far from 0 the diver is. Find the size first, then add the sign." },
          { work: "write -14", why: "Put a minus sign on the size to show the diver is below zero." },
        ],
        answer: "-14",
        check: "The diver is 14 feet from sea level on the below side. The number -14 is 14 units to the left of 0.",
      },
      {
        kind: "Finding the least number",
        plan: "A negative balance means the friend owes money. The plan: put the balances in order on a number line and pick the farthest left.",
        card: {
          type: "multiple-choice",
          prompt: "Four friends checked their bank balances. A negative balance means the friend owes money. [[Friend: Leo, Zoe, Kai, Nia | Balance ($): -5, 11, -18, 3]] Who owes the most money?",
          answer: "Kai",
          choices: ["Leo", "Zoe", "Kai", "Nia"],
        },
        steps: [
          { work: "order the balances from least to greatest: -18, -5, 3, 11", why: "Numbers farther to the left are less, so the order runs from the most owed to the most money." },
          { work: "the most owed is the least number, -18", why: "Owing the most means a balance farthest below 0, which is the number farthest to the left." },
          { work: "-18 belongs to Kai", why: "Match the number back to the name in the table." },
        ],
        answer: "Kai",
        check: "Leo owes 5 dollars and Kai owes 18 dollars. Zoe and Nia have money, so neither owes anything.",
      },
      {
        kind: "Absolute value as distance",
        plan: "Distance from 0 is how many units away a number is. The plan: count the units from 0 and leave out the sign.",
        card: { type: "numeric", prompt: "The temperature is -12 °F. How many degrees is that from 0 °F?", answer: 12 },
        steps: [
          { work: "-12 is 12 units from 0 on the number line", why: "Count the steps between -12 and 0. The minus sign only says which side of 0 it is on." },
          { work: "a distance counts units and has no sign", why: "A distance tells how far, not which way, so it is never negative." },
          { work: "the distance is 12", why: "The absolute value of -12 is 12." },
        ],
        answer: "12",
        check: "Walking 12 degrees up from -12 reaches 0, so the distance from 0 is 12.",
      },
      {
        kind: "Ordering a list",
        plan: "We need the temperatures from least to greatest. The plan: find the farthest left first, then move right.",
        card: {
          type: "multiple-choice",
          prompt: "Four towns reported their morning temperatures. [[Town: Fernwood, Lakeside, Oakhaven, Ridgeview | Temperature (°F): -6, 4, -2, 0]] Which list puts the temperatures in order from least to greatest?",
          answer: "-6, -2, 0, 4",
          choices: ["-6, -2, 0, 4", "4, 0, -2, -6", "0, -2, 4, -6", "-2, -6, 0, 4"],
        },
        steps: [
          { work: "-6 is farthest to the left, so it is least", why: "Between two negative numbers, the one with the bigger digits is farther left, so it is less." },
          { work: "-2 is next, then 0", why: "Moving right along the number line, -2 comes before 0 because it is farther left." },
          { work: "4 is farthest to the right, so the order is -6, -2, 0, 4", why: "Every positive number is to the right of 0, so it comes last." },
        ],
        answer: "-6, -2, 0, 4",
        check: "Read the list left to right on a number line. Each number is to the right of the one before it.",
      },
      {
        kind: "Opposite changes",
        plan: "A deposit adds money. To put the balance back, we need the opposite change. The plan: use the same size with the other sign.",
        card: { type: "numeric", prompt: "Kai deposits $15 into a bank account. What number shows the withdrawal that puts the balance back where it started?", answer: -15 },
        steps: [
          { work: "a deposit of 15 dollars is the change 15", why: "Money going in is a positive change." },
          { work: "undoing it takes the same amount out", why: "To get back to the start, the new change must cancel the first one, so it is the opposite number." },
          { work: "the opposite of 15 is -15", why: "Opposites are the same distance from 0 on opposite sides of 0." },
        ],
        answer: "-15",
        check: "Add the two changes: 15 + (-15) = 0, so the balance is back where it started.",
      },
      {
        kind: "Opposite of a number",
        plan: "The opposite of a number is the same distance from 0 on the other side. The plan: find the distance, then go the same distance the other way.",
        card: { type: "numeric", prompt: "On a number line, the opposite of a number is the same distance from 0 on the other side of 0. What is the opposite of -9?", answer: 9 },
        steps: [
          { work: "-9 is 9 units to the left of 0", why: "Locate the number first, so we know how far from 0 and which side." },
          { work: "the opposite is 9 units to the right of 0", why: "The opposite is the same distance away on the other side of 0." },
          { work: "the opposite of -9 is 9", why: "A point 9 units right of 0 is the number 9." },
        ],
        answer: "9",
        check: "Both -9 and 9 are 9 units from 0, and they sit on opposite sides.",
      },
      {
        kind: "Comparing two numbers",
        plan: "We need the one true statement. The plan: use the number line, where the number farther right is always greater.",
        card: {
          type: "multiple-choice",
          prompt: "Mia compared pairs of morning temperatures in °F. Which comparison is true?",
          answer: "-3 > -8",
          choices: ["-3 > -8", "-9 > -4", "-2 > 5", "-6 > 0"],
        },
        steps: [
          { work: "on a number line, a number farther right is greater", why: "This rule works for every pair of numbers, including negative ones." },
          { work: "-3 is to the right of -8, so -3 > -8 is true", why: "-3 is closer to 0, so it is farther right than -8." },
          { work: "-9 > -4, -2 > 5 and -6 > 0 each put a lesser number first", why: "In each, the first number is farther left than the second, so the statement is false." },
        ],
        answer: "-3 > -8",
        check: "A temperature of -3 °F is warmer than -8 °F, so -3 is the greater number.",
      },
      {
        kind: "Farthest from zero",
        plan: "Absolute value is the distance from 0, so we ignore the signs. The plan: write each distance and pick the biggest.",
        card: {
          type: "multiple-choice",
          prompt: "Four explorers recorded heights compared with sea level, where below is negative. [[Explorer: Rosa, Eli, Lena, Sam | Height (ft): -12, 7, 3, -4]] Which explorer is farthest from sea level?",
          answer: "Rosa",
          choices: ["Rosa", "Eli", "Lena", "Sam"],
        },
        steps: [
          { work: "distances from 0: 12, 7, 3, 4", why: "Distance from sea level is how far each height is from 0, with no sign." },
          { work: "the largest distance is 12", why: "Farthest from sea level means the greatest distance." },
          { work: "12 belongs to Rosa, so the answer is Rosa", why: "Eli has the greatest height, 7, and being greatest is not the same as being farthest from 0." },
        ],
        answer: "Rosa",
        check: "Rosa is 12 feet below sea level. No one else is more than 7 feet away from it.",
      },
      {
        kind: "How far it changed",
        plan: "The temperature starts below 0 and ends above 0. The plan: add the distance up to 0 and the distance past 0.",
        card: { type: "numeric", prompt: "The temperature was -8 °F at dawn and 5 °F at noon. How many degrees did it rise?", answer: 13 },
        steps: [
          { work: "-8 and 5 are on opposite sides of 0", why: "When the trip crosses 0, we cannot just subtract the sizes." },
          { work: "from -8 up to 0 is 8, and from 0 up to 5 is 5", why: "Break the trip at 0 into two easy distances." },
          { work: "8 + 5 = 13, so it rose 13 degrees", why: "Add the two pieces to get the whole change." },
        ],
        answer: "13",
        check: "Start at -8 and go up 13: -8 + 13 = 5, which is the noon temperature.",
      },
      {
        kind: "Starting and moving",
        plan: "We start at 3 and go down 8. The plan: move left 8 units on the number line and read where we land.",
        card: { type: "numeric", prompt: "The temperature at dawn is 3 °F. By noon it goes down 8 degrees. What is the temperature at noon, in °F?", answer: -5 },
        steps: [
          { work: "start at 3 on the number line", why: "The first number tells where the trip begins." },
          { work: "down 8 means move left 8 units", why: "Going down is moving left on a number line. We pass 0 after 3 units, and 5 more units take us below it." },
          { work: "3 − 8 = -5", why: "The result is below 0, so it is a negative number." },
        ],
        answer: "-5",
        check: "Go back up 8 from -5: -5 + 8 = 3, the starting temperature.",
      },
    ],

    "p6-inequalities": [
      {
        kind: "Writing the inequality",
        plan: "The sign says riders must be taller than 50 inches. The plan: decide the direction, then decide whether exactly 50 is allowed.",
        card: {
          type: "multiple-choice",
          prompt: "A ride sign says riders must be taller than 50 inches. Let h be a rider's height in inches. Which inequality shows the allowed values?",
          answer: "h > 50",
          choices: ["h > 50", "h ≥ 50", "h < 50", "h ≤ 50"],
        },
        steps: [
          { work: "the rule says taller than 50 inches", why: "Taller means bigger values, so the symbol opens toward the bigger side." },
          { work: "exactly 50 inches is not taller than 50", why: "Taller than leaves out the edge number, so the symbol has no line under it." },
          { work: "write h > 50", why: "Greater than, with no line under it, shows bigger heights only." },
        ],
        answer: "h > 50",
        check: "A 51 inch rider is taller than 50, so h = 51 works. A 50 inch rider is not taller, so h = 50 does not.",
      },
      {
        kind: "Which value is allowed",
        plan: "The rule says at least 10 years old. The plan: decide whether exactly 10 is allowed, then test each choice.",
        card: {
          type: "multiple-choice",
          prompt: "A youth club says members must be at least 10 years old. Which age, in years, is allowed?",
          answer: "10",
          choices: ["10", "9", "8", "7"],
        },
        steps: [
          { work: "at least 10 means 10 is allowed, and older ages are too", why: "The words at least include the number itself, so 10 counts." },
          { work: "9, 8 and 7 are all younger than 10", why: "Those ages are on the smaller side, so they break the rule." },
          { work: "10 fits the rule, so the answer is 10", why: "A member who is exactly 10 is at least 10 years old." },
        ],
        answer: "10",
        check: "Ten is not younger than 10, so a 10 year old can join. Every other choice is younger.",
      },
      {
        kind: "Which value is not allowed",
        plan: "The rule says fewer than 30 students. The plan: find which choice breaks the rule, remembering whether the edge number counts.",
        card: {
          type: "multiple-choice",
          prompt: "A school bus can carry fewer than 30 students. Which number of students is NOT allowed?",
          answer: "30",
          choices: ["30", "29", "25", "20"],
        },
        steps: [
          { work: "fewer than 30 means 30 itself is not allowed, and smaller numbers are", why: "Fewer than is a strict limit, so the edge number is out." },
          { work: "29, 25 and 20 are all fewer than 30", why: "Each of these fits the rule, so none of them is the answer." },
          { work: "30 is not fewer than 30, so it is not allowed", why: "A bus with exactly 30 students is not under the limit." },
        ],
        answer: "30",
        check: "Check each choice against the rule: only 30 is not fewer than 30.",
      },
      {
        kind: "Reading a symbol in words",
        plan: "The coupon says c ≥ 20. The plan: read the symbol, notice the line under it, and match the words.",
        card: {
          type: "multiple-choice",
          prompt: "A coupon says c ≥ 20. Let c be the cost of an order in dollars. Which sentence says the same thing?",
          answer: "Orders must cost at least $20.",
          choices: ["Orders must cost at least $20.", "Orders must cost more than $20.", "Orders must cost at most $20.", "Orders must cost less than $20."],
        },
        steps: [
          { work: "c ≥ 20 means c is greater than or equal to 20", why: "The symbol opens toward the bigger side, so c is 20 or more." },
          { work: "the line under the symbol means 20 itself works", why: "That rules out more than, which leaves out 20." },
          { work: "at least $20 means $20 or more", why: "The words at least match greater than or equal to." },
        ],
        answer: "Orders must cost at least $20.",
        check: "An order of exactly $20 works with the coupon, and so does an order of $35.",
      },
      {
        kind: "Counting the solutions",
        plan: "The shelf holds at most 7 books. The plan: list the numbers of books that fit, starting from 0, and count them.",
        card: { type: "numeric", prompt: "A shelf can hold at most 7 books. How many different numbers of books could be on the shelf? Count 0 as one of them.", answer: 8 },
        steps: [
          { work: "at most 7 means 7 is allowed, and smaller numbers are", why: "At most includes the edge number." },
          { work: "the allowed numbers are 0, 1, 2, 3, 4, 5, 6, 7", why: "Start at 0 because an empty shelf is a possible number of books." },
          { work: "that is 8 numbers", why: "Count them all, including 0 and 7." },
        ],
        answer: "8",
        check: "The numbers 1 through 7 are 7 numbers, and adding 0 makes 8.",
      },
      {
        kind: "The edge of the rule",
        plan: "Ms. Ortiz wants more than 20 minutes. The plan: decide if 20 counts, then take the next whole number on the allowed side.",
        card: { type: "numeric", prompt: "Ms. Ortiz asks students to read more than 20 minutes. Use whole numbers only. What is the smallest number of minutes that is allowed?", answer: 21 },
        steps: [
          { work: "more than 20 means 20 itself is not allowed", why: "More than is a strict limit, so the edge number is out." },
          { work: "the next whole number above 20 is 21", why: "With whole numbers only, there is nothing between 20 and 21." },
          { work: "the smallest allowed number is 21", why: "Every allowed number is 21 or more." },
        ],
        answer: "21",
        check: "Reading 21 minutes is more than 20, and reading 20 minutes is not more than 20.",
      },
    ],

    "p6-coordinate-plane": [
      {
        kind: "Naming the quadrant",
        plan: "The pair (5, -2) gives a first and a second number. The plan: use the first sign for left or right and the second for up or down.",
        card: {
          type: "multiple-choice",
          prompt: "On a game map, the center is (0, 0). The first number of a pair tells steps right (+) or left (-). The second tells steps up (+) or down (-). A tower is at (5, -2). Which quadrant is it in?",
          answer: "Quadrant IV (right and down)",
          choices: ["Quadrant I (right and up)", "Quadrant II (left and up)", "Quadrant III (left and down)", "Quadrant IV (right and down)"],
        },
        steps: [
          { work: "the first number 5 is positive: right", why: "The first number always tells left or right. Positive means right." },
          { work: "the second number -2 is negative: down", why: "The second number always tells up or down. Negative means down." },
          { work: "right and down is Quadrant IV (right and down)", why: "Match the two directions to the quadrant with the same description." },
        ],
        answer: "Quadrant IV (right and down)",
        check: "From the center, go 5 steps right and then 2 steps down. That point is in the lower right part of the map.",
      },
      {
        kind: "Moving on the map",
        plan: "The drone starts at the center and makes two moves. The plan: turn each move into a signed number, left or right first.",
        card: {
          type: "multiple-choice",
          prompt: "On a map, the first number of a pair is right (+) or left (-), and the second is up (+) or down (-). A drone starts at (0, 0) and goes 4 blocks right and 6 blocks down. Where is it now?",
          answer: "(4, -6)",
          choices: ["(4, -6)", "(-6, 4)", "(-4, -6)", "(4, 6)"],
        },
        steps: [
          { work: "4 blocks right makes the first number 4", why: "Right is positive, and the first number is for left or right." },
          { work: "6 blocks down makes the second number -6", why: "Down is negative, and the second number is for up or down." },
          { work: "the drone is at (4, -6)", why: "Write the pair with the left or right number first." },
        ],
        answer: "(4, -6)",
        check: "From (4, -6), go back 6 up and 4 left to reach (0, 0), the start.",
      },
      {
        kind: "Distance on a vertical line",
        plan: "Both places have the same first number, so they are on one straight vertical line. The plan: find the distance between the second numbers.",
        card: { type: "numeric", prompt: "On a city map, each unit is 1 block. The school is at (-5, 2) and the pool is at (-5, -4). How many blocks apart are they?", answer: 6 },
        steps: [
          { work: "the points share the first number -5, so they are on one vertical line", why: "Only the second numbers differ, so the distance comes from them." },
          { work: "2 and -4 are on opposite sides of 0: 2 + 4", why: "From -4 up to 0 is 4 blocks, and from 0 up to 2 is 2 more. When the numbers are on opposite sides of 0, add the distances." },
          { work: "the points are 6 blocks apart", why: "The sum is the whole distance between them." },
        ],
        answer: "6",
        check: "Start at -4 and count up 6: -4 + 6 = 2, which is the school's second number.",
      },
      {
        kind: "Reflecting a point",
        plan: "A mirror along the y-axis sends each point to the other side of the up-down line. The plan: decide which number changes sign.",
        card: {
          type: "multiple-choice",
          prompt: "A game has a mirror along the y-axis, the up-down line through (0, 0). A coin is at (3, -7). The mirror shows the coin the same distance on the other side of the line. Where is the mirror image?",
          answer: "(-3, -7)",
          choices: ["(-3, -7)", "(3, 7)", "(-3, 7)", "(-7, 3)"],
        },
        steps: [
          { work: "the mirror line is the y-axis", why: "The y-axis is the up-down line, so the image lands on the other side, left or right." },
          { work: "the image is the same distance away on the other side, so the first number changes sign", why: "Moving across the y-axis changes the left or right number and leaves the up or down number alone." },
          { work: "the image is at (-3, -7)", why: "The second number -7 stays the same." },
        ],
        answer: "(-3, -7)",
        check: "The coin and its image are both 7 blocks below the center and 3 blocks from the y-axis, on opposite sides.",
      },
      {
        kind: "Distance from an axis",
        plan: "The y-axis is the up-down line, so distance from it is measured left or right. The plan: use the first number and drop the sign.",
        card: { type: "numeric", prompt: "On a map, the y-axis is the up-down line through (0, 0). A cabin is at (-7, 2). How many blocks is the cabin from the y-axis?", answer: 7 },
        steps: [
          { work: "the y-axis is where the first number is 0", why: "Points on the y-axis have gone no steps left or right." },
          { work: "the first number is -7, which is 7 units from 0", why: "The cabin is 7 steps to the left of the axis." },
          { work: "the cabin is 7 blocks away", why: "A distance has no sign, so it is 7, not -7." },
        ],
        answer: "7",
        check: "The 2 only says how far up the cabin is. It does not change how far the cabin is from the y-axis.",
      },
      {
        kind: "Finding a missing corner",
        plan: "In a rectangle, opposite sides line up. The plan: find the first number and the second number that each appear only once.",
        card: {
          type: "multiple-choice",
          prompt: "Three corners of a rectangular garden are at (1, 2), (7, 2) and (7, -4). What is the fourth corner?",
          answer: "(1, -4)",
          choices: ["(1, -4)", "(1, 4)", "(-1, -4)", "(-4, 1)"],
        },
        steps: [
          { work: "the first numbers are 1, 7, 7, and the one used only once is 1", why: "Corners on the same vertical side share a first number, so the missing one pairs with the 1." },
          { work: "the second numbers are 2, 2, -4, and the one used only once is -4", why: "Corners on the same horizontal side share a second number, so the missing one pairs with the -4." },
          { work: "the fourth corner is (1, -4)", why: "Put the first number first, then the second." },
        ],
        answer: "(1, -4)",
        check: "The four corners (1, 2), (7, 2), (7, -4) and (1, -4) make two pairs of matching sides.",
      },
      {
        kind: "Perimeter from corners",
        plan: "All four corners are given. The plan: find the length and the width from the corners that share a number, then add the four sides.",
        card: { type: "numeric", prompt: "A rectangular garden on a map has corners at (-2, 3), (5, 3), (5, -1) and (-2, -1). Each unit is 1 foot. What is the garden's perimeter, in feet?", answer: 22 },
        steps: [
          { work: "length: from -2 to 5 is 7 units, and width: from -1 to 3 is 4 units", why: "Each side is between two corners that share a number. The numbers are on opposite sides of 0, so add the distances." },
          { work: "7 + 4 + 7 + 4 = 22", why: "The perimeter is the distance all the way around, which is all four sides." },
          { work: "the perimeter is 22 feet", why: "Each unit is 1 foot, so the units are feet." },
        ],
        answer: "22",
        check: "Two lengths of 7 make 14, and two widths of 4 make 8. Then 14 + 8 = 22.",
      },
      {
        kind: "Finding a point from words",
        plan: "The words give a side of each axis. The plan: turn each into a sign and pick the point that matches both.",
        card: {
          type: "multiple-choice",
          prompt: "The x-axis is the left-right line through (0, 0). The y-axis is the up-down line. Which point is left of the y-axis and below the x-axis?",
          answer: "(-3, -8)",
          choices: ["(-3, -8)", "(3, -8)", "(-3, 8)", "(3, 8)"],
        },
        steps: [
          { work: "left of the y-axis means the first number is negative", why: "Left is the negative direction for the first number." },
          { work: "below the x-axis means the second number is negative", why: "Down is the negative direction for the second number." },
          { work: "the point with two negative numbers is (-3, -8)", why: "Only one choice has a negative first number and a negative second number." },
        ],
        answer: "(-3, -8)",
        check: "Go 3 steps left and 8 steps down from the center. That is the lower left part of the map.",
      },
      {
        kind: "A point on an axis",
        plan: "A point on the x-axis has gone no steps up or down. The plan: look for the pair with a second number of 0.",
        card: {
          type: "multiple-choice",
          prompt: "On a map, the x-axis is the left-right line through (0, 0). Which place is on the x-axis?",
          answer: "(6, 0)",
          choices: ["(6, 0)", "(0, 6)", "(-4, 6)", "(4, 6)"],
        },
        steps: [
          { work: "on the x-axis, the second number is 0", why: "The x-axis is the left-right line, so you have gone no steps up or down." },
          { work: "(6, 0) has a second number of 0", why: "Check each choice for a 0 in the second place." },
          { work: "(0, 6) is on the y-axis, and the other two are in quadrants", why: "A first number of 0 puts a point on the y-axis, and two nonzero numbers put it off both axes." },
        ],
        answer: "(6, 0)",
        check: "From the center, 6 steps right and no steps up or down stays on the left-right line.",
      },
    ],

    "p6-factors-multiples": [
      {
        kind: "The most equal groups",
        plan: "Every bouquet must get the same number of each flower, with none left over. The plan: find the greatest number that divides both counts.",
        card: { type: "numeric", prompt: "A florist has 20 roses and 30 tulips. Every bouquet gets the same number of roses and of tulips, with none left over. What is the greatest number of bouquets that can be made?", answer: 10 },
        steps: [
          { work: "the factors of 20 that also divide 30 are 1, 2, 5, 10", why: "The number of bouquets must divide both counts evenly, so it is a common factor." },
          { work: "the greatest common factor is 10", why: "We want the most bouquets, so we take the greatest common factor." },
          { work: "the most bouquets that can be made is 10", why: "Each bouquet gets 2 roses and 3 tulips." },
        ],
        answer: "10",
        check: "10 bouquets with 2 roses each use 20 roses, and 10 bouquets with 3 tulips each use 30 tulips. Nothing is left over.",
      },
      {
        kind: "How many in each group",
        plan: "First we find the most plates. The plan: use the greatest common factor, then share the cookies equally among the plates.",
        card: { type: "numeric", prompt: "Omar has 24 cookies and 40 brownies. Every plate gets the same number of cookies and of brownies, with none left over. Make as many snack plates as possible. How many cookies are in each plate?", answer: 3 },
        steps: [
          { work: "the greatest common factor of 24 and 40 is 8, so there are 8 snack plates", why: "The most equal plates with nothing left over is the greatest common factor." },
          { work: "share the cookies equally: 24 ÷ 8 = 3", why: "Each plate gets an equal share of the 24 cookies." },
          { work: "each plate has 3 cookies", why: "The question asks about cookies, not brownies or plates." },
        ],
        answer: "3",
        check: "8 plates with 3 cookies each is 24 cookies, and 8 plates with 5 brownies each is 40 brownies.",
      },
      {
        kind: "When schedules line up",
        plan: "Each bus leaves at its own repeating time. The plan: find the least number that is a multiple of both times.",
        card: { type: "numeric", prompt: "Bus A leaves the station every 10 minutes. Bus B leaves every 15 minutes. They just left together. In how many minutes will they next leave together?", answer: 30 },
        steps: [
          { work: "multiples of 10 and multiples of 15 are the numbers in both times tables", why: "Bus A leaves at the multiples of 10 and Bus B at the multiples of 15, so they meet at a common multiple." },
          { work: "10 × 3 = 30 and 15 × 2 = 30, and no smaller number is in both", why: "We want the first match, which is the least common multiple." },
          { work: "they leave together after 30 minutes", why: "The units are minutes, the same as in the problem." },
        ],
        answer: "30",
        check: "Bus A leaves 3 times in 30 minutes and Bus B leaves 2 times, and both leave at minute 30.",
      },
      {
        kind: "Pack sizes",
        plan: "Hot dogs and buns come in different pack sizes. The plan: find the least total that both pack sizes can make.",
        card: { type: "numeric", prompt: "Hot dogs come in packs of 10 and buns come in packs of 8. A school wants exactly the same number of each. What is the fewest hot dogs it can buy?", answer: 40 },
        steps: [
          { work: "hot dogs come in totals of 10, 20, 30, 40, and so on; buns come in totals of 8, 16, 24, 32, 40, and so on", why: "Buying whole packs means the totals are multiples of the pack size." },
          { work: "the least total on both lists is 40", why: "We want the fewest, so we take the least common multiple." },
          { work: "the fewest hot dogs to buy is 40", why: "That is 4 packs of hot dogs and 5 packs of buns." },
        ],
        answer: "40",
        check: "4 packs of 10 is 40 hot dogs, and 5 packs of 8 is 40 buns, so the numbers match.",
      },
      {
        kind: "Writing a sum with the GCF",
        plan: "The most teams comes from the greatest common factor. The plan: find it, divide each number by it, and write it outside the parentheses.",
        card: {
          type: "multiple-choice",
          prompt: "A band director splits 24 flute players and 40 drum players into the most groups possible, with the same numbers of each in every one. Which expression shows all the students as (number of groups) × (students in one)?",
          answer: "8(3 + 5)",
          choices: ["8(3 + 5)", "4(6 + 10)", "8(3 + 40)", "2(12 + 20)"],
        },
        steps: [
          { work: "the greatest common factor of 24 and 40 is 8, so there are 8 groups", why: "The most equal groups with nothing left over is the greatest common factor." },
          { work: "each group has 24 ÷ 8 = 3 flute players and 40 ÷ 8 = 5 drum players", why: "Divide each number by the factor to see what one group holds." },
          { work: "24 + 40 = 8(3 + 5)", why: "All the students are 8 groups of 3 + 5." },
        ],
        answer: "8(3 + 5)",
        check: "8(3 + 5) = 8 × 8 = 64, and 24 + 40 = 64.",
      },
      {
        kind: "A common factor",
        plan: "A common factor must divide both numbers with no remainder. The plan: test each choice on both numbers.",
        card: {
          type: "multiple-choice",
          prompt: "Which number is a common factor of 18 and 30? A common factor divides evenly into both numbers.",
          answer: "6",
          choices: ["6", "9", "5", "90"],
        },
        steps: [
          { work: "test each choice on 18", why: "9 and 6 divide into 18, and 5 and 90 do not." },
          { work: "then test the ones left on 30", why: "6 divides into 30 five times. 9 does not divide into 30 evenly." },
          { work: "6 divides evenly into both 18 and 30, so it is the answer", why: "90 is a multiple of both numbers, which is a different idea." },
        ],
        answer: "6",
        check: "18 ÷ 6 = 3 and 30 ÷ 6 = 5, with no remainders.",
      },
      {
        kind: "Players in each group",
        plan: "First find the most groups. The plan: use the greatest common factor, then add what one group holds.",
        card: { type: "numeric", prompt: "A band director splits 24 flute players and 40 drum players into the most groups possible, with the same numbers of each in every one. How many students are in each group?", answer: 8 },
        steps: [
          { work: "the greatest common factor of 24 and 40 is 8, so there are 8 groups", why: "The most equal groups with nothing left over is the greatest common factor." },
          { work: "each one has 3 flute players and 5 drum players", why: "Share each kind equally: 24 ÷ 8 and 40 ÷ 8." },
          { work: "3 + 5 = 8 students in each", why: "Add the two kinds to count everyone in one group." },
        ],
        answer: "8",
        check: "8 groups of 8 students is 64 students, and 24 + 40 = 64.",
      },
      {
        kind: "A common multiple",
        plan: "A common multiple is in both times tables. The plan: test which choice is a multiple of both numbers.",
        card: {
          type: "multiple-choice",
          prompt: "Which number is a common multiple of 4 and 6? A common multiple is a multiple of both numbers.",
          answer: "24",
          choices: ["24", "8", "18", "2"],
        },
        steps: [
          { work: "multiples of 4 include 8 and 24, and multiples of 6 include 18 and 24", why: "List which choices are in each times table." },
          { work: "only 24 is in both lists", why: "8 is in the 4 times table only, and 18 is in the 6 times table only." },
          { work: "24 is a multiple of both 4 and 6, so it is the answer", why: "2 is a factor of both numbers, which is a different idea." },
        ],
        answer: "24",
        check: "4 × 6 = 24 and 6 × 4 = 24, so both numbers divide evenly into 24.",
      },
    ],
  },

  ideas: {
    "p6-negatives-absolute-value": {
      idea: "A negative number is a number less than 0. On a number line it sits to the left of 0, and the farther left it is, the less it is. Opposites are the same distance from 0 on opposite sides. Absolute value is that distance, so it is never negative.",
      everyday: "A temperature of -8 °F is colder than -3 °F, even though 8 is bigger than 3. And -8 °F is 8 degrees from 0, so its absolute value is 8.",
      picture: {
        kind: "numberLine",
        min: -10,
        max: 10,
        marks: [
          { at: -6, label: "-6" },
          { at: 0, label: "0" },
          { at: 6, label: "6" },
        ],
        jumps: [
          { from: 0, to: -6, label: "6 units" },
          { from: 0, to: 6, label: "6 units" },
        ],
      },
      caption: "-6 and 6 are opposites: each is 6 units from 0, on opposite sides. The absolute value of both is 6.",
      why: [
        "Farther right means greater, so on the negative side the number nearer 0 is the greater one.",
        "Distance counts units and has no sign, which is why absolute value is never negative.",
      ],
    },
    "p6-inequalities": {
      idea: "An inequality gives a limit instead of one exact value. It describes every value that is allowed, which can be a long list or an endless one. At least 12 means 12 or anything bigger. More than 12 means anything bigger, with 12 left out. The symbol opens toward the bigger side, and a line under it means the number itself is allowed.",
      everyday: "A ride sign says riders must be at least 48 inches tall. A rider who is exactly 48 inches can ride, and so can a rider who is 60 inches.",
      picture: { kind: "numberLine", min: 8, max: 18, marks: [{ at: 12, label: "12" }], ray: { from: 12, dir: "right", closed: true } },
      caption: "The filled dot at 12 and the arrow to the right show every value that is 12 or more.",
      why: [
        "Ask first whether the rule wants bigger or smaller values, then ask whether the number itself is allowed.",
        "Testing the edge number tells you whether the symbol needs a line under it.",
      ],
    },
    "p6-coordinate-plane": {
      idea: "A coordinate plane is a map made of two number lines that cross at (0, 0). In a pair (x, y), the first number says how far left or right, and the second says how far up or down. The axes split the plane into four quadrants, and the signs of the two numbers tell which quadrant a point is in.",
      everyday: "On a city map, a library at (-4, 3) is 4 blocks left of the center and 3 blocks up. A park at (2, 3) is on the same street, 6 blocks away.",
      picture: {
        kind: "graph",
        x: [-6, 6],
        y: [-6, 6],
        curves: [],
        points: [
          { x: -4, y: 3, label: "A (-4, 3)" },
          { x: 2, y: 3, label: "B (2, 3)" },
          { x: 2, y: -4, label: "C (2, -4)" },
        ],
      },
      caption: "A and B share the second number 3, so they are 4 + 2 = 6 units apart. B and C share the first number 2, and 3 and -4 are on opposite sides of 0, so they are 3 + 4 = 7 units apart.",
      why: [
        "The first number moves you left or right and the second moves you up or down, always in that order.",
        "Points that share a coordinate lie on one straight line, so the distance comes from the numbers that differ.",
      ],
    },
    "p6-factors-multiples": {
      idea: "A factor of a number divides into it evenly. A multiple of a number is in its times table. A common factor works for two numbers at once, and the greatest one tells the most equal groups with none left over. A common multiple is in both times tables, and the least one tells when two repeating schedules line up again.",
      everyday: "Two buses leave every 6 minutes and every 8 minutes, so they leave together every 24 minutes. With 24 red and 36 blue beads you can make 12 matching bracelets.",
      picture: {
        kind: "table",
        headers: ["Number", "Factors", "First multiples"],
        rows: [
          ["6", "1, 2, 3, 6", "6, 12, 18, 24, 30"],
          ["8", "1, 2, 4, 8", "8, 16, 24, 32, 40"],
        ],
        note: "2 is the greatest factor in both lists of factors. 24 is the first number in both lists of multiples.",
      },
      caption: "The greatest common factor of 6 and 8 is 2, and the least common multiple is 24, the first number in both lists of multiples.",
      why: [
        "Factors split a number into equal groups, so common factors split two numbers into equal groups at once.",
        "Multiples keep counting forward, so the first one both lists share is the least common multiple.",
      ],
    },
  },

  rules: {
    "p6-negatives-absolute-value": [
      { rule: "A number farther right on the number line is greater. Every negative number is less than 0 and less than every positive number.", example: "-3 > -8, and -8 < 0" },
      { rule: "Opposites are the same distance from 0 on the other side. The opposite of -9 is 9, and the opposite of 9 is -9.", example: "the opposite of -14 is 14" },
      { rule: "Absolute value is the distance from 0, so it is never negative. Drop the sign.", example: "|-12| = 12 and |12| = 12" },
      { rule: "For a change between two numbers, add the distances if they are on opposite sides of 0 and subtract them on the same side.", example: "-6 to 4: 6 + 4 = 10; -9 to -2: 9 - 2 = 7" },
    ],
    "p6-inequalities": [
      { rule: "At least and at most include the number, so use ≥ and ≤. More than and less than leave it out, so use > and <.", example: "at least 48 inches: h ≥ 48" },
      { rule: "The symbol opens toward the bigger side. x > 5 means x is greater than 5, and x < 5 means x is less than 5.", example: "7 > 5 and 3 < 5" },
      { rule: "An inequality has many solutions. To test a value, put it in and check whether the statement is true.", example: "x > 5: 7 works, and 5 does not" },
    ],
    "p6-coordinate-plane": [
      { rule: "In (x, y), x tells left or right and y tells up or down. The signs name the quadrant: (+, +) I, (-, +) II, (-, -) III, (+, -) IV.", example: "(-4, 6) is left and up: Quadrant II" },
      { rule: "Points that share a coordinate are on a straight line. Subtract the sizes on the same side of 0 and add them on opposite sides.", example: "(-3, 4) and (6, 4): 3 + 6 = 9" },
      { rule: "A reflection across the x-axis changes the sign of y. A reflection across the y-axis changes the sign of x.", example: "(3, -7) across the y-axis is (-3, -7)" },
    ],
    "p6-factors-multiples": [
      { rule: "The greatest common factor (GCF) is the greatest number that divides both numbers. It tells the most equal groups with none left over.", example: "GCF of 24 and 36 is 12" },
      { rule: "The least common multiple (LCM) is the first number in both times tables. It tells when two repeating schedules next match.", example: "LCM of 6 and 8 is 24" },
      { rule: "To write a sum with the GCF, divide each number by it and put the GCF outside the parentheses.", example: "36 + 48 = 12(3 + 4)" },
    ],
  },

  standards: {
    "p6-negatives-absolute-value": ["6.NS.C.5", "6.NS.C.6.a", "6.NS.C.7.a", "6.NS.C.7.b", "6.NS.C.7.c", "6.NS.C.7.d"],
    "p6-inequalities": ["6.EE.B.8"],
    "p6-coordinate-plane": ["6.NS.C.6.b", "6.NS.C.8"],
    "p6-factors-multiples": ["6.NS.B.4"],
  },

  standardDefs: [
    ["6.NS.C.5", "Understand that positive and negative numbers describe quantities with opposite directions or values, such as temperature above and below zero, and use them to represent real situations."],
    ["6.NS.C.6.a", "Recognize opposite signs of numbers as indicating locations on opposite sides of 0 on the number line, and that the opposite of the opposite of a number is the number itself."],
    ["6.NS.C.7.a", "Interpret statements of inequality as statements about the relative position of two numbers on a number line."],
    ["6.NS.C.7.b", "Write, interpret and explain statements of order for rational numbers in real-world contexts, such as -3 °C > -7 °C."],
    ["6.NS.C.7.d", "Distinguish comparisons of absolute value from statements about order, such as seeing that a debt of more than $30 means a balance below -$30."],
    ["6.NS.C.8", "Solve real-world problems with points in all four quadrants of the coordinate plane, including the distance between points that share a first or second coordinate."],
    ["6.EE.B.8", "Write an inequality of the form x > c or x < c to represent a limit in a real-world problem, and see that such inequalities have infinitely many solutions."],
    ["6.NS.B.4", "Find the greatest common factor of two whole numbers and the least common multiple of two whole numbers, and use the distributive property to rewrite a sum of two whole numbers with a common factor."],
  ],

  calculator: { withheld: ["p6-negatives-absolute-value", "p6-inequalities", "p6-coordinate-plane", "p6-factors-multiples"] },
};

export const VIDEOS: CourseVideos = {};
