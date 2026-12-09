import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Expressions and Equations (IM Grade 6 Unit 6). Every story in these
   examples is made up for practice. */

export const extras: CourseExtras = {
  examples: {
    "p6-one-step-equations": [
      {
        kind: "Writing an equation for an adding story",
        plan: "The story gives two numbers, 8 and 20. The plan: decide what happens to the unknown amount, then write the total on the other side of the equal sign.",
        card: {
          type: "multiple-choice",
          prompt: "Maya had some stickers. A friend gave Maya another 8 stickers, and now Maya has 20 in all. Let x be how many stickers Maya had at first. Which equation matches the story?",
          answer: "x + 8 = 20",
          choices: ["x + 8 = 20", "x − 8 = 20", "8x = 20", "x + 20 = 8"],
        },
        steps: [
          { work: "the story adds 8 stickers to the amount at first", why: "Read what happens in order. Maya starts with some stickers, x, and then gets 8 more." },
          { work: "amount at first + amount added = total, so x + 8 = 20", why: "The total, 20, is what you get after the adding, so it goes by itself on the other side of the equal sign." },
          { work: "check: 12 + 8 = 20", why: "Solving gives x = 12. Putting 12 back into the equation makes it true, so the equation matches the story." },
        ],
        answer: "x + 8 = 20",
        check: "If x = 12, Maya had 12 stickers, got 8 more, and has 20. That is exactly what the story says.",
      },
      {
        kind: "Writing an equation for equal groups",
        plan: "This story is about equal groups, so x will be multiplied. The plan: write (number of groups) times x, and put the total on the other side.",
        card: {
          type: "multiple-choice",
          prompt: "Every pack holds the same number of pencils. 6 packs hold 54 pencils in all. Let x be the number of pencils in one pack. Which equation matches the story?",
          answer: "6x = 54",
          choices: ["6x = 54", "x + 6 = 54", "x ÷ 6 = 54", "54x = 6"],
        },
        steps: [
          { work: "the story is about equal groups: 6 packs, with 54 pencils in all", why: "Packs that all hold the same number of pencils are equal groups, and equal groups mean multiplying." },
          { work: "groups × size of one group = total, so 6x = 54", why: "Each pack holds x pencils, so 6 packs hold 6 times x. The total, 54, goes on the other side." },
          { work: "check: 6 × 9 = 54", why: "Solving gives x = 9. Six packs of 9 pencils make 54, so the equation matches the story." },
        ],
        answer: "6x = 54",
        check: "With 9 pencils in each pack, 6 packs hold 6 × 9 = 54 pencils, which is the total in the story.",
      },
      {
        kind: "Solving an adding story with decimals",
        plan: "The equation is given. The plan: undo the adding by subtracting 7.5 from both sides, then say what x means in the story.",
        card: {
          type: "numeric",
          prompt: "Ava had some money saved. After earning another $7.50 walking dogs, Ava has $20. Solve x + 7.5 = 20 to find how many dollars Ava had saved at first.",
          answer: 12.5,
        },
        steps: [
          { work: "x + 7.5 = 20: adding 7.5 to x gives 20", why: "Say in words what the equation does to x, so you know which step undoes it." },
          { work: "subtract 7.5 from both sides: x = 20 − 7.5", why: "Subtracting undoes adding. Doing it to both sides keeps the equation true." },
          { work: "x = 12.5, which is $12.50", why: "20 − 7.5 is 12.5. The unknown was the money Ava had saved at first, so the answer is 12.50 dollars." },
        ],
        answer: "12.5",
        check: "Put it back: 12.5 + 7.5 = 20. Ava had $12.50, earned $7.50, and now has $20.",
      },
      {
        kind: "Solving an equal groups story with a fraction",
        plan: "Kai hiked a fraction of the trail, and that part is 8 miles. The plan: divide both sides by the fraction to get the whole trail.",
        card: {
          type: "numeric",
          prompt: "Kai has hiked 2/3 of a trail, which is 8 miles. Solve (2/3)x = 8 to find the length of the whole trail in miles.",
          answer: 12,
        },
        steps: [
          { work: "(2/3)x = 8", why: "The trail is x miles. Kai hiked 2/3 of x, which is 8 miles, so 2/3 times x equals 8." },
          { work: "x = 8 ÷ (2/3)", why: "x is multiplied by 2/3. Dividing both sides by 2/3 undoes that and leaves x alone." },
          { work: "8 ÷ (2/3) = 8 × 3/2 = 12", why: "Dividing by 2/3 is the same as multiplying by 3/2. Then 8 × 3 = 24, and 24 ÷ 2 = 12." },
        ],
        answer: "12",
        check: "2/3 of 12 miles is 8 miles, because 12 ÷ 3 = 4 and 4 × 2 = 8. That matches the story.",
      },
      {
        kind: "A tape diagram with two parts",
        plan: "The whole bar is 33 and one part is 12. The plan: write part + part = whole and undo the adding.",
        card: {
          type: "numeric",
          prompt: "A tape diagram shows 33 students on a trip. One part is the 12 students on the first bus. The other part, x, is the number of students on the second bus. What is x?",
          answer: 21,
        },
        steps: [
          { work: "x + 12 = 33", why: "The two parts of the bar together make the whole bar, so the parts add up to 33." },
          { work: "subtract 12 from both sides: x = 33 − 12", why: "Subtracting the known part leaves the unknown part." },
          { work: "x = 21", why: "33 − 12 = 21, so there are 21 students on the second bus." },
        ],
        answer: "21",
        check: "12 + 21 = 33, so the two parts fill the whole bar.",
      },
      {
        kind: "A tape diagram with equal parts",
        plan: "The whole bar is cut into 5 equal parts. The plan: write 5x equals the whole and divide.",
        card: {
          type: "numeric",
          prompt: "A tape diagram shows a $24.50 bill split into 5 equal parts. Each part is x dollars. What is x?",
          answer: 4.9,
        },
        steps: [
          { work: "5x = 24.5", why: "The bar has 5 equal parts, each worth x, and the whole bar is 24.50 dollars." },
          { work: "divide both sides by 5: x = 24.5 ÷ 5", why: "Dividing undoes multiplying by 5 and leaves one part, x, by itself." },
          { work: "x = 4.9, which is $4.90", why: "24.5 ÷ 5 = 4.9. Each part is 4.90 dollars." },
        ],
        answer: "4.9",
        check: "5 parts of $4.90 make 5 × 4.9 = 24.5, which is the whole bill.",
      },
      {
        kind: "Which value makes an equation true",
        plan: "We can solve the equation, then look for that value in the choices. The plan: undo the multiplying by dividing.",
        card: {
          type: "multiple-choice",
          prompt: "Which value of x makes 4x = 36 true?",
          answer: "9",
          choices: ["9", "32", "144", "36"],
        },
        steps: [
          { work: "divide both sides by 4: x = 36 ÷ 4", why: "x is multiplied by 4. Dividing both sides by 4 gets x alone." },
          { work: "x = 9", why: "36 ÷ 4 = 9, so 9 is the value that makes the equation true." },
          { work: "check: 4 × 9 = 36", why: "A solution makes both sides equal, so put 9 in place of x to be sure." },
        ],
        answer: "9",
        check: "Trying 32 gives 4 × 32 = 128, and trying 36 gives 144. Only 9 makes 4x equal to 36.",
      },
      {
        kind: "Choosing the step that gets x alone",
        plan: "The equation adds 7 to x. The plan: pick the operation that undoes adding.",
        card: {
          type: "multiple-choice",
          prompt: "To solve x + 7 = 19, what should you do to both sides?",
          answer: "Subtract 7",
          choices: ["Subtract 7", "Add 7", "Divide by 7", "Multiply by 7"],
        },
        steps: [
          { work: "x + 7 is x with 7 added", why: "Name what was done to x. Here, 7 was added to it." },
          { work: "subtracting 7 undoes that: x + 7 − 7 = 19 − 7", why: "Subtracting is the opposite of adding, and doing it to both sides keeps the equation true." },
          { work: "x = 12", why: "The 7 cancels on the left, and 19 − 7 = 12 on the right." },
        ],
        answer: "Subtract 7",
        check: "If you added 7 instead, you would get x + 14 = 26, which is further from a single x.",
      },
    ],

    "p6-equivalent-expressions": [
      {
        kind: "Area of a split rectangle, as a product",
        plan: "The garden bed is 6 feet one way, and its other side is two parts. The plan: multiply the height by the whole width.",
        card: {
          type: "multiple-choice",
          prompt: "A garden bed is 6 feet wide. Its length is split into two parts: x feet for tomatoes and 4 feet for peppers. Which expression gives the area of the whole garden bed in square feet?",
          answer: "6(x + 4)",
          choices: ["6(x + 4)", "6x + 4", "x + 10", "24x"],
        },
        steps: [
          { work: "the whole length is x + 4", why: "The two parts sit side by side, so their lengths add up to the whole length." },
          { work: "area = height × length = 6 × (x + 4)", why: "The area of a rectangle is one side times the other side. Brackets keep x + 4 together as one length." },
          { work: "the answer is 6(x + 4)", why: "6 multiplies the whole length, which means it multiplies both x and 4." },
        ],
        answer: "6(x + 4)",
        check: "Try x = 2: the whole length is 6, and the area is 6 × 6 = 36. The expression 6(2 + 4) gives 36 too.",
      },
      {
        kind: "Area of a split rectangle, as two areas",
        plan: "Each part of the poster is 5 inches tall. The plan: find each part's area, then add them.",
        card: {
          type: "multiple-choice",
          prompt: "A poster is 5 inches tall. Its width is split into two panels: x inches for a photo and 3 inches for the title. Which expression adds the area of each part to give the area of the whole poster?",
          answer: "5x + 15",
          choices: ["5x + 15", "5x + 3", "(5 + 3)x", "x + 15"],
        },
        steps: [
          { work: "first part: 5 × x = 5x", why: "The photo panel is 5 tall and x wide, so its area is 5 times x." },
          { work: "second part: 5 × 3 = 15", why: "The title panel is 5 tall too. Its area is 5 times 3, not just 3." },
          { work: "add the two areas: 5x + 15", why: "The whole poster is the two panels together, so add their areas." },
        ],
        answer: "5x + 15",
        check: "This matches 5(x + 3), because 5 multiplied by x and by 3 gives 5x + 15.",
      },
      {
        kind: "Writing a total cost with brackets",
        plan: "One friend pays x + 3 dollars, and 4 friends pay the same. The plan: multiply 4 by the whole cost for one friend.",
        card: {
          type: "multiple-choice",
          prompt: "Each of 4 friends buys a movie ticket for x dollars and a snack for $3. Which expression shows how much the 4 friends spend in all?",
          answer: "4(x + 3)",
          choices: ["4(x + 3)", "4x + 3", "x + 4 + 3", "x + 12"],
        },
        steps: [
          { work: "one friend pays x + 3 dollars", why: "Each friend buys one ticket and one snack, so one friend pays x plus 3." },
          { work: "4 friends pay 4 × (x + 3)", why: "Every friend pays the same amount, so multiply one friend's cost by 4." },
          { work: "the answer is 4(x + 3)", why: "The brackets show that all of x + 3 is multiplied by 4." },
        ],
        answer: "4(x + 3)",
        check: "If a ticket costs $10, one friend pays 13 and four friends pay 52. The expression 4(10 + 3) gives 52.",
      },
      {
        kind: "Expanding with the distributive property",
        plan: "The 3 outside the brackets multiplies each part inside. The plan: multiply 3 by x, then 3 by 5.",
        card: {
          type: "multiple-choice",
          prompt: "Which expression is equal to 3(x + 5)?",
          answer: "3x + 15",
          choices: ["3x + 15", "3x + 5", "8x", "3x + 8"],
        },
        steps: [
          { work: "3(x + 5) means 3 groups of x + 5", why: "A number in front of brackets says how many copies of the whole bracket there are." },
          { work: "3 × x = 3x and 3 × 5 = 15", why: "Each part inside the brackets gets multiplied by 3, not only the first one." },
          { work: "3(x + 5) = 3x + 15", why: "Putting the two products together gives an expression with the same value." },
        ],
        answer: "3x + 15",
        check: "Try x = 2: 3(2 + 5) = 21, and 3 × 2 + 15 = 21 too.",
      },
      {
        kind: "Factoring out a common number",
        plan: "We go the other way: find a number that divides both terms, take it out front, and keep the rest in brackets.",
        card: {
          type: "multiple-choice",
          prompt: "Which expression is equal to 12x + 18?",
          answer: "6(2x + 3)",
          choices: ["6(2x + 3)", "6(2x + 18)", "2(6x + 3)", "12(x + 3)"],
        },
        steps: [
          { work: "12 and 18 both divide by 6", why: "A number that divides every term can be taken out of the expression as a factor." },
          { work: "12x ÷ 6 = 2x and 18 ÷ 6 = 3", why: "What is left inside the brackets is each term divided by the number taken out." },
          { work: "12x + 18 = 6(2x + 3)", why: "Multiplying 6 back across the brackets gives 12x + 18 again." },
        ],
        answer: "6(2x + 3)",
        check: "6(2x + 3) = 6 × 2x + 6 × 3 = 12x + 18, so the two expressions match.",
      },
      {
        kind: "Combining like terms",
        plan: "The expression has two terms with x and two plain numbers. The plan: add the x terms, then add the plain numbers.",
        card: {
          type: "multiple-choice",
          prompt: "Which expression is equal to 5x + 3 + 2x + 6?",
          answer: "7x + 9",
          choices: ["7x + 9", "16x", "10x + 9", "9x + 7"],
        },
        steps: [
          { work: "x terms: 5x and 2x, plain numbers: 3 and 6", why: "Like terms are the ones that can be added together. Terms with x go with terms with x." },
          { work: "5x + 2x = 7x and 3 + 6 = 9", why: "5 x's plus 2 x's make 7 x's, and the plain numbers add like usual." },
          { work: "5x + 3 + 2x + 6 = 7x + 9", why: "The x term and the plain number cannot be added into one, so they stay separate." },
        ],
        answer: "7x + 9",
        check: "Try x = 1: 5 + 3 + 2 + 6 = 16, and 7 + 9 = 16.",
      },
      {
        kind: "Combining like terms in a story",
        plan: "A full bag holds x apples, and loose apples are single. The plan: add the bags together and the loose apples together.",
        card: {
          type: "multiple-choice",
          prompt: "A fruit stand packs x apples in every bag. On Monday it sold 3 bags and 6 loose apples. On Tuesday it sold 4 bags and 2 loose apples. Which expression shows all the apples sold in the two days?",
          answer: "7x + 8",
          choices: ["7x + 8", "15x", "8x + 7", "7x"],
        },
        steps: [
          { work: "bags: 3 + 4 = 7, each holding x apples", why: "Each bag holds x apples, so the bags give 7 times x." },
          { work: "loose apples: 6 + 2 = 8", why: "Loose apples are single apples. They are added as plain numbers." },
          { work: "all together: 7x + 8", why: "The bags and the loose apples are different kinds of terms, so they stay as two terms." },
        ],
        answer: "7x + 8",
        check: "If a bag holds 10 apples, the stand sold 7 × 10 + 8 = 78 apples. Counting day by day: 36 + 42 = 78.",
      },
      {
        kind: "Which pair of expressions is equal",
        plan: "Equal expressions match for every value of x. The plan: test a pair with a value of x and look for any pair that does not match.",
        card: {
          type: "multiple-choice",
          prompt: "Which pair of expressions has the same value for every value of x?",
          answer: "4(x + 2) and 4x + 8",
          choices: ["4(x + 2) and 4x + 8", "4(x + 2) and 4x + 2", "4x + 2x and 8x", "x + 4 and 4x"],
        },
        steps: [
          { work: "try x = 1 in each pair", why: "Testing a number is a fast way to find a pair that is not equal. One mismatch is enough." },
          { work: "4(1 + 2) = 12 and 4 × 1 + 2 = 6, so that pair is out", why: "A pair that gives two different values for the same x is not equivalent." },
          { work: "4(x + 2) = 4x + 8 for every x, because 4 multiplies both parts", why: "The distributive property makes these the same expression written two ways." },
        ],
        answer: "4(x + 2) and 4x + 8",
        check: "At x = 5, 4(5 + 2) = 28 and 4 × 5 + 8 = 28. The other pairs fail at x = 1 or x = 2.",
      },
      {
        kind: "Finding the area of a split rectangle",
        plan: "Each panel is 8 inches tall. The plan: find the area of each panel and add them.",
        card: {
          type: "numeric",
          prompt: "A poster is 8 inches tall. Its width is split into two panels, 5 inches and 3 inches wide. What is the total area of the poster in square inches?",
          answer: 64,
        },
        steps: [
          { work: "first panel: 8 × 5 = 40", why: "Area is height times width, so the first panel has 8 times 5 square inches." },
          { work: "second panel: 8 × 3 = 24", why: "The second panel is the same height, so its area is 8 times 3." },
          { work: "total: 40 + 24 = 64 square inches", why: "The whole poster is both panels together, so add their areas." },
        ],
        answer: "64",
        check: "The poster is 5 + 3 = 8 inches wide, so its area is 8 × 8 = 64. Both ways agree.",
      },
      {
        kind: "Using factoring to fill a blank",
        plan: "Every kit gets the same number of each item. The plan: divide the pencils equally among the 4 kits.",
        card: {
          type: "numeric",
          prompt: "A teacher puts 12 pencils and 20 erasers into 4 equal kits, using every item. So 12 + 20 = 4(? + 5). How many pencils go in each one?",
          answer: 3,
        },
        steps: [
          { work: "12 pencils ÷ 4 kits = 3", why: "Equal kits mean each kit gets the same share of the pencils." },
          { work: "20 erasers ÷ 4 kits = 5", why: "This matches the 5 inside the brackets, so the numbers fit." },
          { work: "12 + 20 = 4(3 + 5)", why: "Each kit has 3 pencils and 5 erasers, and there are 4 kits, so 4 is multiplied by the whole kit." },
        ],
        answer: "3",
        check: "4(3 + 5) = 4 × 8 = 32, and 12 + 20 = 32. The two sides agree.",
      },
      {
        kind: "Evaluating two equal expressions",
        plan: "The two expressions are equal, so either one works. The plan: put 7 in place of x in the easier one.",
        card: {
          type: "numeric",
          prompt: "Each of 5 students pays x dollars for a ticket and $3 for a snack. The total cost is 5(x + 3) or 5x + 15. Find the total cost in dollars when x = 7.",
          answer: 50,
        },
        steps: [
          { work: "use 5(x + 3) with x = 7: 5(7 + 3)", why: "Replace x with 7 everywhere it appears. The brackets stay." },
          { work: "7 + 3 = 10, then 5 × 10", why: "Work inside the brackets first, then multiply." },
          { work: "the total is 50 dollars", why: "Five students pay 10 dollars each, which is 50 dollars in all." },
        ],
        answer: "50",
        check: "The other form agrees: 5 × 7 + 15 = 35 + 15 = 50.",
      },
    ],

    "p6-exponents-expressions": [
      {
        kind: "Finding the value of a power",
        plan: "4³ is a short way to write a product. The plan: write it as repeated multiplication and multiply step by step.",
        card: {
          type: "numeric",
          prompt: "A cube-shaped box has edges that are 4 inches long. Its volume in cubic inches is 4³. What is 4³?",
          answer: 64,
        },
        steps: [
          { work: "4³ means 4 × 4 × 4", why: "The exponent 3 says to use 4 as a factor 3 times." },
          { work: "4 × 4 = 16, then 16 × 4 = 64", why: "Multiply two at a time, left to right." },
          { work: "4³ = 64 cubic inches", why: "The volume of a cube is its edge multiplied by itself 3 times, so the units are cubic inches." },
        ],
        answer: "64",
        check: "4 × 3 would be only 12. A cube with 4-inch edges holds 4 layers of 16 cubes, which is 64.",
      },
      {
        kind: "Writing a power as a product",
        plan: "The exponent tells how many times the base is a factor. The plan: write 5 three times with × between.",
        card: {
          type: "multiple-choice",
          prompt: "Which is the same as 5³?",
          answer: "5 × 5 × 5",
          choices: ["5 × 5 × 5", "5 × 3", "5 + 5 + 5", "3 × 3 × 3 × 3 × 3"],
        },
        steps: [
          { work: "the base is 5 and the exponent is 3", why: "The big number is the base, which is the number that gets multiplied." },
          { work: "use 5 as a factor 3 times", why: "The small raised number counts how many factors there are." },
          { work: "5³ = 5 × 5 × 5 = 125", why: "Multiplying gives the value, and the product form shows what the exponent means." },
        ],
        answer: "5 × 5 × 5",
        check: "5 × 3 and 5 + 5 + 5 both equal 15, and 5³ is 125. The values do not match.",
      },
      {
        kind: "Writing a product with an exponent",
        plan: "We count how many times 7 is multiplied. The plan: use 7 as the base and that count as the exponent.",
        card: {
          type: "multiple-choice",
          prompt: "Which shows 7 × 7 × 7 written with an exponent?",
          answer: "7³",
          choices: ["7³", "3⁷", "7 × 3", "7²"],
        },
        steps: [
          { work: "the number being multiplied is 7, so 7 is the base", why: "The base is the repeated factor." },
          { work: "7 appears 3 times, so the exponent is 3", why: "Count the 7's, not the multiplication signs. There are three 7's." },
          { work: "7 × 7 × 7 = 7³", why: "The base goes first and the exponent is raised and small." },
        ],
        answer: "7³",
        check: "7³ = 343, and 7 × 7 × 7 = 343 too.",
      },
      {
        kind: "Order of operations with numbers",
        plan: "There are two operations, and the order matters. The plan: multiply first, then add.",
        card: {
          type: "numeric",
          prompt: "What is the value of 6 + 4 × 3?",
          answer: 18,
        },
        steps: [
          { work: "multiplying comes before adding", why: "The order of operations does multiplication and division before addition and subtraction." },
          { work: "4 × 3 = 12", why: "Do the multiplication first, even though it comes later in the line." },
          { work: "6 + 12 = 18", why: "Now only the addition is left." },
        ],
        answer: "18",
        check: "Working left to right would give 10 × 3 = 30, which is not the agreed value. Multiplying first gives 18.",
      },
      {
        kind: "Order of operations in a story",
        plan: "The expression adds two costs. The plan: work out each multiplication first, then add the results.",
        card: {
          type: "numeric",
          prompt: "A store sells 3 shirts for $12 each and 2 hats for $5 each. What is the value of 3 × 12 + 2 × 5, the total sales in dollars?",
          answer: 46,
        },
        steps: [
          { work: "shirts: 3 × 12 = 36 dollars", why: "3 shirts at 12 dollars each is a multiplication, and it comes first." },
          { work: "hats: 2 × 5 = 10 dollars", why: "Do the second multiplication before adding." },
          { work: "36 + 10 = 46 dollars", why: "Adding the sales from shirts and hats gives the total." },
        ],
        answer: "46",
        check: "Check the story: 3 shirts bring in $36, 2 hats bring in $10, and $36 plus $10 is $46.",
      },
      {
        kind: "Evaluating an expression for a number",
        plan: "The expression 4c + 15 is a rule for the cost. The plan: put 6 in place of c, multiply, then add the fee.",
        card: {
          type: "numeric",
          prompt: "A gym charges a $15 joining fee plus $4 for each class. The cost in dollars is given by the expression 4c + 15, where c is the number of classes. What is the cost of 6 classes?",
          answer: 39,
        },
        steps: [
          { work: "replace c with 6: 4 × 6 + 15", why: "In 4c, the number and the letter are multiplied, so 4c is 4 times c." },
          { work: "multiply first: 4 × 6 = 24", why: "The order of operations multiplies before it adds." },
          { work: "add the fee: 24 + 15 = 39 dollars", why: "The joining fee is paid once, so it is added after the multiplying." },
        ],
        answer: "39",
        check: "Check the story: 6 classes at $4 is $24, and the $15 fee makes $39.",
      },
      {
        kind: "Writing an expression for a situation",
        plan: "The fee is paid once and the price for each song is paid every time. The plan: multiply the price by s and add the fee.",
        card: {
          type: "multiple-choice",
          prompt: "A music app charges a $5 signup fee plus $3 for each song. Which expression shows the total cost in dollars of s songs?",
          answer: "3s + 5",
          choices: ["3s + 5", "5s + 3", "(3 + 5)s", "s + 3 + 5"],
        },
        steps: [
          { work: "each song costs $3, so s songs cost 3s", why: "The price for each is paid once per song, so it is multiplied by the number of songs." },
          { work: "the $5 signup fee is paid one time: + 5", why: "A fee that is paid once is added on its own and is not multiplied." },
          { work: "the total cost is 3s + 5", why: "Together the song costs and the fee make the total." },
        ],
        answer: "3s + 5",
        check: "For 4 songs the cost is 3 × 4 + 5 = 17 dollars: 12 for songs plus 5 for the fee.",
      },
      {
        kind: "Finding a value from a table",
        plan: "The bottom row goes up by the same amount each time. The plan: find that amount, find the rule, then use it for 8 songs.",
        card: {
          type: "numeric",
          prompt: "A music app's prices for songs. [[Songs (n): 1, 2, 3, 4 | Cost ($): 7, 11, 15, 19]] The pattern keeps going. What is the cost of 8 songs?",
          answer: 35,
        },
        steps: [
          { work: "the bottom row goes up by 4 each time the top row goes up by 1", why: "7, 11, 15, 19 go up by 4 each step, so each song adds 4 dollars." },
          { work: "so the rule is 4 × n + 3 (at n = 1 it gives 4 + 3 = 7)", why: "The first row tells what is left after the 4 dollars for one song: a 3 dollar fee." },
          { work: "for 8: 4 × 8 + 3 = 35", why: "Put 8 in place of n in the rule and work in order." },
        ],
        answer: "35",
        check: "Keep adding 4 to the table: 19, 23, 27, 31, 35. That is 4 more steps, from 4 songs to 8 songs.",
      },
      {
        kind: "Choosing the equation that fits a table",
        plan: "An equation fits only if it works for every column. The plan: find the rule, then test it on more than one column.",
        card: {
          type: "multiple-choice",
          prompt: "A bike shop's prices for rentals. [[Hours (h): 1, 2, 3, 4 | Cost ($): 9, 14, 19, 24]] Let h be the number of hours and C the cost in dollars. Which equation fits every column of the table?",
          answer: "C = 5h + 4",
          choices: ["C = 5h + 4", "C = 4h + 5", "C = 9h", "C = h + 8"],
        },
        steps: [
          { work: "the cost goes up by 5 each hour, so the rule starts with 5h", why: "The number multiplying h is how much the cost changes for each extra hour." },
          { work: "at h = 1 the cost is 9, which is 5 + 4, so add 4", why: "What is left over after the 5 dollars for one hour is a 4 dollar starting amount." },
          { work: "test h = 4: 5 × 4 + 4 = 24, which matches the table", why: "A rule has to work in every column, so test one that was not used to find it." },
        ],
        answer: "C = 5h + 4",
        check: "C = 9h gives 9 at h = 1, like the table. At h = 2 it gives 18, and the table says 14.",
      },
      {
        kind: "What a number in an expression means",
        plan: "The 15 is added on its own and does not multiply c. The plan: decide what that means in the story.",
        card: {
          type: "multiple-choice",
          prompt: "A gym's cost in dollars for c classes is given by 4c + 15. What does the 15 tell you?",
          answer: "A one-time fee of $15, no matter how many classes",
          choices: ["A one-time fee of $15, no matter how many classes", "The cost of each class: $15", "The number of classes", "The total cost of all the classes"],
        },
        steps: [
          { work: "4c is multiplied by the number of classes, and 15 is not", why: "The number next to the letter is multiplied by it. The number added on its own is not." },
          { work: "so 15 does not change when c changes", why: "If c goes from 3 to 10, the 15 stays 15." },
          { work: "15 is a one-time fee", why: "An amount paid once, however many classes, is a fixed fee." },
        ],
        answer: "A one-time fee of $15, no matter how many classes",
        check: "With 0 classes the expression gives 4 × 0 + 15 = 15, so the 15 dollars is paid before any class.",
      },
      {
        kind: "Dependent and independent variables",
        plan: "One variable is chosen freely and the other is found from it. The plan: ask which one the equation computes.",
        card: {
          type: "multiple-choice",
          prompt: "A taxi charges a $3 starting fee plus $2 for each mile. The equation C = 2m + 3 gives the cost C in dollars for m miles. Which variable is the dependent variable, the one that depends on the other?",
          answer: "C, the total cost: its value depends on m",
          choices: ["C, the total cost: its value depends on m", "m, the number of miles: its value depends on C", "Both: each depends on the other equally", "Neither: the numbers in the equation never change"],
        },
        steps: [
          { work: "you can pick any number of miles for m", why: "The ride can be any length, so m is chosen first." },
          { work: "then C is found from it: C = 2m + 3", why: "Once m is known, the equation gives exactly one cost." },
          { work: "so C, the cost, is the dependent variable", why: "A dependent variable changes because the other variable changes." },
        ],
        answer: "C, the total cost: its value depends on m",
        check: "A 5 mile ride costs 2 × 5 + 3 = 13 dollars. You choose the ride, and then the cost follows.",
      },
      {
        kind: "Writing an equation for a relationship",
        plan: "The cost depends on the number of tickets. The plan: write C by itself on the left and the rule on the right.",
        card: {
          type: "multiple-choice",
          prompt: "Each ticket costs $6. Let t be the number of tickets bought and C the total cost in dollars. Which equation shows the cost?",
          answer: "C = 6t",
          choices: ["C = 6t", "t = 6C", "C = t + 6", "C = t ÷ 6"],
        },
        steps: [
          { work: "each ticket costs $6", why: "The price for each is the number that multiplies the number of tickets." },
          { work: "t tickets cost 6 × t", why: "More tickets cost more, so the price is multiplied by the number of tickets." },
          { work: "C = 6t", why: "The cost C goes on its own on the left, because it is found from t." },
        ],
        answer: "C = 6t",
        check: "With t = 3 tickets the equation gives C = 18, which is 3 tickets at $6 each.",
      },
      {
        kind: "Naming the coefficient",
        plan: "The coefficient is the number that multiplies the variable. The plan: find the number stuck to the letter.",
        card: {
          type: "multiple-choice",
          prompt: "A coefficient is the number multiplied by a variable. In the expression 7n + 2, what is the coefficient of n?",
          answer: "7",
          choices: ["7", "2", "9", "14"],
        },
        steps: [
          { work: "7n means 7 times n", why: "A number written right next to a letter is multiplied by it." },
          { work: "2 is added on its own and is not multiplied by n", why: "So 2 is a plain number, called a constant, not a coefficient." },
          { work: "the coefficient of n is 7", why: "It is the number that multiplies the variable." },
        ],
        answer: "7",
        check: "If n = 3, then 7n = 21, so the 7 multiplied n. The 2 is just added after.",
      },
    ],
  },

  ideas: {
    "p6-one-step-equations": {
      idea: "An equation says two amounts are equal, like x + 8 = 20. A tape diagram shows it: one long bar worth 20 is made of an unknown part, x, and a part worth 8. To find x, undo what the equation does to it. Subtract to undo adding, and divide to undo multiplying.",
      everyday: "You had some money, earned $8, and now have $20. To find what you started with, take the $8 away again: 20 − 8 = 12.",
      picture: {
        kind: "tape",
        bars: [
          { label: "Whole", parts: [{ label: "20", value: 20 }] },
          { label: "Parts", parts: [{ label: "x = 12", value: 12 }, { label: "8", value: 8 }] },
        ],
      },
      caption: "Both bars are the same length, 20. One part is labeled 8, so the other part, x, is 20 − 8 = 12.",
      why: [
        "Doing the same thing to both sides keeps an equation true, the way taking the same weight off both pans of a scale keeps it level.",
        "Subtracting undoes adding and dividing undoes multiplying, so each step peels one operation off x until x is alone.",
      ],
    },
    "p6-equivalent-expressions": {
      idea: "Two expressions are equivalent when they have the same value for every x. The distributive property says a number outside brackets multiplies every part inside: 3(x + 4) = 3x + 12. You can also go backward and factor, taking out a number that divides every term. Terms with x can be combined, and plain numbers can be combined.",
      everyday: "Three friends each buy a ticket for x dollars and a $4 snack. Together they pay 3(x + 4), which is the same as 3x + 12: three tickets plus three snacks.",
      picture: { kind: "area", rows: ["3"], cols: ["x", "4"], cells: [["3x", "12"]], total: "3(x + 4) = 3x + 12" },
      caption: "The rectangle is 3 tall. Its area is 3 times the whole width, x + 4, and also 3x and 12 added, the areas of the two parts.",
      why: [
        "A number outside the brackets multiplies every part inside, not only the first one.",
        "Only like terms combine: 5x + 2x is 7x because both count x's, while 5x + 2 stays as it is.",
      ],
    },
    "p6-exponents-expressions": {
      idea: "An exponent tells how many times to multiply a number by itself: 4³ means 4 × 4 × 4. An expression like 4n + 3 is a rule. Put a number in place of n and work in order: brackets, exponents, multiply and divide, then add and subtract. A table of values shows the same rule one input at a time.",
      everyday: "A smoothie shop charges $4 for each smoothie plus a $3 delivery fee. For 5 smoothies the cost is 4 × 5 + 3 = 23 dollars. The rule is 4n + 3.",
      picture: {
        kind: "table",
        headers: ["Smoothies (n)", "Cost in dollars (4n + 3)"],
        rows: [["1", "7"], ["2", "11"], ["3", "15"], ["4", "19"]],
        note: "Each extra smoothie adds 4 dollars.",
      },
      caption: "The cost goes up by 4 for each smoothie, and the 3 dollar fee is already in the first row: 4 + 3 = 7.",
      why: [
        "Multiplying comes before adding, so 4n + 3 means multiply n by 4 first, then add the fee.",
        "Going down a table of values shows how a rule grows: the 4 in 4n is how much the cost rises each time n rises by 1.",
      ],
    },
  },

  rules: {
    "p6-one-step-equations": [
      { rule: "To solve x + p = q, subtract p from both sides. To solve px = q, divide both sides by p.", example: "x + 8 = 20 gives x = 12; 4x = 36 gives x = 9" },
      { rule: "Do the same thing to both sides, then check by putting your answer back into the equation.", example: "x = 12: 12 + 8 = 20 is true" },
      { rule: "Tape diagram with parts added: x = whole − known part. With equal parts: x = whole ÷ number of parts.", example: "33 − 12 = 21; 24.5 ÷ 5 = 4.9" },
    ],
    "p6-equivalent-expressions": [
      { rule: "The distributive property: a(b + c) = ab + ac. The number outside multiplies every part inside.", example: "3(x + 4) = 3x + 12" },
      { rule: "To factor, find a number that divides every term, take it out front, and keep the rest in brackets.", example: "12x + 18 = 6(2x + 3)" },
      { rule: "Combine like terms: add the x terms together, and add the plain numbers together.", example: "5x + 3 + 2x + 6 = 7x + 9" },
      { rule: "Expressions are equal if they match for every x. Try a few values of x to test a pair.", example: "4(x + 2) and 4x + 2 at x = 1: 12 and 6, so not equal" },
    ],
    "p6-exponents-expressions": [
      { rule: "a^n means a multiplied by itself n times. It does not mean a × n.", example: "4³ = 4 × 4 × 4 = 64, not 12" },
      { rule: "Order of operations: brackets, exponents, then multiply and divide, then add and subtract.", example: "6 + 4 × 3 = 6 + 12 = 18" },
      { rule: "To evaluate, replace the letter with its number, then follow the order of operations.", example: "4n + 3 at n = 5: 4 × 5 + 3 = 23" },
      { rule: "In C = 4n + 3, the number multiplying n is the cost for each, and the number added is a one-time fee.", example: "4 dollars per smoothie, 3 dollars once" },
    ],
  },

  standards: {
    "p6-one-step-equations": ["6.EE.B.5", "6.EE.B.7"],
    "p6-equivalent-expressions": ["6.EE.A.3", "6.EE.A.4"],
    "p6-exponents-expressions": ["6.EE.A.1", "6.EE.A.2", "6.EE.B.6", "6.EE.C.9"],
  },

  standardDefs: [
    ["6.EE.A.1", "Write and evaluate numerical expressions with whole-number exponents."],
    ["6.EE.A.2", "Write, read and evaluate expressions in which letters stand for numbers, and name their parts with words like term and coefficient."],
    ["6.EE.A.3", "Use the properties of operations, such as the distributive property, to write equivalent expressions."],
    ["6.EE.A.4", "Know when two expressions are equivalent, meaning they have the same value for every value of the variable."],
    ["6.EE.B.5", "Understand solving an equation as finding the values that make it true, and test whether a given number is a solution."],
    ["6.EE.B.6", "Use a letter to stand for an unknown number and write expressions for real situations."],
    ["6.EE.C.9", "Use letters for two quantities that change together, write an equation for the relationship, and relate it to a table of values."],
  ],

  calculator: { offered: ["p6-one-step-equations"], withheld: ["p6-equivalent-expressions", "p6-exponents-expressions"] },
};

export const VIDEOS: CourseVideos = {};
