# v150 Security / Safety Review — Christmas tree game for Level 6 (pinch with a tool in the hand)

Date: 2026-12-01 · Marker `v150-20261201-level6-tree`

## Change
1. "Decorate the Christmas tree" is now also offered in Level 6 (`LEVEL6_TASKS.xmastree`,
   `gameType:'pinch'`). It is the seasonal first card of the Level 6 list and disappears with the
   existing home-page season switch (`fthue.xmasSeason.v149`), like the Level 3 / 4 / 5 versions.
2. How it is played. The patient holds therapy tongs or a finger exerciser in the affected hand.
   - Pinch on the decoration lying on the table to pick it up, and keep pinching.
   - Carry it onto the tree. Anywhere on the tree counts and there is no lit spot. After 0.4 s on
     the tree it hangs by itself; letting go on the tree hangs it as well.
   - A pinch without carrying never hangs anything: after the pick-up the hand has to travel about
     15 % of the short side of the screen before the 0.4 s can count (`XMAS6_CARRY_FRAC`).
   - Letting go away from the tree is not a mistake. Under 0.5 s it is ignored
     (`XMAS6_DROP_OUTSIDE_MS`); longer and the decoration stays where it was let go, to be pinched
     again from there. No sound, no penalty, no "wrong" message.
   - A hand that is still pinching after a hang can pick the next decoration up simply by resting
     on it (0.3 s still, 0.9 s while moving), so the patient is not forced to let go between
     decorations. This does not happen while the hand is still on the tree.
   - Ten decorations per tree in the same four stages as the other levels. The 15 s automatic hang
     is kept.
3. Rest. After every stage the game says「放鬆隻手，休息一陣。」and stays quiet for five seconds
   (`XMAS6_REST_MS`). After the last stage the same sentence follows the finish line and the speech
   bubble changes to it. The two-minute dance break says「休息一陣，放鬆隻手。」in this level.
4. Words (simplified on the therapist's instruction). Only two short lines on screen and in
   speech: before the pick-up「攞燈飾」("pick up the lights"), after it「掛燈飾」("hang the
   lights"); the other decorations follow the same pattern (「攞飾物／禮物／星星／大星星」→
   「掛…」). There is no third line while the decoration waits on the tree. The rules page shows the
   same two lines. The calibration page asks the patient to bring the hand "holding the tongs or
   finger exerciser" into view and to let go and pinch a few times. English entries were added for
   every new sentence.
5. Praise voices (therapist's instruction: more excited, and not always a woman's voice). The 13
   short praise lines used by all games are now played from small pre-made voice clips,
   `audio/praise/{m,f}_00..12.mp3` (24 files, about 255 KB in total), one male and one female
   voice taking turns, starting with the male one; Santa's line is always the male voice.
   - After listening to a sample the therapist did not want the male voice for two lines
     (「夠晒力！」and「師傅級喎！」). Those two male clips were deleted; the two lines are always
     spoken by the female voice and the page never requests the deleted files
     (`PRAISE_VOICE_SKIP`).
   - The clips are machine-generated synthetic voices. No real person's voice was captured, and
     no voice was cloned or imitates a specific person.
   - They are loaded from the same site with `fetch` and played through the already unlocked
     audio context, exactly like the existing bowling cheer clip, and they are part of the offline
     asset list.
   - While a clip plays it is registered in the same speech-priority state as before, so praise
     still never interrupts an instruction, an instruction stops a praise clip at once, and the
     soft background music still turns down.
   - Fallback: if a clip is not loaded, sound is not unlocked, the page is in English, or the
     sentence is a longer one, the device voice reads it as before, now a little higher and
     quicker for praise only (pitch 1.25, rate 0.95; English rate 1.0). Instruction speech is
     unchanged. Loading is tried at most twice per page load.

## Safety / privacy
- The page does not identify the physical tool and does not measure grip or pinch strength. It
  reads the same pinch / let-go signal from the hand landmarks that the clothes-peg game already
  uses (`isLevel6RealToolTask()` now covers the peg task and this one). No clinical measurement is
  shown or stored.
- Nothing is stricter for any existing game. No detection threshold, confidence, dwell constant or
  scoring rule was edited: `PREP_OPEN_MS`, `GRASP_HOLD_MS`, `DROP_DWELL_MS`, `CONTACT_GRACE_MS`,
  `LEVEL6_AUTO_PLACE_MS`, `numHands:2`, confidences 0.20 / 0.18 / 0.18, `runningMode:"VIDEO"`, the
  work interval and the canvas limit are untouched; Levels 5 / 6 still have no smoothing; Level 6
  chopsticks stays `gameType:'dwell'`; the peg game logic is unchanged.
- The new rules apply only when this game is running (`isXmas6Game()`), and inside it they add
  ways to succeed (automatic hang while pinching, pick-up from a resting pinching hand). The two
  guards — "the hand must have carried it" and "half a second before a mid-air let-go counts" —
  only prevent an accidental result; neither produces a failure, a sound or a lost point.
- Level 3 / 4 trees are exactly as in v149. The Level 5 tree changes wording only, at the
  therapist's request: the banner reads「攞…」then「掛…」, the stage line is「攞…。」, and the rules
  page has two lines. What is spoken for each decoration is the same as in v149. Level 5
  still needs an open hand to hang, so the banner at the tree reads「打開隻手，掛…」,「打開隻手」
  is still spoken there, and
  「揸拳頭」is still spoken when an open hand rests on a decoration. Pick-up, release, the float
  back to the table, the 15-second automatic hang, the single rest and the finish scene are
  unchanged.
- Loudness: both voices were levelled to the same measured loudness (about −16.5 LUFS) with peaks
  limited to −1 dB, and play at gain 1.0; they cannot be louder than a full-scale system sound.
- Fatigue and frustration: sustained pinching is followed by a spoken prompt to relax and five
  quiet seconds after every stage; 15 s automatic hang; positive feedback only; one instruction at
  a time.
- Hand lost by the camera while holding: the decoration stays held and nothing is hung while the
  hand is missing.
- Privacy / storage / network: no new network destination, dependency, permission or storage key.
  The only new files are the 24 same-origin voice clips; the microphone is not used. No camera frame or landmark is stored or sent.
- Older iPad Safari: no regular-expression lookbehind was added.
- Public bundle: built with `./scripts/build-dist.sh` (built-in guards pass); QA hooks absent from
  `dist/public/index.html`.

## Verification
- New `tests/v150-level6-christmas-tree.test.mjs` (13): level and menu wiring, unchanged
  thresholds, wording in both languages, "pinch alone never hangs", 0.4 s on the tree, travel
  remembered per decoration, let-go times on and off the tree, parked decoration stays (Level 5
  still floats back), pick-up from a pinching hand and not while on the tree, rest after every
  stage and after the finish, a whole ten-decoration tree, 15 s automatic hang, dance-break
  wording, release markers.
- `tests/v70-tool-pinch.test.mjs`: one source check now accepts the tool-in-hand list of two tasks.
  Other earlier test files: version markers only.
- New `tests/v150-praise-voices.test.mjs` (8): every praise line used by the games has both clips
  on disk, turns male / female, Santa male, praise never cuts an instruction and is stopped by
  one, fallbacks (not loaded, sound locked, longer sentence, English, one voice missing), loading
  gives up after two failures, clip stopped on leaving the game, the two female-only lines.
- Real browser (local http server, Chromium): all 24 clips fetched and decoded; three praises in a
  row played male, female, male with the device voice silent; an instruction stopped a clip.
- Clip content was checked blind with a speech-recognition tool (Hong Kong Cantonese, the right
  sentence in each clip, no cut-off start or end). Two male clips were re-made after that check
  found a clipped first sound and a misread word.
- Node tests in two groups: see `progress.md` for the counts of this build.
- `tools/checkjs.sh`; `node --check service-worker.js localization.js`; `git diff --check`;
  `./scripts/build-dist.sh`; dist has no `__qa`.
- Headless browser with injected pinch / let-go frames at 1413×653 (both sides), 1600×900, tablet
  landscape and portrait, and English: a whole tree, every stage's rest, mid-air let-go, hand lost
  while holding, the menu card, the rules page and the calibration page. Screenshots reviewed.

## Not verified
- Not tried with a real camera, real therapy tongs or a real finger exerciser, on the ward tablet,
  on the office computer with the TV, or with a patient. All hand input was injected.
- Whether the pinch / let-go signal is read reliably when each tool partly hides the fingers has
  to be checked on site; the travel distance (15 %), the 0.4 s and the 0.5 s are starting values.
- No sound or speech was listened to by a person, including the new praise clips: whether they
  sound natural, pleasant and suitably excited to patients has to be judged by the therapist.
- After 15 consecutive successes the existing therapist reference card can appear during a second
  tree, as in every other game (not changed).
- The home-page Level 6 card text still describes six activities and does not list the seasonal
  tree.
