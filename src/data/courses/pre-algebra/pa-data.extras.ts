import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Associations in Data (IM Grade 8 Unit 6). Every data set in these
   examples is made up for practice. */

export const extras: CourseExtras = {
  examples: {
    "pa-scatter-association": [
      {
        kind: "Direction of an association",
        plan: "We have 8 made-up points. The plan: read them from the smallest x to the largest and see whether y tends to rise, fall or wander.",
        card: {
          type: "multiple-choice",
          prompt: "A student recorded how many hours each of 8 classmates studied (x) and their quiz score out of 100 (y): (1, 46), (2, 50), (4, 57), (5, 61), (6, 62), (7, 68), (9, 74), (10, 79). What kind of association does the data show?",
          answer: "positive association",
          choices: ["positive association", "negative association", "no association"],
        },
        steps: [
          { work: "x runs from 1 to 10, in order", why: "Reading the points from left to right, the way a scatter plot is drawn, lets us watch how y changes as x grows." },
          { work: "smallest 3 x-values: y = 46, 50, 57; largest 3: y = 68, 74, 79", why: "Comparing the two ends shows the overall trend without being fooled by one small wiggle." },
          { work: "y tends to go up as x goes up, so the association is positive", why: "Positive means both values tend to grow together. Here more study time goes with higher scores." },
        ],
        answer: "positive association",
        check: "Every step from one point to the next raises y (46, 50, 57, 61, 62, 68, 74, 79), so no part of the data points the other way.",
      },
      {
        kind: "Describing the trend in words",
        plan: "We need to say what happens to quiz scores as shoe size grows. The plan: compare the y-values at the small end with those at the big end.",
        card: {
          type: "multiple-choice",
          prompt: "A made-up class survey recorded the shoe size (x) and the quiz score (y) of 8 students: (5, 82), (6, 64), (7, 90), (8, 71), (9, 60), (10, 88), (11, 75), (12, 68). As the shoe size goes up, what happens to the quiz score?",
          answer: "It shows no clear trend.",
          choices: ["It tends to go up.", "It tends to go down.", "It shows no clear trend."],
        },
        steps: [
          { work: "smallest 3 shoe sizes: scores 82, 64, 90 (about 79 on average)", why: "The left end of the data shows what scores look like for small shoe sizes." },
          { work: "largest 3 shoe sizes: scores 88, 75, 68 (about 77 on average)", why: "The right end shows the same thing for big shoe sizes." },
          { work: "the scores jump up and down and the two ends are about the same", why: "With no rise and no fall, shoe size tells us nothing about the score: there is no association." },
        ],
        answer: "It shows no clear trend.",
        check: "Neighboring points go up, down, up, down (82, 64, 90, 71, 60, 88...), which is what data with no association looks like.",
      },
      {
        kind: "Linear or nonlinear",
        plan: "We look at how much y changes at each step of x. Steady jumps mean a line; jumps that change size or sign mean a curve.",
        card: {
          type: "multiple-choice",
          prompt: "A student recorded the height in feet (y) of a made-up model rocket each second (x) after launch: (1, 24), (2, 42), (3, 54), (4, 60), (5, 60), (6, 54), (7, 42), (8, 24). Which best describes the association?",
          answer: "nonlinear association",
          choices: ["positive linear association", "negative linear association", "nonlinear association", "no association"],
        },
        steps: [
          { work: "each time x goes up by 1, y changes by +18, +12, +6, 0, -6, -12, -18", why: "A straight line changes by the same amount at every step, so listing the jumps tests for a line." },
          { work: "the jumps shrink and then turn negative", why: "y rises and then falls, so the points form an arch instead of a line." },
          { work: "a clear pattern that is not a line is a nonlinear association", why: "There is a strong pattern, so there is an association. Its shape is curved, so it is nonlinear." },
        ],
        answer: "nonlinear association",
        check: "The rocket goes up and comes back down to 24 feet, the same height it had at 1 second. No straight line can do that.",
      },
      {
        kind: "Spotting an outlier",
        plan: "The bikes lose value at a steady pace. The plan: follow that pace from point to point and find the one that breaks it.",
        card: {
          type: "multiple-choice",
          prompt: "A student made up a list of 8 used bikes, with each bike's age in years (x) and its price in dollars (y): (1, 210), (2, 195), (3, 180), (4, 90), (5, 150), (6, 135), (8, 105), (9, 90). Which point is an outlier, far from the pattern of the others?",
          answer: "(4, 90)",
          choices: ["(4, 90)", "(9, 90)", "(1, 210)", "(5, 150)"],
        },
        steps: [
          { work: "the price drops by 15 dollars for each extra year: 210, 195, 180, ..., 150, 135", why: "Most points follow the same steady drop, which is the pattern of the data." },
          { work: "at 4 years the pattern predicts about 165, and the point has 90", why: "(4, 90) sits 75 dollars below where its neighbors say it should be." },
          { work: "so (4, 90) is the outlier", why: "An outlier is a point far from the pattern of the others. (9, 90) has the same price and fits the pattern, since it is the oldest bike." },
        ],
        answer: "(4, 90)",
        check: "Take (4, 90) away and every other point drops 15 dollars a year. Put it back and it is the only one off the pattern.",
      },
      {
        kind: "Reading the outlier's value",
        plan: "First find the point that breaks the pattern, then read the coordinate the question asks for.",
        card: {
          type: "numeric",
          prompt: "A coach recorded how many minutes each of 8 players practiced (x) and how many of 50 free throws each made (y): (10, 8), (20, 10), (30, 13), (50, 17), (60, 37), (70, 22), (80, 24), (100, 29). One point is an outlier, far from the pattern of the others. What is its y-value?",
          answer: 37,
        },
        steps: [
          { work: "y goes up about 2 or 3 for each extra 10 minutes", why: "Following the steady change point to point shows the pattern." },
          { work: "(60, 37) jumps far above its neighbors (50, 17) and (70, 22)", why: "Between 17 and 22 we would expect about 19 or 20, and 37 is far higher." },
          { work: "the outlier is (60, 37), so its y-value is 37", why: "The y-value is the second number in the pair." },
        ],
        answer: "37",
        check: "Every other jump from one point to the next is between 2 and 5 free throws, while the jump into (60, 37) is 20.",
      },
    ],

    "pa-line-of-fit": [
      {
        kind: "Predicting with a line of fit",
        plan: "We know x, the weeks of training. The plan: put it into the equation and work out y, the predicted time.",
        card: { type: "numeric", prompt: "A runner made up mile times over weeks of training and fit a line. A line of fit for the data is y = -4x + 450, where x is measured in weeks and y in seconds. Use the line to predict the number of seconds for 9 weeks.", answer: 414 },
        steps: [
          { work: "y = -4(9) + 450", why: "The line turns any x into a predicted y, so replace x with 9." },
          { work: "-4 × 9 = -36", why: "Multiply first: the slope times x." },
          { work: "-36 + 450 = 414", why: "Then add the y-intercept. The prediction is about 414 seconds." },
        ],
        answer: "414",
        check: "At 0 weeks the line gives 450 seconds, and each week takes off 4 seconds. 9 weeks take off 36, and 450 − 36 = 414.",
      },
      {
        kind: "Finding a residual",
        plan: "A residual compares a real data point with the line. The plan: predict y from x, then subtract actual minus predicted.",
        card: { type: "numeric", prompt: "A class recorded made-up heights of bean plants over several days and fit a line. A line of fit for the data is y = 1.5x + 3, where x is measured in days and y in centimeters. One data point is 10 days and 20 centimeters. What is the residual for this point (actual minus predicted)?", answer: 2 },
        steps: [
          { work: "predicted: y = 1.5(10) + 3 = 18", why: "The line predicts 18 centimeters for a 10-day-old plant." },
          { work: "residual = 20 − 18 = 2", why: "A residual is actual minus predicted, always in that order." },
          { work: "2 is positive, so the point is above the line", why: "This plant grew 2 centimeters more than the line predicts." },
        ],
        answer: "2",
        check: "Add the residual back to the prediction: 18 + 2 = 20, the plant's real height.",
      },
      {
        kind: "What the slope means",
        plan: "The slope is the number multiplying x. The plan: say how much y changes for each 1 more x, with the units.",
        card: {
          type: "multiple-choice",
          prompt: "A student collected made-up prices of used cars of different ages and fit a line. A line of fit for the data is y = -800x + 16000, where x is measured in years and y in dollars. What does the slope, -800, mean in this situation?",
          answer: "Each extra year goes with about 800 fewer dollars.",
          choices: ["Each extra year goes with about 800 fewer dollars.", "Each extra year goes with about 800 more dollars.", "Each extra dollar goes with about 800 fewer years.", "Each extra year goes with about 16000 fewer dollars."],
        },
        steps: [
          { work: "slope = -800", why: "In y = mx + b the slope m is the number multiplying x." },
          { work: "slope = change in y for 1 more x", why: "x is in years and y is in dollars, so the slope is dollars per year." },
          { work: "negative: about 800 fewer dollars for each extra year", why: "The minus sign means y goes down as x goes up: older cars cost less." },
        ],
        answer: "Each extra year goes with about 800 fewer dollars.",
        check: "Try two ages: at 3 years y = 13600 and at 4 years y = 12800. One more year, 800 fewer dollars.",
      },
      {
        kind: "What the y-intercept means",
        plan: "The y-intercept is the prediction when x is 0. The plan: put x = 0 in and say what that means here.",
        card: {
          type: "multiple-choice",
          prompt: "A student made up times for reading different numbers of pages and fit a line. A line of fit for the data is y = 2x + 4, where x is measured in pages and y in minutes. What does the y-intercept, 4, mean in this situation?",
          answer: "At 0 pages, the line predicts about 4 minutes.",
          choices: ["At 0 pages, the line predicts about 4 minutes.", "At 0 pages, the line predicts about 2 minutes.", "At 0 minutes, the line predicts about 4 pages.", "Each extra page goes with about 4 more minutes."],
        },
        steps: [
          { work: "y-intercept = 4", why: "In y = mx + b, b is the number added on at the end." },
          { work: "y = 2(0) + 4 = 4", why: "With x = 0 the slope term disappears, so the y-intercept is the prediction at x = 0." },
          { work: "at 0 pages, the line predicts about 4 minutes", why: "Even before reading a page, about 4 minutes go by, perhaps finding the book and getting settled." },
        ],
        answer: "At 0 pages, the line predicts about 4 minutes.",
        check: "The slope, 2, is the minutes per page. The 4 is a single starting amount, which is what a y-intercept is.",
      },
      {
        kind: "Working backward from y",
        plan: "Now y is known and x is not. The plan: set y equal to the given value and solve for x.",
        card: { type: "numeric", prompt: "A teacher made up data on hours of study and quiz scores, then fit a line. A line of fit for the data is y = 5x + 45, where x is measured in hours and y in points. Use the line to predict the number of hours that goes with 80 points.", answer: 7 },
        steps: [
          { work: "80 = 5x + 45", why: "80 is a score, a y-value, so it replaces y." },
          { work: "80 − 45 = 5x, so 35 = 5x", why: "Undo the adding of 45 first by subtracting it from both sides." },
          { work: "x = 35 ÷ 5 = 7", why: "Then undo multiplying by 5 by dividing. About 7 hours of study." },
        ],
        answer: "7",
        check: "Put 7 back in: 5(7) + 45 = 35 + 45 = 80 points.",
      },
      {
        kind: "Slope of a line through two points",
        plan: "A student's line passes through two points. The plan: rise over run, change in y divided by change in x.",
        card: { type: "numeric", prompt: "A made-up lemonade stand compared the temperature with the cups sold. A student drew a line of fit through the points (72, 66) and (84, 102), where x is in degrees and y is in cups. What is the slope of this line?", answer: 3 },
        steps: [
          { work: "change in y: 102 − 66 = 36", why: "Subtract the y-values, later point minus earlier point." },
          { work: "change in x: 84 − 72 = 12", why: "Subtract the x-values in the same order." },
          { work: "slope = 36 ÷ 12 = 3", why: "Slope is change in y over change in x: about 3 more cups for each extra degree." },
        ],
        answer: "3",
        check: "Start at (72, 66) and add 3 cups for each of the 12 degrees: 66 + 36 = 102, the second point.",
      },
    ],

    "pa-two-way-tables": [
      {
        kind: "A total from a two-way table",
        plan: "Students who eat breakfast every day show up in both sentences. The plan: add the count from each.",
        card: { type: "numeric", prompt: "In a made-up class survey, students answered two yes-or-no questions. Of the students who walk to school, 12 eat breakfast every day and 18 do not eat breakfast every day. Of the students who ride to school, 28 eat breakfast every day and 12 do not eat breakfast every day. How many students in the survey eat breakfast every day?", answer: 40 },
        steps: [
          { work: "walkers who eat breakfast: 12; riders who eat breakfast: 28", why: "In a table, these two counts sit in the same column, eats breakfast." },
          { work: "12 + 28 = 40", why: "A column total adds the column's counts from every row." },
        ],
        answer: "40",
        check: "The other column is 18 + 12 = 30, and 40 + 30 = 70, the same as the row totals 30 + 40 = 70.",
      },
      {
        kind: "A percent within a row",
        plan: "We only care about students who ride. The plan: divide the riders who eat breakfast by all riders.",
        card: { type: "numeric", prompt: "In a made-up class survey, students answered two yes-or-no questions. Of the students who walk to school, 12 eat breakfast every day and 18 do not eat breakfast every day. Of the students who ride to school, 28 eat breakfast every day and 12 do not eat breakfast every day. What percent of the students who ride to school eat breakfast every day?", answer: 70 },
        steps: [
          { work: "riders: 28 + 12 = 40", why: "The group named after \"students who\" is the riders, so their total is the bottom of the fraction." },
          { work: "28 of those 40 eat breakfast", why: "The top of the fraction is the riders with the trait asked about." },
          { work: "28 ÷ 40 = 0.7 = 70%", why: "Multiply the decimal by 100 to write it as a percent." },
        ],
        answer: "70",
        check: "The other 12 riders are 12 ÷ 40 = 30%, and 70% + 30% = 100%, as a whole row should be.",
      },
      {
        kind: "A percent within a column",
        plan: "This time the group is the breakfast eaters. The plan: divide the walkers among them by the column total.",
        card: { type: "numeric", prompt: "In a made-up class survey, students answered two yes-or-no questions. Of the students who walk to school, 12 eat breakfast every day and 18 do not eat breakfast every day. Of the students who ride to school, 28 eat breakfast every day and 12 do not eat breakfast every day. What percent of the students who eat breakfast every day walk to school?", answer: 30 },
        steps: [
          { work: "breakfast eaters: 12 + 28 = 40", why: "The group named after \"students who\" is now a column, the students who eat breakfast every day." },
          { work: "12 of those 40 walk to school", why: "Pick out the walkers inside that column." },
          { work: "12 ÷ 40 = 0.3 = 30%", why: "Dividing by the column total gives the share of that column." },
        ],
        answer: "30",
        check: "The riders in the column are 28 ÷ 40 = 70%, and 30% + 70% = 100% of the column.",
      },
      {
        kind: "Deciding if there is an association",
        plan: "We compare the two groups fairly. The plan: find the percent of each group who eat breakfast, then see if they are close.",
        card: {
          type: "multiple-choice",
          prompt: "In a made-up class survey, students answered two yes-or-no questions. Of the students who walk to school, 12 eat breakfast every day and 18 do not eat breakfast every day. Of the students who ride to school, 28 eat breakfast every day and 12 do not eat breakfast every day. Is there an association between how students get to school and eating breakfast?",
          answer: "Yes: students who walk to school are less likely to eat breakfast every day.",
          choices: ["Yes: students who walk to school are more likely to eat breakfast every day.", "Yes: students who walk to school are less likely to eat breakfast every day.", "No: the percents are about the same for both groups."],
        },
        steps: [
          { work: "walkers: 12 of 30 eat breakfast, 40%", why: "Percents let us compare groups of different sizes fairly." },
          { work: "riders: 28 of 40 eat breakfast, 70%", why: "Same question, the other group." },
          { work: "40% and 70% are 30 points apart, so there is an association", why: "A big gap means knowing how a student gets to school changes what we expect about breakfast." },
        ],
        answer: "Yes: students who walk to school are less likely to eat breakfast every day.",
        check: "If there were no association, both groups would have about the same percent. 40% and 70% are far apart.",
      },
      {
        kind: "Finding a missing count",
        plan: "We know the survey total and three of the four counts. The plan: find the size of the second group, then take away the count we know.",
        card: { type: "numeric", prompt: "In a made-up survey of 90 students, everyone answered two yes-or-no questions. Of the students who play an instrument, 24 like math class and 16 do not like math class. Of the students who do not play an instrument, 20 like math class. How many of the students who do not play an instrument do not like math class?", answer: 30 },
        steps: [
          { work: "players: 24 + 16 = 40", why: "Add the two counts we have for the first group." },
          { work: "non-players: 90 − 40 = 50", why: "Everyone else in the survey is in the second group." },
          { work: "50 − 20 = 30", why: "Of those 50, 20 like math class, so the rest do not." },
        ],
        answer: "30",
        check: "All four counts add back to the total: 24 + 16 + 20 + 30 = 90.",
      },
    ],
  },

  ideas: {
    "pa-scatter-association": {
      idea: "When each person or day gives you two numbers, like hours studied and a quiz score, you can plot them as points. Then look at the cloud from left to right. If it climbs, the association is positive; if it falls, negative; if it just scatters, there is none. A cloud that hugs a line is linear, one that bends is nonlinear, and a lone point far from the rest is an outlier.",
      everyday: "Think of game minutes played and points scored for a team: players with more minutes usually score more. That rising cloud is a positive association.",
      picture: {
        kind: "graph",
        x: [0, 11],
        y: [40, 100],
        curves: [],
        points: [
          { x: 1, y: 46 },
          { x: 2, y: 50 },
          { x: 4, y: 57 },
          { x: 5, y: 61 },
          { x: 6, y: 92, label: "outlier" },
          { x: 7, y: 68 },
          { x: 9, y: 74 },
          { x: 10, y: 79 },
        ],
      },
      caption: "The points climb from left to right, so the association is positive and close to linear. The point at (6, 92) sits far above the climb: it is an outlier.",
      why: [
        "Comparing the y-values at the small-x end with those at the large-x end shows the direction without being fooled by one wiggle.",
        "Equal steps in x with about equal jumps in y mean the points line up; jumps that grow or shrink mean a curve.",
      ],
    },
    "pa-line-of-fit": {
      idea: "A line of fit is a straight line drawn through the middle of a cloud of points to sum up its trend. Its equation, y = mx + b, makes predictions: put in x, get y. The slope m says how much y changes for each extra unit of x, and b is the prediction at x = 0. A residual is how far a real point is from the line: actual minus predicted.",
      everyday: "If a line of fit for hours of practice and free throws made is y = 3x + 10, then 5 hours predicts 25 free throws, and each extra hour adds about 3.",
      picture: {
        kind: "graph",
        x: [0, 10],
        y: [40, 100],
        curves: [{ f: "linear", m: 5, b: 45, label: "y = 5x + 45" }],
        points: [
          { x: 1, y: 52 },
          { x: 2, y: 53 },
          { x: 3, y: 62 },
          { x: 4, y: 63 },
          { x: 5, y: 72 },
          { x: 6, y: 74 },
          { x: 7, y: 79 },
          { x: 8, y: 86 },
        ],
      },
      caption: "The line runs through the middle of the points, with some above it and some below. At x = 6 it predicts 75, so the point (6, 74) has a residual of -1.",
      why: [
        "The line turns the whole cloud into one rule, so any x gives a predicted y.",
        "A positive residual means the point is above the line, and a negative one means it is below.",
      ],
    },
    "pa-two-way-tables": {
      idea: "A two-way table sorts people by two yes-or-no questions at once, so each person lands in one of four boxes. Totals come from adding across a row or down a column. To compare groups of different sizes, turn counts into percents of each group. If the percents are close, the two answers are not associated; a big gap means they are.",
      everyday: "If 40% of walkers eat breakfast and 70% of riders do, how students get to school and breakfast are associated, even though more riders were surveyed.",
      picture: {
        kind: "table",
        headers: ["", "eat breakfast", "skip breakfast", "total", "percent who eat"],
        rows: [
          ["walk", "12", "18", "30", "40%"],
          ["ride", "28", "12", "40", "70%"],
          ["total", "40", "30", "70", ""],
        ],
      },
      caption: "Each row's percent uses that row's own total: 12 of 30 walkers and 28 of 40 riders. The 30-point gap between the rows shows an association.",
      why: [
        "Percents of each group make groups of different sizes fair to compare.",
        "Divide by the total of the group you are told about: the words right after \"of the students who\".",
      ],
    },
  },

  rules: {
    "pa-scatter-association": [
      { rule: "Read the points from the smallest x to the largest. y rising is positive, y falling is negative, no trend is no association.", example: "(1, 3), (4, 9), (7, 16): y rises, so positive" },
      { rule: "Equal steps in x with about equal jumps in y is linear. Jumps that grow, shrink or switch sign are nonlinear.", example: "jumps +3, +6, +12, +24 grow, so nonlinear" },
      { rule: "An outlier is a point far from the pattern of the rest, not just the biggest or smallest value.", example: "11, 13, 15, 40, 19: the 40 breaks the +2 pattern" },
    ],
    "pa-line-of-fit": [
      { rule: "To predict, put x into y = mx + b. To go backward from y, set y equal to it and solve for x.", example: "y = 7x + 11 at x = 3: 21 + 11 = 32" },
      { rule: "Slope = change in y for each extra 1 of x, with units. y-intercept = the prediction at x = 0.", example: "y = 7x + 11 in dollars per ticket: 7 dollars per ticket, 11 dollars at 0" },
      { rule: "Residual = actual − predicted. Positive means above the line, negative means below.", example: "actual 29, predicted 32: 29 − 32 = -3, below" },
    ],
    "pa-two-way-tables": [
      { rule: "A row or column total adds its counts. The grand total adds all four counts.", example: "13 + 17 = 30 in a row; 30 + 45 = 75 in all" },
      { rule: "Percent of a group: divide by that group's own total, the group named after \"of the students who\".", example: "9 of the 36 who swim: 9 ÷ 36 = 25%" },
      { rule: "Compare the percents of the two groups. Close percents mean no association; a big gap means there is one.", example: "35% vs 36%: none; 15% vs 65%: yes" },
    ],
  },

  standards: {
    "pa-scatter-association": ["8.SP.A.1"],
    "pa-line-of-fit": ["8.SP.A.2", "8.SP.A.3"],
    "pa-two-way-tables": ["8.SP.A.4"],
  },

  standardDefs: [
    ["8.SP.A.1", "Make and read scatter plots of paired data, and describe patterns such as clusters, outliers, positive or negative association, and linear or nonlinear association."],
    ["8.SP.A.2", "Know that straight lines model linear associations, and fit a line to a scatter plot by eye, judging how close the points are to it."],
    ["8.SP.A.3", "Use the equation of a linear model to answer questions about paired data, interpreting its slope and intercept."],
    ["8.SP.A.4", "Build and read two-way tables of counts, use relative frequencies in rows or columns, and look for an association between two categorical variables."],
  ],

  calculator: { offered: ["pa-line-of-fit", "pa-two-way-tables"] },
};

export const VIDEOS: CourseVideos = {
  "pa-scatter-association": { id: "pa-scatter-association-v", title: "Bivariate relationship linearity, strength and direction", channel: "Khan Academy", duration: "8:12", youtubeId: "30LcZqRfPRY" },
  "pa-line-of-fit": { id: "pa-line-of-fit-v", title: "Interpreting slope and y-intercept", channel: "Khan Academy", duration: "2:26", youtubeId: "PrjV4zv8Xck" },
  "pa-two-way-tables": { id: "pa-two-way-tables-v", title: "Interpreting two-way tables", channel: "Khan Academy", duration: "1:43", youtubeId: "MarqSlyz-lU" },
};
