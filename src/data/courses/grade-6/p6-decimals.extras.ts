import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Arithmetic in Base Ten (IM Grade 6 Unit 5). */

export const VIDEOS: CourseVideos = {};

export const extras: CourseExtras = {
  examples: {
    "p6-add-subtract-decimals": [
      {
        kind: "Adding prices",
        plan: "We know two prices and want the total. The plan: line up the decimal points so cents sit under cents, then add from the right.",
        card: { type: "numeric", prompt: "Maya buys a notebook for $3.45 and a pen for $1.90. How many dollars does Maya spend in all?", answer: 5.35 },
        steps: [
          { work: "3.45 + 1.90", why: "Writing the numbers with the decimal points in one column keeps hundredths under hundredths and tenths under tenths." },
          { work: "hundredths: 5 + 0 = 5; tenths: 4 + 9 = 13, write 3 and carry 1", why: "Add each place from the right. 13 tenths is 1 whole and 3 tenths, so the 1 is carried to the ones." },
          { work: "ones: 3 + 1 + 1 = 5, so the sum is 5.35", why: "The carried 1 joins the ones. The decimal point stays in its column, between the ones and the tenths." },
        ],
        answer: "5.35",
        check: "Round the prices: $3.45 is about $3.50 and $1.90 is about $2, so the total should be near $5.50. $5.35 is close.",
      },
      {
        kind: "Making change",
        plan: "Change is the bill minus what the lunch costs. The plan: write the bill as 20.00 so the places line up, then subtract and borrow where needed.",
        card: { type: "numeric", prompt: "Leo buys lunch for $13.65 and pays with a $20 bill. How many dollars of change should Leo get back?", answer: 6.35 },
        steps: [
          { work: "20.00 − 13.65", why: "Writing the bill with .00 gives it hundredths, tenths and ones to match the cost, so every place has a digit to subtract from." },
          { work: "hundredths: 10 − 5 = 5; tenths: 9 − 6 = 3; ones: 9 − 3 = 6", why: "The zeros on top are too small, so borrow from the left. Each borrowed place leaves 9 behind until the 2 gives up 1." },
          { work: "tens: 1 − 1 = 0, so the change is 6.35", why: "The leading zero is not written. The change is 6 dollars and 35 cents." },
        ],
        answer: "6.35",
        check: "Add the change back to the cost: $13.65 + $6.35 = $20.00, which is the bill.",
      },
      {
        kind: "Lining up different places",
        plan: "6.4 has one place after the point and 0.25 has two. The plan: write 6.4 as 6.40, line up the points and add.",
        card: {
          type: "multiple-choice",
          prompt: "Zoe has 6.4 liters of paint and gets 0.25 liters more. How many liters of paint does Zoe have now?",
          answer: "6.65",
          choices: ["6.65", "0.89", "6.15", "66.5"],
        },
        steps: [
          { work: "6.4 = 6.40", why: "A zero at the end of a decimal does not change its value, and it gives both numbers the same number of places." },
          { work: "6.40 + 0.25, points in one column", why: "Only digits in the same place can be added together, so the points must line up." },
          { work: "0 + 5 = 5; 4 + 2 = 6; 6 + 0 = 6, so the sum is 6.65", why: "Add from the right, one place at a time. No place passes 9, so nothing is carried." },
        ],
        answer: "6.65",
        check: "6.4 is about 6 and 0.25 is about one quarter, so the total should be a little more than 6. The choice 0.89 is far too small.",
      },
      {
        kind: "Cutting a length",
        plan: "A piece is cut off a ribbon, so what is left is the length minus the piece. The plan: give both numbers 2 places, line up the points and subtract.",
        card: { type: "numeric", prompt: "A ribbon is 4.5 meters long. Ava cuts off 1.75 meters. How many meters of ribbon are left?", answer: 2.75 },
        steps: [
          { work: "4.5 = 4.50, then 4.50 − 1.75", why: "Both numbers need the same places so each digit has a partner below it." },
          { work: "hundredths: 10 − 5 = 5; tenths: 14 − 7 = 7", why: "0 is less than 5, so borrow a tenth. Then 4 tenths is less than 7, so borrow a whole." },
          { work: "ones: 3 − 1 = 2, so 2.75", why: "The 4 gave up 1 to the tenths, which leaves 3 in the ones. The decimal point stays between the ones and the tenths." },
        ],
        answer: "2.75",
        check: "Add the piece back: 2.75 + 1.75 = 4.50, which is the original length.",
      },
      {
        kind: "Comparing race times",
        plan: "The runner with the smaller time is faster. The plan: subtract the smaller time from the bigger one with the points lined up.",
        card: { type: "numeric", prompt: "Nia ran the 100 meter dash in 14.35 seconds. Eli ran it in 15.2 seconds. How many seconds faster was Nia than Eli?", answer: 0.85 },
        steps: [
          { work: "15.2 = 15.20, then 15.20 − 14.35", why: "Eli's time is the bigger number, so it goes on top. Writing 15.20 matches the hundredths in Nia's time." },
          { work: "hundredths: 10 − 5 = 5; tenths: 11 − 3 = 8", why: "Borrow where a top digit is too small. Each borrow makes the top digit 10 larger and the next one to the left 1 smaller." },
          { work: "ones: 4 − 4 = 0; tens: 1 − 1 = 0, so 0.85", why: "The ones and tens cancel completely, so the gap is less than 1 second: 85 hundredths." },
        ],
        answer: "0.85",
        check: "Add the gap to Nia's time: 14.35 + 0.85 = 15.20, which is Eli's time.",
      },
      {
        kind: "Adding three amounts",
        plan: "We add three weights. The plan: give every number 2 places, line the points up in one column, then add from the right.",
        card: { type: "numeric", prompt: "A recipe uses 1.5 kilograms of flour, 0.75 kilograms of sugar and 0.2 kilograms of butter. How many kilograms of ingredients is that in all?", answer: 2.45 },
        steps: [
          { work: "1.50 + 0.75 + 0.20", why: "Zeros at the end give each number 2 places without changing its value, so the columns match." },
          { work: "hundredths: 0 + 5 + 0 = 5; tenths: 5 + 7 + 2 = 14, write 4 and carry 1", why: "14 tenths is 1 whole and 4 tenths, so the 1 is carried to the ones." },
          { work: "ones: 1 + 0 + 0 + 1 = 2, so the total is 2.45", why: "Add the ones last, including the carried 1." },
        ],
        answer: "2.45",
        check: "Round each weight: about 1.5 + 0.8 + 0.2 = 2.5, which is close to 2.45.",
      },
      {
        kind: "How much more is needed",
        plan: "We want the gap between the price and the savings. The plan: subtract the savings from the price with the points lined up.",
        card: { type: "numeric", prompt: "Eli needs $12.50 for a ticket and has $8.75. How many more dollars does Eli need?", answer: 3.75 },
        steps: [
          { work: "12.50 − 8.75", why: "The price is the bigger amount, so it goes on top, with the decimal points in one column." },
          { work: "hundredths: 10 − 5 = 5; tenths: 14 − 7 = 7; ones: 11 − 8 = 3", why: "Each top digit is too small, so borrow from the place on the left every time." },
          { work: "tens: 0, so the gap is 3.75", why: "The tens give their 1 away and nothing is left there. Eli needs 3 dollars and 75 cents more." },
        ],
        answer: "3.75",
        check: "Add the savings to the gap: $8.75 + $3.75 = $12.50, which is the price.",
      },
      {
        kind: "Plain sums and differences",
        plan: "No story here, just the numbers. The plan: write zeros so both numbers have the same places, line up the points and subtract.",
        card: { type: "numeric", prompt: "Find 14.6 − 7.85.", answer: 6.75 },
        steps: [
          { work: "14.6 = 14.60, then 14.60 − 7.85", why: "The zero gives 14.6 a hundredths place so every digit has a partner." },
          { work: "hundredths: 10 − 5 = 5; tenths: 15 − 8 = 7", why: "0 is less than 5, so borrow. Then 5 tenths is less than 8, so borrow again." },
          { work: "ones: 3 − 7 needs a borrow, 13 − 7 = 6; tens: 0, so 6.75", why: "The tens digit 1 lends 10 to the ones, which leaves 0 in the tens." },
        ],
        answer: "6.75",
        check: "Add back: 7.85 + 6.75 = 14.60, which is the starting number.",
      },
    ],

    "p6-multiply-decimals": [
      {
        kind: "Price times quantity",
        plan: "Each pencil costs the same, so the total is the price times 12. The plan: multiply the digits, then place the decimal point.",
        card: { type: "numeric", prompt: "Jordan buys 12 pencils. Each pencil costs $0.35. How many dollars do the pencils cost in all?", answer: 4.2 },
        steps: [
          { work: "35 × 12 = 420", why: "Ignore the decimal point for now and multiply the digits as whole numbers." },
          { work: "0.35 has 2 places after the point and 12 has 0, so 420 gets 2 places: 4.20", why: "Each place after the point divides by 10, so the places of the factors add up in the answer." },
          { work: "4.20 = 4.2, so the pencils cost $4.20", why: "A zero at the end of a decimal can be dropped. In money it is written back as $4.20." },
        ],
        answer: "4.2",
        check: "$0.35 is a bit less than $0.40, and 12 × $0.40 is $4.80. A total a little under $4.80, like $4.20, makes sense.",
      },
      {
        kind: "Area with decimal sides",
        plan: "Area is length times width. The plan: multiply 25 by 16, then count the places after the points.",
        card: { type: "numeric", prompt: "A garden bed is 2.5 meters long and 1.6 meters wide. What is its area in square meters?", answer: 4 },
        steps: [
          { work: "25 × 16 = 400", why: "Take the points out and multiply the digits as whole numbers." },
          { work: "1 place + 1 place = 2 places, so 400 becomes 4.00", why: "2.5 and 1.6 each have 1 place after the point, so the answer has 2." },
          { work: "4.00 = 4, so the area is 4 square meters", why: "Zeros at the end of a decimal do not change its value, so 4.00 is just 4." },
        ],
        answer: "4",
        check: "2.5 × 2 would be 5, and 1.6 is a little less than 2, so a little less than 5, like 4, fits.",
      },
      {
        kind: "Placing the point by estimating",
        plan: "Kai has the digits 1302 and no point. The plan: round the sides to estimate the area, then put the point where 1302 reads about that size.",
        card: {
          type: "multiple-choice",
          prompt: "A rug is 4.2 meters long and 3.1 meters wide. Kai multiplies the digits and gets 1302, then forgets the decimal point. What is the area in square meters?",
          answer: "13.02",
          choices: ["13.02", "1.302", "130.2", "1302"],
        },
        steps: [
          { work: "4.2 is about 4 and 3.1 is about 3, so 4 × 3 = 12", why: "Rounding to whole numbers makes an easy product that is close to the real one." },
          { work: "1302 is too big, 130.2 is too big, 1.302 is too small", why: "The real area should be near 12, so the point cannot go anywhere that gives a value far from 12." },
          { work: "13.02 is close to 12, so the area is 13.02 square meters", why: "Counting places agrees: 1 place plus 1 place is 2 places after the point, so 1302 becomes 13.02." },
        ],
        answer: "13.02",
        check: "4.2 × 3.1 is a little more than 4 × 3, because both sides are a little more than their rounded values. 13.02 is a little more than 12.",
      },
      {
        kind: "Price per pound",
        plan: "The price is for one pound and Ava buys 3.2 pounds. The plan: multiply 125 by 32, then count the places after the points.",
        card: { type: "numeric", prompt: "Apples cost $1.25 per pound. Ava buys 3.2 pounds. How many dollars does Ava pay?", answer: 4 },
        steps: [
          { work: "125 × 32 = 4000", why: "Multiply the digits as whole numbers first." },
          { work: "2 places + 1 place = 3 places, so 4000 becomes 4.000", why: "1.25 has 2 places after the point and 3.2 has 1, so the answer has 3." },
          { work: "4.000 = 4, so Ava pays $4", why: "The zeros at the end can be dropped. Ava pays exactly 4 dollars." },
        ],
        answer: "4",
        check: "Round the numbers: $1 per pound times 3 pounds is $3, and the real numbers are a little bigger, so $4 is the right size.",
      },
      {
        kind: "Rate times time",
        plan: "Jordan rides the same distance each hour, so the total is that distance times the hours. The plan: multiply 125 by 24 and count the places.",
        card: { type: "numeric", prompt: "Jordan rides a bike 12.5 kilometers each hour. How many kilometers does Jordan ride in 2.4 hours?", answer: 30 },
        steps: [
          { work: "125 × 24 = 3000", why: "Ignore the points and multiply the digits as whole numbers." },
          { work: "1 place + 1 place = 2 places, so 3000 becomes 30.00", why: "12.5 and 2.4 each have 1 place after the point, so the answer has 2." },
          { work: "30.00 = 30, so Jordan rides 30 kilometers", why: "Zeros at the end of a decimal do not change its value." },
        ],
        answer: "30",
        check: "12.5 × 2 is 25 and 12.5 × 0.4 is 5, and 25 + 5 = 30.",
      },
      {
        kind: "Multiplying by 10, 100 or 1000",
        plan: "Each marble weighs 5.6 grams and there are 100. The plan: multiplying by 100 moves the decimal point 2 places to the right.",
        card: { type: "numeric", prompt: "A marble weighs 5.6 grams. How many grams do 100 marbles weigh?", answer: 560 },
        steps: [
          { work: "100 has 2 zeros, so move the point 2 places to the right", why: "Each factor of 10 makes every digit worth 10 times as much, which moves the point one place right." },
          { work: "5.6 → 5.60 → 560", why: "There is only one digit after the point, so a zero fills the second place before the point leaves the number." },
          { work: "so 100 marbles weigh 560 grams", why: "The weight is much bigger than one marble, as it should be for 100 of them." },
        ],
        answer: "560",
        check: "100 marbles at about 5 grams each is about 500 grams, and 560 is close.",
      },
      {
        kind: "Length of a row",
        plan: "Each panel is the same width, so the total is the width times 6. The plan: multiply 175 by 6 and put the point back.",
        card: { type: "numeric", prompt: "A fence panel is 1.75 meters wide. Sam puts 6 fence panels in a row. How many meters long is the fence?", answer: 10.5 },
        steps: [
          { work: "175 × 6 = 1050", why: "Multiply the digits as whole numbers." },
          { work: "1.75 has 2 places after the point and 6 has 0, so 1050 becomes 10.50", why: "The answer has as many places after the point as the factors have together." },
          { work: "10.50 = 10.5, so the fence is 10.5 meters long", why: "The zero at the end can be dropped." },
        ],
        answer: "10.5",
        check: "1.75 is about 2, and 6 × 2 = 12, so a little under 12, like 10.5, makes sense.",
      },
      {
        kind: "Multiplying with no story",
        plan: "We multiply two decimals. The plan: multiply the digits 6 and 7, then count the places after the points in both numbers.",
        card: { type: "numeric", prompt: "Find 0.6 × 0.07.", answer: 0.042 },
        steps: [
          { work: "6 × 7 = 42", why: "Take the points out and multiply the digits." },
          { work: "1 place + 2 places = 3 places", why: "0.6 has 1 place after the point and 0.07 has 2, so the answer needs 3." },
          { work: "42 with 3 places is 0.042", why: "42 only has 2 digits, so a zero is written in front to make 3 places." },
        ],
        answer: "0.042",
        check: "0.6 is a bit more than one half, and one half of 0.07 is 0.035. So a bit more than 0.035, like 0.042, makes sense.",
      },
    ],

    "p6-divide-decimals": [
      {
        kind: "Long division with whole numbers",
        plan: "We pack 432 muffins 12 at a time. The plan: long division, one digit at a time: divide, multiply, subtract, bring down.",
        card: { type: "numeric", prompt: "A bakery bakes 432 muffins. It packs 12 muffins in each box. How many boxes does it fill?", answer: 36 },
        steps: [
          { work: "43 ÷ 12 = 3, 3 × 12 = 36, 43 − 36 = 7", why: "12 does not go into 4, so start with the first two digits, 43. Write 3 in the answer." },
          { work: "bring down the 2 to make 72; 72 ÷ 12 = 6, 6 × 12 = 72, 72 − 72 = 0", why: "Bring down the next digit and repeat. Nothing is left over, so the division is finished." },
          { work: "the answer digits are 3 and 6, so 36 boxes", why: "Each digit of the answer goes above the digit it was found from." },
        ],
        answer: "36",
        check: "12 × 36 = 432, the number of muffins.",
      },
      {
        kind: "Whole numbers with a decimal answer",
        plan: "9 does not split evenly into 4 pieces. The plan: divide as far as whole numbers go, then keep going with a decimal point and zeros.",
        card: { type: "numeric", prompt: "Leo cuts a 9 meter rope into 4 equal pieces. How many meters long is each piece?", answer: 2.25 },
        steps: [
          { work: "9 ÷ 4 = 2 with 1 left over", why: "4 goes into 9 two times. The 1 left over is not a whole piece, so we keep dividing." },
          { work: "write 2. then 1 → 10 tenths; 10 ÷ 4 = 2 tenths with 2 left over", why: "Adding a decimal point and a zero does not change 9. It lets us cut the leftover 1 into tenths." },
          { work: "20 hundredths ÷ 4 = 5 hundredths, so 2.25", why: "Bring down another zero and divide again. Nothing is left over now, so the quotient is exact." },
        ],
        answer: "2.25",
        check: "4 × 2.25 = 9, the length of the rope.",
      },
      {
        kind: "Sharing a bill",
        plan: "The bill has dollars and cents. The plan: divide by 4 with the decimal point placed right above the point in the bill.",
        card: { type: "numeric", prompt: "4 friends split a $53.80 bill evenly. How many dollars does each friend pay?", answer: 13.45 },
        steps: [
          { work: "53.80 ÷ 4, point in the answer above the point in 53.80", why: "Putting the point first keeps the whole dollars to its left and the cents to its right." },
          { work: "53 ÷ 4 = 13 with 1 left; bring down 8 to make 18; 18 ÷ 4 = 4 with 2 left", why: "Divide, multiply, subtract and bring down, one digit at a time, exactly as with whole numbers." },
          { work: "bring down 0 to make 20; 20 ÷ 4 = 5, so 13.45", why: "The last division has nothing left over, so each friend pays $13.45." },
        ],
        answer: "13.45",
        check: "4 × 13.45 = 53.80, the whole bill.",
      },
      {
        kind: "Cost per pound",
        plan: "We want the price of 1 pound. The plan: divide the cost by the pounds, moving both points 1 place right so the divisor is whole.",
        card: { type: "numeric", prompt: "Ava pays $9.60 for 2.4 pounds of grapes. How many dollars does 1 pound cost?", answer: 4 },
        steps: [
          { work: "cost for 1 pound = 9.60 ÷ 2.4", why: "One pound is one equal share of the total, so divide the cost by the number of pounds." },
          { work: "move both points 1 place right: 96 ÷ 24", why: "Multiplying both numbers by 10 keeps the answer the same and makes the divisor a whole number." },
          { work: "96 ÷ 24 = 4, so 1 pound costs $4", why: "24 goes into 96 exactly 4 times." },
        ],
        answer: "4",
        check: "4 × 2.4 = 9.6, the total cost.",
      },
      {
        kind: "How many fit",
        plan: "We want to know how many 0.25 liter cups fit in 3 liters. The plan: divide 3 by 0.25 after moving both points 2 places right.",
        card: { type: "numeric", prompt: "A jug holds 3 liters of juice. Each cup holds 0.25 liters. How many cups can Maya fill?", answer: 12 },
        steps: [
          { work: "number of cups = 3 ÷ 0.25", why: "Counting how many small amounts fit in a big one is dividing the big amount by the small one." },
          { work: "move both points 2 places right: 300 ÷ 25", why: "0.25 needs 2 places moved to become 25. The 3 becomes 300, with two zeros added." },
          { work: "300 ÷ 25 = 12, so Maya can fill 12 cups", why: "25 goes into 300 exactly 12 times." },
        ],
        answer: "12",
        check: "12 cups of 0.25 liters is 12 × 0.25 = 3 liters, the whole jug.",
      },
      {
        kind: "Moving both decimal points",
        plan: "We want a division with no decimals that gives the same answer. The plan: move both points the same number of places so the divisor becomes whole.",
        card: {
          type: "multiple-choice",
          prompt: "A ribbon is 7.2 meters long and is cut into pieces 0.6 meters long. Which whole-number division has the same answer as 7.2 ÷ 0.6?",
          answer: "72 ÷ 6",
          choices: ["72 ÷ 6", "7.2 ÷ 6", "72 ÷ 0.6", "720 ÷ 6"],
        },
        steps: [
          { work: "0.6 has 1 place after the point, so move the point 1 place right", why: "That is the smallest move that makes the divisor a whole number." },
          { work: "move the point 1 place right in 7.2 too: 72 ÷ 6", why: "Both numbers must be moved the same number of places, so the answer does not change." },
          { work: "72 ÷ 6 = 12, the same as 7.2 ÷ 0.6", why: "Multiplying both numbers by 10 multiplies the top and the bottom by the same amount." },
        ],
        answer: "72 ÷ 6",
        check: "72 ÷ 6 = 12, and 12 pieces of 0.6 meters make 7.2 meters.",
      },
      {
        kind: "A decimal divided by a whole number",
        plan: "We divide 45.6 by 12. The plan: divide as with whole numbers and put the point in the answer above the point in 45.6.",
        card: { type: "numeric", prompt: "Find 45.6 ÷ 12.", answer: 3.8 },
        steps: [
          { work: "45 ÷ 12 = 3, 3 × 12 = 36, 45 − 36 = 9", why: "12 goes into 45 three times. Write 3 in the answer, then put the decimal point right after it." },
          { work: "bring down the 6 to make 96; 96 ÷ 12 = 8", why: "The 6 sits after the point in 45.6, so the 8 goes after the point in the answer." },
          { work: "so 45.6 ÷ 12 = 3.8", why: "Nothing is left over, so the answer is exact." },
        ],
        answer: "3.8",
        check: "Multiply back: 12 × 3.8 = 45.6, which is the number we divided.",
      },
      {
        kind: "Speed from distance and time",
        plan: "At a steady speed, each hour covers the same distance. The plan: divide the total miles by 3 hours.",
        card: { type: "numeric", prompt: "A train goes 148.5 miles in 3 hours at a steady speed. How many miles does it go each hour?", answer: 49.5 },
        steps: [
          { work: "miles each hour = 148.5 ÷ 3", why: "Each hour is one of 3 equal shares of the trip, so divide the total by 3." },
          { work: "14 ÷ 3 = 4, 18 ÷ 3 = 6, 15 ÷ 3 = 5, with the point above the point in 148.5", why: "Divide one digit at a time. The point in the answer sits right above the point in the number being divided." },
          { work: "so the train goes 49.5 miles each hour", why: "The answer has one place after the point, like 148.5." },
        ],
        answer: "49.5",
        check: "3 × 49.5 = 148.5, the length of the trip.",
      },
      {
        kind: "Dividing by a decimal with no story",
        plan: "0.07 is the divisor and has 2 places after the point. The plan: move both points 2 places right, then divide.",
        card: { type: "numeric", prompt: "Find 0.84 ÷ 0.07.", answer: 12 },
        steps: [
          { work: "move both points 2 places right: 84 ÷ 7", why: "0.07 becomes 7 and 0.84 becomes 84. Both are multiplied by 100, so the answer stays the same." },
          { work: "84 ÷ 7 = 12", why: "7 goes into 84 exactly 12 times." },
          { work: "so 0.84 ÷ 0.07 = 12", why: "The quotient is the same as before the move." },
        ],
        answer: "12",
        check: "Multiply back: 12 × 0.07 = 0.84, which is the number we divided.",
      },
    ],
  },

  ideas: {
    "p6-add-subtract-decimals": {
      idea: "Decimals are added and subtracted place by place, just like whole numbers. The only new rule is to line up the decimal points, so tenths sit under tenths and hundredths under hundredths. Write zeros at the end to fill empty places, then carry or borrow as usual.",
      everyday: "At a store, $3.45 and $1.90 line up as dollars with dollars and cents with cents. That is why prices always show two places after the point.",
      picture: {
        kind: "table",
        headers: ["", "ones", "tenths", "hundredths"],
        rows: [
          ["6.4", "6", "4", "0"],
          ["+ 0.25", "0", "2", "5"],
          ["6.65", "6", "6", "5"],
        ],
        note: "Same place, same column: add down each column from the right.",
      },
      caption: "Each digit sits in its own place column. Adding column by column from the right gives 6.65.",
      why: [
        "Digits in the same place are worth the same amount, so only they can be added or subtracted together.",
        "A zero at the end of a decimal does not change its value, so it is safe to fill empty places with zeros.",
      ],
    },
    "p6-multiply-decimals": {
      idea: "Multiplying decimals is multiplying whole numbers with one extra job: placing the point. Multiply the digits, then give the answer as many places after the point as the two numbers have together. An estimate with rounded numbers tells you the size of the answer.",
      everyday: "Apples cost $1.25 a pound and you buy 3.2 pounds. 125 × 32 = 4000, with 3 places after the point, so the cost is $4. Rounding gives about $1 × 3 = $3, so $4 is the right size.",
      picture: {
        kind: "area",
        rows: ["2", "0.5"],
        cols: ["1", "0.6"],
        cells: [
          ["2", "1.2"],
          ["0.5", "0.3"],
        ],
        total: "4",
      },
      caption: "A 2.5 by 1.6 rectangle splits into four pieces: 2, 1.2, 0.5 and 0.3. Together they make 4 square meters.",
      why: [
        "An area model splits each number into parts, so every small product is easy to see.",
        "Each place after the point divides by 10, so the places of the two numbers add: 1 place and 1 place make 2 places.",
      ],
    },
    "p6-divide-decimals": {
      idea: "Dividing decimals works like dividing whole numbers. If the divisor has a decimal point, multiply both numbers by the same power of ten until the divisor is whole. The answer stays the same, and now it is ordinary long division.",
      everyday: "How many 0.25 liter cups fit in 3 liters? That is 3 ÷ 0.25. Moving both points 2 places gives 300 ÷ 25 = 12 cups, which matches 4 cups in every liter.",
      picture: { kind: "chain", steps: ["7.2 ÷ 0.6", "multiply both numbers by 10", "72 ÷ 6", "12"] },
      caption: "Multiplying both numbers by 10 does not change the answer, and the new division has no decimals.",
      why: [
        "Multiplying both numbers by the same amount keeps their ratio the same, so the quotient does not change.",
        "Check any quotient by multiplying it by the divisor: you must get the first number back.",
      ],
    },
  },

  rules: {
    "p6-add-subtract-decimals": [
      { rule: "Line up the decimal points first. Write zeros so every number has the same number of places.", example: "6.4 + 0.25 = 6.40 + 0.25 = 6.65" },
      { rule: "Add or subtract from the right. Carry or borrow between places just like whole numbers.", example: "12.50 − 8.75 = 3.75" },
      { rule: "Estimate with rounded numbers to check the answer is the right size.", example: "3.45 + 1.90 is about 3.5 + 2 = 5.5" },
      { rule: "Change is the bill minus the cost. Check by adding the change to the cost.", example: "$20 − $13.65 = $6.35, and 13.65 + 6.35 = 20" },
    ],
    "p6-multiply-decimals": [
      { rule: "Multiply the digits as whole numbers, then count the places after the points in both numbers.", example: "0.6 × 0.07: 6 × 7 = 42, 3 places, so 0.042" },
      { rule: "The answer has as many places after the point as both factors together. Use zeros to fill empty places.", example: "0.3 × 0.2 = 0.06" },
      { rule: "Round the numbers and estimate to place the decimal point.", example: "4.2 × 3.1 is about 4 × 3 = 12, so 13.02" },
      { rule: "Times 10, 100 or 1000 moves the point right 1, 2 or 3 places.", example: "5.6 × 100 = 560" },
    ],
    "p6-divide-decimals": [
      { rule: "Long division: divide, multiply, subtract, bring down. Repeat for each digit.", example: "432 ÷ 12: 3, then 6, so 36" },
      { rule: "If the divisor has a decimal point, move the point the same number of places right in both numbers.", example: "7.2 ÷ 0.6 = 72 ÷ 6 = 12" },
      { rule: "When the whole numbers run out, add a point and zeros and keep dividing.", example: "9 ÷ 4 = 9.00 ÷ 4 = 2.25" },
      { rule: "Check a quotient by multiplying it by the divisor.", example: "12 × 0.25 = 3, so 3 ÷ 0.25 = 12" },
    ],
  },

  standards: {
    "p6-add-subtract-decimals": ["6.NS.B.3"],
    "p6-multiply-decimals": ["6.NS.B.3"],
    "p6-divide-decimals": ["6.NS.B.2", "6.NS.B.3"],
  },

  standardDefs: [
    ["6.NS.B.2", "Fluently divide multi-digit numbers using the standard algorithm."],
    ["6.NS.B.3", "Fluently add, subtract, multiply and divide multi-digit decimals using the standard algorithm for each operation."],
  ],

  calculator: { withheld: ["p6-add-subtract-decimals", "p6-multiply-decimals", "p6-divide-decimals"] },
};
