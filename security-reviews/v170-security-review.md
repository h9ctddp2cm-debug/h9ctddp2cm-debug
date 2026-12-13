# v170 Security / Safety Review — Level 3 / 4: a rest of 20 or 30 seconds after every 10 lifts

Date: 2026-12-13 · Marker `v170-20261213-shoulder-rest`

## Request (therapist, 13 December)
- 「請加在所有level 3及level 4遊戲」
- 「所有都是休息30秒」
- 「要大大隻字寫「休息30秒」」
- 「然後有倒計時」
- 「可選預先選休息20或30秒」
- (14 December, before any release) 「休息要綠色字，然後每一秒要倒數「00:30」「00:29」「00:28」…」, and a cartoon of one of three department therapists pops up holding a 休息 board.
- (14 December, before any release) 「然後左上的所有設定該隱藏在「⚙️」的符號，按它才會顯示」, then clarified with a photo of the top-right buttons:「我意思是講這些都收納在「⚙️」」and「「完成次數、時間、現在/目標」不要隱藏」
- (14 December, before any release) Level 3 keeps 10 lifts; Level 4:「可選10或15」

## Change (public game, Level 3 / 4, all nine themes)
- After every 10 real lifts (`SHOULDER_REST_EVERY_REPS`) the game rests. A real lift is an arm that comes up to the target from below, or an arm still held up when the picture ends (the v137 rule). The count is separate from the number shown as 完成次數.
- A large card in the middle of the screen:「休息 30 秒」and a large countdown. Spoken once at the start (「休息三十秒，放低隻手。」) and once at the end (「休息完，繼續。」), then the current instruction is read again.
- Settings page: a new card「每 10 下休息」with 20 秒 / 30 秒, 30 by default. It shows only after a Level 3 / 4 game is chosen.
- The rest waits until the picture or story scene of the tenth lift has ended.
- During the rest the shoulder controller receives no new frame, so its state stays as it was and a lift is not counted. The picture stays at the start position.
- The rest counts inside the game time. The countdown stops while「暫停／休息」is on. No rest starts with less than 60 seconds left.
- Christmas tree, Level 3 / 4: the dancing character is the rest. It now comes after every 10 lifts (before: every two minutes of play) and lasts the chosen time, with the same card and countdown. One tree takes 10 lifts; when the tenth lift finishes the tree, the celebration plays first, the character dances in front of the finished tree, and then the next tree starts.
- Christmas tree, Level 3 / 4: a lift made while the character dances no longer adds to 完成次數 (before: it added a point but hung nothing). A lift that is still waiting for its count when the dance starts is counted first.
- 14 December: the words and the countdown are green (`#15803d`). The countdown is written as a clock, 「00:30」→「00:29」→ …, one step every second, each character at a fixed width.
- 14 December: a cartoon pops up from the bottom edge in 0.6 seconds holding a board, moves gently, and goes back down in the last half second. Three pictures take turns (first rest, second rest, third rest, then round again). The word on the board (休息 / Rest) is written by the page. Landscape: the cartoon stands to the right of the card. Portrait: under the card; on an upright phone it stands to the left of the small camera picture. The card keeps clear of the small angle tag at the top left.
- The Christmas tree keeps its own dancing character (no therapist cartoon); its card has the same green words and clock.
- 14 December: Level 3 rests after every 10 lifts (fixed). Level 4 rests after every 15 lifts by default; the same settings card has one more row, 10 下 / 15 下, shown on Level 4 only. The card title follows the choice (每 10 下休息 / 每 15 下休息). On the Level 4 Christmas tree (10 lifts a tree) a rest after 15 lifts comes in the middle of the second tree, and the tree carries on afterwards.
- 14 December: a gear button as the last button of the top-right row of the game screen (`#btnControlsGear`, 58×58 px; 52×56 px on an upright phone). At the start of every game only the gear shows at the top right. One press shows the row (music, back, selfie where it applies, pause / rest, stop) and the language button; another press hides them again. 完成次數, 時間 and the 現在／目標 tag at the top left always show, as in v169. It applies to every Level 3–6 game; the other flow has no gear and keeps every button in view. It only shows or hides (a CSS class and one attribute on `<html>`); counting, timing and detection are the same either way. On an upright tablet the language button sits a little higher so it no longer lies over the row. (A first attempt hid the top-left count and time instead; that was a misreading and was undone before any release.)

## Not changed
- No detection threshold, timing or area. `shoulder-flexion-controller.js` is untouched.
- Level 5 / 6, including the Christmas tree there (dance every two minutes, 30 seconds).
- The other flow.
- Scoring outside the rest.

## Security / privacy
- Three new picture files, `img/rest/therapist1.png`, `therapist2.png`, `therapist3.png` (about 200 KB each, transparent background). They are new computer-drawn cartoons based on the department cartoons already on the site. They are drawings, not photographs, and the file names carry no personal name. Loaded from the same site when a Level 3 / 4 game starts, and kept by the offline cache like every other picture.
- No new outside request, storage, permission or dependency.
- The overlay reads the on-screen position of two existing elements (the small camera picture and the angle tag) to keep clear of them. Nothing is stored or sent.
- One new setting (two buttons); the value is kept in memory only, like the other settings.
- New test-only helpers in the QA object (`shoulderRest`), removed from the public build.

## Safety / clinical
- Nothing is stricter. The rest only pauses counting; it never takes a point away.
- The numbers (10 lifts on Level 3, 10 or 15 on Level 4, 20 / 30 seconds) were set by the therapist. There is no single evidence-based figure; no study compares these set sizes directly.
- Trade-off: a player who keeps lifting during the rest sees no count for those lifts. The card and the voice say to put the hand down.
- The count shown as 完成次數 can run ahead of the real lifts (v137 bonus on the way down from a high lift), so it may read more than 10 at the first rest.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.
- The cartoon is a likeness of staff. The therapist asked for it; she should confirm with the two colleagues that they are content to appear.
- If a picture has not loaded, the card and the clock still show; the rest itself does not depend on the picture.
- Gear button: 停止 and 暫停／休息 now take two presses (gear first). The carry-on button on the rest screen, the stop dialog and the timed rest are not behind the gear. A person who cannot find the buttons can still leave by closing the page; nothing is recorded or sent either way. The button has a written label for screen readers (顯示或隱藏按鈕 / Show or hide buttons) and `aria-expanded`. The therapist should confirm at the bedside that two presses to stop is acceptable.

## Verification
- New `tests/v170-shoulder-rest.test.mjs` (29 tests, two of them for the gear button: only the gear at the top right at the start, the row and the language button after a press, count / time / angle tag always showing, nothing overlapping and everything inside the screen at 1413×653, 390×844, 820×1180 and 1180×820, closed again at the next game, the selfie button included in Level 5, pause / rest and back working once opened). Four older test files follow the new rules (settings card list; seven buttons in the row; Christmas tree dance rule by level; one source-text check).
- Real browser (Chromium, simulated movement, 1413×653 and tablet landscape / portrait): all nine themes rest after the tenth lift and carry on after the countdown; 20 seconds when chosen; the countdown stops while paused; no rest in the last minute; a lift during the rest is not counted; English shows "Rest 30 seconds".
- Christmas tree: tenth lift finishes the tree → celebration → card and countdown in front of the finished tree → next tree. A lift during the dance adds nothing (the same simulation added 2 in v169). An arm still up when the dance starts is counted once when it comes down; no repeated points when it is held up throughout.
- Limits: simulated movement only. Not yet tried with a real person and camera. The rest screen has no scenario video yet (source undecided).
- Full run recorded in `progress.md`.
