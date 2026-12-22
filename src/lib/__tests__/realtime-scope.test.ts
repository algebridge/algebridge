import assert from "node:assert/strict";
import { wantsLiveInbox, wantsLiveRing } from "../realtime-scope.ts";

const live = ["/messages", "/messages/abc-123", "/room/r1", "/games/play/hoop-duel", "/games/carts", "/games/night-shift", "/arena"];
const polled = [
  "/",
  "/learn",
  "/unit/linear-equations",
  "/review",
  "/games",
  "/games/cartsx",
  "/messagesx",
  "/room",
  "/profile",
  "/house",
  "/shop",
  null,
];

for (const p of live) assert.equal(wantsLiveInbox(p), true, `${p} should be live`);
for (const p of polled) assert.equal(wantsLiveInbox(p), false, `${p} should poll`);
assert.equal(wantsLiveRing("/learn", true), true, "staff ring live everywhere");
assert.equal(wantsLiveRing("/learn", false), false, "student ring off on lessons");
assert.equal(wantsLiveRing("/room/r1", false), true, "student ring live in rooms");
assert.equal(wantsLiveRing("/messages/x", false), true, "student ring live in messages");
console.log(`realtime-scope: ${live.length + polled.length} paths ok`);
