# v159 Security / Safety Review — tea house put-down circle as big as the laundry one; 「夾住／夾實」 take turns

Date: 2026-12-08 · Marker `v159-20261208-teahouse-ring-size`

## Requests (therapist, 8 December)
- "Level 5 和 level 6 的飲茶情境的虛線圈圈：應該要同晾衫嗰個圈圈一樣咁大"
- "「夾住」和「夾實」輪流替換 ok" · "「放鬆」ok"

## Finding before the change (department computer, 1413×653, canvas pixels)
- Pick-up circle: tea house 110, laundry 104. Already about the same.
- Put-down circle: tea house was a flat oval 119 wide × 89 tall; the laundry one (washer) is a round 119. The put-down circle was the smaller one. Tablet portrait: 122 against 145.

## Change
- Tea house put-down circle (Level 5 and Level 6): now a full circle with the laundry radius (about 18% of the short edge of the screen): department computer 119, TV 175, tablet landscape 148 (laundry 144), tablet portrait 148 (laundry 145). Its top stays under the chin, so no face is covered; the circle grows downward.
- Because the bigger circle now overlaps the basket on the turntable, every point inside the drawn circle puts down once the hand has come in from outside. A basket picked up while already inside the put-down place has to be moved about one basket width first; after that anywhere in the circle counts. Picking up and putting down on the same spot still does not count.
- Chopsticks contact cue: 「夾住」 and 「夾實」 take turns (first 夾住, then 夾實, and so on). A turn is used only when the cue is really spoken. New clip `audio/cue/gep6_sat6.mp3` (0.84 s, about 7 KB, mono 24 kHz, computer-made voice, not a real person), played the same way as the 「夾住」 clip. English line: "Hold it firmly with the chopsticks".

## Not changed
- Pick-up circle, detection numbers, timers, scores.
- Fingers and clothes peg cue 「捏住」; peg calibration 「放鬆／揸實」.
- Other games.

## Security
- One new static file, fetched from the same origin, the same way as the other cue clip. No new input field, storage key, permission, dependency or outside request.
- The lookup still accepts only the exact cue texts (own-property check); anything else goes to the device voice.

## Safety / clinical
- Nothing is stricter: the put-down place is larger on every screen size measured, and the pick-up circle is the same.
- Level 5: opening the hand on the pick-up spot returns the basket to the turntable, with no penalty and no blaming words. Level 6: the chopsticks keep holding.
- One cue at a time, same cooldown as before.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v159-teahouse-ring-size.test.mjs` (10 tests). Older tests follow the new numbers (`v153-dimsum-teahouse-serve`, `v158-peg-relax-wording`).
- Real browser (local server + Chromium), department computer / tablet landscape / tablet portrait, Level 5 and Level 6: all four circles inside the scene, no face covered, picking up at the edge and putting down at the edge both work, resting on the basket is not a delivery.
- Reading of the new clip checked by measuring the vowel of 「夾」 (first two resonances about 590–700 Hz and 2040–2210 Hz, an "e" vowel) and the pitch of 「實」 (low and level). Nobody has listened to it yet; the therapist is asked to listen before release.
- Limits: simulated hand input only; not tried on a real iPhone, the department computer or the ward tablet. In tablet portrait the circles of the two middle family members overlap much of the basket.
- Full run recorded in `progress.md`.
