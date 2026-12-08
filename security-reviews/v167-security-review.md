# v167 Security / Safety Review — every Level 6 game says「夾住」with the recorded voice

Date: 2026-12-09 · Marker `v167-20261209-level6-gep-voice`

## Request (therapist, 9 December)
- "All level 6 games should 用錄好嘅聲讀 gep6 !!"
- Background: only the chopsticks game used the recorded clip. Flowers, cards, mahjong and the clothes peg said「捏住」with the device voice, and it did not sound right.

## Change (the spoken word only)
- Flowers, cards, mahjong: when the hand reaches a piece the game now says「夾住」, so the existing recorded clip (`audio/cue/gep6_zyu6.mp3`) is played.
- Clothes peg: the same, and「揸實」every third time as before.
- Chopsticks: unchanged (「夾住」and「夾實」take turns, both recorded).
- Christmas tree (Level 6): unchanged, still only its two lines.
- English: unchanged.

## Not changed
- Words on screen (the prompt still shows「捏住」), the rules page, detection numbers, scores, timers, music, layout.
- No new audio file. The two clips are the ones shipped since v159.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.

## Safety / clinical
- One short command at a time, as before.
- Nothing is stricter and nothing is slower.
- If the clip is not loaded yet, or sound is not unlocked, the device voice reads the word instead and may not say it the everyday way. This is the same fallback the chopsticks game has had since v158.
- The word heard (「夾住」) and the word shown (「捏住」) now differ in four games; raised with the therapist.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v167-level6-gep-voice.test.mjs` (8 tests) runs the real cue functions for each Level 6 game.
- Real browser (Chromium):「夾住」plays the 0.88 s clip and the device voice stays silent;「夾實」plays the 0.84 s clip;「揸實」is read by the device voice.
- Limits: not yet heard on an iPhone, the ward tablet or the television.
- Full run recorded in `progress.md`.
