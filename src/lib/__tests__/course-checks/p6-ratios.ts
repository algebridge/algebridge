import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Introducing Ratios. Each reads the numbers and
   names from the prompt text and works the answer out by proportion
   (cross products and unit amounts), not by the generators' scale factors. */

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** "3 : 5" as two numbers. */
function ratioOf(text: string): [number, number] | null {
  const m = text.match(/^(\d+) : (\d+)$/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight } = h;
  return {
    "p6-ratio-language": (p) => {
      const t: string = p.prompt;
      let m: RegExpMatchArray | null;
      // What is the ratio of X to Y? (a group, or all the members of both)
      if ((m = t.match(/^An? .+? has (\d+) (.+?) and (\d+) (.+?)\. What is the ratio of (.+?) to (.+?)\?$/))) {
        const a = Number(m[1]);
        const b = Number(m[3]);
        const amount = (name: string): number | null => (name === m![2] ? a : name === m![4] ? b : name.startsWith("all the ") ? a + b : null);
        const x = amount(m[5]);
        const y = amount(m[6]);
        if (x === null || y === null) return "the question names something that is not in the sentence";
        return onlyRight(p, (c) => {
          const r = ratioOf(c);
          return !!r && r[0] === x && r[1] === y;
        });
      }
      // Which "for every" sentence matches a : b?
      if ((m = t.match(/^(?:At|In|On) .+?, the ratio of (.+?) to (.+?) is (\d+) : (\d+)\. Which sentence matches the ratio\?$/))) {
        const [first, second, a, b] = [m[1], m[2], Number(m[3]), Number(m[4])];
        return onlyRight(p, (c) => {
          const s = c.match(/^For every (\d+) (.+?) there are (\d+) (.+?)\.$/);
          return !!s && Number(s[1]) === a && s[2] === first && Number(s[3]) === b && s[4] === second;
        });
      }
      // Which "out of every" sentence is true?
      if ((m = t.match(/^An? .+? has (\d+) (.+?) and (\d+) (.+?)\. Which sentence is true\?$/))) {
        const sides = [
          { n: Number(m[1]), group: m[2] },
          { n: Number(m[3]), group: m[4] },
        ];
        const all = sides[0].n + sides[1].n;
        return onlyRight(p, (c) => {
          const s = c.match(/^(\d+) out of every (\d+) (.+?) are (.+)\.$/);
          if (!s) return false;
          return sides.some((side) => Number(s[1]) === side.n && Number(s[2]) === all && (s[4] === side.group || `${s[4]} ${s[3]}` === side.group));
        });
      }
      // How many in one group?
      if ((m = t.match(/^(?:At|In|On) .+?, there are (\d+) (.+?) for every (\d+) (.+?)\. One group is (\d+) (.+?) and (\d+) (.+?)\. How many (.+?) are in one group\?$/))) {
        if (m[1] !== m[5] || m[3] !== m[7] || m[2] !== m[6] || m[4] !== m[8]) return "the group does not match the ratio sentence";
        return expectAnswer(p, Number(m[1]) + Number(m[3]));
      }
      return "unread";
    },

    "p6-equivalent-ratios": (p) => {
      const t: string = p.prompt;
      let m: RegExpMatchArray | null;
      // A recipe scaled: how much of the other ingredient goes with this amount?
      if ((m = t.match(/^(.+?) (\d+) (.+?) for every (\d+) (.+?)\. How many (.+?) go with (\d+) (.+?)\?$/))) {
        const items: Record<string, number> = { [m[3]]: Number(m[2]), [m[5]]: Number(m[4]) };
        const want = m[6];
        const given = m[8];
        if (!(want in items) || !(given in items) || want === given) return "the question names an ingredient that is not in the recipe";
        // For each unit of the given ingredient, this much of the wanted one.
        return expectAnswer(p, (Number(m[7]) * items[want]) / items[given]);
      }
      // Which mixture is the same as hers or his?
      if ((m = t.match(/^(\w+) mixes (\d+) (.+?) with (\d+) (.+?)\. Which mixture (?:tastes the same|makes the same shade) as \1's\?$/))) {
        const [u, v, nameU, nameV] = [Number(m[2]), Number(m[4]), m[3], m[5]];
        return onlyRight(p, (c) => {
          const s = c.match(/^(\d+) (.+?) and (\d+) (.+)$/);
          return !!s && s[2] === nameU && s[4] === nameV && Number(s[1]) * v === Number(s[3]) * u;
        });
      }
      // Batches: how many in all?
      if ((m = t.match(/^(.+?) (\d+) (.+?) and (\d+) (.+?) in one (\w+)\. How many (\w+) in all are used for (\d+) (\w+)\?$/))) {
        return expectAnswer(p, Number(m[8]) * (Number(m[2]) + Number(m[4])));
      }
      // The same ratio with the smallest whole numbers.
      if ((m = t.match(/^An? .+? has (\d+) (.+?) and (\d+) (.+?)\. Which ratio of \2 to \4 is the same, written with the smallest whole numbers\?$/))) {
        const [u, v] = [Number(m[1]), Number(m[3])];
        return onlyRight(p, (c) => {
          const r = ratioOf(c);
          return !!r && r[0] * v === r[1] * u && gcd(r[0], r[1]) === 1;
        });
      }
      return "unread";
    },

    "p6-ratio-tables": (p) => {
      const t: string = p.prompt;
      let m: RegExpMatchArray | null;
      // A ratio table with one ?
      if (/What number should replace the \? in the table\?$/.test(t)) {
        const tab = tablesIn(t)[0];
        if (!tab || tab.length !== 2 || tab[0].cells.length < 3) return "unread";
        const [r0, r1] = tab;
        const full: [number, number][] = [];
        let hole: [number, number] | null = null;
        r0.cells.forEach((c, i) => {
          if (c === "?") hole = [0, i];
          else if (r1.cells[i] === "?") hole = [1, i];
          else full.push([Number(c), Number(r1.cells[i])]);
        });
        if (!hole || full.length < 2) return "not exactly one ? in the table";
        // Every full column must be the same ratio.
        for (const col of full) if (col[0] * full[0][1] !== col[1] * full[0][0]) return "the columns of the table are not the same ratio";
        const [row, at] = hole as [number, number];
        const known = Number((row === 0 ? r1 : r0).cells[at]);
        const [u, v] = full[0];
        return expectAnswer(p, row === 0 ? (known * u) / v : (known * v) / u);
      }
      // Compare two mixes.
      if ((m = t.match(/^Mix A uses (\d+) (.+?) and (\d+) (.+?)\. Mix B uses (\d+) \2 and (\d+) \4\. .+\. Which statement is true\?$/))) {
        const [a1, b1, a2, b2] = [Number(m[1]), Number(m[3]), Number(m[5]), Number(m[6])];
        // Compare the first ingredient per unit of the second: a1 / b1 against a2 / b2.
        const lhs = a1 * b2;
        const rhs = a2 * b1;
        const want = lhs > rhs ? "A" : lhs < rhs ? "B" : "same";
        return onlyRight(p, (c) => {
          if (c.startsWith("Mix A ")) return want === "A";
          if (c.startsWith("Mix B ")) return want === "B";
          if (c.startsWith("The two mixes ")) return want === "same";
          return false;
        });
      }
      // Share a total in a ratio.
      if ((m = t.match(/^An? .+? has (\d+) (.+?)\. The ratio of (.+?) to (.+?) is (\d+) : (\d+)\. How many (.+?) are there\?$/))) {
        const [total, a, b] = [Number(m[1]), Number(m[5]), Number(m[6])];
        const asked = m[7];
        const parts = asked === m[3] ? a : asked === m[4] ? b : null;
        if (parts === null) return "the question names a group that is not in the ratio";
        return expectAnswer(p, (total * parts) / (a + b));
      }
      // One group is known: the other group, or all of them.
      if ((m = t.match(/^(?:At|In|On) .+?, the ratio of (.+?) to (.+?) is (\d+) : (\d+)\. There are (\d+) (.+?)\. How many (.+?) are there( in all)?\?$/))) {
        const [a, b, count] = [Number(m[3]), Number(m[4]), Number(m[5])];
        const knownParts = m[6] === m[1] ? a : m[6] === m[2] ? b : null;
        if (knownParts === null) return "the known group is not in the ratio";
        if (m[8]) return expectAnswer(p, (count * (a + b)) / knownParts);
        const otherName = m[6] === m[1] ? m[2] : m[1];
        if (m[7] !== otherName) return "the question does not ask for the other group";
        return expectAnswer(p, (count * (m[6] === m[1] ? b : a)) / knownParts);
      }
      return "unread";
    },
  };
}
