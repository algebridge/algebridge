// Bridge City screen furniture: minimap, job card, the drive-by math card, prompts and the speed dial.
// Plain DOM over the canvas, sized in container units so it scales with the stage.
import { FONT } from "../kit/kit.js";
import { DISTRICTS } from "./city.js";

const CSS = `
.bc-ui{position:absolute;inset:0;pointer-events:none;font-family:${FONT};color:#0f172a;overflow:hidden}
.ak-stage[data-state="menu"] .bc-ui,.ak-stage[data-state="over"] .bc-ui{display:none}
.bc-mini{position:absolute;left:1.4cqw;bottom:1.4cqw;width:19cqw;aspect-ratio:1;border-radius:2.2cqw;border:.45cqw solid #1e3a8a;background:#4aa3df;box-shadow:0 .5cqw 0 rgb(15 23 42/.3);overflow:hidden}
.bc-mini canvas{width:100%;height:100%;display:block}
.bc-mini span{position:absolute;left:0;right:0;bottom:0;text-align:center;font-weight:800;font-size:1.25cqw;color:#fff;background:rgb(30 58 138/.85);padding:.15cqw 0}
.bc-big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:57cqw;border-radius:2.4cqw;border:.5cqw solid #1e3a8a;background:#4aa3df;overflow:hidden;display:none;box-shadow:0 1cqw 0 rgb(15 23 42/.35)}
.bc-big.on{display:block}
.bc-big canvas{width:100%;display:block}
.bc-big p{margin:0;padding:.4cqw 1cqw;background:#1e3a8a;color:#fff;font-weight:700;font-size:1.15cqw;display:flex;flex-wrap:wrap;gap:.3cqw 1.4cqw;justify-content:center}
.bc-big p i{display:inline-block;width:1cqw;height:1cqw;border-radius:50%;margin-right:.4cqw;vertical-align:-.1cqw;border:.15cqw solid #fff}
.bc-job{position:absolute;left:50%;top:6.3cqw;transform:translateX(-50%);max-width:52cqw;background:#fff;border:.4cqw solid #1e3a8a;border-radius:1.8cqw;padding:.5cqw 1.2cqw .6cqw;text-align:center;box-shadow:0 .45cqw 0 rgb(15 23 42/.3);display:none}
.bc-job.on{display:block}
.bc-job b{display:inline-block;font-size:1.15cqw;font-weight:900;color:#fff;border-radius:99px;padding:.1cqw .8cqw;margin-right:.6cqw;vertical-align:.2cqw;text-transform:uppercase;letter-spacing:.04em}
.bc-job strong{font-size:1.9cqw;font-weight:900;color:#1e3a8a}
.bc-job em{font-style:normal;font-weight:900;font-size:1.9cqw;margin-left:.9cqw;color:#0f172a;font-variant-numeric:tabular-nums}
.bc-job em.low{color:#dc2626}
.bc-job div{font-size:1.35cqw;font-weight:700;color:#334155;line-height:1.25}
.bc-quiz{position:absolute;left:50%;bottom:1.6cqw;transform:translateX(-50%);background:#fff;border:.45cqw solid #f59e0b;border-radius:2cqw;padding:.6cqw 1.2cqw .8cqw;text-align:center;box-shadow:0 .5cqw 0 rgb(15 23 42/.3);display:none;min-width:34cqw}
.bc-quiz.on{display:block}
.bc-quiz small{display:block;font-size:1.15cqw;font-weight:900;color:#b45309;text-transform:uppercase;letter-spacing:.05em}
.bc-quiz h3{margin:.05cqw 0 .5cqw;font-size:2.7cqw;font-weight:900;color:#0f172a;letter-spacing:-.01em}
.bc-quiz ol{list-style:none;margin:0;padding:0;display:flex;gap:.7cqw;justify-content:center}
.bc-quiz li{pointer-events:auto;cursor:pointer;background:#eff6ff;border:.3cqw solid #bfdbfe;border-bottom-width:.55cqw;border-radius:1.2cqw;padding:.25cqw .9cqw;font-weight:900;font-size:1.9cqw;color:#1e3a8a;display:flex;align-items:center;gap:.5cqw}
.bc-quiz li kbd{font-size:1.15cqw;min-width:1.2em;padding:0 .35em;border-radius:.5cqw}
.bc-quiz li.ok{background:#10b981;border-color:#047857;color:#fff}
.bc-quiz li.no{background:#fecaca;border-color:#ef4444;color:#7f1d1d}
.bc-quiz.right{border-color:#10b981}.bc-quiz.wrong{border-color:#ef4444}
.bc-prompt{position:absolute;left:50%;bottom:17cqw;transform:translateX(-50%);background:rgb(15 23 42/.82);color:#fff;border-radius:99px;padding:.4cqw 1.3cqw;font-weight:800;font-size:1.55cqw;display:none;white-space:nowrap}
.bc-prompt.on{display:block}
.bc-prompt kbd{background:#fde047!important;color:#1e3a8a!important;border-color:#f59e0b!important;margin-right:.6cqw}
.bc-speed{position:absolute;right:1.6cqw;bottom:1.6cqw;text-align:right;display:none;color:#fff;text-shadow:0 .2cqw 0 rgb(15 23 42/.55)}
.bc-speed.on{display:block}
.bc-speed b{font-size:4.4cqw;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
.bc-speed span{font-size:1.3cqw;font-weight:800;margin-left:.4cqw}
.bc-speed i{display:block;margin:.4cqw 0 0 auto;width:13cqw;height:1.1cqw;border-radius:99px;background:rgb(15 23 42/.55);overflow:hidden;border:.2cqw solid #fff}
.bc-speed i u{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#fde047);border-radius:99px}
.bc-speed small{display:block;font-size:1.1cqw;font-weight:800;opacity:.95}
.bc-area{position:absolute;left:1.6cqw;top:6.6cqw;color:#fff;font-weight:900;font-size:2.2cqw;text-shadow:0 .2cqw 0 rgb(15 23 42/.6);opacity:0;transition:opacity .5s}
.bc-area.on{opacity:1}
.bc-flash{position:absolute;inset:0;background:#fff;opacity:0;transition:opacity .45s}
.bc-flash.on{opacity:.9;transition:none}
.bc-hint{position:absolute;left:50%;top:31%;transform:translateX(-50%);color:#fff;font-weight:900;font-size:2.3cqw;text-shadow:0 .25cqw 0 rgb(15 23 42/.6);white-space:nowrap;display:none}
.bc-hint.on{display:block}
.bc-shop{text-align:left}
.bc-shop header{display:flex;align-items:center;gap:1cqw;margin-bottom:.8cqw}
.bc-shop header h2{margin:0;flex:1;font-size:clamp(18px,2.8cqw,32px)}
.bc-shop header b{font-size:clamp(14px,2cqw,24px);color:#047857;font-weight:900}
.bc-shop header span{font-size:clamp(11px,1.4cqw,16px);font-weight:800;color:#475569}
.bc-tabs{display:flex;gap:.5cqw;margin-bottom:.9cqw;flex-wrap:wrap}
.bc-tabs button,.bc-b{font:inherit;font-weight:900;border:0;border-radius:99px;cursor:pointer;padding:.35em 1em;font-size:clamp(11px,1.5cqw,17px);background:#e2e8f0;color:#1e3a8a;border-bottom:.22em solid #cbd5e1}
.bc-tabs button.on{background:#2563eb;color:#fff;border-bottom-color:#1e3a8a}
.bc-b{background:#2563eb;color:#fff;border-bottom-color:#1e3a8a;white-space:nowrap}
.bc-b.alt{background:#10b981;border-bottom-color:#047857}
.bc-b.ghost{background:#e2e8f0;color:#1e3a8a;border-bottom-color:#cbd5e1}
.bc-b[disabled]{background:#e2e8f0;color:#94a3b8;border-bottom-color:#e2e8f0;cursor:default}
.bc-list{display:grid;grid-template-columns:1fr 1fr;gap:.7cqw}
.bc-item{display:flex;align-items:center;gap:.9cqw;background:#f8fafc;border:.2cqw solid #e2e8f0;border-radius:1.2cqw;padding:.6cqw .8cqw}
.bc-item.own{border-color:#86efac;background:#f0fdf4}
.bc-item i{flex:none;width:3.2cqw;height:3.2cqw;border-radius:.9cqw;border:.25cqw solid #1e3a8a}
.bc-item div{flex:1;min-width:0}
.bc-item h4{margin:0;font-size:clamp(12px,1.6cqw,18px);font-weight:900;color:#0f172a}
.bc-item p{margin:.1em 0 0;font-size:clamp(10px,1.15cqw,13px);font-weight:600;color:#475569;line-height:1.25}
.bc-item p b{color:#047857}
.bc-deal{text-align:center;padding:1cqw 0}
.bc-deal p{font-size:clamp(12px,1.6cqw,18px);font-weight:700;color:#334155;margin:.3em 0}
.bc-deal .row{display:flex;gap:1.2cqw;justify-content:center;margin:1cqw 0}
.bc-deal .row button{font:inherit;cursor:pointer;background:#eff6ff;border:.3cqw solid #bfdbfe;border-bottom-width:.6cqw;border-radius:1.4cqw;padding:.8cqw 2cqw;font-weight:900;font-size:clamp(16px,2.6cqw,30px);color:#1e3a8a}
.bc-deal .row button small{display:block;font-size:.5em;color:#64748b}
.bc-foot{display:flex;gap:.8cqw;justify-content:flex-end;margin-top:1cqw}
`;

export function createUI(g, world) {
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = document.createElement("div");
  root.className = "bc-ui";
  root.innerHTML = `<div class="bc-flash"></div><div class="bc-area"></div><div class="bc-hint"></div>
    <div class="bc-job"></div><div class="bc-prompt"></div>
    <div class="bc-quiz"></div>
    <div class="bc-speed"><b>0</b><span>km/h</span><i><u></u></i><small>Shift: boost. Drift to refill.</small></div>
    <div class="bc-mini"><canvas width="240" height="240"></canvas><span></span></div>
    <div class="bc-big"><canvas width="960" height="792"></canvas><p></p></div>`;
  g.stage.insertBefore(root, g.stage.querySelector(".ak-hud"));
  const $ = (c) => root.querySelector(c);
  const el = { job: $(".bc-job"), quiz: $(".bc-quiz"), prompt: $(".bc-prompt"), speed: $(".bc-speed"), area: $(".bc-area"), flash: $(".bc-flash"), mini: $(".bc-mini canvas"), miniLabel: $(".bc-mini span"), big: $(".bc-big"), bigC: $(".bc-big canvas"), hint: $(".bc-hint") };
  const ui = { el, bigOn: false, onAnswer: null };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const cache = {};
  const set = (key, node, html) => { if (cache[key] !== html) { cache[key] = html; node.innerHTML = html; } };
  const show = (node, on) => { if (node.classList.contains("on") !== !!on) node.classList.toggle("on", !!on); };

  ui.job = (c) => {
    show(el.job, !!c);
    if (!c) return;
    const t = c.time == null ? "" : `<em class="${c.time < 10 ? "low" : ""}">${Math.floor(c.time / 60)}:${String(Math.floor(c.time % 60)).padStart(2, "0")}</em>`;
    set("job", el.job, `<b style="background:${c.color}">${esc(c.kind)}</b><strong>${esc(c.title)}</strong>${t}<div>${esc(c.line)}${c.dist != null ? ` · ${Math.round(c.dist)} m` : ""}</div>`);
  };
  ui.quiz = (q) => {
    show(el.quiz, !!q);
    if (!q) return;
    el.quiz.classList.toggle("right", q.state === "right"); el.quiz.classList.toggle("wrong", q.state === "wrong");
    const done = q.state === "right" || q.state === "wrong";
    set("quiz", el.quiz, `<small>${esc(q.label)}${done ? (q.state === "right" ? ": bonus earned" : ": no bonus this time") : ": pick it for a bonus"}</small><h3>${esc(q.text)}</h3><ol>${q.choices.map((c, i) => `<li data-i="${i}" class="${done && i === q.right ? "ok" : ""}"><kbd>${i + 1}</kbd>${esc(c)}</li>`).join("")}</ol>`);
  };
  el.quiz.addEventListener("pointerdown", (e) => { const li = e.target.closest("li"); if (li) ui.onAnswer?.(Number(li.dataset.i)); });
  ui.prompt = (key, text) => { show(el.prompt, !!text); if (text) set("prompt", el.prompt, `${key ? `<kbd>${esc(key)}</kbd>` : ""}${esc(text)}`); };
  ui.hint = (text) => { show(el.hint, !!text); if (text) set("hint", el.hint, esc(text)); };
  ui.speed = (on, v, boost, tank) => {
    show(el.speed, on);
    if (!on) return;
    const t = String(Math.round(v));
    if (cache.sp !== t) { cache.sp = t; el.speed.firstChild.textContent = t; }
    const w = Math.round((boost / tank) * 100) + "%";
    if (cache.bw !== w) { cache.bw = w; el.speed.querySelector("u").style.width = w; }
  };
  let areaT = 0;
  ui.area = (name) => { el.area.textContent = name; el.area.classList.add("on"); clearTimeout(areaT); areaT = setTimeout(() => el.area.classList.remove("on"), 2600); };
  ui.flash = () => { el.flash.classList.add("on"); requestAnimationFrame(() => requestAnimationFrame(() => el.flash.classList.remove("on"))); };

  // ----- maps -----
  const base = document.createElement("canvas");
  base.width = 960; base.height = 792;
  const T = world.drawMap(base.getContext("2d"), base.width, base.height);
  // the painted island goes under the streets once it has loaded; the minimap and the big map both copy from `base`
  world.art.then((art) => { if (art.map) world.drawMap(base.getContext("2d"), base.width, base.height, { base: art.map }); });
  const mctx = el.mini.getContext("2d"), bctx = el.bigC.getContext("2d");
  const dot = (ctx, x, y, r, col, letter) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * 0.28); ctx.strokeStyle = "#fff"; ctx.stroke();
    if (letter) { ctx.fillStyle = "#0f172a"; ctx.font = `900 ${Math.round(r * 1.25)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(letter, x, y + r * 0.08); }
  };
  const arrow = (ctx, x, y, h, s) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI - h); // heading 0 looks down the map (+z)
    ctx.beginPath(); ctx.moveTo(0, -s * 1.3); ctx.lineTo(s * 0.9, s); ctx.lineTo(0, s * 0.45); ctx.lineTo(-s * 0.9, s); ctx.closePath();
    ctx.fillStyle = "#2563eb"; ctx.fill(); ctx.lineWidth = s * 0.3; ctx.strokeStyle = "#fff"; ctx.stroke(); ctx.restore();
  };
  /** d: { x, z, h, marks: [{ x, z, col, letter, big }], route: [[x, z]], target: [x, z] | null, label } */
  ui.map = (d) => {
    // mini: a window of the island around the player, north up
    const W = 240, span = 150, k = W / span;
    const cx = T.X(d.x), cz = T.Z(d.z), sw = span * T.sx, sh = span * T.sz;
    mctx.fillStyle = "#4aa3df"; mctx.fillRect(0, 0, W, W);
    mctx.drawImage(base, cx - sw / 2, cz - sh / 2, sw, sh, 0, 0, W, W);
    const mx = (x) => (x - d.x) * k + W / 2, mz = (z) => (z - d.z) * k + W / 2;
    if (d.route && d.route.length > 1) { mctx.strokeStyle = "#f43f5e"; mctx.lineWidth = 5; mctx.lineJoin = "round"; mctx.lineCap = "round"; mctx.beginPath(); mctx.moveTo(W / 2, W / 2); for (const p of d.route) mctx.lineTo(mx(p[0]), mz(p[1])); mctx.stroke(); }
    for (const m of d.marks) {
      let x = mx(m.x), y = mz(m.z);
      const out = x < 12 || x > W - 12 || y < 12 || y > W - 28;
      if (out && !m.big) continue;
      x = Math.max(12, Math.min(W - 12, x)); y = Math.max(12, Math.min(W - 28, y));
      dot(mctx, x, y, m.big ? 10 : 7, m.col, m.letter);
    }
    arrow(mctx, W / 2, W / 2, d.h, 9);
    if (cache.ml !== d.label) { cache.ml = d.label; el.miniLabel.textContent = d.label; }
    if (!ui.bigOn) return;
    bctx.drawImage(base, 0, 0);
    bctx.font = `900 19px ${FONT}`; bctx.textAlign = "center"; bctx.textBaseline = "middle"; bctx.lineWidth = 4; bctx.strokeStyle = "rgba(255,255,255,.85)"; bctx.fillStyle = "#1e3a8a";
    for (const [id, x, z] of [["downtown", -60, -76], ["northside", -60, -150], ["southside", -60, 76], ["market", -210, -44], ["maple", -210, -150], ["park", -196, 76], ["harbor", -120, 196], ["hills", 196, -100], ["campus", 196, 16], ["riverside", 196, 136]]) { bctx.strokeText(DISTRICTS[id].name, T.X(x), T.Z(z)); bctx.fillText(DISTRICTS[id].name, T.X(x), T.Z(z)); }
    if (d.route && d.route.length > 1) { bctx.strokeStyle = "#f43f5e"; bctx.lineWidth = 6; bctx.lineJoin = "round"; bctx.beginPath(); bctx.moveTo(T.X(d.x), T.Z(d.z)); for (const p of d.route) bctx.lineTo(T.X(p[0]), T.Z(p[1])); bctx.stroke(); }
    for (const m of d.marks) dot(bctx, T.X(m.x), T.Z(m.z), m.big ? 15 : 10, m.col, m.letter);
    arrow(bctx, T.X(d.x), T.Z(d.z), d.h, 13);
  };
  ui.toggleBig = (on = !ui.bigOn) => { ui.bigOn = on; el.big.classList.toggle("on", on); };
  ui.legend = (html) => set("legend", el.big.querySelector("p"), html);
  return ui;
}
