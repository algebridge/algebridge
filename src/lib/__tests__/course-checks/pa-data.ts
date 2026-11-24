import type { CheckHelpers, Checks } from "../algebra2-checks.ts";
import { tablesIn } from "../../prompt-table.ts";

/* Independent solvers for Associations in Data. Each reads the data from
   the prompt text and works the answer out its own way. */

type P = { x: number; y: number };

const norm = (t: string) => t.replace(/[−–]/g, "-");

/** Every "(x, y)" written in the text. */
function pointsIn(text: string): P[] {
  return [...norm(text).matchAll(/\((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]) }));
}

function stats(pts: P[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0, syy = 0, sxy = 0;
  for (const p of pts) {
    sxx += (p.x - mx) * (p.x - mx);
    syy += (p.y - my) * (p.y - my);
    sxy += (p.x - mx) * (p.y - my);
  }
  const slope = sxy / sxx;
  return { r: sxy / Math.sqrt(sxx * syy), slope, icept: my - slope * mx, syy };
}

/** Solve a small linear system by Gauss-Jordan with pivoting. */
function solve(M: number[][], v: number[]): number[] {
  const n = v.length;
  const A = M.map((row, i) => [...row, v[i]]);
  for (let c = 0; c < n; c++) {
    let best = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[best][c])) best = r;
    [A[c], A[best]] = [A[best], A[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c] / A[c][c];
      for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
    }
  }
  return A.map((row, i) => row[n] / row[i]);
}

/** Share of the spread that a parabola explains and a line does not (x centered first). */
function curvature(pts: P[]): number {
  const { slope, icept, syy } = stats(pts);
  const lineSS = pts.reduce((s, p) => s + (p.y - slope * p.x - icept) ** 2, 0);
  const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const rows = pts.map((p) => [1, p.x - cx, (p.x - cx) ** 2]);
  const XtX = [0, 1, 2].map((i) => [0, 1, 2].map((j) => rows.reduce((s, r) => s + r[i] * r[j], 0)));
  const Xty = [0, 1, 2].map((i) => rows.reduce((s, r, k) => s + r[i] * pts[k].y, 0));
  const [a, b, c] = solve(XtX, Xty);
  const quadSS = pts.reduce((s, p) => s + (p.y - a - b * (p.x - cx) - c * (p.x - cx) ** 2) ** 2, 0);
  return (lineSS - quadSS) / syy;
}

/**
 * The outlier: the one point whose removal lets the rest hug a line far
 * better than removing any other point does, and which sits far from that
 * line itself. null when no single point clearly stands out.
 */
function outlierIndex(pts: P[]): number | null {
  const scored = pts.map((p, i) => {
    const rest = pts.filter((_, k) => k !== i);
    const { slope, icept } = stats(rest);
    const worstRest = Math.max(...rest.map((q) => Math.abs(q.y - slope * q.x - icept)));
    return { i, worstRest, own: Math.abs(p.y - slope * p.x - icept) };
  });
  const order = [...scored].sort((u, w) => u.worstRest - w.worstRest);
  const [best, next] = order;
  return next.worstRest >= 2 * best.worstRest && best.own >= 3 * best.worstRest ? best.i : null;
}

const pctOf = (n: number, d: number) => (100 * n) / d;

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;
  return {
    "pa-scatter-association": (p) => {
      const t = norm(p.prompt);
      const tabs = tablesIn(t);
      if (tabs.length !== 1 || tabs[0].length !== 2) return "unread";
      const [rx, ry] = tabs[0];
      const pts = rx.cells.map((c, i) => ({ x: Number(c), y: Number(ry.cells[i]) }));
      if (pts.length < 6 || pts.some((q) => !Number.isFinite(q.x) || !Number.isFinite(q.y))) return "unread";
      const q = t.slice(t.lastIndexOf("]] ") + 3);
      const { r } = stats(pts);
      const trend = r >= 0.7 ? "up" : r <= -0.7 ? "down" : Math.abs(r) <= 0.3 ? "none" : null;
      if (/^What kind of association does the data show\?$/.test(q)) {
        if (!trend) return `the trend is unclear (r = ${r.toFixed(2)})`;
        const want = { up: "(positive association)", down: "(negative association)", none: "(no association)" }[trend];
        return onlyRight(p, (c) => c.endsWith(want) && (trend !== "up" || /goes with higher/.test(c)) && (trend !== "down" || /goes with lower/.test(c)));
      }
      if (/^As the .+ goes up, what happens to the .+\?$/.test(q)) {
        if (!trend) return `the trend is unclear (r = ${r.toFixed(2)})`;
        const want = { up: "It tends to go up.", down: "It tends to go down.", none: "It shows no clear trend." }[trend];
        return onlyRight(p, (c) => c === want);
      }
      if (/^Which best describes the association\?$/.test(q)) {
        const k = curvature(pts);
        let want: string;
        if (k >= 0.06) want = "(nonlinear association)";
        else if (k <= 0.03 && r >= 0.9) want = "(positive linear association)";
        else if (k <= 0.03 && r <= -0.9) want = "(negative linear association)";
        else if (k <= 0.03 && Math.abs(r) <= 0.3) want = "(no association)";
        else return `the shape is unclear (curvature ${k.toFixed(3)}, r = ${r.toFixed(2)})`;
        return onlyRight(p, (c) => c.endsWith(want));
      }
      if (/^Which pair is an outlier, far from the pattern of the others\?$/.test(q)) {
        const i = outlierIndex(pts);
        if (i === null) return "no single point stands out";
        return onlyRight(p, (c) => {
          const cp = pointsIn(c);
          return cp.length === 1 && cp[0].x === pts[i].x && cp[0].y === pts[i].y;
        });
      }
      const m = q.match(/^One pair is an outlier, far from the pattern of the others\. What is the outlier's (.+)\?$/);
      if (m) {
        const i = outlierIndex(pts);
        if (i === null) return "no single point stands out";
        const name = m[1].toLowerCase();
        const isX = rx.label.toLowerCase().startsWith(name);
        const isY = ry.label.toLowerCase().startsWith(name);
        if (isX === isY) return "the question does not name one row";
        return expectAnswer(p, isX ? pts[i].x : pts[i].y);
      }
      return "unread";
    },

    "pa-line-of-fit": (p) => {
      const t = norm(p.prompt);
      let m: RegExpMatchArray | null;
      // A line through two points.
      if ((m = t.match(/(\[\[[^\]]+\]\]) What is the slope of the line, in (\w+) per (\w+)\?( Write it as a decimal\.)?$/))) {
        const tab = tablesIn(t)[0];
        if (!tab || tab.length !== 2 || tab[0].cells.length !== 2) return "could not read the two points";
        const [x1, x2] = tab[0].cells.map(Number);
        const [y1, y2] = tab[1].cells.map(Number);
        const slope = (y2 - y1) / (x2 - x1);
        if (!Number.isInteger(slope) && !m[4]) return "a decimal slope with no instruction for writing it";
        return expectAnswer(p, slope);
      }
      const L = t.match(/Its line of fit \(a line through the pattern\) is y = (-?[\d.]*)x(?: ([+-]) ([\d.]+))?, with x in (\w+) and y in (\w+)\. (.*)$/);
      if (!L) return "unread";
      const slope = L[1] === "" ? 1 : L[1] === "-" ? -1 : Number(L[1]);
      const icept = L[2] ? (L[2] === "-" ? -1 : 1) * Number(L[3]) : 0;
      const [xP, yP, q] = [L[4], L[5], L[6]];
      const xS = xP.replace(/s$/, "");
      const f = (x: number) => slope * x + icept;
      if ((m = q.match(/^Use the line to predict the number of (\w+) for ([\d.]+) (\w+)\.$/))) {
        if (m[1] !== yP || m[3] !== xP) return "the units do not match the line";
        return expectAnswer(p, f(Number(m[2])));
      }
      if ((m = q.match(/^Use the line to predict the number of (\w+) that goes with (-?[\d.]+) (\w+)\.$/))) {
        if (m[1] !== xP || m[3] !== yP) return "the units do not match the line";
        return expectAnswer(p, (Number(m[2]) - icept) / slope);
      }
      if ((m = q.match(/^One data point is ([\d.]+) (\w+) and (-?[\d.]+) (\w+)\. What is its residual \(actual minus predicted\)\?$/))) {
        if (m[2] !== xP || m[4] !== yP) return "the units do not match the line";
        return expectAnswer(p, Number(m[3]) - f(Number(m[1])));
      }
      // Sentences the choices are written in.
      const perStep = (c: string) => c.match(/^Each extra (\w+) goes with about ([\d.]+) (more|fewer) (\w+)\.$/);
      const atZero = (c: string) => c.match(/^At 0 (\w+), the line predicts about (-?[\d.]+) (\w+)\.$/);
      if ((m = q.match(/^What does the slope, (-?[\d.]+), mean in this situation\?$/))) {
        if (!close(Number(m[1]), slope)) return "the slope asked about is not the line's slope";
        return onlyRight(p, (c) => {
          const s = perStep(c);
          return !!s && s[1] === xS && s[4] === yP && close(Number(s[2]), Math.abs(slope)) && (s[3] === "more") === slope > 0;
        });
      }
      if ((m = q.match(/^What does the y-intercept, (-?[\d.]+), mean in this situation\?$/))) {
        if (!close(Number(m[1]), icept)) return "the intercept asked about is not the line's";
        return onlyRight(p, (c) => {
          const z = atZero(c);
          return !!z && z[1] === xP && z[3] === yP && close(Number(z[2]), icept);
        });
      }
      return "unread";
    },

    "pa-two-way-tables": (p) => {
      const t = norm(p.prompt);
      const tab = tablesIn(t)[0];
      if (!tab || tab.length !== 3 || tab[0].label !== "Students" || tab[0].cells.length !== 2) return "unread";
      const low = (s: string) => s.toLowerCase();
      const cols = tab[0].cells.map(low);
      const rows = [low(tab[1].label), low(tab[2].label)];
      const q = t.slice(t.lastIndexOf("]] ") + 3);
      // A missing count: the survey total is given and one cell is "?".
      const miss = t.match(/^A made-up survey of (\d+) students\. /);
      if (miss) {
        const mq = q.match(/^How many students who (.+)\?$/);
        if (!mq) return "unread";
        const cells = [tab[1].cells, tab[2].cells];
        const at: [number, number][] = [];
        let known = 0;
        cells.forEach((rw, i) => rw.forEach((c, j) => (c === "?" ? at.push([i, j]) : (known += Number(c)))));
        if (at.length !== 1) return "not exactly one missing cell";
        const [i, j] = at[0];
        if (mq[1] !== `${rows[i]} ${cols[j]}`) return "the question does not name the missing cell";
        return expectAnswer(p, Number(miss[1]) - known);
      }
      const cell = [tab[1].cells.map(Number), tab[2].cells.map(Number)];
      if (cell.some((rw) => rw.some((v) => !Number.isFinite(v)))) return "unread";
      const rowT = (i: number) => cell[i][0] + cell[i][1];
      const colT = (j: number) => cell[0][j] + cell[1][j];
      let m: RegExpMatchArray | null;
      if (q === "How many students took the survey?") return expectAnswer(p, rowT(0) + rowT(1));
      if ((m = q.match(/^How many students (.+)\?$/))) {
        const ri = rows.indexOf(m[1]);
        const ci = cols.indexOf(m[1]);
        if (ri >= 0) return expectAnswer(p, rowT(ri));
        if (ci >= 0) return expectAnswer(p, colT(ci));
        return "unread";
      }
      if ((m = q.match(/^What percent of the students who (.+?)\?( Round to a whole percent\.)?$/))) {
        const rest = m[1];
        for (let i = 0; i < 2; i++) {
          for (let j = 0; j < 2; j++) {
            let v: number | null = null;
            if (rest === `${rows[i]} ${cols[j]}`) v = pctOf(cell[i][j], rowT(i));
            else if (rest === `${cols[j]} ${rows[i]}`) v = pctOf(cell[i][j], colT(j));
            if (v === null) continue;
            if (!Number.isInteger(v) && !m[2]) return "a percent that is not whole, with no rounding asked for";
            if (m[2] && p.decimalPlaces !== 0) return "rounding asked for, the key has no decimalPlaces 0";
            return expectAnswer(p, m[2] ? Math.round(v) : v);
          }
        }
        return "unread";
      }
      if (/^Is there an association \(a clear difference\) between .+ and .+\?$/.test(q)) {
        const j = 0; // the gap between the two groups is the same for either column
        const share = [pctOf(cell[0][j], rowT(0)), pctOf(cell[1][j], rowT(1))];
        const gap = Math.abs(share[0] - share[1]);
        if (gap > 5 && gap < 20) return `a gap of ${gap} points is too close to call`;
        return onlyRight(p, (c) => {
          if (c === "No: the percents are about the same for both groups.") return gap <= 5;
          const y = c.match(/^Yes: students who (.+) are (more|less) likely to (.+)\.$/);
          if (!y || gap <= 5) return false;
          const i = rows.indexOf(y[1]);
          const jj = cols.indexOf(y[3]);
          if (i < 0 || jj < 0) return false;
          const mine = pctOf(cell[i][jj], rowT(i));
          const theirs = pctOf(cell[1 - i][jj], rowT(1 - i));
          return y[2] === "more" ? mine > theirs : mine < theirs;
        });
      }
      return "unread";
    },
  };
}
