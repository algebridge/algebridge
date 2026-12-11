import assert from "node:assert/strict";
import { wantsLiveInbox } from "../realtime-scope.ts";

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
  null,
];

for (const p of live) assert.equal(wantsLiveInbox(p), true, `${p} should be live`);
for (const p of polled) assert.equal(wantsLiveInbox(p), false, `${p} should poll`);
console.log(`realtime-scope: ${live.length + polled.length} paths ok`);
