import type { Unit, PracticeProblem } from "@/types";
import type { CourseExtras } from "@/data/courses/shared";
import { unit as p6_area } from "@/data/courses/grade-6/p6-area";
import { generators as p6_area_g } from "@/data/courses/grade-6/p6-area.generators";
import { extras as p6_area_x, VIDEOS as p6_area_v } from "@/data/courses/grade-6/p6-area.extras";
import { unit as p6_ratios } from "@/data/courses/grade-6/p6-ratios";
import { generators as p6_ratios_g } from "@/data/courses/grade-6/p6-ratios.generators";
import { extras as p6_ratios_x, VIDEOS as p6_ratios_v } from "@/data/courses/grade-6/p6-ratios.extras";
import { unit as p6_rates_percents } from "@/data/courses/grade-6/p6-rates-percents";
import { generators as p6_rates_percents_g } from "@/data/courses/grade-6/p6-rates-percents.generators";
import { extras as p6_rates_percents_x, VIDEOS as p6_rates_percents_v } from "@/data/courses/grade-6/p6-rates-percents.extras";
import { unit as p6_dividing_fractions } from "@/data/courses/grade-6/p6-dividing-fractions";
import { generators as p6_dividing_fractions_g } from "@/data/courses/grade-6/p6-dividing-fractions.generators";
import { extras as p6_dividing_fractions_x, VIDEOS as p6_dividing_fractions_v } from "@/data/courses/grade-6/p6-dividing-fractions.extras";
import { unit as p6_decimals } from "@/data/courses/grade-6/p6-decimals";
import { generators as p6_decimals_g } from "@/data/courses/grade-6/p6-decimals.generators";
import { extras as p6_decimals_x, VIDEOS as p6_decimals_v } from "@/data/courses/grade-6/p6-decimals.extras";
import { unit as p6_expressions } from "@/data/courses/grade-6/p6-expressions";
import { generators as p6_expressions_g } from "@/data/courses/grade-6/p6-expressions.generators";
import { extras as p6_expressions_x, VIDEOS as p6_expressions_v } from "@/data/courses/grade-6/p6-expressions.extras";
import { unit as p6_rational_numbers } from "@/data/courses/grade-6/p6-rational-numbers";
import { generators as p6_rational_numbers_g } from "@/data/courses/grade-6/p6-rational-numbers.generators";
import { extras as p6_rational_numbers_x, VIDEOS as p6_rational_numbers_v } from "@/data/courses/grade-6/p6-rational-numbers.extras";
import { unit as p6_data } from "@/data/courses/grade-6/p6-data";
import { generators as p6_data_g } from "@/data/courses/grade-6/p6-data.generators";
import { extras as p6_data_x, VIDEOS as p6_data_v } from "@/data/courses/grade-6/p6-data.extras";
import { unit as pa_transformations } from "@/data/courses/pre-algebra/pa-transformations";
import { generators as pa_transformations_g } from "@/data/courses/pre-algebra/pa-transformations.generators";
import { extras as pa_transformations_x, VIDEOS as pa_transformations_v } from "@/data/courses/pre-algebra/pa-transformations.extras";
import { unit as pa_dilations_slope } from "@/data/courses/pre-algebra/pa-dilations-slope";
import { generators as pa_dilations_slope_g } from "@/data/courses/pre-algebra/pa-dilations-slope.generators";
import { extras as pa_dilations_slope_x, VIDEOS as pa_dilations_slope_v } from "@/data/courses/pre-algebra/pa-dilations-slope.extras";
import { unit as pa_linear_relationships } from "@/data/courses/pre-algebra/pa-linear-relationships";
import { generators as pa_linear_relationships_g } from "@/data/courses/pre-algebra/pa-linear-relationships.generators";
import { extras as pa_linear_relationships_x, VIDEOS as pa_linear_relationships_v } from "@/data/courses/pre-algebra/pa-linear-relationships.extras";
import { unit as pa_linear_systems } from "@/data/courses/pre-algebra/pa-linear-systems";
import { generators as pa_linear_systems_g } from "@/data/courses/pre-algebra/pa-linear-systems.generators";
import { extras as pa_linear_systems_x, VIDEOS as pa_linear_systems_v } from "@/data/courses/pre-algebra/pa-linear-systems.extras";
import { unit as pa_functions_volume } from "@/data/courses/pre-algebra/pa-functions-volume";
import { generators as pa_functions_volume_g } from "@/data/courses/pre-algebra/pa-functions-volume.generators";
import { extras as pa_functions_volume_x, VIDEOS as pa_functions_volume_v } from "@/data/courses/pre-algebra/pa-functions-volume.extras";
import { unit as pa_data } from "@/data/courses/pre-algebra/pa-data";
import { generators as pa_data_g } from "@/data/courses/pre-algebra/pa-data.generators";
import { extras as pa_data_x, VIDEOS as pa_data_v } from "@/data/courses/pre-algebra/pa-data.extras";
import { unit as pa_exponents } from "@/data/courses/pre-algebra/pa-exponents";
import { generators as pa_exponents_g } from "@/data/courses/pre-algebra/pa-exponents.generators";
import { extras as pa_exponents_x, VIDEOS as pa_exponents_v } from "@/data/courses/pre-algebra/pa-exponents.extras";
import { unit as pa_pythagorean } from "@/data/courses/pre-algebra/pa-pythagorean";
import { generators as pa_pythagorean_g } from "@/data/courses/pre-algebra/pa-pythagorean.generators";
import { extras as pa_pythagorean_x, VIDEOS as pa_pythagorean_v } from "@/data/courses/pre-algebra/pa-pythagorean.extras";
import { unit as geo_transformations } from "@/data/courses/geometry/geo-transformations";
import { generators as geo_transformations_g } from "@/data/courses/geometry/geo-transformations.generators";
import { extras as geo_transformations_x, VIDEOS as geo_transformations_v } from "@/data/courses/geometry/geo-transformations.extras";
import { unit as geo_congruence } from "@/data/courses/geometry/geo-congruence";
import { generators as geo_congruence_g } from "@/data/courses/geometry/geo-congruence.generators";
import { extras as geo_congruence_x, VIDEOS as geo_congruence_v } from "@/data/courses/geometry/geo-congruence.extras";
import { unit as geo_similarity } from "@/data/courses/geometry/geo-similarity";
import { generators as geo_similarity_g } from "@/data/courses/geometry/geo-similarity.generators";
import { extras as geo_similarity_x, VIDEOS as geo_similarity_v } from "@/data/courses/geometry/geo-similarity.extras";
import { unit as geo_right_triangle_trig } from "@/data/courses/geometry/geo-right-triangle-trig";
import { generators as geo_right_triangle_trig_g } from "@/data/courses/geometry/geo-right-triangle-trig.generators";
import { extras as geo_right_triangle_trig_x, VIDEOS as geo_right_triangle_trig_v } from "@/data/courses/geometry/geo-right-triangle-trig.extras";
import { unit as geo_solid_geometry } from "@/data/courses/geometry/geo-solid-geometry";
import { generators as geo_solid_geometry_g } from "@/data/courses/geometry/geo-solid-geometry.generators";
import { extras as geo_solid_geometry_x, VIDEOS as geo_solid_geometry_v } from "@/data/courses/geometry/geo-solid-geometry.extras";
import { unit as geo_coordinate_geometry } from "@/data/courses/geometry/geo-coordinate-geometry";
import { generators as geo_coordinate_geometry_g } from "@/data/courses/geometry/geo-coordinate-geometry.generators";
import { extras as geo_coordinate_geometry_x, VIDEOS as geo_coordinate_geometry_v } from "@/data/courses/geometry/geo-coordinate-geometry.extras";
import { unit as geo_circles } from "@/data/courses/geometry/geo-circles";
import { generators as geo_circles_g } from "@/data/courses/geometry/geo-circles.generators";
import { extras as geo_circles_x, VIDEOS as geo_circles_v } from "@/data/courses/geometry/geo-circles.extras";
import { unit as geo_probability } from "@/data/courses/geometry/geo-probability";
import { generators as geo_probability_g } from "@/data/courses/geometry/geo-probability.generators";
import { extras as geo_probability_x, VIDEOS as geo_probability_v } from "@/data/courses/geometry/geo-probability.extras";

/**
 * Math 8 was dissolved on Dec 8 2026. Its skills keep their ids (so saved
 * progress, generators, ideas, rules and videos still line up) and are placed
 * one by one into the course unit where the topic belongs. Skills that another
 * course already teaches (rigid motions, dilations, similar triangles, slope,
 * systems, volume, exponent rules, scientific notation, lines of fit, two-way
 * tables, angle facts) are not placed anywhere.
 */
const MATH_8_SKILLS = new Map(
  [pa_transformations, pa_dilations_slope, pa_linear_relationships, pa_linear_systems, pa_functions_volume, pa_data, pa_exponents, pa_pythagorean].flatMap((u) => u.skills.map((k) => [k.id, k] as const)),
);
/** Former Math 8 skills another course already teaches: placed nowhere, and their data is left out below. */
export const RETIRED_MATH_8 = new Set([
  "pa-transform-points", "pa-angle-relationships", "pa-triangle-angles", "pa-dilations", "pa-similar-triangles", "pa-slope-intro",
  "pa-systems", "pa-volume", "pa-exponent-rules", "pa-scientific-notation", "pa-line-of-fit", "pa-two-way-tables",
]);
const live = <T,>(rec: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(rec).filter(([id]) => !RETIRED_MATH_8.has(id)));
/** One former Math 8 skill, to place inside another course's unit. */
export function fromMath8(id: string): Unit["skills"][number] {
  const skill = MATH_8_SKILLS.get(id);
  if (!skill) throw new Error(`No Math 8 skill ${id}`);
  return skill;
}
/** Insert former Math 8 skills into a unit, each right after the skill id given (null = at the start). */
function withMath8(unit: Unit, placements: [after: string | null, id: string][]): Unit {
  const skills = [...unit.skills];
  for (const [after, id] of placements) {
    const at = after === null ? 0 : skills.findIndex((k) => k.id === after) + 1;
    if (after !== null && at === 0) throw new Error(`No skill ${after} in ${unit.id}`);
    skills.splice(at, 0, fromMath8(id));
  }
  return { ...unit, skills };
}

/** Pre-Algebra, in the unit order of Illustrative Mathematics Grade 6 (units 1 to 8). */
export const PRE_ALGEBRA_UNITS: Unit[] = [
  p6_area,
  p6_ratios,
  withMath8(p6_rates_percents, [["p6-unit-rates", "pa-proportional"]]),
  p6_dividing_fractions,
  p6_decimals,
  p6_expressions,
  p6_rational_numbers,
  p6_data,
].map((u, i) => ({ ...u, number: i + 1 }));
/** Geometry, in the unit order of Illustrative Mathematics Geometry (units 1 to 8). */
export const GEOMETRY_UNITS: Unit[] = [
  geo_transformations,
  geo_congruence,
  geo_similarity,
  withMath8(geo_right_triangle_trig, [[null, "pa-pythagorean-applications"], [null, "pa-pythagorean-theorem"]]),
  geo_solid_geometry,
  geo_coordinate_geometry,
  geo_circles,
  geo_probability,
].map((u, i) => ({ ...u, number: i + 1 }));

/** Every Pre-Algebra, former Math 8 and Geometry generator, keyed by skill id. */
export const COURSE_GENERATORS: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = live(Object.assign({}, p6_area_g, p6_ratios_g, p6_rates_percents_g, p6_dividing_fractions_g, p6_decimals_g, p6_expressions_g, p6_rational_numbers_g, p6_data_g, pa_transformations_g, pa_dilations_slope_g, pa_linear_relationships_g, pa_linear_systems_g, pa_functions_volume_g, pa_data_g, pa_exponents_g, pa_pythagorean_g, geo_transformations_g, geo_congruence_g, geo_similarity_g, geo_right_triangle_trig_g, geo_solid_geometry_g, geo_coordinate_geometry_g, geo_circles_g, geo_probability_g));

const ALL: CourseExtras[] = [p6_area_x, p6_ratios_x, p6_rates_percents_x, p6_dividing_fractions_x, p6_decimals_x, p6_expressions_x, p6_rational_numbers_x, p6_data_x, pa_transformations_x, pa_dilations_slope_x, pa_linear_relationships_x, pa_linear_systems_x, pa_functions_volume_x, pa_data_x, pa_exponents_x, pa_pythagorean_x, geo_transformations_x, geo_congruence_x, geo_similarity_x, geo_right_triangle_trig_x, geo_solid_geometry_x, geo_coordinate_geometry_x, geo_circles_x, geo_probability_x];
const merge = <K extends keyof CourseExtras>(k: K) => live(Object.assign({}, ...ALL.map((x) => x[k]))) as NonNullable<CourseExtras[K]>;
export const COURSE_EXAMPLES = merge("examples");
export const COURSE_IDEAS = merge("ideas");
export const COURSE_RULES = merge("rules");
export const COURSE_STANDARDS = merge("standards");
const CITED = new Set(Object.values(COURSE_STANDARDS).flat());
export const COURSE_STANDARD_DEFS: [string, string][] = ALL.flatMap((x) => x.standardDefs).filter(([code]) => CITED.has(code));
export const COURSE_CALCULATOR_OFFERED: string[] = ALL.flatMap((x) => x.calculator.offered ?? []).filter((id) => !RETIRED_MATH_8.has(id));
export const COURSE_CALCULATOR_WITHHELD: string[] = ALL.flatMap((x) => x.calculator.withheld ?? []).filter((id) => !RETIRED_MATH_8.has(id));
export const COURSE_VIDEOS = live(Object.assign({}, p6_area_v, p6_ratios_v, p6_rates_percents_v, p6_dividing_fractions_v, p6_decimals_v, p6_expressions_v, p6_rational_numbers_v, p6_data_v, pa_transformations_v, pa_dilations_slope_v, pa_linear_relationships_v, pa_linear_systems_v, pa_functions_volume_v, pa_data_v, pa_exponents_v, pa_pythagorean_v, geo_transformations_v, geo_congruence_v, geo_similarity_v, geo_right_triangle_trig_v, geo_solid_geometry_v, geo_coordinate_geometry_v, geo_circles_v, geo_probability_v)) as Record<string, import("@/types").Video>;
