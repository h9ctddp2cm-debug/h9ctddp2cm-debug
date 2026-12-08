# v157 Security / Safety Review — Level 6 difficulty (how firmly the fingers must pinch)

Date: 2026-12-08 · Marker `v157-20261208-level6-difficulty`

## Request (therapist, 8 December)
- "暫時level 6嗰個偵測手指鬆緊程度可否變成難度的「簡單」？然後要一個比現在偵測門檻高少少的鬆緊程度，變成難度「中等」？ 然後要一個難度「難」門檻最高真的要捏+放先做到？"

## Change
- New card 「難度」 at the top of the settings page for Level 6 (not inside 進階設定): 簡單 | 中等 | 難. Default 簡單.
- 簡單: the judgement used so far. No number changed.
- 中等: only the point where a pinch starts is narrower. Every helper stays.
- 難: the narrowest pinch point, and the helpers that pick up or put down for the patient are off. An opened hand, a pinch and a let-go are needed.
- Pinch point, as a share of the calibrated range above the firmest posture:
  - three fingers (flowers, cards, mahjong): 56% / 44% / 30%
  - with a tool (peg laundry, Christmas tree): 25% / 20% / 15%
  - grip exerciser (egg fried rice), rise needed: 25% / 35% / 50% of the range
- The let-go points are the same in all three.

## Not changed
- 簡單 is the default and is what every existing session uses.
- Chopstick dim sum (stay-to-place, does not read the fingers): no card, no change.
- Levels 3, 4 and 5. The other flow. Camera settings, scoring, timers.
- v153 "let go on the way after moving towards the target" stays in all three.

## Security
- No new input field, storage key, network request, permission, dependency or file.
- The choice is one in-memory value with three fixed options; anything else falls back to 簡單.
- The choice is not saved across reloads.

## Safety / clinical
- The stricter tiers are chosen by the therapist; nothing becomes stricter by itself.
- On 難 an item is never placed for the patient, so a patient who cannot open the hand will not score. The therapist can switch back to 簡單 or 中等 on the settings page.
- The 30-second hold pause and every rest prompt are unchanged.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v157-level6-difficulty.test.mjs` (25 tests).
- Four older tests (`v129`, `v130`, `v136`, `v140`) accept the added first line in four helper functions.
- Full run recorded in `progress.md`.
- Limit: simulated finger positions only. Not tried with a real camera, hand, peg or grip exerciser. The numbers for 中等 and 難 are estimates and need a bedside trial.

## Addendum (same day)

- Opening instruction lines for the hardest tier now ask the patient to let go instead of waiting. Static strings only; no new input, storage or network use.
- `computeToolPinchState` reads the tier through a `typeof … === 'function'` guard so the block stays self-contained. Default behaviour (easy) is unchanged.
- Full suite: group 1 — 297 tests, 294 pass, 3 skipped, 0 fail; group 2 — 811 tests, 811 pass, 0 fail.
- Public build: 393 files; `__qa` not present; wording guard matches only `dist/public/localization.js`.
