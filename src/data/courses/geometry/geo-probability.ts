import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-probability.extras";

/** IM Geometry Unit 8, Conditional Probability. Survey numbers in every story are made up for practice. */
export const unit: Unit = {
  id: "geo-probability",
  number: 8,
  title: "Conditional Probability",
  description: "Count sample spaces, find probabilities and their complements, and see how knowing one event changes the chance of another.",
  icon: "",
  skills: [
    {
      id: "geo-probability-basics",
      title: "Sample Spaces and Probability",
      description: "List and count the outcomes of dice, coins, spinners and menus, then find the probability of an event and of its complement.",
      learningGoal: "Count every equally likely outcome, find P(event) as a fraction, decimal or percent, and use P(not A) = 1 − P(A).",
      keyIdea: "When outcomes are equally likely, P(event) = outcomes that fit ÷ all outcomes. Count ordered outcomes (a 2 then a 5 is different from a 5 then a 2), and the chance something does not happen is 1 minus the chance it does.",
      video: videoFor(VIDEOS, "geo-probability-basics"),
      problems: [
        {
          id: "geo-probability-p1",
          type: "multiple-choice",
          prompt: "Two fair six-sided dice are rolled. What is the probability that both dice show the same number? Write it as a fraction in lowest terms.",
          hint: "There are 6 × 6 = 36 ordered pairs. Count the pairs like (1, 1) and (2, 2).",
          answer: "1/6",
          choices: ["1/6", "1/36", "1/12", "1/3"],
          traps: [
            { value: "1/36", why: "That is the chance of one particular double, like (4, 4). Any of the 6 doubles counts.", step: 1 },
            { value: "1/12", why: "Two dice give 6 × 6 outcomes, not 6 + 6.", step: 0 },
            { value: "1/3", why: "Count the doubles again: there is one for each face, so 6 of them.", step: 1 },
          ],
          explanation: "6 × 6 = 36 equally likely outcomes → the doubles are (1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6), so 6 outcomes → 6/36 = 1/6",
        },
        {
          id: "geo-probability-p2",
          type: "numeric",
          prompt: "A fair coin is flipped 3 times. What is the probability of getting at least one tail? Write it as a fraction.",
          hint: "There are 2 × 2 × 2 = 8 outcomes. Only one of them has no tails at all.",
          answer: 0.875,
          traps: [
            { value: 0.125, why: "That is the chance of no tails, HHH. The question asks for the complement.", step: 1 },
            { value: 0.5, why: "Each flip is a new chance, so with 3 flips at least one tail is more likely than one flip alone.", step: 0 },
            { value: 0.75, why: "The numbers of tails (0, 1, 2, 3) are not equally likely. Count the 8 strings of H and T.", step: 0 },
          ],
          explanation: "3 flips give 2 × 2 × 2 = 8 equally likely outcomes → only HHH has no tail → 8 − 1 = 7 outcomes, so P = 7/8",
        },
      ],
    },
    {
      id: "geo-conditional-probability",
      title: "Conditional Probability",
      description: "Find P(A | B) from a two-way table or from counts, and multiply with P(A and B) = P(A) · P(B | A), including drawing without replacement.",
      learningGoal: "Find a conditional probability by shrinking the group to the given condition, and find P(A and B) with the multiplication rule.",
      keyIdea: "P(A | B) is the chance of A once you know B happened: only the B outcomes count, so divide by the B total. Turned around, P(A and B) = P(A) · P(B | A), and when you draw without putting back, the second draw has one fewer to choose from.",
      video: videoFor(VIDEOS, "geo-conditional-probability"),
      problems: [
        {
          id: "geo-probability-p3",
          type: "numeric",
          prompt: "A made-up survey of 100 students put each one in one of four groups: 24 play a sport and have a pet; 16 play a sport and have no pet; 30 do not play a sport and have a pet; 30 do not play a sport and have no pet. One of these students is picked at random. Given that they play a sport, what is the probability that they have a pet? Write it as a fraction.",
          hint: "\"Given that they play a sport\" means only the students who play a sport count. Add those two groups for the bottom of the fraction.",
          answer: 0.6,
          traps: [
            { value: 0.24, why: "That divides by all 100 students. Given the condition, only the ones who play a sport count.", step: 0 },
            { value: 24 / 54, why: "That divides by everyone with a pet, which flips the condition around.", step: 0 },
            { value: 0.4, why: "Of the ones who play a sport, count the ones who have a pet.", step: 1 },
          ],
          explanation: "only the students who play a sport count: 24 + 16 = 40 → of those 40, 24 also have a pet → P = 24/40 = 3/5",
        },
        {
          id: "geo-probability-p4",
          type: "multiple-choice",
          prompt: "A bag holds 3 red tiles and 2 blue tiles. Two tiles are drawn, one after the other, without putting the first one back. What is the probability that both are red? Write it as a fraction in lowest terms.",
          hint: "Multiply P(first red) by P(second red, given the first was red). After one red is gone, the bag has 4 tiles and 2 of them are red.",
          answer: "3/10",
          choices: ["3/10", "9/25", "6/5", "1/2"],
          traps: [
            { value: "9/25", why: "That puts the first tile back. Without replacement the bag has one fewer tile for the second draw.", step: 1 },
            { value: "6/5", why: "Both draws must happen, so multiply. A probability is never more than 1.", step: 2 },
            { value: "1/2", why: "That is only the second draw. Multiply by the chance of the first draw too.", step: 2 },
          ],
          explanation: "P(first red) = 3/5 → one red is gone, so P(second red | first red) = 2/4 → 3/5 × 2/4 = 6/20 = 3/10",
        },
      ],
    },
    {
      id: "geo-independence-addition",
      title: "Independence and the Addition Rule",
      description: "Use P(A or B) = P(A) + P(B) − P(A and B), spot mutually exclusive events, and test whether two events are independent.",
      learningGoal: "Find P(A or B) without double counting, decide if events can happen together, and check independence by comparing P(A | B) with P(A).",
      keyIdea: "For \"or\", add the two chances and subtract the overlap once, since it was counted twice. Events are mutually exclusive when they share no outcome, and independent when knowing one does not change the chance of the other: P(A | B) = P(A), or P(A and B) = P(A) · P(B).",
      video: videoFor(VIDEOS, "geo-independence-addition"),
      problems: [
        {
          id: "geo-probability-p5",
          type: "multiple-choice",
          prompt: "Cards numbered 1 to 10 are shuffled and one is drawn. Event A: the card shows an odd number. Event B: the card shows a multiple of 4. Are A and B mutually exclusive?",
          hint: "List the cards in A and in B, then look for a card in both lists.",
          answer: "Yes. No card fits both events.",
          choices: ["Yes. No card fits both events.", "No. Card 4 fits both events.", "No. Card 5 fits both events.", "No. Card 8 fits both events."],
          traps: [
            { value: "No. Card 4 fits both events.", why: "That card is a multiple of 4, but it is not odd.", step: 0 },
            { value: "No. Card 5 fits both events.", why: "That card is odd, but it is not a multiple of 4.", step: 1 },
            { value: "No. Card 8 fits both events.", why: "That card is a multiple of 4, but it is not odd.", step: 0 },
          ],
          explanation: "A: {1, 3, 5, 7, 9} → B: {4, 8} → the lists share no card → A and B cannot happen together, so they are mutually exclusive",
        },
        {
          id: "geo-probability-p6",
          type: "numeric",
          prompt: "For two events A and B, P(A) = 0.5, P(B) = 0.45, and P(A and B) = 0.2. What is P(A or B)? Write it as a decimal.",
          hint: "P(A or B) = P(A) + P(B) − P(A and B). The overlap was counted twice.",
          answer: 0.75,
          traps: [
            { value: 0.95, why: "The overlap was counted in both P(A) and P(B). Subtract it once.", step: 1 },
            { value: 0.55, why: "Subtract the overlap only once. Outcomes in both still count for \"or\".", step: 1 },
            { value: 0.225, why: "Multiplying gives \"and\" only for independent events. \"Or\" uses the addition rule.", step: 0 },
          ],
          explanation: "P(A or B) = P(A) + P(B) − P(A and B) → = 0.5 + 0.45 − 0.2 → = 0.75",
        },
      ],
    },
  ],
};
