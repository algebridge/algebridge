import type { Video } from "@/types";
import { LESSON_VIDEOS as v_working_with_units } from "@/data/lesson-videos/working-with-units";
import { LESSON_VIDEOS as v_solving_equations } from "@/data/lesson-videos/solving-equations";
import { LESSON_VIDEOS as v_linear_equations_graphs } from "@/data/lesson-videos/linear-equations-graphs";
import { LESSON_VIDEOS as v_forms_linear_equations } from "@/data/lesson-videos/forms-linear-equations";
import { LESSON_VIDEOS as v_systems_equations } from "@/data/lesson-videos/systems-equations";
import { LESSON_VIDEOS as v_inequalities_systems } from "@/data/lesson-videos/inequalities-systems";
import { LESSON_VIDEOS as v_functions } from "@/data/lesson-videos/functions";
import { LESSON_VIDEOS as v_sequences } from "@/data/lesson-videos/sequences";
import { LESSON_VIDEOS as v_exponents_radicals } from "@/data/lesson-videos/exponents-radicals";
import { LESSON_VIDEOS as v_exponential_growth_decay } from "@/data/lesson-videos/exponential-growth-decay";
import { LESSON_VIDEOS as v_quadratics_factoring } from "@/data/lesson-videos/quadratics-factoring";
import { LESSON_VIDEOS as v_quadratic_functions } from "@/data/lesson-videos/quadratic-functions";
import { LESSON_VIDEOS as v_absolute_value_piecewise } from "@/data/lesson-videos/absolute-value-piecewise";
import { LESSON_VIDEOS as v_data_statistics } from "@/data/lesson-videos/data-statistics";
import { LESSON_VIDEOS as v_modeling_functions } from "@/data/lesson-videos/modeling-functions";
import { LESSON_VIDEOS as v_p6_area } from "@/data/lesson-videos/p6-area";
import { LESSON_VIDEOS as v_p6_ratios } from "@/data/lesson-videos/p6-ratios";
import { LESSON_VIDEOS as v_p6_rates_percents } from "@/data/lesson-videos/p6-rates-percents";
import { LESSON_VIDEOS as v_p6_dividing_fractions } from "@/data/lesson-videos/p6-dividing-fractions";
import { LESSON_VIDEOS as v_p6_decimals } from "@/data/lesson-videos/p6-decimals";
import { LESSON_VIDEOS as v_p6_expressions } from "@/data/lesson-videos/p6-expressions";
import { LESSON_VIDEOS as v_p6_rational_numbers } from "@/data/lesson-videos/p6-rational-numbers";
import { LESSON_VIDEOS as v_p6_data } from "@/data/lesson-videos/p6-data";
import { LESSON_VIDEOS as v_pa_transformations } from "@/data/lesson-videos/pa-transformations";
import { LESSON_VIDEOS as v_pa_dilations_slope } from "@/data/lesson-videos/pa-dilations-slope";
import { LESSON_VIDEOS as v_pa_linear_relationships } from "@/data/lesson-videos/pa-linear-relationships";
import { LESSON_VIDEOS as v_pa_linear_systems } from "@/data/lesson-videos/pa-linear-systems";
import { LESSON_VIDEOS as v_pa_functions_volume } from "@/data/lesson-videos/pa-functions-volume";
import { LESSON_VIDEOS as v_pa_data } from "@/data/lesson-videos/pa-data";
import { LESSON_VIDEOS as v_pa_exponents } from "@/data/lesson-videos/pa-exponents";
import { LESSON_VIDEOS as v_pa_pythagorean } from "@/data/lesson-videos/pa-pythagorean";
import { RETIRED_MATH_8 } from "@/data/courses/units";
import { LESSON_VIDEOS as v_geo_transformations } from "@/data/lesson-videos/geo-transformations";
import { LESSON_VIDEOS as v_geo_congruence } from "@/data/lesson-videos/geo-congruence";
import { LESSON_VIDEOS as v_geo_similarity } from "@/data/lesson-videos/geo-similarity";
import { LESSON_VIDEOS as v_geo_right_triangle_trig } from "@/data/lesson-videos/geo-right-triangle-trig";
import { LESSON_VIDEOS as v_geo_solid_geometry } from "@/data/lesson-videos/geo-solid-geometry";
import { LESSON_VIDEOS as v_geo_coordinate_geometry } from "@/data/lesson-videos/geo-coordinate-geometry";
import { LESSON_VIDEOS as v_geo_circles } from "@/data/lesson-videos/geo-circles";
import { LESSON_VIDEOS as v_geo_probability } from "@/data/lesson-videos/geo-probability";

/**
 * Every lesson's videos, Pre-Algebra, Algebra 1 and Geometry, keyed by skill
 * id. Picked so that, together, a skill's videos explain every kind of problem
 * its practice deals; each says what it covers (`covers`, written from the
 * video's own transcript). The first one is the lesson video the Watch step
 * tracks. A skill with no entry keeps the video in its unit or videos.ts.
 */
export const LESSON_VIDEOS: Record<string, Video[]> = Object.fromEntries(Object.entries<Video[]>(Object.assign({}, v_working_with_units, v_solving_equations, v_linear_equations_graphs, v_forms_linear_equations, v_systems_equations, v_inequalities_systems, v_functions, v_sequences, v_exponents_radicals, v_exponential_growth_decay, v_quadratics_factoring, v_quadratic_functions, v_absolute_value_piecewise, v_data_statistics, v_modeling_functions, v_p6_area, v_p6_ratios, v_p6_rates_percents, v_p6_dividing_fractions, v_p6_decimals, v_p6_expressions, v_p6_rational_numbers, v_p6_data, v_pa_transformations, v_pa_dilations_slope, v_pa_linear_relationships, v_pa_linear_systems, v_pa_functions_volume, v_pa_data, v_pa_exponents, v_pa_pythagorean, v_geo_transformations, v_geo_congruence, v_geo_similarity, v_geo_right_triangle_trig, v_geo_solid_geometry, v_geo_coordinate_geometry, v_geo_circles, v_geo_probability)).filter(([id]) => !RETIRED_MATH_8.has(id)));
