# v166 Security / Safety Review — written Chinese outside the game

Date: 2026-12-08 · Marker `v166-20261208-written-chinese`

## Request (therapist, 8 December)
- 「除咗遊戲期間的版面之外，其他版面盡量要繁體中文書面語！」

## Change (wording only)
- Home page details, the description of each game card, the settings page (notes, choices, reminders), the camera set-up page and the summary sentence on the result page now use written Chinese.
- Examples: 「請先揀左手定右手」→「請先選擇左手或右手」;「一般唔使改」→「一般無須更改」;「鏡頭對緊…」→「鏡頭對準中…」;「着燈兩架」→「亮燈兩架」;「握力器揸幾多下」→「握力器按壓次數」;「今次完成咗 2 轉」→「今次完成了 2 輪」.
- About 90 sentences in `index.html`; the matching Chinese keys in `localization.js` were renamed so the English lines still appear.

## Added the same night (therapist, 12:46 AM): remove「病人」
- The five sentences that named the person now give the instruction or the condition directly, for example「病人坐在綠框內」→「請坐在綠框內」and「適合手部較易疲倦的病人」→「適合手部較易疲倦時使用」.
- The built page no longer contains the word. It remains only in source comments, which are not shown.

## Deliberately kept in everyday Cantonese
- Everything read or heard while a game is running: commands, praise, the rest and stop screens, in-game labels.
- The short spoken rules page shown right before each game.
- Game names, the home-page slogans, the cooking step names and the names of clothes.

## Not changed
- Detection numbers, timers, scores, stored and sent values, music, layout, buttons.
- English sentences.
- The record forms of the other flow.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.

## Safety / clinical
- Instructions say the same thing; only the register of the wording changed.
- One short command at a time during play is unchanged.
- Nothing is stricter and nothing is slower.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v166-written-chinese.test.mjs` (10 tests).
- Real browser (Chromium): the text of the home page, the choose-a-game page, the settings page of every game, the safety page, the camera set-up page and the result page was extracted and searched for spoken-Cantonese characters; only the rules page (kept on purpose) still has them. No page errors.
- Limits: pictures and animated demonstrations were not re-read for drawn-in text; not yet seen on the television, the ward tablet or an iPhone.
- Full run recorded in `progress.md`.
