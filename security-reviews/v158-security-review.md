# v158 Security / Safety Review — wording: peg 「放鬆」, 「夾住」 read gep6, Level 3 「小試牛刀」

Date: 2026-12-08 · Marker `v158-20261208-peg-relax-wording`

## Requests (therapist, 8 December)
- On 「鬆開衣夾」: "改為 「放鬆」"
- "「夾住」用 “gep6”"
- Home page names: Level 3 小試牛刀, Level 4 大鵬展翅, Level 5 如來神掌, Level 6 登峰造極.

## Change
- Clothes peg games: every instruction that read 「鬆開衣夾」 / 「先鬆開衣夾」 now reads 「放鬆」 / 「先放鬆」 (calibration row, opening lines on 難, voice, prompts, therapist hint). English follows ("Relax").
- Chopsticks cue 「夾住」: the device voice cannot be told how to read a word, so this one cue plays a short local clip `audio/cue/gep6_zyu6.mp3` (0.88 s, about 8 KB, mono 24 kHz, computer-made voice, not a real person). The clip is loaded with the praise clips when calibration starts. If it is not loaded, sound is not unlocked, or the page is in English, the device voice reads the cue as before.
- Home page: Level 3 name 「旭日初升」 → 「小試牛刀」 (English "A First Taste of Skill"). The small line under it is unchanged.

## Not changed
- Any game rule, detection number, timer or score.
- Christmas tree wording (「鬆開」), the label 「擺過去，放鬆衣夾」, other lines that contain 「夾」 (for example 「夾去隻碟，等一等」): still read by the device voice.
- Levels 4–6 names.

## Security
- One new static file, fetched from the same origin, the same way as the praise clips. No new input field, storage key, permission, dependency or outside request.
- The lookup accepts only the exact cue text (own-property check); anything else goes to the device voice.

## Safety / clinical
- The clip counts as speech in progress, so praise does not talk over it, and a newer instruction stops it at once.
- Wording only; nothing is harder for the patient.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v158-peg-relax-wording.test.mjs` (10 tests). Older tests follow the new words (`v129`, `v130`, `v135`, `v156`, `v157`, `v102`, `ui-layout`).
- Real browser (local server + Chromium): the clip loads and decodes; 「夾住」 plays the clip and the device voice is not called; 「捏住」 goes to the device voice; a newer instruction cuts the clip.
- Reading of the clip checked by measuring the vowel of 「夾」 (first two resonances about 650 Hz and 2200 Hz, an "e" vowel; the "aa" of 「筷」 in the same voice measured about 870 Hz and 1450 Hz) and its pitch (level with 「住」). Nobody has listened to it yet; the therapist is asked to listen before release.
- Full run recorded in `progress.md`.
