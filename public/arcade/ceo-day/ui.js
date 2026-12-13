// CEO for a Day: everything drawn in the DOM over the 3D scene. No game rules live here.
import { STAT_NAMES } from "./content.js";
import { OUTFITS, WEARS } from "./outfits.js";

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const METERS = ["trust", "team", "energy", "grades"];
const MOODS = ["confident", "excited", "thinking", "stressed", "tired"];
const ENDING_IDS = ["builder", "mechanic", "firefighter", "hype", "burnout", "grounded"];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/** "+10 Trust" chips for a set of changes. */
function deltaChips(moved = {}) {
  return Object.keys(moved).filter((k) => moved[k]).map((k) => {
    const v = moved[k];
    return `<span class="ceo-chip ${v > 0 ? "up" : "down"}">${v > 0 ? "+" : "-"}${Math.abs(Math.round(v))} ${esc(STAT_NAMES[k])}</span>`;
  }).join("");
}

function hintChips(h) {
  if (!h) return "";
  const out = [];
  for (const k of h.up) out.push(`<span class="ceo-hint up">${esc(STAT_NAMES[k])} up</span>`);
  for (const k of h.down) out.push(`<span class="ceo-hint down">${esc(STAT_NAMES[k])} down</span>`);
  if (h.loop) out.push(`<span class="ceo-hint loop">Keeps working</span>`);
  if (h.echo) out.push(`<span class="ceo-hint echo">Comes back later</span>`);
  if (!out.length) out.push(`<span class="ceo-hint">Nothing changes</span>`);
  return `<span class="ceo-hints">${out.join("")}</span>`;
}

/** The 30 day line as an inline SVG. */
function chart(series) {
  const W = 320, H = 120, pad = 8;
  const lo = Math.min(...series), hi = Math.max(...series);
  const span = Math.max(1, hi - lo);
  const x = (i) => pad + (i / (series.length - 1)) * (W - pad * 2);
  const y = (v) => H - pad - ((v - lo) / span) * (H - pad * 2 - 6);
  const pts = series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const up = series[series.length - 1] >= series[0];
  const color = up ? "#10b981" : "#ef4444";
  return `<svg class="ceo-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Students over the next 30 days">
    <line x1="${pad}" y1="${y(series[0]).toFixed(1)}" x2="${W - pad}" y2="${y(series[0]).toFixed(1)}" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="4 5"/>
    <polygon points="${pad},${H - pad} ${pts} ${W - pad},${H - pad}" fill="${color}" opacity="0.14"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x(0)}" cy="${y(series[0]).toFixed(1)}" r="4" fill="#64748b"/>
    <circle cx="${x(series.length - 1)}" cy="${y(series[series.length - 1]).toFixed(1)}" r="5.5" fill="${color}"/>
  </svg>`;
}

export function createUI(g, onAction) {
  const stage = g.stage;
  const title = el("div", "ak-layer ceo-title", `<p class="ceo-note">A game. The numbers are made up. The choices are the kind a founder really gets.</p>`);
  stage.insertBefore(title, stage.querySelector(".ak-hud"));

  const root = el("div", "ak-layer ceo-ui");
  root.innerHTML = `
    <div class="ceo-top">
      <div class="ceo-clock"><b class="ceo-time"></b><span class="ceo-phase"></span><i class="ceo-pips"></i></div>
      <div class="ceo-students"><span>Students</span><b>0</b></div>
      <div class="ceo-loops"></div>
    </div>
    <div class="ceo-me">
      <div class="ceo-face">${MOODS.map((m) => `<img data-m="${m}" alt="" draggable="false">`).join("")}</div>
      <div class="ceo-bars">${METERS.map((k) => `<div class="ceo-bar" data-k="${k}"><span>${STAT_NAMES[k]}</span><i><em></em></i><b></b></div>`).join("")}</div>
    </div>
    <div class="ceo-tags"></div>
    <div class="ceo-floats"></div>
    <div class="ceo-prompt"></div>
    <div class="ceo-card" hidden></div>
    <div class="ceo-wipe"><img alt="" draggable="false" hidden><div><b></b><span></span><p></p></div></div>`;
  stage.insertBefore(root, stage.querySelector(".ak-toasts"));

  const q = (s) => root.querySelector(s);
  const timeEl = q(".ceo-time"), phaseEl = q(".ceo-phase"), pipsEl = q(".ceo-pips");
  const studentsEl = q(".ceo-students b"), studentsBox = q(".ceo-students");
  const loopsEl = q(".ceo-loops"), tagsEl = q(".ceo-tags"), floatsEl = q(".ceo-floats");
  const promptEl = q(".ceo-prompt"), cardEl = q(".ceo-card"), wipeEl = q(".ceo-wipe"), meEl = q(".ceo-me");
  const faces = [...root.querySelectorAll(".ceo-face img")];
  const bars = Object.fromEntries(METERS.map((k) => [k, q(`.ceo-bar[data-k="${k}"]`)]));

  cardEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    onAction({ type: b.dataset.act, i: b.dataset.i == null ? undefined : Number(b.dataset.i) });
  });

  const ui = { shown: 0, target: 0 };
  let lastPrompt = null, lastMood = "", lastPips = "", lastLoops = "", wipeOn = false;
  const tagEls = {};
  const floats = [];

  ui.setClock = (phaseName, timeText, left, total) => {
    if (timeEl.textContent !== timeText) timeEl.textContent = timeText;
    if (phaseEl.textContent !== phaseName) phaseEl.textContent = phaseName;
    const key = left + "/" + total;
    if (key !== lastPips) {
      lastPips = key;
      pipsEl.innerHTML = Array.from({ length: total }, (_, i) => `<u class="${i < left ? "on" : ""}"></u>`).join("") + `<s>${left === 0 ? "No time left" : left === 1 ? "Time for 1 more thing" : `Time for ${left} things`}</s>`;
    }
  };

  /** Sets the numbers. snap skips the count-up. */
  ui.setStats = (s, snap = false) => {
    ui.target = s.students;
    if (snap) { ui.shown = s.students; studentsEl.textContent = String(s.students); }
    for (const k of METERS) {
      const b = bars[k], v = Math.round(s[k]);
      b.querySelector("em").style.width = v + "%";
      b.querySelector("b").textContent = String(v);
      b.classList.toggle("low", v < 35);
      b.classList.toggle("mid", v >= 35 && v < 50);
    }
  };

  /** Chips that rise from the meters when something changes. */
  ui.pop = (moved, now) => {
    const keys = Object.keys(moved || {}).filter((k) => moved[k]);
    keys.forEach((k, i) => {
      const v = moved[k];
      const f = el("span", `ceo-float ${v > 0 ? "up" : "down"}`, `${v > 0 ? "+" : "-"}${Math.abs(Math.round(v))} ${esc(STAT_NAMES[k])}`);
      floatsEl.appendChild(f);
      floats.push({ f, t0: now + i * 0.12, row: floats.length });
      const b = k === "students" ? studentsBox : bars[k];
      b.classList.remove("flash-up", "flash-down");
      void b.offsetWidth;
      b.classList.add(v > 0 ? "flash-up" : "flash-down");
    });
  };

  ui.setMood = (m) => {
    if (m === lastMood) return;
    lastMood = m;
    for (const f of faces) f.classList.toggle("on", f.dataset.m === m);
  };

  ui.setLoops = (loops, names) => {
    const key = loops.map((l) => l.id + l.power).join(",");
    if (key === lastLoops) return;
    lastLoops = key;
    loopsEl.innerHTML = loops.length ? `<span>Built today</span>` + loops.map((l) => `<b title="${esc(names[l.id])}">${esc(names[l.id])}<i>${"●".repeat(l.power)}</i></b>`).join("") : "";
  };

  ui.setPrompt = (html) => {
    if (html === lastPrompt) return;
    lastPrompt = html;
    promptEl.innerHTML = html || "";
    promptEl.classList.toggle("on", !!html);
  };

  /** One world label. fx, fy are stage fractions. */
  ui.tag = (id, text, kind, fx, fy, near, show) => {
    let t = tagEls[id];
    if (!t) { t = tagEls[id] = el("div", "ceo-tag"); tagsEl.appendChild(t); t._text = ""; t._cls = ""; }
    if (!show) { if (t._cls !== "off") { t.style.display = "none"; t._cls = "off"; } return; }
    const cls = `ceo-tag ${kind}${near ? " near" : ""}`;
    if (t._cls !== cls) { t.className = cls; t._cls = cls; t.style.display = ""; }
    if (t._text !== text) { t.textContent = text; t._text = text; }
    t.style.left = (fx * 100).toFixed(2) + "%";
    t.style.top = (fy * 100).toFixed(2) + "%";
  };
  ui.hideTags = () => { for (const id of Object.keys(tagEls)) ui.tag(id, "", "", 0, 0, false, false); };

  // painted scenes: fetched a little ahead of time so a card never opens on an empty frame
  const artCache = new Map();
  let outfit = OUTFITS[0];
  const baseUrl = (name) => `./art/${name}.jpg`;
  // pictures that show Ivan come from the folder of the outfit he is wearing
  const artUrl = (name) => `./art/${WEARS.test(name) ? outfit.dir : ""}${name}.jpg`;
  /** Every place a picture can come from, best first: this outfit, then the original set, then the same for the stand-in picture. */
  const sources = (name, fallback) => [...new Set([name, fallback].filter(Boolean).flatMap((n) => [artUrl(n), baseUrl(n)]))];
  // an <img> that walks down its list of sources, and takes its frame away if none of them load
  const NEXT_SRC = "var f=this.dataset.fb?this.dataset.fb.split('|'):[];var n=f.shift();this.dataset.fb=f.join('|');if(n)this.src=n;else if(this.dataset.gone)this.parentNode.remove()";
  const img = (name, fallback, gone) => { const [first, ...rest] = sources(name, fallback); return `<img src="${first}" alt="" draggable="false" data-fb="${rest.join("|")}"${gone ? ` data-gone="1"` : ""} onerror="${NEXT_SRC}">`; };
  ui.preload = (names) => { for (const n of names) { const k = outfit.id + "/" + n; if (n && !artCache.has(k)) { const im = new Image(); im.decoding = "async"; im.src = artUrl(n); artCache.set(k, im); } } };
  // name is a file in ./art without ".jpg"; fallback is another picture to try if it is missing
  const artRow = (name, tight, fallback) => name ? `<div class="ceo-art${tight ? " tight" : ""}">${img(name, fallback, true)}</div>` : "";
  ui.preload(["phase-morning"]);

  /** Dresses every picture of Ivan on screen in this outfit. */
  ui.setOutfit = (o) => {
    outfit = o;
    for (const f of faces) { const [first, ...rest] = sources("ivan-" + f.dataset.m); f.dataset.fb = rest.join("|"); f.onerror = () => { const n = f.dataset.fb; f.dataset.fb = ""; if (n) f.src = n; }; f.src = first; }
    title.style.backgroundImage = sources("title").map((u) => `url("${u}")`).join(", ");
    for (const b of stage.querySelectorAll(".ceo-fits [data-fit]")) { const on = b.dataset.fit === o.id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    for (const n of stage.querySelectorAll(".ceo-fits .ceo-fit-from")) n.textContent = o.from;
    const end = stage.querySelector(".ceo-r-art img[data-end]");
    if (end) { const [first, ...rest] = sources("end-" + end.dataset.end); end.dataset.fb = rest.join("|"); end.src = first; }
  };

  /** The row of outfits to pick from. Each one is a real outfit from the photo gallery on ivandubovyi.com. */
  ui.fits = (small) => `<div class="ceo-fits${small ? " small" : ""}">
      <p><b>${small ? "Outfit" : "Pick your outfit"}</b><span class="ceo-fit-from">${esc(outfit.from)}</span></p>
      <div>${OUTFITS.map((o) => `<button type="button" data-fit="${o.id}" class="${o.id === outfit.id ? "on" : ""}" aria-pressed="${o.id === outfit.id}" title="${esc(o.name)}"><img src="./art/${o.dir}ivan-confident.jpg" alt="" draggable="false" onerror="this.onerror=null;this.src='./art/ivan-confident.jpg'"><span>${esc(o.name)}</span></button>`).join("")}</div>
    </div>`;
  /** Puts the outfit row inside el. onPick gets the outfit that was tapped. */
  ui.mountFits = (el, onPick, small = false) => {
    if (!el) return;
    el.innerHTML = ui.fits(small);
    el.querySelector(".ceo-fits").addEventListener("click", (e) => {
      const b = e.target.closest("[data-fit]");
      e.stopPropagation();
      if (b) onPick(OUTFITS.find((o) => o.id === b.dataset.fit));
    });
  };

  const openCard = (html, cls) => { cardEl.className = "ceo-card " + cls; cardEl.innerHTML = html; cardEl.hidden = false; cardEl.scrollTop = 0; };
  ui.hideCard = () => { cardEl.hidden = true; cardEl.innerHTML = ""; };

  /** The decision: { art, kind, tag, title, text, opts: [{ label, index, used, hint }], math: null | "open" | "right" | "wrong", free, note } */
  ui.showCard = (v) => {
    const mathRow = v.math === "open"
      ? `<button class="ceo-math" data-act="math"><kbd>N</kbd>Run the numbers first<small>Solve it to see where each choice leads</small></button>`
      : v.math === "right" ? `<p class="ceo-mathdone good">You ran the numbers. Here is where each choice leads.</p>`
      : v.math === "wrong" ? `<p class="ceo-mathdone bad">The numbers did not add up. You are deciding on instinct.</p>` : "";
    openCard(`
      ${artRow(v.art, v.opts.length >= 4)}
      <div class="ceo-tagline ${v.kind}"><i></i>${esc(v.tag)}<span>${v.free ? "Takes no time" : "Takes one block of time"}</span></div>
      <h2>${esc(v.title)}</h2>
      <p class="ceo-text">${esc(v.text)}</p>
      ${v.note ? `<p class="ceo-warn">${esc(v.note)}</p>` : ""}
      <div class="ceo-opts">${v.opts.map((o, n) => `<button class="ceo-opt" data-act="choose" data-i="${o.index}" ${o.used ? "disabled" : ""}><kbd>${n + 1}</kbd><span>${esc(o.label)}${o.used ? `<em>Done</em>` : ""}${hintChips(o.used ? null : o.hint)}</span></button>`).join("")}</div>
      ${mathRow}
      <button class="ceo-leave" data-act="leave"><kbd>Q</kbd>${v.kind === "event" ? "Not now" : "Step away"}</button>`, v.kind);
  };

  /** What happened: { art, artFallback, tag, label, text, moved, loop, truth, kind, button } */
  ui.showResult = (v) => {
    openCard(`
      ${artRow(v.art, false, v.artFallback)}
      <div class="ceo-tagline ${v.kind}"><i></i>${esc(v.tag)}</div>
      ${v.label ? `<p class="ceo-picked">${esc(v.label)}</p>` : ""}
      <p class="ceo-out">${esc(v.text)}</p>
      <div class="ceo-chips">${deltaChips(v.moved)}</div>
      ${v.loop ? `<p class="ceo-loop"><b>This keeps working after today</b>${esc(v.loop.name)}</p>` : ""}
      ${v.truth ? `<p class="ceo-truth"><b>True story</b>${esc(v.truth)}</p>` : ""}
      <button class="ceo-go" data-act="next"><kbd>Space</kbd>${esc(v.button || "Keep going")}</button>`, "result " + (v.kind || ""));
  };

  /** A list of things that happened without you: { art, title, sub, items: [{ text, moved }], button } */
  ui.showList = (v) => {
    openCard(`
      ${artRow(v.art, true)}
      <div class="ceo-tagline ${v.kind || "missed"}"><i></i>${esc(v.tag || "")}</div>
      <h2>${esc(v.title)}</h2>
      ${v.sub ? `<p class="ceo-text">${esc(v.sub)}</p>` : ""}
      <ul class="ceo-list">${v.items.map((it) => `<li><p>${esc(it.text)}</p><div class="ceo-chips">${deltaChips(it.moved)}</div></li>`).join("")}</ul>
      <button class="ceo-go" data-act="next"><kbd>Space</kbd>${esc(v.button || "Keep going")}</button>`, "result list");
  };

  /** Full-screen curtain between parts of the day. a is 0..1. */
  ui.wipe = (a, t) => {
    if (a <= 0.001) { if (wipeOn) { wipeEl.style.opacity = "0"; wipeEl.style.visibility = "hidden"; wipeOn = false; } return; }
    wipeOn = true;
    wipeEl.style.visibility = "visible";
    wipeEl.style.opacity = a.toFixed(3);
    if (t && wipeEl._t !== t) {
      wipeEl._t = t;
      wipeEl.querySelector("b").textContent = t.title || "";
      wipeEl.querySelector("span").textContent = t.sub || "";
      wipeEl.querySelector("p").textContent = t.line || "";
      const im = wipeEl.querySelector("img");
      if (t.art) { im.onerror = () => { im.hidden = true; }; im.src = artUrl(t.art); im.hidden = false; } else im.hidden = true;
    }
  };

  /** Per-step upkeep: the student counter counts up, floats rise. */
  ui.tick = (dt, now) => {
    if (ui.shown !== ui.target) {
      const d = ui.target - ui.shown;
      const stepv = Math.sign(d) * Math.max(1, Math.ceil(Math.abs(d) * dt * 6));
      ui.shown = Math.abs(stepv) >= Math.abs(d) ? ui.target : ui.shown + stepv;
      studentsEl.textContent = String(ui.shown);
    }
    for (let i = floats.length - 1; i >= 0; i--) {
      const fl = floats[i], t = now - fl.t0;
      if (t < 0) { fl.f.style.opacity = "0"; continue; }
      if (t > 1.7) { fl.f.remove(); floats.splice(i, 1); continue; }
      fl.f.style.opacity = String(Math.min(1, t * 8) * Math.min(1, (1.7 - t) * 2.5));
      fl.f.style.transform = `translate(0, ${(-t * 2.2 - fl.row * 3.1).toFixed(2)}cqw)`;
    }
  };

  ui.busy = (on) => meEl.classList.toggle("dim", !!on);

  ui.reset = () => {
    ui.hideCard(); ui.hideTags(); ui.setPrompt(null);
    for (const fl of floats) fl.f.remove();
    floats.length = 0;
    lastLoops = "x"; lastPips = "";
    loopsEl.innerHTML = "";
  };

  /**
   * The end-of-day report, as the HTML of a kit card.
   * d: { ending, proj, s, start, truths, found: [ids], isNew, best }
   */
  ui.report = (d) => {
    const { ending, proj, s } = d;
    const diff = proj.final - d.start.students;
    return `<div class="ak-card ak-wide ceo-report">
      <div class="ceo-r-art">${img("end-" + ending.id).replace("<img ", `<img data-end="${ending.id}" `)}<div class="ceo-r-found">${ENDING_IDS.map((id) => `<i class="${d.found.includes(id) ? "on" : ""}${id === ending.id ? " now" : ""}"></i>`).join("")}<span>${d.found.length} of 6 endings found</span></div></div>
      <div class="ceo-r-body">
        <p class="ceo-r-kicker">Your day as CEO${d.isNew ? `<span>New ending</span>` : ""}</p>
        <h2>${esc(ending.name)}</h2>
        <p class="ceo-r-line">${esc(ending.line)}</p>
        <div class="ceo-r-proj">
          <div><span>If every day went like today</span><b>${proj.final}</b><small>students in 30 days (${diff >= 0 ? "+" : "-"}${Math.abs(diff)})</small></div>
          ${chart(proj.series)}
        </div>
        <ul class="ceo-r-notes">${proj.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
        <div class="ceo-r-meters">${METERS.map((k) => `<span class="${s[k] < 35 ? "low" : s[k] < 50 ? "mid" : ""}">${STAT_NAMES[k]} <b>${Math.round(s[k])}</b></span>`).join("")}</div>
        <p class="ceo-r-tip">${esc(ending.tip)}</p>
        ${d.truths.length ? `<details class="ceo-r-truths"><summary>${d.truths.length} true ${d.truths.length === 1 ? "story" : "stories"} behind today</summary><ul>${d.truths.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}
        <div class="ceo-r-fits"></div>
        <button class="ak-btn" data-a="play">Run another day</button>
        <p class="ceo-r-fine">Game numbers, not Algebridge's real statistics.</p>
      </div>
    </div>`;
  };

  return ui;
}
