import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/**
 * Geometry, Solid Geometry: worked examples (one per kind of practice card,
 * each card in the generator's exact words so the checker solves it), the
 * "Get the idea" pictures, rules, standards and the calculator choice.
 */
export const extras: CourseExtras = {
  examples: {
    "geo-cross-sections": [
      {
        kind: "Slicing a solid",
        plan: "A cylinder is cut straight down through the middle of its top and bottom. The plan: trace the edge of the cut around the solid and name the flat shape it makes.",
        card: {
          type: "multiple-choice",
          prompt: "A candle shaped like a cylinder, with radius 3 centimeters and height 10 centimeters, is cut straight down through the center of its top and its bottom. What shape is the cross section (the flat face of the cut)?",
          answer: "rectangle",
          choices: ["rectangle", "circle", "triangle", "ellipse"],
        },
        steps: [
          { work: "Across the top: a diameter, 6 centimeters long", why: "The cut passes through the center of the top circle, so it crosses the top along a diameter, twice the radius." },
          { work: "Across the bottom: another diameter, 6 centimeters long", why: "The bottom is a matching circle, and the cut goes through its center too, so the bottom edge of the cut matches the top." },
          { work: "Down each side: a straight line 10 centimeters long", why: "A cylinder's side goes straight up, so where the cut meets it the edge is a straight line as tall as the cylinder." },
          { work: "6 by 10 with four right angles: a rectangle", why: "Two sides of 6 and two of 10 meet at right angles, and 6 is not 10, so the shape is a rectangle and not a square." },
        ],
        answer: "rectangle",
        check: "Compare with a cut parallel to the base: that one gives a circle. Only a cut that goes straight down through a cylinder can have straight sides, so rectangle fits.",
      },
      {
        kind: "Spinning a flat shape",
        plan: "A right triangle spins around one of its legs. The plan: follow what each side sweeps out during a full turn, then name the solid.",
        card: {
          type: "multiple-choice",
          prompt: "A right triangle with legs 5 inches and 12 inches is spun all the way around the leg that is 12 inches long. What solid does it make?",
          answer: "cone",
          choices: ["cone", "cylinder", "sphere", "square pyramid"],
        },
        steps: [
          { work: "The 12 inch leg stays on the line: the height", why: "The leg on the spin line does not move, so it becomes the line through the middle of the solid, its height." },
          { work: "The 5 inch leg sweeps a flat circle of radius 5", why: "The other leg sticks straight out from the line, so spinning it sweeps a flat disk: the base." },
          { work: "The slanted side sweeps from the base edge up to one point", why: "The slanted side starts at the edge of the base and ends on the spin line, so it closes in to a single point at the top." },
          { work: "Round base, closing to a point: a cone", why: "A circle for a base and a side that narrows to a tip is exactly what a cone is." },
        ],
        answer: "cone",
        check: "A rectangle spun the same way keeps its far side the same distance from the line and makes a cylinder. The slanted side is what turns this one into a cone.",
      },
      {
        kind: "Which solid gives both shapes",
        plan: "We need one solid that can be cut into a circle and also into a triangle. The plan: ask what kind of solid each shape needs, then find the one that has both.",
        card: {
          type: "multiple-choice",
          prompt: "Which solid can show both a circle and a triangle as cross sections (flat faces of a cut) when you cut it different ways?",
          answer: "cone",
          choices: ["cone", "cylinder", "square pyramid", "sphere"],
        },
        steps: [
          { work: "A circle needs a round base, cut parallel to it", why: "A slice parallel to a base copies the base, so only a solid with a round base or a round shape gives a circle." },
          { work: "A triangle needs a tip, cut straight down through it", why: "A cut through a single top point has two sides that meet there, and the base gives the third side." },
          { work: "Round base and a tip: a cone", why: "A cylinder has no tip, a square pyramid has no round base, and a sphere only gives circles. A cone has both." },
        ],
        answer: "cone",
        check: "Slice a cone parallel to its base for a circle, and straight down through its tip for a triangle. Both cuts work on the same cone.",
      },
    ],
    "geo-volume": [
      {
        kind: "A triangular prism",
        plan: "A tent is a triangular prism. The plan: find the area of one triangle end, which is the base, then multiply by the length of the tent.",
        card: { type: "numeric", prompt: "A tent is a triangular prism 10 feet long. Each triangle end has a base of 8 feet and a height of 6 feet. What is its volume (the space it takes up) in cubic feet?", answer: 240 },
        steps: [
          { work: "B = 1/2 × 8 × 6 = 24 square feet", why: "The base of this prism is the triangle end, and a triangle's area is half of base times height." },
          { work: "V = B × length = 24 × 10", why: "A prism is the same triangle stacked all the way along, so its volume is the base area times the length." },
          { work: "V = 240 cubic feet", why: "24 times 10 is 240, and multiplying square feet by feet gives cubic feet." },
        ],
        answer: "240",
        check: "A box 8 by 6 by 10 holds 480 cubic feet. The tent is half of that box cut on a slant, and half of 480 is 240.",
      },
      {
        kind: "A pyramid",
        plan: "A pyramid has a 9 by 4 base and a height of 7. The plan: find the base area, multiply by the height, then take one third.",
        card: { type: "numeric", prompt: "A glass paperweight is a pyramid with a rectangular base 9 centimeters by 4 centimeters and a height of 7 centimeters. What is its volume (the space it takes up) in cubic centimeters?", answer: 84 },
        steps: [
          { work: "B = 9 × 4 = 36 square centimeters", why: "The base is a rectangle, so its area is length times width." },
          { work: "V = 1/3 × B × h = 1/3 × 36 × 7", why: "A pyramid fills one third of the prism with the same base and height, so we take one third of B × h." },
          { work: "36 × 7 = 252, and 252 ÷ 3 = 84", why: "Multiply first, then divide by 3. The answer is 84 cubic centimeters." },
        ],
        answer: "84",
        check: "The matching prism holds 9 × 4 × 7 = 252 cubic centimeters. Three pyramids of 84 fill it: 3 × 84 = 252.",
      },
      {
        kind: "A cylinder with 3.14",
        plan: "A soup can is a cylinder, and we know its diameter. The plan: halve the diameter for the radius, find the circle's area with 3.14, multiply by the height, then round.",
        card: {
          type: "numeric",
          prompt: "A soup can is a cylinder with a diameter of 8 centimeters and a height of 11 centimeters. What is its volume (the space it takes up) in cubic centimeters? Use 3.14 for π and round to the nearest tenth.",
          answer: 552.6,
          decimalPlaces: 1,
        },
        steps: [
          { work: "r = 8 ÷ 2 = 4 centimeters", why: "The formula uses the radius, which is half of the diameter." },
          { work: "B = 3.14 × 4² = 3.14 × 16 = 50.24 square centimeters", why: "The base is a circle, and a circle's area is π times the radius squared." },
          { work: "V = 50.24 × 11 = 552.64", why: "A cylinder is the same circle stacked all the way up, so multiply the base area by the height." },
          { work: "V ≈ 552.6 cubic centimeters", why: "The hundredths digit is 4, which is less than 5, so the tenths digit stays 6." },
        ],
        answer: "552.6",
        check: "A box 8 by 8 by 11 around the can holds 704. A circle fills about 0.785 of its square, and 0.785 × 704 is about 552.6.",
      },
      {
        kind: "A cone in terms of π",
        plan: "A cone has radius 3 and height 4, and the slant height 5 is given too. The plan: use the straight-up height in V = 1/3 × π r² × h and keep π as a symbol.",
        card: {
          type: "multiple-choice",
          prompt: "A pile of gravel is a cone with radius 3 meters and height 4 meters. Its slanted side is 5 meters long. What is its volume (the space it takes up) in cubic meters? Leave your answer in terms of π.",
          answer: "12π",
          choices: ["12π", "36π", "15π", "4π"],
        },
        steps: [
          { work: "B = π × 3² = 9π square meters", why: "The base is a circle with radius 3, so its area is π times 3 squared." },
          { work: "V = 1/3 × 9π × 4", why: "A cone holds one third of the cylinder with the same base. The height is the 4 meters straight up, not the slant height along the side." },
          { work: "9 × 4 = 36, and 36 ÷ 3 = 12, so V = 12π", why: "Work with the number in front of π and leave π as it is." },
        ],
        answer: "12π",
        check: "The cylinder with the same base and height holds 9π × 4 = 36π, and one third of 36π is 12π.",
      },
      {
        kind: "A missing height",
        plan: "We know the cylinder's volume, 245π, and its radius, 7. The plan: find the base area, then divide the volume by it to get the height.",
        card: { type: "numeric", prompt: "An oil drum holds 245π cubic inches and has a radius of 7 inches. How tall is it, in inches?", answer: 5 },
        steps: [
          { work: "B = π × 7² = 49π square inches", why: "The base is a circle, so its area is π times the radius squared." },
          { work: "V = B × h, so h = 245π ÷ 49π", why: "Volume is base area times height, so dividing the volume by the base area undoes the multiplying." },
          { work: "h = 5 inches", why: "The π on top and bottom cancel, and 245 ÷ 49 = 5." },
        ],
        answer: "5",
        check: "Put it back: π × 7² × 5 = 49π × 5 = 245π, the volume we were given.",
      },
      {
        kind: "A slanted solid (Cavalieri)",
        plan: "Two cones share a base area and a height, and one leans over. The plan: use Cavalieri's principle, then the cone formula with the straight-up height.",
        card: {
          type: "numeric",
          prompt: "Two glass cones, one straight and one leaning, each have a base area of 20 square centimeters and a height of 9 centimeters. The leaning one's slanted side is 12 centimeters. What is its volume in cubic centimeters?",
          answer: 60,
        },
        steps: [
          { work: "At every height, slices of A and B have the same area", why: "Both cones start from the same base area and shrink to a point over the same height, so the slices match level by level." },
          { work: "Same slices, same volume: V(B) = V(A)", why: "Cavalieri's principle: solids whose slices match at every height hold the same amount. Leaning over moves the slices, it does not change them." },
          { work: "V = 1/3 × 20 × 9 = 60 cubic centimeters", why: "Use the height straight up, 9. The slanted side, 12, is longer and is not the height." },
        ],
        answer: "60",
        check: "Picture a stack of coins pushed sideways: the same coins, so the same volume. The straight cone holds 1/3 × 20 × 9 = 60, and so does the slanted one.",
      },
      {
        kind: "Scaling a solid",
        plan: "Every length of a cone doubles. The plan: volume uses three lengths, so it grows by the scale factor three times over.",
        card: { type: "numeric", prompt: "A paper cup has a volume of 15 cubic centimeters. A bigger one is made with every length 2 times as long. What is the volume of the bigger one in cubic centimeters?", answer: 120 },
        steps: [
          { work: "Volume multiplies three lengths: two across the base and the height", why: "The base area uses two lengths and the height is the third, so all three are inside the volume." },
          { work: "2 × 2 × 2 = 8, so the volume is 8 times as big", why: "Each of the three lengths doubles, so each one multiplies the volume by 2." },
          { work: "15 × 8 = 120 cubic centimeters", why: "Multiply the old volume by the factor of 8." },
        ],
        answer: "120",
        check: "Try a 1 by 1 by 1 cube: doubling every edge makes it 2 by 2 by 2, which holds 8 small cubes. Volume grows 8 times, as we used.",
      },
      {
        kind: "Cone and cylinder together",
        plan: "A cone and a cylinder share a base and a height, and we know the cylinder. The plan: the cone holds one third of the cylinder.",
        card: { type: "numeric", prompt: "A tin can (a cylinder) and a paper cup (a cone) have the same base and the same height. The tin can has a volume of 54 cubic centimeters. What is the volume of the paper cup in cubic centimeters?", answer: 18 },
        steps: [
          { work: "The cone comes to a point, so it holds less", why: "The two start with the same base, and the cone narrows all the way up while the cylinder stays wide." },
          { work: "V(cone) = 1/3 × V(cylinder)", why: "The cone formula is 1/3 × B × h and the cylinder formula is B × h, with the same B and h." },
          { work: "54 ÷ 3 = 18 cubic centimeters", why: "Take one third of the cylinder's volume." },
        ],
        answer: "18",
        check: "Three cones of 18 fill the cylinder: 3 × 18 = 54.",
      },
    ],
    "geo-spheres-density": [
      {
        kind: "A sphere in terms of π",
        plan: "A ball has radius 9. The plan: cube the radius, multiply by 4/3, and keep π as a symbol.",
        card: {
          type: "multiple-choice",
          prompt: "A ball has a radius of 9 inches. What is its volume (the space it takes up) in cubic inches? Leave your answer in terms of π.",
          answer: "972π",
          choices: ["972π", "729π", "324π", "108π"],
        },
        steps: [
          { work: "r³ = 9 × 9 × 9 = 729", why: "The sphere formula uses the radius cubed, the radius three times, because volume needs three lengths." },
          { work: "V = 4/3 × π × 729", why: "The volume of a sphere is 4/3 × π r³." },
          { work: "4 × 729 = 2916, and 2916 ÷ 3 = 972, so V = 972π", why: "Multiplying by 4/3 means multiply by 4 and divide by 3. π stays as a symbol." },
        ],
        answer: "972π",
        check: "The cylinder that fits around the ball is 9 wide in radius and 18 tall: π × 81 × 18 = 1458π. A sphere is 2/3 of it, and 2/3 of 1458 is 972.",
      },
      {
        kind: "A hemisphere with 3.14",
        plan: "A bowl is half of a sphere with radius 5. The plan: use 2/3 × π r³, which is half of 4/3 × π r³, with 3.14 for π, then round.",
        card: {
          type: "numeric",
          prompt: "A mixing bowl shaped like a hemisphere (half of a sphere) has a radius of 5 inches. What is its volume (the space it takes up) in cubic inches? Use 3.14 for π and round to the nearest tenth.",
          answer: 261.7,
          decimalPlaces: 1,
        },
        steps: [
          { work: "r³ = 5³ = 125", why: "Cube the radius first, since the formula uses r³." },
          { work: "V = 2/3 × 3.14 × 125 = 261.666...", why: "Half of 4/3 is 2/3, so a hemisphere holds 2/3 × π r³." },
          { work: "V ≈ 261.7 cubic inches", why: "The hundredths digit is 6, which is 5 or more, so the tenths digit goes up from 6 to 7." },
        ],
        answer: "261.7",
        check: "The whole ball would be 4/3 × 3.14 × 125, about 523.3, and half of that is about 261.7.",
      },
      {
        kind: "A composite solid",
        plan: "An ice cream cone is a cone with half a sphere of ice cream on top. The plan: find each part's volume in terms of π and add them.",
        card: {
          type: "multiple-choice",
          prompt: "An ice cream cone (radius 3 centimeters, height 10 centimeters) is full of ice cream, with a half sphere of ice cream on top. What is the total volume of ice cream in cubic centimeters? Leave your answer in terms of π.",
          answer: "48π",
          choices: ["48π", "66π", "30π", "108π"],
        },
        steps: [
          { work: "Cone: 1/3 × π × 3² × 10 = 30π", why: "The cone part uses 1/3 × π r² h: 9 × 10 = 90, and one third of 90 is 30." },
          { work: "Hemisphere: 2/3 × π × 3³ = 18π", why: "The top is half a sphere, so it uses 2/3 × π r³: 27 times 2/3 is 18." },
          { work: "Total: 30π + 18π = 48π", why: "The ice cream fills both parts, so add their volumes." },
        ],
        answer: "48π",
        check: "A full sphere on top would add 36π, giving 66π. Only half a sphere sits on the cone, which is 18π, so 48π is right.",
      },
      {
        kind: "The radius from the volume",
        plan: "We know a sphere's volume, 288π, and want its radius. The plan: undo the formula step by step, ending with a cube root.",
        card: { type: "numeric", prompt: "A ball has a volume of 288π cubic centimeters. What is its radius in centimeters?", answer: 6 },
        steps: [
          { work: "4/3 × π r³ = 288π, so 4/3 × r³ = 288", why: "Divide both sides by π, which is on both sides." },
          { work: "r³ = 288 × 3/4 = 216", why: "To undo multiplying by 4/3, multiply by its flip, 3/4." },
          { work: "6 × 6 × 6 = 216, so r = 6 centimeters", why: "r³ is 216, so r is the number that times itself three times gives 216." },
        ],
        answer: "6",
        check: "Put it back: 4/3 × π × 6³ = 4/3 × 216π = 288π.",
      },
      {
        kind: "Density from mass and size",
        plan: "We know the block's mass and its three lengths. The plan: find the volume, then divide the mass by it.",
        card: {
          type: "numeric",
          prompt: "A lab block of unknown material is a rectangular prism 5 centimeters by 3 centimeters by 2 centimeters. Its mass is 270 grams. What is its density (the mass in each cubic centimeter), in grams per cubic centimeter?",
          answer: 9,
        },
        steps: [
          { work: "V = 5 × 3 × 2 = 30 cubic centimeters", why: "The block is a rectangular prism, so its volume is length times width times height." },
          { work: "density = mass ÷ volume = 270 ÷ 30", why: "Density tells how many grams are packed into each cubic centimeter, so share the mass out over the volume." },
          { work: "density = 9 grams per cubic centimeter", why: "270 ÷ 30 = 9, and grams over cubic centimeters gives the unit." },
        ],
        answer: "9",
        check: "Each of the 30 cubic centimeters holds 9 grams, and 30 × 9 = 270 grams, the mass we were given.",
      },
      {
        kind: "Mass from density",
        plan: "A ball has a known density and radius. The plan: find the ball's volume with 3.14, then multiply by the density to get its mass.",
        card: {
          type: "numeric",
          prompt: "A ball is made of a material with a density of 3 grams per cubic centimeter, and its radius is 2 centimeters. What is its mass in grams? Use 3.14 for π and round to the nearest tenth.",
          answer: 100.5,
          decimalPlaces: 1,
        },
        steps: [
          { work: "V = 4/3 × 3.14 × 2³ = 4/3 × 3.14 × 8 = 33.4933... cubic centimeters", why: "The ball is a sphere, so its volume is 4/3 × π r³ with r = 2." },
          { work: "mass = 3 × 33.4933... = 100.48", why: "Each cubic centimeter has a mass of 3 grams, so multiply the volume by 3. Keep all the digits until the end." },
          { work: "mass ≈ 100.5 grams", why: "The hundredths digit is 8, which is 5 or more, so the tenths digit goes up from 4 to 5." },
        ],
        answer: "100.5",
        check: "Divide back: 100.48 ÷ 33.49 is about 3, the density we were given.",
      },
      {
        kind: "Population density",
        plan: "We know how many people live in a made-up town and its size. The plan: find the area of the land, then divide the people by it.",
        card: {
          type: "numeric",
          prompt: "In a made-up town called Fox Ridge, 5600 people live on a rectangle of land 4 miles by 7 miles. What is the population density (the people on each square mile), in people per square mile?",
          answer: 200,
        },
        steps: [
          { work: "area = 4 × 7 = 28 square miles", why: "The land is a rectangle, so its area is length times width." },
          { work: "density = 5600 ÷ 28", why: "Population density shares the people out over the area: people per square mile." },
          { work: "density = 200 people per square mile", why: "5600 ÷ 28 = 200, so on average each square mile holds 200 people." },
        ],
        answer: "200",
        check: "28 square miles with 200 people on each is 28 × 200 = 5600 people, the number we started with.",
      },
    ],
  },

  ideas: {
    "geo-cross-sections": {
      idea: "A cross section is the flat face a single straight cut leaves on a solid. Its shape depends on the solid and on how the cut is turned. A cut parallel to the base copies the base. A tilted cut gets one side for each flat face it crosses, and a curved edge where it crosses a curved side. Spinning a flat shape around a line works the other way: each point sweeps a circle, and together they build a solid.",
      everyday: "Slice a carrot straight across and you get circles. Slice it on a long slant and you get ovals, like the pieces in a stir fry.",
      picture: {
        kind: "figure",
        width: 100,
        height: 60,
        polygons: [{ points: [[10, 5], [50, 5], [30, 55]] }],
        segments: [{ from: [18, 25], to: [42, 25], dashed: true }],
        circles: [{ center: [78, 30], r: 12, fill: true }],
        notes: [
          { at: [44, 28], text: "cut" },
          { at: [70, 50], text: "cross section" },
        ],
      },
      caption: "Seen from the side, a cone is a triangle. The dashed cut runs parallel to the base, so the face it leaves is a circle, a smaller copy of the base.",
      why: [
        "A cut parallel to a base meets the solid exactly where a copy of the base would sit, so it has the base's shape.",
        "Each flat face a cut crosses adds one straight side, so counting faces counts sides.",
        "Spinning keeps every point the same distance from the line, so straight sides sweep tubes or cones and curves sweep balls.",
      ],
    },
    "geo-volume": {
      idea: "Volume counts how many unit cubes fit inside a solid. For a prism or a cylinder, one layer holds B cubes, the base area, and there are h layers, so V = B × h. A pyramid or a cone with the same base and height narrows to a point and holds exactly one third as much. Leaning a solid over does not change its volume when every slice keeps its area.",
      everyday: "Fill a cone-shaped paper cup with water and pour it into a cylinder cup with the same top and height: it takes three cupfuls to fill it.",
      picture: {
        kind: "figure",
        width: 100,
        height: 60,
        polygons: [
          { points: [[5, 10], [40, 10], [40, 50], [5, 50]] },
          { points: [[55, 10], [90, 10], [72.5, 50]] },
        ],
        segments: [
          { from: [72.5, 10], to: [72.5, 50], dashed: true, label: "h" },
          { from: [45, 10], to: [45, 50], label: "h" },
        ],
        notes: [
          { at: [8, 5], text: "prism: V = Bh" },
          { at: [55, 5], text: "pyramid: V = 1/3 Bh" },
        ],
      },
      caption: "Side views of a prism and a pyramid with the same base and the same height h. The pyramid narrows to a point, so it holds one third of the prism.",
      why: [
        "Stacking h layers of the base, each B cubes, fills a prism, so V = Bh.",
        "Three pyramids with the same base and height fill one prism, so a pyramid or cone holds 1/3 × B × h.",
        "If two solids have slices of equal area at every height, they hold the same amount (Cavalieri's principle).",
      ],
    },
    "geo-spheres-density": {
      idea: "A sphere fits snugly inside a cylinder as wide and as tall as the ball. The ball fills exactly 2/3 of that cylinder, which is where V = 4/3 π r³ comes from. A hemisphere is half of that. Density compares an amount with the space it takes up: grams per cubic centimeter, or people per square mile.",
      everyday: "A brick and a sponge the same size take up the same space, and the brick is much heavier. It has more mass packed into each cubic centimeter: a higher density.",
      picture: {
        kind: "figure",
        width: 60,
        height: 60,
        polygons: [{ points: [[8, 8], [52, 8], [52, 52], [8, 52]], dashed: true }],
        circles: [{ center: [30, 30], r: 22 }],
        segments: [{ from: [30, 30], to: [52, 30], label: "r" }],
        points: [{ at: [30, 30] }],
      },
      caption: "The ball has radius r and the dashed cylinder around it is 2r wide and 2r tall. The cylinder holds 2π r³, and the ball holds 2/3 of that, 4/3 π r³.",
      why: [
        "The cylinder around the ball holds π r² × 2r = 2π r³, and 2/3 of 2π r³ is 4/3 π r³.",
        "Volume needs three lengths, so the radius is cubed: double the radius and the volume grows 8 times.",
        "Density = amount ÷ space, so amount = density × space and space = amount ÷ density.",
      ],
    },
  },

  rules: {
    "geo-cross-sections": [
      { rule: "A cut parallel to the base copies the base: a circle for a cylinder or cone, a square for a square pyramid.", example: "A pentagonal prism cut parallel to its ends gives a pentagon." },
      { rule: "Each flat face a cut crosses gives the cross section one side.", example: "A cut through 5 faces of a cube gives a pentagon." },
      { rule: "Spin a rectangle around a side: cylinder. A right triangle around a leg: cone. A semicircle around its diameter: sphere.", example: "A 1.5 by 20 rectangle spun on a 20 side: a cylinder 20 tall." },
      { rule: "When a shape spins, the side across from the line becomes the radius, and the side on the line becomes the height.", example: "Legs 13 and 1.5, spun on the 13 leg: cone of radius 1.5, height 13." },
    ],
    "geo-volume": [
      { rule: "Prisms and cylinders: V = B × h, where B is the area of the base.", example: "B = 2.5 square feet, h = 4 feet: V = 10 cubic feet" },
      { rule: "Pyramids and cones hold 1/3 of the prism or cylinder with the same base and height: V = 1/3 × B × h.", example: "B = 21, h = 1.5: V = 1/3 × 31.5 = 10.5" },
      { rule: "Same base area and height mean same volume, even if one leans over (Cavalieri's principle: equal slices, equal volume).", example: "Base 13, height 2, straight or slanted: V = 26" },
      { rule: "Multiply every length by k and the volume is multiplied by k³. Only the height: by k. Only the radius: by k².", example: "k = 5 on every length: volume × 125" },
    ],
    "geo-spheres-density": [
      { rule: "Sphere: V = 4/3 π r³. A hemisphere is half of that: 2/3 π r³.", example: "r = 1.5: r³ = 3.375, V = 4/3 × 3.375 π = 4.5π" },
      { rule: "For a solid built from parts, find each part's volume and add them. Two hemispheres make one sphere.", example: "cylinder 50π + two hemispheres 4π = 54π" },
      { rule: "Density = mass ÷ volume, so mass = density × volume and volume = mass ÷ density.", example: "38 grams in 19 cubic centimeters: 2 grams per cubic centimeter" },
      { rule: "Population density = people ÷ area, in people per square mile or per square kilometer.", example: "1,500 people on 12.5 square miles: 120 people per square mile" },
    ],
  },

  standards: {
    "geo-cross-sections": ["HSG-GMD.B.4"],
    "geo-volume": ["HSG-GMD.A.1", "HSG-GMD.A.3"],
    "geo-spheres-density": ["HSG-GMD.A.3", "HSG-MG.A.1", "HSG-MG.A.2"],
  },
  standardDefs: [
    ["HSG-GMD.B.4", "Name the flat shapes made by slicing solids, and the solids made by spinning flat shapes around a line."],
    ["HSG-GMD.A.1", "Explain why the formulas for circle area and for the volume of cylinders, pyramids and cones work, using slicing and Cavalieri's principle."],
    ["HSG-GMD.A.3", "Use the volume formulas for cylinders, pyramids, cones and spheres to solve problems."],
    ["HSG-MG.A.1", "Describe real objects with geometric shapes and their measures, like a silo as a cylinder with a hemisphere on top."],
    ["HSG-MG.A.2", "Use density based on area and volume, like people per square mile or grams per cubic centimeter."],
  ],
  calculator: { withheld: ["geo-cross-sections"], offered: ["geo-volume", "geo-spheres-density"] },
};

/**
 * One lesson video per skill, sourced November 23, 2026 the same way as
 * src/data/algebra2/videos.ts: a live YouTube search, a trusted channel,
 * oEmbed 200 with that author, "playableInEmbed":true and lengthSeconds
 * between 60 and 900 on the watch page, and an id used nowhere else.
 */
export const VIDEOS: CourseVideos = {
  "geo-cross-sections": {
    id: "geo-cross-sections-v",
    title: "Rotating 2D shapes in 3D",
    channel: "Khan Academy",
    duration: "4:11",
    youtubeId: "vdpyWeiHXmU",
  },
  "geo-volume": {
    id: "geo-volume-v",
    title: "Volume of a Cone and Pyramid, How to Find (Formula)",
    channel: "Mario's Math Tutoring",
    duration: "2:59",
    youtubeId: "TDXSE4s9b84",
  },
  "geo-spheres-density": {
    id: "geo-spheres-density-v",
    title: "Volume of a sphere",
    channel: "Khan Academy",
    duration: "2:34",
    youtubeId: "IelS2vg7JO8",
  },
};
