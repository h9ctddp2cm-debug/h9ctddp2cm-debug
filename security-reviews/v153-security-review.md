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
