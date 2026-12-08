# v155 Security / Safety Review — the play choice is in view; Level 5 tiles named 點心 / 洗衫

Date: 2026-12-08 · Marker `v155-20261208-play-choice-in-view`

## Request (therapist, 8 December, phone screenshots of v154)
- The message was the single word "Problem" with two screenshots. No further words were given.
- Reading of the screenshots (to be confirmed with the therapist):
  - the Level 5 game list still showed the old tile names 「茶樓飲茶」 and 「衣物分類」;
  - the settings page showed only the affected side, the game time and a closed
    「進階設定（治療師用）」 section, so the choice cards released in v154 could not be seen.

## Change (text and position only)
- `#dimsumServeCard` and `#laundry5PlayCard` are moved out of the collapsed advanced section to the
  top of the settings page, above the affected-side card. They are still shown only for the games
  they belong to (Level 5 點心, Level 5 洗衫, Level 6 筷子點心).
- Level 5 game list, settings heading and context chip: 「茶樓飲茶」 → 「點心」, laundry → 「洗衫」.
- Rules-page title and the result context line show the chosen play name
  (飲茶 / 點心分類 / 晾衫 / 衣物分類) through the new `themePlayTitle`.
- Level 6 tile and rules title stay 「筷子點心」. Level 3/4 tiles 「茶樓飲茶」 and 「洗衫晾衫」 are unchanged.
- English strings added for the five names.

## Not changed
- Starting choice of each card (點心分類, 衣物分類, 夾點心).
- Every detection threshold, timer, score rule, voice order and camera setting.
- `numHands:2`, confidences 0.20/0.18/0.18, `runningMode:"VIDEO"`, work interval 1000/30, canvas max edge 1600.

## Security
- No new input field, storage key, network request, permission, dependency or file.
- The cards are existing buttons moved in the page; their handlers and state keys are the same.
- Names are fixed strings set through text content; no user-supplied text is rendered.
- Camera frames stay on the device as before.

## Safety / clinical
- No movement rule changed, so no game becomes harder or stricter.
- The therapist no longer has to open the advanced section to pick the play, which removes one step
  before a session.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v155-play-choice-in-view.test.mjs` (5 tests, phone 390×760 and office computer 1413×653).
- Older tests updated for the new names and position (v111, v139, v143, v152, v153 dim sum).
- Full run recorded in `progress.md`.
- Limit: simulated screens only. Not checked on a real iPhone, the office computer or the ward tablet.
