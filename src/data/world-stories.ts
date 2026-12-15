/**
 * World stories: a problem rewritten into a kind of interest, by hand.
 *
 * A library story (src/data/story-library.ts) is written for one interest:
 * Minecraft, basketball. That is the best a problem can be, and it exists for
 * the most common shapes in ten interests. A world story is one step wider:
 * the same problem rewritten for each of five worlds, and every interest on
 * the picker belongs to one of them. So a student into hockey, with no hockey
 * story for a shape, still gets the hiking trail turned into a cross-country
 * course, not the trail with a sentence about a rink above it.
 *
 * Keyed by the prompt with each number replaced by {1}, {2}, ... in order
 * (see numberShape in src/lib/world-stories.ts). Templates hold no digits and
 * no number words, and every one is filled with real problems and put through
 * the story checks in `npm run test:practice`.
 */

export type StoryWorld = "sports" | "games" | "making" | "screens" | "trips";
export const STORY_WORLDS: StoryWorld[] = ["sports", "games", "making", "screens", "trips"];

/** Interest groups on the picker (src/lib/interests.ts) to a story world. */
export const WORLD_OF_GROUP: Record<string, StoryWorld> = {
  Sports: "sports",
  Games: "games",
  "Make & do": "making",
  "Screens & stories": "screens",
  Life: "trips",
};

/**
 * Which interests a world's stories are really about, by option id. A world
 * story is shown under the interest's name, so it is only served where that
 * name is true: a student into cars was getting the camping trip tagged
 * "Cars & racing", and a cooking fan the band's parade route. Every interest
 * left out here gets a story written for it by the AI, or a scene.
 *
 * The "making" stories jump between a band, a mural and a bake sale from one
 * shape to the next, so no single interest owns them; they are left unused.
 */
export const WORLD_OF_INTEREST: Record<string, StoryWorld> = {
  basketball: "sports",
  soccer: "sports",
  football: "sports",
  baseball: "sports",
  volleyball: "sports",
  hockey: "sports",
  track: "sports",
  swimming: "sports",
  gymnastics: "sports",
  tennis: "sports",
  skate: "sports",
  golf: "sports",
  lacrosse: "sports",
  snowsports: "sports",
  surfing: "sports",
  cricket: "sports",
  bowling: "sports",
  combat: "sports",
  "video-games": "games",
  minecraft: "games",
  roblox: "games",
  esports: "games",
  creators: "screens",
  outdoors: "trips",
  travel: "trips",
};

export const WORLD_STORIES: Record<string, Partial<Record<StoryWorld, string>>> = {
  "A hiking trail is {1} miles long. You have walked {2},{3} feet of it. How many feet are left? ({4} mile = {5},{6} ft)": {
    sports: "Your cross-country course is {1} miles long, and your watch says you have run {2},{3} feet so far. How many feet are left to the finish? ({4} mile = {5},{6} ft)",
    games: "The rail line to the village in your survival world will be {1} miles long. You have laid {2},{3} feet of track. How many feet do you still have to lay? ({4} mile = {5},{6} ft)",
    making: "The parade route for your band is {1} miles long, and you have marched {2},{3} feet of it. How many feet are still ahead? ({4} mile = {5},{6} ft)",
    screens: "A creator is walking a charity route of {1} miles on a livestream and has done {2},{3} feet so far. How much farther, in feet, until they finish? ({4} mile = {5},{6} ft)",
    trips: "The ski trail down the mountain is {1} miles long, and you have skied {2},{3} feet of it. How many feet are left to the lodge? ({4} mile = {5},{6} ft)",
  },
  "A cooler holds {1} liters of water. How many {2}-milliliter bottles can you fill from it? ({3} L = {4},{5} mL)": {
    sports: "The team cooler holds {1} liters of water. How many {2}-milliliter bottles can you fill for the bench? ({3} L = {4},{5} mL)",
    games: "For your gaming night, the jug holds {1} liters of lemonade. How many {2}-milliliter cups can you pour from it? ({3} L = {4},{5} mL)",
    making: "Your soup pot holds {1} liters. How many {2}-milliliter jars can you fill to give away? ({3} L = {4},{5} mL)",
    screens: "A creator mixes {1} liters of slime for a giveaway. How many {2}-milliliter tubs can they fill? ({3} L = {4},{5} mL)",
    trips: "Your camping jug holds {1} liters of water. How many {2}-milliliter bottles can you fill for the hike? ({3} L = {4},{5} mL)",
  },
  "A rug is {1} feet long and {2} feet wide. What is its area in square yards? ({3} yard = {4} feet)": {
    sports: "The new tumbling mat in your gym is {1} feet long and {2} feet wide. How many square yards of floor does it cover? ({3} yard = {4} feet)",
    games: "In your tycoon game, the new shop floor is {1} feet long and {2} feet wide. How many square yards of floor do you get? ({3} yard = {4} feet)",
    making: "The stage for your dance recital is {1} feet long and {2} feet wide. How many square yards of stage do you have to dance on? ({3} yard = {4} feet)",
    screens: "The green screen in your filming corner is {1} feet long and {2} feet wide. How many square yards does it cover? ({3} yard = {4} feet)",
    trips: "Your tent's floor is {1} feet long and {2} feet wide. How many square yards of floor do you get to sleep on? ({3} yard = {4} feet)",
  },
  "A car travels {1} miles in {2} hour. How many feet per second is that?": {
    sports: "On the highway, the team bus to the away game covers {1} miles every {2} hour. How fast are you rolling in feet per second?",
    games: "In your racing game, a kart covers {1} miles in {2} hour. What is its speed in feet per second?",
    making: "The truck bringing supplies for your bake sale drives {1} miles in {2} hour. What is its speed in feet per second?",
    screens: "A drone in a creator's video flies {1} miles in {2} hour. What is its speed in feet per second?",
    trips: "On the road trip, your family's car covers {1} miles in {2} hour. What is your speed in feet per second?",
  },
  "A hiking trail is {1} miles long. How many feet is that? ({2} mile = {3} ft)": {
    sports: "Your team's long run on Saturday is {1} miles. How many feet do your legs cover on it? ({2} mile = {3} ft)",
    games: "In your racing game, the longest track is {1} miles. How many feet long is the track? ({2} mile = {3} ft)",
    making: "Your band marches {1} miles in the town parade. How many feet do you march? ({2} mile = {3} ft)",
    screens: "A creator you watch walks {1} miles for a challenge video. How many feet does that walk cover? ({2} mile = {3} ft)",
    trips: "The campsite is {1} miles past the last gas station. How many feet away is the campsite? ({2} mile = {3} ft)",
  },
  "A cyclist rides at {1} miles per hour. How fast is that in feet per minute? ({2} mile = {3},{4} ft)": {
    sports: "On the long downhill of your team ride, your bike computer says {1} miles per hour. How many feet of road go by each minute? ({2} mile = {3},{4} ft)",
    games: "Your kart in a racing game holds {1} miles per hour on the straight. How many feet of track does it cover each minute? ({2} mile = {3},{4} ft)",
    making: "The parade float your band rides rolls along at {1} miles per hour. How many feet of street pass under it each minute? ({2} mile = {3},{4} ft)",
    screens: "A creator films a downhill skateboard run at {1} miles per hour. How many feet of hill does the board cover each minute? ({2} mile = {3},{4} ft)",
    trips: "Your family's boat crosses the lake at {1} miles per hour. How many feet of water does it cross each minute? ({2} mile = {3},{4} ft)",
  },
  "One lap of a running track is {1} meters. You run {2} laps. How many kilometers did you run? Write your answer as a decimal.": {
    sports: "At soccer practice, a lap around the field is {1} meters and the warm-up is {2} laps. How many kilometers is the warm-up, written as a decimal?",
    games: "In your racing game, a lap of the circuit is {1} meters and the race is {2} laps. How many kilometers is the whole race, written as a decimal?",
    making: "Your marching band circles the field in a loop of {1} meters, and tonight's rehearsal is {2} laps of it. How many kilometers do you march, written as a decimal?",
    screens: "A creator runs a loop of {1} meters around the park for a challenge video and finishes {2} laps. How many kilometers is the challenge, written as a decimal?",
    trips: "The path around the campground lake is {1} meters, and your family walks {2} laps of it. How many kilometers is the walk, written as a decimal?",
  },
  "A wooden fence panel is {1} inches long. How many feet long is it? (round to the hundredths place)": {
    sports: "The bench for your team's dugout is {1} inches long. How long is the bench in feet? (round to the hundredths place)",
    games: "The desk you are setting up for gaming is {1} inches long. How long is the desk in feet? (round to the hundredths place)",
    making: "The canvas for the mural you are painting is {1} inches long. How long is the canvas in feet? (round to the hundredths place)",
    screens: "The backdrop you hang for filming videos is {1} inches long. How long is the backdrop in feet? (round to the hundredths place)",
    trips: "The tarp under your family's tent is {1} inches long. How long is the tarp in feet? (round to the hundredths place)",
  },
  "A wooden fence panel is {1} inches long. How many feet long is it?": {
    sports: "The bench for your team's dugout is {1} inches long. How long is the bench in feet?",
    games: "The desk you are setting up for gaming is {1} inches long. How long is the desk in feet?",
    making: "The canvas for the mural you are painting is {1} inches long. How long is the canvas in feet?",
    screens: "The backdrop you hang for filming videos is {1} inches long. How long is the backdrop in feet?",
    trips: "The tarp under your family's tent is {1} inches long. How long is the tarp in feet?",
  },
  "A skate park ramp is {1} inches long. How many feet long is it? (round to the hundredths place)": {
    sports: "The banner your team hangs in the gym is {1} inches long. How long is the banner in feet? (round to the hundredths place)",
    games: "The light strip around your gaming setup is {1} inches long. How long is the light strip in feet? (round to the hundredths place)",
    making: "The roll of fabric for the dance costumes is {1} inches long. How long is the fabric in feet? (round to the hundredths place)",
    screens: "The cable running to your filming lights is {1} inches long. How long is the cable in feet? (round to the hundredths place)",
    trips: "The rope that ties the canoe to the dock is {1} inches long. How long is the rope in feet? (round to the hundredths place)",
  },
  "A skate park ramp is {1} inches long. How many feet long is it?": {
    sports: "The banner your team hangs in the gym is {1} inches long. How long is the banner in feet?",
    games: "The light strip around your gaming setup is {1} inches long. How long is the light strip in feet?",
    making: "The roll of fabric for the dance costumes is {1} inches long. How long is the fabric in feet?",
    screens: "The cable running to your filming lights is {1} inches long. How long is the cable in feet?",
    trips: "The rope that ties the canoe to the dock is {1} inches long. How long is the rope in feet?",
  },
  "A curtain rod is {1} inches long. How many feet long is it? (round to the hundredths place)": {
    sports: "The strip of tape marking the start line is {1} inches long. How long is the strip of tape in feet? (round to the hundredths place)",
    games: "The shelf for your game collection is {1} inches long. How long is the shelf in feet? (round to the hundredths place)",
    making: "The string of lights over the stage is {1} inches long. How long is the string of lights in feet? (round to the hundredths place)",
    screens: "The shelf for your manga volumes is {1} inches long. How long is the shelf in feet? (round to the hundredths place)",
    trips: "The clothesline at your campsite is {1} inches long. How long is the clothesline in feet? (round to the hundredths place)",
  },
  "A curtain rod is {1} inches long. How many feet long is it?": {
    sports: "The strip of tape marking the start line is {1} inches long. How long is the strip of tape in feet?",
    games: "The shelf for your game collection is {1} inches long. How long is the shelf in feet?",
    making: "The string of lights over the stage is {1} inches long. How long is the string of lights in feet?",
    screens: "The shelf for your manga volumes is {1} inches long. How long is the shelf in feet?",
    trips: "The clothesline at your campsite is {1} inches long. How long is the clothesline in feet?",
  },
  "A shelf board is {1} inches long. How many feet long is it? (round to the hundredths place)": {
    sports: "The equipment rack in the locker room is {1} inches long. How long is the rack in feet? (round to the hundredths place)",
    games: "The table for game night is {1} inches long. How long is the table in feet? (round to the hundredths place)",
    making: "The workbench in the art room is {1} inches long. How long is the workbench in feet? (round to the hundredths place)",
    screens: "The couch for your movie marathon is {1} inches long. How long is the couch in feet? (round to the hundredths place)",
    trips: "The luggage rack on the roof of the car is {1} inches long. How long is the rack in feet? (round to the hundredths place)",
  },
  "A shelf board is {1} inches long. How many feet long is it?": {
    sports: "The equipment rack in the locker room is {1} inches long. How long is the rack in feet?",
    games: "The table for game night is {1} inches long. How long is the table in feet?",
    making: "The workbench in the art room is {1} inches long. How long is the workbench in feet?",
    screens: "The couch for your movie marathon is {1} inches long. How long is the couch in feet?",
    trips: "The luggage rack on the roof of the car is {1} inches long. How long is the rack in feet?",
  },
  "At a lumber yard that prices wood by the foot, a plank is {1} inches long. Which conversion factor converts inches to feet? ({2} ft = {3} in)": {
    sports: "The tape on the gym wall puts your reach at {1} inches. Which conversion factor turns those inches into feet? ({2} ft = {3} in)",
    games: "The level you sketched on paper is {1} inches across. Which conversion factor turns those inches into feet? ({2} ft = {3} in)",
    making: "The canvas you ordered is {1} inches wide. Which conversion factor turns those inches into feet? ({2} ft = {3} in)",
    screens: "The box for your new monitor gives its width as {1} inches. Which conversion factor turns those inches into feet? ({2} ft = {3} in)",
    trips: "The fish you caught stretches {1} inches along the ruler. Which conversion factor turns those inches into feet? ({2} ft = {3} in)",
  },
  "A movie is {1} hours long, and the timer on your phone counts minutes. Which conversion factor converts hours to minutes? ({2} h = {3} min)": {
    sports: "Your tournament day has {1} hours of games, and the schedule is printed by the minute. Which conversion factor turns those hours into minutes? ({2} h = {3} min)",
    games: "Your squad plans a session of {1} hours, and the match timer runs by the minute. Which conversion factor turns those hours into minutes? ({2} h = {3} min)",
    making: "Rehearsal runs {1} hours, and every song on the setlist is timed by the minute. Which conversion factor turns those hours into minutes? ({2} h = {3} min)",
    screens: "The season you are about to binge runs {1} hours, and each episode is timed by the minute. Which conversion factor turns those hours into minutes? ({2} h = {3} min)",
    trips: "The drive to the beach is {1} hours, and the map app gives each stop by the minute. Which conversion factor turns those hours into minutes? ({2} h = {3} min)",
  },
  "A football field is {1} yards long, and you are pacing it out one foot at a time. Which conversion factor converts yards to feet? ({2} yd = {3} ft)": {
    sports: "Your kick sailed {1} yards, and your coach sets the cones a foot apart. Which conversion factor turns those yards into feet? ({2} yd = {3} ft)",
    games: "Your football game says your pass went {1} yards, and your friend brags by the foot. Which conversion factor turns those yards into feet? ({2} yd = {3} ft)",
    making: "You bought {1} yards of fabric for costumes, and the pattern is marked by the foot. Which conversion factor turns those yards into feet? ({2} yd = {3} ft)",
    screens: "A creator's trick shot flies {1} yards, and the comments argue about it by the foot. Which conversion factor turns those yards into feet? ({2} yd = {3} ft)",
    trips: "The beach is {1} yards from your hotel door, and your little brother paces it by the foot. Which conversion factor turns those yards into feet? ({2} yd = {3} ft)",
  },
  "A water jug holds {1} gallons, and the recipe counts quarts. Which conversion factor converts gallons to quarts? ({2} gal = {3} qt)": {
    sports: "The team cooler holds {1} gallons of sports drink, and the mix is sold by the quart. Which conversion factor turns those gallons into quarts? ({2} gal = {3} qt)",
    games: "In your farming game, the barn tank holds {1} gallons of milk, and the market buys it by the quart. Which conversion factor turns those gallons into quarts? ({2} gal = {3} qt)",
    making: "Your punch recipe for the bake sale makes {1} gallons, and each pitcher holds a quart. Which conversion factor turns those gallons into quarts? ({2} gal = {3} qt)",
    screens: "A creator fills a tub with {1} gallons of slime, bought by the quart. Which conversion factor turns those gallons into quarts? ({2} gal = {3} qt)",
    trips: "Your camp water jug holds {1} gallons, and each bottle holds a quart. Which conversion factor turns those gallons into quarts? ({2} gal = {3} qt)",
  },
  "A sack of rice weighs {1} kilograms, and the scale label is in grams. Which conversion factor converts kilograms to grams? ({2} kg = {3} g)": {
    sports: "The medicine ball at practice is {1} kilograms, and the plates on the rack are labeled by the gram. Which conversion factor turns those kilograms into grams? ({2} kg = {3} g)",
    games: "Your character can carry {1} kilograms of loot, and every item is weighed by the gram. Which conversion factor turns those kilograms into grams? ({2} kg = {3} g)",
    making: "The bag of clay for your sculpture is {1} kilograms, and the project sheet gives each piece by the gram. Which conversion factor turns those kilograms into grams? ({2} kg = {3} g)",
    screens: "A creator's giant gummy bear is {1} kilograms, and the candy label gives sugar by the gram. Which conversion factor turns those kilograms into grams? ({2} kg = {3} g)",
    trips: "Your backpack for the hike is {1} kilograms, and each snack inside is labeled by the gram. Which conversion factor turns those kilograms into grams? ({2} kg = {3} g)",
  },
  "A shelf board is {1} feet long, and your tape measure is marked in inches. Which conversion factor converts feet to inches? ({2} ft = {3} in)": {
    sports: "The high jump bar sits {1} feet up, and the standards are marked by the inch. Which conversion factor turns those feet into inches? ({2} ft = {3} in)",
    games: "The desk for your gaming setup is {1} feet wide, and monitors are sold by the inch. Which conversion factor turns those feet into inches? ({2} ft = {3} in)",
    making: "The mural wall is {1} feet wide, and your stencil is cut by the inch. Which conversion factor turns those feet into inches? ({2} ft = {3} in)",
    screens: "The wall for your posters is {1} feet wide, and each poster is sized by the inch. Which conversion factor turns those feet into inches? ({2} ft = {3} in)",
    trips: "Your tent is {1} feet long, and your sleeping pad is sized by the inch. Which conversion factor turns those feet into inches? ({2} ft = {3} in)",
  },
  "A school bus ride lasts {1} minutes, and you want to tell a friend how many hours that is. Which conversion factor converts minutes to hours? ({2} h = {3} min)": {
    sports: "Your practices this week add up to {1} minutes, and your training plan is written by the hour. Which conversion factor turns those minutes into hours? ({2} h = {3} min)",
    games: "Your playtime this week is {1} minutes, and your friends compare by the hour. Which conversion factor turns those minutes into hours? ({2} h = {3} min)",
    making: "Your bread has to rise for {1} minutes, and the bakery schedule is planned by the hour. Which conversion factor turns those minutes into hours? ({2} h = {3} min)",
    screens: "The movie marathon you planned runs {1} minutes, and the invitation gives times by the hour. Which conversion factor turns those minutes into hours? ({2} h = {3} min)",
    trips: "The ferry ride is {1} minutes, and the schedule board is planned by the hour. Which conversion factor turns those minutes into hours? ({2} h = {3} min)",
  },
  "A recipe calls for {1} pounds of flour, but the kitchen scale shows ounces. Which conversion factor converts pounds to ounces? ({2} lb = {3} oz)": {
    sports: "Your bat bag weighs {1} pounds, and each bat is labeled by the ounce. Which conversion factor turns those pounds into ounces? ({2} lb = {3} oz)",
    games: "Your box of trading cards weighs {1} pounds, and shipping is priced by the ounce. Which conversion factor turns those pounds into ounces? ({2} lb = {3} oz)",
    making: "Your cookie recipe uses {1} pounds of butter, and the sticks are marked by the ounce. Which conversion factor turns those pounds into ounces? ({2} lb = {3} oz)",
    screens: "A creator unboxes {1} pounds of candy, and every bag is labeled by the ounce. Which conversion factor turns those pounds into ounces? ({2} lb = {3} oz)",
    trips: "Your suitcase is {1} pounds, and the souvenir shop weighs fudge by the ounce. Which conversion factor turns those pounds into ounces? ({2} lb = {3} oz)",
  },
  "A swimming pool is {1} meters long, and the tape measure shows centimeters. Which conversion factor converts meters to centimeters? ({2} m = {3} cm)": {
    sports: "The long jump pit is {1} meters long, and the tape beside it is marked by the centimeter. Which conversion factor turns those meters into centimeters? ({2} m = {3} cm)",
    games: "The room for your gaming setup is {1} meters wide, and the desk is sized by the centimeter. Which conversion factor turns those meters into centimeters? ({2} m = {3} cm)",
    making: "The fabric for your banner is {1} meters long, and the letters are cut by the centimeter. Which conversion factor turns those meters into centimeters? ({2} m = {3} cm)",
    screens: "A creator's domino line is {1} meters long, and each domino is spaced by the centimeter. Which conversion factor turns those meters into centimeters? ({2} m = {3} cm)",
    trips: "The hotel pool is {1} meters long, and the depth marks on its wall go by the centimeter. Which conversion factor turns those meters into centimeters? ({2} m = {3} cm)",
  },
};
