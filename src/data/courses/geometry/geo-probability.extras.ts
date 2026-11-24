import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/*
 * Conditional Probability (IM Geometry Unit 8): worked examples, ideas,
 * rules, standards and videos. Every survey and model is made up for
 * practice and says so.
 *
 * Videos sourced November 23, 2026 the same way as src/data/algebra2/videos.ts:
 * a live YouTube search, trusted channels only, oEmbed returned 200 with the
 * channel written here, and the watch page carried "playableInEmbed":true with
 * lengthSeconds between 1:00 and 15:00. No id is used anywhere else in src/data.
 */

export const VIDEOS: CourseVideos = {
  "geo-probability-basics": {
    id: "geo-probability-basics-v",
    title: "Probability of Complementary Events & Sample Space",
    channel: "The Organic Chemistry Tutor",
    duration: "5:47",
    youtubeId: "0T-CaQCiSf4",
  },
  "geo-conditional-probability": {
    id: "geo-conditional-probability-v",
    title: "Calculating conditional probability",
    channel: "Khan Academy",
    duration: "6:42",
    youtubeId: "6xPkG2pA-TU",
  },
  "geo-independence-addition": {
    id: "geo-independence-addition-v",
    title: "Multiplication & Addition Rule, Mutually Exclusive & Independent Events",
    channel: "The Organic Chemistry Tutor",
    duration: "10:01",
    youtubeId: "94AmzeR9n2w",
  },
};

export const extras: CourseExtras = {
  examples: {
    "geo-probability-basics": [
      {
        kind: "Two dice, a range of sums",
        plan: "Two dice make 36 equally likely ordered pairs. The plan: count the pairs whose sum is 10, 11 or 12, then divide by 36.",
        card: { type: "numeric", prompt: "Two fair six-sided dice are rolled. What is the probability that the sum is at least 10? Write it as a fraction.", answer: 1 / 6 },
        steps: [
          { work: "6 × 6 = 36 outcomes", why: "Each of the 6 faces of the first die can pair with each of the 6 faces of the second, and every pair is equally likely." },
          { work: "sum 10: (4, 6), (5, 5), (6, 4); sum 11: (5, 6), (6, 5); sum 12: (6, 6)", why: "At least 10 means 10, 11 or 12. Listing ordered pairs keeps (4, 6) and (6, 4) as two different outcomes." },
          { work: "3 + 2 + 1 = 6 outcomes", why: "Add the ways for each sum that fits to get every outcome in the event." },
          { work: "P = 6/36 = 1/6", why: "Outcomes that fit over all outcomes, then divide top and bottom by 6 to simplify." },
        ],
        answer: "1/6",
        check: "Sums of 10 or more are rare, and 1/6 is a small chance, about 17%. Rolling 36 times, about 6 rolls should reach 10 or more.",
      },
      {
        kind: "Coin flips",
        plan: "Four flips make 2 × 2 × 2 × 2 = 16 equally likely strings of H and T. The plan: count the strings with exactly two H.",
        card: { type: "numeric", prompt: "A fair coin is flipped 4 times. What is the probability of getting exactly 2 heads? Write it as a fraction.", answer: 3 / 8 },
        steps: [
          { work: "2^4 = 16 outcomes", why: "Each flip doubles the number of possible strings, and every string is equally likely with a fair coin." },
          { work: "HHTT, HTHT, HTTH, THHT, THTH, TTHH", why: "List every place the two heads can sit. There are 6 of them, so 6 outcomes fit." },
          { work: "P = 6/16 = 3/8", why: "Six outcomes out of 16, simplified by dividing top and bottom by 2." },
        ],
        answer: "3/8",
        check: "The other counts: 0 heads 1 way, 1 head 4 ways, 3 heads 4 ways, 4 heads 1 way. With our 6 that is 1 + 4 + 6 + 4 + 1 = 16, every outcome.",
      },
      {
        kind: "A spinner and its complement",
        plan: "The spinner has 8 equal sections. The plan: count the sections that are not blue and put them over 8, then write it in lowest terms.",
        card: {
          type: "multiple-choice",
          prompt: "A spinner has 8 equal sections: 3 red, 4 blue, and 1 green. What is the probability that it does not land on blue? Write it as a fraction in lowest terms.",
          answer: "1/2",
          choices: ["1/2", "1/3", "4/5", "2/3"],
        },
        steps: [
          { work: "P(blue) = 4/8", why: "4 of the 8 equal sections are blue, and each section is equally likely." },
          { work: "P(not blue) = 1 − 4/8 = 4/8", why: "Landing on blue and not landing on blue cover every outcome, so their chances add to 1." },
          { work: "4/8 = 1/2", why: "Divide top and bottom by 4 to write the fraction in lowest terms." },
        ],
        answer: "1/2",
        check: "Count directly: 3 red + 1 green = 4 sections that are not blue, out of 8. That is 4/8 = 1/2 again.",
      },
      {
        kind: "Counting a menu",
        plan: "A combo is one taco, one side and one drink. The plan: multiply the number of choices at each stage.",
        card: { type: "numeric", prompt: "A food truck offers 4 tacos, 3 sides, and 5 drinks. A combo uses exactly one of each. How many different combos are possible?", answer: 60 },
        steps: [
          { work: "4 × 3 = 12 taco and side pairs", why: "Each of the 4 tacos can go with each of the 3 sides, like the cells of a 4 by 3 grid." },
          { work: "12 × 5 = 60 combos", why: "Each of those 12 pairs can go with any of the 5 drinks, so the count is multiplied again." },
        ],
        answer: "60",
        check: "Adding 4 + 3 + 5 = 12 counts menu items, not meals. One taco alone already makes 3 × 5 = 15 meals, so 60 for four tacos fits.",
      },
      {
        kind: "Coin flips and a spinner",
        plan: "First the coin is flipped twice, then a 5-section spinner is spun. The plan: count each stage and multiply.",
        card: { type: "numeric", prompt: "A coin is flipped twice, and then a spinner with 5 equal sections is spun once. How many outcomes are in the sample space?", answer: 20 },
        steps: [
          { work: "two flips: HH, HT, TH, TT, so 4 outcomes", why: "Each flip has 2 results, and 2 × 2 = 4 ordered results for the two flips." },
          { work: "4 × 5 = 20 outcomes", why: "Each coin result can be followed by any of the 5 spinner sections, so the counts multiply." },
        ],
        answer: "20",
        check: "List one row: HH-1, HH-2, HH-3, HH-4, HH-5 is 5 outcomes. There are 4 such rows, one per coin result, so 20.",
      },
      {
        kind: "A bag of marbles, as a percent",
        plan: "We need the chance of drawing blue. The plan: find the total, put the blue marbles over it, and turn that fraction into a percent.",
        card: { type: "numeric", prompt: "A bag holds 6 red, 9 blue, and 5 green marbles. One marble is drawn at random. What is the probability that it is blue? Write it as a percent.", answer: 45 },
        steps: [
          { work: "6 + 9 + 5 = 20 marbles", why: "Every marble is equally likely to be drawn, so the total is the bottom of the fraction." },
          { work: "P(blue) = 9/20", why: "9 of the 20 marbles are blue." },
          { work: "9/20 = 45/100 = 45%", why: "Multiply top and bottom by 5 to get a fraction out of 100, which is a percent." },
        ],
        answer: "45%",
        check: "The other chances: red 6/20 = 30% and green 5/20 = 25%. Then 30% + 45% + 25% = 100%, every marble.",
      },
      {
        kind: "The complement as a decimal",
        plan: "We know the chance a seed sprouts. Not sprouting is the complement, so the plan is to subtract from 1.",
        card: { type: "numeric", prompt: "In a made-up model, the probability that a seed sprouts is 0.72. What is the probability that a seed does not sprout? Write it as a decimal.", answer: 0.28 },
        steps: [
          { work: "P(sprouts) + P(does not sprout) = 1", why: "Each seed either sprouts or does not, so the two events cover every outcome and their chances add to 1." },
          { work: "P(does not sprout) = 1 − 0.72 = 0.28", why: "Subtract the known chance from 1 to get the chance of the complement." },
        ],
        answer: "0.28",
        check: "Add them back: 0.72 + 0.28 = 1. Out of 100 seeds in this model, about 72 sprout and 28 do not.",
      },
    ],

    "geo-conditional-probability": [
      {
        kind: "A two-way table, as a fraction",
        plan: "The condition is that the student plays an instrument. The plan: keep only those students, then count how many of them read for fun.",
        card: {
          type: "numeric",
          prompt:
            "A made-up survey of 80 students put each one in one of four groups: 18 read for fun and play an instrument; 22 read for fun and do not play an instrument; 12 do not read for fun and play an instrument; 28 do not read for fun and do not play an instrument. One of these students is picked at random. Given that they play an instrument, what is the probability that they read for fun? Write it as a fraction.",
          answer: 0.6,
        },
        steps: [
          { work: "play an instrument: 18 + 12 = 30", why: "\"Given that they play an instrument\" means only these students are left, so 30 is the new total." },
          { work: "of those 30, 18 read for fun", why: "The group that plays an instrument and reads for fun is the part of the 30 we want." },
          { work: "P = 18/30 = 3/5", why: "Divide by the condition's total, then simplify by 6." },
        ],
        answer: "3/5",
        check: "The other 12 of the 30 do not read for fun: 12/30 = 2/5. Then 3/5 + 2/5 = 1, so the 30 students are all counted.",
      },
      {
        kind: "A two-way table, choosing the fraction",
        plan: "The condition is that the shopper bought a drink. The plan: total that group, find the part that also bought a snack, and simplify.",
        card: {
          type: "multiple-choice",
          prompt:
            "A made-up survey of 90 shoppers put each one in one of four groups: 20 bought a drink and bought a snack; 25 bought a drink and did not buy a snack; 15 did not buy a drink and bought a snack; 30 did not buy a drink and did not buy a snack. One of these shoppers is picked at random. Given that they bought a drink, what is the probability that they bought a snack? Write it as a fraction in lowest terms.",
          answer: "4/9",
          choices: ["4/9", "2/9", "4/7", "7/18"],
        },
        steps: [
          { work: "bought a drink: 20 + 25 = 45", why: "Only the shoppers who bought a drink count, so their total is the bottom of the fraction." },
          { work: "of those 45, 20 bought a snack", why: "These 20 are in the drink group and in the snack group." },
          { work: "P = 20/45 = 4/9", why: "Divide top and bottom by 5 for lowest terms." },
        ],
        answer: "4/9",
        check: "2/9 is 20/90, which divides by everyone. 4/7 is 20/35, which divides by the snack buyers. Only 20/45 uses the drink group.",
      },
      {
        kind: "Drawing without replacement",
        plan: "Both marbles must be blue, and the first one stays out. The plan: multiply P(first blue) by P(second blue, given the first was blue).",
        card: {
          type: "numeric",
          prompt: "A bag holds 5 blue marbles and 4 white marbles. Two marbles are drawn, one after the other, without putting the first one back. What is the probability that both are blue? Write it as a fraction.",
          answer: 5 / 18,
        },
        steps: [
          { work: "P(first blue) = 5/9", why: "5 of the 9 marbles are blue when the first one is drawn." },
          { work: "P(second blue | first blue) = 4/8", why: "One blue marble is gone, so 8 marbles are left and 4 of them are blue." },
          { work: "5/9 × 4/8 = 20/72 = 5/18", why: "Both draws must happen, so multiply, then simplify by 4." },
        ],
        answer: "5/18",
        check: "Count pairs: 5 × 4 = 20 ordered blue pairs out of 9 × 8 = 72 ordered pairs of different marbles. 20/72 = 5/18 again.",
      },
      {
        kind: "The multiplication rule in a story",
        plan: "We want home games that are wins. The plan: P(home) times P(win, given home), changing each percent to a decimal first.",
        card: {
          type: "numeric",
          prompt: "In a made-up model, 60% of a team's games are home games, and 70% of those home games are wins. What is the probability that a game picked at random is a home game that the team wins? Write it as a decimal.",
          answer: 0.42,
        },
        steps: [
          { work: "P(home) = 0.6", why: "60% of all games are at home, and a percent is a number out of 100." },
          { work: "P(win | home) = 0.7", why: "The 70% is a share of the home games only, so it is a conditional probability." },
          { work: "P(home and win) = 0.6 × 0.7 = 0.42", why: "P(A and B) = P(A) · P(B | A): take 70% of the 60%." },
        ],
        answer: "0.42",
        check: "Out of 100 games, 60 are at home, and 70% of 60 is 42. So 42 of 100 games are home wins: 0.42.",
      },
      {
        kind: "A conditional probability from P(A and B)",
        plan: "We know P(A) and P(A and B). The plan: divide P(A and B) by P(A), the event after the bar.",
        card: {
          type: "numeric",
          prompt: "For two events A and B, P(A) = 0.5, P(B) = 0.45, and P(A and B) = 0.15. What is P(B | A)? Write it as a decimal.",
          answer: 0.3,
        },
        steps: [
          { work: "P(B | A) = P(A and B) ÷ P(A)", why: "Given A, only A's outcomes count, so the share of A that is also B is what we want." },
          { work: "= 0.15 ÷ 0.5 = 0.3", why: "P(A) is 0.5, so divide by 0.5. P(B) is extra information here." },
        ],
        answer: "0.3",
        check: "Multiply back: P(A) · P(B | A) = 0.5 × 0.3 = 0.15, which is P(A and B).",
      },
      {
        kind: "Dice, given the sum",
        plan: "We know the sum is 9. The plan: list the pairs with that sum, then count the ones where the red die is 4.",
        card: {
          type: "numeric",
          prompt: "Two fair six-sided dice, one red and one blue, are rolled. Given that the sum is 9, what is the probability that the red die shows 4? Write it as a fraction.",
          answer: 0.25,
        },
        steps: [
          { work: "(3, 6), (4, 5), (5, 4), (6, 3)", why: "These are the (red, blue) pairs that add to 9. Knowing the sum leaves only these 4 outcomes." },
          { work: "only (4, 5) has red = 4", why: "Exactly one of the 4 remaining pairs fits." },
          { work: "P = 1/4", why: "One outcome out of the 4 equally likely ones left." },
        ],
        answer: "1/4",
        check: "Without the condition, red shows 4 with chance 1/6. Knowing the sum is 9 rules out red 1 and red 2, so the chance goes up to 1/4.",
      },
      {
        kind: "Dice, given the red die",
        plan: "The red die shows 3. The plan: only the blue die is left to chance, so count the blue numbers that make a sum of 7 or more.",
        card: {
          type: "numeric",
          prompt: "Two fair six-sided dice, one red and one blue, are rolled. Given that the red die shows 3, what is the probability that the sum is at least 7? Write it as a fraction.",
          answer: 0.5,
        },
        steps: [
          { work: "(3, 1), (3, 2), ..., (3, 6): 6 outcomes", why: "Once red is 3, the blue die alone decides the sum, and its 6 faces are equally likely." },
          { work: "blue must be at least 4: 4, 5, 6", why: "3 + 4 = 7, so blue needs to be 4 or more to reach a sum of 7." },
          { work: "P = 3/6 = 1/2", why: "Three blue faces out of six fit." },
        ],
        answer: "1/2",
        check: "Before knowing red, a sum of 7 or more has 21 of 36 outcomes. With red at 3, the chance is lower, 1/2, which fits a smallish red die.",
      },
    ],

    "geo-independence-addition": [
      {
        kind: "The addition rule in a story",
        plan: "We want families with a cat or a dog. The plan: add the two chances, then subtract the families with both, which were counted twice.",
        card: {
          type: "numeric",
          prompt: "In a made-up town, the probability that a family has a cat is 0.35, the probability that a family has a dog is 0.45, and the probability that a family has both is 0.15. What is the probability that a family has a cat or has a dog? Write it as a decimal.",
          answer: 0.65,
        },
        steps: [
          { work: "P(cat or dog) = P(cat) + P(dog) − P(both)", why: "Families with both pets sit in the cat group and in the dog group, so adding counts them twice." },
          { work: "= 0.35 + 0.45 − 0.15", why: "Put in the three given chances." },
          { work: "= 0.65", why: "0.35 + 0.45 = 0.8, and taking away the 0.15 overlap leaves 0.65." },
        ],
        answer: "0.65",
        check: "Out of 100 families: 20 cat only, 30 dog only, 15 both. That is 20 + 30 + 15 = 65 with at least one pet.",
      },
      {
        kind: "Numbered cards, one event or another",
        plan: "We want a multiple of 4 or a multiple of 5 from 1 to 20. The plan: list both events, find the overlap, and count each card once.",
        card: {
          type: "numeric",
          prompt: "Cards numbered 1 to 20 are shuffled and one is drawn. What is the probability that the card shows a multiple of 4 or a multiple of 5? Write it as a fraction.",
          answer: 0.4,
        },
        steps: [
          { work: "multiples of 4: {4, 8, 12, 16, 20}", why: "List the cards in the first event: 5 cards." },
          { work: "multiples of 5: {5, 10, 15, 20}", why: "List the cards in the second event: 4 cards." },
          { work: "both: {20}", why: "20 is in both lists, so it would be counted twice if we just added." },
          { work: "5/20 + 4/20 − 1/20 = 8/20 = 2/5", why: "The addition rule subtracts the overlap once, then simplify by 4." },
        ],
        answer: "2/5",
        check: "Count the cards directly: 4, 5, 8, 10, 12, 15, 16, 20. That is 8 cards out of 20.",
      },
      {
        kind: "Are the events mutually exclusive?",
        plan: "Mutually exclusive means the events cannot happen together. The plan: list both events and look for a card in both lists.",
        card: {
          type: "multiple-choice",
          prompt: "Cards numbered 1 to 12 are shuffled and one is drawn. Event A: the card shows an even number. Event B: the card shows a multiple of 3. Are A and B mutually exclusive?",
          answer: "No. Card 6 fits both events.",
          choices: ["Yes. No card fits both events.", "No. Card 6 fits both events.", "No. Card 4 fits both events.", "No. Card 9 fits both events."],
        },
        steps: [
          { work: "A: {2, 4, 6, 8, 10, 12}", why: "These are the even cards from 1 to 12." },
          { work: "B: {3, 6, 9, 12}", why: "These are the multiples of 3 from 1 to 12." },
          { work: "both lists share {6, 12}", why: "6 and 12 are even and multiples of 3, so drawing one of them makes A and B happen together." },
        ],
        answer: "No. Card 6 fits both events.",
        check: "Card 4 is even and not a multiple of 3, and card 9 is a multiple of 3 and odd. Only 6 and 12 fit both.",
      },
      {
        kind: "Independence from a two-way table",
        plan: "Independent means knowing B does not change the chance of A. The plan: find P(A) for everyone and P(A | B) for the B group, then compare.",
        card: {
          type: "multiple-choice",
          prompt:
            "A made-up survey of 100 students put each one in one of four groups: 10 play a sport and have a pet; 30 play a sport and have no pet; 15 do not play a sport and have a pet; 45 do not play a sport and have no pet. One of these students is picked at random. Event A: they have a pet. Event B: they play a sport. Are A and B independent?",
          answer: "Yes. P(A | B) = 1/4 and P(A) = 1/4.",
          choices: ["Yes. P(A | B) = 1/4 and P(A) = 1/4.", "No. P(A | B) = 1/4 and P(A) = 1/4.", "No. P(A | B) = 1/10 and P(A) = 1/4.", "No. P(A | B) = 2/5 and P(A) = 1/4."],
        },
        steps: [
          { work: "P(A) = (10 + 15)/100 = 1/4", why: "Everyone with a pet, out of the whole survey." },
          { work: "P(A | B) = 10/(10 + 30) = 1/4", why: "Only the 40 sport players count, and 10 of them have a pet." },
          { work: "1/4 = 1/4, so A and B are independent", why: "Playing a sport does not change the chance of having a pet, which is what independent means." },
        ],
        answer: "Yes. P(A | B) = 1/4 and P(A) = 1/4.",
        check: "Check with the product rule: P(A) · P(B) = 1/4 × 40/100 = 1/10, and P(A and B) = 10/100 = 1/10. They match.",
      },
      {
        kind: "Independent events, one or the other",
        plan: "A and B are independent, so P(A and B) = P(A) · P(B). The plan: find that, then use the addition rule for \"or\".",
        card: {
          type: "numeric",
          prompt: "Events A and B are independent. P(A) = 0.4 and P(B) = 0.7. What is P(A or B)? Write it as a decimal.",
          answer: 0.82,
        },
        steps: [
          { work: "P(A and B) = 0.4 × 0.7 = 0.28", why: "For independent events the chance of both is the product of the chances." },
          { work: "P(A or B) = 0.4 + 0.7 − 0.28", why: "Add the two chances and subtract the overlap once, since it was counted twice." },
          { work: "= 0.82", why: "0.4 + 0.7 = 1.1, and taking away the 0.28 overlap leaves 0.82." },
        ],
        answer: "0.82",
        check: "The chance of neither is 0.6 × 0.3 = 0.18, and 1 − 0.18 = 0.82. Both ways agree.",
      },
      {
        kind: "Finding P(A and B) from P(A or B)",
        plan: "We know P(A), P(B) and P(A or B). The plan: solve the addition rule for P(A and B).",
        card: {
          type: "numeric",
          prompt: "For two events A and B, P(A) = 0.55, P(B) = 0.4, and P(A or B) = 0.7. What is P(A and B)? Write it as a decimal.",
          answer: 0.25,
        },
        steps: [
          { work: "P(A or B) = P(A) + P(B) − P(A and B)", why: "This rule holds for any two events, whether or not they are independent." },
          { work: "P(A and B) = P(A) + P(B) − P(A or B)", why: "Move the overlap to one side and P(A or B) to the other." },
          { work: "= 0.55 + 0.4 − 0.7 = 0.25", why: "0.55 + 0.4 = 0.95, and 0.95 − 0.7 leaves 0.25 for the overlap." },
        ],
        answer: "0.25",
        check: "Put it back: 0.55 + 0.4 − 0.25 = 0.7, the P(A or B) we were given. And 0.25 is less than both 0.55 and 0.4, as an overlap must be.",
      },
    ],
  },

  ideas: {
    "geo-probability-basics": {
      idea: "Probability measures how likely something is, from 0 (never) to 1 (always). When every outcome is equally likely, count: P(event) = outcomes that fit ÷ all outcomes. The list of all outcomes is the sample space, and listing it carefully, in order, is most of the work. The chance something does not happen is 1 minus the chance it does.",
      everyday: "A game spinner with 4 equal slices, 3 of them red, lands on red 3 times in 4 over the long run. So the chance of not landing on red is 1 − 3/4 = 1/4.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        circles: [{ center: [50, 50], r: 40 }],
        segments: [
          { from: [50, 50], to: [90, 50] },
          { from: [50, 50], to: [50, 90] },
          { from: [50, 50], to: [10, 50] },
          { from: [50, 50], to: [50, 10] },
        ],
        points: [{ at: [50, 50] }],
        notes: [
          { at: [68, 68], text: "red" },
          { at: [30, 68], text: "red" },
          { at: [30, 32], text: "red" },
          { at: [68, 32], text: "blue" },
        ],
      },
      caption: "Four equal slices are four equally likely outcomes. Three are red, so P(red) = 3/4, and the one blue slice gives P(not red) = 1/4.",
      why: [
        "Equally likely outcomes share the total chance of 1 evenly, so each one is worth 1 ÷ (number of outcomes).",
        "An event and its complement split every outcome between them, so P(A) + P(not A) = 1.",
        "Two dice or two flips are ordered: (2, 5) and (5, 2) are different outcomes, which is why two dice have 36.",
      ],
    },
    "geo-conditional-probability": {
      idea: "A conditional probability, P(A | B), is the chance of A once you already know B happened. Knowing B throws away every outcome outside B, so the group you count from shrinks. That is why P(A | B) divides by the B total, not by everyone. Turned around, the chance of both is P(A) · P(B | A).",
      everyday: "If a made-up class has 10 students who play guitar and 4 of them also sing, then once you know a student plays guitar, the chance they sing is 4/10, whatever the rest of the class does.",
      picture: {
        kind: "table",
        headers: ["", "has a pet", "no pet", "total"],
        rows: [
          ["plays a sport", "12", "28", "40"],
          ["no sport", "18", "42", "60"],
          ["total", "30", "70", "100"],
        ],
        note: "Given a sport, only the top row counts: P(pet | sport) = 12/40 = 3/10.",
      },
      caption: "The condition picks one row of the table. Its total, 40, becomes the bottom of the fraction instead of the whole 100.",
      why: [
        "Given B, every outcome outside B is impossible, so B's outcomes become the whole sample space.",
        "P(A | B) = P(A and B) ÷ P(B): the share of B that is also A.",
        "Without replacement, the first draw changes the bag, so the second draw uses the new counts.",
      ],
    },
    "geo-independence-addition": {
      idea: "For \"A or B\", add the two chances, then subtract the overlap once, since outcomes in both were counted twice. Events that share no outcome are mutually exclusive, and then there is nothing to subtract. Events are independent when knowing one does not change the chance of the other: P(A | B) = P(A), which is the same as P(A and B) = P(A) · P(B).",
      everyday: "Flipping a coin and rolling a die are independent: heads does not make a 6 more likely. Drawing one card and asking \"is it red?\" and \"is it a heart?\" are not independent: every heart is red.",
      picture: {
        kind: "figure",
        width: 100,
        height: 100,
        circles: [
          { center: [36, 50], r: 26 },
          { center: [64, 50], r: 26 },
        ],
        notes: [
          { at: [36, 84], text: "A" },
          { at: [64, 84], text: "B" },
          { at: [22, 50], text: "A only" },
          { at: [50, 50], text: "both" },
          { at: [78, 50], text: "B only" },
        ],
      },
      caption: "The middle part sits inside A and inside B. Adding P(A) and P(B) covers it twice, so the addition rule takes it away once.",
      why: [
        "P(A or B) = P(A) + P(B) − P(A and B), because the overlap is inside both circles.",
        "Mutually exclusive circles do not touch, so P(A and B) = 0 and P(A or B) = P(A) + P(B).",
        "Independent means P(A | B) = P(A). Multiply both sides by P(B) to get P(A and B) = P(A) · P(B).",
      ],
    },
  },

  rules: {
    "geo-probability-basics": [
      { rule: "With equally likely outcomes, P(event) = outcomes that fit ÷ all outcomes.", example: "A 20-sided die: P(a number over 15) = 5/20 = 1/4" },
      { rule: "Count ordered outcomes. Stages multiply: two dice give 6 × 6 = 36, three flips give 2 × 2 × 2 = 8.", example: "A 4-sided die then a coin: 4 × 2 = 8 outcomes" },
      { rule: "The complement: P(not A) = 1 − P(A).", example: "P(rain) = 0.15, so P(no rain) = 0.85" },
    ],
    "geo-conditional-probability": [
      { rule: "P(A | B) is the chance of A once B is known. Count only B's outcomes: P(A | B) = P(A and B) ÷ P(B).", example: "14 of 35 drummers also sing: P(sings | drums) = 14/35 = 2/5" },
      { rule: "The bar order matters: P(A | B) divides by B, P(B | A) divides by A.", example: "P(A and B) = 0.06, P(A) = 0.3, P(B) = 0.2: P(B | A) = 0.2, P(A | B) = 0.3" },
      { rule: "The chance of both: P(A and B) = P(A) · P(B | A).", example: "35% then 20% of those: 0.35 × 0.2 = 0.07" },
      { rule: "Without replacement, the second draw has one fewer item in the bag.", example: "11 green, 1 gold: P(gold, gold) = 1/12 × 0/11 = 0" },
    ],
    "geo-independence-addition": [
      { rule: "P(A or B) = P(A) + P(B) − P(A and B). Subtract the overlap once.", example: "0.62 + 0.51 − 0.33 = 0.8" },
      { rule: "Mutually exclusive: A and B share no outcome, so P(A and B) = 0.", example: "One die roll: a 1 and a 6 cannot both happen" },
      { rule: "Independent: P(A | B) = P(A), or P(A and B) = P(A) · P(B).", example: "0.15 × 0.6 = 0.09, so P(A and B) = 0.09 means independent" },
    ],
  },

  standards: {
    "geo-probability-basics": ["7.SP.C.8", "HSS-CP.A.1"],
    "geo-conditional-probability": ["HSS-CP.A.3", "HSS-CP.A.4", "HSS-CP.B.6"],
    "geo-independence-addition": ["HSS-CP.A.2", "HSS-CP.A.5", "HSS-CP.B.7"],
  },
  standardDefs: [
    ["7.SP.C.8", "Find probabilities of compound events with organized lists, tables and tree diagrams."],
    ["HSS-CP.A.1", "Describe events as subsets of a sample space, using \"and\", \"or\" and \"not\"."],
    ["HSS-CP.A.2", "Two events are independent exactly when P(A and B) = P(A) · P(B)."],
    ["HSS-CP.A.3", "Read P(A | B) as P(A and B) ÷ P(B), and independence as P(A | B) = P(A)."],
    ["HSS-CP.A.4", "Build and read two-way frequency tables to find conditional probabilities and test independence."],
    ["HSS-CP.A.5", "Explain conditional probability and independence in everyday situations."],
    ["HSS-CP.B.6", "Find P(A | B) as the share of B's outcomes that also belong to A."],
    ["HSS-CP.B.7", "Use the addition rule P(A or B) = P(A) + P(B) − P(A and B)."],
  ],
  calculator: { withheld: ["geo-probability-basics"] },
};
