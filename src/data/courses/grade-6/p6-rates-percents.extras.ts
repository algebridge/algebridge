import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Unit Rates and Percentages (IM Grade 6 Unit 3). Every example is a small
   real situation, written the way the generators write their cards. */

export const extras: CourseExtras = {
  examples: {
    "p6-unit-conversion": [
      {
        kind: "Big unit to small unit",
        plan: "The fish tank is measured in gallons and we want quarts. The plan: quarts are smaller than gallons, so there will be more of them. Multiply by the number of quarts in 1 gallon.",
        card: { type: "numeric", prompt: "A fish tank holds 6 gallons of water. Use 1 gallon = 4 quarts. How many quarts is that?", answer: 24 },
        steps: [
          { work: "quarts are smaller than gallons, so the number will be bigger than 6", why: "It takes more small units than big units to fill the same amount, so the answer should go up." },
          { work: "6 × 4 = 24", why: "Each gallon is 4 quarts, so 6 gallons is 6 groups of 4 quarts." },
          { work: "so 6 gallons is 24 quarts", why: "Put the unit back in the answer so the number means something." },
        ],
        answer: "24",
        check: "Go backward: 24 quarts divided into groups of 4 makes 6 gallons, the amount we started with.",
      },
      {
        kind: "Small unit to big unit",
        plan: "The watermelon is weighed in grams and we want kilograms. The plan: kilograms are bigger units, so there will be fewer of them. Divide by 1000.",
        card: { type: "numeric", prompt: "A watermelon weighs 4500 grams. Use 1 kilogram = 1000 grams. How many kilograms is that?", answer: 4.5 },
        steps: [
          { work: "kilograms are bigger than grams, so the number will be smaller than 4500", why: "A big unit holds many small ones, so we need fewer of them and the answer should go down." },
          { work: "4500 ÷ 1000 = 4.5", why: "Every 1000 grams make 1 kilogram, so we split the grams into groups of 1000." },
          { work: "so 4500 grams is 4.5 kilograms", why: "Name the unit in the answer." },
        ],
        answer: "4.5",
        check: "Go backward: 4.5 kilograms times 1000 grams in each is 4500 grams.",
      },
      {
        kind: "Bigger or smaller, and which plan",
        plan: "Before any math, think about the size of the units. The plan: decide if the number should grow or shrink, then pick multiply or divide to match.",
        card: {
          type: "multiple-choice",
          prompt: "A water cooler has 20 quarts of water. Use 1 gallon = 4 quarts. To find how many gallons that is, which plan is best?",
          answer: "Divide 20 by 4. The answer will be smaller than 20.",
          choices: ["Multiply 20 by 4. The answer will be bigger than 20.", "Divide 20 by 4. The answer will be smaller than 20.", "Add 4 to 20. The answer will be bigger than 20.", "Keep 20 as it is and only change the unit name."],
        },
        steps: [
          { work: "gallons are bigger than quarts, so the number of gallons will be smaller than 20", why: "Big units are used up faster, so fewer of them make the same amount." },
          { work: "every 4 quarts make 1 gallon, so divide 20 by 4", why: "Dividing splits the quarts into groups of 4, and each group is 1 gallon." },
          { work: "20 ÷ 4 = 5", why: "The answer 5 is smaller than 20, which matches what we expected." },
        ],
        answer: "Divide 20 by 4. The answer will be smaller than 20.",
        check: "5 gallons times 4 quarts each is 20 quarts, so dividing was the right move.",
      },
      {
        kind: "Two conversions in a row",
        plan: "We go from gallons to quarts, and then from quarts to cups. The plan: do one conversion at a time and write each result with its unit.",
        card: { type: "numeric", prompt: "The class made 3 gallons of punch for the fair. Use 1 gallon = 4 quarts and 1 quart = 4 cups. How many cups is that?", answer: 48 },
        steps: [
          { work: "3 × 4 = 12 quarts", why: "First change gallons to quarts, because that is the first fact we were given." },
          { work: "12 × 4 = 48 cups", why: "Then change those quarts to cups with the second fact." },
          { work: "so 3 gallons is 48 cups", why: "Both changes make the number bigger, since each unit gets smaller." },
        ],
        answer: "48",
        check: "1 gallon is 4 × 4 = 16 cups, and 3 gallons is 3 × 16 = 48 cups.",
      },
      {
        kind: "Comparing in two units",
        plan: "Zoe measured in yards and Leo measured in feet. The plan: change both to feet, then compare the two numbers.",
        card: {
          type: "multiple-choice",
          prompt: "Zoe's jump rope is 5 yards long. Leo's jump rope is 14 feet long. Use 1 yard = 3 feet. Whose jump rope is longer?",
          answer: "Zoe",
          choices: ["Zoe", "Leo", "They are the same."],
        },
        steps: [
          { work: "Zoe has 5 yards, which is 5 × 3 = 15 feet", why: "Both amounts need the same unit before we can compare them fairly." },
          { work: "Leo has 14 feet, so compare 15 and 14", why: "Now both numbers count feet, so the bigger number is the longer rope." },
          { work: "15 is more than 14, so Zoe has more", why: "Leo's number looked bigger at first, 14 against 5, because feet are small units." },
        ],
        answer: "Zoe",
        check: "Put both in yards instead: Zoe has 5 yards and Leo has 14 ÷ 3 = 4 and 2/3 yards. Zoe is still longer.",
      },
      {
        kind: "A conversion table",
        plan: "A table of ratios keeps the same fact in every column. The plan: use the column for 1 yard to see the multiplier, then use it on the column with the missing number.",
        card: { type: "numeric", prompt: "Rosa is making a table to convert ribbon lengths from yards to feet. [[Yards: 1, 4, 8 | Feet: 3, 12, ?]] What number replaces the ? in the table?", answer: 24 },
        steps: [
          { work: "the first column says 1 yard is 3 feet, so the bottom row is the top row times 3", why: "In a ratio table every column is the same ratio, so one column tells us the rule for all of them." },
          { work: "8 × 3 = 24", why: "Apply the rule to the column with the missing number." },
          { work: "so ? is 24", why: "Check the column 4 and 12: 4 × 3 is 12, so the rule fits." },
        ],
        answer: "24",
        check: "The columns 1, 4 and 8 go with 3, 12 and 24. Each bottom number is 3 times its top number.",
      },
      {
        kind: "Choosing the right number",
        plan: "Four numbers are offered. The plan: decide first if the answer should be bigger or smaller, then calculate and match it to a choice.",
        card: {
          type: "multiple-choice",
          prompt: "A bag of apples weighs 5 pounds. Use 1 pound = 16 ounces. How many ounces is that?",
          answer: "80",
          choices: ["80", "0.31", "21", "16"],
        },
        steps: [
          { work: "ounces are smaller than pounds, so the number will be bigger than 5", why: "This rules out 0.31 right away, since it is smaller than 5." },
          { work: "5 × 16 = 80", why: "Each pound is 16 ounces, so 5 pounds is 5 groups of 16." },
          { work: "so 5 pounds is 80 ounces", why: "Only 80 is a bigger number that matches the multiplication." },
        ],
        answer: "80",
        check: "80 ounces split into groups of 16 gives 5 pounds, the weight we started with.",
      },
    ],

    "p6-unit-rates": [
      {
        kind: "Price of one item",
        plan: "8 granola bars cost $6 together. The plan: share the total cost equally among the 8 bars to find the price of 1 bar.",
        card: { type: "numeric", prompt: "Nia buys 8 granola bars for $6. What is the price of 1 granola bar, in dollars?", answer: 0.75 },
        steps: [
          { work: "the total is $6 for 8 bars, so share it evenly", why: "The price of 1 is what each bar gets when the total is split into equal shares." },
          { work: "6 ÷ 8 = 0.75", why: "Divide the dollars by the number of bars." },
          { work: "so 1 granola bar costs $0.75", why: "The answer has units of dollars per bar." },
        ],
        answer: "0.75",
        check: "8 bars at $0.75 each cost 8 × 0.75 = 6 dollars, the total we started with.",
      },
      {
        kind: "A unit rate such as miles per hour",
        plan: "We want miles for 1 hour. The plan: divide the miles by the number of hours.",
        card: { type: "numeric", prompt: "Leo rides a bike 36 miles in 3 hours. How many miles per hour is that?", answer: 12 },
        steps: [
          { work: "\"per hour\" means for 1 hour, so share the miles equally among the hours", why: "A unit rate tells how much happens in 1 unit of time." },
          { work: "36 ÷ 3 = 12", why: "Miles go on top because the question asks for miles per hour." },
          { work: "so it is 12 miles per hour", why: "Say the rate with both units so its meaning is clear." },
        ],
        answer: "12",
        check: "3 hours at 12 miles each hour is 3 × 12 = 36 miles.",
      },
      {
        kind: "The other unit rate, whole number",
        plan: "This time the question asks for minutes for 1 mile. The plan: put the minutes on top and divide by the miles.",
        card: { type: "numeric", prompt: "Kai jogs 3 miles in 36 minutes. How many minutes per mile is that?", answer: 12 },
        steps: [
          { work: "\"per mile\" means for 1 mile, so share the minutes equally among the miles", why: "The unit after \"per\" is the one we divide by." },
          { work: "36 ÷ 3 = 12", why: "Minutes go on top this time, because the question asks for minutes per mile." },
          { work: "so it is 12 minutes per mile", why: "This is the other unit rate of the same ratio, the flip of miles per minute." },
        ],
        answer: "12",
        check: "3 miles at 12 minutes each is 3 × 12 = 36 minutes.",
      },
      {
        kind: "The other unit rate, less than 1",
        plan: "The printer is fast, so each page takes less than 1 minute. The plan: divide the minutes by the pages and expect a decimal.",
        card: { type: "numeric", prompt: "Ava's printer prints 20 pages in 4 minutes. How many minutes per page is that?", answer: 0.2 },
        steps: [
          { work: "\"per page\" means for 1 page, so divide the minutes by the pages", why: "The question asks for minutes for 1 page, so minutes are on top." },
          { work: "4 ÷ 20 = 0.2", why: "Fewer minutes than pages, so the answer is less than 1." },
          { work: "so it is 0.2 minutes per page", why: "It is the flip of 5 pages per minute: 1 page takes one fifth of a minute." },
        ],
        answer: "0.2",
        check: "20 pages at 0.2 minutes each is 20 × 0.2 = 4 minutes.",
      },
      {
        kind: "Which store has the better deal",
        plan: "The two stores sell different amounts. The plan: find the price of 1 pound at each store and compare those, not the totals.",
        card: {
          type: "multiple-choice",
          prompt: "At Store A, 5 pounds of grapes cost $10. At Store B, 3 pounds of grapes cost $7.50. Which store has the better deal, the lower price for 1 pound of grapes?",
          answer: "Store A",
          choices: ["Store A", "Store B", "They are the same deal."],
        },
        steps: [
          { work: "Store A: 10 ÷ 5 = 2 dollars for 1 pound", why: "Dividing each total by its amount puts both stores on the same footing." },
          { work: "Store B: 7.5 ÷ 3 = 2.5 dollars for 1 pound", why: "Same method at the other store." },
          { work: "2 is less than 2.5, so Store A is the better deal", why: "Store B has the lower total, yet it charges more for each pound." },
        ],
        answer: "Store A",
        check: "Buy 15 pounds at each store: Store A charges 15 × 2 = 30 dollars and Store B charges 15 × 2.5 = 37.5 dollars.",
      },
      {
        kind: "Using a unit price for a new amount",
        plan: "We know the cost of 4 markers and want the cost of 10. The plan: find the price of 1 marker first, then multiply by 10.",
        card: { type: "numeric", prompt: "At the store, 4 markers cost $6. At that price, how many dollars do 10 markers cost?", answer: 15 },
        steps: [
          { work: "6 ÷ 4 = 1.5 dollars for 1 marker", why: "The unit price is the key that unlocks every other amount." },
          { work: "1.5 × 10 = 15", why: "10 markers cost 10 times the price of 1 marker." },
          { work: "so 10 markers cost $15", why: "Name the answer in dollars." },
        ],
        answer: "15",
        check: "10 markers is 2 and a half times 4 markers, and 2.5 × 6 = 15 dollars.",
      },
      {
        kind: "Using a speed for a new time",
        plan: "We know how many pages print in 4 minutes. The plan: find the pages in 1 minute, then multiply by 6.",
        card: { type: "numeric", prompt: "Zoe's printer prints 60 pages in 4 minutes. At that rate, how many pages in 6 minutes?", answer: 90 },
        steps: [
          { work: "60 ÷ 4 = 15 pages for 1 minute", why: "The rate for 1 minute is what stays the same at any time." },
          { work: "15 × 6 = 90", why: "6 minutes holds 6 times as many pages as 1 minute." },
          { work: "so 90 pages in 6 minutes", why: "A longer time means more pages, so the answer should be bigger than 60." },
        ],
        answer: "90",
        check: "6 minutes is 1 and a half times 4 minutes, and 1.5 × 60 = 90 pages.",
      },
      {
        kind: "A rate table, finding the unit rate",
        plan: "The first column is for 1 hour, so its missing number is the unit rate. The plan: use a known column and divide the miles by the hours.",
        card: { type: "numeric", prompt: "Nia tracks a bike ride. [[Hours: 1, 3, 5 | Miles: ?, 30, 50]] What number replaces the ? in the table?", answer: 10 },
        steps: [
          { work: "the 1 hour column is the unit rate, so use a known column: 30 miles in 3 hours", why: "Every column in a rate table shows the same rate, so any known column will do." },
          { work: "30 ÷ 3 = 10", why: "Divide the miles by the hours to get miles for 1 hour." },
          { work: "so ? is 10", why: "Check against the last column: 5 hours gives 5 × 10 = 50 miles." },
        ],
        answer: "10",
        check: "All three columns fit 10 miles per hour: 10, 30 and 50 go with 1, 3 and 5 hours.",
      },
      {
        kind: "A price table, finding a cost",
        plan: "The first column gives the cost of 1 ticket. The plan: multiply that cost by the number of tickets in the column with the missing cost.",
        card: { type: "numeric", prompt: "Kai is comparing prices at the store. [[Tickets: 1, 3, 6 | Cost in dollars: 4, 12, ?]] What number replaces the ? in the table?", answer: 24 },
        steps: [
          { work: "the 1 column says each ticket costs 4 dollars, so multiply by 6", why: "The price for 1 is the rate, and the rate is the same in every column." },
          { work: "6 × 4 = 24", why: "6 tickets cost 6 times as much as 1 ticket." },
          { work: "so ? is 24", why: "The 3 ticket column agrees: 3 × 4 is 12." },
        ],
        answer: "24",
        check: "The costs 4, 12 and 24 are 4 times the tickets 1, 3 and 6.",
      },
      {
        kind: "Which statement is true",
        plan: "We need a unit rate for pages and days. The plan: divide the pages by the days, and keep the units in the right order.",
        card: {
          type: "multiple-choice",
          prompt: "Maya reads 90 pages in 6 days. Which statement is true?",
          answer: "The unit rate is 15 pages per day.",
          choices: ["The unit rate is 15 pages per day.", "The unit rate is 15 days per page.", "The unit rate is 90 pages per day.", "The unit rate is 96 pages per day."],
        },
        steps: [
          { work: "for 1 day, share the pages equally among the days", why: "\"Per day\" means for 1 day, so we divide by the number of days." },
          { work: "90 ÷ 6 = 15", why: "This is how many pages Maya reads in 1 day." },
          { work: "so the unit rate is 15 pages per day", why: "Pages are what is counted, so pages come first, and \"per day\" comes after." },
        ],
        answer: "The unit rate is 15 pages per day.",
        check: "6 days at 15 pages a day is 6 × 15 = 90 pages, the total in the problem.",
      },
      {
        kind: "Who is faster",
        plan: "Ava and Leo type for different lengths of time. The plan: find the words each one types in 1 minute, then compare.",
        card: {
          type: "multiple-choice",
          prompt: "Ava types 120 words in 4 minutes. Leo types 150 words in 6 minutes. Who types faster?",
          answer: "Ava",
          choices: ["Ava", "Leo", "They go at the same rate."],
        },
        steps: [
          { work: "Ava: 120 ÷ 4 = 30 words per minute", why: "Dividing by the time puts both typists on the same scale, words for 1 minute." },
          { work: "Leo: 150 ÷ 6 = 25 words per minute", why: "Leo typed more words in total, which could fool us, so we use the rate instead." },
          { work: "30 is more than 25, so Ava is faster", why: "The bigger rate means more words in the same time." },
        ],
        answer: "Ava",
        check: "In 12 minutes Ava would type 360 words and Leo would type 300 words, so Ava does more.",
      },
    ],

    "p6-percentages": [
      {
        kind: "A benchmark percent of a number",
        plan: "25% is 1 out of every 4. The plan: divide the number of marbles by 4 to find the blue ones.",
        card: { type: "numeric", prompt: "A bag has 80 marbles. 25% of the marbles are blue. How many marbles are blue?", answer: 20 },
        steps: [
          { work: "25% is 1 out of every 4, so divide 80 by 4", why: "25 out of 100 is the same as 1 out of 4, because 25 × 4 = 100." },
          { work: "80 ÷ 4 = 20", why: "Splitting the marbles into 4 equal groups, one group is blue." },
          { work: "so the answer is 20", why: "20 is a quarter of 80, which fits what 25% means." },
        ],
        answer: "20",
        check: "4 groups of 20 marbles make 80, so 20 is exactly 1 out of every 4.",
      },
      {
        kind: "Any percent of a number",
        plan: "35% is not a benchmark. The plan: find 1% by dividing by 100, then take 35 of those.",
        card: { type: "numeric", prompt: "A jacket costs $60. A sale takes 35% off the price. How many dollars does the sale take off?", answer: 21 },
        steps: [
          { work: "1% of 60 is 60 ÷ 100 = 0.6", why: "Percent means out of 100, so 1% is one hundredth of the whole." },
          { work: "35% is 35 of those: 35 × 0.6 = 21", why: "35% is 35 hundredths, so multiply the 1% amount by 35." },
          { work: "so the answer is 21", why: "The sale takes off $21 of the $60." },
        ],
        answer: "21",
        check: "10% of 60 is 6, so 30% is 18 and 5% is 3. Together 18 + 3 = 21.",
      },
      {
        kind: "Finding the whole",
        plan: "Nia read 45 pages, which is 30% of the book. The plan: find 1% of the book from the part, then find 100%.",
        card: { type: "numeric", prompt: "Nia read 45 pages of a book. That is 30% of the book. How many pages are in the book?", answer: 150 },
        steps: [
          { work: "45 is 30% of the whole, so 1% is 45 ÷ 30 = 1.5", why: "30 hundredths of the book is 45 pages, so 1 hundredth is 45 shared into 30 parts." },
          { work: "100% is 100 × 1.5 = 150", why: "The whole book is 100 hundredths." },
          { work: "so the answer is 150", why: "The whole must be bigger than the part, and 150 is bigger than 45." },
        ],
        answer: "150",
        check: "30% of 150 is 30 × 1.5 = 45, the number of pages Nia read.",
      },
      {
        kind: "What percent",
        plan: "10 of the 25 students play an instrument. The plan: write the part over the whole, then see how many that is out of 100.",
        card: { type: "numeric", prompt: "A class has 25 students. 10 of them play an instrument. What percent of the class plays an instrument?", answer: 40 },
        steps: [
          { work: "the part is 10 out of 25, so divide: 10 ÷ 25 = 0.4", why: "Part over whole tells what share of the class plays an instrument." },
          { work: "percent means out of 100: 0.4 × 100 = 40", why: "Multiplying by 100 turns the share into a number out of 100." },
          { work: "so 10 out of 25 is 40%", why: "40 out of every 100 students would play an instrument at this rate." },
        ],
        answer: "40",
        check: "25 × 4 = 100 and 10 × 4 = 40, so 10 out of 25 matches 40 out of 100.",
      },
      {
        kind: "Choosing a quick plan",
        plan: "The garden has 120 plants and 25% are tomatoes. The plan: turn 25% into 1 out of every how many, then divide.",
        card: {
          type: "multiple-choice",
          prompt: "A garden has 120 plants. 25% of the plants are tomatoes. Which is a quick way to find the number of tomato plants?",
          answer: "Divide 120 by 4",
          choices: ["Divide 120 by 2", "Divide 120 by 4", "Divide 120 by 5", "Divide 120 by 10"],
        },
        steps: [
          { work: "25% is 1 out of every 4, because 25 × 4 = 100", why: "Out of 100 means we can group the whole in fours, and 1 of 4 is 25 out of 100." },
          { work: "so take 1 out of every 4: divide 120 by 4", why: "Dividing by 4 finds one of the four equal groups." },
          { work: "120 ÷ 4 = 30", why: "The other choices find 50%, 20% and 10%, which are different percents." },
        ],
        answer: "Divide 120 by 4",
        check: "30 tomato plants is a quarter of 120, and 4 × 30 = 120.",
      },
      {
        kind: "A percent table, finding an amount",
        plan: "The table shows percents and stickers. The plan: 100% is all 60 stickers, so find 1% and build up to 30%.",
        card: { type: "numeric", prompt: "Eli has 60 stickers and is finding percents of them. [[Percent: 100, 10, 30 | Stickers: 60, 6, ?]] What number replaces the ? in the table?", answer: 18 },
        steps: [
          { work: "100% is 60, so 1% is 60 ÷ 100 = 0.6", why: "The first column shows the whole, and 1% is one hundredth of it." },
          { work: "30% is 30 × 0.6 = 18", why: "30% is 30 hundredths of the stickers." },
          { work: "so ? is 18", why: "The 10% column agrees: 10 × 0.6 = 6, and 30% is three times 10%." },
        ],
        answer: "18",
        check: "10% is 6, so 30% is 3 × 6 = 18.",
      },
      {
        kind: "A percent table, finding a percent",
        plan: "This time the percent is missing. The plan: see what part of the 80 cards the 24 is, and write it out of 100.",
        card: { type: "numeric", prompt: "Ava has 80 cards and is finding percents of them. [[Percent: 100, 50, ? | Cards: 80, 40, 24]] What number replaces the ? in the table?", answer: 30 },
        steps: [
          { work: "24 out of 80: 24 ÷ 80 = 0.3", why: "The first column says 80 cards is the whole, so we compare 24 to 80." },
          { work: "0.3 × 100 = 30", why: "Percent means out of 100." },
          { work: "so ? is 30", why: "30% is between 0% and 50%, and 24 is between 0 and 40, so it fits the table." },
        ],
        answer: "30",
        check: "30% of 80 is 30 × 0.8 = 24, the number in the table.",
      },
      {
        kind: "Comparing two sales",
        plan: "Store B has a smaller percent, and it is taken off a bigger price. The plan: find the dollars off at each store and compare.",
        card: {
          type: "multiple-choice",
          prompt: "Two stores have sales. Store A takes 20% off a $50 backpack. Store B takes 15% off a $80 jacket. Which store takes more dollars off?",
          answer: "Store B",
          choices: ["Store A", "Store B", "They take off the same amount."],
        },
        steps: [
          { work: "Store A: 20% of 50 = 10 dollars off", why: "20% is 1 out of every 5, so divide 50 by 5." },
          { work: "Store B: 15% of 80 = 12 dollars off", why: "10% of 80 is 8 and 5% is 4, so 15% is 8 + 4." },
          { work: "12 is more than 10, so Store B takes more off", why: "A bigger percent of a smaller price can be fewer dollars." },
        ],
        answer: "Store B",
        check: "Store A takes $10 off a $50 backpack and Store B takes $12 off a $80 jacket, so the dollars favor Store B.",
      },
      {
        kind: "Choosing the right percent",
        plan: "The jar has 40 beads and 10 are red. The plan: divide the part by the whole, then write the result out of 100.",
        card: {
          type: "multiple-choice",
          prompt: "A jar has 40 beads. 10 of the beads are red. What percent of the beads are red?",
          answer: "25%",
          choices: ["25%", "10%", "75%", "4%"],
        },
        steps: [
          { work: "the part is 10 out of 40, so divide: 10 ÷ 40 = 0.25", why: "Part over whole gives the share of beads that are red." },
          { work: "percent means out of 100: 0.25 × 100 = 25", why: "Multiplying by 100 writes the share out of 100." },
          { work: "so 10 out of 40 is 25%", why: "10% would be only 4 beads, and 75% would be 30 beads, so those do not fit." },
        ],
        answer: "25%",
        check: "10 is 1 out of every 4 beads, and 1 out of 4 is the benchmark 25%.",
      },
    ],
  },

  ideas: {
    "p6-unit-conversion": {
      idea: "A conversion fact such as 1 yard = 3 feet is a ratio. It tells how many small units fit in one big unit. To change units, think about the sizes first. Small units take more of them, so the number goes up and we multiply. Big units take fewer of them, so the number goes down and we divide.",
      everyday: "A crafter measures a ribbon at 4 yards and the pattern asks for feet. Each yard is 3 feet, so 4 yards is 12 feet. The ribbon did not change, only the unit we counted it in.",
      picture: {
        kind: "table",
        headers: ["Yards", "Feet"],
        rows: [
          ["1", "3"],
          ["2", "6"],
          ["4", "12"],
          ["10", "30"],
        ],
        note: "Every row is the same ratio: the feet are always 3 times the yards.",
      },
      caption: "Each row says the same thing in two units. Going across from yards to feet multiplies by 3, and going back divides by 3.",
      why: [
        "A conversion fact does not change the amount. It changes only the size of the unit we count with.",
        "Smaller units need a bigger number to describe the same amount, so thinking about size first tells us if the answer should grow or shrink.",
      ],
    },
    "p6-unit-rates": {
      idea: "A unit rate tells how much for 1 of something: dollars for 1 pound, miles for 1 hour, pages for 1 minute. Divide the amount by the number of units to find it. A ratio has two unit rates. Miles per hour and hours per mile are the same ratio, each one divided the other way around.",
      everyday: "12 miles in 1 hour is a speed of 12 miles per hour. A biker who rides 36 miles in 3 hours goes at that same speed, and in 5 hours would ride 60 miles.",
      picture: {
        kind: "table",
        headers: ["Hours", "Miles"],
        rows: [
          ["1", "12"],
          ["3", "36"],
          ["5", "60"],
        ],
        note: "Miles ÷ hours is 12 in every row, so the unit rate is 12 miles per hour.",
      },
      caption: "Every row has the same rate. The row for 1 hour shows the unit rate directly, and the other rows are multiples of it.",
      why: [
        "Dividing the amount by the units shares it equally, so each unit gets the same amount. That amount is the unit rate.",
        "With a unit rate we can compare different deals fairly, because every deal is measured for the same 1 unit.",
      ],
    },
    "p6-percentages": {
      idea: "Percent means out of 100. 50% is 50 out of 100, which is 1 out of every 2. 25% is 1 out of every 4, and 10% is 1 out of every 10. To find a percent of a number, use a benchmark or find 1% by dividing by 100 and build up. To find a percent from two numbers, divide the part by the whole.",
      everyday: "A sale takes 25% off an $80 jacket. 25% is 1 out of every 4, so the sale takes off 80 ÷ 4 = 20 dollars and the jacket costs $60.",
      picture: {
        kind: "tape",
        bars: [
          {
            label: "All 80 stickers (100%)",
            parts: [
              { label: "25%: 20", value: 20 },
              { label: "25%: 20", value: 20 },
              { label: "25%: 20", value: 20 },
              { label: "25%: 20", value: 20 },
            ],
          },
          {
            label: "Half of them (50%)",
            parts: [
              { label: "25%: 20", value: 20 },
              { label: "25%: 20", value: 20 },
            ],
          },
        ],
      },
      caption: "The bar is cut into 4 equal parts of 25% each, and each part is 20 stickers. Two parts make 50%, which is 40 stickers.",
      why: [
        "Out of 100 can be grouped any way that makes 100, so 25% is the same as 1 out of every 4.",
        "A part, a whole and a percent are linked: part ÷ whole is the percent as a decimal, and 100 times that is the percent.",
      ],
    },
  },

  rules: {
    "p6-unit-conversion": [
      { rule: "Changing to a smaller unit takes more of them, so multiply. Changing to a bigger unit takes fewer, so divide.", example: "4 yards to feet: 4 × 3 = 12 feet" },
      { rule: "Write the fact first, like 1 yard = 3 feet, then check the answer grew or shrank the way it should.", example: "12 feet is more than 4 yards, as expected" },
      { rule: "To compare two amounts in different units, change them to the same unit first.", example: "3 yards vs 8 feet: 9 feet vs 8 feet" },
    ],
    "p6-unit-rates": [
      { rule: "A unit rate is the amount for 1. Divide the amount by the number of units.", example: "36 miles in 3 hours: 36 ÷ 3 = 12 miles per hour" },
      { rule: "Divide the other way for the other unit rate of the same ratio.", example: "6 miles in 3 hours: 2 miles per hour or 0.5 hours per mile" },
      { rule: "The better deal is the lower price for 1 item. Compare unit prices, not totals.", example: "$6 for 4 is $1.50 each, $10 for 8 is $1.25 each" },
      { rule: "To find a new amount, multiply the amount for 1 by the number you want.", example: "$1.50 each: 10 cost 10 × 1.50 = $15" },
    ],
    "p6-percentages": [
      { rule: "Percent means out of 100. Learn 50% is 1 of 2, 25% is 1 of 4, 10% is 1 of 10.", example: "25% of 80: 80 ÷ 4 = 20" },
      { rule: "For other percents, find 10% or 1% first and build up.", example: "30% of 80: 10% is 8, so 30% is 24" },
      { rule: "To find the whole, divide the part by its percent to get 1%, then multiply by 100.", example: "18 is 30%: 18 ÷ 30 = 0.6, then 0.6 × 100 = 60" },
      { rule: "To find what percent, divide the part by the whole, then multiply by 100.", example: "12 of 20: 12 ÷ 20 = 0.6, which is 60%" },
    ],
  },

  standards: {
    "p6-unit-conversion": ["6.RP.A.3.d"],
    "p6-unit-rates": ["6.RP.A.2", "6.RP.A.3.b"],
    "p6-percentages": ["6.RP.A.3.c"],
  },

  standardDefs: [
    ["6.RP.A.2", "Understand the unit rate a/b that goes with a ratio a:b, and use rate language like per hour or per pound."],
    ["6.RP.A.3.c", "Find a percent of a quantity as a rate per 100, and solve problems that give the part and the percent to find the whole."],
  ],

  calculator: { offered: ["p6-unit-rates"], withheld: ["p6-unit-conversion", "p6-percentages"] },
};

export const VIDEOS: CourseVideos = {};
