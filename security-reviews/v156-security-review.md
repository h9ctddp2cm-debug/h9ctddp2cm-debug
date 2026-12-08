# v156 Security / Safety Review — new names for Level 3 and Level 6 on the home page

Date: 2026-12-08 · Marker `v156-20261208-level-names`

## Request (therapist, 8 December)
- "可唔可以唔用佛相關嘅成語？"
- Then: "Level 3 同 level 6 我覺得可以改，其他都唔使改".
- From the names offered she chose 「旭日初升」 and 「登峰造極」.

## Change (two fixed strings and their English)
- Level 3 card heading: 「佛光初現」 → 「旭日初升」 (The Rising Sun).
- Level 6 card heading: 「萬佛朝宗」 → 「登峰造極」 (Reaching the Summit).

## Not changed
- Level 4 「大鵬展翅」 and Level 5 「如來神掌」, kept at the therapist's request.
- The short line under each name and the clinical line.
- The landmark cards 「萬佛寺」 and 「天壇大佛」: these are place names.
- Every game rule, detection threshold, timer, score rule, voice line and camera setting.

## Security
- No new input field, storage key, network request, permission, dependency or file.
- The names are fixed strings in the page markup and the translation table.

## Safety / clinical
- No movement rule changed, so no game becomes harder or stricter.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v156-level-names.test.mjs` (4 tests, phone 390×760 and office computer 1413×653, Chinese and English).
- `tests/ui-layout.test.mjs` and `tests/v102-kungfu-theme-certificate.test.mjs` updated for the new names.
- Full run recorded in `progress.md`.
- Limit: simulated screens only. Not checked on a real iPhone, the office computer or the ward tablet.
