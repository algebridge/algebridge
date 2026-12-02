// Bridge City shop ("Archie's phone"): vehicles, upgrades, businesses, outfits and the job list.
// Big purchases come with two offers: a percent off and a dollar amount off. Picking the lower price is the math.
import { VEH, BUYABLE } from "./vehicles.js";
import { MISSIONS, KIND, makeDeal } from "./missions.js";

export const UPG = {
  speed: { name: "Engine Tune", note: "Top speed up 8% per level, for everything you drive.", cost: [400, 1200, 3000] },
  grip: { name: "Sport Tires", note: "Grip up 15% per level. Tighter corners.", cost: [400, 1200, 3000] },
  tank: { name: "Boost Tank", note: "A bigger boost tank. Hold Shift to use it.", cost: [500, 1500, 3500] },
};
export const OUTFITS = [
  { id: "classic", name: "Classic Blue", price: 0, color: "#2563eb" },
  { id: "sunset", name: "Sunset Orange", price: 150, color: "#f97316" },
  { id: "mint", name: "Fresh Mint", price: 300, color: "#10b981" },
  { id: "courier", name: "Courier Cap", price: 500, color: "#2563eb", hat: "cap" },
  { id: "builder", name: "Hard Hat", price: 900, color: "#f59e0b", hat: "hard" },
  { id: "captain", name: "Captain", price: 1600, color: "#e2e8f0", hat: "captain" },
  { id: "tycoon", name: "Top Hat", price: 2500, color: "#7c3aed", hat: "top" },
  { id: "gold", name: "Golden Crown", price: 6000, color: "#fbbf24", hat: "crown" },
];
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** env: { g, st, world, level(), xpLine(), act: { buyVeh, drive, buyUp, buyProp, buyOutfit, wear, endDay }, available(i) } */
export function createShop(env) {
  const { g, st, world } = env;
  const shop = { open: false, tab: "veh", deal: null, card: null, note: "" };
  const TABS = [["veh", "Vehicles"], ["up", "Upgrades"], ["biz", "Businesses"], ["fit", "Outfits"], ["jobs", "Jobs"]];
  const item = (own, sw, title, lines, btn) => `<div class="bc-item${own ? " own" : ""}"><i style="background:${sw}"></i><div><h4>${esc(title)}</h4>${lines.map((l) => `<p>${l}</p>`).join("")}</div>${btn}</div>`;
  const buyBtn = (act, price, label = "Buy") => `<button class="bc-b alt" data-b="${act}"${st.cash < price ? " disabled" : ""}>${label} ${money(price)}</button>`;
  function body() {
    if (shop.deal) {
      const d = shop.deal;
      if (d.picked == null) return `<div class="bc-deal"><p>Two offers on the <b>${esc(d.name)}</b>. List price ${money(d.deal.list)}.</p><p>Pick the offer that costs you less.</p>
        <div class="row">${d.deal.offers.map((o, i) => `<button data-b="offer:${i}"><small>Offer ${i + 1}</small>${esc(o.label)}</button>`).join("")}</div>
        <button class="bc-b ghost" data-b="nodeal">Not now</button></div>`;
      const a = d.deal.offers[d.picked], b = d.deal.offers[1 - d.picked], best = d.picked === d.deal.best;
      return `<div class="bc-deal"><p><b>${esc(a.label)}</b> made it ${money(a.price)}. <b>${esc(b.label)}</b> made it ${money(b.price)}.</p>
        <p>${best ? `Best deal. You kept ${money(b.price - a.price)} extra.` : `It is yours, but the other offer was ${money(a.price - b.price)} cheaper.`}</p>
        <p>You paid ${money(a.price)} for the ${esc(d.name)}.</p><button class="bc-b" data-b="dealok">Nice</button></div>`;
    }
    if (shop.tab === "veh") return `<div class="bc-list">${BUYABLE.map((id) => { const v = VEH[id], own = st.owned.includes(id); return item(own, v.color, v.name, [esc(v.blurb), `Top speed ${Math.round(v.max * 3.2)} km/h${own ? " · <b>Owned</b>" : ""}`], own ? `<button class="bc-b" data-b="drive:${id}">${v.kind === "boat" ? "Send to dock" : "Drive"}</button>` : buyBtn("veh:" + id, v.price)); }).join("")}</div>`;
    if (shop.tab === "up") return `<div class="bc-list">${Object.entries(UPG).map(([k, u]) => { const lv = st.up[k]; return item(lv >= 3, "#fde047", `${u.name} (level ${lv} of 3)`, [esc(u.note)], lv >= 3 ? `<button class="bc-b" disabled>Maxed</button>` : buyBtn("up:" + k, u.cost[lv], "Upgrade")); }).join("")}</div>`;
    if (shop.tab === "biz") { const per = world.PROPS.filter((p) => st.props.includes(p.id)).reduce((s, p) => s + p.income, 0); return `<p style="margin:0 0 .6em;font-weight:800;color:#334155;font-size:clamp(11px,1.4cqw,16px)">Your businesses pay ${money(per)} for every minute you play.</p><div class="bc-list">${[...world.PROPS].sort((a, b) => a.price - b.price).map((p) => { const own = st.props.includes(p.id); return item(own, "#10b981", p.name, [esc(p.line), `Pays ${money(p.income)} a minute${own ? " · <b>Owned</b>" : ""}`], own ? `<button class="bc-b" disabled>Yours</button>` : buyBtn("biz:" + p.id, p.price)); }).join("")}</div>`; }
    if (shop.tab === "fit") return `<div class="bc-list">${OUTFITS.map((o) => { const own = st.outfits.includes(o.id), on = st.outfit === o.id; return item(on, o.color, o.name, [o.hat ? "Comes with a hat." : "A new color for Archie."], on ? `<button class="bc-b" disabled>Wearing</button>` : own ? `<button class="bc-b" data-b="wear:${o.id}">Wear</button>` : buyBtn("fit:" + o.id, o.price)); }).join("")}</div>`;
    return `<div class="bc-list">${MISSIONS.map((m, i) => { const n = st.done[m.id] || 0, open = env.available(i); return item(n > 0, n ? "#10b981" : open ? "#f59e0b" : "#cbd5e1", open ? m.name : "Locked job", [open ? `${KIND[m.kind]} · pays ${money(m.pay)} and up` : "Finish more jobs to unlock it.", n ? `<b>Done ${n} ${n === 1 ? "time" : "times"}</b>${st.times[m.id] ? ` · best ${st.times[m.id]} s` : ""}` : open ? "On the map now." : ""], ""); }).join("")}</div>`;
  }
  function paint() {
    if (!shop.card) return;
    shop.card.innerHTML = `<div class="bc-shop"><header><h2>Archie's Phone</h2><span>${esc(env.xpLine())}</span><b>${money(st.cash)}</b></header>
      ${shop.deal ? "" : `<div class="bc-tabs">${TABS.map(([id, n]) => `<button data-b="tab:${id}" class="${shop.tab === id ? "on" : ""}">${n}</button>`).join("")}</div>`}
      ${body()}
      ${shop.deal ? "" : `<div class="bc-foot"><button class="bc-b ghost" data-b="end">End day</button><button class="bc-b" data-b="close">Back to the city</button></div>`}</div>`;
  }
  function act(cmd) {
    const [a, id] = cmd.split(":");
    if (a === "tab") shop.tab = id;
    else if (a === "close") return shop.close();
    else if (a === "end") { shop.close(); return env.act.endDay(); }
    else if (a === "veh") { if (st.cash >= VEH[id].price) shop.deal = { kind: "veh", id, name: VEH[id].name, deal: makeDeal(VEH[id].price), picked: null }; }
    else if (a === "biz") { const p = world.PROPS.find((x) => x.id === id); if (st.cash >= p.price) shop.deal = { kind: "biz", id, name: p.name, deal: makeDeal(p.price), picked: null }; }
    else if (a === "offer") { const d = shop.deal; if (d && d.picked == null) { d.picked = Number(id); const price = d.deal.offers[d.picked].price, best = d.picked === d.deal.best; d.kind === "veh" ? env.act.buyVeh(d.id, price, best) : env.act.buyProp(d.id, price, best); } }
    else if (a === "nodeal" || a === "dealok") shop.deal = null;
    else if (a === "drive") { if (env.act.drive(id)) return shop.close(); }
    else if (a === "up") env.act.buyUp(id);
    else if (a === "fit") env.act.buyOutfit(id);
    else if (a === "wear") env.act.wear(id);
    paint();
  }
  shop.act = act;
  shop.show = (tab) => {
    if (tab) shop.tab = tab;
    shop.deal = null; shop.open = true;
    shop.card = g.panel("", "ak-wide");
    shop.card.addEventListener("click", (e) => { const b = e.target.closest("[data-b]"); if (b && !b.disabled) { e.stopPropagation(); act(b.dataset.b); } });
    paint();
  };
  shop.close = () => { if (shop.card && shop.card.isConnected) g.closePanel(); shop.card = null; shop.open = false; shop.deal = null; };
  /** Called every update while open: number keys pick an offer, B or E closes. Returns false once the panel is gone. */
  shop.tick = (keys) => {
    if (!shop.card || !shop.card.isConnected) { shop.card = null; shop.open = false; return false; }
    if (shop.deal && shop.deal.picked == null) { if (keys.pressed("Digit1", "Numpad1")) act("offer:0"); else if (keys.pressed("Digit2", "Numpad2")) act("offer:1"); }
    else if (shop.deal && keys.pressed("Enter", "Space", "KeyE")) act("dealok");
    else if (keys.pressed("KeyB", "KeyE")) shop.close();
    return shop.open;
  };
  shop.paint = paint;
  return shop;
}
