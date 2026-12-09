import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Data Sets and Distributions (IM Grade 6 Unit 8). Every data set in these
   examples is made up for practice. */

export const extras: CourseExtras = {
  examples: {
    "p6-statistical-questions": [
      {
        kind: "Spotting a statistical question",
        plan: "A statistical question expects different answers from different people or things. The plan: check each question for one answer or many.",
        card: {
          type: "multiple-choice",
          prompt: "A statistical question is one where the answers are expected to vary. Which of these is a statistical question?",
          answer: "How many minutes of homework do the kids in 6th grade do on a school night?",
          choices: ["How many minutes of homework do the kids in 6th grade do on a school night?", "How old is Ms. Lopez?", "How many inches are in one foot?", "What is the temperature outside right now?"],
        },
        steps: [
          { work: "Ms. Lopez's age: one person, one age", why: "A question about one person has a single answer, so nothing varies." },
          { work: "inches in a foot: a fixed fact. Temperature right now: one reading", why: "Fixed facts and single readings have just one answer too." },
          { work: "homework time for all the kids in 6th grade: every kid is different", why: "A question about a group gets many different answers, so the answers are expected to vary." },
        ],
        answer: "How many minutes of homework do the kids in 6th grade do on a school night?",
        check: "Imagine asking 3 kids: you might hear 30, 45 and 60 minutes. Different answers, so the question expects variety.",
      },
      {
        kind: "Spotting a question that is not statistical",
        plan: "We want the one question with a single answer. The plan: find the three that ask about groups, and the odd one out is the answer.",
        card: {
          type: "multiple-choice",
          prompt: "A statistical question is one where the answers are expected to vary. Which of these is NOT a statistical question?",
          answer: "How tall is the school flagpole?",
          choices: ["How tall is the school flagpole?", "How tall are the players on the school basketball team?", "How long are the songs on this playlist?", "How many cars do the families on Oak Street have?"],
        },
        steps: [
          { work: "players' heights, songs' lengths, cars per family", why: "Each of these asks about a group, and each player, song or family has its own answer." },
          { work: "the flagpole: one pole, one height", why: "A question about a single thing has one answer, so nothing varies." },
          { work: "so the flagpole question is not statistical", why: "The question we are looking for is the one with a single answer." },
        ],
        answer: "How tall is the school flagpole?",
        check: "Measure the flagpole twice and you get the same height both times. The other three questions give different numbers for different players, songs and families.",
      },
      {
        kind: "Counting everyone in a dot plot",
        plan: "Each dot is one student. The plan: add up all the dots to count the students.",
        card: {
          type: "numeric",
          prompt: "A made-up class survey on pets. [[Pets: 0, 1, 2, 3, 4, 5 | Dots: 5, 9, 7, 3, 1, 4]] Each dot is one student. How many students were surveyed?",
          answer: 29,
        },
        steps: [
          { work: "each dot is one student", why: "So the number of students is the number of dots, all added together." },
          { work: "5 + 9 + 7 + 3 + 1 + 4 = 29", why: "Add the dots above every number on the top row." },
          { work: "29 students were surveyed", why: "The top row (0 to 5 pets) is not the count. The dots are." },
        ],
        answer: "29",
        check: "Add in a different order: 4 + 1 + 3 + 7 + 9 + 5 = 29.",
      },
      {
        kind: "Reading one number in a dot plot",
        plan: "We want the dots above one number. The plan: find 4 on the top row and read the dots for it.",
        card: {
          type: "numeric",
          prompt: "A made-up soccer season. [[Goals: 0, 1, 2, 3, 4, 5 | Dots: 2, 6, 4, 3, 5, 1]] Each dot is one game. In how many games did the team score exactly 4 goals?",
          answer: 5,
        },
        steps: [
          { work: "find 4 on the top row", why: "The top row lists the numbers of goals." },
          { work: "the dots above 4 are 5", why: "The dots tell how many games had that many goals." },
          { work: "so 5 games", why: "The answer is a number of games, not the number of goals." },
        ],
        answer: "5",
        check: "All the dots together are 2 + 6 + 4 + 3 + 5 + 1 = 21 games, and 5 of them had 4 goals.",
      },
      {
        kind: "Reading \"or more\" in a frequency table",
        plan: "\"4 or more\" means 4 and every bigger number. The plan: add the frequencies for 4, 5 and 6.",
        card: {
          type: "numeric",
          prompt: "A made-up reading challenge. [[Books read: 1, 2, 3, 4, 5, 6 | Frequency: 5, 8, 6, 3, 2, 1]] Frequency is the number of students. How many students read 4 or more books?",
          answer: 6,
        },
        steps: [
          { work: "\"4 or more\" means 4, 5, 6", why: "The number 4 is included, and so is everything above it." },
          { work: "3 + 2 + 1 = 6", why: "Add the frequencies of those numbers." },
          { work: "so 6 students", why: "Each frequency counts students." },
        ],
        answer: "6",
        check: "The other students read fewer than 4 books: 5 + 8 + 6 = 19. And 19 + 6 = 25, the number of students in all.",
      },
      {
        kind: "Finding the most common value",
        plan: "The most common number has the most dots. The plan: find the tallest stack and read the number under it.",
        card: {
          type: "numeric",
          prompt: "A made-up pie shop. [[Pies sold: 0, 1, 2, 3, 4, 5 | Dots: 1, 3, 7, 4, 2, 1]] Each dot is one day. What is the most common number of pies sold in a day?",
          answer: 2,
        },
        steps: [
          { work: "the most common number has the most dots", why: "More dots means that number happened on more days." },
          { work: "the tallest stack has 7 dots, above 2", why: "7 is the biggest count in the dots row." },
          { work: "so the most common number of pies is 2", why: "The question asks for the number of pies, not for the 7." },
        ],
        answer: "2",
        check: "On 7 days the shop sold 2 pies. No other number of pies happened on that many days.",
      },
      {
        kind: "Adding up everything in a dot plot",
        plan: "Each number is used as many times as it has dots. The plan: multiply each number by its dots, then add.",
        card: {
          type: "numeric",
          prompt: "A made-up check of pencil cases. [[Pencils: 1, 2, 3, 4, 5, 6 | Dots: 2, 3, 4, 5, 3, 1]] Each dot is one pencil case. How many pencils are there in all?",
          answer: 61,
        },
        steps: [
          { work: "1 × 2, 2 × 3, 3 × 4, 4 × 5, 5 × 3, 6 × 1", why: "A number with 3 dots stands for 3 pencil cases, each with that many pencils." },
          { work: "2 + 6 + 12 + 20 + 15 + 6 = 61", why: "Add the pencils from each group of pencil cases." },
          { work: "so 61 pencils in all", why: "This counts pencils. Adding the dots alone would count the cases." },
        ],
        answer: "61",
        check: "The dots add to 18 pencil cases. With between 1 and 6 pencils in each, 61 pencils (about 3.4 per case) is reasonable.",
      },
      {
        kind: "Reading one bin of a histogram",
        plan: "A bin is a group of values, and its count is the number in the second row. The plan: find the bin that matches the question.",
        card: {
          type: "numeric",
          prompt: "A made-up plant study shown as a histogram. Each bin is a group of heights. [[Centimeters: 0 to 4, 5 to 9, 10 to 14, 15 to 19 | Plants: 3, 8, 12, 5]] How many plants are 5 to 9 centimeters tall?",
          answer: 8,
        },
        steps: [
          { work: "find the bin 5 to 9", why: "The question names the group of heights, so find the same bin." },
          { work: "its count is 8", why: "The second row tells how many plants fall in that bin." },
          { work: "so 8 plants", why: "The answer is a number of plants, not a height." },
        ],
        answer: "8",
        check: "The counts add to 3 + 8 + 12 + 5 = 28 plants, and 8 of them are in this bin.",
      },
      {
        kind: "Reading \"fewer than\" in a histogram",
        plan: "\"Fewer than 30\" means every bin that ends before 30. The plan: add the counts of those bins.",
        card: {
          type: "numeric",
          prompt: "A made-up homework survey shown as a histogram. Each bin is a group of times. [[Minutes: 0 to 9, 10 to 19, 20 to 29, 30 to 39 | Students: 4, 8, 6, 2]] How many students did fewer than 30 minutes of homework?",
          answer: 18,
        },
        steps: [
          { work: "the bins below 30: 0 to 9, 10 to 19, 20 to 29", why: "Every time in these bins is less than 30. The bin 30 to 39 starts at 30, so it is out." },
          { work: "4 + 8 + 6 = 18", why: "Add the counts of the bins that count." },
          { work: "so 18 students", why: "The count of the last bin, 2, is left out." },
        ],
        answer: "18",
        check: "Add the left-out bin: 18 + 2 = 20, which is the number of students in all.",
      },
      {
        kind: "Reading \"or older\" in a histogram",
        plan: "\"20 years old or older\" means the bin that starts at 20 and every bin above it. The plan: add those counts.",
        card: {
          type: "numeric",
          prompt: "A made-up day at a pool shown as a histogram. Each bin is a group of ages. [[Years old: 0 to 9, 10 to 19, 20 to 29, 30 to 39, 40 to 49 | People: 6, 9, 4, 7, 3]] How many people at the pool are 20 years old or older?",
          answer: 14,
        },
        steps: [
          { work: "the bins from 20 up: 20 to 29, 30 to 39, 40 to 49", why: "These bins hold ages of 20 or more." },
          { work: "4 + 7 + 3 = 14", why: "Add the counts of these bins to get the number of people." },
          { work: "so 14 people", why: "The two younger bins, 6 and 9, are left out." },
        ],
        answer: "14",
        check: "The younger people are 6 + 9 = 15, and 15 + 14 = 29 people at the pool in all.",
      },
      {
        kind: "Counting everyone in a histogram",
        plan: "Every value is in exactly one bin. The plan: add the counts of all the bins.",
        card: {
          type: "numeric",
          prompt: "A made-up school trip survey shown as a histogram. Each bin is a group of miles. [[Miles: 0 to 1, 2 to 3, 4 to 5, 6 to 7 | Students: 8, 3, 10, 2]] How many students were surveyed?",
          answer: 23,
        },
        steps: [
          { work: "every student is in one bin", why: "So the counts of all the bins, added together, give everyone." },
          { work: "8 + 3 + 10 + 2 = 23", why: "Add the counts in the second row, one for each bin." },
          { work: "so 23 students", why: "The number of bins, 4, is not the number of students." },
        ],
        answer: "23",
        check: "Add in a different order: 2 + 10 + 3 + 8 = 23.",
      },
      {
        kind: "Finding the tallest bin",
        plan: "The bin with the most values has the biggest count. The plan: compare the counts and read the bin above the biggest.",
        card: {
          type: "multiple-choice",
          prompt: "A made-up homework survey shown as a histogram. Each bin is a group of times. [[Minutes: 0 to 9, 10 to 19, 20 to 29, 30 to 39 | Students: 4, 8, 6, 2]] Which bin has the most students?",
          answer: "10 to 19 minutes",
          choices: ["0 to 9 minutes", "10 to 19 minutes", "20 to 29 minutes", "30 to 39 minutes"],
        },
        steps: [
          { work: "the counts are 4, 8, 6, 2", why: "Each count is the height of a bar." },
          { work: "the biggest count is 8", why: "The most students means the biggest count." },
          { work: "the bin with 8 is 10 to 19", why: "Match the count back to its bin. The answer is the bin, so it is 10 to 19 minutes." },
        ],
        answer: "10 to 19 minutes",
        check: "The other bins have 4, 6 and 2 students, and all are fewer than 8.",
      },
    ],

    "p6-mean-mad": [
      {
        kind: "Finding a mean from a table",
        plan: "The mean is the fair share. The plan: add the points, then share the total equally among the 4 games.",
        card: {
          type: "numeric",
          prompt: "A made-up basketball season. [[Game: 1, 2, 3, 4 | Points: 12, 18, 9, 21]] What is the mean number of points per game?",
          answer: 15,
        },
        steps: [
          { work: "12 + 18 + 9 + 21 = 60", why: "Put all the points together first." },
          { work: "60 ÷ 4 = 15", why: "Share the total equally among the 4 games. That fair share is the mean." },
          { work: "the mean is 15 points", why: "It is a typical amount per game, with the same units as the data." },
        ],
        answer: "15",
        check: "4 games with 15 points each is 4 × 15 = 60, the same total as before.",
      },
      {
        kind: "Sharing equally",
        plan: "Moving marbles until every bag matches is the same as finding the mean. The plan: pour everything together, then share among the 5 bags.",
        card: {
          type: "numeric",
          prompt: "Made-up marbles in bags. [[Bag: 1, 2, 3, 4, 5 | Marbles: 4, 9, 5, 12, 5]] All the marbles are poured out and put back so every bag has the same number. How many marbles are in each bag?",
          answer: 7,
        },
        steps: [
          { work: "4 + 9 + 5 + 12 + 5 = 35", why: "Pouring them out puts all the marbles in one pile." },
          { work: "35 ÷ 5 = 7", why: "Putting them back evenly into 5 bags is sharing 35 equally." },
          { work: "so 7 marbles in each bag", why: "Every bag now has the same number, the mean." },
        ],
        answer: "7",
        check: "5 bags with 7 marbles each is 5 × 7 = 35 marbles, so none were lost.",
      },
      {
        kind: "Finding the missing value for a target mean",
        plan: "A mean of 8 over 5 weeks needs a total of 5 × 8. The plan: find that total, then take away what Omar has already saved.",
        card: {
          type: "numeric",
          prompt: "Omar saves money for a bike. [[Week: 1, 2, 3, 4 | Dollars saved: 5, 9, 7, 6]] How many dollars must he save the next week to have a mean of 8 dollars a week over all 5 weeks?",
          answer: 13,
        },
        steps: [
          { work: "8 × 5 = 40", why: "The mean is the total shared equally, so the total is mean times how many." },
          { work: "5 + 9 + 7 + 6 = 27", why: "This is what he has saved in 4 weeks." },
          { work: "40 − 27 = 13", why: "The rest of the total has to come from week 5, so he must save 13 dollars." },
        ],
        answer: "13",
        check: "Add the new week: 27 + 13 = 40, and 40 ÷ 5 = 8.",
      },
      {
        kind: "Finding a total from a mean",
        plan: "The mean is the total shared equally. The plan: undo the sharing by multiplying the mean by the number of days.",
        card: {
          type: "numeric",
          prompt: "A made-up bake sale. In 6 days, the bake sale sold a mean of 14 cookies a day. How many cookies did it sell in all?",
          answer: 84,
        },
        steps: [
          { work: "the mean is the total shared equally", why: "So the total is what you get by putting the equal shares back together." },
          { work: "14 × 6 = 84", why: "That is 6 days with 14 cookies each, 6 equal groups." },
          { work: "so 84 cookies in all", why: "Do not add 14 + 6. The mean is for one day, and there are 6 days." },
        ],
        answer: "84",
        check: "Share the total again: 84 ÷ 6 = 14, the mean we started with.",
      },
      {
        kind: "Finding the MAD",
        plan: "The MAD tells how far values are from the mean on average. The plan: find the mean, find each distance from it, then find the mean of the distances.",
        card: {
          type: "numeric",
          prompt: "A made-up swim team practice. [[Practice: 1, 2, 3, 4, 5 | Laps swum: 12, 7, 11, 8, 12]] What is the MAD (the mean of how far each value is from the mean)?",
          answer: 2,
        },
        steps: [
          { work: "mean: 12 + 7 + 11 + 8 + 12 = 50, and 50 ÷ 5 = 10", why: "The distances are measured from the mean, so find it first." },
          { work: "distances from 10: 2, 3, 1, 2, 2, and 2 + 3 + 1 + 2 + 2 = 10", why: "A distance is never negative: 7 is 3 below 10, and 12 is 2 above it." },
          { work: "10 ÷ 5 = 2, so the MAD is 2 laps", why: "The mean of the distances is the MAD." },
        ],
        answer: "2",
        check: "On average the practices are 2 laps away from the mean of 10. The values run from 7 to 12, so 2 is about right.",
      },
      {
        kind: "Comparing spread with the MAD",
        plan: "All three teams have the same mean, so the mean cannot tell them apart. The plan: find how far each team's points sit from 8 in total.",
        card: {
          type: "multiple-choice",
          prompt: "Made-up points in 4 games. All 3 teams have a mean of 8. A bigger MAD means more spread out. [[Reds: 6, 10, 6, 10 | Blues: 8, 8, 7, 9 | Greens: 3, 12, 9, 8]] Which team's points are the most spread out?",
          answer: "Greens",
          choices: ["Reds", "Blues", "Greens", "All three are equally spread out because the means match."],
        },
        steps: [
          { work: "Reds: 2 + 2 + 2 + 2 = 8", why: "Add how far each game is from 8." },
          { work: "Blues: 1 + 1 = 2 (the two games on 8 add nothing). Greens: 5 + 4 + 1 = 10 (the game on 8 adds nothing)", why: "Each team has 4 values, so a bigger total distance means a bigger MAD." },
          { work: "10 is the biggest total, so Greens", why: "The team with the biggest MAD is the most spread out." },
        ],
        answer: "Greens",
        check: "Greens range from 3 to 12, a wider stretch than Reds (6 to 10) or Blues (7 to 9). That fits.",
      },
    ],

    "p6-median-iqr": [
      {
        kind: "Median of an odd number of values",
        plan: "The median is the middle value after putting the numbers in order. The plan: sort the 5 values and take the middle one.",
        card: {
          type: "numeric",
          prompt: "A made-up basketball season. [[Points: 18, 9, 22, 14, 11]] What is the median number of points per game?",
          answer: 14,
        },
        steps: [
          { work: "in order: 9, 11, 14, 18, 22", why: "The middle only means something once the values are in order." },
          { work: "5 values, so the middle is the 3rd", why: "Two values sit on each side of it." },
          { work: "the median is 14", why: "The 3rd value in the ordered list." },
        ],
        answer: "14",
        check: "Two values (9 and 11) are below 14 and two (18 and 22) are above it, so 14 is in the middle.",
      },
      {
        kind: "Median of an even number of values",
        plan: "With 6 values there is no single middle one. The plan: sort them and find the number halfway between the two in the middle.",
        card: {
          type: "numeric",
          prompt: "A made-up fitness test. [[Pushups: 12, 20, 9, 16, 15, 11]] What is the median number of pushups?",
          answer: 13.5,
        },
        steps: [
          { work: "in order: 9, 11, 12, 15, 16, 20", why: "Sort from smallest to largest before finding any middle." },
          { work: "6 values, so the middle two are the 3rd and 4th: 12 and 15", why: "Three values are on each side of that pair." },
          { work: "(12 + 15) ÷ 2 = 13.5", why: "The median is halfway between the two middle values." },
        ],
        answer: "13.5",
        check: "13.5 is between 12 and 15, with 3 values below it and 3 above it.",
      },
      {
        kind: "Finding the range",
        plan: "The range is how far the data stretches. The plan: find the largest and smallest values and subtract.",
        card: {
          type: "numeric",
          prompt: "A made-up week of reading. [[Minutes read: 25, 40, 15, 30, 35]] What is the range of the data (the largest value minus the smallest)?",
          answer: 25,
        },
        steps: [
          { work: "the smallest is 15 and the largest is 40", why: "Scan the whole list, not just the first and last numbers." },
          { work: "40 − 15", why: "The range is the largest minus the smallest." },
          { work: "= 25, so the range is 25 minutes", why: "The data spread across 25 minutes." },
        ],
        answer: "25",
        check: "Start at 15 and go up 25: 15 + 25 = 40, the largest value.",
      },
      {
        kind: "Finding a quartile",
        plan: "Q1 is the median of the lower half. The plan: sort, leave out the middle value, and find the median of the lower half.",
        card: {
          type: "numeric",
          prompt: "A made-up lemonade stand. [[Cups sold: 22, 35, 18, 30, 26, 12, 40]] Q1 is the median of the lower half of the data. Leave out the middle value. What is Q1?",
          answer: 18,
        },
        steps: [
          { work: "in order: 12, 18, 22, 26, 30, 35, 40", why: "Quartiles need the values in order." },
          { work: "the middle value is 26, so leave it out. The lower half is 12, 18, 22", why: "The median belongs to neither half when there is an odd number of values." },
          { work: "the median of 12, 18, 22 is 18, so Q1 = 18", why: "The middle one of the lower half." },
        ],
        answer: "18",
        check: "The lower half has one value below 18 (12) and one above (22), so 18 is its middle.",
      },
      {
        kind: "Finding the IQR",
        plan: "The IQR is the width of the middle half of the data. The plan: find Q1 and Q3, then subtract.",
        card: {
          type: "numeric",
          prompt: "A made-up savings plan. [[Dollars saved: 8, 3, 12, 6, 10, 5]] The IQR is Q3 minus Q1, the medians of the upper and lower halves. What is the IQR?",
          answer: 5,
        },
        steps: [
          { work: "in order: 3, 5, 6, 8, 10, 12. Lower half 3, 5, 6, upper half 8, 10, 12", why: "6 values split into two halves of 3." },
          { work: "Q1 = 5 and Q3 = 10", why: "Each is the middle of its half." },
          { work: "IQR = 10 − 5 = 5", why: "Q3 minus Q1 is how wide the middle half of the data is." },
        ],
        answer: "5",
        check: "The range here is 12 − 3 = 9. The IQR of 5 is smaller, as it should be, because it ignores the lowest and highest values.",
      },
      {
        kind: "Writing the five-number summary",
        plan: "A box plot is drawn from five numbers. The plan: sort the values, then find the minimum, Q1, the median, Q3 and the maximum.",
        card: {
          type: "multiple-choice",
          prompt: "A made-up swim team practice. [[Laps swum: 9, 4, 12, 7, 15, 6, 10, 8]] Which list gives the five-number summary (minimum, Q1, median, Q3, maximum) in order?",
          answer: "4, 6.5, 8.5, 11, 15",
          choices: ["4, 6.5, 8.5, 11, 15", "4, 6.5, 8, 11, 15", "4, 6.5, 8.9, 11, 15", "4, 6.75, 8.5, 12.25, 15"],
        },
        steps: [
          { work: "in order: 4, 6, 7, 8, 9, 10, 12, 15", why: "Sort from smallest to largest before finding any middle." },
          { work: "minimum 4, maximum 15, median (8 + 9) ÷ 2 = 8.5", why: "8 values, so the median is halfway between the 4th and 5th." },
          { work: "lower half 4, 6, 7, 8 gives Q1 = 6.5. Upper half 9, 10, 12, 15 gives Q3 = 11", why: "Each quartile is the median of its half." },
        ],
        answer: "4, 6.5, 8.5, 11, 15",
        check: "The numbers go up from left to right, and 4 values sit below the median and 4 above it.",
      },
      {
        kind: "Reading the IQR from a box plot's numbers",
        plan: "The IQR uses only Q3 and Q1. The plan: pick them from the list and subtract.",
        card: {
          type: "numeric",
          prompt: "A made-up box plot of points scored per game. [[Minimum: 8 | Q1: 14 | Median: 20 | Q3: 27 | Maximum: 38]] What is the IQR (Q3 minus Q1)?",
          answer: 13,
        },
        steps: [
          { work: "Q3 = 27 and Q1 = 14", why: "These are the two ends of the box." },
          { work: "27 − 14 = 13", why: "The IQR is the width of the box." },
          { work: "the IQR is 13 points", why: "The minimum, median and maximum are not used." },
        ],
        answer: "13",
        check: "Start at Q1 and go up 13: 14 + 13 = 27, which is Q3.",
      },
      {
        kind: "Reading the range from a box plot's numbers",
        plan: "The range uses the two ends of the whole plot. The plan: subtract the minimum from the maximum.",
        card: {
          type: "numeric",
          prompt: "A made-up box plot of points scored per game. [[Minimum: 8 | Q1: 14 | Median: 20 | Q3: 27 | Maximum: 38]] What is the range (maximum minus minimum)?",
          answer: 30,
        },
        steps: [
          { work: "maximum = 38 and minimum = 8", why: "These are the two ends of the whole box plot." },
          { work: "38 − 8 = 30", why: "The range is the length of the whole plot." },
          { work: "the range is 30 points", why: "The box (Q1 to Q3) is not used here." },
        ],
        answer: "30",
        check: "Start at the minimum and go up 30: 8 + 30 = 38, the maximum.",
      },
      {
        kind: "Choosing the median over the mean",
        plan: "One value is far from the others. The plan: see which measure it pulls away.",
        card: {
          type: "multiple-choice",
          prompt: "Made-up minutes students waited in the lunch line. [[Minutes waited: 4, 6, 5, 28, 7]] The mean is 10 and the median is 6. Which describes the typical wait better, and why?",
          answer: "The median, because the one very large value pulls the mean up.",
          choices: ["The median, because the one very large value pulls the mean up.", "The mean, because it uses every value.", "The range, because it shows how far apart the values are.", "The largest value, because it shows the most that happened."],
        },
        steps: [
          { work: "in order: 4, 5, 6, 7, 28", why: "Most waits are between 4 and 7 minutes. The 28 is far from the rest." },
          { work: "the mean is 10, higher than 4 of the 5 waits", why: "The 28 drags the mean up, so 10 is not what a typical student waited." },
          { work: "the median is 6, in the middle of most waits", why: "The median stays put when one value is far away, so it describes the typical wait better." },
        ],
        answer: "The median, because the one very large value pulls the mean up.",
        check: "Take the 28 out and the mean of 4, 5, 6, 7 is 5.5, close to the median of 6. The 28 is what moved the mean.",
      },
    ],
  },

  ideas: {
    "p6-statistical-questions": {
      idea: "A statistical question is one where you expect different answers, like how many pets the students in a class have. A question about just one person or thing has one answer. A dot plot, a frequency table and a histogram all show how often each value happens, so you can answer questions about how many.",
      everyday: "\"How many points did the team score in each game this season?\" is statistical because every game is different. \"What was the score of last night's game?\" is not, because it has one answer.",
      picture: {
        kind: "table",
        headers: ["Pets", "Dots (one per student)"],
        rows: [
          ["0", "5"],
          ["1", "9"],
          ["2", "7"],
          ["3", "3"],
          ["4", "1"],
        ],
        note: "The dots in the second row are counts, so 5 + 9 + 7 + 3 + 1 = 25 students.",
      },
      caption: "The 9 next to 1 means 9 students have exactly 1 pet. The most common number of pets is 1, because it has the most dots.",
      why: [
        "A question that gets different answers from different people or things needs data, so we collect and display it.",
        "A display counts how many times each value happens, and a histogram does that for groups of values called bins.",
      ],
    },
    "p6-mean-mad": {
      idea: "The mean is the fair share: if all the values were evened out so each was the same, that same value is the mean. Add the values and divide by how many there are. The MAD says how far the values are from the mean on average, so a small MAD means the data stay close together and a big MAD means they are spread out.",
      everyday: "Four friends have 2, 4, 8 and 10 stickers. If they pool them and share equally, each gets 6. That 6 is the mean, and the stickers are 4, 2, 2 and 4 away from it, so the MAD is 3.",
      picture: {
        kind: "numberLine",
        min: 0,
        max: 12,
        marks: [
          { at: 2, label: "2" },
          { at: 4, label: "4" },
          { at: 6, label: "mean 6" },
          { at: 8, label: "8" },
          { at: 10, label: "10" },
        ],
        jumps: [
          { from: 2, to: 6, label: "4 away" },
          { from: 10, to: 6, label: "4 away" },
        ],
      },
      caption: "The values 2, 4, 8 and 10 balance at 6. The distances from 6 are 4, 2, 2 and 4, and their mean is (4 + 2 + 2 + 4) ÷ 4 = 3, the MAD.",
      why: [
        "The total of the values stays the same when you share equally, so total = mean × number of values.",
        "Distances are never negative, so they do not cancel out, and their mean tells how spread out the data are.",
      ],
    },
    "p6-median-iqr": {
      idea: "Put the values in order. The median is the middle one, or halfway between the two middle ones. The median of the lower half is Q1 and the median of the upper half is Q3. The IQR, Q3 minus Q1, is the width of the middle half of the data, and the range is largest minus smallest. When one value is far from the rest, the median describes the center better than the mean.",
      everyday: "If 4 friends spend 5, 6, 7 and 8 dollars at a book fair and a fifth spends 39, the mean jumps to 13. The median, 7, still tells what a typical friend spent.",
      picture: {
        kind: "numberLine",
        min: 2,
        max: 16,
        marks: [
          { at: 4, label: "min 4" },
          { at: 6.5, label: "Q1 6.5" },
          { at: 8.5, label: "median 8.5" },
          { at: 11, label: "Q3 11" },
          { at: 15, label: "max 15" },
        ],
        segment: { from: 6.5, to: 11, closedFrom: true, closedTo: true },
      },
      caption: "These five numbers (4, 6.5, 8.5, 11, 15) come from the data 4, 6, 7, 8, 9, 10, 12, 15. The shaded stretch from Q1 to Q3 is the box of a box plot, and its width is the IQR, 4.5.",
      why: [
        "The median only depends on the middle of the ordered list, so one far-off value cannot pull it away.",
        "Splitting the ordered data in halves and then halves again gives four groups with the same number of values each, which is what the five numbers mark.",
      ],
    },
  },

  rules: {
    "p6-statistical-questions": [
      { rule: "A statistical question expects different answers. A question about one person or one thing has one answer.", example: "\"How many pets do our students have?\" is statistical; \"How many pets does Mia have?\" is not" },
      { rule: "In a dot plot, each dot is one thing. Add the dots to count them all.", example: "dots 3, 4, 2 mean 3 + 4 + 2 = 9 in all" },
      { rule: "\"4 or more\" includes 4 and every bigger value. \"Fewer than 4\" stops before 4.", example: "frequencies 2, 5, 3 for 3, 4, 5: 4 or more is 5 + 3 = 8" },
      { rule: "A histogram groups values into bins. Read a bin's count, and add counts for several bins.", example: "bins 0 to 9, 10 to 19 with 4 and 8: under 20 is 4 + 8 = 12" },
    ],
    "p6-mean-mad": [
      { rule: "Mean = total ÷ number of values. It is the fair share if everything were evened out.", example: "3, 5, 6, 10: 24 ÷ 4 = 6" },
      { rule: "To find a missing value: total needed = mean × count, then take away the known values.", example: "mean 8 over 5, known sum 30: 40 − 30 = 10" },
      { rule: "MAD: find each distance from the mean, then find the mean of those distances.", example: "mean 6, values 2, 4, 8, 10: (4 + 2 + 2 + 4) ÷ 4 = 3" },
      { rule: "A bigger MAD means the values are more spread out.", example: "MAD 5 is more spread out than MAD 2" },
    ],
    "p6-median-iqr": [
      { rule: "Put the values in order first. The median is the middle one, or halfway between the two middle ones.", example: "3, 5, 6, 8, 10, 12: (6 + 8) ÷ 2 = 7" },
      { rule: "Q1 is the median of the lower half and Q3 the median of the upper half. Leave out the middle value if there is one.", example: "3, 5, 6, 8, 10, 12: Q1 = 5, Q3 = 10" },
      { rule: "IQR = Q3 − Q1. Range = largest − smallest.", example: "Q3 10, Q1 5: IQR 5. Largest 12, smallest 3: range 9" },
      { rule: "A far-off value pulls the mean but not the median, so the median describes the center better.", example: "5, 6, 7, 8, 39: mean 13, median 7" },
    ],
  },

  standards: {
    "p6-statistical-questions": ["6.SP.A.1", "6.SP.A.2", "6.SP.B.4", "6.SP.B.5.a"],
    "p6-mean-mad": ["6.SP.A.3", "6.SP.B.5.c"],
    "p6-median-iqr": ["6.SP.A.3", "6.SP.B.4", "6.SP.B.5.c", "6.SP.B.5.d"],
  },

  standardDefs: [
    ["6.SP.A.1", "Tell a statistical question, one that expects the answers to vary, from a question with a single answer."],
    ["6.SP.A.2", "Understand that a set of data has a distribution, with a center, a spread and an overall shape that can be described."],
    ["6.SP.A.3", "Know that a measure of center gives one number for all the values, and a measure of variability tells how spread out they are."],
    ["6.SP.B.4", "Show numerical data on a dot plot, histogram or box plot."],
    ["6.SP.B.5.a", "Report how many values there are in a data set."],
    ["6.SP.B.5.d", "Choose the measures of center and spread that fit the shape of the data, such as the median and IQR when a far-off value pulls the mean."],
  ],

  calculator: { offered: ["p6-mean-mad"], withheld: ["p6-statistical-questions", "p6-median-iqr"] },
};

export const VIDEOS: CourseVideos = {};
