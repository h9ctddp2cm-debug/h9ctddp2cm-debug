# v154 Security / Safety Review — ready at once, no sentence that points at the patient

Date: 2026-12-07 · Marker `v154-20261207-instant-ready-no-blame`

## Request (therapist, 7 December, after a ward session)
- "Game should be updated and delete the sentence like 「偵測唔到」「太遠」「請定住」 cuz it's always
  the tracker's problem (and not patient's problem which makes the game so discouraging)".
- "Please automatically reset to ready to play mode for all levels (no delay please!!!) also please
  automatically set to 0 and quicker to sense the patient's hand please!!!"
- "also for level 3 and 4 always automatically set to 0 degrees instead of 「—」 in degrees, so that
  patient can play without any disturbances".

## Change
### Sentences removed (screen and voice)
- Tracking prompts T1–T9 are all deleted (T1–T6, T8 first; T7, T9 after the therapist's review) with their translations: hand not seen, shoulder not
  seen, too close, too far, use the other hand, keep the hand still, ask the therapist. The
  conditions that produced them are deleted as well, so no chip and no voice can come from a hand
  or shoulder the camera cannot follow.
- T7 "鏡頭重新連接緊，等一等。" and T9 "見到喇，繼續。" were kept in the first draft. The therapist
  reviewed it and asked for them to go as well ("都唔使"). `TRACK_PROMPTS` is now empty and
  `trackPromptStep` always returns no chip and no sentence. A stopped camera picture is still
  recovered by the watchdog (unchanged); the patient is simply not told.
- Cooking: the lower-right label no longer changes to "請將手入鏡"; the step label stays.
- Calibration page (patient play): "尚未偵測 · 未見到手，請將患手放入畫面", "請保持距離", "請回到原位",
  "請只讓患手入鏡" are replaced by "鏡頭對緊…" / "鏡頭重新連接緊…". One note for the therapist stays
  in brackets: the left/right check can be switched off. The "start anyway" button appears after
  3 s instead of 10 s.

### Level 3 / 4 (patient play only)
- The first camera frame that shows the selected arm is the posture reference and the 0°. There is
  no 6-frame posture step and no 8-frame hold-still step. The game phase starts at "lift".
- The reading shows 0° before the first frame and keeps the last figure when the arm is not seen.
  It never shows "—".
- If the arm was not fully down on that first frame, the 0° follows the arm down: five frames in
  a row below the current 0°, with a median at least 2° lower. It never moves up.
- A changed sitting posture is taken as the new posture. A trunk lean is recorded
  (`compensation = 'trunk-lean'`) and play continues. Neither pauses the game.
- A late camera frame or a frame without the arm keeps the count, the peak and a hold in progress.
- Landmark visibility floor for shoulder, elbow and the other shoulder: 0.35 → 0.20.

### Level 5 / 6
- A hand that reappears far from where it was: 0.4 s → 0.2 s before it is followed.
- A single hand at an unexpected size: 1 s → 0.3 s.
- A single hand labelled as the other side but back where the followed hand was: followed at once
  (was 1 s).
- Two or more hands, none passing the label rule: if exactly one is not clearly the other side
  (≥ 0.80), it is followed.
- Level 6: ready 0.1 s after the hand reaches the item (flowers / peg 0.7 s, cards / mahjong 0.3 s
  before).

## Not stricter
- No threshold, hold time or confirmation time was raised. Every change shortens a wait, lowers a
  floor or removes a pause.
- Unchanged: confidences 0.20 / 0.18 / 0.18, `numHands:2`, `runningMode:"VIDEO"`, 1000/30 ms work
  interval, 1600 px canvas limit, `PREP_OPEN_MS`, `GRASP_HOLD_MS`, `DROP_DWELL_MS`,
  `CONTACT_GRACE_MS`, the 180 ms gesture confirmation, `LEVEL5_RESTING_FIST_MS`,
  `LEVEL6_SQUEEZED_PICK_MS`, `LEVEL6_AUTO_PLACE_MS`, the 1.5 s detection-lost grace, the v147
  subject lock, peg and chopsticks rules. Level 5 / 6 keep no smoothing. Level 6 chopsticks stays
  `gameType:'dwell'`.
- The other flow keeps its measured start, its pauses, the 0.35 floor, the "—"
  reading and its calibration wording. Tests assert each of these.

## Third batch (same day): a wrong placement is answered with encouragement
Therapist: "do not let the patient feel the game is hard", "change it to 繼續加油 / 繼續努力",
"smooth and positive for ataxic, slow-response and fair eye-hand-coordination stroke patients".
Patient play only; the other flow is unchanged.
- Wrong placement: no low buzzer, no big "✕". One cheering line in the middle of the screen
  (`#keepGoingOverlay`, "繼續加油！" / "繼續努力！" in turn, about 1.2 s), also read aloud.
- No 3 points taken away (four places). The count of wrong placements is still kept in the
  background, so the therapist's numbers do not change.
- Five wrong placements in a row no longer pause the game with the "慢慢來" screen.
- Fridge collision / out of bounds and a wrong rack (already without a points loss): the buzzer
  and cross are replaced by the cheering line as well.
- Wrong colour basket, wrong card suit: the voice reads only the cheering line (one sentence at
  a time); "背心放去藍色籃。" / "要揀紅心。" are no longer read. The patient screen never showed
  that line (the instruction panel is hidden there), so after a wrong placement the game no
  longer says where the item goes. The big suit label and the basket colours are unchanged.
- A let-go outside the planter (flowers) or outside every basket (basket sorting) is treated as
  the camera losing the hand, not as a mistake: the item goes back quietly — no "try again", no
  count, no points, no voice.
- Reviewed and left as they are: the 30 s carrying safety pause (`MAX_HOLD_MS`), the session
  countdown, and no cursor smoothing in Level 5 / 6.
- Nothing is stricter: pick-up, put-down, areas and time thresholds are untouched.
- Safety note: with no pause after five wrong placements the game no longer re-explains the
  rule by itself; the therapist has to notice a patient who does not understand the rule.

## Safety and clinical trade-offs (for the therapist to decide)
- Compensation is no longer stopped in Level 3 / 4 patient play. Leaning the trunk or shifting in
  the chair does not pause the game. The angle is still taken against the trunk line when the hips
  are in view, so a lean does not by itself make the lift read higher, but the game will not ask
  for it to be corrected. The therapist has to watch for it.
- The Level 3 / 4 figure is less exact as a measurement. The 0° is taken from one frame and can
  move down later; a wrong low reading that lasts five frames lowers the 0° for the rest of the
  round, and lifts then read higher than they are. This only ever makes the target easier.
- With the 0.20 floor a poorly lit or half-hidden arm is followed instead of ignored; its position
  can be less accurate.
- Level 5 / 6: the game is more willing to follow a hand whose left/right label is unclear. If a
  helper's hand has an unclear label while the patient's other hand is clearly labelled, the
  helper's hand can be followed. The 1 s wait is kept for a single hand that is clearly the other
  side and away from the last position, so the cursor does not jump to the patient's good hand.
- Level 6 peg: a hand first seen already squeezing on the garment (game start, or after the
  camera lost the hand) is now prepared within 0.1 s, before the squeeze is confirmed (0.18 s), and
  then picks the garment up. A hand whose squeeze was seen before it arrived still does not pick up
  by itself. Flowers confirm the squeeze sooner than 0.1 s of staying, so flowers keep the old rule
  (a hand that only ever squeezed picks nothing up).
- No physical-safety pause was removed: the long-carry rest pause and the rest button are untouched.

## Privacy / security
- No new permission, network destination, storage key, image, sound or dependency.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
- Test-only addition `secondHandConfidence` lives in the test object that is removed from the
  public build. Test hooks `trackHandCondition` / `trackPoseCondition` are deleted.

## Bug found by the tests while making this change
- Cooking read `TRACK_PROMPTS.T1` when no hand was seen. With T1 deleted this threw an error on
  every frame without a hand. Fixed before any commit; a test now plays 20 s without a hand in six
  games and requires no page error.

## Verification
- Node tests, two groups: group 1 — 297 (294 pass, 3 long-standing skips, 0 fail); group 2 — 773,
  all pass. The first full run had 6 failures in older tests that pinned the previous rules and 1
  that read a stale `dist`; they were updated or rebuilt and the whole suite was run again.
- `tools/checkjs.sh`, `node --check service-worker.js localization.js`, `git diff --check`,
  `./scripts/build-dist.sh`: pass. `__qa` count in `dist`: 0. Wording check: only
  `dist/public/localization.js`.
- After T7 / T9 were removed: the two affected test files (43 tests) pass and the checks and
  build were repeated.
  The whole suite was then run again: group 1 — 297 (294 pass, 3 skips, 0 fail); group 2 — 771,
  all pass (the v148 file has 2 tests fewer).
- New: `tests/v154-instant-ready-no-blame.test.mjs` (17, now 21 with the third batch). Updated: v77, v96, v98, v99, v107, v121,
  v136, v140, v148, `level67-interactions`, `shoulder-flexion-levels`.
- Side-by-side with v153 on simulated input (1413×653): Level 3 start "—" → 0°; first arm frame
  "—" (phase `anchor`) → 0° (ready, phase `outward`); elbow hidden after a 52° lift "—" → 52°;
  Level 6 flowers and cooking, 9 s without a hand: chip and spoken sentence → nothing; cooking label
  "請將手入鏡" → step label; calibration reset line. No page error in either version.
- QA sheet: `ych_rehab_qa_artifacts/v154/v154-qa-instant-ready-no-blame.jpg`.

- Third batch, whole suite again: group 1 — 297 (294 pass, 3 long-standing skips, 0 fail);
  group 2 — 775: 774 pass, 1 fail (`tests/v146-plain-instructions.test.mjs`, the cards test still
  required the spoken reminder). That test was changed to the new rule and its file rerun: 11 of
  11 pass. After that only two code comments and the documents changed; the v154 and v146 files
  and the checks were rerun, not the whole suite.
- Third batch, side by side with v153 on simulated input: Level 5 dim sum wrong plate — cross and
  10 → 7 points → "繼續加油！" (read aloud), still 10 points; Level 5 baskets wrong colour — cross
  and a spoken correction → "繼續加油！"; Level 6 flowers let go away from the planter — 1 wrong
  counted and a spoken sentence → nothing counted, nothing said. No page error.
  QA sheet: `ych_rehab_qa_artifacts/v154/v154-qa-keep-going.jpg`.

## Fourth batch — names on two settings cards
- Text only. Level 5 dim sum card: "原本玩法" → "點心分類" (still the default), "茶樓" → "飲茶".
  Level 5 laundry card: "同色衫籃" → "衣物分類" (still the default), "洗衫晾衫" → "洗衫".
  Level 6 chopsticks uses the same dim sum card and keeps "原本玩法" / "茶樓";
  `renderDimsumServeSettings` writes the names with `textContent` from two fixed tables.
- No new input, storage, network request, permission or third-party code. Defaults, detection
  and scoring are untouched. The rules-page titles ("洗衫晾衫", "茶樓飲茶") are unchanged.
- Checked in a browser at 1413×653: the three cards, the preview text after each choice, no page
  error. QA sheet: `ych_rehab_qa_artifacts/v154/v154-qa-level5-names.jpg`.
- After the rename dist was rebuilt and the whole suite rerun: group one 297 (294 pass, 3 long-standing
  skips, 0 fail); group two 776, all pass. `tools/checkjs.sh`, `node --check`, `git diff --check`
  and the two dist guards pass.

## Fifth batch — names only on the two play cards
- Text only. The small description lines and the "（預設）" tag are removed from the Level 5 dim sum,
  Level 5 laundry and Level 6 chopsticks cards. Level 6 chopsticks: "原本玩法" → "夾點心".
- The starting choice is unchanged (`dimsumServe:false`, `laundry5Story:false`). No new input,
  storage, network request, permission or third-party code.
- Checked in a browser at 1413×653, no page error. QA sheet (retaken):
  `ych_rehab_qa_artifacts/v154/v154-qa-level5-names.jpg`.
- After this batch dist was rebuilt and the whole suite rerun: group one 297 (294 pass, 3
  long-standing skips, 0 fail); group two 776, all pass.
- Sixth batch, one word: on the Level 5 laundry card the second choice is named "晾衫" (the card
  heading is "洗衫"), so the card reads "衣物分類" / "晾衫". After this word change the three
  affected test files were rerun (63 pass) with the usual checks and guards; the whole suite was
  not rerun again.

## Seventh batch — card headings
- Text only: the two card headings read "點心" and "洗衫" (the word "玩法" is removed).
- The three affected test files were rerun (63 pass) with the usual checks and guards. The whole
  suite was last run after the fifth batch and is to be run once more before release.

## Eighth batch — final names and order from the therapist
- Text and button order only. Level 5 dim sum: "飲茶" / "點心分類". Level 5 laundry: "晾衫" /
  "衣物分類". Level 6 chopsticks: "飲茶" / "夾點心". The starting choice is unchanged.
- The three affected test files were rerun (63 pass) with the usual checks and guards. The whole
  suite is to be run once more before release.

## Before release
- On the final tree dist was rebuilt and the whole suite rerun: group one 297 (294 pass, 3
  long-standing skips, 0 fail); group two 776, all pass. Both dist guards pass.

## Not verified
- Simulated camera input only. No real camera, no real patient, no ward tablet, no department
  computer or TV.
- Whether sensing feels quicker on the department computer is not known. The waits removed here
  are logic waits. If the delay the patient met comes from the computer's frame rate, this change
  will not remove it; the `?perf=1` reading from that computer is needed to tell.
- The first-frame 0° was not tried with a patient who starts with the arm on a table or a pillow.
- The calibration lines shown once the camera is running were checked by source and by calling
  `calibNotDetectedText` directly, not with a camera picture.
- Level 5 has no before/after picture: in the simulation v153 showed no chip there either.
