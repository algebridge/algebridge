/**
 * The floor under interest stories: no problem is ever shown generic.
 *
 * A full story (src/lib/story-templates.ts) rewrites a problem into one of a
 * student's interests. It needs a stored template for that exact shape and
 * interest, or a model with quota left, and when neither exists the problem
 * used to be shown as the generator wrote it.
 *
 * A scene is what a problem gets instead: one sentence that puts the student
 * in a moment of their own world, then the problem word for word.
 *
 *   "The bus to the away game has a long way to go. Solve for x: 4x = 28"
 *
 * The scene says where you are, never what the numbers mean, so it is true
 * for every problem and cannot change the math: no digits, no symbols, and
 * the original prompt follows it untouched. That is what lets it cover every
 * shape of every course for every interest with no AI call.
 *
 * The rule for a student who picked nothing (and for a visitor who is not
 * signed in) is DEFAULT_INTERESTS: a mix of the interests students pick most,
 * until they choose their own.
 *
 * Pure and safe in the browser. Checked in `npm run test:practice`.
 */

import { INTEREST_OPTIONS, isSchoolSafe, topicsFromPicks, type InterestTopic } from "@/lib/interests";

/** One opening sentence per moment. Six per interest, so a session can go a while without a repeat. */
export const SCENES: Record<string, string[]> = {
  basketball: [
    "The bus to the away game has a long way to go, so your homework comes out of your bag.",
    "Practice ended early and the gym is quiet, with only the sound of somebody still shooting free throws.",
    "You are icing your ankle on the bench while the rest of the team runs layup lines.",
    "It is halftime of the game before yours, and you have the top row of the bleachers to yourself.",
    "Your ride home from the gym is late again, so you sit down on a ball by the door.",
    "Warm-ups do not start for a while, and the scorer's table makes a decent desk.",
  ],
  soccer: [
    "Rain pushed kickoff back, and your whole team is waiting it out under the shelter.",
    "You got to the field before anyone else, with your cleats still in your bag.",
    "It is the long break between games on tournament weekend, and you found a patch of shade.",
    "The ride to the away match is a long one, and you called the window seat.",
    "Passing drills are over, and you are stretching on the grass while the keepers finish up.",
    "Your shin guards are off and your water bottle is empty, and practice does not start for a while.",
  ],
  football: [
    "Film session got pushed back, so you have the locker room bench to yourself.",
    "It is Friday afternoon and the band is already warming up outside, hours before kickoff.",
    "You are taped up and ready way too early, with nothing to do until the bus loads.",
    "Practice got called for lightning, and the whole team is stuck in the gym until it passes.",
    "The bus home from the away game is dark and quiet, with your phone light on your notebook.",
    "You are waiting your turn in the weight room, with your backpack next to the rack.",
  ],
  "video-games": [
    "The update is still downloading, and the progress bar has barely moved.",
    "You are in the queue for a ranked match, and it is a long one tonight.",
    "The deal at your house is homework first, and the controller is sitting right there.",
    "Your squad does not get online for a while, so you have some time before the first match.",
    "The boss just wiped your whole team, and everybody agreed to take a short break.",
    "The loading screen is taking forever, and your notebook is open next to the keyboard.",
  ],
  minecraft: [
    "Your furnaces are working through a whole stack of iron, and there is nothing to do but wait.",
    "It is night in your world, and you are safe inside your base until the sun comes up.",
    "Your friend is still gathering wood for the build, so you have a minute.",
    "The server is restarting, and everyone got kicked back to the menu.",
    "Your crops need more time to grow before the next harvest.",
    "You are riding a long rail line back to your base, with nothing to do until the cart stops.",
  ],
  roblox: [
    "The server you want is full, and you are waiting for a spot to open.",
    "Your tycoon is earning cash by itself for a while, so you look away from the screen.",
    "Your friend said they would join soon, and soon is taking a long time.",
    "You just fell at the same stage of the obby again, and you need a break from it.",
    "Your egg has a while left before it hatches.",
    "Studio is publishing your game, and the loading bar is slow today.",
  ],
  music: [
    "Rehearsal starts late today, and you are in the band room with your case still closed.",
    "Your playlist is on and your headphones are in, which is how you get homework done.",
    "The sound check before the concert is running long, and you are waiting backstage.",
    "You just finished practicing your part, and the metronome is still ticking on the stand.",
    "The song you have had on repeat all week starts again as you open your notebook.",
    "Your section got sent out to the hallway while the director works with the others.",
  ],
  art: [
    "The first layer of paint has to dry before you can touch the canvas again.",
    "Your sketchbook is open on one side of the desk and your math is on the other.",
    "Your tablet is charging, so the drawing you were working on has to wait.",
    "The art room is open during lunch, and you took the table by the window.",
    "You just finished the line work on your drawing, and your hand needs a rest.",
    "Setup for the school art show is done, and the doors do not open for a while.",
  ],
  cooking: [
    "The cookies are in the oven, and the timer has a while to go.",
    "The dough has to rise before you can do anything else with it.",
    "The water is taking its time to boil, and you are stuck by the stove until it does.",
    "Your cupcakes have to cool before you can frost them.",
    "Dinner is in the oven and the kitchen smells great, and there is nothing left to chop.",
    "You are watching the bake sale table, and nobody has come by in a while.",
  ],
  animals: [
    "Your dog is asleep on your feet, so you are not getting up for a while.",
    "You are in the waiting room at the vet, and the appointment is running behind.",
    "The fish are fed and the tank is clean, and you are watching them from your desk.",
    "It is a slow afternoon at the shelter, and you are sitting by the front desk between visitors.",
    "The walk is done and your dog is finally tired, stretched out next to your backpack.",
    "Your cat sat down in the middle of your notebook, and you moved her as gently as you could.",
  ],
  space: [
    "The launch got delayed again, and the countdown clock on the stream is stopped.",
    "You are waiting for it to get dark enough to take the telescope outside.",
    "The live feed from the space station is on in the corner of your screen.",
    "Clouds rolled in over the telescope, and you are waiting for a gap.",
    "You are reading about the next Mars mission, and you stopped at the part with the numbers.",
    "The rocket is on the pad, the stream says the countdown is holding, and you have time.",
  ],
  cars: [
    "The race is under a red flag, and the cars are parked in the pit lane.",
    "It is a long road trip, and you are in the back seat with a lot of highway to go.",
    "Qualifying does not start for a while, and the broadcast is showing replays.",
    "You are waiting your turn at the go-kart track, with your helmet on your knee.",
    "Your family stopped for gas, and you are waiting in the car.",
    "The race is on later tonight, and you want your homework done before the lights go out.",
  ],
  anime: [
    "The new episode does not drop for a while, and you already watched the preview.",
    "You finished the latest volume, and the next one is not out yet.",
    "The opening song is playing, and you promised yourself homework before the episode.",
    "You are in a long line at the convention, with your notebook in your bag.",
    "The season ended on a cliffhanger, and you need something else to think about.",
    "This week's chapter was short, and you read it far too fast.",
  ],
  creators: [
    "Your video is still uploading, and the progress bar is crawling.",
    "The stream you are waiting for does not go live for a while.",
    "The edit is exporting, and your laptop fan is working hard.",
    "You already checked the views on your last post, so that is enough for now.",
    "Your favorite channel has not posted today, and you are out of videos to watch.",
    "The filming is done, and the clips are copying over to your computer.",
  ],
  fashion: [
    "You are in line for the sneaker drop, and the line is not moving.",
    "The thrift store does not open for a while, and you got there early.",
    "You are waiting outside the fitting room while your friend tries everything on.",
    "Your order says it is out for delivery, and you keep checking the door.",
    "Tomorrow's outfit is already picked out and hanging on your chair.",
    "The drop goes live later, and you are refreshing the page way too early.",
  ],
  dance: [
    "You are stretching at the back of the studio while the class before yours finishes.",
    "Rehearsal is on a water break, and your bag is against the mirror.",
    "You are backstage at the competition, with a long wait before your group goes on.",
    "The choreographer is working with the other group, and yours got told to sit.",
    "You got to the studio early, and the floor is empty.",
    "Your costume is on and your hair is done, and the recital does not start for a while.",
  ],
  coding: [
    "Your code is compiling, and it is taking a while.",
    "The tests are running, and you are waiting to see if the bug is gone.",
    "Your robot is charging before the next match, and the pit table is quiet.",
    "You have been stuck on the same bug for a while, and you need to think about something else.",
    "The install is slow, and the terminal is scrolling by without you.",
    "Your project is deploying, and there is nothing to do until it finishes.",
  ],
  business: [
    "It is a slow afternoon at your stand, with no customers in sight.",
    "Your orders are packed, and the mail does not get picked up for a while.",
    "You are waiting on a reply from a customer about their order.",
    "The lawn is mowed, and you are sitting on the porch waiting to get paid.",
    "Your shop got no new orders this morning, so you have some free time.",
    "The craft fair opens soon, and your table is already set up.",
  ],
  baseball: [
    "It is a rain delay, and the tarp is on the field.",
    "You are in the dugout early, with a bag of sunflower seeds and time before warm-ups.",
    "The game before yours went to extra innings, so your team is waiting by the fence.",
    "The bus to the tournament has a long way to go.",
    "You are waiting for your turn in the batting cage, with your helmet beside you.",
    "The field is still getting chalked, and the umpires are not here yet.",
  ],
  volleyball: [
    "It is the long wait between pool play matches, and your team claimed a corner of the gym.",
    "The net is still getting set up, and practice has not started.",
    "Your team has the next court, and the match on it is going long.",
    "The ride to the tournament is a long one, and your kneepads are around your ankles.",
    "Serving drills are done, and you are getting water before the scrimmage.",
    "You are keeping score for the match before yours, and it is a slow one.",
  ],
  hockey: [
    "The ice is getting resurfaced, and your team is waiting behind the glass.",
    "You are at the rink early, with your skates still untied.",
    "It is the long break between games at the tournament, and you are in the hotel lobby.",
    "Your skates are getting sharpened, and the shop is taking a while.",
    "The other team's bus is late, so the puck drop got pushed back.",
    "Your gear is on except for your skates, and warm-ups are a long way off.",
  ],
  track: [
    "Your heat is a long way down the schedule, and you are sitting in the infield.",
    "The meet is running behind, and your event has not been called yet.",
    "You finished your cooldown, and you are stretching by the fence.",
    "The bus to the meet has a while to go, and your spikes are in your lap.",
    "You are waiting for your relay team to finish warming up.",
    "It is the rest between intervals at practice, and you sat down on the track.",
  ],
  swimming: [
    "Your event is a long way down the heat sheet, and you are wrapped in a towel on the bleachers.",
    "Warm-ups are over, and the meet does not start for a while.",
    "You are on the pool deck between sets, waiting for the coach to call the next one.",
    "The ride to the meet started early in the morning, and it is a long one.",
    "Your relay is the last event of the day, so you have a lot of waiting to do.",
    "The pool is closed for a while, and your team is waiting in the lobby.",
  ],
  gymnastics: [
    "Your rotation has a bye, and your team is sitting against the wall.",
    "The judges are taking a long time with the scores, and you are waiting by the chalk bucket.",
    "You got to the gym early, and the floor is empty.",
    "Awards do not start for a while, and you are still in your warm-up jacket.",
    "The ride to the competition is a long one, and your hair is already done.",
    "Practice is on a water break, and you are stretching by the mats.",
  ],
  tennis: [
    "It is a rain delay, and the courts are too wet to play on.",
    "Your match is next on the court, and the one before it just went to a tiebreak.",
    "Your racket is getting restrung, and the shop said it would be a while.",
    "You got to the courts early, and your partner is not here yet.",
    "It is the wait between rounds at the tournament, and you found a bench in the shade.",
    "All the pickleball courts are full, and your name is next on the board.",
  ],
  skate: [
    "The skate park is still wet from the rain, and you are waiting for it to dry.",
    "You are sitting on your board at the top of the ramp, catching your breath.",
    "Your bike has a flat, and the shop is fixing it while you wait.",
    "Your friends are not at the park yet, and you have the bench to yourself.",
    "You have been trying the same trick all afternoon, and you need a break.",
    "The trail is closed for a while, and you are waiting at the bottom with your bike.",
  ],
  outdoors: [
    "The fish are not biting, and your line has been still for a while.",
    "Camp is set up and the fire is going, and there is daylight left.",
    "You stopped for a rest on the trail, with your pack off and your boots in the grass.",
    "It is raining on the tent, and nobody is going anywhere for a while.",
    "The boat is tied up at the dock, and you are waiting for the others to load.",
    "You got to the lake before sunrise, and it is too dark to see your line.",
  ],
  golf: [
    "The group ahead is playing slowly, and you are waiting on the tee.",
    "It is a weather delay, and everyone is waiting in the clubhouse.",
    "You are next at the driving range, and every spot is taken.",
    "The round is over, and you are waiting for the rest of your team to finish.",
    "The mini golf course is backed up, and your group is stuck at the windmill.",
    "You are on the putting green early, long before your tee time.",
  ],
  lacrosse: [
    "You are restringing your stick, and you are waiting for the knots to set.",
    "It is the long wait between games on tournament weekend, and your team is under the tent.",
    "The field is still in use, so practice is starting late.",
    "The bus to the away game has a long way to go.",
    "It is halftime of the game before yours, and you are sitting on your bag.",
    "Practice got moved inside for lightning, and the gym is not free yet.",
  ],
  snowsports: [
    "It is a long ride up on the chairlift, with your board hanging off one foot.",
    "The lift is on hold for wind, and you are waiting in the lodge.",
    "You are warming up with hot chocolate between runs.",
    "The drive to the mountain is a long one, and the snow is just starting to show up.",
    "Your friends are still putting their boots on, and you have been ready for a while.",
    "It is snowing too hard to see the trail, so you are waiting it out inside.",
  ],
  surfing: [
    "The waves are flat this morning, and you are sitting on the sand waiting for a set.",
    "It is low tide, and the good waves are a while away.",
    "Your board is waxed and ready, and the others are still getting their wetsuits on.",
    "The boat is getting gas at the dock, and you are waiting with your life jacket on.",
    "You just paddled in, and you are drying off on a towel.",
    "The beach flags say no swimming yet, so you are waiting for them to change.",
  ],
  cricket: [
    "Rain stopped play, and the covers are on the pitch.",
    "Your side is batting, and you are a long way down the order.",
    "It is the break between innings, and you are sitting by the boundary.",
    "The match does not start for a while, and you are at the ground early.",
    "Practice is on a water break, and your kit bag is by the fence.",
    "The bus to the away match has a long way to go.",
  ],
  bowling: [
    "The lanes are all full, and your name is next on the list.",
    "The pins are stuck, and you are waiting for someone to reset the lane.",
    "Your friends are still renting their shoes, and you already picked your ball.",
    "It is league night, and the other team is running late.",
    "You are waiting for your turn at the pool table.",
    "The game before yours is in the last frame, and it is a close one.",
  ],
  combat: [
    "Your bracket is posted, and your first match is a long way off.",
    "Weigh-ins are done, and you are sitting against the wall of the gym.",
    "Class has not started yet, and you are on the edge of the mat tying your belt.",
    "The tournament is running behind, and your mat number has not been called.",
    "Practice is on a water break, and you are catching your breath.",
    "The bus to the meet has a long way to go, and your headphones are in.",
  ],
  cards: [
    "Your next round has not been paired yet, and you are shuffling your deck.",
    "The card shop does not open for a while, and you are waiting outside.",
    "You sorted your whole binder, and your trade partner is running late.",
    "The packs you ordered are still in the mail.",
    "Your deck is built and sleeved, and the tournament has not started.",
    "You are waiting for a table to open up at game night.",
  ],
  lego: [
    "You are waiting for a missing piece to arrive, and the build is stuck until it does.",
    "The next bag of the set is for tomorrow, so the build is done for today.",
    "Your pieces are sorted by color, and the table is finally clear.",
    "The glue on your model has to dry before you can go on.",
    "Your build takes up most of the desk, and your math gets the corner that is left.",
    "You just finished a hard section of the build, and your fingers need a break.",
  ],
  boardgames: [
    "Your opponent is taking a very long time on their move.",
    "Game night starts later, and the board is already set up.",
    "You are between rounds at the tournament, waiting for the next pairing.",
    "Everyone else is still reading the rules, and you already know how to play.",
    "The puzzle on the table is nowhere near done, and you need a break from sky pieces.",
    "Your online match is still looking for an opponent.",
  ],
  esports: [
    "Your team's match got delayed, and the bracket is on the screen.",
    "You are in the queue, and it is a long one tonight.",
    "It is the break between maps, and your team is taking a breather.",
    "The stream you are waiting for is still on its starting screen.",
    "Scrims start later, and you are online early.",
    "The patch is still downloading, and nobody on your team can play yet.",
  ],
  movies: [
    "The previews are still going, and the movie has not started.",
    "The next episode is ready to play, and you told yourself homework first.",
    "You are in line for popcorn, and the line is long.",
    "The movie marathon is on a snack break.",
    "The season finale is tonight, and you want everything done before it starts.",
    "The credits are rolling, and you are waiting to see if there is a scene after them.",
  ],
  books: [
    "You are at a good stopping place, with your bookmark between chapters.",
    "The next book in the series is on hold at the library, and you are next in line.",
    "You are in your reading spot, with your book face down beside you.",
    "The library is quiet, and you took the table by the window.",
    "You finished the chapter on a cliffhanger, and you are making yourself wait.",
    "Book club does not start for a while, and you already did the reading.",
  ],
  science: [
    "Your experiment has to sit before you can take the next measurement.",
    "The science fair judges are a few tables away, and your poster is ready.",
    "You are waiting for the storm to roll in, watching the radar.",
    "Your plants got measured for the week, and the numbers are in your notebook.",
    "The documentary is paused, and you have a snack and your math.",
    "The slide is on the microscope, and someone else has a turn before you.",
  ],
  theater: [
    "You are waiting in the wings, and your scene is a long way off.",
    "Rehearsal is on a break, and the stage lights are still warm.",
    "The cast list goes up later, and you need something else to think about.",
    "The crew is changing the set, and the actors got sent to the house seats.",
    "It is the wait before the doors open, and you are already in costume.",
    "You ran your lines until you had them down, and now it is time for something else.",
  ],
  photo: [
    "Your video is exporting, and the bar is barely moving.",
    "The photos from the shoot are still copying off the memory card.",
    "You are waiting for the light to get good before you take the camera outside.",
    "Your battery is charging, and the camera is no use until it is done.",
    "The edit is rendering, and your laptop is too busy for anything else.",
    "You picked your best shots, and the rest are uploading.",
  ],
  beauty: [
    "Your nails are drying, and you are trying not to touch anything.",
    "The face mask has to stay on for a while longer.",
    "You are waiting for your turn at the salon, with your notebook in your bag.",
    "Your hair is up in a towel, and the rest of your routine can wait.",
    "The store does not restock until later, and you already checked.",
    "The tutorial is paused halfway, and your brushes are laid out on the desk.",
  ],
  travel: [
    "Your flight is delayed, and you found a seat by the gate.",
    "It is a long drive, and you are in the back seat with a lot of road ahead.",
    "The line for the ride is long, and it is barely moving.",
    "You are on the train with a window seat and a long way to go.",
    "Your bag is packed early, and you are waiting to leave for the airport.",
    "The hotel room is not ready yet, and your family is waiting in the lobby.",
  ],
};

/**
 * For an interest a student wrote in their own words ("Taylor Swift",
 * "Horses"), where no moment is known. `{label}` is the interest as they
 * named it.
 */
export const OWN_WORDS_SCENES = [
  "A friend who is also into {label} is stuck on this one and asked you.",
  "You told yourself you would finish this before any more time on {label}.",
  "Your mind keeps drifting to {label}, and this one is in the way.",
  "Someone else who loves {label} sent you this one to check.",
];

/**
 * The interests a student gets until they pick their own: the six most
 * common picks, across sports, games, screens and making things. The same
 * mix serves a visitor who is not signed in.
 */
export const DEFAULT_INTERESTS = ["music", "video-games", "basketball", "cooking", "creators", "soccer"];

/** A student's own interests, or the default mix when they have none. */
export function topicsOrDefault(topics: InterestTopic[] | null | undefined): InterestTopic[] {
  return topics && topics.length ? topics : topicsFromPicks(DEFAULT_INTERESTS);
}

const ID_BY_LABEL = new Map(INTEREST_OPTIONS.map((o) => [o.label.toLowerCase(), o.id]));

/** The opening sentences for a topic: its own moments, or the own-words ones with its name filled in. */
export function scenesForTopic(topic: Pick<InterestTopic, "label">): string[] {
  const id = ID_BY_LABEL.get(topic.label.toLowerCase());
  if (id && SCENES[id]?.length) return SCENES[id];
  return OWN_WORDS_SCENES.map((s) => s.replace("{label}", topic.label));
}

/**
 * What an opening sentence must be to sit in front of any problem. Returns
 * what is wrong with it, or null. `label` is a written-in interest's name,
 * which may carry a digit of its own ("Formula 1").
 */
export function sceneProblem(sentence: string, label = ""): string | null {
  const text = label ? sentence.split(label).join("") : sentence;
  if (sentence.length < 20 || sentence.length > 120) return "between 20 and 120 characters";
  if (!/^[A-Z]/.test(sentence) || !/\.$/.test(sentence)) return "one sentence, capital first, period last";
  if (/\d/.test(text)) return "a digit: a scene never carries a number";
  if (/[=<>+×÷*/^²³√|{}\[\]]/.test(text)) return "a math symbol";
  if (/[—–]/.test(sentence)) return "a dash";
  if (/\p{Extended_Pictographic}/u.test(sentence)) return "an emoji";
  if (/\b(two|three|four|five|six|seven|eight|nine|ten|twice|double|triple|half|dozen|percent)\b/i.test(text)) return "a quantity word";
  if (!isSchoolSafe(sentence)) return "not school-safe";
  return null;
}

export interface SceneStory {
  /** The opening sentence, then the problem exactly as written. */
  prompt: string;
  /** The interest it is set in, as the student named it. */
  topic: string;
  /** The opening sentence alone. */
  lead: string;
}

function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h;
}

/**
 * A problem set in one of the student's interests: always returns one.
 *
 * `turn` is how many problems the session has shown, so interests take turns
 * and one visit is not all one world. `used` holds the opening sentences this
 * session already showed; one comes back only after every sentence of that
 * interest has had its turn. The same call always gives the same scene.
 */
export function sceneStory(
  prompt: string,
  topics: InterestTopic[] | null | undefined,
  turn = 0,
  used?: Set<string>
): SceneStory {
  const list = topicsOrDefault(topics);
  const topic = list[((turn % list.length) + list.length) % list.length];
  const options = scenesForTopic(topic);
  const start = hash(prompt) % options.length;
  let lead = options[start];
  for (let k = 0; k < options.length; k += 1) {
    const candidate = options[(start + k) % options.length];
    if (!used?.has(candidate)) {
      lead = candidate;
      break;
    }
  }
  return { prompt: `${lead} ${prompt}`, topic: topic.label, lead };
}

/**
 * A short run of problems (a skill check, the try card), each as a scene:
 * interests take turns and no opening sentence repeats until all are used.
 */
export function sceneStories(prompts: string[], topics: InterestTopic[] | null | undefined): SceneStory[] {
  const used = new Set<string>();
  return prompts.map((prompt, i) => {
    const story = sceneStory(prompt, topics, i, used);
    used.add(story.lead);
    return story;
  });
}

/** The problem as written, back out of a scene. Grading, pictures and hints read this. */
export function withoutScene(scene: Pick<SceneStory, "prompt" | "lead">): string {
  return scene.prompt.startsWith(`${scene.lead} `) ? scene.prompt.slice(scene.lead.length + 1) : scene.prompt;
}
