# v165 Security / Safety Review — kinder wording: no「患」on the game site

Date: 2026-12-08 · Marker `v165-20261208-kind-wording`

## Request (therapist, 8 December)
- 「刪除「患者已準備好，」然後剷除任何有「患」字 （費事啲病人見到唔開心）」

## Change (wording only)
- 「患者已準備好，繼續訓練」→「繼續訓練」;「患者已準備好，繼續」→「繼續」.
- 「患側方向」→「訓練：」;「左患側／右患側」→「左手／右手」.
- 「患者要求停止」→「想停止」.
- 「患手…」→ the plain action where the sentence still reads well (「揸住真筷子」,「三指張開」,「隻手入鏡」), otherwise「訓練手」.
- 「患臂」→「手臂」;「患臂主動」→「單手主動」;「患側」→「訓練側」;「患側上肢」→「手臂」.
- Sentences that named the person (「請讓患者…」) now give the instruction directly.
- About 180 lines in `index.html`, plus `shoulder-flexion-controller.js`, `level4-elbow-calibration.js` and the word list in `localization.js`.

## Added the same evening (therapist, 11:25–11:27 PM)
- The side card is headed「訓練：」followed by「左手／右手」.
- The stop question no longer shows the sentence「停止後會安全結束這一節，相機會關閉；已記錄的資料不會自動匯出或消失。」. What stopping does is the same as before: the camera is released and nothing is exported or erased by itself. Only the on-screen sentence is gone.

## Not changed
- What is stored and sent: `left` / `right`, the five stop reasons, every identifier.
- Detection numbers, timers, scores, music, layout, buttons.
- English wording, except the labels reworded above (Hand to train, Left hand, Right hand, Continue training, Wants to stop).
- The record forms of the other flow (inside the blocks the public build removes) and the pages under their own folder. Changing questionnaire wording part-way could affect how answers compare, so that is left for the therapist to decide.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.

## Safety / clinical
- Nobody playing is labelled by the word any more. Instructions say the same thing with plainer words.
- Nothing is stricter and nothing is slower.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v165-kind-wording.test.mjs` (9 tests): the public part of the page and every file it loads contain no「患」.
- Built site: only `localization.js` still has the character, in three word-list entries that belong to the other flow and are never shown on the public site.
- Real browser (Chromium): home page, the settings page for Levels 3, 5 and 6, a Level 6 game, the rest screen, the safety pause and the stop question show no「患」; no page errors.
- Limits: pictures and animated demonstrations were not re-read for drawn-in text; not yet seen on the television, the ward tablet or an iPhone.
- Full run recorded in `progress.md`.
