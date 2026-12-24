import { coef, divideBy, frac, gcd, lcm, lin, moveConstant, num, par, plus, primes, solveFor, step, until } from "./make";
import type { Problem, Topic } from "./types";

const calc = (math: string, text: string, steps: Problem["steps"], extra: Partial<Problem> = {}): Problem => ({
  ask: "Simplify.",
  math: [math],
  answer: { kind: "set", text },
  steps,
  check: "same",
  ...extra,
});

const c = "pre-algebra" as const;

export const PRE_ALGEBRA: Topic[] = [
  {
    id: "order-of-operations",
    course: c,
    unit: "Numbers",
    title: "Order of operations",
    idea: "**Parentheses first**, then powers, then multiply and divide **from left to right**, then add and subtract from left to right.",
    kinds: {
      "multiply-first": (r) => {
        const [a, b, k, d] = [r.int(3, 20), r.int(2, 9), r.int(2, 9), r.int(1, 12)];
        return calc(`${a} + ${b} × ${k} - ${d}`, num(a + b * k - d), [
          step(`Multiply $${b} × ${k}$`, [`${a} + [[${b * k}]] - ${d}`], "**Multiplying comes before adding and subtracting**, even when the plus sign is written first."),
          step("Add and subtract from left to right", [`[[${a + b * k}]] - ${d}`, `${a + b * k - d}`], "Adding and subtracting have the same rank, so take them **in the order they are written**."),
        ]);
      },
      "brackets-power": (r) => {
        const s = r.pick([4, 6, 8, 9, 10]);
        const a = r.int(1, s - 1);
        const k = r.pick([2, 4, 3, 5].filter((n) => (s * s) % n === 0));
        const d = r.int(1, 9);
        return calc(`(${a} + ${s - a})^2 ÷ ${k} - ${d}`, num((s * s) / k - d), [
          step("Work out the parentheses", `[[${s}]]^2 ÷ ${k} - ${d}`, "**Parentheses always go first.** They say: treat this as one number."),
          step(`Square the $${s}$`, `[[${s * s}]] ÷ ${k} - ${d}`, `$${s}^2$ means $${s} × ${s}$. Powers come **right after parentheses**.`),
          step(`Divide by $${k}$`, `[[${(s * s) / k}]] - ${d}`, "**Dividing comes before subtracting.**"),
          step("Subtract", `${(s * s) / k - d}`, "Only one operation is left."),
        ]);
      },
      "minus-group": (r) => {
        const [k, x, y] = [r.int(2, 6), r.int(6, 12), r.int(1, 5)];
        const a = k * (x - y) + r.int(-8, 20);
        return calc(`${par(a)} - ${k} × (${x} - ${y})`, num(a - k * (x - y)), [
          step("Work out the parentheses", `${par(a)} - ${k} × [[${x - y}]]`, "**Parentheses always go first.**"),
          step(`Multiply $${k} × ${x - y}$`, `${par(a)} - [[${k * (x - y)}]]`, "**Multiplying comes before subtracting**, so the subtraction has to wait."),
          step("Subtract", `${a - k * (x - y)}`, a - k * (x - y) < 0 ? "You are taking away more than you have, so the result is **below zero**." : "Only one operation is left."),
        ]);
      },
    },
  },
  {
    id: "adding-integers",
    course: c,
    unit: "Numbers",
    title: "Adding and subtracting integers",
    idea: "Subtracting a number is the same as **adding its opposite**. Then compare the signs: **same signs add, different signs subtract**.",
    kinds: {
      "different-signs": (r) => {
        const [a, b] = until(() => [r.int(2, 20), r.int(2, 20)], ([x, y]) => x !== y);
        const s = b - a;
        return calc(`-${a} + ${b}`, num(s), [
          step("Notice the signs are different", `${b} - ${a}`, `$-${a}$ pulls left on the number line and $+ ${b}$ pulls right. They work against each other, so **find the difference**.`),
          step(`Keep the sign of the bigger one`, `${s}`, `$${Math.max(a, b)}$ is **farther from zero** and it is ${b > a ? "positive" : "negative"}, so the answer is ${b > a ? "positive" : "negative"}.`),
        ]);
      },
      "subtract-negative": (r) => {
        const [a, b] = [r.nz(-15, 15), r.int(2, 15)];
        return calc(`${a} - (-${b})`, num(a + b), [
          step("Change subtracting a negative into adding", `${a} [[+ ${b}]]`, `Taking away a debt of $${b}$ leaves you $${b}$ better off, so $- (-${b})$ is $+ ${b}$.`),
          step("Add", `${a + b}`, `Start at $${a}$ and move $${b}$ to the right.`),
        ]);
      },
      "both-negative": (r) => {
        const [a, b] = [r.int(3, 18), r.int(3, 18)];
        return calc(`-${a} - ${b}`, num(-a - b), [
          step("Read it as adding a negative", `-${a} [[+ (-${b})]]`, `Subtracting $${b}$ is **the same as adding** $-${b}$.`),
          step("Same signs: add and keep the sign", `${-a - b}`, `Both numbers pull left, so the sizes add up: $${a} + ${b} = ${a + b}$, and **the answer is negative**.`),
        ]);
      },
    },
  },
  {
    id: "multiplying-integers",
    course: c,
    unit: "Numbers",
    title: "Multiplying and dividing integers",
    idea: "**Same signs make a positive.** **Different signs make a negative.**",
    kinds: {
      multiply: (r) => {
        const [a, b] = [r.int(3, 12), r.int(3, 12)];
        const both = r.chance(0.5);
        return calc(both ? `-${a} × (-${b})` : `${a} × (-${b})`, num(both ? a * b : -a * b), [
          step("Decide the sign", both ? `-${a} × (-${b}) = [[+]] (${a} × ${b})` : `${a} × (-${b}) = [[-]] (${a} × ${b})`, both ? "Two negatives: **the signs match**, so the answer is positive." : "One negative: **the signs are different**, so the answer is negative."),
          step("Multiply the numbers", `${both ? a * b : -a * b}`, `$${a} × ${b} = ${a * b}$, with the sign you already chose.`),
        ]);
      },
      divide: (r) => {
        const [q, b] = [r.int(3, 12), r.int(2, 11)];
        const both = r.chance(0.5);
        return calc(both ? `-${q * b} ÷ (-${b})` : `-${q * b} ÷ ${b}`, num(both ? q : -q), [
          step("Decide the sign", both ? `-${q * b} ÷ (-${b}) = [[+]] (${q * b} ÷ ${b})` : `-${q * b} ÷ ${b} = [[-]] (${q * b} ÷ ${b})`, `Dividing follows **the same sign rule as multiplying**. ${both ? "Both are negative, so the answer is positive." : "The signs are different, so the answer is negative."}`),
          step("Divide the numbers", `${both ? q : -q}`, `$${b} × ${q} = ${q * b}$, so $${q * b} ÷ ${b} = ${q}$.`),
        ]);
      },
    },
  },
  {
    id: "absolute-value",
    course: c,
    unit: "Numbers",
    title: "Absolute value",
    idea: "Absolute value is **distance from zero**, so it is never negative.",
    kinds: {
      sum: (r) => {
        const [a, x, y] = [r.int(2, 12), r.int(1, 6), r.int(8, 15)];
        return calc(`|-${a}| + |${x} - ${y}|`, num(a + y - x), [
          step("Work inside the bars first", `|-${a}| + |[[${x - y}]]|`, "The bars **act like parentheses**: finish what is inside before anything else."),
          step("Take each distance from zero", `[[${a}]] + [[${y - x}]]`, `$-${a}$ is $${a}$ **away from zero**, and $${x - y}$ is $${y - x}$ away.`),
          step("Add", `${a + y - x}`, "Distances are **plain positive numbers** now."),
        ]);
      },
      times: (r) => {
        const [k, x, y] = [r.int(2, 6), r.int(1, 7), r.int(8, 14)];
        return calc(`-${k}|${x} - ${y}|`, num(-k * (y - x)), [
          step("Work inside the bars first", `-${k}|[[${x - y}]]|`, "The bars **act like parentheses**: finish what is inside before anything else."),
          step("Take the distance from zero", `-${k} × [[${y - x}]]`, `$${x - y}$ is $${y - x}$ away from zero. The $-${k}$ is **outside the bars**, so it keeps its sign.`),
          step("Multiply", `${-k * (y - x)}`, "**A negative times a positive is negative.** Only what was inside the bars had to be positive."),
        ]);
      },
    },
  },
  {
    id: "exponents",
    course: c,
    unit: "Numbers",
    title: "Exponents",
    idea: "The exponent counts how many times the base is **multiplied by itself**.",
    kinds: {
      positive: (r) => {
        const [b, e] = r.pick([[2, 4], [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 3], [10, 4], [7, 2], [2, 7]] as const);
        return calc(`${b}^${e}`, num(b ** e), [
          step(`Write out ${e} copies of $${b}$`, `${b}^${e} = ${Array(e).fill(b).join(" × ")}`, `The small ${e} **counts copies of the base**. It does not mean $${b} × ${e}$.`),
          step("Multiply", `${b ** e}`, `Go two at a time: $${b} × ${b} = ${b * b}$, then keep multiplying by $${b}$.`),
        ]);
      },
      "negative-base": (r) => {
        const [b, e] = r.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [3, 4], [4, 2], [5, 2], [5, 3]] as const);
        const inside = r.chance(0.5);
        const v = inside ? (-b) ** e : -(b ** e);
        return calc(inside ? `(-${b})^${e}` : `-${b}^${e}`, num(v), [
          step(
            "See what the exponent is attached to",
            inside ? `(-${b})^${e} = ${Array(e).fill(`(-${b})`).join(" × ")}` : `-${b}^${e} = [[-]] (${Array(e).fill(b).join(" × ")})`,
            inside ? "The minus sign is **inside the parentheses**, so it gets multiplied every time too." : `There are no parentheses, so **the exponent only touches the** $${b}$. The minus sign waits outside.`
          ),
          step("Multiply", `${v}`, inside ? `${e} negative signs: ${e % 2 ? "an odd number, so the answer is negative" : "an even number, so they pair up into a positive"}.` : `$${b}^${e} = ${b ** e}$, and then the minus sign goes in front.`),
        ]);
      },
    },
  },
  {
    id: "square-roots",
    course: c,
    unit: "Numbers",
    title: "Perfect square roots",
    idea: "A square root asks: **which number times itself makes this?**",
    kinds: {
      single: (r) => {
        const n = r.int(4, 15);
        return calc(`sqrt(${n * n})`, num(n), [
          step("Ask what times itself makes it", `${n} × ${n} = ${n * n}`, "Taking a square root **undoes squaring**."),
          step("That number is the root", `sqrt(${n * n}) = ${n}`, "The root symbol always means **the positive one**."),
        ]);
      },
      combined: (r) => {
        const [a, b, k] = [r.int(3, 12), r.int(2, 9), r.int(2, 5)];
        return calc(`${k}sqrt(${a * a}) - sqrt(${b * b})`, num(k * a - b), [
          step("Take each root", `${k} × [[${a}]] - [[${b}]]`, `$${a} × ${a} = ${a * a}$ and $${b} × ${b} = ${b * b}$.`),
          step("Multiply", `[[${k * a}]] - ${b}`, "A number written right in front of a root **multiplies it**."),
          step("Subtract", `${k * a - b}`, "Only one operation is left."),
        ]);
      },
    },
  },
  {
    id: "gcf-lcm",
    course: c,
    unit: "Numbers",
    title: "GCF and LCM",
    idea: "The GCF is built from the primes two numbers **share**. The LCM needs **every prime either one uses**.",
    kinds: {
      gcf: (r) => {
        const [a, b, g] = until(() => {
          const k = r.pick([4, 6, 8, 9, 12, 14, 15]);
          return [k * r.int(2, 7), k * r.int(2, 7), 0].map((x, i, l) => (i === 2 ? gcd(l[0], l[1]) : x));
        }, ([x, y, k]) => x !== y && k !== x && k !== y && k > 3);
        return {
          ask: "Find the greatest common factor.",
          math: [`${a} "and" ${b}`],
          answer: { kind: "set", text: `${g}` },
          check: "none",
          steps: [
            step("Break each number into primes", [`${a} = ${primes(a)}`, `${b} = ${primes(b)}`], "Primes are the smallest building blocks, so **anything the two numbers share** shows up here."),
            step("Take the primes they share", `${primes(g)} = ${g}`, "For each prime in both lists, **use the smaller power**. A bigger power would not fit into one of the numbers."),
          ],
        };
      },
      lcm: (r) => {
        const [a, b] = until(() => [r.int(4, 18), r.int(4, 18)], ([x, y]) => x !== y && gcd(x, y) > 1 && x % y !== 0 && y % x !== 0);
        const m = lcm(a, b);
        return {
          ask: "Find the least common multiple.",
          math: [`${a} "and" ${b}`],
          answer: { kind: "set", text: `${m}` },
          check: "none",
          steps: [
            step("Break each number into primes", [`${a} = ${primes(a)}`, `${b} = ${primes(b)}`], "A multiple of both numbers has to contain **all of the primes of each one**."),
            step("Take the bigger power of every prime", `${primes(m)} = ${m}`, `That is just enough to be divisible by both: $${m} ÷ ${a} = ${m / a}$ and $${m} ÷ ${b} = ${m / b}$.`),
          ],
        };
      },
    },
  },
  {
    id: "simplifying-fractions",
    course: c,
    unit: "Fractions",
    title: "Reducing fractions",
    idea: "Dividing the top and the bottom by **the same number** does not change what a fraction is worth.",
    kinds: {
      reduce: (r) => {
        const [n, d] = until(() => [r.int(1, 9), r.int(2, 12)], ([x, y]) => x < y && gcd(x, y) === 1);
        const k = r.pick([3, 4, 5, 6, 7, 8, 9, 12]);
        return calc(`${n * k}/${d * k}`, frac(n, d), [
          step(`Find the biggest number that goes into both`, `"GCF of" ${n * k} "and" ${d * k} "is" ${k}`, "Using the **greatest common factor** finishes the job in one go. A smaller one works too, it just takes more rounds."),
          step(`Divide the top and bottom by $${k}$`, [`{${n * k} [[÷ ${k}]]}/{${d * k} [[÷ ${k}]]}`, `${n}/${d}`], `You are dividing by $${k}/${k}$, which is $1$, so **the value stays the same**.`),
        ], { ask: "Write the fraction in **lowest terms**." });
      },
    },
  },
  {
    id: "adding-fractions",
    course: c,
    unit: "Fractions",
    title: "Adding and subtracting fractions",
    idea: "Pieces have to be **the same size** before you can count them together.",
    kinds: {
      unlike: (r) => {
        const [a, b, k, d, s] = until(() => [r.int(1, 7), r.pick([2, 3, 4, 5, 6, 8, 9, 10]), r.int(1, 7), r.pick([2, 3, 4, 5, 6, 8, 9, 12]), r.pick([1, -1])],
          ([x, p, y, q, t]) => p !== q && x < p && y < q && gcd(x, p) === 1 && gcd(y, q) === 1 && lcm(p, q) <= 40 && x / p + (t * y) / q > 0);
        const m = lcm(b, d);
        const [p, q] = [a * (m / b), k * (m / d)];
        const top = p + s * q;
        const sign = s > 0 ? "+" : "-";
        const g = gcd(top, m);
        return calc(`${a}/${b} ${sign} ${k}/${d}`, frac(top, m), [
          step("Find a common denominator", `"LCM of" ${b} "and" ${d} "is" ${m}`, `Pieces of size $1/${b}$ and $1/${d}$ are **different sizes**. Both can be cut into pieces of size $1/${m}$.`),
          step("Rewrite both fractions", `[[${p}/${m}]] ${sign} [[${q}/${m}]]`, `${b === m ? "" : `Multiply the top and bottom of the first by $${m / b}$. `}${d === m ? "" : `Multiply the top and bottom of the second by $${m / d}$. `}That changes how they look, not what they are worth.`),
          step(s > 0 ? "Add the tops" : "Subtract the tops", `{${p} ${sign} ${q}}/${m} = ${top}/${m}`, "The bottom names the size of the pieces, so it stays. **Only the count changes.**"),
          ...(g > 1 ? [step(`Reduce by $${g}$`, `${frac(top, m)}`, `$${g}$ divides both $${top}$ and $${m}$.`)] : []),
        ]);
      },
    },
  },
  {
    id: "multiplying-fractions",
    course: c,
    unit: "Fractions",
    title: "Multiplying fractions",
    idea: "**Multiply straight across**: tops together, bottoms together.",
    kinds: {
      multiply: (r) => {
        const [a, b, k, d] = until(() => [r.int(1, 9), r.int(2, 10), r.int(1, 9), r.int(2, 10)], ([x, p, y, q]) => gcd(x, p) === 1 && gcd(y, q) === 1 && x < p + 3 && y !== q && gcd(x * y, p * q) > 1);
        const g = gcd(a * k, b * d);
        return calc(`${a}/${b} × ${k}/${d}`, frac(a * k, b * d), [
          step("Multiply the tops and the bottoms", `{${a} × ${k}}/{${b} × ${d}} = ${a * k}/${b * d}`, `Taking $${k}/${d}$ of $${a}/${b}$ cuts it into smaller pieces, so the bottoms multiply. **No common denominator is needed.**`),
          step(`Reduce by $${g}$`, `${frac(a * k, b * d)}`, `$${g}$ divides both $${a * k}$ and $${b * d}$. You can also cancel it before you multiply.`),
        ]);
      },
    },
  },
  {
    id: "dividing-fractions",
    course: c,
    unit: "Fractions",
    title: "Dividing fractions",
    idea: "Dividing by a fraction is **multiplying by its flip**.",
    kinds: {
      divide: (r) => {
        const [a, b, k, d] = until(() => [r.int(1, 9), r.int(2, 10), r.int(1, 9), r.int(2, 10)], ([x, p, y, q]) => gcd(x, p) === 1 && gcd(y, q) === 1 && y > 1 && !(x === y && p === q));
        const g = gcd(a * d, b * k);
        return calc(`{${a}/${b}} ÷ {${k}/${d}}`, frac(a * d, b * k), [
          step("Flip the second fraction and multiply", `${a}/${b} [[×]] [[${d}/${k}]]`, `Asking how many $${k}/${d}$ fit is the same as multiplying by $${d}/${k}$. **Only the one you divide by gets flipped.**`),
          step("Multiply across", `{${a} × ${d}}/{${b} × ${k}} = ${a * d}/${b * k}`, "Tops together, bottoms together."),
          ...(g > 1 ? [step(`Reduce by $${g}$`, `${frac(a * d, b * k)}`, `$${g}$ divides both $${a * d}$ and $${b * k}$.`)] : []),
        ]);
      },
    },
  },
  {
    id: "decimals",
    course: c,
    unit: "Decimals and percents",
    title: "Decimal arithmetic",
    idea: "**Line up the place values** to add or subtract. To multiply, ignore the points and put them back at the end.",
    kinds: {
      add: (r) => {
        const a = r.int(105, 990) / 10;
        const b = r.int(105, 990) / 100;
        return calc(`${num(a)} + ${num(b)}`, num(a + b), [
          step("Line up the decimal points", `${a.toFixed(2)} + ${b.toFixed(2)}`, `Filling in a zero turns $${num(a)}$ into $${a.toFixed(2)}$, so **hundredths sit over hundredths**.`),
          step("Add, and bring the point straight down", num(a + b), "Each column adds like whole numbers, carrying when it passes $9$."),
        ]);
      },
      multiply: (r) => {
        const [a, b] = until(() => [r.int(12, 99), r.int(2, 9)], ([x]) => x % 10 !== 0);
        return calc(`${num(a / 10)} × ${num(b / 10)}`, num((a * b) / 100), [
          step("Multiply as if there were no points", `${a} × ${b} = ${a * b}`, "The digits come out the same either way. **The point only decides their size.**"),
          step("Count decimal places and put the point back", `${num(a / 10)} × ${num(b / 10)} = ${num((a * b) / 100)}`, "One place in each number makes **two places in the answer**, because tenths times tenths are hundredths."),
        ]);
      },
    },
  },
  {
    id: "converting",
    course: c,
    unit: "Decimals and percents",
    title: "Fractions, decimals and percents",
    idea: "A fraction bar means **divide**, and percent means **out of 100**.",
    kinds: {
      "fraction-decimal": (r) => {
        const [n, d] = r.pick([[3, 4], [1, 8], [3, 8], [5, 8], [7, 8], [2, 5], [4, 5], [3, 20], [7, 20], [9, 20], [11, 25], [6, 25], [3, 5], [13, 50]] as const);
        return calc(`${n}/${d}`, num(n / d), [
          step("Read the bar as divide", `${n}/${d} = ${n} ÷ ${d}`, "A fraction is **a division** that has not been done yet."),
          step("Divide", num(n / d), `Add zeros after the point: how many times does $${d}$ go into $${n}.000$?`),
        ], { ask: "Write the fraction as a decimal.", answer: { kind: "set", text: num(n / d), form: "decimal" } });
      },
      "decimal-fraction": (r) => {
        const k = until(() => r.int(4, 96), (n) => n % 10 !== 0 && gcd(n, 100) > 1);
        const g = gcd(k, 100);
        return calc(num(k / 100), frac(k, 100), [
          step("Read it as hundredths", `${num(k / 100)} = ${k}/100`, "The last digit sits in the **hundredths place**, so it is that many out of $100$."),
          step(`Reduce by $${g}$`, frac(k, 100), `$${g}$ divides both $${k}$ and $100$.`),
        ], { ask: "Write the decimal as a fraction in **lowest terms**.", answer: { kind: "set", text: frac(k, 100), form: "fraction" } });
      },
    },
  },
  {
    id: "percents",
    course: c,
    unit: "Decimals and percents",
    title: "Percent of a number",
    idea: "Turn the percent into **something out of 100**, then multiply.",
    kinds: {
      of: (r) => {
        const [p, n] = until(() => [r.pick([5, 15, 20, 25, 30, 35, 40, 45, 60, 65, 70, 75, 80, 90, 120]), r.int(2, 24) * 10], ([x, y]) => (x * y) % 100 === 0);
        return {
          ask: "Find the number.",
          math: [`${p}% "of" ${n}`],
          answer: { kind: "set", text: num((p * n) / 100) },
          check: "none",
          steps: [
            step("Turn the percent into a decimal", `${p}% = ${p}/100 = [[${num(p / 100)}]]`, "Percent means **out of $100$**."),
            step("Multiply", `${num(p / 100)} × ${n} = ${num((p * n) / 100)}`, `"Of" **means multiply**. ${p > 100 ? "The percent is more than $100$, so the answer is bigger than what you started with." : "The percent is less than $100$, so the answer is smaller than what you started with."}`),
          ],
        };
      },
      "what-percent": (r) => {
        const [p, n] = until(() => [r.pick([5, 10, 15, 20, 25, 30, 40, 45, 55, 60, 70, 75, 80, 85]), r.pick([20, 25, 40, 50, 60, 80, 120, 150, 200])], ([x, y]) => (x * y) % 100 === 0);
        const a = (p * n) / 100;
        return {
          ask: "Find the percent.",
          math: [`${a} "is what percent of" ${n} "?"`],
          answer: { kind: "set", text: `${p}` },
          check: "none",
          typing: "Type just the number, without the percent sign.",
          steps: [
            step("Write the part over the whole", `${a}/${n}`, `$${n}$ comes after the word "of", so it is **the whole** and goes on the bottom.`),
            step("Divide", `${a} ÷ ${n} = ${num(p / 100)}`, "This is the same comparison written as a decimal."),
            step("Multiply by 100", `${num(p / 100)} × 100 = ${p}`, "Percent means **out of $100$**, so scale it up to a hundred."),
          ],
        };
      },
    },
  },
  {
    id: "proportions",
    course: c,
    unit: "Equations",
    title: "Solving proportions",
    idea: "When two fractions are equal, their **cross products are equal**.",
    kinds: {
      cross: (r) => {
        const [a, b, k] = until(() => [r.int(2, 9), r.int(3, 12), r.int(2, 7)], ([x, y]) => x !== y && gcd(x, y) === 1);
        const flip = r.chance(0.5);
        const x = a * k;
        const math = flip ? `${a}/${b} = x/${b * k}` : `x/${b * k} = ${a}/${b}`;
        return solveFor(math, `x = ${x}`, [
          step("Cross multiply", `${b}x = ${a} × ${b * k}`, `Multiplying both sides by $${b}$ and by $${b * k}$ **clears both denominators at once**.`),
          step("Multiply", `${b}x = [[${a * b * k}]]`, "Now it is a one-step equation."),
          divideBy(b, a * b * k),
        ]);
      },
    },
  },
  {
    id: "evaluating",
    course: c,
    unit: "Expressions",
    title: "Evaluating expressions",
    idea: "Swap each letter for its number, **in parentheses**, then follow the order of operations.",
    kinds: {
      two: (r) => {
        const [a, b, x, y] = [r.int(2, 7), r.int(2, 7), r.nz(-6, 8), r.nz(-6, 8)];
        const v = a * x - b * y;
        return {
          ask: `Evaluate when $x = ${x}$ and $y = ${y}$.`,
          math: [`${a}x - ${b}y`],
          answer: { kind: "set", text: num(v) },
          check: "none",
          steps: [
            step("Put the numbers in, with parentheses", `${a}([[${x}]]) - ${b}([[${y}]])`, "A number right next to a letter **means multiply**. Parentheses keep that clear and protect any minus signs."),
            step("Multiply", `${a * x} - ${par(b * y)}`, "**Multiplying comes before subtracting.**"),
            step("Subtract", `${a * x} ${plus(-b * y)} = ${v}`, y < 0 ? "Subtracting a negative **turns into adding**." : "Only one operation is left."),
          ],
        };
      },
      square: (r) => {
        const [a, x, b] = [r.int(2, 4), r.nz(-5, 5), r.int(1, 12)];
        const v = a * x * x - b;
        return {
          ask: `Evaluate when $x = ${x}$.`,
          math: [`${a}x^2 - ${b}`],
          answer: { kind: "set", text: num(v) },
          check: "none",
          steps: [
            step("Put the number in, with parentheses", `${a}([[${x}]])^2 - ${b}`, "The exponent sits on $x$ only, so **only this number gets squared**."),
            step("Square first", `${a} × [[${x * x}]] - ${b}`, `**Powers come before multiplying.** ${x < 0 ? "A negative times a negative is positive." : `Do not multiply by $${a}$ yet.`}`),
            step("Multiply, then subtract", `${a * x * x} - ${b} = ${v}`, "Then the rest in order."),
          ],
        };
      },
    },
  },
  {
    id: "like-terms",
    course: c,
    unit: "Expressions",
    title: "Combining like terms",
    idea: "Terms with **the same letter** can be counted together. Plain numbers go with plain numbers.",
    kinds: {
      one: (r) => {
        const [a, b, k, d] = until(() => [r.int(2, 9), r.nz(-9, 9), r.nz(-8, 8), r.nz(-9, 9)], ([x, , z, w]) => x + z !== 0 && w !== 0);
        const [p, q] = [a + k, b + d];
        return calc(`${lin(a, b)} ${k < 0 ? "-" : "+"} ${coef(Math.abs(k), "x")} ${plus(d)}`, lin(p, q), [
          step("Group the matching terms", `(${coef(a, "x")} ${k < 0 ? "-" : "+"} ${coef(Math.abs(k), "x")}) + (${b} ${plus(d)})`, "Each term **takes the sign in front of it** along when it moves."),
          step("Add the $x$ terms", `[[${p === 0 ? 0 : coef(p, "x")}]] + (${b} ${plus(d)})`, `$x$ stands for one thing, so ${a} of them ${k < 0 ? "take away" : "and"} ${Math.abs(k)} more makes ${p}.`),
          step("Add the plain numbers", lin(p, q), "These have no letter, so **they stay separate** from the $x$ terms."),
        ], { answer: { kind: "expr", text: lin(p, q), form: "expanded" } });
      },
      two: (r) => {
        const [a, b, k, d] = until(() => [r.int(2, 9), r.int(2, 9), r.nz(-8, 8), r.nz(-8, 8)], ([x, y, z, w]) => x + z !== 0 && y + w !== 0);
        const t = (n: number, v: string) => `${n < 0 ? "-" : "+"} ${coef(Math.abs(n), v)}`;
        const ans = `${coef(a + k, "x")} ${t(b + d, "y")}`;
        return calc(`${a}x + ${b}y ${t(k, "x")} ${t(d, "y")}`, ans, [
          step("Group the matching letters", `(${a}x ${t(k, "x")}) + (${b}y ${t(d, "y")})`, "$x$ and $y$ stand for different things, so they **cannot be counted together**."),
          step("Add each group", ans, `$${a} ${plus(k)} = ${a + k}$ for $x$, and $${b} ${plus(d)} = ${b + d}$ for $y$.`),
        ], { answer: { kind: "expr", text: ans, form: "expanded" }, keys: ["x", "y"] });
      },
    },
  },
  {
    id: "distributive-property",
    course: c,
    unit: "Expressions",
    title: "Distributive property",
    idea: "The number outside multiplies **every term inside**.",
    kinds: {
      positive: (r) => {
        const [k, a, b] = [r.int(2, 9), r.int(1, 7), r.nz(-9, 9)];
        return calc(`${k}(${lin(a, b)})`, lin(k * a, k * b), [
          step(`Multiply each term by $${k}$`, `[[${k}]] × ${coef(a, "x")} + [[${k}]] × ${par(b)}`, `$${k}$ groups of $(${lin(a, b)})$ means $${k}$ of **everything inside**, not just the first term.`),
          step("Finish the multiplying", lin(k * a, k * b), "There are **no like terms left**, so this is done."),
        ], { answer: { kind: "expr", text: lin(k * a, k * b), form: "expanded" } });
      },
      negative: (r) => {
        const [k, a, b] = [r.int(2, 8), r.int(1, 6), r.nz(-9, 9)];
        return calc(`-${k}(${lin(a, b)})`, lin(-k * a, -k * b), [
          step(`Multiply each term by $-${k}$`, `[[(-${k})]] × ${coef(a, "x")} + [[(-${k})]] × ${par(b)}`, "The minus sign belongs to the number outside, so **it goes to both terms**."),
          step("Finish the multiplying", lin(-k * a, -k * b), b < 0 ? "**A negative times a negative is positive**, so the second term turns positive." : "A negative times a positive is negative, so **both terms are negative**."),
        ], { answer: { kind: "expr", text: lin(-k * a, -k * b), form: "expanded" } });
      },
    },
  },
  {
    id: "one-step-equations",
    course: c,
    unit: "Equations",
    title: "One-step equations",
    idea: "Do the **opposite operation** to **both sides**.",
    kinds: {
      add: (r) => {
        const [b, x] = [r.nz(-15, 15), r.nz(-12, 15)];
        return solveFor(lin(1, b) + ` = ${x + b}`, `x = ${x}`, [moveConstant("x " + plus(b), b, x + b, "x")]);
      },
      multiply: (r) => {
        const [a, x] = until(() => [r.nz(-9, 12), r.nz(-9, 12)], ([p]) => Math.abs(p) > 1);
        return solveFor(`${a}x = ${a * x}`, `x = ${x}`, [divideBy(a, a * x)]);
      },
      divide: (r) => {
        const [a, q] = [r.int(2, 9), r.nz(-9, 9)];
        return solveFor(`x/${a} = ${q}`, `x = ${a * q}`, [
          step(`Multiply both sides by $${a}$`, [`[[${a} ×]] x/${a} = ${q} [[× ${a}]]`, `x = ${a * q}`], `$x/${a}$ means $x$ divided by $${a}$. Multiplying by $${a}$ **undoes the dividing**.`),
        ]);
      },
    },
  },
  {
    id: "two-step-basics",
    course: c,
    unit: "Equations",
    title: "Two-step equations",
    idea: "Undo the **adding or subtracting first**, then the multiplying or dividing.",
    kinds: {
      plain: (r) => {
        const [a, b, x] = [r.int(2, 9), r.nz(-12, 12), r.int(1, 12)];
        return solveFor(`${lin(a, b)} = ${a * x + b}`, `x = ${x}`, [moveConstant(lin(a, b), b, a * x + b, `${a}x`), divideBy(a, a * x)]);
      },
    },
  },
  {
    id: "one-step-inequalities",
    course: c,
    unit: "Equations",
    title: "One-step inequalities",
    idea: "Solve it like an equation. The answer is **a whole range of numbers**.",
    kinds: {
      add: (r) => {
        const [b, x, s] = [r.nz(-12, 12), r.nz(-9, 12), r.pick(["<", ">", "<=", ">="])];
        return solveFor(`${lin(1, b)} ${s} ${x + b}`, `x ${s} ${x}`, [moveConstant("x " + plus(b), b, x + b, "x", s)], { typing: "Type an inequality, like $x > 3$.", keys: ["x", "<", ">", "≤", "≥"] });
      },
      multiply: (r) => {
        const [a, x, s] = [r.int(2, 9), r.nz(-9, 9), r.pick(["<", ">", "<=", ">="])];
        return solveFor(`${a}x ${s} ${a * x}`, `x ${s} ${x}`, [divideBy(a, a * x, "x", s)], { typing: "Type an inequality, like $x > 3$.", keys: ["x", "<", ">", "≤", "≥"] });
      },
    },
  },
];
