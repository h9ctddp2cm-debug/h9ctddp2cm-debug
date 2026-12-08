# v163 Security / Safety Review — 「自拍」 button only where the player can see themselves

Date: 2026-12-08 · Marker `v163-20261208-selfie-button`

## Request (therapist, 8 December)
- 「其實橫掂都冇自拍㗎啦，唔係個個遊戲都有自拍真係見到自己個功能㗎嘛，冇自拍嗰啲剩係得背景嗰啲就唔需要呢個掣啦」

## Finding
- The button was already meant to be hidden in games without a camera picture, but the button style overrode the `hidden` attribute, so it was on screen in every game.
- Several games that used to show the camera picture now paint the whole screen (Hong Kong tour, the laundry stories, the tea house, egg fried rice). Pressing the button there changed nothing the player could see.

## Change
- New `gameSceneCoversCameraView()` and `selfieButtonUseful()`: the button is shown only where pressing it reveals the camera picture.
- New style rule `#btnSelfieBackground[hidden]{ display:none; }` so that hidden means not on screen.
- A game without the button always stays on the white background.

## Not changed
- `usesCameraViewBackground()` and the white background setting.
- Detection numbers, timers, scores, wording, music, the other buttons.
- Games where the player can see themselves: flowers, dim sum sorting, laundry sorting, chopsticks (simple), the older peg hanger layout. The button works there as before.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.
- Fewer ways to put the camera picture on screen, never more. Face covering and the white background are untouched.

## Safety / clinical
- One button fewer in most games; nothing is stricter and nothing is slower.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v163-selfie-button.test.mjs` (7 tests).
- Real browser (Chromium with a stand-in camera): 32 ways of playing checked one by one. The 7 with a camera picture show the button and pressing it changed 59–90% of the screen; the other 25 show no button. No other button was affected. Button row measured on the department computer size, tablet upright and phone: no overlap.
- Limits: checked with a stand-in camera picture, not a real person; not yet seen on the television, the ward tablet or an iPhone.
- Full run recorded in `progress.md`.
