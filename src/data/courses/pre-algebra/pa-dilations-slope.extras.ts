import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

const BIG = "The copy is larger (an enlargement).";
const SMALL = "The copy is smaller (a reduction).";
const SAME = "The copy is the same size.";
const YES = "Yes, they are similar by angle-angle.";
const NO = "No, their angles do not all match.";
const CANT = "There is no way to tell without side lengths.";
const UP = "It goes up (positive slope).";
const DOWN = "It goes down (negative slope).";
const FLAT = "It stays level (slope 0).";

/**
 * Videos sourced November 23, 2026 the same way as src/data/algebra2/videos.ts:
 * found by a live YouTube search, trusted channel only, oEmbed returned 200
 * with this author, and the watch page carried "playableInEmbed":true with
 * lengthSeconds between 60 and 900 (the duration written here).
 */
export const VIDEOS: CourseVideos = {
  "pa-dilations": {
    id: "pa-dilations-v",
    title: "Dilating points example",
    channel: "Khan Academy",
    duration: "3:07",
    youtubeId: "N0_HfmxdbCg",
  },
  "pa-similar-triangles": {
    id: "pa-similar-triangles-v",
    title: "Similar triangles",
    channel: "Khan Academy",
    duration: "9:34",
    youtubeId: "BI-rtfZVXy0",
  },
  "pa-slope-intro": {
    id: "pa-slope-intro-v",
    title: "Slope from two ordered pairs example 1",
    channel: "Khan Academy",
    duration: "7:12",
    youtubeId: "WkspBxrzuZo",
  },
};

export const extras: CourseExtras = {
  examples: {
    "pa-dilations": [
      {
        kind: "Dilating a point by a whole number",
        plan: "We dilate B(-2, 5) from the origin with scale factor 3. The plan: multiply each coordinate by 3, keeping x first and y second.",
        card: { type: "multiple-choice", prompt: "Point B(-2, 5) is dilated using the origin (0, 0) as the center and a scale factor of 3 (every distance from the center is multiplied by 3). What are the coordinates of its image B′ (the new point)?", answer: "(-6, 15)", choices: ["(-6, 15)", "(1, 8)", "(-6, 5)", "(15, -6)"] },
        steps: [
          { work: "multiply both coordinates by 3", why: "A dilation from the origin makes every point 3 times as far from the origin, in the same direction, which multiplies both coordinates by 3." },
          { work: "x: -2 × 3 = -6", why: "The x-coordinate is negative, and multiplying by a positive scale factor keeps it negative while making it 3 times as big." },
          { work: "y: 5 × 3 = 15", why: "The y-coordinate gets the same scale factor as x, so the point stays on the same line through the origin." },
          { work: "B′ = (-6, 15)", why: "Write the new x first and the new y second, the same order as the original point." },
        ],
        answer: "(-6, 15)",
        check: "Divide back: -6 ÷ 3 = -2 and 15 ÷ 3 = 5, which is B. Both coordinates grew by the same factor, so B′ is on the ray from the origin through B.",
      },
      {
        kind: "Dilating a point by a fraction",
        plan: "We dilate C(6, -9) from the origin with scale factor 2/3. The plan: multiply each coordinate by 2/3, which means divide by 3 and then multiply by 2.",
        card: { type: "multiple-choice", prompt: "Point C(6, -9) is dilated using the origin (0, 0) as the center and a scale factor of 2/3 (every distance from the center is multiplied by 2/3). What are the coordinates of its image C′ (the new point)?", answer: "(4, -6)", choices: ["(4, -6)", "(12, -18)", "(2, -3)", "(4, -9)"] },
        steps: [
          { work: "multiply both coordinates by 2/3", why: "From the origin, a dilation multiplies both coordinates by the scale factor, even when the scale factor is a fraction." },
          { work: "x: 6 × 2/3 = 6 ÷ 3 × 2 = 4", why: "Multiplying by 2/3 is the same as taking a third and then doubling it. A third of 6 is 2, and double that is 4." },
          { work: "y: -9 × 2/3 = -9 ÷ 3 × 2 = -6", why: "A third of -9 is -3, and doubling gives -6. The sign stays negative because 2/3 is positive." },
          { work: "C′ = (4, -6)", why: "The scale factor is less than 1, so the image point is closer to the origin than C was, which fits." },
        ],
        answer: "(4, -6)",
        check: "Multiply back by the flip, 3/2: 4 × 3/2 = 6 and -6 × 3/2 = -9. That returns C(6, -9).",
      },
      {
        kind: "Scale factor from two lengths",
        plan: "A side of 12 inches becomes 9 inches after a dilation. The plan: divide the new copy's length by the original length to get the scale factor.",
        card: { type: "numeric", prompt: "A photo is 12 inches wide. It is resized (a dilation), and the new copy is 9 inches wide. What is the scale factor, the number every length is multiplied by? Write it as a decimal.", answer: 0.75 },
        steps: [
          { work: "scale factor = new length ÷ original length", why: "A dilation multiplies the original length by the scale factor to get the new length, so dividing undoes that and leaves the factor." },
          { work: "9 ÷ 12 = 0.75", why: "9 ÷ 12 is 3/4, which is 0.75 as a decimal, as the question asks." },
          { work: "0.75 is less than 1, and the new side is shorter", why: "A scale factor under 1 shrinks a figure, and 9 inches is shorter than 12 inches, so the answer makes sense." },
        ],
        answer: "0.75",
        check: "Multiply back: 12 × 0.75 = 9, the new copy's length.",
      },
      {
        kind: "Length of a side in the image",
        plan: "A 10 cm side is dilated by 3/2. The plan: multiply 10 by 3/2 to get the image's side.",
        card: { type: "numeric", prompt: "A drawing is 10 cm long. It is resized with a scale factor of 3/2 (every length is multiplied by 3/2). How long is the new copy, in cm?", answer: 15 },
        steps: [
          { work: "image length = 10 × 3/2", why: "Every length in a dilated figure is the original length times the scale factor." },
          { work: "10 × 3/2 = 10 ÷ 2 × 3", why: "Multiplying by 3/2 means halving and then tripling, which keeps the numbers small." },
          { work: "= 15 cm", why: "Half of 10 is 5, and 3 times 5 is 15. The scale factor is more than 1, so the side got longer." },
        ],
        answer: "15",
        check: "Divide back: 15 ÷ 10 = 1.5, which is 3/2, the scale factor we were given.",
      },
      {
        kind: "Enlargement or reduction",
        plan: "We have a scale factor of 5/4 and want to know if the copy is bigger, smaller or the same. The plan: compare 5/4 with 1.",
        card: { type: "multiple-choice", prompt: "A sticker is resized (a dilation) with a scale factor of 5/4 (the number every length is multiplied by). How does the new copy compare with the original?", answer: BIG, choices: [BIG, SMALL, SAME] },
        steps: [
          { work: "compare 5/4 with 1", why: "Multiplying by a number above 1 makes lengths longer, below 1 makes them shorter, and exactly 1 leaves them alone." },
          { work: "5/4 is greater than 1", why: "The top of the fraction, 5, is bigger than the bottom, 4, so 5/4 is more than one whole (it is 1.25)." },
          { work: "every length becomes 1.25 times as long, so the copy is an enlargement", why: "A fraction can still be more than 1. Here each side grows by a quarter of its length." },
        ],
        answer: BIG,
        check: "Try a side of 4: 4 × 5/4 = 5, which is longer than 4. The copy is larger.",
      },
      {
        kind: "Scale factor from a point and its image",
        plan: "K(4, -2) goes to K′(10, -5) in a dilation from the origin. The plan: divide each image coordinate by the matching original coordinate and check both give the same number.",
        card: { type: "numeric", prompt: "A dilation with its center at the origin (0, 0) takes point K(4, -2) to K′(10, -5). What is the scale factor (the number each coordinate is multiplied by)? Write it as a decimal.", answer: 2.5 },
        steps: [
          { work: "image coordinate = scale factor × original coordinate", why: "A dilation from the origin multiplies both coordinates by the scale factor, so dividing undoes it." },
          { work: "x: 10 ÷ 4 = 2.5", why: "Divide the image's x by the original x to see what it was multiplied by." },
          { work: "y: -5 ÷ (-2) = 2.5, the same", why: "The y-coordinates give the same factor, which confirms this is a dilation from the origin with scale factor 2.5." },
        ],
        answer: "2.5",
        check: "Multiply K by 2.5: 4 × 2.5 = 10 and -2 × 2.5 = -5. That is K′(10, -5).",
      },
      {
        kind: "Finding the original point",
        plan: "We know the image M′(-12, 6) and the scale factor 3, and we need M. The plan: undo the dilation by dividing each coordinate by 3.",
        card: { type: "multiple-choice", prompt: "A dilation with its center at the origin (0, 0) and a scale factor of 3 (each coordinate is multiplied by 3) takes point M to M′(-12, 6). What are the coordinates of M?", answer: "(-4, 2)", choices: ["(-4, 2)", "(-36, 18)", "(-15, 3)", "(2, -4)"] },
        steps: [
          { work: "the dilation multiplied each coordinate of M by 3", why: "That is what a dilation from the origin with scale factor 3 does, so M′ is M with both coordinates tripled." },
          { work: "undo it: divide each coordinate of M′ by 3", why: "Division undoes multiplication, so dividing by 3 takes us from the image back to the original point." },
          { work: "x: -12 ÷ 3 = -4; y: 6 ÷ 3 = 2", why: "Dividing by a positive number keeps each sign: x stays negative and y stays positive." },
          { work: "M = (-4, 2)", why: "Write x first and y second, the same order as the image point." },
        ],
        answer: "(-4, 2)",
        check: "Dilate M forward: -4 × 3 = -12 and 2 × 3 = 6. That gives M′(-12, 6).",
      },
    ],

    "pa-similar-triangles": [
      {
        kind: "Similar by angle-angle",
        plan: "Each triangle shows two angles. The plan: find each third angle with the 180° rule, then compare the full sets of three angles.",
        card: { type: "multiple-choice", prompt: "Triangle PQR has angles of 35° and 90°. Triangle XYZ has angles of 55° and 35°. Are the two triangles similar (the same shape, maybe a different size)?", answer: YES, choices: [YES, NO, CANT] },
        steps: [
          { work: "third angle of PQR: 180° − 35° − 90° = 55°", why: "The three angles of any triangle add to 180°, so the missing angle is what is left after the two we know." },
          { work: "third angle of XYZ: 180° − 55° − 35° = 90°", why: "Same rule for the second triangle. Its third angle is the right angle." },
          { work: "PQR: 35°, 90°, 55°; XYZ: 55°, 35°, 90°", why: "Listing all three angles side by side shows that each angle in one triangle has an equal partner in the other." },
          { work: "the angles match, so the triangles are similar", why: "Two pairs of equal angles force the third pair to match too, and that is enough for one triangle to be a scaled copy of the other." },
        ],
        answer: YES,
        check: "Both sets add to 180°: 35 + 90 + 55 = 180 and 55 + 35 + 90 = 180. Same three angles, so the shapes match.",
      },
      {
        kind: "A missing angle in similar triangles",
        plan: "ABC is similar to DEF with C matching F. The plan: angle F equals angle C, and angle C is what is left of 180° after angles A and B.",
        card: { type: "numeric", prompt: "A model sail ABC and real sail DEF are similar (same shape). A matches D, B matches E, C matches F. Angle A is 40° and angle B is 65°. What is the measure of angle F, in degrees?", answer: 75 },
        steps: [
          { work: "angle F matches angle C", why: "Similar triangles have equal matching angles, and the matching list pairs C with F." },
          { work: "angle C = 180° − 40° − 65° = 75°", why: "The angles of triangle ABC add to 180°, so angle C is the part left after angles A and B." },
          { work: "angle F = 75°", why: "Scaling a triangle changes its side lengths, never its angles, so angle F is the same as angle C." },
        ],
        answer: "75",
        check: "Triangle DEF then has 40°, 65° and 75°, and 40 + 65 + 75 = 180.",
      },
      {
        kind: "A missing side with a scale factor",
        plan: "JK and ST are matching sides, so they give the scale factor. The plan: find ST ÷ JK, then multiply KL by it to get TU.",
        card: { type: "numeric", prompt: "A small flag JKL and big flag STU are similar (same shape). J matches S, K matches T, L matches U. JK = 4, KL = 10 and ST = 6. What is TU?", answer: 15 },
        steps: [
          { work: "scale factor from JKL to STU: ST ÷ JK = 6 ÷ 4 = 3/2", why: "JK and ST are matching sides, because J matches S and K matches T. Their ratio is how much every side grows." },
          { work: "TU matches KL, so TU = 10 × 3/2", why: "K matches T and L matches U, so side TU is the partner of KL and gets the same scale factor." },
          { work: "= 15", why: "10 × 3/2 is half of 10, which is 5, times 3." },
        ],
        answer: "15",
        check: "Compare the ratios: TU ÷ KL = 15 ÷ 10 = 1.5 and ST ÷ JK = 6 ÷ 4 = 1.5. They agree.",
      },
      {
        kind: "Heights from shadows",
        plan: "A fence post and a tree cast shadows at the same moment. The plan: the sun makes two similar right triangles, so scale the post's height by how much longer the tree's shadow is.",
        card: { type: "numeric", prompt: "At the same time of day, a 5-foot-tall fence post casts a shadow 2 feet long, and a tree casts a shadow 12 feet long. How tall is the tree, in feet?", answer: 30 },
        steps: [
          { work: "the sun's rays hit both at the same angle, so the triangles are similar", why: "Each object stands straight up (a right angle) and the sun's rays meet the ground at the same angle, so angle-angle makes the triangles similar." },
          { work: "shadow scale factor: 12 ÷ 2 = 6", why: "The tree's shadow is 6 times the post's shadow, so every length of the tree's triangle is 6 times the post's." },
          { work: "tree height = 5 × 6 = 30 feet", why: "Height matches height, so the tree is 6 times as tall as the 5-foot post." },
        ],
        answer: "30",
        check: "Height ÷ shadow should be equal: 5 ÷ 2 = 2.5 and 30 ÷ 12 = 2.5. They match.",
      },
      {
        kind: "Scale factor between similar triangles",
        plan: "RS and UV are matching sides. The plan: the scale factor from RST to UVW is the new side divided by the old side, UV ÷ RS.",
        card: { type: "numeric", prompt: "A toy roof RST and real roof UVW are similar (same shape). R matches U, S matches V, T matches W. RS = 8 and UV = 2. What is the scale factor from RST to UVW (what each side is multiplied by)? Write it as a decimal.", answer: 0.25 },
        steps: [
          { work: "scale factor from RST to UVW = a side of UVW ÷ its match in RST", why: "Going from RST to UVW, each side of RST is multiplied by the scale factor, so new ÷ old gives it." },
          { work: "UV ÷ RS = 2 ÷ 8", why: "R matches U and S matches V, so UV is the partner of RS." },
          { work: "= 0.25", why: "2 ÷ 8 is 1/4, which is 0.25. It is less than 1 because UVW is the smaller triangle." },
        ],
        answer: "0.25",
        check: "Multiply back: 8 × 0.25 = 2, which is UV.",
      },
      {
        kind: "A parallel line inside a triangle",
        plan: "DE is parallel to BC, which cuts off a small triangle ADE inside ABC. The plan: show the triangles are similar, get the scale factor from AB and AD, then scale DE up to BC.",
        card: { type: "numeric", prompt: "In triangle ABC, point D is on side AB and point E is on side AC, so that DE is parallel to BC. AD = 3, AB = 9 and DE = 4. What is BC?", answer: 12 },
        steps: [
          { work: "triangle ADE is similar to triangle ABC by angle-angle", why: "Both triangles share angle A, and because DE is parallel to BC, angle ADE equals angle ABC. Two equal angles make them similar." },
          { work: "scale factor from ADE to ABC: AB ÷ AD = 9 ÷ 3 = 3", why: "AD and AB are matching sides, the short and the full side from A. Use the whole side AB, not just the piece DB." },
          { work: "BC = DE × 3 = 4 × 3 = 12", why: "BC is the partner of DE in the big triangle, so it gets the same scale factor." },
        ],
        answer: "12",
        check: "The ratios agree: BC ÷ DE = 12 ÷ 4 = 3 and AB ÷ AD = 9 ÷ 3 = 3.",
      },
    ],

    "pa-slope-intro": [
      {
        kind: "A whole-number slope",
        plan: "We need the slope through (-2, 7) and (1, -2). The plan: find the change in y and the change in x in the same order, then divide.",
        card: { type: "numeric", prompt: "A zip line, drawn on a grid in meters, passes through (-2, 7) and (1, -2). What is its slope (meters up for each meter across, negative if it goes down)?", answer: -3 },
        steps: [
          { work: "rise = change in y: -2 − 7 = -9", why: "Start at the first point and end at the second. The y-value drops from 7 to -2, a change of -9." },
          { work: "run = change in x: 1 − (-2) = 3", why: "Use the same order for x: second point minus first. Subtracting -2 is the same as adding 2." },
          { work: "slope = rise ÷ run = -9 ÷ 3 = -3", why: "Slope is how much y changes for each 1 step in x. A negative slope means the line goes down to the right." },
        ],
        answer: "-3",
        check: "Start at (-2, 7) and take 3 steps right with slope -3: y changes by -3 × 3 = -9, landing at (1, -2).",
      },
      {
        kind: "A fraction slope",
        plan: "We need the slope through (2, 1) and (7, 4) as a fraction. The plan: rise over run, then make sure the fraction is in lowest terms.",
        card: { type: "multiple-choice", prompt: "A hiking trail, drawn on a grid in meters, passes through (2, 1) and (7, 4). What is its slope (meters up for each meter across, negative if it goes down)? Choose the fraction in lowest terms.", answer: "3/5", choices: ["3/5", "5/3", "-3/5", "5/9"] },
        steps: [
          { work: "rise = change in y: 4 − 1 = 3", why: "Going from the first point to the second, y goes up by 3." },
          { work: "run = change in x: 7 − 2 = 5", why: "In the same order, x goes up by 5." },
          { work: "slope = rise ÷ run = 3 ÷ 5 = 3/5", why: "Rise goes on top. 3 and 5 share no factor other than 1, so 3/5 is already in lowest terms." },
        ],
        answer: "3/5",
        check: "Go 5 right from (2, 1) with slope 3/5: y rises 3/5 × 5 = 3, reaching (7, 4).",
      },
      {
        kind: "A decimal slope",
        plan: "We need the slope through (-3, 4) and (1, 2) as a decimal. The plan: rise over run, then turn the result into a decimal.",
        card: { type: "numeric", prompt: "A ski run, drawn on a grid in meters, passes through (-3, 4) and (1, 2). What is its slope (meters up for each meter across, negative if it goes down)? Write it as a decimal.", answer: -0.5 },
        steps: [
          { work: "rise = change in y: 2 − 4 = -2", why: "From the first point to the second, y falls by 2, so the rise is negative." },
          { work: "run = change in x: 1 − (-3) = 4", why: "In the same order, x goes from -3 to 1, an increase of 4." },
          { work: "slope = rise ÷ run = -2 ÷ 4 = -0.5", why: "-2 ÷ 4 is -1/2, which is -0.5 as a decimal. The line falls half a unit for every unit to the right." },
        ],
        answer: "-0.5",
        check: "Go 4 right from (-3, 4): y changes by -0.5 × 4 = -2, landing on (1, 2).",
      },
      {
        kind: "Slope triangles on one line",
        plan: "Two slope triangles sit on the same line. The plan: use the first triangle to get the slope, then scale it to the second triangle's horizontal side.",
        card: { type: "numeric", prompt: "Two slope triangles (right triangles) sit on one rising line. The first has a vertical side of 2 and a horizontal side of 5. The second has a horizontal side of 15. How long is its vertical side?", answer: 6 },
        steps: [
          { work: "slope triangles on one line are similar", why: "Both have a right angle and both meet the line at the same angle, so angle-angle makes them similar, and vertical ÷ horizontal is the same." },
          { work: "slope = 2 ÷ 5 = 2/5", why: "The first triangle shows the line rises 2 for every 5 across." },
          { work: "vertical side = 15 × 2/5 = 6", why: "The second triangle runs 15 across, which is 3 groups of 5, so it rises 3 groups of 2." },
        ],
        answer: "6",
        check: "Both triangles give the same slope: 2 ÷ 5 = 0.4 and 6 ÷ 15 = 0.4.",
      },
      {
        kind: "A missing coordinate from the slope",
        plan: "We know a point, the slope and the x of a second point. The plan: find the run, multiply by the slope to get the rise, and add it to the first y.",
        card: { type: "numeric", prompt: "A line has a slope of 2 (how steep it is: rise ÷ run) and passes through (3, -1). The point (7, y) is also on the line. What is y?", answer: 7 },
        steps: [
          { work: "run: 7 − 3 = 4", why: "Moving from x = 3 to x = 7 is 4 steps to the right." },
          { work: "rise = slope × run = 2 × 4 = 8", why: "A slope of 2 means y goes up 2 for each step right, so 4 steps raise it by 8." },
          { work: "y = -1 + 8 = 7", why: "Start at the first point's y, which is -1, and add the rise." },
        ],
        answer: "7",
        check: "Slope through (3, -1) and (7, 7): (7 − (-1)) ÷ (7 − 3) = 8 ÷ 4 = 2, the slope we were given.",
      },
      {
        kind: "Up, down or level",
        plan: "We want to know which way the line through (4, -3) and (-2, 5) heads. The plan: read the points from left to right and see whether y rises or falls.",
        card: { type: "multiple-choice", prompt: "A bike path, drawn on a grid, passes through (4, -3) and (-2, 5). Going from left to right, what does it do?", answer: DOWN, choices: [UP, DOWN, FLAT] },
        steps: [
          { work: "left to right: start at (-2, 5) and move to (4, -3)", why: "The point with the smaller x is on the left. The points were listed right to left, so we swap the order." },
          { work: "y changes by -3 − 5 = -8 while x increases", why: "Going right, y drops from 5 to -3." },
          { work: "y decreases, so the line goes down and the slope is negative", why: "A line that falls as you read it left to right has a negative slope; here it is -8 ÷ 6, or -4/3." },
        ],
        answer: DOWN,
        check: "Compute the slope in the given order: (5 − (-3)) ÷ (-2 − 4) = 8 ÷ (-6), which is negative. Same answer.",
      },
      {
        kind: "Slope from a move along the line",
        plan: "We go 4 right and 3 down between two points. The plan: right is a positive run, down is a negative rise, and slope is rise ÷ run.",
        card: { type: "numeric", prompt: "A ski run goes 4 meters across and drops 3 meters. What is its slope (meters up for each meter across, negative if it goes down)? Write it as a decimal.", answer: -0.75 },
        steps: [
          { work: "rise = -3 (down is negative), run = 4 (right is positive)", why: "Slope measures change in y for change in x, with signs. Going down makes y smaller, so the rise is -3." },
          { work: "slope = rise ÷ run = -3 ÷ 4", why: "Rise goes on top and run on the bottom." },
          { work: "= -0.75", why: "-3 ÷ 4 is -3/4, which is -0.75 as a decimal." },
        ],
        answer: "-0.75",
        check: "Move 4 right with slope -0.75: y changes by -0.75 × 4 = -3, which is 3 down.",
      },
    ],
  },

  ideas: {
    "pa-dilations": {
      idea: "A dilation is a resize. Pick a center point and a scale factor, then move every point along the line from the center so its distance gets multiplied by the scale factor. A factor of 2 doubles every distance and every side; a factor of 1/2 halves them. When the center is the origin, you just multiply both coordinates by the scale factor.",
      everyday: "Zooming a photo on your phone is a dilation: pinch out and everything gets bigger by the same factor, so faces keep their shape and nothing gets stretched sideways.",
      picture: {
        kind: "figure",
        width: 32,
        height: 22,
        polygons: [
          { points: [[10, 4], [16, 4], [10, 12]], vertices: ["A", "B", "C"], sides: ["6", null, "8"] },
          { points: [[18, 4], [30, 4], [18, 20]], vertices: ["A′", "B′", "C′"], sides: ["12", null, "16"], dashed: true },
        ],
        segments: [{ from: [2, 4], to: [18, 20], dashed: true }],
        points: [{ at: [2, 4], label: "center O" }],
      },
      caption: "Scale factor 2 from O: C′ is twice as far from O as C, and every side of the image is twice the matching side, 6 to 12 and 8 to 16.",
      why: [
        "Every distance from the center is multiplied by the same number, so the shape stays the same and only its size changes.",
        "From the origin, a point's coordinates are its distances across and up, so multiplying both by the scale factor dilates it.",
      ],
    },
    "pa-similar-triangles": {
      idea: "Two figures are similar when one is a scaled copy of the other: same angles, sides all multiplied by one scale factor. For triangles there is a shortcut. If two angles of one triangle equal two angles of another, the third angles match too, since every triangle's angles add to 180°, and the triangles are similar. Then any pair of matching sides tells you the scale factor.",
      everyday: "You cannot climb a tall tree to measure it. On a sunny day, measure your own shadow and the tree's shadow: the sun makes two similar triangles, so the tree is as many times taller as its shadow is longer.",
      picture: {
        kind: "figure",
        width: 26,
        height: 24,
        polygons: [
          { points: [[2, 2], [5, 2], [2, 7]], sides: ["3 ft", null, "5 ft"] },
          { points: [[12, 2], [24, 2], [12, 22]], sides: ["12 ft", null, "20 ft"] },
        ],
        angles: [
          { at: [2, 2], from: [5, 2], to: [2, 7], right: true },
          { at: [12, 2], from: [24, 2], to: [12, 22], right: true },
          { at: [5, 2], from: [2, 2], to: [2, 7], label: "sun angle" },
          { at: [24, 2], from: [12, 2], to: [12, 22], label: "sun angle" },
        ],
        notes: [
          { at: [1, 8], text: "person" },
          { at: [12, 23], text: "tree" },
        ],
      },
      caption: "Same right angle, same sun angle, so the triangles are similar. The tree's shadow is 4 times the person's, so the tree is 4 times as tall: 5 × 4 = 20 ft.",
      why: [
        "Angles add to 180° in every triangle, so two matching angles force the third to match.",
        "Matching angles mean one triangle is a dilation of the other, so all matching sides share one scale factor.",
      ],
    },
    "pa-slope-intro": {
      idea: "Slope tells you how steep a line is: how much it goes up (or down) for each step to the right. Pick any two points on the line, find the rise (change in y) and the run (change in x), and divide rise by run. A line going down to the right has a negative slope, and a flat line has slope 0. It does not matter which two points you pick: you always get the same number.",
      everyday: "A ramp that rises 1 foot for every 12 feet across has a slope of 1/12. Building codes use exactly this ratio to decide whether a wheelchair ramp is gentle enough.",
      picture: {
        kind: "figure",
        width: 20,
        height: 12,
        segments: [{ from: [0, 1], to: [20, 11] }],
        polygons: [
          { points: [[2, 2], [6, 2], [6, 4]], sides: ["4", "2", null], fill: true },
          { points: [[8, 5], [14, 5], [14, 8]], sides: ["6", "3", null], fill: true },
        ],
        angles: [
          { at: [6, 2], from: [2, 2], to: [6, 4], right: true },
          { at: [14, 5], from: [8, 5], to: [14, 8], right: true },
        ],
      },
      caption: "Two slope triangles on one line: 2 up for 4 across, and 3 up for 6 across. Both give rise ÷ run = 1/2, the slope of the line.",
      why: [
        "Any two slope triangles on one line have a right angle and the same angle with the line, so they are similar.",
        "Similar triangles keep the ratio of matching sides, so rise ÷ run is the same for every pair of points.",
      ],
    },
  },

  rules: {
    "pa-dilations": [
      { rule: "Dilating from the origin: multiply both coordinates by the scale factor.", example: "(5, -3) with scale factor 10 → (50, -30)" },
      { rule: "Scale factor = image length ÷ original length.", example: "A 30 m side that becomes 6 m: 6 ÷ 30 = 0.2" },
      { rule: "Scale factor more than 1 enlarges, less than 1 reduces, exactly 1 keeps the size.", example: "7/8 is less than 1, so the image is smaller" },
    ],
    "pa-similar-triangles": [
      { rule: "Two pairs of equal angles are enough: the triangles are similar (angle-angle).", example: "10° and 80° in one, 90° and 10° in the other: both sets are 10°, 80°, 90°" },
      { rule: "Matching angles of similar triangles are equal; matching sides all share one scale factor.", example: "Sides 7 and 21 match, so every side of the big one is 3 times as long" },
      { rule: "Set up height ÷ shadow for both objects: the sun makes the two triangles similar.", example: "A 1 m stick with a 2 m shadow and a 40 m shadow → height 20 m" },
    ],
    "pa-slope-intro": [
      { rule: "Slope = rise ÷ run = (change in y) ÷ (change in x), subtracting in the same order.", example: "(0, 0) to (10, 30): 30 ÷ 10 = 3" },
      { rule: "Going down to the right means a negative slope; a level line has slope 0.", example: "(20, 9) to (30, 9): rise 0, so slope 0" },
      { rule: "Every slope triangle on one line gives the same rise ÷ run, because they are similar.", example: "1 up for 3 across and 10 up for 30 across: both 1/3" },
    ],
  },

  standards: {
    "pa-dilations": ["8.G.A.3"],
    "pa-similar-triangles": ["8.G.A.4", "8.G.A.5"],
    "pa-slope-intro": ["8.EE.B.6"],
  },

  standardDefs: [
    ["8.G.A.3", "Describe what dilations, translations, rotations and reflections do to two-dimensional figures, using coordinates."],
    ["8.G.A.4", "Understand that a figure is similar to another when a sequence of rotations, reflections, translations and dilations takes one onto the other."],
    ["8.G.A.5", "Use informal arguments about the angle sum of a triangle, angles made by parallel lines and transversals, and the angle-angle criterion for similar triangles."],
    ["8.EE.B.6", "Use similar triangles to explain why the slope is the same between any two points on a non-vertical line, and write y = mx and y = mx + b."],
  ],

  calculator: { withheld: ["pa-dilations", "pa-similar-triangles", "pa-slope-intro"] },
};
