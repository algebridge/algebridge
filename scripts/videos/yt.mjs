// Video research for lesson videos. Not shipped with the app.
//   node scripts/videos/yt.mjs search "slope from two points khan academy"
//   node scripts/videos/yt.mjs check <id>        oEmbed author/title, embeddable, length
//   node scripts/videos/yt.mjs transcript <id>   timed transcript as "m:ss text" lines
const [cmd, arg] = process.argv.slice(2);
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

async function search(q) {
  const r = await fetch("https://www.youtube.com/youtubei/v1/search?prettyPrint=false", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": UA },
    body: JSON.stringify({ context: { client: { clientName: "WEB", clientVersion: "2.20240601.00.00", hl: "en", gl: "US" } }, query: q }),
  });
  const j = await r.json();
  const out = [];
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    if (o.videoRenderer) {
      const v = o.videoRenderer;
      out.push(`${v.videoId}  ${v.lengthText?.simpleText ?? "?"}  ${v.ownerText?.runs?.[0]?.text ?? "?"}  |  ${v.title?.runs?.map((x) => x.text).join("") ?? ""}`);
      return;
    }
    for (const k in o) walk(o[k]);
  };
  walk(j);
  console.log(out.slice(0, 15).join("\n") || "no results");
}

async function player(id) {
  const r = await fetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
    method: "POST",
    headers: { "content-type": "application/json", "user-agent": "com.google.android.youtube/19.09.37 (Linux; U; Android 14) gzip" },
    body: JSON.stringify({ context: { client: { clientName: "ANDROID", clientVersion: "19.09.37", androidSdkVersion: 34, hl: "en", gl: "US" } }, videoId: id }),
  });
  return r.json();
}

async function check(id) {
  const o = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
  const oe = o.ok ? await o.json() : null;
  const page = await (await fetch(`https://www.youtube.com/watch?v=${id}`, { headers: { "user-agent": UA, "accept-language": "en" } })).text();
  const embed = /"playableInEmbed":true/.test(page);
  const len = Number(page.match(/"lengthSeconds":"(\d+)"/)?.[1] ?? 0);
  console.log(JSON.stringify({ id, oembed: o.status, title: oe?.title, author: oe?.author_name, playableInEmbed: embed, lengthSeconds: len, duration: `${Math.floor(len / 60)}:${String(len % 60).padStart(2, "0")}` }));
}

async function transcript(id) {
  const p = await player(id);
  const tracks = p?.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? [];
  const t = tracks.find((x) => x.languageCode === "en" && !x.kind) ?? tracks.find((x) => x.languageCode?.startsWith("en")) ?? tracks[0];
  if (!t) return console.log("no transcript");
  const xml = await (await fetch(t.baseUrl.replace(/&fmt=[^&]*/, "") + "&fmt=json3")).text();
  let j;
  try { j = JSON.parse(xml); } catch { return console.log("transcript unreadable"); }
  const lines = [];
  let bucket = -1, buf = [];
  for (const e of j.events ?? []) {
    const text = (e.segs ?? []).map((s) => s.utf8).join("").replace(/\s+/g, " ").trim();
    if (!text) continue;
    const b = Math.floor((e.tStartMs ?? 0) / 30000);
    if (b !== bucket && buf.length) { lines.push(`${Math.floor(bucket * 30 / 60)}:${String((bucket * 30) % 60).padStart(2, "0")} ${buf.join(" ")}`); buf = []; }
    bucket = b; buf.push(text);
  }
  if (buf.length) lines.push(`${Math.floor(bucket * 30 / 60)}:${String((bucket * 30) % 60).padStart(2, "0")} ${buf.join(" ")}`);
  console.log(lines.join("\n"));
}

if (cmd === "search") await search(arg);
else if (cmd === "check") await check(arg);
else if (cmd === "transcript") await transcript(arg);
else console.log("usage: search <query> | check <id> | transcript <id>");
