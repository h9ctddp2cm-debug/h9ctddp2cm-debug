# v168 Security / Safety Review — Level 6 cards and mahjong: a relaxed pinch really lets the card go

Date: 2026-12-10 · Marker `v168-20261210-level6-relax-release`

## Request (therapist, 10 December)
- "Can the mahjong and poker card games of level 6: can really release the card or mahjong when the patient release the pinch???"
- "Especially when the patient picked the wrong card or mahjong, she wants to put it back (release) to the original position instead of putting it to the “放牌區”"

## Cause
- A held card only dropped after both fingers had reopened to 70% of the calibrated range.
- A hand that had only relaxed stayed below that mark, so the card stayed on the hand until it reached the 放牌區 and was placed there after 0.4 s.

## Change
- Cards and mahjong (簡單 and 中等): while a card is held, a relaxed hand also counts as letting go. Both must be true:
  - the finger opening is at or above the "relaxed" mark already used since v130 (40% of the calibrated range)
  - it is at least 25% of the calibrated range (floor 0.05) more open than the tightest moment of this hold, and both fingers have moved
- The existing 60 ms stabiliser and 220 ms let-go time still follow.
- For up to one second after such a let-go the hand keeps reading as open unless it squeezes back half-way or more, so the card just put down does not return to the hand.
- Mahjong: a tile group carried back to its own place and let go there is put back, not taken.

## Not changed
- Picking up, the 70% reopen, the 0.4 s auto-place, the let-go timing, the「難」tier.
- Cards: another suit let go outside the 放牌區 goes back with no penalty; the wanted suit let go on the way still scores.
- Letting go on the way to the 放牌區 still counts after a small move (v153).
- Flowers, clothes peg, Christmas tree, chopsticks, egg fried rice, Level 5, the other flow.
- Words on screen and spoken words.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.
- One test-only helper was added to the QA object, which is removed from the public build.

## Safety / clinical
- Holding is not stricter for a light, steady pinch: it must open clearly compared with its own tightest moment.
- Trade-off: if the fingers loosen while carrying, the card leaves the hand. A wanted card that moved towards the 放牌區 still scores. Any other card goes back to its place with no penalty and no error sound.
- No new message is shown to the player.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v168-level6-relax-release.test.mjs` (13 tests) runs the real functions.
- Real browser (Chromium, simulated finger openings): a card picked by mistake, carried half-way and back, then relaxed to 0.48 (the old mark was 0.64) returns to its place in about 0.4 s and does not come back to the hand; squeezing again picks it up. The previous build keeps the card on the hand for the same movement.
- Limits: simulated hand only. Not yet tried with a real hand and camera; the 25% figure needs a bedside check.
- Full run recorded in `progress.md`.
