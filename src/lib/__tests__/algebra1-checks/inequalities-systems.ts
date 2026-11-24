import {
  evaluate,
  close,
  num,
  val,
  quadCoeffs,
  samePoly,
  lineOf,
  sameLine,
  solveLinear,
  setOf,
  sameSet,
  onlyRight,
  expectAnswer,
  point,
  UNITS_ABBR,
  wordEquation,
  wordOrLinear,
  linearOrError,
  systemCheck,
  expandCheck,
  factorCheck,
  rootCheck,
} from "./harness.ts";
import type { Check } from "./harness.ts";

/** Algebra 1, unit inequalities-systems: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "graphing-inequalities": (p) => {
    let m;
    const test = (op: string, a: number, b: number) => (op === "<" ? a < b : op === ">" ? a > b : op === "≤" ? a <= b : a >= b);
    if ((m = p.prompt.match(/^Graph y (<|>|≤|≥) (.*)\. The boundary is the line y = \2\. How is it drawn, and which side is shaded\?$/))) {
      const want = `${m[1] === "<" || m[1] === ">" ? "Dashed" : "Solid"} line, shade ${m[1] === ">" || m[1] === "≥" ? "above" : "below"}`;
      return onlyRight(p, (c) => c === want);
    }
    if ((m = p.prompt.match(/^Which point is a solution of y (<|>|≤|≥) (.*)\? A solution is a point whose x and y make the inequality true\.$/))) {
      const [op, e] = [m[1], m[2]];
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && test(op, q.y, evaluate(e, { x: q.x }));
      });
    }
    if ((m = p.prompt.match(/^Which inequality is (.*) (<|>|≤|≥) (-?\d+) solved for y\?$/))) {
      const [left, op, C] = [m[1], m[2], +m[3]];
      return onlyRight(p, (c) => {
        const f = c.match(/^y (<|>|≤|≥) (.*)$/);
        if (!f) return false;
        for (let x = -6; x <= 6; x += 1.5)
          for (let y = -9; y <= 9; y += 0.75) if (test(op, evaluate(left, { x, y }), C) !== test(f[1], y, evaluate(f[2], { x }))) return false;
        return true;
      });
    }
    if ((m = p.prompt.match(/^\w+ can spend at most \$(\d+) on snacks\. Chips cost \$(\d+) a bag and drinks cost \$(\d+) each\. Which inequality shows/))) {
      const [budget, chip, drink] = m.slice(1, 4).map(Number);
      return onlyRight(p, (c) => {
        const f = c.match(/^(\d+)x \+ (\d+)y (≤|<|≥|>) (\d+)$/);
        return !!f && +f[1] === chip && +f[2] === drink && f[3] === "≤" && +f[4] === budget;
      });
    }
    if ((m = p.prompt.match(/^\w+ can spend at most \$(\d+) on snacks\. Chips cost \$(\d+) a bag and drinks cost \$(\d+) each\. \w+ buys (\d+) bags of chips\. What is the greatest number of drinks/))) {
      const [budget, chip, drink, bags] = m.slice(1, 5).map(Number);
      return expectAnswer(p, Math.floor((budget - chip * bags) / drink));
    }
    if ((m = p.prompt.match(/^\w+ can spend at most \$(\d+) on snacks\. Chips cost \$(\d+) a bag and drinks cost \$(\d+) each\. Which purchase stays within the budget\?$/))) {
      const [budget, chip, drink] = m.slice(1, 4).map(Number);
      return onlyRight(p, (c) => {
        const f = c.match(/^(\d+) bags of chips and (\d+) drinks$/);
        return !!f && chip * +f[1] + drink * +f[2] <= budget;
      });
    }
    if ((m = p.prompt.match(/^y (<|>|≤|≥) .*: solid or dashed boundary line\?$/))) return onlyRight(p, (c) => c === (m[1] === "<" || m[1] === ">" ? "Dashed" : "Solid"));
    if ((m = p.prompt.match(/^To graph y (<|>|≤|≥) .*, which side of the line do you shade\?$/))) return onlyRight(p, (c) => c === (m[1] === ">" || m[1] === "≥" ? "Above the line" : "Below the line"));
    return "unread";
  },
  "compound-inequalities": (p) => {
    let m;
    const pick = (holds: (x: number) => boolean) =>
      onlyRight(p, (c) => {
        const f = setOf(c);
        return !!f && sameSet(f, holds);
      });
    if ((m = p.prompt.match(/^Solve: (-?\d+) (<|≤) (.*) (<|≤) (-?\d+)$/))) {
      const [lo, o1, e, o2, hi] = [+m[1], m[2], m[3], m[4], +m[5]];
      return pick((x) => {
        const v = evaluate(e, { x });
        return (o1 === "<" ? lo < v : lo <= v) && (o2 === "<" ? v < hi : v <= hi);
      });
    }
    if ((m = p.prompt.match(/^To earn a B, the average of three test scores must be at least (\d+) and less than (\d+)\. You scored (\d+) and (\d+) on the first two tests\. Which scores x on the third test earn a B\?$/))) {
      const [lo, hi, s1, s2] = m.slice(1, 5).map(Number);
      const holds = (x: number) => lo <= (s1 + s2 + x) / 3 && (s1 + s2 + x) / 3 < hi;
      // Scores run past the usual -40..40 sweep, so sweep 0..300.
      return onlyRight(p, (c) => {
        const f = setOf(c);
        if (!f) return false;
        for (let x = 0; x <= 300; x += 0.25) if (f(x) !== holds(x)) return false;
        return true;
      });
    }
    if ((m = p.prompt.match(/^Solve: (.*) < (-?\d+) OR (.*) > (-?\d+)$/))) {
      const [e1, a, e2, b] = [m[1], +m[2], m[3], +m[4]];
      return pick((x) => evaluate(e1, { x }) < a || evaluate(e2, { x }) > b);
    }
    if ((m = p.prompt.match(/(\d+) ≤ (\d+) \+ (\d+)x ≤ (\d+)\.? Which (?:miles )?(?:weeks )?x work\?$/))) {
      const [lo, c, r, hi] = m.slice(1, 5).map(Number);
      return onlyRight(p, (ch) => {
        const f = setOf(ch);
        if (!f) return false;
        for (let x = 0; x <= 120; x += 0.25) if (f(x) !== (lo <= c + r * x && c + r * x <= hi)) return false;
        return true;
      });
    }
    return "unread";
  },
  "systems-inequalities": (p) => {
    let n;
    if ((n = p.prompt.match(/^Which point satisfies x \+ y < (\d+) AND y ≥ (.*)\? A point has to make both inequalities true\.$/))) {
      const [s, e] = [+n[1], n[2]];
      return onlyRight(p, (c) => {
        const q = point(c);
        return !!q && q.x + q.y < s && q.y >= evaluate(e, { x: q.x });
      });
    }
    if ((n = p.prompt.match(/^A club sells cookies for \$(\d+) and brownies for \$(\d+)\. It wants to raise at least \$(\d+) and can bake at most (\d+) treats\. Which plan works\?$/))) {
      const [cookie, brownie, goal, most] = n.slice(1, 5).map(Number);
      return onlyRight(p, (c) => {
        const f = c.match(/^(\d+) cookies and (\d+) brownies$/);
        return !!f && +f[1] + +f[2] <= most && cookie * +f[1] + brownie * +f[2] >= goal;
      });
    }
    if ((n = p.prompt.match(/^\w+ has at most \$(\d+) for fruit: apples cost \$(\d+), oranges \$(\d+)\. \w+ wants at least (\d+) pieces\. With x apples and y oranges: (\d*)x \+ (\d*)y ≤ \1 and x \+ y ≥ \4\. Which purchase works\?$/))) {
      const [budget, apple, orange, need] = n.slice(1, 5).map(Number);
      return onlyRight(p, (c) => {
        const f = c.match(/^(\d+) apples and (\d+) oranges$/);
        return !!f && apple * +f[1] + orange * +f[2] <= budget && +f[1] + +f[2] >= need;
      });
    }
    const m = p.prompt.match(/^Which point satisfies y ≤ (.*) AND y > (-?\d+)\? A point has to make both inequalities true\.$/);
    if (!m) return "unread";
    return onlyRight(p, (c) => {
      const q = point(c);
      return !!q && q.y <= evaluate(m[1], { x: q.x }) && q.y > +m[2];
    });
  },
};
