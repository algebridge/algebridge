import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-solid-geometry.extras";

/** Geometry Unit 5, following the scope and order of Illustrative Mathematics Geometry Unit 5 (CC BY 4.0), in our own words. */
export const unit: Unit = {
  id: "geo-solid-geometry",
  number: 5,
  title: "Solid Geometry",
  description: "Slice and spin shapes to see solids, find the volume of prisms, pyramids, cylinders, cones and spheres, and use volume to work out density.",
  icon: "",
  skills: [
    {
      id: "geo-cross-sections",
      title: "Cross Sections and Solids of Rotation",
      description: "Name the flat shape a cut through a solid leaves behind, and the solid a flat shape traces when it spins around a line.",
      learningGoal: "Name the cross section of a cube, prism, cylinder, cone, pyramid or sphere cut a given way, and the solid made by spinning a rectangle, right triangle or semicircle.",
      keyIdea: "A cut parallel to the base copies the base. Otherwise, count the faces the cut crosses (one side each) or look for a curved edge. Spinning a shape around a line sweeps each point in a circle.",
      video: videoFor(VIDEOS, "geo-cross-sections"),
      problems: [
        {
          id: "geo-solid-geometry-p1",
          type: "multiple-choice",
          prompt: "A solid cone of modeling clay, with radius 4 centimeters and height 9 centimeters, is cut straight down through the tip and the center of the base. What shape is the cross section (the flat face of the cut)?",
          hint: "Picture the flat face the cut leaves behind. Count its sides by counting the faces the cut crosses, or ask whether its edge is curved.",
          answer: "triangle",
          choices: ["triangle", "circle", "rectangle", "ellipse"],
          traps: [
            { value: "circle", why: "A circle comes from a cut parallel to the base. This cut stands straight up through the tip.", step: 0 },
            { value: "rectangle", why: "The sides of the cut meet at the tip, so there is no fourth side at the top.", step: 1 },
            { value: "ellipse", why: "An ellipse comes from a slanted cut through the curved side only. This cut goes through the tip.", step: 1 },
          ],
          explanation: "the cut crosses the base along a diameter, 8 long → from both ends of that diameter, the cut runs up the side to the tip → three straight sides: the cross section is a triangle",
        },
        {
          id: "geo-solid-geometry-p2",
          type: "multiple-choice",
          prompt: "A rectangle 3 inches by 10 inches is spun all the way around one of its sides that is 10 inches long. What solid does it make?",
          hint: "Picture each point of the shape sweeping a circle around the line. What does the side across from the line sweep out?",
          answer: "cylinder",
          choices: ["cylinder", "cone", "sphere", "rectangular prism"],
          traps: [
            { value: "cone", why: "A cone needs a slanted side that closes in to a point. Here the far side stays the same distance from the line all the way.", step: 1 },
            { value: "sphere", why: "A sphere comes from spinning a semicircle. A side that stays parallel to the line sweeps a straight tube.", step: 1 },
            { value: "rectangular prism", why: "Spinning sweeps circles, so the solid is round, not boxy.", step: 0 },
          ],
          explanation: "each point of the shape sweeps a circle around the line → the side across from the line stays the same distance from it the whole way, 3 inches, so it sweeps a round tube → the two ends sweep matching flat circles, so the solid is a cylinder 10 inches tall",
        },
      ],
    },
    {
      id: "geo-volume",
      title: "Volume of Prisms, Pyramids, Cylinders and Cones",
      description: "Find volumes with V = Bh and V = 1/3 Bh, work back to a missing height, and see why slanted solids and scaled solids behave the way they do.",
      learningGoal: "Find the volume of a prism, pyramid, cylinder or cone, find a missing height from the volume, and use Cavalieri's principle and scale factors.",
      keyIdea: "Volume is base area times height for prisms and cylinders, and one third of that for pyramids and cones. Solids with the same base area and height have the same volume, even slanted.",
      video: videoFor(VIDEOS, "geo-volume"),
      problems: [
        {
          id: "geo-solid-geometry-p3",
          type: "numeric",
          prompt: "A stone monument is a pyramid with a square base 6 meters on each side and a height of 10 meters. What is its volume (the space it takes up) in cubic meters?",
          hint: "A pyramid holds one third of the prism with the same base and height: V = 1/3 × B × h.",
          answer: 120,
          traps: [
            { value: 360, why: "That is the volume of the prism with the same base and height. A pyramid holds one third of it.", step: 1 },
            { value: 180, why: "The pyramid fraction is one third, not one half.", step: 1 },
            { value: 36, why: "That is the base area. Multiply by the height and take one third.", step: 1 },
          ],
          explanation: "B = 6 × 6 = 36 square meters → V = 1/3 × B × h = 1/3 × 36 × 10 → 36 × 10 = 360, and 360 ÷ 3 = 120 cubic meters",
        },
        {
          id: "geo-solid-geometry-p4",
          type: "multiple-choice",
          prompt: "A pile of gravel is a cone with radius 6 feet and height 8 feet. Its slanted side is 10 feet long. What is its volume (the space it takes up) in cubic feet? Leave your answer in terms of π.",
          hint: "V = 1/3 × π r² × h. Use the height straight up from the base, and keep π as a symbol.",
          answer: "96π",
          choices: ["96π", "288π", "120π", "16π"],
          traps: [
            { value: "288π", why: "That is the cylinder with the same base and height. A cone holds one third of it.", step: 1 },
            { value: "120π", why: "The slant height runs along the side. The formula needs the height straight up from the base.", step: 1 },
            { value: "16π", why: "The base area is π r², so square the radius.", step: 0 },
          ],
          explanation: "B = π r² = π × 6² = 36π square feet → V = 1/3 × B × h = 1/3 × 36π × 8 → 36 × 8 = 288, and 288 ÷ 3 = 96, so V = 96π cubic feet",
        },
      ],
    },
    {
      id: "geo-spheres-density",
      title: "Spheres, Composite Solids and Density",
      description: "Find the volume of spheres, hemispheres and solids built from them, and use volume to work out mass density and population density.",
      learningGoal: "Use V = 4/3 π r³ for spheres and half of it for hemispheres, add the parts of a composite solid, and use density = amount ÷ space.",
      keyIdea: "A sphere's volume is 4/3 π r³, so cube the radius first. Density is how much fits in each unit of space: mass ÷ volume, or people ÷ area.",
      video: videoFor(VIDEOS, "geo-spheres-density"),
      problems: [
        {
          id: "geo-solid-geometry-p5",
          type: "multiple-choice",
          prompt: "A ball has a radius of 6 centimeters. What is its volume (the space it takes up) in cubic centimeters? Leave your answer in terms of π.",
          hint: "V = 4/3 × π r³. Cube the radius first.",
          answer: "288π",
          choices: ["288π", "216π", "144π", "48π"],
          traps: [
            { value: "216π", why: "Multiply r³ by 4/3 as well.", step: 1 },
            { value: "144π", why: "4π r² is the area of the outside surface. Volume uses r³ and 4/3.", step: 1 },
            { value: "48π", why: "Volume uses r³, the radius three times, not r².", step: 0 },
          ],
          explanation: "r³ = 6³ = 216 → V = 4/3 × π × 216 → 4 × 216 = 864, and 864 ÷ 3 = 288, so V = 288π cubic centimeters",
        },
        {
          id: "geo-solid-geometry-p6",
          type: "numeric",
          prompt: "A lab block of unknown material is a rectangular prism 5 centimeters by 4 centimeters by 2 centimeters. Its mass is 280 grams. What is its density (the mass in each cubic centimeter), in grams per cubic centimeter?",
          hint: "Density is mass divided by volume. Find the volume of the block first.",
          answer: 7,
          traps: [
            { value: 14, why: "Use the whole volume, all three lengths multiplied, not the area of one face.", step: 0 },
            { value: 11200, why: "Density is mass divided by volume, not multiplied.", step: 1 },
          ],
          explanation: "V = 5 × 4 × 2 = 40 cubic centimeters → density = mass ÷ volume = 280 ÷ 40 → density = 7 grams per cubic centimeter",
        },
      ],
    },
  ],
};
