// CEO for a Day: every card of the day. Pure data. No DOM, no three.js, so the balance test can run it in node.
// The numbers in this game are game numbers. They are not Algebridge's real statistics.

export const START = { students: 500, trust: 60, team: 60, energy: 70, grades: 70 };

export const PHASES = [
  { id: "morning", name: "Before school", place: "home", light: "dawn", from: 390, to: 460, blocks: 2, line: "Your alarm goes off. So does your phone." },
  { id: "school", name: "School", place: "school", light: "day", from: 480, to: 900, blocks: 3, line: "You run a company. You also have third period." },
  { id: "evening", name: "After school", place: "home", light: "dusk", from: 930, to: 1290, blocks: 4, line: "Six hours. More to do than fits." },
  { id: "night", name: "Night", place: "home", light: "night", from: 1350, to: 1350, blocks: 1, line: "The house is quiet. The laptop is still open." },
];

export const STAT_NAMES = { students: "Students", trust: "Trust", team: "Team", energy: "Energy", grades: "Grades" };

/** Things that keep working after today. power feeds the 30 day forecast. */
export const LOOPS = {
  rosters: "Teachers bring their classes",
  firstMinute: "A first minute that sticks",
  quality: "A teammate owns quality",
  support: "The team runs support",
  referrals: "Teachers invite teachers",
  safety: "A safety page that answers parents",
};

const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
/** A short problem set inside the story: { story, text, answer, wrongs } */
const q = (story, text, answer, wrongs) => ({ story, text, answer, wrongs });

export const CARDS = {
  // ---------------------------------------------------------------- morning
  m_bug: {
    phase: "morning", spot: "phone", kind: "event", who: "teacher", tag: "Message from a teacher",
    title: "6:02 AM. A teacher writes.",
    text: "\"My class starts at 8. Algebridge marks 12 ft/min wrong when it is right. Can you fix it?\"",
    truth: "A units bug like this one was real. Answers such as ft/min were being marked wrong.",
    math: (r) => { const p = int(r, 3, 6), m = int(r, 3, 5); return q(`The fix takes ${m} minutes a page. You have ${p * m} minutes. How many pages can you fix?`, `${m}p = ${p * m}`, p, [p + 1, p - 1, p * m - m]); },
    options: [
      { label: "Fix it right now", out: { text: "You patch it in pajamas and test three answers. Fixed before first bell. Breakfast is a granola bar on the stairs.", fx: { trust: 10, energy: -12 }, set: ["bugFixed"] } },
      { label: "Reply: fixed tonight, here is a workaround", out: { text: "She thanks you for the fast, honest answer. The bug is still there.", fx: { trust: 4, energy: -2 }, set: ["bugOpen"] } },
      { label: "Deal with it later", out: { text: "You mute the phone. Her class hits the bug at 8:15.", fx: { trust: -8 }, set: ["bugOpen"] } },
    ],
    ignore: { text: "You never opened the teacher's message. Her class hit the bug at 8:15.", fx: { trust: -8 }, set: ["bugOpen"] },
  },
  m_pack: {
    phase: "morning", spot: "backpack", kind: "work", tag: "Backpack",
    title: "Algebra quiz, third period.",
    text: "You studied. A little. Three days ago.",
    options: [
      { label: "Review for 15 minutes", out: { text: "Slope, two-step equations, done. You feel ready.", fx: { grades: 7, energy: -4 }, set: ["reviewed"] } },
      { label: "Flashcards for the whole unit", out: { text: "Forty cards. Your hand hurts. Your brain is loaded.", fx: { grades: 11, energy: -9 }, set: ["reviewed"] } },
    ],
  },
  m_laptop: {
    phase: "morning", spot: "laptop", kind: "work", tag: "Laptop",
    title: "Twenty quiet minutes at the desk.",
    text: "Before school is the only quiet time you get.",
    math: (r) => { const n = int(r, 2, 6) * 50, k = int(r, 2, 4); return q(`${k} of every 10 new students quit in the first minute. Out of ${n}, how many quit?`, `${k}/10 × ${n}`, (k * n) / 10, [(k * n) / 10 + 10, n - (k * n) / 10, k * 10]); },
    options: [
      { label: "Look at where students quit", out: { text: "The numbers are blunt. Most new students leave in the first minute, before the first problem.", fx: { energy: -4 }, set: ["sawData"] } },
      { label: "Start building your new game idea", out: { text: "You get a ball bouncing on screen. It feels amazing. You miss the bus and get a late slip.", fx: { students: 5, energy: -8, grades: -6 } } },
      { label: "Clear the support inbox", out: { text: "Nine replies sent. Nine people now know someone is there.", fx: { trust: 6, energy: -6 } } },
    ],
  },
  m_bed: {
    phase: "morning", spot: "bed", kind: "work", tag: "Bed",
    title: "The bed is still warm.",
    text: "You were up late shipping.",
    options: [
      { label: "Ten more minutes", out: { text: "You wake up 25 minutes later. Rested, at least.", fx: { energy: 14 } } },
      { label: "Get up and eat a real breakfast", out: { text: "Eggs, toast, and a clear head.", fx: { energy: 9, grades: 2 } } },
    ],
  },

  // ---------------------------------------------------------------- school
  s_teacher: {
    phase: "school", spot: "teacher", kind: "event", who: "teacher", tag: "Math teacher",
    title: "A teacher stops you in the hall.",
    text: "\"I would use Algebridge with all three of my classes if I could see each student's progress.\"",
    truth: "A teacher asked for exactly this. Per-student progress shipped within days.",
    math: (r) => { const c = int(r, 3, 5), s = int(r, 22, 28); return q(`She teaches ${c} classes. Together that is ${c * s} students. How many in each class?`, `${c}s = ${c * s}`, s, [s + 2, s - 3, c * s - s]); },
    options: [
      { label: "\"I will build it this week.\"", out: { text: "She writes it in her planner. Now it is a promise.", fx: { trust: 5 }, set: ["promised"] } },
      { label: "\"Can you show me how you would use it?\"", out: { text: "Ten minutes at her desk. She wants one page: every student, every section, one glance. You sketch it on a sticky note.", fx: { trust: 6, energy: -3 }, set: ["teacherInsight"] } },
      { label: "\"Great idea. Maybe someday.\"", out: { text: "She nods politely. Teachers hear \"someday\" a lot.", fx: { trust: -4 } } },
    ],
    ignore: { text: "The teacher waited by her door. You walked past, looking at your phone.", fx: { trust: -5 } },
  },
  s_friend: {
    phase: "school", spot: "friend", kind: "event", who: "friend", tag: "Classmate",
    title: "Stuck at lunch.",
    text: "A classmate has Algebridge open. Same problem for three minutes. He has not seen you yet.",
    math: (r) => { const t = int(r, 4, 9) * 20, k = int(r, 2, 4); return q(`${k} of every 10 students get stuck on this step. In a grade of ${t}, how many is that?`, `${k}/10 × ${t}`, (k * t) / 10, [(k * t) / 10 + 8, t - (k * t) / 10, (k * t) / 10 - 6]); },
    options: [
      { label: "Watch quietly and take notes", out: { text: "He never finds the hint button. Then he closes the tab. It hurts to watch. Now you know what to fix.", fx: { energy: -3 }, set: ["insight"] } },
      { label: "Lean over and show him the answer", out: { text: "He says thanks. He still does not know how he got stuck. Neither do you.", fx: { trust: 2 } } },
      { label: "Tell him about the new game instead", out: { text: "He plays for the rest of lunch. He does not open a lesson.", fx: { students: 4 } } },
    ],
    ignore: { text: "A classmate was stuck on Algebridge at lunch. You never saw it.", fx: {} },
  },
  s_quiz: {
    phase: "school", spot: "classroom", kind: "event", who: "self", tag: "Room 114",
    title: "Third period. Algebra quiz.",
    text: "Three questions. Your phone has buzzed four times in your pocket.",
    options: [
      {
        label: "Take the quiz", quiz: 3,
        out: (s, roll, x) => {
          const n = x?.correct ?? 2;
          if (n >= 3) return { text: "Three for three. The person running an algebra site should hope so.", fx: { grades: 14 } };
          if (n === 2) return { text: "Two of three. Solid. The missed one will bug you all day.", fx: { grades: 8 } };
          if (n === 1) return { text: "One of three. You were thinking about the site the whole time.", fx: { grades: 1 } };
          return { text: "Zero of three. Your teacher writes \"See me\" at the top.", fx: { grades: -8 } };
        },
      },
      { label: "Answer messages under the desk", out: { text: "You clear your inbox. You also write x = 7 on a question about slope. The teacher sees the phone.", fx: { trust: 5, grades: -14 } } },
    ],
    ignore: { text: "You skipped algebra class. You. The algebra guy.", fx: { grades: -18 } },
  },
  s_lunch: {
    phase: "school", spot: "lunch", kind: "event", who: "tutors", tag: "Your tutors",
    title: "Your tutors disagree.",
    text: "200 new problems are ready. One tutor wants to ship today. The other found two wrong answers and wants every problem checked.",
    truth: "Algebridge tutors review problems by hand, and a test solves every problem to catch wrong answers.",
    math: (r) => { const bad = int(r, 2, 4), per = 50, total = int(r, 3, 6) * 50; return q(`${bad} of the first ${per} problems were wrong. At that rate, how many of ${total} are wrong?`, `${bad}/${per} = x/${total}`, (bad * total) / per, [(bad * total) / per + 2, bad, total / per]); },
    options: [
      { label: "Ship all 200 today", out: { text: "Students get fresh problems tonight. Nobody has checked problem 147.", fx: { students: 14, team: -4 }, set: ["badProblems"] } },
      { label: "Check every one yourself", out: { text: "You check problems through lunch, through study hall, and on the bus. All 200. Six were wrong.", fx: { trust: 8, energy: -14 } } },
      { label: "Give the careful tutor the final say", out: { text: "The careful tutor builds a checklist and owns it. Shipping is two days slower. It also stops being your job.", fx: { team: 10 }, loop: { id: "quality", power: 2 } } },
    ],
    ignore: { text: "Your tutors argued all lunch. With no decision, they shipped half the problems and checked none.", fx: { team: -8 }, set: ["badProblems"] },
  },
  s_slow: {
    phase: "school", spot: "locker", kind: "event", who: "self", tag: "Your locker",
    title: "Fourth period. The site is slow.",
    text: "Homework rush. Pages take eight seconds to load. Your phone keeps buzzing in your locker.",
    truth: "A laggy home page was a real complaint. The fix took a day of measuring before any code changed.",
    math: (r) => { const p = int(r, 4, 9), s = int(r, 6, 9); return q(`A lesson is ${p} pages. Students wait ${p * s} seconds in total. How long does one page take?`, `${p}t = ${p * s}`, s, [s + 1, s - 2, p]); },
    options: [
      { label: "Get a hall pass and fix it", out: { text: "You fix it from a hallway bench in six minutes. You miss the review for the next test.", fx: { trust: 8, grades: -7, energy: -5 } } },
      {
        label: "Text a teammate to roll it back",
        out: (s) => s.team >= 55
          ? { text: "Your teammate rolls it back in two minutes. You never left your seat. That is what a team is for.", fx: { trust: 6, team: 6 } }
          : { text: "No answer. Your teammate muted the group chat last week.", fx: { trust: -6 } },
      },
      { label: "It can wait until 3:00", out: { text: "It waits. So do 60 students, for a while. Then they stop waiting.", fx: { trust: -7, students: -12 } } },
    ],
    ignore: { text: "The site crawled through the whole homework rush. You found out at 3:00.", fx: { trust: -7, students: -12 } },
  },
  s_reporter: {
    phase: "school", spot: "locker", kind: "event", who: "reporter", tag: "Email from a reporter",
    title: "A reporter emails.",
    text: "\"Great story. One question for the article: how many students use Algebridge?\" The real number is smaller than you would like.",
    truth: "Algebridge never publishes a student count it cannot back up.",
    math: (r) => { const k = int(r, 4, 12); return q(`The real number is 500. You are tempted to say ${500 * k}. How many times bigger is that?`, `500k = ${500 * k}`, k, [k + 2, k * 10, k - 1]); },
    options: [
      { label: "Send the real number", out: { text: "She prints it as is. Small and true reads better than you feared.", fx: { trust: 9, students: 10 } } },
      { label: "Round it up. Way up.", out: { text: "The headline looks incredible.", fx: { students: 30 }, set: ["fakeStat"] } },
      { label: "Skip the number. Tell one student's story", out: { text: "She leads with one student and the week slope finally clicked. No number needed.", fx: { trust: 6, students: 14 } } },
    ],
    ignore: { text: "The reporter's deadline passed. The article ran without Algebridge.", fx: {} },
  },

  // ---------------------------------------------------------------- evening
  e_build: {
    phase: "evening", spot: "laptop", kind: "work", multi: true, tag: "Laptop",
    title: "The laptop. What gets built tonight?",
    text: "Each one takes a block of your evening.",
    options: [
      {
        label: "Fix the bug list",
        out: (s) => s.flags.bugOpen
          ? { text: "The units bug is gone, plus four small ones. Nobody will ever thank you. That is how you know it worked.", fx: { trust: 10, energy: -10 }, set: ["bugFixed"], clear: ["bugOpen"] }
          : { text: "Five small bugs gone. Quiet work. The site feels sturdier.", fx: { trust: 6, energy: -9 } },
      },
      {
        label: "Build the teacher progress view",
        out: (s) => s.flags.teacherInsight
          ? { text: "You build exactly the page she sketched. She rosters three classes before you finish.", fx: { trust: 8, energy: -12 }, loop: { id: "rosters", power: 3 }, set: ["builtView"] }
          : s.flags.promised
            ? { text: "You build what you think she meant. It is close. She starts with one class.", fx: { trust: 6, energy: -12 }, loop: { id: "rosters", power: 2 }, set: ["builtView"] }
            : { text: "You build a progress page no teacher asked you for. It looks nice. Nobody knows it exists.", fx: { trust: 2, energy: -12 }, loop: { id: "rosters", power: 1 }, set: ["builtView"] },
      },
      {
        label: "Fix the first minute",
        out: (s) => s.flags.insight || s.flags.sawData
          ? { text: "You saw where they quit, so you know what to change. The hint moves up. The first problem comes sooner.", fx: { energy: -12 }, loop: { id: "firstMinute", power: 3 } }
          : { text: "You polish the welcome screen. You are guessing at what was wrong.", fx: { energy: -12 }, loop: { id: "firstMinute", power: 1 } },
      },
      {
        label: "Build the new game and ship it",
        out: (s) => s.flags.bugOpen
          ? { text: "The game is a hit for an hour. Then students find its score bug. The units bug is still there too.", fx: { students: 30, trust: -9, energy: -14 } }
          : { text: "Students pour in to play. Two small bugs slip out with it.", fx: { students: 34, trust: -4, energy: -14 } },
      },
    ],
  },
  e_reach: {
    phase: "evening", spot: "phone", kind: "work", multi: true, tag: "Phone",
    title: "Your phone. Who hears about Algebridge?",
    text: "Each one takes a block of your evening.",
    truth: "One big batch of teacher emails really did get the mail account locked.",
    options: [
      { label: "Email 400 teachers at once", out: { text: "Six signups. Then your mail account locks for \"unusual activity\".", fx: { students: 8, trust: -4, energy: -5 }, set: ["mailLocked"] } },
      { label: "Write to 15 teachers, one by one", out: { text: "Slow. Each one names their school and their class. Four write back tonight.", fx: { students: 12, trust: 4, energy: -9 } } },
      {
        label: "Ask a happy teacher to introduce two more",
        out: (s) => s.trust >= 65
          ? { text: "She forwards it with one line: \"My kids actually use this.\" Both reply within the hour.", fx: { trust: 3, energy: -4 }, loop: { id: "referrals", power: 2 } }
          : { text: "She likes Algebridge. She does not trust it enough yet to put her name on it. No reply.", fx: { energy: -4 } },
      },
      {
        label: "Post a video",
        out: (s, roll) => roll < 0.3
          ? { text: "It takes off. Forty thousand views by bedtime.", fx: { students: 45, energy: -8 } }
          : { text: "212 views. Your mom liked it twice.", fx: { students: 4, energy: -8 } },
      },
    ],
  },
  e_team: {
    phase: "evening", spot: "board", kind: "work", tag: "Whiteboard",
    title: "Team call at the whiteboard.",
    text: "Five people on the call. They are waiting for you to start.",
    options: [
      { label: "Hand off the support inbox for good", out: { text: "A teammate takes it, with the power to decide. The first replies are not how you would write them. They are fine.", fx: { team: 8, energy: 4 }, loop: { id: "support", power: 2 } } },
      { label: "Demo day: everyone shows one thing", out: { text: "The newest tutor shows a fix nobody asked for. Everyone claps. People stay 20 minutes late, on purpose.", fx: { team: 14, energy: -5 } } },
      { label: "Skip it. You are faster alone", out: { text: "You get an hour back. The group chat goes quiet in a way you do not like.", fx: { team: -10, students: 6 } } },
    ],
  },
  e_home: {
    phase: "evening", spot: "backpack", kind: "work", tag: "Backpack",
    title: "Homework.",
    text: "Two pages of algebra and a history reading.",
    options: [
      { label: "Do it properly", out: { text: "Done, and you understand it. One problem gives you an idea for a lesson.", fx: { grades: 16, energy: -9 }, clear: ["grounded"] } },
      { label: "Rush it in ten minutes", out: { text: "It is technically complete.", fx: { grades: 6, energy: -3 }, clear: ["grounded"] } },
    ],
  },
  e_ball: {
    phase: "evening", spot: "ball", kind: "work", tag: "Soccer ball",
    title: "A break.",
    text: "You have been looking at a screen since 6 AM.",
    options: [
      { label: "Soccer outside, 30 minutes", out: { text: "Cold air, a ball, zero notifications. You come back with a clear head.", fx: { energy: 24 } } },
      { label: "Five minutes on your phone", out: { text: "It was forty minutes.", fx: { energy: 5 } } },
    ],
  },
  e_mom: {
    phase: "evening", spot: "door", kind: "event", who: "mom", tag: "Mom", free: true,
    title: "A knock on your door.",
    text: "\"Dinner is ready. Everyone is at the table.\"",
    options: [
      { label: "Go eat with the family", out: { text: "Twenty minutes with no screens. You come back lighter.", fx: { energy: 12 } } },
      { label: "\"Five more minutes.\"", out: { text: "Five minutes became an hour. Cold food, and a look from your mom.", fx: { energy: -8, students: 5 } } },
    ],
    ignore: { text: "You missed dinner without noticing.", fx: { energy: -10 } },
  },
  e_parent: {
    phase: "evening", spot: "tablet", kind: "event", who: "parent", tag: "Email from a parent", pool: true,
    title: "A parent writes.",
    text: "\"My daughter loves it. But who can see her data? I could not find the answer on the site.\"",
    math: (r) => { const k = int(r, 20, 30), n = int(r, 8, 20); return q(`1 in ${k} parents asks this. ${k * n} parents visit this month. How many will ask?`, `${k}x = ${k * n}`, n, [n + 4, k, n * 2]); },
    options: [
      { label: "Answer her tonight, in plain words", out: { text: "She replies in four minutes: \"Thank you. That is all I needed.\"", fx: { trust: 7, energy: -3 } } },
      { label: "Write a safety page everyone can find", out: { text: "One page, no legal fog: what is saved, who sees it, how to delete it. You send her the link. It will answer the next fifty parents too.", fx: { trust: 10, energy: -9 }, loop: { id: "safety", power: 1 } } },
      { label: "Leave it for the weekend", out: { text: "She does not write again. Her daughter's account goes quiet.", fx: { trust: -8, students: -4 } } },
    ],
    ignore: { text: "A parent asked who can see her daughter's data. Nobody answered.", fx: { trust: -8, students: -4 } },
  },
  e_ads: {
    phase: "evening", spot: "tablet", kind: "event", who: "suit", tag: "An ad company", pool: true,
    title: "An offer.",
    text: "\"We will pay you every month to show ads to your students. Easy money. Everyone does it.\"",
    truth: "Algebridge is free and ad-free.",
    options: [
      { label: "No. Free and ad-free stays", out: { text: "You say no in one line. Then you add \"no ads, ever\" to the home page, where teachers can see it.", fx: { trust: 9 } } },
      { label: "Take the deal", out: { text: "The first payment lands. So does the first teacher email: \"Why is there a soda ad next to slope?\"", fx: { trust: -22, team: -8 }, set: ["ads"] } },
      { label: "Ask for a sponsor with no ads and no data", out: { text: "They pass. Worth asking. It cost you ten minutes.", fx: { trust: 2 } } },
    ],
    ignore: { text: "The ad offer expired on its own. Good.", fx: {} },
  },
  e_tired: {
    phase: "evening", spot: "tablet", kind: "event", who: "tutor", tag: "A teammate", pool: true,
    title: "A teammate is drowning.",
    text: "\"I have finals all week. I do not think I can finish the lesson videos by Friday.\"",
    options: [
      { label: "\"Take the week. We move the date.\"", out: { text: "The videos ship a week late. Your teammate ships them, and stays.", fx: { team: 12, students: -5 } } },
      { label: "\"We really need them by Friday.\"", out: { text: "The videos arrive Friday. So does a two-line message about \"taking a break from the team\".", fx: { team: -16, students: 8 } } },
      { label: "Do the videos yourself tonight", out: { text: "You record until midnight. Your voice cracks on video four.", fx: { team: 4, energy: -20, grades: -4 } } },
    ],
    ignore: { text: "Your teammate's message sat unread. The videos did not get made. Neither did the reply.", fx: { team: -12 } },
  },

  // ---------------------------------------------------------------- night
  n_last: {
    phase: "night", spot: "bed", kind: "event", who: "self", tag: "10:30 PM",
    title: "One more idea is itching.",
    text: "Your eyes are heavy. The laptop is right there.",
    truth: "The arcade first went out to five testers before everyone else got it.",
    options: [
      { label: "Sleep", out: { text: "You close the laptop. The idea will still be good at 6 AM. So will you.", fx: { energy: 25 } } },
      {
        label: "Ship one more thing",
        out: (s) => s.energy >= 45
          ? { text: "It works. You check it three times and push at 11:40.", fx: { students: 14, energy: -22 } }
          : { text: "You push at 1 AM with your eyes half shut. It breaks the login page until morning.", fx: { students: 6, trust: -10, energy: -25 } },
      },
      { label: "Write tomorrow's plan, then sleep", out: { text: "Three lines on a sticky note. The one thing that matters first. Lights out.", fx: { energy: 16, team: 3 }, set: ["planned"] } },
    ],
  },
};

/** What the day's choices do later, checked at the end of the night. */
export const ECHOES = [
  { when: (s) => s.flags.promised && !s.flags.builtView, text: "9:00 PM. The teacher looked for the progress view you promised. Nothing there. \"Maybe next semester.\"", fx: { trust: -12 } },
  { when: (s) => s.flags.bugOpen, text: "The units bug is still live. A second class hit it during homework.", fx: { trust: -8, students: -8 } },
  { when: (s) => s.flags.fakeStat, text: "The reporter asked a teacher how many students she has seen on it. The numbers did not match. The article is about that now.", fx: { trust: -28 } },
  { when: (s) => s.flags.badProblems, text: "Problem 147 had the wrong answer. A whole class got marked wrong. The screenshot is in three group chats.", fx: { trust: -12 } },
  { when: (s) => s.flags.mailLocked, text: "Three teachers replied to your big email. Your locked account bounced all three.", fx: { students: -4, trust: -3 } },
  { when: (s) => s.loops.length > 0, text: (s) => `While you were busy, the things you built kept working. ${s.loops.map((l) => LOOPS[l.id]).join(". ")}.`, fx: (s) => ({ students: s.loops.reduce((a, l) => a + l.power, 0) * 4 }) },
];

export const ENDINGS = {
  builder: { name: "The Bridge Builder", line: "You built things that keep working without you, and you kept everyone with you while you did it.", tip: "This is the whole job. Tomorrow, do it again." },
  mechanic: { name: "The Mechanic", line: "You spent the day building machines, and the machines will keep running.", tip: "Look at your lowest bar. A machine with a tired builder, a quiet team or worried teachers will not run for long." },
  firefighter: { name: "The Firefighter", line: "You answered everything. You built nothing that runs without you.", tip: "Tomorrow starts from zero again. Next time, trade one urgent thing for one thing that keeps working: a teacher who brings her class, a teammate who owns a job." },
  hype: { name: "The Hype Machine", line: "The numbers went up. The people who vouch for you went quiet.", tip: "Teachers and parents decide if Algebridge enters a classroom. Growth they do not trust walks back out the same door." },
  burnout: { name: "The Burnout", line: "A huge day. There is nothing left for tomorrow.", tip: "A company run by one exhausted person has one point of failure. Sleep and dinner are part of the plan." },
  grounded: { name: "Grounded", line: "Your grades dropped far enough that your laptop now lives in your mom's room.", tip: "You are a student first. The quiz and the homework are the price of keeping the keys." },
};
