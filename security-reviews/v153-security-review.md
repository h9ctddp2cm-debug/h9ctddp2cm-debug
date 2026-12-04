# v153 Security / Safety Review — Level 5 / 6 dim sum: tea house play

Date: 2026-12-04 · Marker `v153-20261204-dimsum-teahouse-serve`

## Request (therapist, 4 December, evening)
"Level 5 and 6 dimsum game too: should add one is the restaurant game (the background should use
level 3 and 4 dimsum game, but change to level 5 and 6 logistics respectively - level 5 grasp and
release the dimsum to the person that wants that dimsum, and level 6 use chopsticks to pick up the
dimsum to the person who wants to eat that dimsum)".

## Change
- New therapist setting in the advanced section, shown only for Level 5 dim sum and Level 6
  chopsticks: the usual play (default) or the tea house. Not stored; it returns to the default on
  reload, like the neighbouring cards. One setting serves both levels.
- Tea house: the Level 3 / 4 yum cha picture (room, round table, four family members, order sheet)
  with each level's own movement.
  - Level 5: a fist on the dim sum picks it up; an opened hand at the family member who asked puts
    it down.
  - Level 6: the chopstick tip staying on the dim sum picks it up; staying at the family member puts
    it down. `gameType` stays `dwell`.
- One order at a time ("婆婆想食蝦餃"), shown in a banner and read out once. Three baskets are on the
  table; only the one asked for (glowing ring) can be picked up, and only the family member who
  asked accepts it. The family take turns in a fixed order.
- Six baskets fill the order sheet; then the bill is paid with applause and a new table starts by
  itself.
- Level 5, hand opened somewhere else: the basket goes back to where it was. No penalty, no cross,
  no error sound, no mistake counted. Level 6, staying somewhere else: nothing happens, the basket
  stays on the chopsticks.
- In landscape the whole table is drawn a little higher so that the baskets to pick up are not at
  the bottom edge of the screen (lower edge of the basket at most 90% of the screen height in
  landscape and 80% in portrait; a test pins this).
- Level 6 has no difficulty choice in the tea house play.

## Not stricter
- Picking up and putting down go through the shared picker exactly as the card and mahjong games
  do; the tea house code adds no timing or hand-shape rule of its own (a test asserts this).
- The target that accepts the basket is the asking family member's whole figure plus the place in
  front of them (about 256 × 260 px on the department computer size), so the hand does not have to
  be placed precisely.
- Unchanged: 1.58 / 1.62, confidences 0.20 / 0.18 / 0.18, `numHands:2`, `runningMode:"VIDEO"`,
  1000/30 ms work interval, 1600 px canvas limit, `PREP_OPEN_MS`, `GRASP_HOLD_MS`, `DROP_DWELL_MS`,
  `CONTACT_GRACE_MS`, the picker and carrier bodies, the v151 steady-hand block, the v152 ready
  ring, chopsticks, peg and grip-exerciser rules.
- The Level 3 / 4 yum cha code is only read (geometry, drawing and dish list helpers); none of it
  is edited. The usual Level 5 dim sum and Level 6 chopsticks games, and the other flow, start
  exactly as before unless the therapist chooses the tea house.

## Safety / privacy
- No new permission, network destination, storage key, image, sound or dependency. All pictures
  are the ones already shipped for the Level 3 / 4 yum cha game.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
- Test-only additions (`teaServe.state / order / prompt / skip`, `startGame({dimsumServe})`) live in
  the test object that is removed from the public build.

## Verification
- `tests/v153-dimsum-teahouse-serve.test.mjs` (14 tests): Level 5 and Level 6, each on the
  department computer size, tablet landscape and tablet portrait, a whole table of six through to
  the bill and the next table. Full results in `progress.md`.

## Not verified
- Simulated hand positions only. No real camera, no real patient hand, no real chopsticks, no ward
  tablet, no department computer or TV.
- Whether the tray position is comfortable to sense on the ward was not observed; only its screen
  position was checked.
- Every delivery is an upward and sideways reach: from the tray (centre at 73–74% of the screen
  height in landscape, 62% in portrait) to the lower edge of the accepting area (62–63% in
  landscape, 54% in portrait) or further, and sideways to whichever family member asked. Whether
  that range suits every Level 5 / 6 patient is a clinical judgement for the therapist.
- Unlike the v152 laundry layout, the tea house play is not arranged around the affected side: the
  family and the tray are in the same places for a left or a right affected side.
- The new settings card has no English wording (same as the neighbouring advanced cards); the
  in-game orders, prompts and start-page lines do have English.

---

# Follow-up on the same day (still v153, not yet released)

## Requests (therapist, 4 December, evening)
- "The speech bubble should not cover the face of the NPC. Also for level 6 game, should only pick
  up one dimsum to that person (instead of the whole steam racket)."
- "There should be bowls in front of each person, and the screen should clearly show the dimsum on
  top of the bowl (of course touching the bowl, not flying dimsum) after patient use chopsticks to
  pick the dimsum to that NPC"
- "The table can occupy less space, while the family members/friends, as well as the dimsum should
  occupy more space and should appear larger"
- "There should be supermarket game for level 5 too (use the level 3 and 4 supermarket game) and use
  level 5 logic. Make level 5 games more easy to play (remember positive reinforcement!!!). Make the
  'grab' and 'release' area larger ... there should not be any frequent 'swapping' (so dizzy)
  between clench fist and open palm, even when the tracker can't sense, the screen should
  automatically show 'ready to grasp' mode ..."

## Change
- Tea house: the order is shown in a speech bubble above the head of the family member who asks
  (a test checks that it stays clear of the face); this replaces the banner described above. The
  table is lower and the family and the dim sum are larger (basket radius 70 → 86 px on the
  department computer size). The earlier table-lift constant and the 256 × 260 px figure above no
  longer apply.
- Level 6 tea house: a bowl in front of each person; the chopsticks take one piece and the basket
  stays on the table; the piece is drawn sitting in the bowl. Twelve dishes are used, the ones that
  have a single-piece picture.
- Level 5, all grasp-and-release games in this flow:
  - wider pick-up and put-down areas (9% of the shorter side of the play area, added to what was
    there; 59 px on the department computer size). Between several targets the one actually touched
    wins; in sorting games the wider area only helps towards a target that is right for the item.
  - the hand picture has two looks: open hand = ready, fist = holding. It no longer follows each
    change of hand shape.
  - when the camera loses the hand, the picture stays at the last place seen and stays ready; a hand
    that was ready is still ready when it is seen again.
  - in the plate / fridge / basket games a fist resting on an item (still for 0.3 s, or 0.9 s) picks
    it up, with the same times and reach as the v152 rule.
- Level 5 "去超市買餸": the Level 3 / 4 supermarket story with Level 5 movement (fist to pick up,
  carry to the lit place, open hand to put down). Last card in the Level 5 list; the default game is
  unchanged. A hand opened in another place sends the item back without penalty, cross or sound.

## Not stricter
- Everything that picked up or put down before still does. No threshold, timing or confidence value
  changed. `LEVEL5_RESTING_FIST_MS`, `LEVEL5_RESTING_FIST_SLOW_MS` and `LEVEL5_RESTING_FIST_REACH`
  are unchanged, and the resting-fist reach is deliberately not widened: with a wider reach a fist
  resting beside the flower pot lifted a neighbouring flower (caught by an existing v152 test).
- The wider areas return 0 outside Level 5 in this flow, so Level 3 / 4 / 6 and the other flow are
  unchanged. Level 3 / 4 supermarket still uses the arm-raise play.
- Level 5 / 6 keep no smoothing; chopsticks stay `dwell`.

## Safety / privacy
- New files: `img/dimsum_piece/*.png` (12 pictures, 164 KB in total), cut from basket pictures
  already shipped. No new permission, network destination, storage key, sound or dependency.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
- Test-only additions (`teaServe.layout`, `shop5.state / points`, `level6ToolState().level5Easy`)
  live in the test object that is removed from the public build.

## Verification
- `tests/v153-dimsum-teahouse-serve.test.mjs` (19), `tests/v153-level5-easier.test.mjs` (6),
  `tests/v153-level5-supermarket.test.mjs` (5). Eleven older test files had source pins updated to
  the new wording of the same rules. Full results in `progress.md`.

## Not verified
- Simulated hand positions only. No real camera, patient hand, chopsticks, ward tablet, department
  computer or TV.
- Whether the wider areas make a passing hand pick up an unintended item on the ward was not
  observed.
- In the Level 5 supermarket the trolley at the cashier and the kitchen cupboard are not always
  placed towards the affected side.
- The single-piece pictures are cut-outs, not newly drawn art. The order sheet still counts in
  baskets ("仲差 N 籠") at Level 6.

# Second follow-up on the same day (still v153, not yet released)

## Requests (therapist, 4 December, late evening)
1. One dim sum on the table at a time.
2. Larger circles, so it is easier to pick up from the screen and easier to let go on the screen.
3. Sideways moves towards the affected side should outnumber moves towards the other side.
4. Level 5 supermarket: every move ends with the hand opening a little, except the Octopus card
   and shopping bag moves, where the patient will hold a real card and a real bag.
5. Speech bubble says "我想食…" instead of "婆婆想食…", with larger words.

## Change
- Tea house: `TEA_SERVE_TRAY = 1`; pick-up radius and drawn ring are `TEA_SERVE_PICK_K = 1.3`
  times the basket radius; the put-down ring is an oval (`teaServeRing`) and the accepting area
  (`teaServeZone`) covers all of it; bubble text is `TEA_SERVE_BUBBLE_FONT = 1.3`; the order line
  (shown and spoken) is "我想食" + dish.
- Tea house, one new rule: `teaServeOverTray` / `TEA_SERVE_NO_ZONE`. While the hand or chopstick
  tip is still on the basket's own place it does not count as delivered. Without it, the larger
  oval on a landscape tablet reaches the basket and a pick-up would count as a delivery on the
  spot.
- Level 5 supermarket: the trolley step now needs a fist and then an opened hand (anywhere).
  The three card / bag steps (`SHOP5_REAL_PROPS`, `shop5RealUpdate`) ignore the shape of the hand:
  reaching the lit item attaches it, reaching the lit place for 0.2 s finishes, taking the bag
  back is 0.5 s at the bag. Nothing drops back in those steps. A note for the therapist is added
  on the settings page.
- No layout change for request 3. Measured with simulated hands (sideways move of more than 4 %
  of the width counts): 10 / 19 / 25 moves towards the affected side against 1 towards the other
  side for the short / medium / long lists on the department computer and landscape tablet, both
  sides; 9 / 18 / 24 against 1 on a portrait tablet.

## Not stricter
- No detection threshold, timing or confidence changed. Pick-up and put-down areas only grew.
- The two added conditions are the "not on the basket itself" rule above and the opened hand for
  the trolley, the second one asked for by the therapist. Neither marks anything wrong, plays an
  error sound or takes points away.
- `picker.poll`, the carrier, the v151 steady-hand block and the v152 ready ring are not edited.
  Level 3 / 4 / 6 and the other flow are unchanged; chopsticks stay `dwell`.

## Safety / privacy
- No new file, permission, network destination, storage key, sound or dependency.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
  The real card and bag are not detected; those steps only follow where the hand is.
- The test-only `teaServe.order()` now also returns the ring sizes; it lives in the test object
  that is removed from the public build.

## Verification
- `tests/v153-dimsum-teahouse-serve.test.mjs` (22), `tests/v153-level5-supermarket.test.mjs` (6).
  Full results in `progress.md`.

## Not verified
- Simulated hand positions only. No real camera, patient hand, chopsticks, ward tablet, department
  computer or TV.
- Whether the camera still finds the hand while it holds a real card or a real bag was not tried.
- In the Octopus step a hand already resting near the card takes it at once, because the shape of
  the hand is ignored.

# Third follow-up (5 December, still v153, not yet released)

## Request (therapist, 4 December, 11:49 PM)
- "same for level 6 (if patient can control, of course let the patient decide where to release, but
  for ataxic hemiparesis or those who can't control well, then place anywhere, only need to to
  release is fine too) remember need positive reinforcement"

## Change
- New switch `level6ReleaseAnywhere()`: Level 6, excluding the chopsticks tasks (stay-to-place, no
  let-go signal) and the egg fried rice (squeeze count, nothing to carry). No new setting.
- After a pick-up, letting go anywhere counts as a normal success and the item goes to its place:
  flowers (`flowersUpdate`), mahjong (`mjUpdate`), playing cards of the wanted suit (`cardsUpdate`),
  peg laundry story (`laundryPegUpdate`), and the peg laundry rack layout and the Christmas tree
  through `level6AnywhereTarget` in the shared drop code (`xmas5TryPlace` hangs at the spot chosen
  beforehand when the hand is beside the tree).
- A card of another suit, and a garment that is not on the order, behave as before (they go back or
  stay parked, with no error mark).
- Placing at the target, or staying on it, works exactly as before.

## Not stricter
- The let-go signal, its timing, confidences, the pick-up rules and the hand-lost grace are
  unchanged. The bodies of the two shared pick-up helpers are not edited; the new code only acts on
  their "let go outside the target" result.
- An unseen hand still never places anything (checked with a 2.3 s drop-out in every game).
- No new prompt, sound or on-screen text. Praise after a placement is the existing one.
- Level 3 / 4 / 5 and the other flow are unchanged; chopsticks stay `dwell`.

## Safety / privacy
- No new file, permission, network destination, storage key, sound or dependency.
- The page still does not identify a physical tool and does not measure grip or pinch strength.

## Verification
- `tests/v153-level6-release-anywhere.test.mjs` (10). One older check in
  `tests/v143-peg-laundry-story.test.mjs` was updated because it asserted the previous behaviour
  (a relaxed peg on the way did nothing). Full results in `progress.md`.

## Not verified
- Simulated hand positions only. No real camera, patient hand, clothes peg, ward tablet, department
  computer or TV.
- In the peg laundry story, squeezing and relaxing the peg without moving the arm now counts as one
  move. This follows the request; the therapist has been told.

# Fourth follow-up (5 December, still v153, not yet released)

## Request (therapist, 5 December, 5:13 AM, translated)
- The hand must be seen moving in the direction of the washer / card area / tree and so on. If it
  then lets go, treat it as placed there. Encourage the patient to reach the real spot before
  letting go, but a hand that lingers on the way and lets go still scores.

## Change
- This narrows the unreleased "let go anywhere" rule from the third follow-up. Compared with the
  released v152 nothing is stricter.
- `level6TowardNote` keeps the closest distance between the hand and the target since the pick-up.
  `level6MovedToward` is true once that is closer than the starting distance by 6% of the short
  screen edge or 30% of the way, whichever is less (`LEVEL6_TOWARD_FRAC`, `LEVEL6_TOWARD_SHARE`).
- Letting go outside the target counts only when `level6MovedToward` is true. Otherwise each game
  behaves exactly as in v152 (cards and tiles go back, the peg story keeps the garment with the
  hand, a rack garment or a tree decoration stays where it is, flowers show the existing "try
  again" line).
- Frames in which the hand is not seen (including the hand-lost grace) are not measured.

## Not stricter
- The let-go signal, its timing, confidences, pick-up rules and the hand-lost grace are unchanged.
  The bodies of the two shared pick-up helpers are not edited.
- Placing at the target, or staying on it, works exactly as before.
- No new prompt, sound or on-screen text. Level 3 / 4 / 5 and the other flow are unchanged;
  chopsticks stay `dwell`.

## Safety / privacy
- No new file, permission, network destination, storage key, sound or dependency. The distance is
  a number kept in memory for the current hold only.
- The page still does not identify a physical tool and does not measure grip or pinch strength.
- New test-only helpers live on the test object, which is not in the public build.

## Verification
- `tests/v153-level6-release-anywhere.test.mjs` (16): for every game one "moved towards, let go on
  the way" case and one "moved away, let go" case. Full results in `progress.md`.

## Not verified
- Simulated hand positions only. No real camera, patient hand, clothes peg, ward tablet, department
  computer or TV. The 6% / 30% figures are a first setting and have not been tried with a patient.
