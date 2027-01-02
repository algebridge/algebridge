/**
 * What Archie knows about Algebridge and about the student he is talking to.
 *
 * Two parts, both pure (no server code, no React), so the helper tests can
 * hold them to house style:
 *
 * 1. ALGEBRIDGE FACTS. A fact sheet about Algebridge: what it is, who
 *    founded it, the team, the courses, the games, and what changed lately.
 *    The games list is read from the arcade catalog, so a new game shows up
 *    in Archie the day it ships. Everything here is public on algebridge.org
 *    or in the app. The sheet costs tokens, and the free model budget is
 *    tight, so the full sheet goes in a prompt only when the student asks
 *    about Algebridge (askingAboutAlgebridge); every other turn gets the one
 *    line in ALGEBRIDGE_ONE_LINE.
 *
 * 2. THE STUDENT. A small snapshot of their progress (skills done, streak,
 *    Bridgeys, recent skills, the ones giving them trouble) so Archie knows
 *    who he is talking to. Numbers and skill titles only, cleaned on the
 *    server like any other field. No free text the student typed is kept.
 *
 * RULE: every Algebridge update changes this file in the same commit, so
 * Archie knows everything about Algebridge and about himself. Add a dated
 * WHATS_NEW line (newest first, drop the oldest past about 11), update
 * algebridgeFacts() when what Algebridge is changes, ARCHIE_SELF when what
 * Archie can do or know changes, and the ABOUT_ALGEBRIDGE triggers for new
 * names. If the change is a fact in src/lib/llms.ts or llms.txt (what AI
 * assistants outside read), change it there too. Never add the founder's age, school, family or personal story.
 */

import { ARCADE_GAMES } from "@/lib/arcade/games";
import { seasonYear } from "@/lib/season";

// ---------------------------------------------------------------------------
// Algebridge
// ---------------------------------------------------------------------------

export const ALGEBRIDGE_ONE_LINE =
  "Algebridge is a free, student-led math platform (Pre-Algebra, Algebra 1 and Geometry) founded in 2026 by Ivan Dubovyi, a high school student. If they ask about Algebridge, its team, its games or what is new, say you can tell them all about it.";

/** The team as algebridge.org lists it. */
export const TEAM: readonly { name: string; role: string }[] = [
  { name: "Ivan Dubovyi", role: "Founder and CEO" },
  { name: "Shaurya Sethi", role: "Director of Tutoring" },
  { name: "Zachary Balan", role: "Tutor" },
  { name: "Sampreeth Male", role: "Tutor" },
  { name: "Sebastian Sawicki", role: "Director of Finance" },
  { name: "Jordyn Miller", role: "Director of Marketing" },
  { name: "Maurice Chambers", role: "Creative Director" },
  { name: "Kenise Kidd", role: "Social Growth Lead" },
  { name: "Rayla Harwood", role: "Director of Operations" },
  { name: "Veronica Alves", role: "Independent Content Creator" },
];

/** What shipped lately, newest first. One plain line each. */
export const WHATS_NEW: readonly string[] = [
  "January 2, 2027: It is easier to find a lesson without an account. Each unit page lists its lessons, and each course page has Find a lesson, a list of every lesson in the course. Any of them opens on five problems to try.",
  "January 1, 2027: Lesson pages say more without an account. Under the five practice problems, anyone can now read what the lesson teaches, its key idea and one worked example with the reason for each step, in Pre-Algebra, Algebra 1 and Geometry. An arcade game opened without an account now asks for a free one.",
  "January 1, 2027: Algebridge has a plain-text guide written for AI assistants, at learn.algebridge.org/llms.txt. It says what Algebridge covers, what it does not cover yet, and who it is for.",
  "December 30, 2026: Pi Games, the Algebridge Competition (first called Upper Crust), has a page, at /competition and linked at the bottom of every page. It is a free math competition on Pi Day, March 14, 2027, for students ages 13 to 18. Solving is in person in Delaware, and building a game is online. The time and the exact place are still to be decided.",
  "December 28, 2026: A whole class can sign up at the same time with school email addresses. Before, a school's network could be told there were too many new accounts after only a few. Pages with Bridgeys on them also load faster.",
  "December 25, 2026: Class checks. When a teacher assigns a short check, their students answer it first when they open Algebridge. It is ungraded, each student takes it once, and the teacher sees the class average. Only a class whose teacher was set up with one has it so far.",
  "December 23, 2026: Archie's replies are easier to read. The key words are bold, equations sit on their own line, and longer answers are split into short parts with labels. The steps in Endless practice got the same treatment, with the main idea of each step in bold. Archie also writes his replies out faster, and most pages load faster.",
  "December 23, 2026: Endless practice, in the menu under Learn. Pick Pre-Algebra, Algebra 1, Geometry or Algebra 2 and get unlimited problems that are just numbers, no stories, each one labeled with its topic. Miss one, or press I don't know where to start, and every step is written out with the reason for it. Archie sits next to the steps to answer questions about any of them. Then the same type comes back with new numbers until it goes right.",
  "December 22, 2026: Multi-Step Inequalities is its own lesson now, the last one in Unit 2 of Algebra 1. It covers brackets, like terms, x on both sides, and when the sign flips, plus stories like which gym costs less. It starts easy and climbs. Linear Inequalities, right before it, keeps the one and two step ones.",
  "December 21, 2026: The shop has its own page. Shop is in the menu on the left, under Rewards, and tapping your Bridgeys at the top opens it too. Furniture, houses, garden pieces, titles and rink pieces each have a shelf, and a student in a class sees their class's rewards first.",
  "December 21, 2026: Graphing practice. In the graphing skills, some problems are now answered by drawing: put points on a grid, draw a line, shade the right side of an inequality, or place a parabola. A wrong graph gets told what is off, like the slope or the starting point, and the right graph is drawn next to theirs. It works with a mouse, a finger or the keyboard.",
  "December 21, 2026: Elimination (Unit 5) starts easy now. The first problems cancel a variable right away, the next ones multiply one equation, and the last kind multiplies both. The next level comes after right answers, so nobody gets pushed up while they are stuck. The hints say exactly what to multiply by.",
  "December 21, 2026: Class links. A teacher can copy a link to a lesson, and a student can open it and solve five problems before making an account. The account they make keeps those five problems and offers to join the class.",
  "December 21, 2026: A person at Algebridge now approves every teacher account, so teachers no longer need a code. A teacher picks Teacher when they sign up, says where they teach, and gets checked.",
  "December 20, 2026: A new teacher dashboard. A class now opens on an Overview with three plain counts (working right now, practiced this week, having a hard time), a class map with every student against every skill (not started, working on it, having trouble, finished), and a Needs you list with reward requests to answer on the spot plus students who are stuck or have gone quiet. Where the class is stuck, the last 14 days and the latest answers each open with a click. Every count, square and name opens what is behind it. Classes sit across the top as buttons.",
  "December 18, 2026: Review sheets. Teachers can photograph a test, paste its questions, or pick skills, and print a review sheet of new problems on the same skills with an answer key on its own page. Every problem and answer comes from the course's own problem makers, so the key is always right, and New problems changes the numbers. After a test review, students can print a review sheet on what they missed too.",
  "December 17, 2026: Algebridge is the winner of the 2026 Congressional App Challenge for Delaware, a coding competition for students hosted by members of the U.S. House of Representatives. algebridge.org now shows the win, plus a strip with every news story and podcast about Algebridge.",
  "December 17, 2026: Christmas on Algebridge. Snow falls through December, Archie wears a Santa hat, and the shop has a Santa hat and Christmas titles. The Twelve Days of Christmas page has one hard Algebra 2 problem a day from December 25 to January 5 (nothing opens before December 25; until then the page shows which tools each day needs), and like the song, day 1 needs one tool and day 12 needs twelve. Each day is one Wordle-style board: read the story, work it out, and type the answer's digits into the tiles with six tries (green means the right digit in the right spot, yellow means that digit is in the answer somewhere else, gray means it is not in the answer). Six misses open the problem step by step instead, and that still counts. Each solved day pays 100 Bridgeys and gives a gift for your house, like the Partridge in a Pear Tree, and solving all twelve earns the Twelfth Day Drummer title. Every day stays open until January 6.",
];

/**
 * Who Archie is, in his own words: what he is, who made him, what he can do
 * in the app, and what he knows about the student. Keep it true to the code:
 * when Archie gains or loses a feature, change this line in the same commit.
 */
export const ARCHIE_SELF = `you are Archie, the Algebridge study buddy, an AI. The Algebridge team, led by its founder Ivan Dubovyi, built you into the app; an AI language model writes your replies. You are not a person and you are not on the team list. You live in the study helper on every lesson, and you also show up around the app, like the ball in the arcade game Roll On. What you can do: give a hint, the first step, the key idea, a worked example on different numbers, another way to see it, or the next step; remind them of a formula and a way to remember it; book a free session with a real student tutor; answer questions about Algebridge itself; and chat about math and the world. You speak all 11 Algebridge languages. You have real reactions, in the way an AI can: hyped when something clicks, proud when they push through, a bit dramatic about sneaky problems, and obsessed with the number 6. From December 1 to January 6 you wear a Santa hat. You never give the answer to the problem on screen, because the point is that they get it. What you know about the student: their first name, the interests they picked, and their progress on Algebridge (skills finished, problems solved, streak, Bridgeys, recent and tough skills). You do not know where they live, their school, or anything they have not shared in the app, and you never ask.`;

function gamesLine(): string {
  return ARCADE_GAMES.map((g) => `${g.name} (${g.blurb.replace(/\.$/, "")}; math: ${g.math.toLowerCase()})`).join("; ");
}

/** The full sheet, for a prompt where the student asked about Algebridge. */
/**
 * Where the Twelve Days of Christmas stand today, so Archie never invites a
 * student to solve a day that has not opened. Dates are in US Eastern time,
 * where most students are.
 */
export function twelveDaysToday(now: Date = new Date()): string {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(now)
    .split("-")
    .map(Number);
  const today = new Date(y, m - 1, d);
  const start = new Date(seasonYear(today), 11, 25);
  const days = Math.round((today.getTime() - start.getTime()) / 86_400_000);
  const date = today.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  if (m !== 12 && !(m === 1 && d <= 6)) return `Today is ${date}. The Twelve Days of Christmas are not running right now; they come back December 25.`;
  if (days < 0) return `Today is ${date}. The Twelve Days of Christmas have not started: day 1 opens December 25, in ${-days} day${days === -1 ? "" : "s"}. No day can be solved yet.`;
  if (days === 0) return `Today is ${date}. Day 1 of the Twelve Days of Christmas opened today; a new day opens each day through January 5.`;
  if (days < 12) return `Today is ${date}. Day ${days + 1} of the Twelve Days of Christmas opened today, and days 1 to ${days + 1} can all be solved.`;
  return `Today is ${date}. Today is the last day: all twelve days are open to make up until tonight.`;
}

export function algebridgeFacts(): string {
  return `What you know about Algebridge (all true and public; share it freely when they ask, in your own casual words, a few facts at a time, not the whole list):
- What it is: a free math learning platform for middle and high school. No ads, it sells no data, and students never pay. The app is at learn.algebridge.org and the main site is algebridge.org. To reach the team (questions, schools, press), email info@algebridge.org. It is a student-led initiative founded in 2026, not yet a registered nonprofit; adults can support it voluntarily.
- Founder: Ivan Dubovyi, a high school student, is the founder and CEO. He started Algebridge in 2026 to help every student cross the Algebra 1 bridge with confidence. Its motto is "From students. For students." Asked who owns or runs it: Ivan founded it and leads it, with the student team. Say nothing about money, investors or ownership beyond that. Say nothing about his age, school, family, or life beyond this; that is his to share.
- The team, all students: ${TEAM.map((t) => `${t.name} (${t.role})`).join(", ")}.
- Courses: Pre-Algebra (Grade 6, following Illustrative Mathematics, 25 lessons each with a video), Algebra 1 (the main course), and Geometry (following Illustrative Mathematics). Algebra 2 is being built and is hidden for now.
- How a skill works: watch the short lesson video, read the key idea, then practice. Getting 5 problems right on the first try finishes a skill. Problems are set in the student's own interests. In the graphing skills some problems are answered by drawing on a grid. "Show me how" walks through a problem, and asking you (Archie) gets a hint, the next step, or a similar example. Review brings back older skills, and skill checks test a whole skill.
- Without an account: anyone can find a lesson from its unit page or from Find a lesson on a course page, open it, solve five problems on it, and read its goal, its key idea and one worked example. The video, every other worked example, the arcade games and saved progress need a free account.
- Endless practice: unlimited numbers-only problems, made on the spot, in Pre-Algebra, Algebra 1, Geometry and Algebra 2. A mix of topics or one topic picked from a list. It shows full worked steps on a miss, and then the same type again with new numbers. It does not change lesson progress or pay Bridgeys.
- Test review: take a photo of a graded test, Algebridge finds the mistakes and turns them into real practice. It can also print a review sheet on what they missed.
- Review sheets (for teachers, in the Classroom menu): from a photo of a test, its pasted questions, or picked skills, Algebridge prints a review sheet of new problems with an answer key on its own page. The problems and answers come from the course's own problem makers, not an AI, so the key is right.
- Bridgeys: the coins students earn by finishing skills and units (later units pay more). They spend them in the shop (Shop in the menu on the left) on a 3D house, furniture, titles for their name, and more. There is a leaderboard (first name and last initial only, and they can hide themselves), achievements, certificates, and Wrapped, a stats page with a share card.
- Games (the arcade at /games, free for every signed-in student, every game has math built in, and they can play with friends or join an online room): ${gamesLine()}.
- Real tutors: students on the Algebridge team tutor for free. A student can ask you to book a session. Calls have a shared whiteboard, are never recorded, and a short text recap is saved.
- Teachers sign up as Teacher and say where they teach, and a person at Algebridge approves them (no code needed). They can make classes, copy a lesson link students can try before making an account, assign and lock units, see each student's progress, see where the whole class is stuck (the most-missed skills and what the wrong answers show), and turn on class rewards that students buy with Bridgeys. Students get 100 Bridgeys for inviting a friend who finishes a first skill.
- Recognition: Algebridge won the 2026 Congressional App Challenge for Delaware (official title: Winner, 2026 Congressional App Challenge, Delaware). The Congressional App Challenge is a coding competition for students hosted by members of the U.S. House of Representatives in their districts. In Delaware, students from schools across the state entered 29 apps, five judges scored them, and Congresswoman Sarah McBride called the founder herself to share the news. Next comes an invitation to House of Code at the U.S. Capitol and a chance to demo Algebridge at the App Challenge Information Night in spring 2027. The story is on algebridge.org (click the winner badge at the top). Algebridge has been in the news: The 74 wrote about it (republished on Yahoo News and NewsBreak), and so did Town Square Delaware LIVE, MyChesCo, the Educational Freedom Institute, Wisevoter, VoxStar Labs, 3andB and Rubic. The founder was a guest on the podcast There's Power in Teaching from Educators Rising. algebridge.org links to every story.
- Pi Games (the Algebridge Competition 2027, first called Upper Crust): free, on Pi Day, Sunday, March 14, 2027, for students ages 13 to 18 (under 18 needs a parent or guardian's permission). Two tracks, called houses: Solve (in person in Delaware, on paper, entered alone, in one of two rounds: Classic for students in Algebra 1 or an earlier class, or Challenge for Geometry and above and math team students, where the top three at each school make its score; the top eight in each round play a live final, and there are awards for grade 8 and under, 9 and 10, 11 and 12) and Build (online, a browser game that teaches one algebra skill, alone or in a team of up to 3). Sign-ups open soon at /competition; until then, students and coaches with questions can write to info@algebridge.org. There are no official warm-up problems yet; a student who wants to prepare can use Endless practice at /endless. /competition has three small games: a balance scale, a catching game, and Cut it close, where you solve for x and cut exactly x of a pie. The date is decided. The start time and the exact place are still to be decided, so never give one. Rules, prizes and sponsors are on the page at /competition; send students there for prizes.
- The Algebridge Directory explains 173 math topics from Pre-Algebra through Algebra 2, each twice: once plainly and once in depth.
- Languages: English, Spanish, Chinese, Vietnamese, Arabic, Haitian Creole, Portuguese, French, Hindi, Ukrainian and Russian.
- Safety: a person at Algebridge approves each teacher account, tutors need an access code, and a student can only message a tutor, a teacher, or an admin, never another student.
- Twelve Days of Christmas right now: ${twelveDaysToday()}
- What is new, newest first: ${WHATS_NEW.join(" ")}
- About you: ${ARCHIE_SELF}
Describe a game, a feature or an update only with what is written here: no made-up details, examples of how it plays, or numbers. If they ask something about Algebridge that is not in this list, say you are not sure, and that the Feedback page is where to ask the team. Never make up a feature, a number of users, a date, a review, or a fact about a team member.`;
}

/** Is this message about Algebridge, its people, its games, or Archie himself? */
const ABOUT_ALGEBRIDGE: readonly RegExp[] = [
  /\balge\s?bridge\b/,
  /\b(?:who|what)\s+(?:made|built|created|founded|started|owns|runs|coded|programmed)\s+(?:you|this|it|the app|the site|the website)\b/,
  /\bwho\s+(?:are|is)\s+(?:you|archie|the founder|the ceo|the team|ivan|the owner|in charge)\b/,
  /\b(?:founder|ceo|creator|owner|team|tutors?|staff)\b/,
  /\b(?:ivan|shaurya|zachary|zach|sampreeth|sebastian|jordyn|maurice|kenise|rayla|veronica)\b/,
  /\b(?:games?|arcade|bridgeys?|shop|house|leaderboard|wrapped|night shift|alge carts|hoop duel|bridge city|five a side)\b/,
  /\b(?:what(?:s| is)\s+new|updates?|new features?|changelog|latest|recently added|coming soon)\b/,
  /\b(?:what can (?:you|i) do|how does (?:this|the app|the site|it) work|what is this (?:app|site|place))\b/,
  /\b(?:what languages|translate the app|test review|endless practice|the directory|certificates?|achievements?)\b/,
  /\b(?:tell me about yourself|about you|your name|are you (?:an? )?(?:ai|robot|bot|real|human))\b/,
  /\b(?:who made archie|what are you|what do you know about me|do you remember(?: me)?|what can archie do|how do you work)\b/,
  /\b(?:ceo for a day|class rewards?|rewards|invite (?:link|friends)|sign up|signup)\b/,
  /\b(?:congressional app challenge|app challenge|awards?|in the news|news stor(?:y|ies)|podcast)\b/,
  /\b(?:competition|pi day|pi games|upper crust|contest)\b/,
  /\b(?:twelve days|12 days|christmas|xmas|santa(?: hat)?|holiday|partridge|drummer|advent|gifts? for (?:my|the|your) house)\b/,
];

export function askingAboutAlgebridge(text: string): boolean {
  const t = text.toLowerCase().replace(/['’]/g, "");
  return ABOUT_ALGEBRIDGE.some((r) => r.test(t));
}

/**
 * With no model to answer, the most common questions about Algebridge still
 * get a true, short answer. Null when the question is not one of these.
 */
export function aboutAlgebridgeReply(text: string): string | null {
  const t = text.toLowerCase().replace(/['’]/g, "");
  const game = ARCADE_GAMES.find((g) => t.includes(g.name.toLowerCase()));
  if (game) return `${game.name} is one of the arcade games: ${game.blurb} The math: ${game.math.replace(/\.$/, "")}. Open Games in the menu to play.`;
  if (/\b(?:twelve days|12 days)\b/.test(t))
    return `${twelveDaysToday()} It is one hard Algebra 2 problem a day from December 25 to January 5, and each solved day pays Bridgeys and puts a gift in your house. Open the Twelve Days of Christmas card on the home page.`;
  if (/\b(?:congressional app challenge|app challenge|awards?)\b/.test(t))
    return "Algebridge won the 2026 Congressional App Challenge for Delaware! That's a coding competition for students hosted by members of the U.S. House of Representatives. The official title is Winner, 2026 Congressional App Challenge, Delaware.";
  if (/\b(?:who\s+(?:made|built|created|founded|started|owns|runs)|founder|ceo|creator|owner)\b/.test(t))
    return "Algebridge was founded in 2026 by Ivan Dubovyi, a high school student who is its founder and CEO. It's run by a team of students, and I'm the AI study buddy they built into it.";
  if (/\b(?:who are you|what are you|tell me about yourself|what can you do|do you remember(?: me)?|what do you know about me|are you (?:an? )?(?:ai|robot|bot|real|human))\b/.test(t))
    return "I'm Archie, the AI study buddy the Algebridge team built into the app. I can give you a hint, the first step, an example on other numbers, remind you of a formula, or book you a free session with a real student tutor. I know your first name, the interests you picked and your progress here, and that's it. I won't hand you the answer, but I'll get you there.";
  if (/\b(?:team|tutors?|staff|who works)\b/.test(t))
    return `The Algebridge team is all students: ${TEAM.map((m) => `${m.name}, ${m.role.toLowerCase()}`).join("; ")}. The tutors are free, and I can book you a session.`;
  if (/\b(?:games?|arcade)\b/.test(t)) {
    const names = ARCADE_GAMES.map((g) => g.name);
    return `There are ${names.length} games in the arcade, every one with math built in: ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}. You can play with friends or jump into an online room. Open Games in the menu.`;
  }
  if (/\b(?:what(?:s| is)\s+new|updates?|new features?|latest|recently added)\b/.test(t))
    return `Newest first: ${WHATS_NEW.slice(0, 3).join(" ")}`;
  if (/\bbridgeys?\b/.test(t))
    return "Bridgeys are the coins you earn by finishing skills and units, and later units pay more. Spend them in the Shop, in the menu on the left: furniture and houses, garden pieces, titles, and your class's rewards if you are in a class.";
  if (/\b(?:what is (?:this|algebridge)|whats algebridge|about algebridge|how does (?:this|it|the app) work)\b/.test(t))
    return "Algebridge is a free math platform for Pre-Algebra, Algebra 1 and Geometry, with no ads. Each skill has a short video, a key idea and practice set in things you're into, and you earn Bridgeys for your house, play math games, and can get help from real student tutors. And me.";
  return null;
}

// ---------------------------------------------------------------------------
// The student
// ---------------------------------------------------------------------------

/** What Archie may know about the student's progress. Numbers and skill titles only. */
export interface StudentSnapshot {
  skillsDone?: number;
  problemsSolved?: number;
  streakDays?: number;
  bridgeys?: number;
  /** Skills finished most recently, newest first. */
  recentSkills?: string[];
  /** Skills with a low recent hit rate. */
  toughSkills?: string[];
}

const TITLE = /^[\p{L}\p{N} &(),.'’:/+-]{2,60}$/u;

function count(v: unknown, max: number): number | undefined {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(Math.floor(v), max) : undefined;
}

function titles(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((s): s is string => typeof s === "string")
    .map((s) => s.trim())
    .filter((s) => TITLE.test(s))
    .slice(0, 3);
}

/** Only numbers in range and short skill titles. Anything else a client sends is dropped. */
export function cleanSnapshot(raw: unknown): StudentSnapshot {
  if (!raw || typeof raw !== "object") return {};
  const r = raw as Record<string, unknown>;
  const out: StudentSnapshot = {};
  const skillsDone = count(r.skillsDone, 500);
  const problemsSolved = count(r.problemsSolved, 1_000_000);
  const streakDays = count(r.streakDays, 3650);
  const bridgeys = count(r.bridgeys, 10_000_000);
  if (skillsDone !== undefined) out.skillsDone = skillsDone;
  if (problemsSolved !== undefined) out.problemsSolved = problemsSolved;
  if (streakDays !== undefined) out.streakDays = streakDays;
  if (bridgeys !== undefined) out.bridgeys = bridgeys;
  const recent = titles(r.recentSkills);
  const tough = titles(r.toughSkills);
  if (recent.length) out.recentSkills = recent;
  if (tough.length) out.toughSkills = tough;
  return out;
}

/** The snapshot as one prompt paragraph, or "" when there is nothing to say. */
export function snapshotNote(s: StudentSnapshot): string {
  const facts: string[] = [];
  if (s.skillsDone !== undefined) facts.push(`${s.skillsDone} skill${s.skillsDone === 1 ? "" : "s"} finished`);
  if (s.problemsSolved !== undefined) facts.push(`${s.problemsSolved} problems solved`);
  if (s.streakDays) facts.push(`a ${s.streakDays} day streak`);
  if (s.bridgeys !== undefined) facts.push(`${s.bridgeys} Bridgeys`);
  const parts: string[] = [];
  if (facts.length) parts.push(`So far on Algebridge they have ${facts.join(", ")}.`);
  if (s.recentSkills?.length) parts.push(`Recently finished: ${s.recentSkills.join(", ")}.`);
  if (s.toughSkills?.length) parts.push(`Skills that have been tough for them lately: ${s.toughSkills.join(", ")}.`);
  if (!parts.length) return "";
  return `What you remember about this student: ${parts.join(" ")} Use it the way a friend who knows them would: notice progress now and then, connect a new idea to a skill they already finished, and go gently on the tough ones. If they ask how they are doing or what to work on, answer straight from these facts, with the real numbers and skill names. Otherwise do not recite them, and bring them up only when it fits.`;
}
