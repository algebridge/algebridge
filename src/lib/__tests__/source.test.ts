// npm run test:source
import { browserLang } from "../lang.ts";
import {
  captureLanding,
  describeSource,
  INVITE_KEY,
  readLanding,
  SOURCE_KEY,
  storedInvite,
  storedSource,
  trafficLabel,
} from "../source.ts";

let fails = 0;
function ok(cond: boolean, name: string) {
  console.log(`${cond ? "ok  " : "FAIL"} ${name}`);
  if (!cond) fails++;
}

const mem = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
  key: () => null,
  length: 0,
};

const own = "learn.algebridge.org";
const land = (search: string, referrer = "") => readLanding({ search, referrer, ownHost: own });

ok(land("", "https://lm.facebook.com/l.php?u=x").label === "facebook.com", "Messenger's link shim counts as facebook.com");
ok(land("", "https://www.google.com/").label === "google.com", "google");
ok(land("", "https://learn.algebridge.org/games").label === null, "own site says nothing");
ok(land("?ref=FB-Parent").label === "ref.fb-parent", "tag lowercased");
ok(land("?ref=bad tag!").label === null, "junk tag dropped");
ok(land("?r=ab12cd34&ref=x").label === "ref.invite" && land("?r=ab12cd34").invite === "ab12cd34", "invite wins and keeps its code");
ok(land("?r=no").invite === null, "short code dropped");
ok(land("?from=facebook.com", "https://algebridge.org/").label === "facebook.com", "home page passes its visitor's source");
ok(land("?from=direct", "https://algebridge.org/").label === "algebridge.org", "a direct home visit counts as the home page");
ok(trafficLabel("?ref=ig-bio") === "ref.ig-bio" && trafficLabel("") === null, "traffic uses tags only");

mem.clear();
captureLanding({ search: "", referrer: "", ownHost: own }, false, 1000);
ok(storedSource() === "direct", "first visit with nothing: direct");
captureLanding({ search: "?ref=fb-parent", referrer: "", ownHost: own }, false, 2000);
ok(storedSource() === "ref.fb-parent", "a real source replaces direct");
captureLanding({ search: "", referrer: "https://google.com/", ownHost: own }, false, 3000);
ok(storedSource() === "ref.fb-parent", "the first real source stays");

mem.clear();
captureLanding({ search: "?r=ab12cd34", referrer: "", ownHost: own }, true, 0);
ok(storedSource() === null && mem.has(INVITE_KEY) && !mem.has(SOURCE_KEY), "privacy signal: invite kept, source kept nowhere");
ok(storedInvite(10 * 864e5) === "ab12cd34", "invite good for 30 days");
ok(storedInvite(31 * 864e5) === null, "invite expires");

ok(describeSource("ref.invite") === "A friend's invite" && describeSource("ref.fb") === "Tagged link: fb", "admin names");
ok(browserLang(["uk-UA", "en-US"]) === "uk", "Ukrainian browser suggests Ukrainian");
ok(browserLang(["en-US", "es"]) === null, "English first: nothing to suggest");
ok(browserLang(["de-DE", "es-MX"]) === "es", "skips languages the app lacks");

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
