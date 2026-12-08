# v161 Security / Safety Review — Background music by theme

Date: 2026-12-08 · Marker `v161-20261208-theme-music`

## Requests (therapist, 8 December)
- 「同埋係咪有音樂？」
- 14 music files (one a duplicate): "U can listen and add these music during the games of relevant themes ok??"
- One more file (scene with flowers): "Also this quite good (can slow down a bit)"

## Change
- 16 small music files in `audio/bgm/` made from the 14 pieces: mono, loudness levelled (each −19.3 to −20.9 LUFS), silence trimmed, fade in and out, long pieces cut into parts, "scene with flowers" slowed to 0.9× with the pitch kept. 8.6 MB in total.
- Each game plays the parts for its theme: supermarket; tea house / dim sum / chopsticks / mahjong; flowers; Christmas tree; bowling / basketball; everyday games (laundry, peg, fridge, cooking, cards, Hong Kong tour).
- Quiet (gain 0.45), and 0.35× of that while an instruction or praise line is spoken.
- Plays only while the game is being played. Stops on pause, rest, the end of the game and when the page is hidden; carries on from the same place.
- One part in memory at a time, loaded after the game has started. A part that ends is followed after 2.5 s by the next part of the theme.
- Christmas tree: the chosen pieces replace the built-in tune; the built-in tune is used only if the files cannot be loaded.
- New switch on the choose-a-game page: 「背景音樂：開／關」, default on.

## Not changed
- Detection numbers, timers, scores, wording, praise voices, cue clips, effect sounds, the Christmas dance tune.

## Security
- New files: 16 mp3 and `audio/bgm/credits.json`, same origin, shipped and cached with the other assets. No outside request.
- New storage key `fthue.themeMusic.v161` holding only `on` / `off`. No personal data.
- No new input field, permission or dependency.
- Files are fetched by fixed names from a fixed list in the page; nothing a user types becomes a path.
- Source and licence: the file names are Pixabay downloads supplied by the therapist. The Pixabay Content License allows free use without attribution and allows modification, and does not allow distributing the content on a standalone basis. Here every piece is edited and is part of the games. Sources are listed in `credits.json`.

## Safety / clinical
- Sound only. Nothing is stricter and nothing is slower.
- Voice first: music drops while a line is spoken, and one switch turns all background music off.
- If a file is missing or the sound is locked, the game runs as before without music.
- Each update downloads about 8.6 MB more for offline use.
- Disclaimer wording unchanged: 網頁不識別實體工具，亦不量度握力或捏力.

## Verification
- New `tests/v161-theme-music.test.mjs` (12 tests).
- Real browser (Chromium, department computer size): 21 games each started the first part of the right theme with no error; pause stopped it and play carried on from the same second; the music dropped to 0.35× during a praise line and came back; the switch worked and was remembered; with the music files removed the supermarket ran silent and the Christmas tree used its built-in tune.
- Public build: no `__qa`, switch present, music files served, no error.
- Limits: the pieces were sorted by title, tempo and loudness measurements, not by ear; the volume is a first setting and has not been heard on the television, the ward tablet or an iPhone; playback inside the public build was not observed directly.
- Full run recorded in `progress.md`.
