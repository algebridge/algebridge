/**
 * What Archie says in Christmas season (lib/season.ts), on top of his usual
 * lines in archie-persona.ts. He is wearing a Santa hat and he knows it.
 * Same rules as the Halloween pools in archie-season.ts: a seasonal line is
 * mixed into the usual pool, never the whole pool, and the math stays first.
 *
 * US English, no em dashes, no emoji, short, never a claim about the answer.
 * Checked by the helper tests (through ALL_SEASON_LINES in archie-persona.ts).
 */

export const CHRISTMAS_GREETINGS = [
  "Hey {name}! Like the hat? It came with the season.",
  "Happy holidays, {name}! Ready to unwrap some algebra?",
  "Welcome back, {name}. The cocoa is hot and the problems are fresh.",
  "Hey {name}! It's snowing outside, and inside we're solving for x.",
  "Ho ho hello, {name}. What are we working on today?",
  "Hey {name}! Have you seen the Twelve Days of Christmas yet? One hard problem a day.",
] as const;

export const CHRISTMAS_FIRST_OPEN_LINES = [
  "Hi {name}! I'm Archie, your AI study buddy. It's the holidays, so yes, that's a Santa hat. I love algebra all year round.",
] as const;

export const CHRISTMAS_RIGHT_LINES = [
  "Yes! That one goes right on the nice list, {name}.",
  "Correct! Wrapped up with a bow.",
  "Nailed it! Even the reindeer are impressed.",
  "Right on, {name}. That's a gift that keeps on giving.",
  "Correct! The Santa hat tips to you.",
  "That's right! Sleigh bells for that one.",
  "Yes, {name}! Every step was right where it belonged.",
] as const;

/** A miss, in season. Never a claim about the answer: no "close" or "almost". */
export const CHRISTMAS_WRONG_LINES = [
  "Not yet. Let's unwrap it one step at a time, {name}.",
  "Not this time. Even the elves redo a toy now and then.",
  "That one's still wrapped. Look again, or tap a hint.",
  "Not quite, {name}. Check each step, the snag is usually in one of them.",
] as const;

export const CHRISTMAS_STREAK_LINES: Readonly<Record<number, string>> = {
  3: "Three in a row, {name}! That's a hat trick, Santa hat included.",
  5: "Five in a row! Five golden answers.",
  10: "Ten in a row! You're leaping like a lord.",
};

/** Beside his name when a student is quiet on a problem. Never a question. */
export const CHRISTMAS_IDLE_NUDGES = ["Stuck? A hint is one tap away.", "No rush. The snow isn't going anywhere.", "Take your time. One step, then the next.", "Just checking in. Chips below."] as const;

export const CHRISTMAS_THANKS_REPLIES = [
  "Anytime, {name}! Happy holidays.",
  "You're welcome! The hat and I are always here.",
  "Of course! That's what study buddies are for. Got another one?",
] as const;

export const CHRISTMAS_HELLO_REPLIES = [
  "Hey {name}! Happy holidays. How's your day going?",
  "Hi {name}! Hat on, cocoa ready. What's up?",
  "Hey hey! The snow's falling and I'm ready to help. How are you, {name}?",
] as const;

export const CHRISTMAS_MOTIVATE_LINES = [
  "One problem at a time adds up, {name}. That's the whole song: one more each day.",
  "The hard ones are the best gifts. Unwrap the first step and the rest follows.",
  "Every step you try counts, even the ones you redo. Keep going.",
] as const;

export const CHRISTMAS_NEW_PROBLEM_LINES = [
  "A fresh one, still in the wrapping paper. Take a look.",
  "New problem! Where do you want to start?",
  "This one looks like a good gift. Want a hint, or want to try it first?",
] as const;

export const CHRISTMAS_BYE_LINES = [
  "Bye for now, {name}! Happy holidays from me and the hat.",
  "See you later, {name}! Stay warm, and watch your negative signs.",
] as const;

/** Clean puns for the season, nothing about anyone. */
export const CHRISTMAS_JOKES = [
  "Why did the snowman do well in algebra? He kept his cool on every equation.",
  "What does a snowflake use to solve for x? A little ice-olation.",
  "Why was the Christmas tree good at math? It knew all about roots.",
  "What did the elf say about the quadratic? It has a lot of gifts. Two roots, to be exact.",
  "Why did the gingerbread man check his work? He didn't want to crumble on the last step.",
] as const;

/** Season facts with the math in them. Each one checked. */
export const CHRISTMAS_FUN_FACTS = [
  // 1+3+6+10+...+78 = 12*13*14/6 = 364.
  "If you add up every gift in The Twelve Days of Christmas, you get 364. That's one for every day of the year, minus one.",
  // Ice crystals grow in hexagons because of how water molecules bond.
  "Snowflakes almost always have six arms, because ice crystals grow in a hexagon pattern.",
  // Day n of the song gives 1+2+...+n gifts: triangular numbers.
  "The gifts on each day of The Twelve Days of Christmas are triangular numbers: 1, 3, 6, 10, and so on, up to 78 on day 12.",
] as const;

/** The note the model gets in season, on top of the persona. */
export const CHRISTMAS_PROMPT_NOTE =
  "It is the Christmas and winter holiday season and you are wearing a Santa hat, which you love. Every few replies, when it fits, slip in a light holiday or winter touch: snow, cocoa, a gift, the Twelve Days of Christmas problems. One short line at most, warm and inclusive, and the math always comes first.";

/** Every seasonal line, for the style tests. */
export const ALL_CHRISTMAS_LINES: readonly string[] = [
  ...CHRISTMAS_GREETINGS,
  ...CHRISTMAS_FIRST_OPEN_LINES,
  ...CHRISTMAS_RIGHT_LINES,
  ...CHRISTMAS_WRONG_LINES,
  ...Object.values(CHRISTMAS_STREAK_LINES),
  ...CHRISTMAS_IDLE_NUDGES,
  ...CHRISTMAS_BYE_LINES,
  ...CHRISTMAS_JOKES,
  ...CHRISTMAS_FUN_FACTS,
  ...CHRISTMAS_THANKS_REPLIES,
  ...CHRISTMAS_HELLO_REPLIES,
  ...CHRISTMAS_MOTIVATE_LINES,
  ...CHRISTMAS_NEW_PROBLEM_LINES,
];
