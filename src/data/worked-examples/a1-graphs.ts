import type { WorkedExamples } from "./types";

/**
 * Worked examples for the cards with a graph: one to read, or a grid to draw
 * on. A drawn one carries `solved`, the finished graph, shown with the answer.
 */
export const GRAPH_EXAMPLES: WorkedExamples = {
  "coordinate-plane": [
    {
      kind: "Plotting a point",
      plan: "The pair (3, -2) is a set of directions from the center. The first number says how far right or left, and the second says how far up or down.",
      card: { type: "numeric", prompt: "Plot the point (3, -2).", answer: "(3, -2)", answerForm: "graph-point" },
      steps: [
        { work: "start at the center, (0, 0)", why: "Every point is counted from where the two axes cross." },
        { work: "x = 3: go 3 right", why: "The first number is x, and x runs sideways. Positive means right." },
        { work: "y = -2: go 2 down", why: "The second number is y, and y runs up and down. Negative means down." },
      ],
      answer: "(3, -2)",
      solved: { points: [{ x: 3, y: -2 }] },
      check: "Read the dot back: straight up to the x-axis is 3, and straight across to the y-axis is -2. That is (3, -2).",
    },
  ],
  slope: [
    {
      kind: "Slope from a graph",
      plan: "Two dots are marked where the line crosses corners of the grid. We count squares from the left dot to the right dot: up or down first, then across.",
      card: {
        type: "numeric",
        prompt: "What is the slope of the line in the graph? Give it as a whole number or a fraction.",
        answer: 2 / 3,
        graph: { lines: [{ rel: "y = (2/3)x − 1", marks: [[0, -1], [3, 1]] }] },
      },
      steps: [
        { work: "the dots are (0, -1) and (3, 1)", why: "Dots on the corners of squares can be read exactly, so there is no guessing." },
        { work: "rise = 1 − (-1) = 2", why: "From the left dot to the right dot the line climbs 2 squares." },
        { work: "run = 3 − 0 = 3", why: "Between the same two dots it moves 3 squares to the right." },
        { work: "slope = 2/3", why: "Slope is rise over run: up 2 for every 3 across." },
      ],
      answer: "2/3",
      check: "The line goes up from left to right, so the slope has to be positive, and 2/3 is. It climbs less than 1 square per step, which fits a gentle line.",
    },
  ],
  "graphing-lines": [
    {
      kind: "Drawing a line",
      plan: "Two points are enough to fix a line. The equation y = 2x − 3 gives one for free, the y-intercept, and the slope leads to the next.",
      card: { type: "numeric", prompt: "Graph the line y = 2x − 3. Place two points it goes through.", answer: "y = 2x − 3", answerForm: "graph-line" },
      steps: [
        { work: "b = -3, so the first point is (0, -3)", why: "The number standing alone is where the line crosses the y-axis. The minus sign belongs to the 3." },
        { work: "slope 2 = 2/1: up 2, right 1", why: "Slope is rise over run. A whole number has a run of 1." },
        { work: "from (0, -3) to (1, -1)", why: "Going up 2 from -3 lands on -1, and going right 1 from 0 lands on 1." },
        { work: "draw the line through both points", why: "Only one straight line goes through two points, so the graph is finished." },
      ],
      answer: "y = 2x − 3",
      solved: { lines: [{ rel: "y = 2x − 3", marks: [[0, -3], [1, -1]] }] },
      check: "Try another point on the drawing, (3, 3): 2(3) − 3 = 3. It fits the equation, so the line is right.",
    },
  ],
  intercepts: [
    {
      kind: "Drawing a line from its intercepts",
      plan: "In this form the two easiest points are where the line crosses the axes. We set y = 0 to find one, then x = 0 to find the other.",
      card: { type: "numeric", prompt: "Graph 2x + 3y = 6. Find where it crosses each axis, and place those two points.", answer: "2x + 3y = 6", answerForm: "graph-line" },
      steps: [
        { work: "y = 0: 2x = 6, so x = 3", why: "Every point on the x-axis has y = 0, so the y term disappears." },
        { work: "x = 0: 3y = 6, so y = 2", why: "Every point on the y-axis has x = 0, so the x term disappears." },
        { work: "place (3, 0) and (0, 2)", why: "The x-intercept goes on the x-axis, and the y-intercept goes on the y-axis." },
      ],
      answer: "2x + 3y = 6",
      solved: { lines: [{ rel: "2x + 3y = 6", marks: [[3, 0], [0, 2]] }] },
      check: "The line also passes (-3, 4): 2(-3) + 3(4) = -6 + 12 = 6. It fits, so the line is right.",
    },
  ],
  "graphing-systems": [
    {
      kind: "Reading the solution off a graph",
      plan: "A solution has to make both equations true, so it has to be on both lines. The only point on both is where they cross.",
      card: {
        type: "numeric",
        prompt: "The graph shows y = x + 1 and y = -x + 3. Plot the point that solves both equations.",
        answer: "(1, 2)",
        answerForm: "graph-point",
        graph: { lines: [{ rel: "y = x + 1" }, { rel: "y = -x + 3" }] },
      },
      steps: [
        { work: "find where the two lines cross", why: "Points on one line fit only that equation. The crossing is on both." },
        { work: "the crossing is 1 right and 2 up", why: "Count from the center: sideways first, then up." },
        { work: "the solution is (1, 2)", why: "Write the sideways count first, since x always goes first in a pair." },
      ],
      answer: "(1, 2)",
      solved: { lines: [{ rel: "y = x + 1" }, { rel: "y = -x + 3" }], points: [{ x: 1, y: 2 }] },
      check: "Put (1, 2) into both: 1 + 1 = 2, and -1 + 3 = 2. Both give y = 2, so the point is right.",
    },
  ],
  "graphing-inequalities": [
    {
      kind: "Drawing an inequality",
      plan: "Three choices make the picture: where the line goes, whether it is solid or dashed, and which side to shade. We take them in that order.",
      card: {
        type: "numeric",
        prompt: "Graph y < x + 2. Place two points on its line, choose solid or dashed, and shade the side with the solutions.",
        answer: "y < x + 2",
        answerForm: "graph-inequality",
      },
      steps: [
        { work: "the line is y = x + 2: place (0, 2) and (1, 3)", why: "The edge of the shading is the line you get by putting = in place of <." },
        { work: "< leaves the line out, so it is dashed", why: "Points on the line have y equal to x + 2, and equal is not less than." },
        { work: "y is less than the line, so shade below", why: "Smaller y-values are lower on the grid." },
      ],
      answer: "y < x + 2",
      solved: { lines: [{ rel: "y < x + 2", marks: [[0, 2], [1, 3]] }] },
      check: "Test (0, 0), which is in the shading: 0 < 0 + 2 is true, so the right side is shaded.",
    },
  ],
  "systems-inequalities": [
    {
      kind: "Finding the overlap on a graph",
      plan: "Each inequality has its own shading. A solution of the system has to be in both shadings, so we look for the point where they overlap.",
      card: {
        type: "multiple-choice",
        prompt: "The graph shows a system of two inequalities. Which point is a solution of the system?",
        choices: ["A", "B", "C", "D"],
        answer: "B",
        graph: {
          lines: [{ rel: "y > x − 1" }, { rel: "y ≤ -x + 3" }],
          points: [{ x: 5, y: 1, label: "A" }, { x: -2, y: 1, label: "B" }, { x: 2, y: 4, label: "C" }, { x: 1, y: -3, label: "D" }],
        },
      },
      steps: [
        { work: "A is in neither shading", why: "It is below the first line and above the second, so both inequalities are false there." },
        { work: "C is in the first shading only", why: "It is above the second line, outside that shading, so one inequality is false." },
        { work: "D is in the second shading only", why: "It is below the first line, outside that shading, so one inequality is false." },
        { work: "B is where the shadings overlap", why: "Both colors cover B, so both inequalities are true there." },
      ],
      answer: "B",
      check: "B is (-2, 1). First: 1 > -2 − 1 = -3 is true. Second: 1 ≤ 2 + 3 = 5 is true. Both hold, so B is a solution.",
    },
  ],
  "graphing-parabolas": [
    {
      kind: "Drawing a parabola",
      plan: "The equation is in the form y = (x − h)² + k, which shows the vertex. We place the vertex first, then put one more x in to see how the curve opens.",
      card: { type: "numeric", prompt: "Graph y = (x − 1)² − 4. Place the vertex first, then one more point on the curve.", answer: "y = (x − 1)² − 4", answerForm: "graph-parabola" },
      steps: [
        { work: "the vertex is (1, -4)", why: "(x − 1)² is smallest, zero, when x = 1. Then y is the -4 that is left." },
        { work: "x = 2: (2 − 1)² − 4 = 1 − 4 = -3", why: "One step to the side of the vertex is the easiest x to square." },
        { work: "place (2, -3)", why: "With the vertex and one more point, the curve is set. The other side is its mirror image." },
      ],
      answer: "y = (x − 1)² − 4",
      solved: { lines: [{ rel: "y = (x − 1)² − 4", marks: [[1, -4], [2, -3]] }] },
      check: "Try the point (3, 0) on the drawing: (3 − 1)² − 4 = 4 − 4 = 0. It fits, so the curve is right.",
    },
  ],
};
