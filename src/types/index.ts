import type { InterestProfile } from "@/lib/interests";

export type MasteryLevel = "locked" | "attempted" | "familiar" | "proficient" | "mastered";

export type ProblemType =
  | "numeric"
  | "multiple-choice"
  | "error-analysis"
  | "step-order";

export interface Video {
  id: string;
  title: string;
  channel: string;
  duration: string;
  youtubeId: string;
  /** What this video explains, in plain words, written from its transcript (one sentence). */
  covers?: string;
  /** Play only the useful part: start here (seconds into the video)... */
  start?: number;
  /** ...and stop here (seconds into the video). */
  end?: number;
}

/** How a numeric problem's answer is given, when it is not one typed number. */
export type AnswerForm = "point" | "point-steps" | "graph-point" | "graph-line" | "graph-parabola" | "graph-inequality";

/** A graph printed on a card. Plain data, so a bank rebuilt from its seed carries the same one. */
export interface ProblemGraph {
  /** The window. Six squares each way from 0 when left out. */
  x?: [number, number];
  y?: [number, number];
  /** What one square is worth, for a graph of a real situation. */
  xStep?: number;
  yStep?: number;
  /** What the axes measure, when they are not plain x and y. */
  axes?: [string, string];
  /** Lines, curves and inequalities, each as its equation; < and > draw dashed, and an inequality is shaded. */
  lines?: { rel: string; marks?: [number, number][] }[];
  points?: { x: number; y: number; label?: string }[];
}

export interface PracticeProblem {
  id: string;
  type: ProblemType;
  prompt: string;
  /** LaTeX or plain text hint shown after 2 wrong attempts */
  hint: string;
  /** For numeric / multiple-choice */
  answer?: string | number;
  choices?: string[];
  /** For error-analysis: which step index is wrong (0-based) */
  wrongStepIndex?: number;
  steps?: string[];
  /** For step-order: correct order as indices */
  correctOrder?: number[];
  /**
   * For numeric answers that don't come out even: the decimal place the
   * student should round to (1 = tenths, 2 = hundredths, 3 = thousandths).
   * When set, the prompt tells them the place and grading compares both
   * values rounded to it.
   */
  decimalPlaces?: number;
  /**
   * For a system of two equations, where the answer is both values, written
   * as "(x, y)": "point" asks for the pair in one go, "point-steps" walks it
   * (pick the variable to solve first, give it, then the other one).
   * The "graph-" forms are drawn on a grid (see lib/graph-answer.ts): the key
   * is the point, or the equation of the line, curve or shaded region.
   */
  answerForm?: AnswerForm;
  /** A graph on the card to read, or the one already on the grid the student draws on. */
  graph?: ProblemGraph;
  /**
   * How much setting up the problem takes, on a skill that ramps: 1 is the
   * idea on its own, 3 is all of it. A session starts at 1 and moves up with
   * the student (rampUp in lib/problem-order.ts). Left out, a skill has no ramp.
   */
  level?: 1 | 2 | 3;
  explanation: string;
  /**
   * Wrong answers this problem invites, each with why it comes up. A student
   * who gives one is told what went wrong in their own terms (see
   * lib/diagnose.ts), instead of "try again".
   */
  traps?: Trap[];
}

/** A classic wrong answer for a problem shape, and the slip behind it. */
export interface Trap {
  value: string | number;
  /** Why that answer comes up, written to the student, with the right answer left out. */
  why: string;
  /**
   * Where the slip happens: the index of the step, in the problem's
   * explanation split on "→" (explanationSteps), whose work this wrong
   * answer gets wrong. The wrong-answer note highlights that step.
   */
  step?: number;
}

export interface Skill {
  id: string;
  title: string;
  description: string;
  learningGoal: string;
  keyIdea: string;
  video: Video;
  backupVideo?: Video;
  problems: PracticeProblem[];
  /** Generator key for infinite practice variations */
  generatorKey?: string;
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  description: string;
  icon: string;
  skills: Skill[];
}

export interface SkillProgress {
  skillId: string;
  level: MasteryLevel;
  problemsAttempted: number;
  problemsCorrect: number;
  /** Rolling window of the most recent attempt results (true = correct) */
  recentResults?: boolean[];
  lastPracticed?: string;
  videoWatched: boolean;
  /** True only once real playback tracking (or a time-gated manual confirm) verified the watch. */
  videoWatchedVerified?: boolean;
  /** Legacy: the run of correct answers from the five-in-a-row rule. Only read to carry old saves over. */
  correctStreak?: number;
  /** ISO time the skill was finished (from Oct 30 2026; older saves use lastPracticed). */
  completedAt?: string;
  /** Problems answered right on the first try. Five of these completes the skill. */
  solved?: number;
  /** Opened ahead of the learning path by passing "Show what you know". */
  openedBy?: "check";
  /** The day (YYYY-MM-DD) of the last "Show what you know" try, one a day. */
  checkedOn?: string;
}

/** One try at one practice problem, kept so a teacher can see the work. */
export interface ProblemLogEntry {
  skillId: string;
  /** The problem as the student saw it. */
  prompt: string;
  type: ProblemType;
  /** What the student gave: typed text, the choice, or the step picked. */
  given: string;
  /** The right answer, when the problem has one to show. */
  answer?: string;
  correct: boolean;
  /** 1 for the first try at this problem, 2 for the second, and so on. */
  attempt: number;
  /** Seconds from the problem showing to this answer. */
  seconds: number;
  /** ISO time of the answer. */
  at: string;
}

export interface UserProgress {
  skills: Record<string, SkillProgress>;
  /** The most recent practice tries, newest last (PROBLEM_LOG_MAX). */
  problemLog?: ProblemLogEntry[];
  currentUnitId?: string;
  currentSkillId?: string;
  streak: number;
  lastVisit?: string;
  loginPromptDismissed: boolean;
  totalProblemsSolved: number;
  xp: number;
  badges: string[];
  soundEnabled: boolean;
  musicEnabled: boolean;
  onboarded: boolean;
  /** One-time migration marker: clears "watched" flags earned before real playback tracking existed. */
  videoTrackingMigratedV1?: boolean;
  /** In-game currency earned from lessons and spent in the shop. */
  bridgeys: number;
  /** Total Bridgeys ever earned (never decreases). */
  bridgeysLifetime?: number;
  /** Currently equipped house exterior style. */
  houseStyleId: string;
  /** House styles the student owns (includes the free starter cottage). */
  ownedHouseStyles: string[];
  /** Furniture item IDs purchased but not necessarily placed. */
  ownedFurniture: string[];
  /** Legacy slot-based placement, migrated to placedFurnitureItems. */
  placedFurniture: Record<string, string>;
  /** Free-position furniture inside the house (percent coords 0-100). */
  placedFurnitureItems?: PlacedFurnitureEntry[];
  /** Purchasable display titles (separate from XP level titles). */
  ownedTitles: string[];
  /** Title shown on profile and leaderboard. */
  equippedTitleId?: string;
  /** Right answers given during a season, by season key ("halloween-2026"): the seasonal award reads it (lib/season.ts). */
  seasonal?: Record<string, number>;
  /** Skill and unit IDs that already paid out Bridgey rewards (prevents double-claim). */
  bridgeyRewardsClaimed?: { complete: string[]; units?: string[] };
  /** Shown on the leaderboard (as "First L."). On unless the student hides themselves. */
  leaderboardOptIn?: boolean;
  /** One-time switch: saves from the week the board was opt-in are put back on it. */
  leaderboardDefaultV2?: boolean;
  /** One-time switch (11 Oct 2026): every save goes back on the board, on by default again. */
  leaderboardDefaultV3?: boolean;
  /** One-time migration: backfill Bridgey economy fields for older saves. */
  bridgeyEconomyMigratedV1?: boolean;
  /** One-time migration: slot furniture → free-position coords. */
  housePlacementMigratedV2?: boolean;
  /** When each unit was finished (unit id → ISO time), the date on its certificate. */
  certificates?: Record<string, string>;
  /** When the last unit of the course was finished, the date on the course certificate. */
  courseCompletedAt?: string;
  /** What the student is into; practice problems are set in these. */
  interests?: InterestProfile;
  /** Garden ornaments the student owns. */
  ownedOrnaments?: string[];
  /** Ornaments standing in the yard, in world metres around the pad. */
  placedOrnaments?: PlacedOrnamentEntry[];
  /** Rink decorations bought, by id. */
  ownedRinkItems?: string[];
  /** Rink decorations standing in the backyard, by slot id. */
  rinkDecor?: Record<string, string>;
  /** The games' day, shared by the rink and every court: what they have paid today, and Veronica's best run. */
  rink?: { day: string; earned: number; solved: number; best: number };
  /** The best run of right answers in each team game, by game id. */
  gameBest?: Record<string, number>;
  /** When this copy was last written, so the newer of two copies can be kept. */
  updatedAt?: string;
  /** Seconds spent active on the platform (tab visible, input within the last minute). Counted from activeSince. */
  activeSeconds?: number;
  /** When active-time counting began for this save (ISO). Wrapped shows it so the number is honest. */
  activeSince?: string;
  /** Days (YYYY-MM-DD) with any active time, the latest 400. */
  activeDays?: string[];
  /** Today's right answers toward the daily goal, and whether its Bridgeys were paid. */
  daily?: { day: string; right: number; paid: boolean; /** Bridgeys today's answers paid, toward ANSWER_PAY_CAP. */ coins?: number };
  /** The days the daily goal was reached (YYYY-MM-DD, the latest 30): the house's plants grow with them. */
  goalDays?: string[];
  /**
   * The Twelve Days of Christmas (lib/twelve-days.ts), by season year
   * ("2026"): the days solved, and the days whose Bridgeys were paid.
   */
  twelveDays?: Record<string, { solved: number[]; paid: number[] }>;
  /** Arcade saves (lib/arcade/saves.ts): every public/arcade game's localStorage entries, copied here so they follow the account. */
  arcade?: { at: string; saves: Record<string, string> };
  /** The unit arena (lib/arena.ts): bosses beaten (unit ids) and best scores by "unitId:mode". */
  arena?: { beaten: string[]; best: Record<string, number> };
  /** The week (its Monday) a bed's rest day was last used to keep the streak. */
  restDayWeek?: string;
  /** The colour a student chose for a piece, by item id: a swatch id from furniture-art. */
  itemColors?: Record<string, string>;
  /** The house at night, with the lamps on. */
  houseNight?: boolean;
  /** The student's character, who stands on the porch and walks the street. */
  avatar?: AvatarSpec;
  /** Plots bought in real cities (lib/world.ts), where their house stands there too. */
  cityPlots?: { city: string; plot: string }[];
}

/**
 * A yard ornament, stored in WORLD coordinates rather than screen percentages.
 * Screen coords are only true for one camera angle, so anything stored that
 * way slides off the moment the view is spun.
 */
export interface PlacedOrnamentEntry {
  instanceId: string;
  itemId: string;
  /** Metres east of the pad centre. */
  x: number;
  /** Metres north of the pad centre. */
  z: number;
  /** Switched off (the lamp post). */
  off?: boolean;
  /** Turned round, in degrees, a multiple of 45 (0 faces the street). */
  turn?: number;
}

/**
 * A student's own 3D character, as they made it: colours from the palettes
 * in lib/avatar.ts and a few picks. Built in lib/house3d/figure.ts.
 */
export interface AvatarSpec {
  /** Girl or boy: the build of the body and the face. */
  figure: "girl" | "boy";
  skin: string;
  hair: string;
  hairColor: string;
  eyes: string;
  top: string;
  topColor: string;
  bottom: string;
  bottomColor: string;
  shoes: string;
  extras: string[];
  build: "slim" | "medium" | "broad";
  height: "short" | "medium" | "tall";
}

export interface PlacedFurnitureEntry {
  instanceId: string;
  itemId: string;
  /** Horizontal position as % of room width (0-100). */
  x: number;
  /** Vertical position as % of room height (0-100). */
  y: number;
  /** Which floor it stands on. Older saves have no floor and are downstairs. */
  floor?: HouseFloor;
  /** On the floor (the default) or hung on the wall above it. */
  surface?: HouseSurface;
  /** Switched off: a lamp dark, a screen blank. Pieces that light up only. */
  off?: boolean;
  /** Turned round, in degrees, a multiple of 45 (0 faces the room's open side). Standing and hanging-from-the-ceiling pieces only. */
  turn?: number;
}

export type HouseFloor = "down" | "up";
export type HouseSurface = "floor" | "wall";

export interface HouseStyle {
  id: string;
  name: string;
  emoji: string;
  price: number;
  description: string;
  wallColor: string;
  floorColor: string;
  accentColor: string;
  /** Cartoon interior room background. */
  interiorImage?: string;
}

export interface FurnitureItem {
  id: string;
  name: string;
  /** @deprecated The art is a drawing now; kept for old saves' messages. */
  emoji?: string;
  price: number;
  /** A prize for finishing this unit. Never sold; price is 0. */
  earnedBy?: string;
  /** A Twelve Days of Christmas gift (lib/twelve-days.ts): given for solving this day. Never sold; price is 0. */
  twelveDay?: number;
  /** One line under the name in the shop. */
  blurb?: string;
  /** In the shop only during this season (lib/season.ts); owned ones stay. */
  season?: "halloween" | "christmas";
  /** @deprecated Legacy slot id, only used when migrating old saves. */
  slot: FurnitureSlot;
  /** Prestige value used for "best item in house" on the leaderboard. */
  prestige: number;
  rarity: "common" | "rare" | "legendary";
  /** Cartoon shop / in-room illustration (PNG or SVG path). */
  imageSrc?: string;
  /** Display width in the room (px at 800 reference width). */
  displayWidth?: number;
  /** Can hang on a wall as well as stand on the floor: pictures, shelves, lights. */
  mount?: "wall";
}

export type FurnitureSlot =
  | "back-left"
  | "back-center"
  | "back-right"
  | "mid-left"
  | "mid-center"
  | "mid-right";

export interface DisplayTitle {
  id: string;
  name: string;
  /** Bridgeys; also sets the tier (src/lib/titles.ts). */
  price: number;
  description: string;
  /** On sale only in this season (lib/season.ts); owned ones stay. */
  season?: "halloween" | "christmas";
  /** Never sold: given for something done (the price only sets the plate's tier). */
  earnedBy?: "twelve-days";
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  bridgeys: number;
  completedSkills: number;
  bestFurnitureName: string | null;
  bestFurnitureValue: number;
  equippedTitle: string | null;
  rank: number;
}

export type UserRole = "student" | "teacher" | "tutor";

export interface Profile {
  id: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  avatarUrl: string | null;
  bio: string | null;
  isAdmin: boolean;
  /**
   * Set by an admin in the database, never by the client: the shop charges
   * this account nothing. For the founder's own accounts.
   */
  unlimitedBridgeys: boolean;
}

export interface GroupInfo {
  id: string;
  name: string;
  kind: "all_tutors" | "algegroup";
  createdBy: string | null;
  memberCount?: number;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName?: string | null;
  body: string;
  createdAt: string;
}

/** A tutor as seen in the public tutors directory. */
export interface TutorDirectoryEntry {
  id: string;
  displayName: string | null;
  avatarUrl: string | null;
  bio: string | null;
}

/** A student as seen by a tutor in their student database. */
export interface StudentDirectoryEntry {
  id: string;
  displayName: string | null;
  email: string | null;
  avatarUrl: string | null;
  /** May the signed-in tutor message or ring this student now? Tutors see every student but reach only those who asked them for help or wrote first. */
  reachable: boolean;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

/** One row of a user's inbox: the other participant + last message. */
export interface ConversationSummary {
  otherId: string;
  otherName: string | null;
  otherAvatarUrl: string | null;
  otherRole: UserRole;
  lastMessage: string;
  lastAt: string;
  unread: number;
}

/** Colors a teacher can tag a class with, so periods are scannable. */
export type ClassColor = "blue" | "emerald" | "amber" | "violet" | "rose" | "slate";

export interface ClassInfo {
  id: string;
  name: string;
  joinCode: string;
  createdAt: string;
  studentCount: number;
  /** e.g. "Period 3" or "Block B". */
  period: string | null;
  /** e.g. "8th grade". */
  gradeLevel: string | null;
  color: ClassColor;
  /** Manual sort order within a teacher's class list. */
  position: number;
  archived: boolean;
}

/** Fields a teacher can set when creating or editing a class. */
export interface ClassDraft {
  name: string;
  period?: string | null;
  gradeLevel?: string | null;
  color?: ClassColor;
}

/**
 * A unit (or a single skill inside it) a teacher has assigned to a class,
 * optionally with a due date.
 */
export interface ClassAssignment {
  id: string;
  classId: string;
  unitId: string;
  /** null = the whole unit. */
  skillId: string | null;
  title: string | null;
  note: string | null;
  dueDate: string | null;
  position: number;
  createdAt: string;
}

export interface RosterStudent {
  id: string;
  email: string | null;
  displayName: string | null;
  joinedAt: string;
  stats: CourseStatsSummary | null;
  /** Last time this student's progress was written to the cloud. */
  lastActiveAt: string | null;
  /** Normalized progress, so the roster can score assignments client-side. */
  progress: UserProgress | null;
}

/** Trimmed-down subset of CourseStats needed for the teacher roster view. */
export interface CourseStatsSummary {
  percent: number;
  completedSkills: number;
  totalSkills: number;
  level: number;
  levelTitle: string;
  streak: number;
  xp: number;
  badgeCount: number;
  problemsSolved: number;
}

export interface GeneratedProblem {
  id: string;
  type: ProblemType;
  prompt: string;
  hint: string;
  answer: string | number;
  choices?: string[];
  /** See PracticeProblem.decimalPlaces, rounding place for numeric answers. */
  decimalPlaces?: number;
  /** See PracticeProblem.answerForm. */
  answerForm?: AnswerForm;
  /** See PracticeProblem.graph. */
  graph?: ProblemGraph;
  explanation: string;
}
