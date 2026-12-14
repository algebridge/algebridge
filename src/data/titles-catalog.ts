import type { DisplayTitle } from "@/types";

/**
 * Display titles, bought with Bridgeys and worn next to a student's name.
 * Each has a drawn emblem (src/components/TitleEmblem.tsx) and a tier set by
 * its price (src/lib/titles.ts), which decides how its nameplate looks.
 */

export const DISPLAY_TITLES: DisplayTitle[] = [
  { id: "algebra-ninja", name: "Algebra Ninja", price: 80, description: "Silent, swift, and unstoppable with equations." },
  { id: "math-master", name: "Math Master", price: 120, description: "Respected by every variable in town." },
  { id: "slope-superstar", name: "Slope Superstar", price: 150, description: "Rise over run? More like rise to the top." },
  { id: "graph-guru", name: "Graph Guru", price: 180, description: "Every coordinate plane is your canvas." },
  { id: "bridge-builder", name: "Bridge Builder", price: 100, description: "Connecting ideas across every algebra unit." },
  { id: "equation-emperor", name: "Equation Emperor", price: 220, description: "Rule over polynomials and linear systems." },
  { id: "fraction-pharaoh", name: "Fraction Pharaoh", price: 240, description: "Ancient wisdom meets modern algebra." },
  { id: "quadratic-queen", name: "Quadratic Queen", price: 280, description: "Parabolas bow before your factoring skills." },
  { id: "variable-victor", name: "Variable Victor", price: 320, description: "No unknown is safe when you're on the case." },
  { id: "brainstorm-boss", name: "Brainstorm Boss", price: 350, description: "Ideas hit you faster than lightning." },
  { id: "bridgey-baron", name: "Bridgey Baron", price: 400, description: "Wealthy in Bridgeys and wisdom." },
  { id: "streak-champion", name: "Streak Champion", price: 450, description: "Day after day, you show up and slay." },
  { id: "infinity-icon", name: "Infinity Icon", price: 550, description: "Your potential has no upper bound." },
  { id: "cosmic-calculator", name: "Cosmic Calculator", price: 650, description: "You compute at galactic speed." },
  { id: "dragon-solver", name: "Dragon Solver", price: 750, description: "Tough problems? You breathe fire through them." },
  { id: "quantum-queen", name: "Quantum Queen", price: 850, description: "Existing in multiple correct answers at once." },
  { id: "legend-of-algebridge", name: "Legend of AlgeBridge", price: 1200, description: "The ultimate title, only the greatest earn this." },
  { id: "bridgey-billionaire", name: "Bridgey Billionaire", price: 2000, description: "Your house is basically a museum of flex." },

  // Added Sep 2026: one for each way of being good at this.
  { id: "path-finder", name: "Path Finder", price: 90, description: "One skill at a time, and always the next one." },
  { id: "unit-unlocker", name: "Unit Unlocker", price: 110, description: "Every locked door has opened for you so far." },
  { id: "story-solver", name: "Story Solver", price: 140, description: "The problems are about your world now." },
  { id: "comeback-kid", name: "Comeback Kid", price: 160, description: "A miss is just the setup for the next hit." },
  { id: "intercept-ace", name: "Intercept Ace", price: 170, description: "You always know where the line crosses." },
  { id: "inequality-judge", name: "Inequality Judge", price: 190, description: "Greater, less, or equal: you make the call." },
  { id: "early-bird-solver", name: "Early Bird Solver", price: 200, description: "The variables get solved before breakfast." },
  { id: "night-owl", name: "Night Owl Mathematician", price: 200, description: "Equations at midnight, calm as ever." },
  { id: "systems-strategist", name: "Systems Strategist", price: 210, description: "Two equations, one plan, zero panic." },
  { id: "sequence-seer", name: "Sequence Seer", price: 220, description: "You see the tenth term before the third." },
  { id: "radical-rebel", name: "Radical Rebel", price: 230, description: "Square roots have never been this loud." },
  { id: "exponent-explorer", name: "Exponent Explorer", price: 240, description: "Your ideas grow at exponential speed." },
  { id: "function-whisperer", name: "Function Whisperer", price: 260, description: "Every input tells you its output." },
  { id: "factoring-fox", name: "Factoring Fox", price: 270, description: "You spot the pair hiding in every trinomial." },
  { id: "parabola-pilot", name: "Parabola Pilot", price: 290, description: "Up, over, and back down, smooth as a curve." },
  { id: "absolute-legend", name: "Absolute Legend", price: 300, description: "Distance from zero, always positive." },
  { id: "piecewise-pioneer", name: "Piecewise Pioneer", price: 310, description: "A different rule for every stretch of road." },
  { id: "gridmaster", name: "Gridmaster", price: 330, description: "The coordinate plane is your home turf." },
  { id: "first-try-phenom", name: "First-Try Phenom", price: 380, description: "Five right, first try, every time." },
  { id: "keeper-of-the-bridge", name: "Keeper of the Bridge", price: 900, description: "You hold every unit's key." },

  // Halloween season (lib/season.ts): in the shop October 1 to November 2. Bought ones stay for good.
  { id: "candy-counter", name: "Candy Counter", price: 95, description: "Every piece sorted, tallied and totaled.", season: "halloween" },
  { id: "pumpkin-patch-pro", name: "Pumpkin Patch Pro", price: 130, description: "You pick the right one every time.", season: "halloween" },
  { id: "graveyard-grapher", name: "Graveyard Grapher", price: 210, description: "Plotting points by moonlight.", season: "halloween" },
  { id: "phantom-factorer", name: "Phantom Factorer", price: 320, description: "Trinomials vanish when you walk in.", season: "halloween" },
  { id: "witch-of-x", name: "Witch of x", price: 460, description: "One spell and the unknown gives itself up.", season: "halloween" },
  { id: "count-quadratic", name: "Count Quadratic", price: 720, description: "Rises at night. Opens upward. Never misses a root.", season: "halloween" },

  // Christmas season (lib/season.ts): in the shop December 1 to January 6. Bought ones stay for good.
  { id: "snowflake-solver", name: "Snowflake Solver", price: 95, description: "No two solutions alike, and every one of them right.", season: "christmas" },
  { id: "gingerbread-grapher", name: "Gingerbread Grapher", price: 150, description: "Plots every point, then decorates it.", season: "christmas" },
  { id: "sleigh-slope", name: "Sleigh Slope Rider", price: 260, description: "Rise over run, all the way down the hill.", season: "christmas" },
  { id: "nutcracker-factorer", name: "Nutcracker Factorer", price: 340, description: "Cracks every trinomial in one clean bite.", season: "christmas" },
  // Earned, never sold: solve all twelve days of the Twelve Days of Christmas.
  { id: "twelfth-day-drummer", name: "Twelfth Day Drummer", price: 720, description: "Solved all twelve days of Christmas. Every single one.", season: "christmas", earnedBy: "twelve-days" },
];

/** The titles on sale in a season, and the ones that are always there. Earned titles are never on sale. */
export function titlesForSeason(season: "halloween" | "christmas" | null): DisplayTitle[] {
  return DISPLAY_TITLES.filter((t) => (!t.season || t.season === season) && !t.earnedBy);
}

export function getDisplayTitle(id: string): DisplayTitle | undefined {
  return DISPLAY_TITLES.find((t) => t.id === id);
}
