# v149 Security / Safety Review — Christmas tree game, scenes follow the affected side, bigger props, "lift up" cue

Date: 2026-11-30 · Marker `v149-20261130-xmas-tree`

## Change
1. New game "Decorate the Christmas tree" (`theme:'xmastree'`), Level 3 / 4 and Level 5.
   - Level 3 / 4: one arm lift hangs one decoration; ten per tree in four stages (lights,
     ornaments, presents, stars). When a tree is finished the lights come on, a short tune plays
     and four characters gather for a "photo" (a single white flash on the canvas; no camera image
     is saved). With time left a second, snowy tree starts.
   - Positive feedback only. If one decoration has not been hung after 15 s it is hung
     automatically with the same bell, animation and points; the result page states how many were
     automatic. Nothing is ever marked as a failure.
   - Rest is built in: a short "put your hand down" pause half-way through each tree, and every two
     minutes a character dances for 30 s while the patient rests. The dance does not run down during a pause.
   - Level 5: one decoration appears on the table; the patient picks it up and puts it on the tree.
     Letting go outside the tree is not a mistake: the decoration floats back to the table with no
     sound and no penalty. The 15 s automatic hang applies here too.
   - Sound is synthesised in the page (no audio files): a bell per decoration, a few seconds of
     "Jingle Bells" when a tree is finished, its chorus during the dance break, and — asked for by
     the therapist after the preview — soft background music while decorating ("Silent Night" and
     "O Christmas Tree", both public-domain tunes, music-box tone).
2. Story scenes follow the affected side. With the left side selected, the supermarket story, the
   laundry story and the Level 3 / 4 tree are drawn mirrored so that the action opens toward the
   affected side; text, the shopping list, the step strip, pictures with writing and the harbour
   background stay the normal way round. The right side is unchanged. The Level 6 clothes-peg
   laundry and the Level 5 tree are not mirrored.
3. "Lift up" cue. In the supermarket and laundry stories the green arrow starts just on the
   unaffected side of the middle and points mostly upward (sideways travel is at most four tenths
   of the rise). The hand and the item rise along it; only after the lift is complete does the
   item travel to its destination by itself. In the tree game the held decoration waits under its
   place and rises nearly straight up.
4. Bigger props on the office computer (1413×653 shown on a TV): the trolley stands on the floor
   and is about 1.8× (start), 1.4× (shelf) and 1.7× (till); laundry baskets about 1.6× (washing,
   folding) and 1.4× (hanging); the washing machine is shown whole, about 1.2×, and the step strip
   makes way for it. The Level 6 clothes-peg version keeps its sizes.
5. Wording: the sentence read after picking up no longer ends「喇」(8 sentences, with their
   English entries).

## Safety / privacy
- Nothing is stricter for the patient's movement. No detection threshold, confidence, dwell time
  or scoring rule was edited. `numHands:2`, confidences 0.20 / 0.18 / 0.18, `runningMode:"VIDEO"`,
  the work interval and the canvas limit are untouched; Levels 5 / 6 still have no smoothing;
  Level 6 chopsticks stays `gameType:'dwell'`. The Level 3 / 4 tree uses the shared shoulder
  detection of the other Level 3 / 4 scenes; the Level 5 tree uses the existing Level 5 pick-up
  and release.
- Mirroring, the lift cue and the prop sizes are drawing only. They do not change which arm is
  tracked, the target angle, or when a repetition counts. The mirrored view is chosen from the
  affected side already set on the setup page.
- Clinical intent of the mirrored view and the cue: avoid suggesting a reach across the body or a
  sideways reach when the task is to lift. Whether patients respond as intended has to be observed
  by the therapist.
- Fatigue and frustration: automatic hang after 15 s, a rest pause half-way through each tree, a 30 s rest
  every two minutes, no failure messages, one instruction at a time.
- Flashing: the tree glow cycles once every 2 s; the "photo" is a single flash. Nothing blinks
  faster than once a second outside the short celebration.
- Background music: quiet by design (about a fifth of the bell level), lowered further to 30 %
  whenever a spoken sentence is playing, and silenced at once for the dance break, the
  finished-tree scene, a pause, a rest and the end of the game. All notes go
  through one volume node; queued notes are cut when it stops. It never delays or replaces a
  spoken instruction.
- Privacy / storage / network: no new network destination, dependency or permission. No camera
  frame or landmark is stored or sent. One new `localStorage` key, `fthue.xmasSeason.v149`, holds
  only an on / off value for showing the game. New pictures in `img/xmas/` are drawn artwork
  (characters, tree, decorations, a harbour backdrop) with no personal data.
- Older iPad Safari: no regular-expression lookbehind was added.
- Public bundle: built with `./scripts/build-dist.sh` (built-in guards pass); QA hooks absent from
  `dist/public/index.html`.

## Verification
- `tests/v149-christmas-tree.test.mjs`, `tests/v149-story-side-view.test.mjs`,
  `tests/v149-bigger-props-lift-cue.test.mjs`, `tests/v149-soft-background-music.test.mjs`:
  stages and counts, automatic hang, rest and dance timing, pause handling, mirrored drawing with
  upright text, cue geometry and prop sizes at the office-computer, TV, tablet and phone sizes,
  washing machine door and button in view, clothes-peg version unchanged, music bar lengths, volume, ducking
  under speech, stop / resume, and where the music is allowed.
- Earlier test files: version markers and a few source checks were updated to the new wording.
- Node tests in two groups: see `progress.md` for the counts of this build.
- `tools/checkjs.sh`; `node --check service-worker.js`; `git diff --check`;
  `./scripts/build-dist.sh`; dist has no `__qa`.
- Screenshots reviewed at 1413×653 (both sides), 1920×1080 and tablet portrait. In a headless
  browser the background music was confirmed to queue bars, stop on pause and continue afterwards.

## Not verified
- Not tried on the office computer with the TV, or with a patient.
- No sound was listened to. The tunes were checked note by note against the score and the
  scheduling was tested, but loudness against the voice on the TV speakers must be judged on site.
- Whether the mirrored view and the new cue lead left-side patients to open outward, and whether
  patients still read the cue as a sideways movement, needs observation in a session.
- English mode: the supermarket and laundry story steps still show a general English line (as
  before).
