import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-data.extras";

/** IM Grade 8 Unit 6, Associations in Data. All data in this unit is made up for practice. */
export const unit: Unit = {
  id: "pa-data",
  number: 6,
  title: "Associations in Data",
  description: "Read patterns in paired data: the direction and shape of a scatter plot, predictions from a line of fit, and associations in two-way tables.",
  icon: "",
  skills: [
    {
      id: "pa-scatter-association",
      title: "Scatter Plots and Association",
      description: "Read a list of data points and say whether y tends to go up, go down or show no trend as x grows, whether the pattern is a line or a curve, and which point is an outlier.",
      learningGoal: "Describe the association in paired data as positive, negative or none, linear or nonlinear, and pick out an outlier.",
      keyIdea: "Read the points from the smallest x to the largest and watch y: rising means positive, falling means negative, no trend means no association. Steady jumps mean linear, and a point far off the pattern is an outlier.",
      video: videoFor(VIDEOS, "pa-scatter-association"),
      problems: [
        {
          id: "pa-data-p1",
          type: "multiple-choice",
          prompt: "A student recorded how many minutes each of 8 friends spent on homework (x) and how many minutes of free time they had left (y), all made up: (20, 110), (30, 104), (40, 92), (50, 85), (60, 79), (70, 70), (80, 61), (90, 55). What kind of association does the data show?",
          hint: "Read the points from the smallest x to the largest. Does y tend to go up, go down, or show no trend?",
          answer: "negative association",
          choices: ["positive association", "negative association", "no association"],
          traps: [
            { value: "positive association", why: "Positive means y tends to go up as x goes up. Compare the y-values at the small-x end with those at the large-x end.", step: 1 },
            { value: "no association", why: "No association means y shows no trend as x grows. Check whether the y-values at the two ends are clearly different.", step: 2 },
          ],
          explanation: "the points go from x = 20 to x = 90 → the 3 smallest x-values have y-values 110, 104, 92; the 3 largest have 70, 61, 55 → y tends to go down as x goes up, so the association is negative",
        },
        {
          id: "pa-data-p2",
          type: "multiple-choice",
          prompt: "A student made up the number of pushups (y) a friend could do after each week (x) of training: (1, 10), (2, 13), (3, 15), (4, 18), (5, 21), (6, 39), (7, 26), (8, 29). Which point is an outlier, far from the pattern of the others?",
          hint: "Read the points in order of x and watch how y changes. The outlier is the one whose y-value jumps away from that steady change.",
          answer: "(6, 39)",
          choices: ["(6, 39)", "(8, 29)", "(1, 10)", "(5, 21)"],
          traps: [
            { value: "(8, 29)", why: "An outlier is not the point with the biggest x-value. It is the point that does not follow the pattern.", step: 1 },
            { value: "(1, 10)", why: "This point sits in line with its neighbors. Look for the point whose y-value jumps away from the steady pattern.", step: 1 },
            { value: "(5, 21)", why: "This point sits in line with its neighbors. Look for the point whose y-value jumps away from the steady pattern.", step: 1 },
          ],
          explanation: "y goes up by about 3 each week → at week 6 the pattern suggests about 23 or 24, and the point has 39 → so (6, 39) is the outlier",
        },
      ],
    },
    {
      id: "pa-line-of-fit",
      title: "Lines of Fit",
      description: "Use the equation of a line of fit to make predictions, explain its slope and y-intercept in words, and find residuals.",
      learningGoal: "Predict with a line of fit, interpret its slope and y-intercept in context, and compute a residual as actual minus predicted.",
      keyIdea: "A line of fit y = mx + b sums up the trend. Put x in to predict y. The slope m is the change in y for each extra unit of x, b is the prediction at x = 0, and a residual is actual minus predicted.",
      video: videoFor(VIDEOS, "pa-line-of-fit"),
      problems: [
        {
          id: "pa-data-p3",
          type: "numeric",
          prompt: "A student made up data on the hours a phone screen was on and the battery used, then fit a line. A line of fit for the data is y = 12x + 6, where x is measured in hours and y in percents. Use the line to predict the battery used, in percent, for 5 hours.",
          hint: "Replace x with 5 in the equation, multiply, then add the y-intercept.",
          answer: 66,
          traps: [
            { value: 60, why: "That is only the slope times x. The line also adds the number at the end.", step: 2 },
            { value: 23, why: "The slope multiplies x. It is not added to it.", step: 1 },
          ],
          explanation: "put x = 5 into the line: y = 12(5) + 6 → 12 × 5 = 60 → 60 + 6 = 66, so about 66 percent",
        },
        {
          id: "pa-data-p4",
          type: "numeric",
          prompt: "A made-up line of fit for test scores is y = 6x + 52, where x is hours of study and y is the score. A student studied 4 hours and scored 70. What is the residual for this student (actual minus predicted)?",
          hint: "First predict the score for 4 hours. Then subtract: actual score minus predicted score.",
          answer: -6,
          traps: [
            { value: 6, why: "The residual is actual minus predicted, in that order. Its sign tells you if the point is above or below the line.", step: 1 },
            { value: 76, why: "That is the predicted value. The residual is how far the actual value is from it.", step: 1 },
          ],
          explanation: "predicted: y = 6(4) + 52 = 76 → residual = actual − predicted = 70 − 76 = -6 → negative, so the student scored below the line",
        },
      ],
    },
    {
      id: "pa-two-way-tables",
      title: "Two-Way Tables",
      description: "Read counts from a two-way table, find totals and percents inside a row or column, and decide whether two yes-or-no answers are associated.",
      learningGoal: "Find row and column totals and relative frequencies as percents, and use row percents to decide whether there is an association.",
      keyIdea: "Divide by the total of the group you are told about, then compare: if the percents for the two groups are close there is no association, and a big gap means there is one.",
      video: videoFor(VIDEOS, "pa-two-way-tables"),
      problems: [
        {
          id: "pa-data-p5",
          type: "numeric",
          prompt: "In a made-up class survey, students answered two yes-or-no questions. Of the students who have a sibling, 14 ride a bike and 21 do not ride a bike. Of the students who have no sibling, 9 ride a bike and 6 do not ride a bike. What percent of the students who have a sibling ride a bike?",
          hint: "Only the students who have a sibling count here. Divide the number of them who ride a bike by the total number who have a sibling.",
          answer: 40,
          traps: [
            { value: 61, why: "Divide by the total of the group named right after \"students who\": the students who have a sibling.", step: 0 },
            { value: 28, why: "Divide by the students who have a sibling, not by everyone in the survey.", step: 0 },
            { value: 60, why: "That is the percent who do the opposite. Use the count of students who ride a bike.", step: 1 },
          ],
          explanation: "the group is the students who have a sibling: 14 + 21 = 35 → 14 of those 35 ride a bike → 14 ÷ 35 = 0.4, which is 40%",
        },
        {
          id: "pa-data-p6",
          type: "multiple-choice",
          prompt: "In a made-up class survey, students answered two yes-or-no questions. Of the students who have a sibling, 14 ride a bike and 21 do not ride a bike. Of the students who have no sibling, 9 ride a bike and 6 do not ride a bike. Is there an association between having a sibling and riding a bike?",
          hint: "Find the percent of each group who ride a bike. Close percents mean no association; a big gap means there is one.",
          answer: "Yes: students who have a sibling are less likely to ride a bike.",
          choices: ["Yes: students who have a sibling are less likely to ride a bike.", "Yes: students who have a sibling are more likely to ride a bike.", "No: the percents are about the same for both groups."],
          traps: [
            { value: "Yes: students who have a sibling are more likely to ride a bike.", why: "Compare percents, not counts: 14 is more than 9, but the two groups have different sizes.", step: 0 },
            { value: "No: the percents are about the same for both groups.", why: "A gap of 20 percentage points between the groups is large, so the groups differ.", step: 2 },
          ],
          explanation: "students who have a sibling: 14 of 35 ride a bike, which is 40% → students who have no sibling: 9 of 15 ride a bike, which is 60% → 40% and 60% are 20 points apart, so there is an association",
        },
      ],
    },
  ],
};
