import type { PracticeProblem } from "@/types";
import { live } from "@/data/courses/units";
import { generators as p6_area_g } from "@/data/courses/grade-6/p6-area.generators";
import { generators as p6_ratios_g } from "@/data/courses/grade-6/p6-ratios.generators";
import { generators as p6_rates_percents_g } from "@/data/courses/grade-6/p6-rates-percents.generators";
import { generators as p6_dividing_fractions_g } from "@/data/courses/grade-6/p6-dividing-fractions.generators";
import { generators as p6_decimals_g } from "@/data/courses/grade-6/p6-decimals.generators";
import { generators as p6_expressions_g } from "@/data/courses/grade-6/p6-expressions.generators";
import { generators as p6_rational_numbers_g } from "@/data/courses/grade-6/p6-rational-numbers.generators";
import { generators as p6_data_g } from "@/data/courses/grade-6/p6-data.generators";
import { generators as pa_transformations_g } from "@/data/courses/pre-algebra/pa-transformations.generators";
import { generators as pa_dilations_slope_g } from "@/data/courses/pre-algebra/pa-dilations-slope.generators";
import { generators as pa_linear_relationships_g } from "@/data/courses/pre-algebra/pa-linear-relationships.generators";
import { generators as pa_linear_systems_g } from "@/data/courses/pre-algebra/pa-linear-systems.generators";
import { generators as pa_functions_volume_g } from "@/data/courses/pre-algebra/pa-functions-volume.generators";
import { generators as pa_data_g } from "@/data/courses/pre-algebra/pa-data.generators";
import { generators as pa_exponents_g } from "@/data/courses/pre-algebra/pa-exponents.generators";
import { generators as pa_pythagorean_g } from "@/data/courses/pre-algebra/pa-pythagorean.generators";
import { generators as geo_transformations_g } from "@/data/courses/geometry/geo-transformations.generators";
import { generators as geo_congruence_g } from "@/data/courses/geometry/geo-congruence.generators";
import { generators as geo_similarity_g } from "@/data/courses/geometry/geo-similarity.generators";
import { generators as geo_right_triangle_trig_g } from "@/data/courses/geometry/geo-right-triangle-trig.generators";
import { generators as geo_solid_geometry_g } from "@/data/courses/geometry/geo-solid-geometry.generators";
import { generators as geo_coordinate_geometry_g } from "@/data/courses/geometry/geo-coordinate-geometry.generators";
import { generators as geo_circles_g } from "@/data/courses/geometry/geo-circles.generators";
import { generators as geo_probability_g } from "@/data/courses/geometry/geo-probability.generators";

/** Every Pre-Algebra, former Math 8 and Geometry generator, keyed by skill id. */
export const COURSE_GENERATORS: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = live(Object.assign({}, p6_area_g, p6_ratios_g, p6_rates_percents_g, p6_dividing_fractions_g, p6_decimals_g, p6_expressions_g, p6_rational_numbers_g, p6_data_g, pa_transformations_g, pa_dilations_slope_g, pa_linear_relationships_g, pa_linear_systems_g, pa_functions_volume_g, pa_data_g, pa_exponents_g, pa_pythagorean_g, geo_transformations_g, geo_congruence_g, geo_similarity_g, geo_right_triangle_trig_g, geo_solid_geometry_g, geo_coordinate_geometry_g, geo_circles_g, geo_probability_g));
