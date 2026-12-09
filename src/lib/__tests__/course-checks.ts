// Independent solvers for every Pre-Algebra and Geometry generator, one file per unit,
// the same contract as algebra2-checks.ts.
import type { CheckHelpers, Checks } from "./algebra2-checks.ts";
import p6_area from "./course-checks/p6-area.ts";
import p6_ratios from "./course-checks/p6-ratios.ts";
import p6_rates_percents from "./course-checks/p6-rates-percents.ts";
import p6_dividing_fractions from "./course-checks/p6-dividing-fractions.ts";
import p6_decimals from "./course-checks/p6-decimals.ts";
import p6_expressions from "./course-checks/p6-expressions.ts";
import p6_rational_numbers from "./course-checks/p6-rational-numbers.ts";
import p6_data from "./course-checks/p6-data.ts";
import pa_transformations from "./course-checks/pa-transformations.ts";
import pa_dilations_slope from "./course-checks/pa-dilations-slope.ts";
import pa_linear_relationships from "./course-checks/pa-linear-relationships.ts";
import pa_linear_systems from "./course-checks/pa-linear-systems.ts";
import pa_functions_volume from "./course-checks/pa-functions-volume.ts";
import pa_data from "./course-checks/pa-data.ts";
import pa_exponents from "./course-checks/pa-exponents.ts";
import pa_pythagorean from "./course-checks/pa-pythagorean.ts";
import geo_transformations from "./course-checks/geo-transformations.ts";
import geo_congruence from "./course-checks/geo-congruence.ts";
import geo_similarity from "./course-checks/geo-similarity.ts";
import geo_right_triangle_trig from "./course-checks/geo-right-triangle-trig.ts";
import geo_solid_geometry from "./course-checks/geo-solid-geometry.ts";
import geo_coordinate_geometry from "./course-checks/geo-coordinate-geometry.ts";
import geo_circles from "./course-checks/geo-circles.ts";
import geo_probability from "./course-checks/geo-probability.ts";

export function courseChecks(h: CheckHelpers): Checks {
  return Object.assign({}, p6_area(h), p6_ratios(h), p6_rates_percents(h), p6_dividing_fractions(h), p6_decimals(h), p6_expressions(h), p6_rational_numbers(h), p6_data(h), pa_transformations(h), pa_dilations_slope(h), pa_linear_relationships(h), pa_linear_systems(h), pa_functions_volume(h), pa_data(h), pa_exponents(h), pa_pythagorean(h), geo_transformations(h), geo_congruence(h), geo_similarity(h), geo_right_triangle_trig(h), geo_solid_geometry(h), geo_coordinate_geometry(h), geo_circles(h), geo_probability(h));
}
