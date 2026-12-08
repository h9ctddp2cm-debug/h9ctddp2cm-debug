# v162 Security / Safety Review — Music button inside the game; faster pieces at 80%

Date: 2026-12-08 · Marker `v162-20261208-music-button`

## Requests (therapist, 8 December)
- 「遊戲期間可以按「播/關音樂」」
- 「較快節奏嘅音樂可以可以再細聲少少～80% volume (費事俾人越做越興奮，然後越心急)」
- 「反而唔係主頁調校，而係遊戲期間調校，否則preset就係有音樂」
- 「你搞完之後就直接推送及更新」

## Change
- The music switch on the choose-a-game page is removed. Every game starts with music.
- One new button, first in the top row of the game screen: 「♪ 關音樂」 while music is playing, 「♪ 播音樂」 after it has been turned off. A press acts at once.
- Off lasts for that game only. The start and the end of a game both set it back to on.
- On narrow upright screens the button shows the note only (with a red slash when off), so the row still fits and the counters on the left are not covered.
- The faster group (bowling, basketball) plays at 0.8 of the usual gain (0.36 instead of 0.45) and still drops while a line is spoken. Other themes are unchanged.
- English labels: Stop music / Play music.

## Not changed
- Detection numbers, timers, scores, wording, praise voices, cue clips, effect sounds.
- Position and size of the existing buttons in the row (the new one is placed before them).

## Security
- The storage key introduced in v161 is removed; v161 was never published, so no device holds it. The choice now lives in memory only.
- No new file, request, input field, permission or dependency.
- The button is a plain `<button>` with fixed text; nothing a user types is shown or stored.

## Safety / clinical
- Sound and one button only. Nothing is stricter and nothing is slower.
- The button is not shown where there is no music (the other flow, or a game without a theme).
- A therapist can silence the music in one press without leaving or pausing the game, and cannot leave it off by accident for the next patient.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v162-music-button.test.mjs` (10 tests); the switch test in `tests/v161-theme-music.test.mjs` rewritten.
- Real browser (Chromium): department computer, tablet upright and sideways, phones 390 and 360 wide, 431 and 540 wide: no overlap between the new button and the other buttons or the counters, no sideways scrolling. Bowling started at gain 0.36; a press stopped the music, another carried on; after stopping the game and starting the supermarket game the music was on again at 0.45; pause was silent as before. English and Chinese labels both correct after switching language.
- Limits: not heard by ear on the television, the ward tablet or an iPhone; 80% is the therapist's figure applied as asked. Upright screens 561–600 wide already had the back button touching the counter on the left; not addressed here.
- Full run recorded in `progress.md`.
