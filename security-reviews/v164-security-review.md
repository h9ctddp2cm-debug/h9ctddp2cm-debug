# v164 Security / Safety Review — one「暫停／休息」button

Date: 2026-12-08 · Marker `v164-20261208-pause-rest`

## Request (therapist, 8 December)
- 「同埋都可以將休息同暫停合併 「暫停/休息」真係暫停先至再要我地去撳個原因」
- Read as: one button for pause and rest, with no reason asked; a reason is asked only when the session is really stopped.

## Finding
- 「Ⅱ 暫停」froze the game and left the screen as it was. 「休息」froze the game and showed the rest screen. Neither asked for a reason; only「停止」does.
- The rest screen showed a clock stuck at 00:00 (it only counts in the timed break of the other flow).
- The words on the carry-on button were drawn at the browser's small default size, because the font shorthand on that button was not valid.

## Change
- The separate pause button is removed. The rest button is renamed「暫停／休息」(English: Pause / Rest).
- A press freezes the game and shows the rest screen; the one large button carries on.
- The clock is hidden during a rest the user started, and shown again for the timed break of the other flow.
- The carry-on button's words are 19–24 px, bold.
- The other flow still counts each press as one pause and still keeps the rest time.

## Not changed
- 「停止」and its five reasons, the safety pause screen, the 30-second hold pause.
- Detection numbers, timers, scores, game wording, music (still quiet while paused), the other buttons and their order.

## Security / privacy
- No new file, request, storage, input field, permission or dependency.
- Nothing new is recorded. The pause count and rest time were already kept.

## Safety / clinical
- One button fewer, and a rest is one press away with a clear way back.
- Nothing is stricter and nothing is slower.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v164-pause-rest-one-button.test.mjs` (8 tests).
- Real browser (Chromium): department computer size, tablet upright and sideways, phone 390 and 360 wide. The row fits, the press shows the rest screen, the carry-on button resumes, the music goes quiet and comes back, 「停止」still asks its question, no page errors. English wording checked.
- Limits: not yet seen on the television, the ward tablet or an iPhone.
- Full run recorded in `progress.md`.
