import { generators as g0 } from "@/data/algebra1/working-with-units.generators";
import { generators as g1 } from "@/data/algebra1/solving-equations.generators";
import { generators as g2 } from "@/data/algebra1/linear-equations-graphs.generators";
import { generators as g3 } from "@/data/algebra1/forms-linear-equations.generators";
import { generators as g4 } from "@/data/algebra1/systems-equations.generators";
import { generators as g5 } from "@/data/algebra1/inequalities-systems.generators";
import { generators as g6 } from "@/data/algebra1/functions.generators";
import { generators as g7 } from "@/data/algebra1/sequences.generators";
import { generators as g8 } from "@/data/algebra1/exponents-radicals.generators";
import { generators as g9 } from "@/data/algebra1/exponential-growth-decay.generators";
import { generators as g10 } from "@/data/algebra1/quadratics-factoring.generators";
import { generators as g11 } from "@/data/algebra1/quadratic-functions.generators";
import { generators as g12 } from "@/data/algebra1/absolute-value-piecewise.generators";
import { generators as g13 } from "@/data/algebra1/data-statistics.generators";
import { generators as g14 } from "@/data/algebra1/modeling-functions.generators";
import type { SkillGenerator } from "@/data/algebra1/gen-helpers";

/** Every Algebra 1 generator, keyed by skill id, one file per unit. */
export const ALGEBRA1_GENERATORS: Record<string, SkillGenerator> = { ...g0, ...g1, ...g2, ...g3, ...g4, ...g5, ...g6, ...g7, ...g8, ...g9, ...g10, ...g11, ...g12, ...g13, ...g14 };
