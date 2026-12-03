# v151 Security / Safety Review — Level 5 hand picture no longer flips between palm and fist

Date: 2026-12-03 · Marker `v151-20261203-steady-hand`

## Report
The therapist reported that in every Level 5 game the hand picture kept switching between the open
palm and the fist, and that this made a patient dizzy.

## Cause
Reproduced locally with injected hand landmarks. Not introduced by v149 or v150.

`computeGraspScore()` uses two rules that are each reasonable:
- two curled fingers start a hold (fingertip ratio ≤ 1.58, thumb included);
- two reopened main fingers end it (ratio ≥ 1.62).

A half-closed hand can satisfy both in the same frame, for example only thumb and index curled, or
the thumb tucked in with the little finger curled. Not holding, the first rule says "hold"; holding,
the second says "let go". Each answer is confirmed after 180 ms, so a hand that does not move at all
flipped about four times a second. With personal calibration there is a second way to get the same
loop: a light squeeze passes the personal score threshold while the fingers still count as straight.

The game state flipped along with the picture, but every "let go" lasted about 0.2 s, shorter than
`DROP_DWELL_MS` (220 ms). In one run of the fridge game (pick up, pause 3 s half way, place) the
object was not dropped; the picture changed 14 to 15 times during the pause before the change and not
once after it.

## Change
A small block (`/* level5SteadyHand:start */ … :end */`) used only by Level 5 grasp games of this
flow. The grip-exerciser task and the other flow never run it.

- Where the two rules agree, the answer is exactly what it was.
- Where both are true together, the present state is kept until the hand really moves:
  - open → hold when one finger has newly curled: ratio ≤ 1.58 and at least 0.05 more curled than
    its straightest value since the open state began;
  - holding → let go when one main finger has newly reopened: ratio ≥ 1.62 and at least 0.05
    straighter than its most curled value since the hold began;
  - with personal calibration, where the score is what causes the disagreement, a score change
    counts as well (at most 0.04, never more than the distance between the personal enter and exit
    thresholds).
- The "since the state began" reference follows a slow average, so one noisy frame cannot move it.
- A hand first seen in a half-closed shape counts as open. A patient whose hand rests half flexed
  does not have to open it fully first: one more finger curling picks up, going back lets go.
- If tracking is lost briefly and the same hold is seen again, it is read from the state it was
  really in, not from the cleared state. After 1.5 s without a hand the memory starts afresh. A new
  game and a recalibration clear it.

## Not stricter
- Unchanged, checked by a source test: the 1.58 and 1.62 lines, both two-finger rules, the personal
  threshold arithmetic (0.45 / 0.20), the 180 ms confirmation, `DROP_DWELL_MS`. Also unchanged:
  `PREP_OPEN_MS`, `GRASP_HOLD_MS`, `CONTACT_GRACE_MS`, confidences 0.20 / 0.18 / 0.18,
  `numHands:2`, `runningMode:"VIDEO"`, the 1000/30 ms work interval, the 1600 px canvas limit. No
  smoothing or delay was added to the cursor position.
- Before / after on the same injected postures: 150 random hand shapes reached from an open hand
  and 150 reached from a fist. Without calibration 52 flickered before and 0 after; with
  calibration 72 before and 0 after. Cases that responded before but not after: 0. Where the old
  behaviour was already steady, the final state is identical in every case.
- Outside the overlap nothing can differ. Inside it the old behaviour was an endless flip, so the
  only thing a patient can no longer do is trigger a pick-up without moving.

## Safety / privacy
- No new permission, network destination, storage key, image, sound or dependency. The block keeps
  five finger ratios and one score in memory for the current hand only; nothing is stored or sent.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
- Test-only hooks (`setGraspCalibration`, the probe change) live in the test object that is removed
  from the public build.

## Verification
- `tests/v151-level5-steady-hand-picture.test.mjs` (14 tests) drives landmarks → hand reading →
  game frame. All nine behaviour tests failed before the change.
- Full results are in `progress.md`.

## Not verified
- Injected hand data only. No real camera, no real patient hand, no ward tablet or department
  computer. Real landmark noise may differ from the ±0.03 used here.
- Whether this overlap is what happened on the ward on 3 December cannot be confirmed from here.
  It matches the description and is the only cause found, but another cause is possible.
