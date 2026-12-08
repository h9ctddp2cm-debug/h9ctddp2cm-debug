# v160 Security / Safety Review — Level 5 supermarket circles as big as the laundry ones; peg cue 「揸實」 once in a while

Date: 2026-12-08 · Marker `v160-20261208-supermarket-ring-size`

## Requests (therapist, 8 December)
- "Also for level 5 supermarket 個啲虛線圈要大啲 好似晾衫嗰個咁大"
- On 「揸實」: "間唔中先呢個"

## Finding before the change (department computer, 1413×653, canvas pixels)
- Supermarket pick-up circles: 45–106. Laundry pick-up circle: 104.
- Supermarket put-down circles: 64–105. Laundry put-down circle (washer): 119.

## Change
- Level 5 supermarket: every pick-up circle is at least the laundry pick-up size (16% of the short edge, 14% in portrait) and every put-down circle at least the laundry washer size (18% of the short edge). Department computer 104 / 118; tablet portrait 115 / 148; tablet landscape 131 / 148. A circle that was already bigger (the trolley, 133) is not made smaller.
- The drawn circle is the area that picks up / puts down, so the area only gets wider.
- A circle next to the edge of the screen (for example the card reader) moves inward a little so that the whole circle is on the screen.
- Clothes peg contact cue: 「捏住」 as before, and every third spoken cue is 「揸實」 (device voice, no clip). English line: "Squeeze it firmly". This is how the request was read; the therapist is asked to confirm.

## Not changed
- Detection numbers, timers, scores, other games.
- Bare-finger cue 「捏住」; chopsticks 「夾住／夾實」 turns; peg calibration 「放鬆／揸實」.

## Security
- No new file, input field, storage key, permission, dependency or outside request.

## Safety / clinical
- Nothing is stricter: every circle is the same size or bigger than before.
- Steps with a real card / real bag: the hand "takes" the item a little earlier because the circle is bigger; nothing can be dropped in those steps, as before.
- One cue at a time, same cooldown as before.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v160-supermarket-ring-size.test.mjs` (10 tests). The voice test in `v159-teahouse-ring-size` follows the new code.
- Real browser (Chromium), department computer (right and left side), tablet portrait, tablet landscape: a whole shopping trip played by picking up at the edge of each circle and putting down at the edge of each circle; every circle inside the screen; nothing marked wrong.
- Limits: simulated hand input only; not tried on a real iPhone, the department computer or the ward tablet.
- Full run recorded in `progress.md`.
