import type { CourseExtras, CourseVideos } from "@/data/courses/shared";

/* Introducing Ratios (IM Grade 6 Unit 2). Every amount sits in a made-up
   everyday situation. */

export const extras: CourseExtras = {
  examples: {
    "p6-ratio-language": [
      {
        kind: "Writing a ratio in order",
        plan: "We know how many drummers and guitar players there are. The plan: write the two numbers in the same order as the words in the question.",
        card: {
          type: "multiple-choice",
          prompt: "A school band has 6 drummers and 9 guitar players. What is the ratio of guitar players to drummers?",
          answer: "9 : 6",
          choices: ["9 : 6", "6 : 9", "9 : 15", "6 : 15"],
        },
        steps: [
          { work: "drummers: 6, guitar players: 9", why: "Start by reading each amount from the sentence, so we know which number goes with which group." },
          { work: "the question names guitar players first", why: "In a ratio, the order of the words sets the order of the numbers. The first thing named goes first." },
          { work: "guitar players : drummers = 9 : 6", why: "Write the guitar players' number, then a colon, then the drummers' number." },
        ],
        answer: "9 : 6",
        check: "Read 9 : 6 back as words: 9 guitar players for every 6 drummers. That matches the band.",
      },
      {
        kind: "A ratio of a part to the whole",
        plan: "\"All the members\" means girls and boys together. The plan: add the two groups to get the whole, then write girls first.",
        card: {
          type: "multiple-choice",
          prompt: "A chess club has 6 girls and 9 boys. What is the ratio of girls to all the members?",
          answer: "6 : 15",
          choices: ["6 : 15", "6 : 9", "9 : 15", "15 : 6"],
        },
        steps: [
          { work: "girls: 6, boys: 9", why: "First read the two group sizes from the sentence." },
          { work: "all the members: 6 + 9 = 15", why: "\"All the members\" is the whole club, so both groups are added together." },
          { work: "girls to all the members: 6 : 15", why: "Girls are named first, so 6 goes first. The whole, 15, goes second." },
        ],
        answer: "6 : 15",
        check: "The 6 girls are part of the 15 members, so 6 is smaller than 15. A part-to-whole ratio always has the whole as its bigger number.",
      },
      {
        kind: "Reading a ratio as a sentence",
        plan: "We are given the ratio 4 : 7 and need the sentence that says the same thing. The plan: match the order of the numbers to the order of the words.",
        card: {
          type: "multiple-choice",
          prompt: "At a pet shelter, the ratio of cats to dogs is 4 : 7. Which sentence matches the ratio?",
          answer: "For every 4 cats there are 7 dogs.",
          choices: ["For every 4 cats there are 7 dogs.", "For every 7 cats there are 4 dogs.", "4 out of every 7 animals are cats.", "There are 3 more dogs than cats."],
        },
        steps: [
          { work: "the ratio of cats to dogs is 4 : 7", why: "Cats are named first, so the first number, 4, goes with cats." },
          { work: "dogs are named second, so 7 goes with dogs", why: "Each number stays with its group, in the same order as the words." },
          { work: "For every 4 cats there are 7 dogs.", why: "\"For every\" is a plain way to say a ratio of two amounts." },
        ],
        answer: "For every 4 cats there are 7 dogs.",
        check: "Check the order: in the sentence, 4 comes with cats and 7 comes with dogs, just like 4 : 7 for cats to dogs.",
      },
      {
        kind: "A sentence about the whole",
        plan: "We have 5 apples and 3 oranges. The plan: add them to get all the fruit, then say how many of those are apples.",
        card: {
          type: "multiple-choice",
          prompt: "A fruit bowl has 5 apples and 3 oranges. Which sentence is true?",
          answer: "5 out of every 8 pieces of fruit are apples.",
          choices: ["5 out of every 8 pieces of fruit are apples.", "3 out of every 8 pieces of fruit are apples.", "5 out of every 8 pieces of fruit are oranges.", "3 out of every 5 pieces of fruit are oranges."],
        },
        steps: [
          { work: "all the fruit: 5 + 3 = 8", why: "\"Out of every\" is followed by the whole, so we add both groups first." },
          { work: "5 of the 8 pieces are apples", why: "The count of apples is the part. The 8 pieces of fruit are the whole." },
          { work: "5 out of every 8 pieces of fruit are apples", why: "Put the part first, then the whole, and name the group the part belongs to." },
        ],
        answer: "5 out of every 8 pieces of fruit are apples.",
        check: "The oranges are the other 3 of the 8 pieces, and 5 + 3 = 8, so no piece of fruit is left out or counted twice.",
      },
      {
        kind: "Counting one whole group",
        plan: "One group has some math books and some science books. The plan: add the two amounts to find how many books are in the group.",
        card: {
          type: "numeric",
          prompt: "On a bookshelf, there are 5 math books for every 4 science books. One group is 5 math books and 4 science books. How many books are in one group?",
          answer: 9,
        },
        steps: [
          { work: "one group: 5 math books and 4 science books", why: "The question tells us exactly what one group holds." },
          { work: "5 + 4 = 9", why: "The books in one group are all the math books and all the science books together, so we add." },
        ],
        answer: "9",
        check: "Say it back: 5 math books and 4 science books make 9 books, and 9 is more than either part alone.",
      },
    ],

    "p6-equivalent-ratios": [
      {
        kind: "Making a recipe bigger",
        plan: "The recipe has 2 cups of strawberries for 3 cups of yogurt. The plan: find how many times as much 10 cups is, then use that many times as much yogurt.",
        card: {
          type: "numeric",
          prompt: "A smoothie uses 2 cups of strawberries for every 3 cups of yogurt. How many cups of yogurt go with 10 cups of strawberries?",
          answer: 15,
        },
        steps: [
          { work: "10 cups is 5 times as much as 2 cups: 2 × 5 = 10", why: "To keep the taste, we first find how many times the recipe is repeated." },
          { work: "use 5 times as much yogurt: 3 × 5 = 15", why: "Both amounts must be multiplied by the same number to keep the same ratio." },
          { work: "15 cups of yogurt go with 10 cups of strawberries", why: "This is the amount of yogurt for the bigger smoothie." },
        ],
        answer: "15",
        check: "Look at the ratio again: 10 to 15 is 2 to 3 made 5 times as big, so it is the same smoothie.",
      },
      {
        kind: "Making a recipe smaller",
        plan: "The recipe is 12 cups of flour and 20 cups of milk, and we want only 3 cups of flour. The plan: find how many equal shares the flour is cut into, and cut the milk the same way.",
        card: {
          type: "numeric",
          prompt: "A pancake recipe uses 12 cups of flour for every 20 cups of milk. How many cups of milk go with 3 cups of flour?",
          answer: 5,
        },
        steps: [
          { work: "12 ÷ 4 = 3, so the recipe is cut into 4 equal shares", why: "3 cups is a smaller amount than 12 cups, so we divide instead of multiply." },
          { work: "cut the milk the same way: 20 ÷ 4 = 5", why: "Both amounts are divided by the same number so the pancakes taste the same." },
          { work: "5 cups of milk go with 3 cups of flour", why: "This is the amount of milk for the smaller recipe." },
        ],
        answer: "5",
        check: "Multiply back: 3 × 4 = 12 and 5 × 4 = 20, which is the original recipe.",
      },
      {
        kind: "Which mixture is the same?",
        plan: "Maya's mixture is 2 cups of lemon juice to 5 cups of water. The plan: find what both numbers were multiplied by, and pick the mixture that does the same to both.",
        card: {
          type: "multiple-choice",
          prompt: "Maya mixes 2 cups of lemon juice with 5 cups of water. Which mixture tastes the same as Maya's?",
          answer: "4 cups of lemon juice and 10 cups of water",
          choices: ["4 cups of lemon juice and 10 cups of water", "4 cups of lemon juice and 7 cups of water", "4 cups of lemon juice and 5 cups of water", "10 cups of lemon juice and 4 cups of water"],
        },
        steps: [
          { work: "the juice grows from 2 to 4, which is 2 times as much", why: "The first amount tells us how many times the mixture has been made." },
          { work: "use 2 times as much water too: 5 × 2 = 10", why: "To keep the taste the same, the water must be multiplied by the same number." },
          { work: "4 cups of lemon juice and 10 cups of water", why: "Adding the same amount to both would not work. Only multiplying both keeps the ratio." },
        ],
        answer: "4 cups of lemon juice and 10 cups of water",
        check: "Divide this mixture by 2 and you get 2 cups of juice and 5 cups of water, Maya's mixture.",
      },
      {
        kind: "Total for several batches",
        plan: "One batch has 3 scoops of nuts and 4 scoops of raisins. The plan: find the scoops in one batch, then use 5 times as many.",
        card: {
          type: "numeric",
          prompt: "A trail mix uses 3 scoops of nuts and 4 scoops of raisins in one batch. How many scoops in all are used for 5 batches?",
          answer: 35,
        },
        steps: [
          { work: "one batch: 3 + 4 = 7 scoops", why: "A batch is made of the nuts and the raisins together, so we add them." },
          { work: "5 batches: 7 × 5 = 35 scoops", why: "Five batches use five times as many scoops as one batch." },
        ],
        answer: "35",
        check: "Count the pieces separately: 5 batches use 15 scoops of nuts and 20 scoops of raisins, and 15 + 20 = 35.",
      },
      {
        kind: "The ratio in smallest whole numbers",
        plan: "We want the same ratio with numbers as small as possible. The plan: divide both amounts by the same number until they share no factor.",
        card: {
          type: "multiple-choice",
          prompt: "A bracelet has 12 red beads and 18 blue beads. Which ratio of red beads to blue beads is the same, written with the smallest whole numbers?",
          answer: "2 : 3",
          choices: ["2 : 3", "3 : 2", "6 : 9", "6 : 12"],
        },
        steps: [
          { work: "12 and 18 can both be divided by 6", why: "6 is the biggest number that goes into both, so one division gets all the way down." },
          { work: "12 ÷ 6 = 2 and 18 ÷ 6 = 3", why: "Dividing both amounts by the same number keeps the ratio the same." },
          { work: "red beads to blue beads is 2 : 3", why: "2 and 3 share no factor, so this is the ratio in smallest whole numbers." },
        ],
        answer: "2 : 3",
        check: "Multiply 2 : 3 by 6 and you get back 12 : 18, the ratio from the bracelet.",
      },
    ],

    "p6-ratio-tables": [
      {
        kind: "A missing number in the second row",
        plan: "Every column is the same recipe. The plan: find a full column, see how it changes to reach the missing column, and do the same to the other row.",
        card: {
          type: "numeric",
          prompt: "A pancake recipe uses flour and milk. Each column is the same recipe. [[Cups of flour: 2, 4, 6, 10 | Cups of milk: 3, 6, ?, 15]] What number should replace the ? in the table?",
          answer: 9,
        },
        steps: [
          { work: "use a full column: 2 and 3 (Cups of flour and Cups of milk)", why: "A full column shows the ratio, so we can use it as a guide for the empty spot." },
          { work: "2 × 3 = 6, so the flour row is multiplied by 3", why: "The flour number in the missing column is 6, and we find out how many times as big it is." },
          { work: "do the same to the milk row: 3 × 3 = 9", why: "Both rows must be multiplied by the same number to keep the same recipe." },
        ],
        answer: "9",
        check: "Check the ratio: 6 to 9 is 2 to 3 made 3 times as big, the same as every other column.",
      },
      {
        kind: "A missing number in the first row",
        plan: "This time the missing number is in the top row. The plan: use a full column to see how the bottom row changed, then do the same to the top row.",
        card: {
          type: "numeric",
          prompt: "A trail mix has nuts and raisins. Each column is the same mix. [[Scoops of nuts: 6, ?, 18, 24 | Scoops of raisins: 4, 8, 12, 16]] What number should replace the ? in the table?",
          answer: 12,
        },
        steps: [
          { work: "use a full column: 6 and 4 (Scoops of nuts and Scoops of raisins)", why: "The first column has both numbers, so it shows the ratio of nuts to raisins." },
          { work: "4 × 2 = 8, so the raisins row is multiplied by 2", why: "The raisins number in the missing column is 8, which is 2 times as big as 4." },
          { work: "do the same to the nuts row: 6 × 2 = 12", why: "The nuts must grow by the same number of times to keep the mix the same." },
        ],
        answer: "12",
        check: "The nuts row now reads 6, 12, 18, 24, which goes up by 6 each time, just as the raisins go up by 4 each time.",
      },
      {
        kind: "Comparing two mixtures",
        plan: "The mixes have different amounts of water. The plan: give both the same amount of water, then compare the lemon juice.",
        card: {
          type: "multiple-choice",
          prompt: "Mix A uses 3 cups of lemon juice and 4 cups of water. Mix B uses 4 cups of lemon juice and 6 cups of water. More lemon juice for the same amount of water tastes more lemony. Which statement is true?",
          answer: "Mix A tastes more lemony.",
          choices: ["Mix A tastes more lemony.", "Mix B tastes more lemony.", "The two mixes taste the same.", "It cannot be told, because the amounts are different."],
        },
        steps: [
          { work: "give both mixes 12 cups of water, since 4 × 3 = 12 and 6 × 2 = 12", why: "12 is a number that both 4 and 6 go into, so both mixes can reach it by multiplying." },
          { work: "Mix A: 3 × 3 = 9 cups of lemon juice, Mix B: 4 × 2 = 8 cups of lemon juice", why: "Multiply the lemon juice by the same number as its water, to keep each mix the same." },
          { work: "9 is more than 8, so Mix A tastes more lemony", why: "With the same amount of water, the mix with more lemon juice tastes more lemony." },
        ],
        answer: "Mix A tastes more lemony.",
        check: "Try 24 cups of water instead: Mix A has 18 cups of juice and Mix B has 16, so Mix A still has more.",
      },
      {
        kind: "Sharing a total in a ratio",
        plan: "A tape diagram cuts the 24 plants into equal parts. The plan: add the ratio numbers to count the parts, find one part, then count the parts for pepper plants.",
        card: {
          type: "numeric",
          prompt: "A garden has 24 plants. The ratio of tomato plants to pepper plants is 3 : 5. How many pepper plants are there?",
          answer: 15,
        },
        steps: [
          { work: "3 + 5 = 8 equal parts in all (a tape cut into 8 pieces)", why: "The ratio 3 : 5 says tomato plants take 3 parts and pepper plants take 5 parts of the same size." },
          { work: "each part is 24 ÷ 8 = 3 plants", why: "The 8 equal parts share 24 plants, so we divide 24 by 8 to find one part." },
          { work: "pepper plants are 5 parts: 5 × 3 = 15", why: "Count the parts that belong to pepper plants, then multiply by the size of one part." },
        ],
        answer: "15",
        check: "The tomato plants are 3 parts, 3 × 3 = 9, and 9 + 15 = 24, the whole garden.",
      },
      {
        kind: "From one group to the other",
        plan: "We know how many tomato plants there are. The plan: find how many plants one part stands for, then count the parts for pepper plants.",
        card: {
          type: "numeric",
          prompt: "In a garden, the ratio of tomato plants to pepper plants is 3 : 5. There are 12 tomato plants. How many pepper plants are there?",
          answer: 20,
        },
        steps: [
          { work: "tomato plants: 3 parts = 12, so one part is 12 ÷ 3 = 4", why: "The known group tells us how many plants one part stands for." },
          { work: "pepper plants: 5 parts", why: "The ratio says pepper plants take 5 parts of the same size." },
          { work: "5 × 4 = 20 pepper plants", why: "Multiply the 5 parts by the 4 plants in each part." },
        ],
        answer: "20",
        check: "Check the ratio: 12 tomato plants to 20 pepper plants is 3 : 5 made 4 times as big.",
      },
      {
        kind: "From one group to everything",
        plan: "We know the apples and want all the fruit. The plan: find one part from the apples, then count all the parts in the ratio.",
        card: {
          type: "numeric",
          prompt: "In a fruit bowl, the ratio of apples to oranges is 2 : 3. There are 8 apples. How many pieces of fruit are there in all?",
          answer: 20,
        },
        steps: [
          { work: "apples: 2 parts = 8, so one part is 8 ÷ 2 = 4", why: "The known group tells us how many pieces of fruit one part stands for." },
          { work: "in all: 2 + 3 = 5 parts", why: "To count all the fruit, add the parts of both groups." },
          { work: "5 × 4 = 20 pieces of fruit", why: "Multiply all 5 parts by the 4 pieces in each part." },
        ],
        answer: "20",
        check: "The oranges are 3 parts, 3 × 4 = 12, and 8 apples + 12 oranges = 20 pieces of fruit.",
      },
    ],
  },

  ideas: {
    "p6-ratio-language": {
      idea: "A ratio compares two amounts. It says how much of one thing there is for how much of another. The order matters, because the first number goes with the first thing you name. A ratio can compare two parts, like red beads to blue beads, or a part to the whole, like red beads to all the beads.",
      everyday: "A bracelet with 3 red beads and 5 blue beads has the ratio 3 : 5 of red to blue. It has the ratio 3 : 8 of red to all the beads.",
      picture: {
        kind: "tape",
        bars: [
          { label: "red beads", parts: [{ label: "1", value: 1 }, { label: "1", value: 1 }, { label: "1", value: 1 }] },
          { label: "blue beads", parts: [{ label: "1", value: 1 }, { label: "1", value: 1 }, { label: "1", value: 1 }, { label: "1", value: 1 }, { label: "1", value: 1 }] },
        ],
      },
      caption: "Red is 3 equal pieces and blue is 5 equal pieces, so red to blue is 3 : 5. Both together are 8 pieces.",
      why: [
        "Writing the numbers in the order of the words keeps each number with its own group.",
        "A part-to-whole ratio uses the total as its second number, so you add the groups first.",
      ],
    },
    "p6-equivalent-ratios": {
      idea: "Two ratios are equivalent when they describe the same mixture, only made in a bigger or smaller amount. To make one, multiply or divide both numbers by the same number. If you add the same amount to both numbers, the mixture changes.",
      everyday: "If 2 cups of flour go with 3 cups of milk, then 4 cups of flour need 6 cups of milk to make the same pancakes, and 6 cups of flour need 9 cups.",
      picture: {
        kind: "table",
        headers: ["", "1 batch", "2 batches", "3 batches"],
        rows: [
          ["cups of flour", "2", "4", "6"],
          ["cups of milk", "3", "6", "9"],
        ],
        note: "each batch adds 2 cups of flour and 3 cups of milk",
      },
      caption: "Every column is the same recipe. Each number in the 2 batches column is 2 times the number in the 1 batch column.",
      why: [
        "Making a recipe 2 times as big means 2 times as much of every ingredient, so the taste stays the same.",
        "Adding the same amount to both numbers breaks the balance between the ingredients.",
      ],
    },
    "p6-ratio-tables": {
      idea: "A ratio table lists equivalent ratios, one in each column. To fill in a missing number, find how a full column changes to reach the missing one, and do the same to the other row. A tape diagram cuts a total into equal parts, one for each number in the ratio, so you can share the total fairly.",
      everyday: "A garden with 24 plants in the ratio 3 : 5 of tomato to pepper has 8 equal parts of 3 plants. Tomato takes 3 parts, which is 9 plants, and pepper takes 5 parts, which is 15 plants.",
      picture: {
        kind: "tape",
        bars: [
          { label: "tomato plants", parts: [{ label: "3", value: 1 }, { label: "3", value: 1 }, { label: "3", value: 1 }] },
          { label: "pepper plants", parts: [{ label: "3", value: 1 }, { label: "3", value: 1 }, { label: "3", value: 1 }, { label: "3", value: 1 }, { label: "3", value: 1 }] },
        ],
      },
      caption: "Eight equal parts share 24 plants, so each part is 24 ÷ 8 = 3 plants. Tomato has 3 parts and pepper has 5 parts.",
      why: [
        "Every column of a ratio table is the same ratio, so both rows change by the same number of times.",
        "Adding the ratio numbers counts the equal parts, and dividing the total by that count gives the size of one part.",
      ],
    },
  },

  rules: {
    "p6-ratio-language": [
      { rule: "The first thing named in the question goes first in the ratio.", example: "boys to girls with 9 boys and 6 girls is 9 : 6" },
      { rule: "\"All the\" means both groups added together. A part-to-whole ratio has the total second.", example: "6 girls, 9 boys: girls to all is 6 : 15" },
      { rule: "A ratio compares amounts for every group. It does not say how many more.", example: "4 : 7 does not mean 3 more" },
    ],
    "p6-equivalent-ratios": [
      { rule: "Multiply or divide BOTH numbers by the same number to keep a ratio the same.", example: "2 : 3 becomes 4 : 6 (times 2)" },
      { rule: "Adding the same amount to both numbers changes the ratio.", example: "2 : 3 is not the same as 4 : 5" },
      { rule: "Smallest whole numbers: divide both by the same number until they share no factor.", example: "12 : 18 becomes 2 : 3 (divide by 6)" },
    ],
    "p6-ratio-tables": [
      { rule: "Every column of a ratio table is the same ratio. Do the same thing to both rows.", example: "2, 3 to 6, ?: times 3, so 9" },
      { rule: "To compare mixes, give both the same amount of one ingredient, then compare the other.", example: "3 : 4 and 4 : 6 with 12 water: 9 and 8" },
      { rule: "Split a total: add the ratio numbers for the parts, divide the total by them, multiply.", example: "24 in 3 : 5: 8 parts, 3 each, 5 parts is 15" },
    ],
  },

  standards: {
    "p6-ratio-language": ["6.RP.A.1"],
    "p6-equivalent-ratios": ["6.RP.A.3.a"],
    "p6-ratio-tables": ["6.RP.A.3.a"],
  },

  standardDefs: [
    ["6.RP.A.1", "Understand the concept of a ratio and use ratio language to describe the relationship between two quantities."],
    ["6.RP.A.3.a", "Make tables of equivalent ratios, find missing values, and plot the pairs of values on the coordinate plane."],
  ],

  calculator: { withheld: ["p6-ratio-language", "p6-equivalent-ratios", "p6-ratio-tables"] },
};

/** No verified videos yet: the lesson page shows the key idea until a later pass adds them. */
export const VIDEOS: CourseVideos = {};
