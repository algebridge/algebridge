import type { Unit } from "@/types";
import { unit as p6_area } from "@/data/courses/grade-6/p6-area";
import { unit as p6_ratios } from "@/data/courses/grade-6/p6-ratios";
import { unit as p6_rates_percents } from "@/data/courses/grade-6/p6-rates-percents";
import { unit as p6_dividing_fractions } from "@/data/courses/grade-6/p6-dividing-fractions";
import { unit as p6_decimals } from "@/data/courses/grade-6/p6-decimals";
import { unit as p6_expressions } from "@/data/courses/grade-6/p6-expressions";
import { unit as p6_rational_numbers } from "@/data/courses/grade-6/p6-rational-numbers";
import { unit as p6_data } from "@/data/courses/grade-6/p6-data";
import { unit as pa_transformations } from "@/data/courses/pre-algebra/pa-transformations";
import { unit as pa_dilations_slope } from "@/data/courses/pre-algebra/pa-dilations-slope";
import { unit as pa_linear_relationships } from "@/data/courses/pre-algebra/pa-linear-relationships";
import { unit as pa_linear_systems } from "@/data/courses/pre-algebra/pa-linear-systems";
import { unit as pa_functions_volume } from "@/data/courses/pre-algebra/pa-functions-volume";
import { unit as pa_data } from "@/data/courses/pre-algebra/pa-data";
import { unit as pa_exponents } from "@/data/courses/pre-algebra/pa-exponents";
import { unit as pa_pythagorean } from "@/data/courses/pre-algebra/pa-pythagorean";
import { unit as geo_transformations } from "@/data/courses/geometry/geo-transformations";
import { unit as geo_congruence } from "@/data/courses/geometry/geo-congruence";
import { unit as geo_similarity } from "@/data/courses/geometry/geo-similarity";
import { unit as geo_right_triangle_trig } from "@/data/courses/geometry/geo-right-triangle-trig";
import { unit as geo_solid_geometry } from "@/data/courses/geometry/geo-solid-geometry";
import { unit as geo_coordinate_geometry } from "@/data/courses/geometry/geo-coordinate-geometry";
import { unit as geo_circles } from "@/data/courses/geometry/geo-circles";
import { unit as geo_probability } from "@/data/courses/geometry/geo-probability";

/**
 * The units themselves: titles, goals, hand-written problems. Every page needs
 * these, so nothing heavy may be imported here. The problem generators are in
 * generators.ts and the worked examples, ideas and rules in extras.ts, which
 * only the pages that deal or teach a problem download.
 */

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
/** Former Math 8 skills another course already teaches: placed nowhere, and live() leaves their data out of every registry. */
export const RETIRED_MATH_8 = new Set([
  "pa-transform-points", "pa-angle-relationships", "pa-triangle-angles", "pa-dilations", "pa-similar-triangles", "pa-slope-intro",
  "pa-systems", "pa-volume", "pa-exponent-rules", "pa-scientific-notation", "pa-line-of-fit", "pa-two-way-tables",
]);
/** A registry without the retired skills. */
export const live = <T,>(rec: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(rec).filter(([id]) => !RETIRED_MATH_8.has(id)));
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
