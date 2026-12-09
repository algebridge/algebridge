import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Dividing Fractions (IM Grade 6 Unit 4). Every example is a situation with
   units, or a plain computation where the computation is the skill. */

export const extras: CourseExtras = {
  examples: {
    "p6-division-meanings": [
      {
        kind: "How many groups of a unit fraction",
        plan: "The question asks how many 1/4-cup batches fit in 3 cups. The plan: find how many fit in 1 whole cup, then do that for every cup.",
        card: { type: "numeric", prompt: "Nia has 3 cups of flour. Each batch of muffins uses 1/4 cup. How many batches can Nia make?", answer: 12 },
        steps: [
          { work: "1 cup has 4 groups of 1/4 cup", why: "Cut one whole cup into 4 equal parts and each part is 1/4 cup, so 4 batches fit in 1 cup." },
          { work: "3 cups have 3 × 4 groups", why: "Every whole cup gives the same 4 groups, so multiply the number of cups by 4." },
          { work: "3 × 4 = 12, so 12 batches", why: "12 groups of 1/4 cup fit in 3 cups, and each group is one batch." },
        ],
        answer: "12",
        check: "Put it back: 12 batches of 1/4 cup each use 12 × 1/4 = 3 cups, which is all the flour.",
      },
      {
        kind: "Sharing a whole number equally",
        plan: "2 pounds of cheese go equally on 3 sandwiches. The plan: sharing is division, so write 2 ÷ 3 and then write it as a fraction.",
        card: { type: "numeric", prompt: "Leo has 2 pounds of cheese to put equally on 3 sandwiches. How many pounds of cheese go on each sandwich? Write it as a fraction.", answer: 2 / 3 },
        steps: [
          { work: "sharing 2 pounds equally among 3 means 2 ÷ 3", why: "Equal sharing is division, and the amount being shared goes first." },
          { work: "2 ÷ 3 = 2/3", why: "A division can always be written as a fraction: the number being divided is the top and the number you divide by is the bottom." },
          { work: "2/3, so each sandwich gets 2/3 pound", why: "Each sandwich gets less than 1 pound, which makes sense because 2 pounds are shared by 3 sandwiches." },
        ],
        answer: "2/3",
        check: "Three sandwiches with 2/3 pound each use 3 × 2/3 = 2 pounds, which is all the cheese.",
      },
      {
        kind: "Sharing a fraction equally",
        plan: "Half a pound of rice is shared by 3 friends. The plan: sharing is dividing by 3, which is the same as taking 1/3 of the amount.",
        card: { type: "numeric", prompt: "1/2 pound of rice is shared equally among 3 friends. How many pounds of rice does each friend get? Write it as a fraction.", answer: 1 / 6 },
        steps: [
          { work: "one of 3 equal shares of 1/2 is 1/2 ÷ 3, the same as 1/2 × 1/3", why: "Dividing by 3 means taking one of 3 equal parts, which is multiplying by 1/3." },
          { work: "1/2 × 1/3 = 1/6", why: "Multiply the tops (1 × 1) and the bottoms (2 × 3)." },
          { work: "1/6, so each friend gets 1/6 pound", why: "Cutting each half into 3 pieces makes sixths, and each friend gets one sixth." },
        ],
        answer: "1/6",
        check: "Three friends with 1/6 pound each have 3 × 1/6 = 3/6 = 1/2 pound in all, the amount that was shared.",
      },
      {
        kind: "Matching a story to a division",
        plan: "The story asks how many glasses fit in the jug. The plan: find the total and the size of one group, then write total ÷ group size.",
        card: {
          type: "multiple-choice",
          prompt: "A jug has 3 liters of juice. Each glass holds 1/4 liter. How many glasses can Maya fill from the jug? Which expression matches the story?",
          answer: "3 ÷ 1/4",
          choices: ["3 ÷ 1/4", "1/4 ÷ 3", "3 × 1/4", "3 − 1/4"],
        },
        steps: [
          { work: "3 is the total and 1/4 is the size of each group", why: "The jug holds 3 liters in all, and each glass takes 1/4 liter, so a glass is one group." },
          { work: "how many groups fit means total ÷ size of one group", why: "Asking how many equal groups fit in a total is a division question." },
          { work: "3 ÷ 1/4", why: "The total goes first. 1/4 ÷ 3 would be a different question, how much is in each of 3 shares of 1/4." },
        ],
        answer: "3 ÷ 1/4",
        check: "Try the answer: 12 glasses of 1/4 liter each is 12 × 1/4 = 3 liters, so 3 ÷ 1/4 = 12 fits the story.",
      },
      {
        kind: "Matching a sharing story to a division",
        plan: "The story shares paint equally among birdhouses. The plan: the amount being shared goes first, then the number of shares.",
        card: {
          type: "multiple-choice",
          prompt: "Nia splits 3/4 gallon of paint equally among 3 birdhouses. How many gallons of paint does each birdhouse get? Which expression matches the story?",
          answer: "3/4 ÷ 3",
          choices: ["3/4 ÷ 3", "3 ÷ 3/4", "3/4 × 3", "3/4 + 3"],
        },
        steps: [
          { work: "3/4 is the amount being shared and 3 is the number of shares", why: "The paint is the thing that gets split up, and the birdhouses are the shares." },
          { work: "sharing equally means amount ÷ number of shares", why: "Equal sharing is division, and the amount being shared comes first." },
          { work: "3/4 ÷ 3", why: "3 ÷ 3/4 would ask how many 3/4 gallon cans fit in 3 gallons, which is not what the story asks." },
        ],
        answer: "3/4 ÷ 3",
        check: "Each birdhouse gets 3/4 × 1/3 = 1/4 gallon, and 3 birdhouses use 3 × 1/4 = 3/4 gallon. That matches.",
      },
      {
        kind: "Picking the story for an expression",
        plan: "The expression is 3 ÷ 1/2. The plan: 3 is the total and 1/2 is the group size, so look for the story that asks how many halves fit in 3.",
        card: {
          type: "multiple-choice",
          prompt: "Which story matches 3 ÷ 1/2?",
          answer: "How many 1/2-foot pieces fit in a ribbon that is 3 feet long?",
          choices: [
            "How many 1/2-foot pieces fit in a ribbon that is 3 feet long?",
            "A ribbon 1/2 foot long is cut into 3 equal pieces. How long is each piece?",
            "3 pieces of ribbon are each 1/2 foot long. How long are they all together?",
            "A ribbon is 3 feet long. 1/2 foot is cut off. How much ribbon is left?",
          ],
        },
        steps: [
          { work: "in 3 ÷ 1/2, 3 is the total and 1/2 is the size of a group", why: "The first number in a division is the total that gets split up." },
          { work: "division asks how many groups of 1/2 fit in 3", why: "That is one of the two meanings of division: how many groups fit." },
          { work: "the ribbon story asks how many 1/2-foot pieces fit in 3 feet", why: "The other stories multiply, share 1/2 foot, or subtract, so they match different expressions." },
        ],
        answer: "How many 1/2-foot pieces fit in a ribbon that is 3 feet long?",
        check: "Count halves in 3 feet: there are 2 in each foot, so 6 pieces. That is 3 ÷ 1/2 = 6.",
      },
      {
        kind: "Using multiplication to find the blank",
        plan: "The blank is the number of 3/4-cup scoops that make 6 cups. The plan: find the number that times 3/4 gives 6.",
        card: {
          type: "numeric",
          prompt: "Eli wonders how many 3/4-cup scoops fit in 6 cups of flour. Eli writes ? × 3/4 = 6. What number does the ? stand for?",
          answer: 8,
        },
        steps: [
          { work: "the ? is the number of groups, so it must make ? × 3/4 = 6", why: "How many groups of 3/4 fit in 6 is the same as asking which number of 3/4s adds up to 6." },
          { work: "try 8: 8 × 3/4 = 24/4 = 6", why: "4 scoops make 4 × 3/4 = 3 cups, so 8 scoops make double that, 6 cups." },
          { work: "it matches, so ? = 8", why: "A multiplication that checks out tells you the division 6 ÷ 3/4 = 8." },
        ],
        answer: "8",
        check: "Six cups is more than 3/4 cup, and 8 scoops of 3/4 cup is 6 cups, so 8 is believable. 6 ÷ 3/4 = 8.",
      },
      {
        kind: "Checking a division with multiplication",
        plan: "Ava says 1/2 ÷ 4 = 1/8. The plan: a true division goes with answer × divisor = starting number, so test that sentence.",
        card: {
          type: "multiple-choice",
          prompt: "Ava says 1/2 ÷ 4 = 1/8. Which multiplication sentence checks the work?",
          answer: "1/8 × 4 = 1/2",
          choices: ["1/8 × 4 = 1/2", "1/2 × 4 = 1/8", "1/8 × 1/2 = 4", "1/8 + 4 = 1/2"],
        },
        steps: [
          { work: "a division can be checked with (answer) × (the number you divided by) = (the number you started with)", why: "Division undoes multiplication, so multiplying the answer by the divisor gets back to the start." },
          { work: "the answer is 1/8, the number divided by is 4, and the number started with is 1/2", why: "Reading the three numbers off 1/2 ÷ 4 = 1/8 tells you which one goes where." },
          { work: "1/8 × 4 = 1/2", why: "4 eighths make 4/8, which is 1/2, so Ava's work checks out." },
        ],
        answer: "1/8 × 4 = 1/2",
        check: "Cut 1/2 into 4 equal parts and each part is 1/8. Putting the 4 parts back together gives 1/2 again.",
      },
      {
        kind: "More than, fewer than or exactly",
        plan: "We only need to size up the answer. The plan: compare the size of one piece with 1 foot, since small pieces fit many times.",
        card: {
          type: "multiple-choice",
          prompt: "A ribbon is 4 feet long. Zoe cuts it into pieces that are each 1/3 foot long. Without dividing: how many pieces will there be?",
          answer: "More than 4",
          choices: ["More than 4", "Fewer than 4", "Exactly 4"],
        },
        steps: [
          { work: "each piece is 1/3 foot, which is less than 1 foot", why: "Comparing the piece with 1 whole foot tells us how many fit in each foot." },
          { work: "so 1 foot holds more than 1 piece", why: "A piece shorter than a foot fits at least once in every foot, and more than once if it is short enough." },
          { work: "4 feet hold more than 4 pieces", why: "The same is true for every one of the 4 feet, so the count is more than the 4 feet." },
        ],
        answer: "More than 4",
        check: "Each foot holds 3 pieces of 1/3 foot, so 4 feet hold 12 pieces, which is more than 4.",
      },
    ],

    "p6-dividing-fractions": [
      {
        kind: "A whole number divided by a fraction",
        plan: "We want how many 2/3-pound bags fit in 4 pounds. The plan: divide 4 by 2/3 by flipping 2/3 and multiplying.",
        card: { type: "numeric", prompt: "A bag has 4 pounds of trail mix. Zoe puts 2/3 pound in each snack bag. How many snack bags can Zoe fill?", answer: 6 },
        steps: [
          { work: "how many 2/3 fit in 4 is a division: 4 ÷ 2/3", why: "Asking how many equal groups fit in a total is division, with the total first." },
          { work: "dividing by 2/3 is multiplying by its flip: 4 × 3/2 = 12/2", why: "Dividing by a fraction is the same as multiplying by its reciprocal, which swaps the top and the bottom." },
          { work: "12/2 = 6, so 6 snack bags", why: "12 divided by 2 is 6, so 6 groups of 2/3 pound fit in 4 pounds." },
        ],
        answer: "6",
        check: "Put it back: 6 snack bags with 2/3 pound each use 6 × 2/3 = 4 pounds, all of the trail mix.",
      },
      {
        kind: "A fraction divided by a fraction",
        plan: "We want how many 1/4-liter glasses fit in 5/6 liter. The plan: flip 1/4, multiply, and write the answer as a mixed number.",
        card: {
          type: "numeric",
          prompt: "A jug has 5/6 liter of juice. Each glass holds 1/4 liter. How many glasses can Omar fill from the jug? Count part of a glass too. Write it as a fraction or a mixed number.",
          answer: 10 / 3,
        },
        steps: [
          { work: "how many 1/4 fit in 5/6 is a division: 5/6 ÷ 1/4", why: "The jug is the total and one glass is the size of each group." },
          { work: "dividing by 1/4 is multiplying by its flip: 5/6 × 4 = 20/6", why: "The flip of 1/4 is 4/1, which is just 4. Multiply the tops: 5 × 4 = 20." },
          { work: "20/6 = 10/3 = 3 1/3, so 3 1/3 glasses", why: "Divide the top and bottom by 2 to simplify, then 10 ÷ 3 is 3 with 1 left over, so 3 1/3." },
        ],
        answer: "3 1/3",
        check: "3 full glasses use 3/4 liter, and 5/6 − 3/4 = 1/12 liter is left, which is 1/3 of a glass. That matches.",
      },
      {
        kind: "A mixed number divided by a fraction",
        plan: "Rosa runs 2 1/2 miles in laps of 1/4 mile. The plan: write 2 1/2 as one fraction, then flip 1/4 and multiply.",
        card: { type: "numeric", prompt: "Rosa runs 2 1/2 miles in all, in laps that are each 1/4 mile long. How many laps does Rosa run?", answer: 10 },
        steps: [
          { work: "2 1/2 = 5/2", why: "Multiply the whole number by the bottom and add the top: 2 × 2 + 1 = 5, over 2." },
          { work: "how many 1/4 fit in 5/2 is a division: 5/2 ÷ 1/4", why: "The total goes first and the size of one lap goes second." },
          { work: "dividing by 1/4 is multiplying by its flip: 5/2 × 4 = 20/2", why: "The flip of 1/4 is 4, so multiply the top by 4." },
          { work: "20/2 = 10, so 10 laps", why: "20 divided by 2 is 10, so Rosa runs 10 laps in all." },
        ],
        answer: "10",
        check: "Each mile has 4 laps of 1/4 mile, so 2 miles have 8 laps, and the extra half mile has 2 more laps. 8 + 2 = 10.",
      },
      {
        kind: "A fraction shared equally",
        plan: "3/4 pound of rice is shared by 6 friends. The plan: dividing by 6 is multiplying by 1/6, then simplify.",
        card: {
          type: "numeric",
          prompt: "3/4 pound of rice is shared equally among 6 friends. How many pounds of rice does each friend get? Write it as a fraction or a mixed number.",
          answer: 1 / 8,
        },
        steps: [
          { work: "3/4 ÷ 6 = 3/4 × 1/6", why: "Dividing by a whole number is multiplying by 1 over that number." },
          { work: "3/4 × 1/6 = 3/24", why: "Multiply the tops (3 × 1) and the bottoms (4 × 6)." },
          { work: "3/24 = 1/8, so each friend gets 1/8 pound", why: "Divide the top and the bottom by 3 to write the fraction in lowest terms." },
        ],
        answer: "1/8",
        check: "Six friends with 1/8 pound each have 6 × 1/8 = 6/8 = 3/4 pound in all, the amount that was shared.",
      },
      {
        kind: "Dividing fractions with no story",
        plan: "Two fractions and a ÷ sign. The plan: flip the number after the ÷ sign, multiply across, then simplify.",
        card: { type: "numeric", prompt: "Work out 2/3 ÷ 4/5. Write it as a fraction or a mixed number.", answer: 5 / 6 },
        steps: [
          { work: "dividing by 4/5 is multiplying by its reciprocal 5/4", why: "The reciprocal swaps the top and the bottom. Only the number you divide by is flipped." },
          { work: "2/3 × 5/4 = 10/12", why: "Multiply the tops (2 × 5) and the bottoms (3 × 4)." },
          { work: "10/12 = 5/6", why: "Divide the top and the bottom by 2 so the fraction is in lowest terms." },
        ],
        answer: "5/6",
        check: "Check with multiplication: 5/6 × 4/5 = 20/30 = 2/3, which is the number we started with.",
      },
      {
        kind: "A mixed number with no story",
        plan: "A mixed number divided by a fraction. The plan: write 1 1/4 as a fraction first, then flip 1/6 and multiply.",
        card: { type: "numeric", prompt: "Work out 1 1/4 ÷ 1/6. Write it as a fraction or a mixed number.", answer: 15 / 2 },
        steps: [
          { work: "1 1/4 = 5/4", why: "1 × 4 + 1 = 5, and the bottom stays 4." },
          { work: "dividing by 1/6 is multiplying by its reciprocal 6", why: "The flip of 1/6 is 6/1, which is 6." },
          { work: "5/4 × 6 = 30/4", why: "Multiply the top by 6: 5 × 6 = 30." },
          { work: "30/4 = 15/2 = 7 1/2", why: "Divide the top and the bottom by 2, then write 15/2 as a mixed number." },
        ],
        answer: "7 1/2",
        check: "1 1/4 is a bit more than 1, and 6 sixths fit in 1, so a bit more than 6 groups fit. 7 1/2 is believable.",
      },
      {
        kind: "Choosing the multiplication",
        plan: "We want the multiplication that gives the same answer as 3/4 ÷ 2/5. The plan: find the number after the ÷ sign and flip only that one.",
        card: {
          type: "multiple-choice",
          prompt: "Sam needs to work out 3/4 ÷ 2/5. Which multiplication gives the same answer?",
          answer: "3/4 × 5/2",
          choices: ["3/4 × 5/2", "3/4 × 2/5", "4/3 × 2/5", "4/3 × 5/2"],
        },
        steps: [
          { work: "3/4 ÷ 2/5: the number after the ÷ sign is 2/5", why: "That is the number you are dividing by, so it is the one that gets flipped." },
          { work: "its flip is 5/2", why: "Swap the top and the bottom of 2/5." },
          { work: "3/4 ÷ 2/5 = 3/4 × 5/2", why: "The first number stays as it is. Dividing by 2/5 turns into multiplying by 5/2." },
        ],
        answer: "3/4 × 5/2",
        check: "Both give 15/8: 3/4 ÷ 2/5 asks how many 2/5 fit in 3/4, and 3/4 × 5/2 = 15/8 = 1 7/8.",
      },
      {
        kind: "Finding the slip",
        plan: "Eli got 1/4 for 1/2 ÷ 1/8. The plan: work out the right answer and each common slip, then see which one matches 1/4.",
        card: {
          type: "multiple-choice",
          prompt: "Eli worked out 1/2 ÷ 1/8 and got 1/4. What did Eli do?",
          answer: "Flipped the first number instead of the second.",
          choices: ["Nothing, the work is correct.", "Multiplied by the second number without flipping it.", "Flipped the first number instead of the second.", "Flipped both numbers."],
        },
        steps: [
          { work: "the right way: 1/2 ÷ 1/8 = 1/2 × 8 = 4", why: "Flip 1/8, the number after the ÷ sign, and multiply." },
          { work: "the slips give: no flip 1/16, flip the first 1/4, flip both 16", why: "No flip is 1/2 × 1/8. Flipping the first is 2 × 1/8. Flipping both is 2 × 8." },
          { work: "Eli's 1/4 matches the slip: flipped the first number instead of the second", why: "1/4 is not 4, so the work is wrong, and it equals the flip-the-first slip." },
        ],
        answer: "Flipped the first number instead of the second.",
        check: "Eli's answer is less than 1. Yet 1/8 fits into 1/2 four times, so the answer must be more than 1. That shows a slip.",
      },
      {
        kind: "The reciprocal",
        plan: "A reciprocal is the number you multiply by to get 1. The plan: swap the top and the bottom of 3/8.",
        card: {
          type: "numeric",
          prompt: "The reciprocal of a number is what you multiply it by to get 1. What is the reciprocal of 3/8? Write it as a fraction or a whole number.",
          answer: 8 / 3,
        },
        steps: [
          { work: "write 3/8 as a fraction: 3/8", why: "It already is a fraction, so there is nothing to convert." },
          { work: "swap the top and the bottom: 8/3", why: "Swapping makes the top and bottom cancel when the two are multiplied." },
          { work: "check: 3/8 × 8/3 = 24/24 = 1", why: "The product is 1, so 8/3 is the reciprocal." },
        ],
        answer: "8/3",
        check: "A fraction less than 1 has a reciprocal greater than 1. 3/8 is less than 1, and 8/3 = 2 2/3 is greater than 1.",
      },
    ],

    "p6-fraction-measurement": [
      {
        kind: "A missing width",
        plan: "Area is length times width. The plan: divide the area by the length to get the width, with mixed numbers written as fractions.",
        card: {
          type: "numeric",
          prompt: "Nia's garden bed is a rectangle. Its area is 3/4 square meter and its length is 1 1/2 meters. How many meters wide is it? Write it as a fraction or a mixed number.",
          answer: 1 / 2,
        },
        steps: [
          { work: "area = length × width, so width = area ÷ length", why: "A missing side of a rectangle is the area divided by the side you know." },
          { work: "3/4 ÷ 3/2 (mixed numbers written as fractions) = 3/4 × 2/3 = 6/12", why: "1 1/2 is 3/2. Flip 3/2 and multiply the tops and bottoms." },
          { work: "6/12 = 1/2, so 1/2 meter", why: "Divide the top and the bottom by 6 to write the width in lowest terms." },
        ],
        answer: "1/2",
        check: "Multiply back: 1 1/2 meters × 1/2 meter = 3/4 square meter, the area we were given.",
      },
      {
        kind: "A missing height",
        plan: "Volume is length times width times height. The plan: find the base area first, then divide the volume by it.",
        card: {
          type: "numeric",
          prompt: "A fish tank is a rectangular prism. Its volume is 1 1/2 cubic feet and its base is 1 1/2 feet by 1/2 foot. How many feet tall is it?",
          answer: 2,
        },
        steps: [
          { work: "volume = length × width × height, so height = volume ÷ (length × width)", why: "The base is length × width, so the height is the volume divided by the base area." },
          { work: "3/2 × 1/2 = 3/4, so the base area is 3/4 square feet", why: "The base is 1 1/2 feet by 1/2 foot. Multiply the tops and the bottoms." },
          { work: "3/2 ÷ 3/4 = 3/2 × 4/3 = 12/6 = 2, so 2 feet", why: "Divide the volume by the base area by flipping 3/4 and multiplying." },
        ],
        answer: "2",
        check: "Multiply back: 3/4 square foot of base times 2 feet tall is 3/2 = 1 1/2 cubic feet, the volume we were given.",
      },
      {
        kind: "Volume with fraction edges",
        plan: "All three edges are fractions. The plan: multiply the three edges, the tops together and the bottoms together.",
        card: {
          type: "numeric",
          prompt: "A cooler is a rectangular prism. It is 1/2 foot long, 2/3 foot wide and 3/4 foot tall. What is its volume in cubic feet? Write it as a fraction or a mixed number.",
          answer: 1 / 4,
        },
        steps: [
          { work: "volume = length × width × height", why: "The volume of a box is the same formula with fractions as with whole numbers." },
          { work: "1/2 × 2/3 × 3/4 = 6/24", why: "Multiply the tops (1 × 2 × 3 = 6) and the bottoms (2 × 3 × 4 = 24)." },
          { work: "6/24 = 1/4, so 1/4 cubic foot", why: "Divide the top and the bottom by 6 to write the answer in lowest terms." },
        ],
        answer: "1/4",
        check: "The cooler is shorter than 1 foot in every direction, so its volume must be less than 1 cubic foot. 1/4 is.",
      },
      {
        kind: "Filling a box with small cubes",
        plan: "The box is measured in feet and the cubes have 1/4 foot edges. The plan: count how many cubes fit along each edge, then multiply the counts.",
        card: {
          type: "numeric",
          prompt: "A storage bin measures 1 foot by 3/4 foot by 1/2 foot. Leo packs it with foam cubes that have edges of 1/4 foot. How many cubes fit with no gaps?",
          answer: 24,
        },
        steps: [
          { work: "along the edges the cubes fit 1 ÷ 1/4 = 4, 3/4 ÷ 1/4 = 3, 1/2 ÷ 1/4 = 2", why: "Dividing each side by the cube edge counts how many cubes fit along that side." },
          { work: "the box holds 4 × 3 × 2 cubes", why: "The cubes fill layers, so multiply the counts along the length, the width and the height." },
          { work: "4 × 3 × 2 = 24, so 24 cubes", why: "24 cubes of 1/4 foot edge fill the whole bin." },
        ],
        answer: "24",
        check: "One cube has volume 1/4 × 1/4 × 1/4 = 1/64. The bin's volume is 1 × 3/4 × 1/2 = 3/8 = 24/64, so 24 cubes fill it.",
      },
      {
        kind: "How many pieces fit along a length",
        plan: "We want how many 3/4-foot boards cover 9 feet. The plan: divide the fence length by the width of one board.",
        card: { type: "numeric", prompt: "A fence is 9 feet long. Each board is 3/4 foot wide. How many boards cover the fence?", answer: 12 },
        steps: [
          { work: "how many 3/4 fit in 9 is a division: 9 ÷ 3/4", why: "Counting how many equal pieces fit along a length is division, with the length first." },
          { work: "dividing by 3/4 is multiplying by its flip: 9 × 4/3 = 36/3", why: "The flip of 3/4 is 4/3, so multiply 9 by 4 and divide by 3." },
          { work: "36/3 = 12, so 12 boards", why: "36 divided by 3 is 12, so 12 boards cover the fence." },
        ],
        answer: "12",
        check: "12 boards that are 3/4 foot wide cover 12 × 3/4 = 9 feet, the length of the fence.",
      },
      {
        kind: "How many scoops fill a bin",
        plan: "We want how many 3/4-cup scoops fit in 6 cups. The plan: divide the amount in the bin by the size of one scoop.",
        card: { type: "numeric", prompt: "A bin holds 6 cups of oats. A scoop holds 3/4 cup. How many scoops fill the bin?", answer: 8 },
        steps: [
          { work: "how many 3/4 fit in 6 is a division: 6 ÷ 3/4", why: "The bin is the total and one scoop is the size of each group." },
          { work: "dividing by 3/4 is multiplying by its flip: 6 × 4/3 = 24/3", why: "Flip 3/4 to get 4/3, then multiply the whole number by the top." },
          { work: "24/3 = 8, so 8 scoops", why: "24 divided by 3 is 8, so 8 scoops fill the bin." },
        ],
        answer: "8",
        check: "Put it back: 8 scoops of 3/4 cup is 8 × 3/4 = 6 cups, which fills the bin.",
      },
      {
        kind: "Which expression gives the missing side",
        plan: "The area and the width are known, and the length is missing. The plan: area is length times width, so divide the area by the width.",
        card: {
          type: "multiple-choice",
          prompt: "Zoe's garden is a rectangle. Its area is 3/4 square meter and its width is 1/2 meter. Which expression gives its length?",
          answer: "3/4 ÷ 1/2",
          choices: ["3/4 ÷ 1/2", "1/2 ÷ 3/4", "3/4 × 1/2", "3/4 + 1/2"],
        },
        steps: [
          { work: "area = length × width", why: "Every rectangle's area is its length times its width, even when the numbers are fractions." },
          { work: "to find the missing length, divide the area by the width", why: "Division undoes multiplication, so the area divided by one side gives the other side." },
          { work: "3/4 ÷ 1/2", why: "The area goes first because it is the total. 1/2 ÷ 3/4 has the numbers the wrong way round." },
        ],
        answer: "3/4 ÷ 1/2",
        check: "3/4 ÷ 1/2 = 3/2 = 1 1/2 meters. Multiply back: 1 1/2 × 1/2 = 3/4, the area we started with.",
      },
      {
        kind: "Which expression gives the volume",
        plan: "A toolbox is a box with three edges. The plan: volume is length times width times height, so all three edges are multiplied.",
        card: {
          type: "multiple-choice",
          prompt: "A toolbox is 3/4 foot long, 1/2 foot wide and 2 feet tall. Which expression gives its volume in cubic feet?",
          answer: "3/4 × 1/2 × 2",
          choices: ["3/4 × 1/2 × 2", "3/4 + 1/2 + 2", "3/4 × 1/2 + 2", "3/4 × 2"],
        },
        steps: [
          { work: "volume of a box = length × width × height", why: "Volume counts the unit cubes that fill the box: a layer of length × width, repeated height times." },
          { work: "multiply all three sides", why: "Adding the sides gives a distance around, not a volume. Leaving one side out gives an area or a wrong number." },
          { work: "3/4 × 1/2 × 2", why: "This matches the three edges: 3/4 foot, 1/2 foot and 2 feet." },
        ],
        answer: "3/4 × 1/2 × 2",
        check: "3/4 × 1/2 × 2 = 6/8 = 3/4 cubic foot. Every edge is used exactly once.",
      },
    ],
  },

  ideas: {
    "p6-division-meanings": {
      idea: "Division answers two kinds of questions. How many groups of this size fit in the total? Or: if the total is shared equally, how much is in each share? The total always comes first, and a division can always be checked with multiplication.",
      everyday: "A jug holds 3 liters and each glass takes 1/2 liter. How many glasses is that 3 ÷ 1/2? Cut each liter into 2 halves and count: 6 glasses.",
      picture: {
        kind: "tape",
        bars: [
          { label: "1 cup", parts: [{ label: "1/2", value: 0.5 }, { label: "1/2", value: 0.5 }] },
          { label: "3 cups", parts: [0, 1, 2, 3, 4, 5].map(() => ({ label: "1/2", value: 0.5 })) },
        ],
      },
      caption: "Each whole cup is cut into 2 halves, so 3 cups hold 6 halves. That is 3 ÷ 1/2 = 6.",
      why: [
        "Counting how many equal groups fit in a total is what division means, and the total goes first.",
        "A group smaller than 1 whole fits more than once in each whole, so the count is bigger than the total.",
      ],
    },
    "p6-dividing-fractions": {
      idea: "To divide by a fraction, flip it and multiply. The flipped fraction is called the reciprocal: a number and its reciprocal multiply to 1. Only the number after the ÷ sign is flipped. Write a mixed number as one fraction first, and simplify at the end.",
      everyday: "How many 3/4-cup scoops fill 6 cups? Each cup holds 4/3 of a scoop, so 6 cups hold 6 × 4/3 = 8 scoops.",
      picture: { kind: "chain", steps: ["6 ÷ 3/4", "6 × 4/3", "24/3", "8"] },
      caption: "The division turns into a multiplication by the flip of 3/4, and then 24/3 simplifies to 8.",
      why: [
        "Dividing by 3/4 asks how many 3/4s fit. One whole holds 4/3 of a 3/4, so multiplying by 4/3 counts them.",
        "Flipping the wrong number, or both, gives a different number, so always flip the one after the ÷ sign.",
      ],
    },
    "p6-fraction-measurement": {
      idea: "Area is length times width and volume is length times width times height, even when the edges are fractions. To find a missing side, divide the area or the volume by the sides you know. To count how many small pieces fit along a length, divide the length by the size of one piece.",
      everyday: "A rug covers 3/4 square foot of floor and is 3/2 feet long. Its width is 3/4 ÷ 3/2 = 1/2 foot.",
      picture: {
        kind: "table",
        headers: ["Rectangle", "length", "width", "area"],
        rows: [
          ["rug", "3/2 feet", "1/2 foot", "3/4 square foot"],
          ["poster", "3/4 foot", "2 feet", "3/2 square feet"],
        ],
        note: "In each row, length × width = area, so width = area ÷ length.",
      },
      caption: "In every row the area is the length times the width. Dividing the area by the length gives the width back.",
      why: [
        "Multiplying and dividing are opposites, so a missing factor in length × width = area comes from dividing.",
        "A box of unit cubes with 1/4 foot edges holds 4 cubes along each foot, so dividing a side by 1/4 counts the cubes along it.",
      ],
    },
  },

  rules: {
    "p6-division-meanings": [
      { rule: "Division asks how many groups fit, or how much is in each equal share. The total always comes first.", example: "6 ÷ 3/4: how many 3/4 fit in 6" },
      { rule: "Check a division with multiplication: answer × divisor = the number you started with.", example: "6 ÷ 3/4 = 8 because 8 × 3/4 = 6" },
      { rule: "A group smaller than 1 fits more than once in each whole, so the count is bigger than the total.", example: "6 ÷ 1/2 = 12, more than 6" },
      { rule: "Sharing a whole number equally is a fraction: a ÷ b = a/b.", example: "3 ÷ 4 = 3/4" },
    ],
    "p6-dividing-fractions": [
      { rule: "To divide by a fraction, flip it and multiply. Only the number after the ÷ sign is flipped.", example: "2/3 ÷ 4/5 = 2/3 × 5/4 = 10/12 = 5/6" },
      { rule: "Write a mixed number as one fraction first: whole × bottom, plus top, over the bottom.", example: "2 1/2 = (2 × 2 + 1)/2 = 5/2" },
      { rule: "Dividing by a whole number is multiplying by 1 over that number.", example: "3/4 ÷ 6 = 3/4 × 1/6 = 3/24 = 1/8" },
      { rule: "Simplify at the end: divide the top and bottom by the same number, and write a top-heavy fraction as a mixed number.", example: "30/4 = 15/2 = 7 1/2" },
    ],
    "p6-fraction-measurement": [
      { rule: "Area = length × width, even with fractions. A missing side is the area ÷ the side you know.", example: "3/4 ÷ 3/2 = 1/2" },
      { rule: "Volume = length × width × height. Multiply the three tops and the three bottoms.", example: "1/2 × 2/3 × 3/4 = 6/24 = 1/4" },
      { rule: "To find a missing edge of a box, divide the volume by the base area.", example: "V = 3/2, base 3/4: height = 3/2 ÷ 3/4 = 2" },
      { rule: "To count how many pieces fit along a length, divide the length by the size of one piece.", example: "9 ÷ 3/4 = 12 boards" },
    ],
  },

  standards: {
    "p6-division-meanings": ["6.NS.A.1"],
    "p6-dividing-fractions": ["6.NS.A.1"],
    "p6-fraction-measurement": ["6.NS.A.1", "6.G.A.2"],
  },

  standardDefs: [
    ["6.NS.A.1", "Interpret and compute quotients of fractions, and solve word problems that divide fractions by fractions, using visual models and equations."],
    ["6.G.A.2", "Find the volume of a right rectangular prism with fractional edge lengths by packing it with unit cubes of the matching unit fraction edge length, and use V = lwh and V = bh."],
  ],

  // Fraction division by hand is the skill: no calculator for any of the three.
  calculator: { withheld: ["p6-division-meanings", "p6-dividing-fractions", "p6-fraction-measurement"] },
};

export const VIDEOS: CourseVideos = {};
