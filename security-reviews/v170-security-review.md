# v170 Security / Safety Review — Level 3 / 4: a rest of 20 or 30 seconds after every 10 lifts

Date: 2026-12-13 · Marker `v170-20261213-shoulder-rest`

## Request (therapist, 13 December)
- 「請加在所有level 3及level 4遊戲」
- 「所有都是休息30秒」
- 「要大大隻字寫「休息30秒」」
- 「然後有倒計時」
- 「可選預先選休息20或30秒」

## Change (public game, Level 3 / 4, all nine themes)
- After every 10 real lifts (`SHOULDER_REST_EVERY_REPS`) the game rests. A real lift is an arm that comes up to the target from below, or an arm still held up when the picture ends (the v137 rule). The count is separate from the number shown as 完成次數.
- A large card in the middle of the screen:「休息 30 秒」and a large countdown. Spoken once at the start (「休息三十秒，放低隻手。」) and once at the end (「休息完，繼續。」), then the current instruction is read again.
- Settings page: a new card「每 10 下休息」with 20 秒 / 30 秒, 30 by default. It shows only after a Level 3 / 4 game is chosen.
- The rest waits until the picture or story scene of the tenth lift has ended.
- During the rest the shoulder controller receives no new frame, so its state stays as it was and a lift is not counted. The picture stays at the start position.
- The rest counts inside the game time. The countdown stops while「暫停／休息」is on. No rest starts with less than 60 seconds left.
- Christmas tree, Level 3 / 4: the dancing character is the rest. It now comes after every 10 lifts (before: every two minutes of play) and lasts the chosen time, with the same card and countdown. One tree takes 10 lifts; when the tenth lift finishes the tree, the celebration plays first, the character dances in front of the finished tree, and then the next tree starts.
- Christmas tree, Level 3 / 4: a lift made while the character dances no longer adds to 完成次數 (before: it added a point but hung nothing). A lift that is still waiting for its count when the dance starts is counted first.

## Not changed
- No detection threshold, timing or area. `shoulder-flexion-controller.js` is untouched.
- Level 5 / 6, including the Christmas tree there (dance every two minutes, 30 seconds).
- The other flow.
- Scoring outside the rest.

## Security / privacy
- No new file, request, storage, permission or dependency.
- One new setting (two buttons); the value is kept in memory only, like the other settings.
- New test-only helpers in the QA object (`shoulderRest`), removed from the public build.

## Safety / clinical
- Nothing is stricter. The rest only pauses counting; it never takes a point away.
- The numbers (10 lifts, 20 / 30 seconds) were set by the therapist. There is no single evidence-based figure.
- Trade-off: a player who keeps lifting during the rest sees no count for those lifts. The card and the voice say to put the hand down.
- The count shown as 完成次數 can run ahead of the real lifts (v137 bonus on the way down from a high lift), so it may read more than 10 at the first rest.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v170-shoulder-rest.test.mjs` (22 tests). Three older test files follow the new rule (settings card list; Christmas tree dance rule by level; one source-text check).
- Real browser (Chromium, simulated movement, 1413×653 and tablet landscape / portrait): all nine themes rest after the tenth lift and carry on after the countdown; 20 seconds when chosen; the countdown stops while paused; no rest in the last minute; a lift during the rest is not counted; English shows "Rest 30 seconds".
- Christmas tree: tenth lift finishes the tree → celebration → card and countdown in front of the finished tree → next tree. A lift during the dance adds nothing (the same simulation added 2 in v169). An arm still up when the dance starts is counted once when it comes down; no repeated points when it is held up throughout.
- Limits: simulated movement only. Not yet tried with a real person and camera. The rest screen has no scenario video yet (source undecided).
- Full run recorded in `progress.md`.
