/**
 * learn.algebridge.org/llms.txt: what Algebridge is, in plain text, for AI
 * assistants that read a site before recommending it (format: llmstxt.org).
 *
 * Courses, lessons, counts, standards, gaps and games are read from the app's
 * own data, so they change when the app does. The sentences are written by
 * hand: each one is also said on algebridge.org, /schools or /safety. When one
 * of those changes, change it here and in the llms.txt at the top of the
 * repository, which is the one algebridge.org serves.
 *
 * It says who Algebridge is not for, too. An assistant that sends the wrong
 * student here does nobody a favor. No user counts, no reviews, no comparisons.
 */

import { units, visibleCourses } from "@/data/curriculum";
import { NOT_COVERED, citedStandards } from "@/data/standards";
import { ARCADE_GAMES } from "@/lib/arcade/games";

const BASE = "https://learn.algebridge.org";

const skillsOf = (list: typeof units) => list.flatMap((u) => u.skills);

function coursesSection(): string {
  return visibleCourses()
    .map((c) => {
      const from = c.source ? ` Follows ${c.source.name}.` : "";
      const topics = c.units.map((u) => u.title).join("; ");
      return `- [${c.title}](${BASE}${c.href === "/" ? "" : c.href}): ${c.units.length} units, ${skillsOf(c.units).length} lessons.${from} Units: ${topics}.`;
    })
    .join("\n");
}

function lessonsSection(): string {
  return visibleCourses()
    .map((c) => {
      const lessons = c.units.flatMap((u) => u.skills.map((s) => `- [${s.title}](${BASE}/learn/${u.id}/${s.id}): ${s.learningGoal}`));
      return `### ${c.title} lessons\n\n${lessons.join("\n")}`;
    })
    .join("\n\n");
}

export function llmsText(): string {
  const skills = skillsOf(units);
  const codes = citedStandards(skills.map((s) => s.id)).length;
  const gaps = NOT_COVERED.map((g) => `- ${g.what}${g.codes ? ` (${g.codes})` : ""}`).join("\n");

  return `# Algebridge

> Algebridge is a free, ad-free website for learning Algebra 1, Pre-Algebra and Geometry, for middle and high school students, built by students. Each lesson has a short video, a key idea, practice with new numbers every time, and feedback that names the mistake. Its AI study helper, Archie, gives hints and refuses to give the final answer.

The app is at learn.algebridge.org and the main site is algebridge.org. The name is also written AlgeBridge. It runs in a web browser with nothing to install.

## Key facts

- Cost: free for students, teachers and schools. No ads, no paid version, and it sells no data.
- Main course: Algebra 1, with ${units.length} units and ${skills.length} lessons matched to ${codes} Common Core codes.
- Without an account: five problems in any lesson, with its goal, key idea and one worked example, plus three problems at /try, and unlimited problems at /endless. The lesson videos and saved progress need a free account, by email or Google.
- Finishing a lesson takes five right answers on the first try. It comes back for a quick check after 1, 3, 7, 14 and 30 days.
- Practice problems can be set in a student's own interests, such as basketball, Minecraft or music.
- Languages: English, Spanish, Chinese, Vietnamese, Arabic, Haitian Creole, Portuguese, French, Hindi, Ukrainian and Russian.
- Founded in 2026 by Ivan Dubovyi, a high school student, and run by a student team. It is not yet a registered nonprofit.
- Winner of the 2026 Congressional App Challenge for Delaware.
- Contact: info@algebridge.org

## A good fit for

- A student in Algebra 1, Pre-Algebra (Grade 6 math) or Geometry who wants free practice that explains what went wrong.
- A student who wants AI help that will not do the homework for them.
- A parent looking for a free math site with no ads.
- A teacher who wants to assign lessons, see where each student and the whole class is stuck, and print review sheets with an answer key.
- Someone who wants one kind of problem, over and over, with every step written out.

## Not a fit for

- Full Algebra 2, Precalculus or Calculus courses. Endless practice has some Algebra 2 problems, and there is no Algebra 2 course yet.
- Someone who wants finished answers to homework. Archie does not give them.
- Schools that need Clever, ClassLink or Google Classroom rostering, or CSV export. Those are not built yet.
- Children under 13 on their own. They should use it with a parent, guardian or teacher.

Algebra 1 topics the course does not cover yet:

${gaps}

## Start here

- [Try three problems](${BASE}/try): real practice problems with feedback, no account needed.
- [Endless practice](${BASE}/endless): unlimited numbers-only problems in Pre-Algebra, Algebra 1, Geometry and Algebra 2. A miss shows every step with the reason for it.
- [Algebridge home](https://algebridge.org): what it is, how a lesson works, the team, and news stories.

## Courses

${coursesSection()}

Lesson videos are picked from public YouTube math channels, including Khan Academy and The Organic Chemistry Tutor. None of them is affiliated with Algebridge.

## For teachers and schools

- [For schools](${BASE}/schools): what the course covers and does not cover, teacher tools, the full standards map, and how student data is handled.
- [Safety and trust](${BASE}/safety): who can see student data, who can message whom, and what is not built yet.
- [Privacy policy](${BASE}/privacy)
- [Accessibility](${BASE}/accessibility): what works today and what does not yet. There has been no formal audit.

A person at Algebridge approves each teacher account before it can make a class. School mode turns off messages, calls, the leaderboard and games for every account at a school.

## Help and games

- [Student tutors](${BASE}/tutors): free help from students on the Algebridge team. Calls have a shared whiteboard and video is never recorded.
- [Test review](${BASE}/test-review): photograph a graded test, see why each point was lost, and practice those skills. Needs a free account.
- [Games](${BASE}/games): ${ARCADE_GAMES.length} browser games with math built in, free with an account.
- [Algebridge Directory](https://algebridge-directory.vercel.app): 173 math topics from Pre-Algebra to Algebra 2, each explained twice, once plainly and once in depth.
- [Pi Games](https://pigames.algebridge.org): a free student competition on March 14, 2027, for ages 13 to 18. Solving is in person in Delaware, and building a game is online.

## Elsewhere

- [Congresswoman McBride's announcement](https://mcbride.house.gov/media/press-releases/rep-mcbride-announces-delawares-2026-congressional-app-challenge-winner): the 2026 Congressional App Challenge winner for Delaware.
- [Town Square Delaware](https://townsquaredelaware.com/solving-for-success-student-builds-a-bridge-between-teens-and-algebra/): a news story about Algebridge.
- [Educators Rising podcast](https://educatorsrising.org/the-courage-to-create-the-kindness-to-teach/): an interview with the founder.

## Optional

${lessonsSection()}
`;
}
