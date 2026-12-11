# v169 Security / Safety Review — Level 6 cards: a card of another suit is no longer picked up so easily

Date: 2026-12-11 · Marker `v169-20261211-wrong-card-pick`

## Request (therapist, 11 December)
- 「錯嘅牌唔好咁容易夾囉」

## Cause
- The voice said「夾住」whenever the hand reached any card, including a card of another suit.
- A squeezing hand that rested on a card for 0.3 s picked it up (about 0.1 s after opening and squeezing), whichever suit it was.
- Between two cards the nearer centre won, whichever suit it was.

## Change (public game, Level 6 playing cards, cards of another suit only; all three tiers)
- A card of another suit is picked up only after the hand has squeezed and stayed on it for 1.5 s (`LEVEL6_WRONG_CARD_PICK_MS`). The two quicker routes (open then squeeze; arrive then squeeze) wait the same 1.5 s for such a card.
- When choosing the card under the hand, a card of another suit counts as half a card radius further away (`LEVEL6_WRONG_CARD_REACH`). Between the two, the wanted card is chosen. The touch area itself is unchanged.
- The voice no longer says「夾住」when the hand reaches a card of another suit.

## Not changed
- The wanted card: every pick-up number, timing and area is the same as before.
- No new penalty, error sound or wording. A card of another suit can still be picked up.
- What happens after such a card is picked up (the spoken line, going back when let go outside the 放牌區, being taken away with a cheer inside it).
- Mahjong, flower arranging, clothes peg, Christmas tree, chopsticks, egg fried rice, Level 5, the other flow, the v168 relaxed-hand rule.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.
- One test-only helper in the QA object (removed from the public build) now squeezes longer when it takes a card of another suit.

## Safety / clinical
- Nothing is stricter for the wanted card.
- Trade-off: a player who wants to take a card of another suit must hold a steady squeeze on it for 1.5 s; a hand that drifts off the card starts the count again. Nothing is shown or said while waiting.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v169-wrong-card-pick.test.mjs` (14 tests). Three older tests follow the new rule.
- Real browser (Chromium, simulated hand, 1413×653): a card of another suit was picked after about 0.4 s before and is now picked only after about 1.5 s, with no「夾住」spoken; the wanted card takes the same number of frames in both builds; a hand between 梅花 9 and 紅心 now takes 紅心; a squeezing hand that passes over another suit for about 0.7 s and then rests on 紅心 takes 紅心.
- Limits: simulated hand only. Not yet tried with a real hand and camera; the 1.5 s and half-radius figures need a bedside check.
- Full run recorded in `progress.md`.
